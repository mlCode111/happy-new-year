const {Pool}=require('pg')
const {randomBytes}=require('node:crypto')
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
  await pool.query(`CREATE TABLE IF NOT EXISTS public.sky_photos (
    sky text NOT NULL, id text PRIMARY KEY, image bytea NOT NULL,
    sender text NOT NULL, created timestamptz NOT NULL DEFAULT now())`)
}

module.exports=async function photo(req,res){
  res.setHeader('Cache-Control','private, no-store')
  res.setHeader('X-Robots-Tag','noindex, nofollow')
  res.setHeader('X-Content-Type-Options','nosniff')
  const read=['GET','HEAD'].includes(req.method)
  if(!read&&req.method!=='POST')return res.status(405).end()
  const id=req.query.id
  if(read&&(typeof id!=='string'||!/^[a-f0-9]{32}$/.test(id)))return res.status(404).end()
  if(!url)return res.status(503).end()
  let data
  if(!read){
    if(req.headers['sec-fetch-site']==='cross-site'||req.headers['content-type']?.split(';')[0]!=='application/json')return res.status(403).end()
    try{data=req.body?.image}catch{}
    if(typeof data!=='string'||!data.length||data.length>2100000)return res.status(400).end()
  }
  try{
    ready??=init().catch(err=>{ready=null;throw err})
    await ready
    if(read){
      const {rows}=await pool.query("SELECT image FROM public.sky_photos WHERE sky=$1 AND id=$2 AND created>now()-interval '30 days'",[sky,id])
      if(!rows.length)return res.status(404).send('This link has expired or is unavailable. / 链接已过期或无效。')
      res.setHeader('Content-Type','image/webp')
      res.setHeader('Content-Disposition','inline; filename="One-Sky.webp"')
      return res.status(200).end(req.method==='HEAD'?undefined:rows[0].image)
    }
    const sender=require('node:crypto').createHash('sha256').update(String(req.headers['x-vercel-forwarded-for']||req.headers['x-forwarded-for']||'').split(',')[0]+new Date().toISOString().slice(0,10)).digest('hex')
    await pool.query("DELETE FROM public.sky_photos WHERE created<=now()-interval '30 days'")
    const {rows}=await pool.query(`SELECT count(*) FILTER (WHERE sender=$2 AND created>now()-interval '10 minutes') AS recent,
      sum(octet_length(image)) AS bytes FROM public.sky_photos WHERE sky=$1`,[sky,sender])
    if(+rows[0].recent>=20||+rows[0].bytes>250000000)return res.status(429).end()
    let image
    try{
      const source=require('sharp')(Buffer.from(data,'base64'),{limitInputPixels:16000000})
      if(!['webp','jpeg','png'].includes((await source.metadata()).format))throw Error()
      image=await source.resize(1920,1920,{fit:'inside',withoutEnlargement:true}).webp({quality:92}).toBuffer()
    }catch{return res.status(400).end()}
    if(image.length>1500000)return res.status(413).end()
    const token=randomBytes(16).toString('hex')
    await pool.query('INSERT INTO public.sky_photos(sky,id,image,sender) VALUES($1,$2,$3,$4)',[sky,token,image,sender])
    return res.status(201).json({id:token})
  }catch(err){console.error('Photo unavailable',err.code||err.name);return res.status(503).end()}
}
