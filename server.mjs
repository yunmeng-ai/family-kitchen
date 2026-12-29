import http from 'node:http';
import { readFileSync, writeFileSync, renameSync, mkdirSync, existsSync, openSync, fsyncSync, closeSync, realpathSync } from 'node:fs';
import { join, dirname, extname, resolve, relative, isAbsolute } from 'node:path';
import { fileURLToPath } from 'node:url';
import { networkInterfaces } from 'node:os';
import { randomUUID } from 'node:crypto';
import { initialData } from './seed.mjs';
import { mergeRecipeCatalog } from './catalog.mjs';

const root = dirname(fileURLToPath(import.meta.url));
const MAX_BODY = 24 * 1024 * 1024;
const MAX_DATA = 256 * 1024 * 1024;
const fail = (message,status=400) => {throw Object.assign(new Error(message),{status});};
const object = (value,label='请求内容') => {
 if(value===null||typeof value!=='object'||Array.isArray(value)) fail(label+'格式不正确');
 return value;
};
const text = (value,label,max=100,required=true) => {
 if(typeof value !== 'string' || value.trim().length > max || (required && !value.trim())) fail(label+'格式不正确');
 return value.trim();
};
const identifier = (value,label) => {
 const id=text(value,label,100);
 if(!/^[A-Za-z0-9_-]+$/.test(id))fail(label+'格式不正确');
 return id;
};
const ingredient = value => {
 const item=object(value,'材料');
 return {name:text(item.name,'材料名',50),quantity:text(item.quantity,'材料用量',50)};
};
function validateDish(body,categories) {
 object(body,'菜品');
 const name = text(body.name,'菜名',50);
 if(!categories.some(c=>c.id===body.categoryId)) fail('请选择有效菜系');
 if(typeof body.price!=='number'||!Number.isFinite(body.price)||body.price<0||body.price>9999) fail('价格需在 0 到 9999 元之间');
 if(!Number.isInteger(body.minutes)||body.minutes<1||body.minutes>1440) fail('预计用时需在 1 到 1440 分钟之间');
 if(!Number.isInteger(body.spice)||body.spice<0||body.spice>3) fail('辣度无效');
 if(!Array.isArray(body.ingredients)||body.ingredients.length<1||body.ingredients.length>50) fail('请填写 1 至 50 项材料');
 const ingredients=body.ingredients.map(ingredient);
 const image = body.image ?? '';
 if(typeof image!=='string'||image.length>2*1024*1024||!(image===''||/^\/assets\/[a-z]+\.svg$/.test(image)||/^data:image\/(jpeg|png|webp);base64,[A-Za-z0-9+/]+=*$/.test(image))) fail('请上传 JPG、PNG 或 WebP 图片（压缩后不超过 1.5MB）');
 const extra={};
 if(body.steps!==undefined) {
  if(!Array.isArray(body.steps)||body.steps.length>30)fail('做法最多填写 30 步');
  extra.steps=body.steps.map(s=>text(s,'做法步骤',600));
 }
 if(body.source!==undefined) {
  if(body.source===null)extra.source=null;
  else {
   object(body.source,'菜谱来源');
   const url=text(body.source.url,'来源链接',2048);
   let parsed;try{parsed=new URL(url);}catch{fail('来源链接不是有效网址');}
   if(!['https:','http:'].includes(parsed.protocol)||parsed.username||parsed.password)fail('来源链接仅支持普通 http 或 https 网址');
   extra.source={name:text(body.source.name,'来源名称',100),url};
  }
 }
 if(body.imageNote!==undefined)extra.imageNote=text(body.imageNote,'图片说明',100,false);
 return {name,categoryId:body.categoryId,price:Math.round(body.price*100)/100,minutes:body.minutes,spice:body.spice,description:text(body.description??'','描述',500,false),ingredients,image,...extra};
}
async function bodyOf(req,limit=MAX_BODY) {
 let size=0;const chunks=[];
 for await(const chunk of req) {size+=chunk.length;if(size>limit) fail('内容过大，请缩小图片或备份文件',413);chunks.push(chunk);}
 let body;
 try{body=JSON.parse(Buffer.concat(chunks).toString('utf8')||'{}');}catch{fail('请求内容不是有效 JSON');}
 return object(body);
}
function validateBackup(data) {
 if(data?.schemaVersion!==1||!Array.isArray(data.categories)||!Array.isArray(data.dishes)||!Array.isArray(data.orders)) fail('不是有效的家常备份文件');
 if(data.categories.length>100||data.dishes.length>1000||data.orders.length>10000) fail('备份数据超出容量限制');
 const categories=data.categories.map(c=>{object(c,'分类');return {id:identifier(c.id,'分类编号'),name:text(c.name,'分类名称',20)};});
 if(!categories.some(c=>c.id==='home')) fail('备份缺少家常菜分类');
 if(new Set(categories.map(c=>c.id)).size!==categories.length||new Set(categories.map(c=>c.name)).size!==categories.length) fail('备份中存在重复分类');
 const dishes=data.dishes.map(d=>{
  const fields=validateDish(d,categories);
  if(d.version!==undefined&&(!Number.isSafeInteger(d.version)||d.version<1))fail('备份中的菜品版本无效');
  return {...fields,id:identifier(d.id,'菜品编号'),version:d.version??1};
 });
 if(new Set(dishes.map(d=>d.id)).size!==dishes.length) fail('备份中存在重复菜品');
 const orders=data.orders.map(o=>{
  object(o,'订单');
  if(!['pending','done'].includes(o.status)||!Array.isArray(o.items)||!o.items.length||o.items.length>100||typeof o.createdAt!=='string'||!Number.isFinite(Date.parse(o.createdAt))) fail('备份中的订单无效');
  const items=o.items.map(i=>{
   object(i,'订单菜品');
   if(!Number.isInteger(i.quantity)||i.quantity<1||i.quantity>99||!Number.isInteger(i.priceCents)||i.priceCents<0||i.priceCents>999900||!Array.isArray(i.ingredients)||i.ingredients.length>50) fail('备份中的订单菜品无效');
   return {dishId:identifier(i.dishId,'菜品编号'),name:text(i.name,'菜名',50),quantity:i.quantity,priceCents:i.priceCents,ingredients:i.ingredients.map(ingredient)};
  });
  if(new Set(items.map(i=>i.dishId)).size!==items.length)fail('备份中的订单存在重复菜品');
  return {id:identifier(o.id,'订单编号'),requestId:text(o.requestId??o.id,'请求编号',100),name:text(o.name,'称呼',30),note:text(o.note??'','备注',300,false),createdAt:o.createdAt,status:o.status,items,totalCents:items.reduce((s,i)=>s+i.quantity*i.priceCents,0)};
 });
 if(new Set(orders.map(o=>o.id)).size!==orders.length||new Set(orders.map(o=>o.requestId)).size!==orders.length) fail('备份中存在重复订单');
 const metadata={};
 if(data.catalogImports!==undefined){
  if(!Array.isArray(data.catalogImports)||data.catalogImports.length>100)fail('菜谱导入记录无效');
  metadata.catalogImports=[...new Set(data.catalogImports.map(id=>identifier(id,'导入记录')))];
 }
 return {schemaVersion:1,categories,dishes,orders,...metadata};
}
export function createKitchen({dataDir=process.env.DATA_DIR||join(root,'data'),maxDataBytes=MAX_DATA,includeCatalog=true}={}) {
 if(!Number.isSafeInteger(maxDataBytes)||maxDataBytes<1||maxDataBytes>MAX_DATA)throw new Error('数据容量配置无效');
 mkdirSync(dataDir,{recursive:true});
 const file=join(dataDir,'kitchen.json');
 let db=existsSync(file)?validateBackup(JSON.parse(readFileSync(file,'utf8'))):initialData();
 function persist(next) {
  const serialized=JSON.stringify(next,null,2);
  if(Buffer.byteLength(serialized,'utf8')>maxDataBytes)fail('本地数据容量已满，请导出备份并压缩菜品图片后重试',413);
  const tmp=file+'.tmp';const fd=openSync(tmp,'w');
  try{writeFileSync(fd,serialized,'utf8');fsyncSync(fd);}finally{closeSync(fd);}
  renameSync(tmp,file);db=next;
 }
 if(includeCatalog){
  const imported=mergeRecipeCatalog(db);
  if(imported.changed){
   const next=validateBackup(imported.data);
   if(existsSync(file))writeFileSync(join(dataDir,'before-catalog-'+Date.now()+'-'+randomUUID()+'.json'),readFileSync(file));
   persist(next);
  }
 }
 if(!existsSync(file))persist(db);
 function commit(fn) {const next=structuredClone(db);const result=fn(next);persist(next);return result;}
 function json(res,data,status=200) {res.writeHead(status,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(data));}
 const server=http.createServer(async(req,res)=>{
  res.setHeader('X-Content-Type-Options','nosniff');
  res.setHeader('Referrer-Policy','no-referrer');
  try {
   const url=new URL(req.url,'http://localhost');const path=url.pathname;const method=req.method;
   if(path.startsWith('/api/')) {
    if(!['GET','HEAD'].includes(method)) {
     if(req.headers.origin) {
      let host;try{host=new URL(req.headers.origin).host;}catch{fail('来源无效',403);}
      if(host!==req.headers.host) fail('不允许跨站修改数据',403);
     }
     if(method!=='DELETE'&&!req.headers['content-type']?.startsWith('application/json')) fail('请使用 JSON 请求',415);
    }
    if(path==='/api/state'&&method==='GET')return json(res,db);
    if(path==='/api/network'&&method==='GET')return json(res,{port:server.address().port,addresses:Object.values(networkInterfaces()).flat().filter(x=>x.family==='IPv4'&&!x.internal).map(x=>'http://'+x.address+':'+server.address().port)});
    if(path==='/api/backup'&&method==='GET') {res.setHeader('Content-Disposition','attachment; filename="family-kitchen-backup.json"');return json(res,db);}
    const body=method==='GET'?{}:await bodyOf(req,path==='/api/restore'?maxDataBytes:MAX_BODY);
    if(path==='/api/restore'&&method==='POST') {
     const next=validateBackup(body);
     writeFileSync(join(dataDir,'before-restore-'+Date.now()+'-'+randomUUID()+'.json'),JSON.stringify(db,null,2),'utf8');
     persist(next);return json(res,{ok:true});
    }
    if(path==='/api/categories'&&method==='POST') {
     const name=text(body.name,'分类名称',20);
     if(db.categories.some(c=>c.name===name)) fail('已有同名分类');
     if(db.categories.length>=100) fail('最多添加 100 个分类');
     return json(res,commit(next=>{const c={id:randomUUID(),name};next.categories.push(c);return c;}),201);
    }
    if(/^\/api\/categories\/[A-Za-z0-9_-]+$/.test(path)&&method==='DELETE') {
     const id=path.split('/').pop();if(id==='home')fail('家常菜为默认分类，不能删除');
     if(!db.categories.some(c=>c.id===id))fail('分类不存在',404);
     return json(res,commit(next=>{next.categories=next.categories.filter(c=>c.id!==id);next.dishes.forEach(d=>{if(d.categoryId===id){d.categoryId='home';d.version++;}});return {ok:true};}));
    }
    if(path==='/api/dishes'&&method==='POST') {
     if(db.dishes.length>=1000)fail('最多保存 1000 道菜');
     const dish={...validateDish(body,db.categories),id:randomUUID(),version:1};
     return json(res,commit(next=>{next.dishes.unshift(dish);return dish;}),201);
    }
    if(/^\/api\/dishes\/[A-Za-z0-9_-]+$/.test(path)&&['PUT','DELETE'].includes(method)) {
     const id=path.split('/').pop(),old=db.dishes.find(d=>d.id===id);
     if(!old)fail('这道菜已被删除，请刷新菜单',404);
     if(body.version!==old.version)fail('家人刚刚修改了这道菜，请重新打开后再操作',409);
     if(method==='DELETE')return json(res,commit(next=>{next.dishes=next.dishes.filter(d=>d.id!==id);return {ok:true};}));
     const dish={...validateDish(body,db.categories),id,version:old.version+1};
     return json(res,commit(next=>{next.dishes[next.dishes.findIndex(d=>d.id===id)]=dish;return dish;}));
    }
    if(path==='/api/orders'&&method==='POST') {
     const name=text(body.name,'称呼',30),note=text(body.note??'','备注',300,false);
     const requestId=text(body.requestId??randomUUID(),'请求编号',100);
     const existing=db.orders.find(o=>o.requestId===requestId);if(existing)return json(res,existing);
     if(!Array.isArray(body.items)||!body.items.length||body.items.length>100)fail('请先选择 1 至 100 道菜');
     if(new Set(body.items.map(i=>object(i,'点菜单菜品').dishId)).size!==body.items.length)fail('点菜单存在重复菜品');
     const items=body.items.map(i=>{
      const dish=db.dishes.find(d=>d.id===i.dishId);if(!dish)fail('部分菜品已下架，请刷新菜单');
      if(!Number.isInteger(i.quantity)||i.quantity<1||i.quantity>99)fail('每道菜份数需在 1 至 99 之间');
      if(i.expectedPrice!==undefined&&i.expectedPrice!==dish.price)fail('菜品价格有更新，请刷新菜单后重新确认',409);
      return {dishId:dish.id,name:dish.name,quantity:i.quantity,priceCents:Math.round(dish.price*100),ingredients:structuredClone(dish.ingredients)};
     });
     if(db.orders.length>=10000)fail('订单已达上限，请先导出备份');
     const order={id:randomUUID(),requestId,name,note,createdAt:new Date().toISOString(),status:'pending',items,totalCents:items.reduce((s,i)=>s+i.quantity*i.priceCents,0)};
     return json(res,commit(next=>{next.orders.unshift(order);return order;}),201);
    }
    if(/^\/api\/orders\/[A-Za-z0-9_-]+$/.test(path)&&method==='PATCH') {
     const id=path.split('/').pop();if(!db.orders.some(o=>o.id===id))fail('订单不存在',404);
     if(!['done','pending'].includes(body.status))fail('订单状态无效');
     return json(res,commit(next=>{const o=next.orders.find(o=>o.id===id);o.status=body.status;return o;}));
    }
    fail('接口不存在',404);
   }
   if(method!=='GET'&&method!=='HEAD')fail('不支持的请求方式',405);
   let rel;try{rel=decodeURIComponent(path==='/'?'/index.html':path);}catch{fail('文件路径格式不正确');}
   const publicRoot=resolve(root,'public');
   let target=resolve(publicRoot,'.'+rel);
   const isWithinPublic=value=>{const p=relative(publicRoot,value);return p!==''&&!p.startsWith('..')&&!isAbsolute(p);};
   if(!isWithinPublic(target))fail('文件不存在',404);
   let content;try{target=realpathSync(target);if(!isWithinPublic(target))fail('文件不存在',404);content=readFileSync(target);}catch{fail('文件不存在',404);}
   const types={'.html':'text/html; charset=utf-8','.css':'text/css; charset=utf-8','.js':'text/javascript; charset=utf-8','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};
   res.setHeader('Content-Security-Policy',"default-src 'self'; img-src 'self' data: blob:; style-src 'self'; script-src 'self'; connect-src 'self'; object-src 'none'; base-uri 'self'; frame-ancestors 'none'");
   res.writeHead(200,{'Content-Type':types[extname(target)]||'application/octet-stream','Cache-Control':'no-cache'});res.end(method==='HEAD'?undefined:content);
  } catch(error) {if(!res.headersSent)json(res,{error:error.status?error.message:'保存失败，请检查电脑磁盘空间或服务日志'},error.status||500);if(!error.status)console.error(error);}
 });
 return {server};
}
if(process.argv[1]&&resolve(process.argv[1])===fileURLToPath(import.meta.url)) {
 const port=Number(process.env.PORT||3210),host=process.env.HOST||'0.0.0.0';
 try {
  const {server}=createKitchen();
  server.on('error',error=>{console.error(error.code==='EADDRINUSE'?'端口 '+port+' 已被占用，请关闭重复窗口或修改 PORT。':error.message);process.exitCode=1;});
  server.listen(port,host,()=>{
   console.log('\n  家常 · 全家的私房菜单\n\n  电脑打开：http://localhost:'+port);
   for(const address of Object.values(networkInterfaces()).flat().filter(x=>x.family==='IPv4'&&!x.internal))console.log('  手机打开：http://'+address.address+':'+port);
   console.log('\n  请让手机与电脑连接同一 Wi-Fi，并保持此窗口运行。\n');
  });
 } catch(error){console.error('无法读取菜单数据。请保留 data 文件夹并检查备份。',error.message);process.exitCode=1;}
}
