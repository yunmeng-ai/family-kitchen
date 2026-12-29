import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, rmSync, readFileSync, readdirSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { createKitchen } from '../server.mjs';

test('家庭菜单：分类、菜品、并发编辑、订单快照与重启保存', async () => {
  const dir = mkdtempSync(join(tmpdir(), 'family-kitchen-'));
  let app = createKitchen({dataDir:dir});
  await new Promise(r => app.server.listen(0,'127.0.0.1',r));
  let base = 'http://127.0.0.1:' + app.server.address().port;
  const req = async (path, method='GET', body) => {
    const r = await fetch(base + path, {method, headers:{'Content-Type':'application/json'}, ...(body !== undefined ? {body:JSON.stringify(body)} : {})});
    return {status:r.status, body:await r.json()};
  };
  try {
    const initial = await req('/api/state');
    assert.equal(initial.status, 200);
    assert.ok(initial.body.dishes.length >= 6);
    const category = await req('/api/categories','POST',{name:'测试菜系'});
    assert.equal(category.status,201);
    assert.equal((await req('/api/categories','POST',{name:'测试菜系'})).status,400);
    const payload = {name:'测试蒸蛋',categoryId:category.body.id,price:12.35,minutes:15,spice:0,description:'嫩滑',ingredients:[{name:'鸡蛋',quantity:'2个'},{name:'清水',quantity:'150毫升'}],image:'/assets/egg.svg'};
    assert.equal((await req('/api/dishes','POST',{...payload,price:-1})).status,400);
    const added = await req('/api/dishes','POST',payload);
    assert.equal(added.status,201);
    const dish = added.body;
    const updated = await req('/api/dishes/'+dish.id,'PUT',{...payload,price:15.35,version:dish.version});
    assert.equal(updated.status,200);
    assert.equal((await req('/api/dishes/'+dish.id,'PUT',{...payload,version:dish.version})).status,409);
    const order = await req('/api/orders','POST',{name:'家人甲',note:'少盐',requestId:'test-order-1',items:[{dishId:dish.id,quantity:3}]});
    assert.equal(order.status,201);
    assert.equal(order.body.totalCents,4605);
    const duplicate = await req('/api/orders','POST',{name:'家人甲',requestId:'test-order-1',items:[{dishId:dish.id,quantity:3}]});
    assert.equal(duplicate.body.id,order.body.id);
    assert.equal((await req('/api/orders','POST',{name:'甲',items:[{dishId:dish.id,quantity:0}]})).status,400);
    assert.equal((await req('/api/dishes/'+dish.id,'DELETE',{version:updated.body.version})).status,200);
    const state = (await req('/api/state')).body;
    assert.ok(!state.dishes.find(d=>d.id===dish.id));
    assert.equal(state.orders[0].items[0].name,'测试蒸蛋');
    assert.equal(state.orders[0].items[0].ingredients[0].name,'鸡蛋');
    assert.equal((await req('/api/categories/'+category.body.id,'DELETE')).status,200);
    const backup = await req('/api/backup');
    assert.equal(backup.body.schemaVersion,1);
    const badOrigin = await fetch(base+'/api/categories',{method:'POST',headers:{'Content-Type':'application/json',Origin:'https://evil.example'},body:JSON.stringify({name:'外部'})});
    assert.equal(badOrigin.status,403);
    const hidden = await fetch(base+'/data/kitchen.json');
    assert.equal(hidden.status,404);
    await new Promise(r => app.server.close(r));
    app = createKitchen({dataDir:dir});
    await new Promise(r => app.server.listen(0,'127.0.0.1',r));
    base = 'http://127.0.0.1:' + app.server.address().port;
    assert.equal((await req('/api/state')).body.orders[0].id,order.body.id);
    assert.equal(JSON.parse(readFileSync(join(dir,'kitchen.json'),'utf8')).orders.length,1);
  } finally {
    await new Promise(r => app.server.close(r));
    rmSync(dir,{recursive:true,force:true});
  }
});

async function withKitchen(run,options={}) {
  const dir = mkdtempSync(join(tmpdir(), 'family-kitchen-'));
  const app = createKitchen({dataDir:dir,includeCatalog:false,...options});
  await new Promise(r => app.server.listen(0,'127.0.0.1',r));
  const base = 'http://127.0.0.1:' + app.server.address().port;
  const req = async (path, method='GET', body) => {
    const response = await fetch(base + path, {method, headers:{'Content-Type':'application/json'}, ...(body !== undefined ? {body:JSON.stringify(body)} : {})});
    return {status:response.status, body:await response.json()};
  };
  try { await run({dir,base,req}); }
  finally { await new Promise(r => app.server.close(r)); rmSync(dir,{recursive:true,force:true}); }
}

test('请求与嵌套字段格式错误返回 400，且不会改动数据', async () => withKitchen(async ({req}) => {
  const before = (await req('/api/state')).body;
  const dish = before.dishes[0];
  const requests = [
    ['/api/categories',null], ['/api/categories',[]], ['/api/dishes',null],
    ['/api/dishes',{...dish,ingredients:[null]}], ['/api/dishes',{...dish,image:0}],
    ['/api/dishes',{...dish,description:false}], ['/api/orders',{name:'家人',items:[null]}],
    ['/api/orders',{name:'家人',note:0,items:[{dishId:dish.id,quantity:1}]}],
    ['/api/orders',{name:'家人',requestId:0,items:[{dishId:dish.id,quantity:1}]}],
  ];
  for(const [path,body] of requests) assert.equal((await req(path,'POST',body)).status,400,JSON.stringify(body));
  assert.deepEqual((await req('/api/state')).body,before);
}));

test('两个家人同时编辑仅一次成功，删除分类迁移菜品并使旧版本失效', async () => withKitchen(async ({req}) => {
  const state = (await req('/api/state')).body;
  const dish = state.dishes.find(d=>d.categoryId==='sichuan');
  const results = await Promise.all([
    req('/api/dishes/'+dish.id,'PUT',{...dish,name:'家人甲的菜'}),
    req('/api/dishes/'+dish.id,'PUT',{...dish,name:'家人乙的菜'}),
  ]);
  assert.deepEqual(results.map(r=>r.status).sort(),[200,409]);
  assert.equal((await req('/api/categories/sichuan','DELETE')).status,200);
  const migrated = (await req('/api/state')).body.dishes.find(d=>d.id===dish.id);
  assert.equal(migrated.categoryId,'home');
  assert.equal(migrated.version,dish.version+2);
  assert.equal((await req('/api/dishes/'+dish.id,'DELETE',{version:dish.version+1})).status,409);
  assert.equal((await req('/api/categories/home','DELETE')).status,400);
}));

test('恢复严格检查数据，保留恢复前副本，订单金额按快照重算', async () => withKitchen(async ({req,dir}) => {
  const before = (await req('/api/state')).body;
  const dish = before.dishes[0];
  const order = await req('/api/orders','POST',{name:'家人',requestId:'restore-order',items:[{dishId:dish.id,quantity:2}]});
  assert.equal(order.status,201);
  const backup = (await req('/api/backup')).body;
  const invalid = [
    {...backup,categories:[null]},
    {...backup,dishes:[null]},
    {...backup,orders:[null]},
    {...backup,categories:backup.categories.map((c,i)=>i?c:{...c,id:'bad/id'})},
    {...backup,dishes:backup.dishes.map((d,i)=>i?d:{...d,version:-1})},
    {...backup,orders:[{...backup.orders[0],items:[null]}]},
    {...backup,orders:[{...backup.orders[0],createdAt:0}]},
    {...backup,orders:[backup.orders[0],{...backup.orders[0],id:'another-order'}]},
  ];
  for (const data of invalid) assert.equal((await req('/api/restore','POST',data)).status,400);
  assert.deepEqual((await req('/api/state')).body,backup);
  assert.equal(readdirSync(dir).filter(n=>n.startsWith('before-restore-')).length,0);
  assert.equal((await req('/api/categories','POST',{name:'恢复前临时分类'})).status,201);
  const beforeRestore = (await req('/api/state')).body;
  backup.orders[0].totalCents = 1;
  assert.equal((await req('/api/restore','POST',backup)).status,200);
  const restored = (await req('/api/state')).body;
  assert.deepEqual(restored.categories,before.categories);
  assert.equal(restored.orders[0].totalCents,Math.round(dish.price*100)*2);
  const copy = readdirSync(dir).find(n=>n.startsWith('before-restore-'));
  assert.deepEqual(JSON.parse(readFileSync(join(dir,copy),'utf8')),beforeRestore);
}));

test('变价与下架拒绝旧购物篮，重复提交不会新增订单', async () => withKitchen(async ({req}) => {
  const dish = (await req('/api/state')).body.dishes[0];
  const payload = {name:'家人',requestId:'simultaneous-order',items:[{dishId:dish.id,quantity:1,expectedPrice:dish.price}]};
  const orders = await Promise.all([req('/api/orders','POST',payload),req('/api/orders','POST',payload)]);
  assert.deepEqual(orders.map(r=>r.status).sort(),[200,201]);
  assert.equal(orders[0].body.id,orders[1].body.id);
  assert.equal((await req('/api/state')).body.orders.length,1);
  const update = await req('/api/dishes/'+dish.id,'PUT',{...dish,price:dish.price+1});
  assert.equal((await req('/api/orders','POST',{...payload,requestId:'changed-price'})).status,409);
  assert.equal((await req('/api/dishes/'+dish.id,'DELETE',{version:update.body.version})).status,200);
  assert.equal((await req('/api/orders','POST',{...payload,requestId:'removed-dish'})).status,400);
  assert.equal((await req('/api/orders/'+orders[0].body.id,'PATCH',{status:'done'})).body.status,'done');
}));

test('静态路径与请求类型校验，不暴露应用源码和数据', async () => withKitchen(async ({req,base}) => {
  for (const path of ['/server.mjs','/data/kitchen.json','/%2e%2e%2fserver.mjs','/%5c..%5cserver.mjs']) assert.equal((await fetch(base+path)).status,404);
  assert.equal((await fetch(base+'/%E0%A4%A')).status,400);
  assert.equal((await fetch(base+'/api/categories',{method:'POST',headers:{'Content-Type':'text/plain'},body:'{}'})).status,415);
  assert.equal((await fetch(base+'/api/categories',{method:'POST',headers:{'Content-Type':'application/json'},body:'{'})).status,400);
  assert.equal((await req('/api/dishes/extra/kungpao','DELETE',{version:1})).status,404);
}));

test('写盘失败保留上次的内存与磁盘数据', async () => withKitchen(async ({req,dir}) => {
  const before = (await req('/api/state')).body;
  mkdirSync(join(dir,'kitchen.json.tmp'));
  assert.equal((await req('/api/categories','POST',{name:'不能保存'})).status,500);
  assert.deepEqual((await req('/api/state')).body,before);
  assert.deepEqual(JSON.parse(readFileSync(join(dir,'kitchen.json'),'utf8')),before);
}));

test('容量不足与过大恢复请求被拒绝，仍可导出并恢复原有菜单', async () => withKitchen(async ({req,dir}) => {
  const before = (await req('/api/state')).body;
  const largeDish = {...before.dishes[0],name:'超过容量的图片',image:'data:image/png;base64,'+'A'.repeat(64*1024)};
  assert.equal((await req('/api/dishes','POST',largeDish)).status,413);
  assert.equal((await req('/api/restore','POST',{...before,padding:'x'.repeat(64*1024)})).status,413);
  assert.deepEqual((await req('/api/state')).body,before);
  assert.deepEqual(JSON.parse(readFileSync(join(dir,'kitchen.json'),'utf8')),before);
  const exported = await req('/api/backup');
  assert.equal((await req('/api/restore','POST',exported.body)).status,200);
},{maxDataBytes:32*1024}));

test('菜谱步骤与来源在新增、编辑及备份恢复后完整保留，拒绝不安全链接', async () => withKitchen(async ({req}) => {
 const dish=(await req('/api/state')).body.dishes[0];
 const added=await req('/api/dishes','POST',{...dish,name:'来源与步骤测试',steps:['先准备所有材料。','锅烧热，炒熟后装盘。'],source:{name:'HowToCook',url:'https://github.com/Anduin2017/HowToCook'},imageNote:'同类菜品示意插画'});
 assert.equal(added.status,201);
 assert.deepEqual(added.body.steps,['先准备所有材料。','锅烧热，炒熟后装盘。']);
 assert.equal(added.body.source.name,'HowToCook');
 assert.equal((await req('/api/dishes','POST',{...dish,source:{name:'危险链接',url:'javascript:alert(1)'}})).status,400);
 assert.equal((await req('/api/dishes','POST',{...dish,steps:[null]})).status,400);
 const saved=await req('/api/dishes/'+added.body.id,'PUT',{...added.body,price:23.5});
 assert.deepEqual(saved.body.steps,added.body.steps);
 const backup=(await req('/api/backup')).body;
 assert.equal((await req('/api/restore','POST',backup)).status,200);
 const restored=(await req('/api/state')).body.dishes.find(d=>d.id===added.body.id);
 assert.deepEqual(restored.source,added.body.source);
 assert.equal(restored.imageNote,'同类菜品示意插画');
}));
