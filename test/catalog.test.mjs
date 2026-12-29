import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, writeFileSync, readFileSync, readdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { initialData } from '../seed.mjs';
import { catalogDishes, catalogCategories, mergeRecipeCatalog, CATALOG_VERSION } from '../catalog.mjs';
import { createKitchen } from '../server.mjs';

test('菜谱库覆盖八大菜系与国际菜，每道都有材料、做法、来源及本地图片',()=>{
 const required=['川菜','粤菜','湘菜','苏菜','鲁菜','闽菜','浙菜','徽菜'];
 for(const name of required){
  const category=catalogCategories.find(c=>c.name===name);
  assert.ok(category,'缺少 '+name);
  assert.ok(catalogDishes.filter(d=>d.categoryId===category.id).length>=5,name+'菜品太少');
 }
 assert.ok(catalogDishes.length>=70);
 assert.ok(catalogDishes.some(d=>d.name.includes('牛排')));
 assert.ok(catalogDishes.some(d=>/意面|意大利面|肉酱面/.test(d.name)));
 assert.equal(new Set(catalogDishes.map(d=>d.id)).size,catalogDishes.length);
 for(const d of catalogDishes){
  assert.ok(d.ingredients.length>=2,d.name+'材料缺失');
  assert.ok(d.steps.length>=3,d.name+'做法缺失');
  assert.ok(Number.isFinite(d.price)&&d.price>=0,d.name+'价格无效');
  assert.ok(d.source.name&&/^https?:$/.test(new URL(d.source.url).protocol),d.name+'来源无效');
  assert.ok(existsSync(new URL('../public'+d.image,import.meta.url)),d.name+'图片不存在');
 }
});

test('增补保留原菜谱、价格、照片与订单；同名去重；重启不会恢复主动删除的菜',()=>{
 const current=initialData();
 current.dishes[0].price=99;
 current.dishes[0].image='data:image/png;base64,aGVsbG8=';
 current.dishes[0].version=8;
 current.orders.push({id:'existing-order',name:'已有家人',items:[{dishId:'kungpao',name:'宫保鸡丁',quantity:2}],totalCents:19800});
 const before=structuredClone(current);
 const result=mergeRecipeCatalog(current);
 assert.ok(result.added>60);
 assert.deepEqual(current,before);
 for(const dish of before.dishes)assert.deepEqual(result.data.dishes.find(d=>d.id===dish.id),dish);
 assert.deepEqual(result.data.orders,before.orders);
 assert.deepEqual(result.data.categories.find(c=>c.id==='jiangsu'),{id:'jiangsu',name:'江浙菜'});
 assert.ok(result.data.categories.some(c=>c.name==='苏菜'&&c.id!=='jiangsu'));
 assert.equal(new Set(result.data.dishes.map(d=>d.name)).size,result.data.dishes.length);
 result.data.dishes.pop();
 const repeat=mergeRecipeCatalog(result.data);
 assert.equal(repeat.changed,false);
 assert.deepEqual(repeat.data,result.data);
 assert.ok(repeat.data.catalogImports.includes(CATALOG_VERSION));
});

test('旧库自动备份并只增补一次；恢复完整备份后保留导入记录',async()=>{
 const dir=mkdtempSync(join(tmpdir(),'kitchen-catalog-'));
 const before=initialData();
 before.dishes[0].price=88.8;
 writeFileSync(join(dir,'kitchen.json'),JSON.stringify(before),'utf8');
 let app;
 try{
  app=createKitchen({dataDir:dir});
  await new Promise(r=>app.server.listen(0,'127.0.0.1',r));
  let base='http://127.0.0.1:'+app.server.address().port;
  const current=await (await fetch(base+'/api/state')).json();
  assert.ok(current.dishes.length>70);
  assert.equal(current.dishes.find(d=>d.id==='kungpao').price,88.8);
  const copies=readdirSync(dir).filter(n=>n.startsWith('before-catalog-'));
  assert.equal(copies.length,1);
  assert.deepEqual(JSON.parse(readFileSync(join(dir,copies[0]),'utf8')),before);
  const removed=current.dishes.at(-1);
  assert.equal((await fetch(base+'/api/dishes/'+removed.id,{method:'DELETE',headers:{'Content-Type':'application/json'},body:JSON.stringify({version:removed.version})})).status,200);
  const backup=await (await fetch(base+'/api/backup')).json();
  assert.equal((await fetch(base+'/api/restore',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(backup)})).status,200);
  await new Promise(r=>app.server.close(r));app=null;
  app=createKitchen({dataDir:dir});
  await new Promise(r=>app.server.listen(0,'127.0.0.1',r));
  base='http://127.0.0.1:'+app.server.address().port;
  const restarted=await (await fetch(base+'/api/state')).json();
  assert.ok(!restarted.dishes.some(d=>d.id===removed.id));
  assert.equal(restarted.dishes.length,backup.dishes.length);
  assert.equal(readdirSync(dir).filter(n=>n.startsWith('before-catalog-')).length,1);
 }finally{if(app)await new Promise(r=>app.server.close(r));rmSync(dir,{recursive:true,force:true});}
});
