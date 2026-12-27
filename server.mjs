import http from 'node:http'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
const root=path.dirname(fileURLToPath(import.meta.url))
const db=process.env.SKY_FILE || path.join(root,'lights.json')
let events=fs.existsSync(db)?JSON.parse(fs.readFileSync(db,'utf8')):[]
// Keep the temporary screen identifier out of the shared log.
let waiting=[]
const edition=db+'.midnight'
let midnight=fs.existsSync(edition)?JSON.parse(fs.readFileSync(edition,'utf8')):null
function freezeSky(now){
  const year=new Date(now).getUTCFullYear()
  const cutoff=Date.UTC(year,0,1)
  if(midnight?.year===year||!events.length||events.at(-1).at>=cutoff)return
  const card={year,lights:events.filter(e=>e.at>=Date.UTC(year-1,0,1))}
  if(!card.lights.length)return
  fs.writeFileSync(edition+'.new',JSON.stringify(card))
  fs.renameSync(edition+'.new',edition)
  midnight=card
}
const types={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.woff2':'font/woff2','.png':'image/png','.txt':'text/plain'}
http.createServer(async(req,res)=>{
  const end=(status,body='')=>{res.statusCode=status;res.end(body)}
  res.setHeader('Cache-Control','no-store')
  try{
    const url=new URL(req.url,'http://localhost')
    if(url.pathname==='/lights'||url.pathname==='/midnight'){
      res.setHeader('Content-Type','application/json')
      if(url.pathname==='/midnight'){
        if(req.method!=='GET')return end(405)
        freezeSky(Date.now())
        return end(200,JSON.stringify(midnight))
      }
      if(req.method==='POST'){
        if(req.headers['content-type']!=='application/json'||req.headers['sec-fetch-site']==='cross-site')return end(403)
        let raw=''
        for await(const chunk of req){raw+=chunk;if(raw.length>512)return end(413)}
        const {x,y,p,key,shape,screen,color}=JSON.parse(raw)
        if(screen!==undefined&&(typeof screen!=='string'||!/^[a-f0-9]{16}$/.test(screen)))return end(400)
        if(color!==undefined&&(!Number.isInteger(color)||color<0||color>5))return end(400)
        if(shape!==undefined&&(typeof shape!=='string'||!/^([A-Za-z0-9_-]{2}){1,144}$/.test(shape)))return end(400)
        if(![x,y,p].every(n=>Number.isFinite(n)&&n>=0&&n<=1)||typeof key!=='string'||!/^[a-z0-9-]{12,48}$/.test(key))return end(400)
        const existing=events.find(e=>e.key===key)
        if(existing)return end(200,JSON.stringify(existing))
        const at=Date.now()
        freezeSky(at)
        waiting=waiting.filter(w=>at-w.at<=3000)
        const partner=screen&&waiting.findLast(w=>w.screen!==screen)
        const e={id:(events.at(-1)?.id||0)+1,key,x,y,p,shape,color,at,match:partner?.key}
        const next=events.slice(-511).concat(e)
        fs.writeFileSync(db+'.new',JSON.stringify(next))
        fs.renameSync(db+'.new',db)
        events=next
        if(partner)waiting.splice(waiting.indexOf(partner),1)
        else if(screen)waiting.push({key,screen,at})
        return end(200,JSON.stringify(e))
      }
      if(req.method!=='GET')return end(405)
      const after=Number(url.searchParams.get('after'))
      const now=Date.now()
      freezeSky(now)
      return end(200,JSON.stringify({now,edition:midnight?.year,lights:events.filter(e=>e.id>after)}))
    }
    const legacy=url.pathname.startsWith('/dear-midnight/')
    const file=url.pathname.slice(legacy?15:1)||'index.html'
    const ext=path.extname(file)
    if(!/^(fonts\/)?[\w.-]+$/.test(file)||!types[ext])return end(404)
    const body=fs.readFileSync(path.join(root,legacy?'../game':'public',file))
    res.setHeader('Content-Type',types[ext]);end(200,body)
  }catch(err){end(err.code==='ENOENT'?404:err instanceof SyntaxError?400:500)}
}).listen(Number(process.env.PORT||3000),'0.0.0.0')
