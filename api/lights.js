const {Pool}=require('pg')
const {createHash}=require('node:crypto')
const env=process.env
const url=env.DATABASE_URL||env.POSTGRES_URL||env.DATABASE_URL_UNPOOLED||env.POSTGRES_URL_NON_POOLING
const sky=env.VERCEL_ENV||'development'
let pool,ready

async function init(){
  if(!pool){
    const connection=new URL(url)
    connection.searchParams.delete('sslmode')
    pool=new Pool({connectionString:connection.href,ssl:{rejectUnauthorized:true},
      max:3,connectionTimeoutMillis:5000,idleTimeoutMillis:10000,statement_timeout:5000})
    pool.on('error',err=>console.error('Idle sky connection',err.code))
  }
  await pool.query(`CREATE TABLE IF NOT EXISTS public.wish_sky_v1 (
    sky text PRIMARY KEY, last_id bigint NOT NULL DEFAULT 0,
    lights jsonb NOT NULL DEFAULT '[]', waiting jsonb NOT NULL DEFAULT '[]',
    edition jsonb, last_year integer NOT NULL DEFAULT 0
  )`)
  await pool.query('INSERT INTO public.wish_sky_v1 (sky) VALUES ($1) ON CONFLICT DO NOTHING',[sky])
}

function snapshot(row,year){
  if(row.last_year===year-1&&row.lights?.length)return {year,lights:row.lights.filter(e=>e.at>=Date.UTC(year-1,0,1))}
  return row.edition
}

async function readSky(archive,after){
  const now=Date.now(),year=new Date(now).getUTCFullYear()
  const {rows:[row]}=await pool.query(`SELECT last_year,
    CASE WHEN last_id>$2 OR last_year=$3 THEN lights END AS lights,
    CASE WHEN $4::boolean THEN edition ELSE edition->'year' END AS edition
    FROM public.wish_sky_v1 WHERE sky=$1`,[sky,after,year-1,archive])
  if(archive)return snapshot(row,year)
  return {now,edition:row.last_year===year-1?year:row.edition??undefined,
    lights:(row.lights||[]).filter(e=>e.id>after)}
}

function addWish(row,wish,screen,at){
  const year=new Date(at).getUTCFullYear()
  const edition=snapshot(row,year)
  const lights=row.lights.slice(-511)
  const waiting=row.waiting.filter(w=>at-w.at<=3000)
  const tag=screen&&createHash('sha256').update(screen).digest('hex')
  const index=tag?waiting.findLastIndex(w=>w.tag!==tag):-1
  const event={...wish,id:Number(row.last_id)+1,at}
  if(index>=0)event.match=waiting.splice(index,1)[0].key
  else if(tag)waiting.push({key:event.key,tag,at})
  lights.push(event)
  return {event,lights,waiting:waiting.slice(-512),edition,year}
}

async function writeSky(wish,screen){
  const db=await pool.connect()
  try{
    await db.query('BEGIN')
    const {rows:[row]}=await db.query('SELECT * FROM public.wish_sky_v1 WHERE sky=$1 FOR UPDATE',[sky])
    const existing=row.lights.find(e=>e.key===wish.key)
    if(existing){await db.query('COMMIT');return existing}
    const {event,lights,waiting,edition,year}=addWish(row,wish,screen,Date.now())
    await db.query(`UPDATE public.wish_sky_v1 SET last_id=$2,lights=$3,waiting=$4,
      edition=CASE WHEN last_year<>$5 THEN $6::jsonb ELSE edition END,last_year=$5 WHERE sky=$1`,
      [sky,event.id,JSON.stringify(lights),JSON.stringify(waiting),year,edition?JSON.stringify(edition):null])
    await db.query('COMMIT')
    return event
  }catch(err){
    await db.query('ROLLBACK').catch(()=>{})
    throw err
  }finally{db.release()}
}

module.exports=async function handler(req,res){
  res.setHeader('Cache-Control','private, no-store')
  const archive=req.query.view==='midnight'
  const write=req.method==='POST'
  if(req.method!=='GET'&&(!write||archive))return res.status(405).end()
  const after=Number(req.query.after??0)
  if(!Number.isSafeInteger(after)||after<0)return res.status(400).end()
  let body,client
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
    body={key,x,y,p,shape,color}
    client=screen||''
  }
  if(!url)return res.status(503).json({error:'Storage not configured'})
  try{
    ready??=init().catch(err=>{ready=null;throw err})
    await ready
    return res.status(200).json(write?await writeSky(body,client):await readSky(archive,after))
  }catch(err){
    console.error('Shared sky database error',err.code||err.name)
    return res.status(503).json({error:'Shared sky unavailable'})
  }
}
