// Vercel function. Keep the REST token and short-lived screen IDs server-side.
const script = `
local live,archive,waiting=KEYS[1],KEYS[2],KEYS[3]
local mode,year,after,body,screen,key,now=unpack(ARGV)
local last=redis.call('LINDEX',live,-1)
local id=last and tonumber(string.match(last,'"id":(%d+)')) or 0
local lastYear=last and string.sub(last,1,4) or year
if lastYear<year and tonumber(lastYear)==tonumber(year)-1 then
  local saved=redis.call('LINDEX',archive,-1)
  if not saved or string.sub(saved,1,4)~=lastYear then
    redis.call('DEL',archive)
    for _,row in ipairs(redis.call('LRANGE',live,0,-1)) do
      if string.sub(row,1,4)==lastYear then redis.call('RPUSH',archive,row) end
    end
  end
end
if mode=='archive' then return redis.call('LRANGE',archive,0,-1) end
if mode=='read' then
  local saved=redis.call('LINDEX',archive,-1)
  local rows={}
  if id>tonumber(after) then rows=redis.call('LRANGE',live,tonumber(after)-id,-1) end
  return {saved and string.sub(saved,1,4) or '',rows}
end
for _,row in ipairs(redis.call('LRANGE',live,0,-1)) do
  if string.find(row,'"key":"'..key..'"',1,true) then return row end
end
local match=''
if screen~='' then
  local candidate=nil
  for _,entry in ipairs(redis.call('LRANGE',waiting,0,-1)) do
    local stamp,s,k=string.match(entry,'^(%d+):(%x+):(.+)$')
    if tonumber(now)-tonumber(stamp)>3000 then
      redis.call('LREM',waiting,1,entry)
    elseif s~=screen then
      candidate=entry
      match=',"match":"'..k..'"'
    end
  end
  if candidate then
    redis.call('LREM',waiting,1,candidate)
  else
    redis.call('RPUSH',waiting,now..':'..screen..':'..key)
    redis.call('LTRIM',waiting,-512,-1)
    redis.call('EXPIRE',waiting,4)
  end
end
local row=year..'{"id":'..(id+1)..',"at":'..now..match..','..string.sub(body,2)
redis.call('RPUSH',live,row)
redis.call('LTRIM',live,-512,-1)
return row
`

function parseRow(row){return JSON.parse(row.slice(4))}

module.exports=async function handler(req,res){
  res.setHeader('Cache-Control','private, no-store')
  const archive=req.query.view==='midnight'
  const write=req.method==='POST'
  if(req.method!=='GET'&&(!write||archive))return res.status(405).end()
  const after=Number(req.query.after??0)
  if(!Number.isSafeInteger(after)||after<0)return res.status(400).end()
  let body='',client='',eventKey=''
  if(write){
    if(req.headers['content-type']?.split(';')[0]!=='application/json'||req.headers['sec-fetch-site']==='cross-site')return res.status(403).end()
    if(Number(req.headers['content-length'])>512)return res.status(413).end()
    let wish
    try{wish=req.body}catch{return res.status(400).end()}
    const {x,y,p,key,screen,color,shape}=wish||{}
    if(![x,y,p].every(v=>Number.isFinite(v)&&v>=0&&v<=1)||
      typeof key!=='string'||!/^[a-z0-9-]{12,48}$/.test(key)||
      (screen!==undefined&&(typeof screen!=='string'||!/^[a-f0-9]{16}$/.test(screen)))||
      (color!==undefined&&(!Number.isInteger(color)||color<0||color>5))||
      (shape!==undefined&&(typeof shape!=='string'||!/^([A-Za-z0-9_-]{2}){1,144}$/.test(shape))))return res.status(400).end()
    body=JSON.stringify({key,x,y,p,shape,color})
    client=screen||''
    eventKey=key
  }
  const env=process.env
  const url=env.UPSTASH_REDIS_REST_URL||env.KV_REST_API_URL
  const token=env.UPSTASH_REDIS_REST_TOKEN||env.KV_REST_API_TOKEN
  if(!url||!token)return res.status(503).json({error:'Storage not configured'})
  const now=Date.now(),year=new Date(now).getUTCFullYear()
  const prefix='{sky-'+(env.VERCEL_ENV||'development')+'}:'
  try{
    const response=await fetch(url,{
      method:'POST',signal:AbortSignal.timeout(4500),
      headers:{Authorization:'Bearer '+token,'Content-Type':'application/json'},
      body:JSON.stringify(['EVAL',script,3,prefix+'live',prefix+'archive',prefix+'waiting',
        archive?'archive':write?'write':'read',String(year),String(after),body,client,eventKey,String(now)])
    })
    if(!response.ok)throw Error()
    const {result,error}=await response.json()
    if(error||result==null)throw Error()
    if(write)return res.status(200).json(parseRow(result))
    if(archive)return res.status(200).json(result.length?{year:Number(result[0].slice(0,4))+1,lights:result.map(parseRow)}:null)
    const [saved,rows]=result
    return res.status(200).json({now,edition:saved?Number(saved)+1:undefined,lights:rows.map(parseRow)})
  }catch{return res.status(503).json({error:'Shared sky unavailable'})}
}
