const $ = (q,root=document)=>root.querySelector(q);
const $$ = (q,root=document)=>[...root.querySelectorAll(q)];
const escape = value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icons = {
 plus:'<path d="M12 5v14M5 12h14"/>',minus:'<path d="M5 12h14"/>',close:'<path d="m6 6 12 12M18 6 6 18"/>',
 search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 4.5 4.5"/>',
 heart:'<path d="M20.8 4.9a5.5 5.5 0 0 0-7.8 0L12 6l-1.1-1.1a5.5 5.5 0 0 0-7.8 7.8L12 21l8.8-8.3a5.5 5.5 0 0 0 0-7.8Z"/>',
 grid:'<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 bowl:'<path d="M3 11h18a9 9 0 0 1-18 0Zm5 9h8M7 3v4m5-5v5m5-4v4"/>',
 pepper:'<path d="M17 8c6 7-4 13-13 12 6-3 3-8 7-11 2-2 4-2 6-1Zm-2 0c-1-3 1-5 4-5"/>',
 leaf:'<path d="M20 3C9 2 2 7 5 15c3 8 15 5 15-12ZM4 21 16 9M9 15h6"/>',
 fish:'<path d="M3 12c5-8 12-8 15 0-3 8-10 8-15 0Zm15 0 4-5v10l-4-5Z"/><circle cx="8" cy="11" r="1"/>',
 soup:'<path d="M3 12h18a9 9 0 0 1-18 0Zm5 9h8M8 8c-3-3 3-3 0-6m8 6c-3-3 3-3 0-6"/>',
 clock:'<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
 bag:'<path d="M4 7h16l1 14H3L4 7Z"/><path d="M8 8V6a4 4 0 0 1 8 0v2"/>',
 arrow:'<path d="M4 12h16m-6-6 6 6-6 6"/>',
 wifi:'<path d="M2 8a16 16 0 0 1 20 0M5 12a11 11 0 0 1 14 0m-11 4a6 6 0 0 1 8 0"/><circle cx="12" cy="20" r=".8"/>',
 edit:'<path d="m15 4 5 5M4 20l5-1L21 7a2 2 0 0 0-5-5L4 14v6Z"/>',
 trash:'<path d="M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7"/>',
 upload:'<path d="M12 16V3m-5 5 5-5 5 5M4 15v6h16v-6"/>',
 download:'<path d="M12 3v13m-5-5 5 5 5-5M4 16v5h16v-5"/>',
 check:'<path d="m5 12 4 4L19 6"/>', book:'<path d="M12 5v16M12 5C8 2 4 3 2 4v15c4-1 7 0 10 2 3-2 6-3 10-2V4c-2-1-6-2-10 1Z"/>',
 image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8" cy="8" r="2"/><path d="m3 17 5-5 4 4 4-6 5 7"/>',
 copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 8V3H3v13h5"/>',
 users:'<circle cx="9" cy="7" r="4"/><path d="M2 21v-3a7 7 0 0 1 14 0v3m1-17a4 4 0 0 1 0 8m2 3a5 5 0 0 1 3 4v2"/>'
};
const icon=name=>'<svg class="icon" viewBox="0 0 24 24" aria-hidden="true">'+(icons[name]||icons.bowl)+'</svg>';
const money=n=>Number(n).toLocaleString('zh-CN',{maximumFractionDigits:2});
const spiceNames=['不辣','微辣','中辣','香辣'];
function readLocal(key,fallback){try{return JSON.parse(localStorage.getItem('kitchen-'+key))??fallback;}catch{return fallback;}}
function saveLocal(key,value){try{localStorage.setItem('kitchen-'+key,JSON.stringify(value));}catch{/* 点单仍可提交，当前浏览器不保留草稿。 */}}
const initialCart=readLocal('cart',{});
const state={db:null,view:'menu',category:'all',cuisine:'all',limit:24,query:'',filter:'all',sort:'default',cart:initialCart&&typeof initialCart==='object'&&!Array.isArray(initialCart)?initialCart:{},favorites:[],name:'',note:'',orderFilter:'pending',connected:false,submitting:false};
state.favorites=readLocal('favorites',[]);if(!Array.isArray(state.favorites))state.favorites=[];
state.name=String(readLocal('name','')).slice(0,30);state.note=String(readLocal('note','')).slice(0,300);
let toastTimer, editor=null, confirmResolve=null, refreshBusy=false, restoreFile=null;
let orderRequest=readLocal('request',null);
const panel=$('#panel');
const main=$('#main');
function toast(message){clearTimeout(toastTimer);$('#toast').textContent=message;$('#toast').hidden=false;toastTimer=setTimeout(()=>$('#toast').hidden=true,3500);}
async function api(path,method='GET',data){
 const response=await fetch('/api'+path,{method,headers:{'Content-Type':'application/json'},...(data!==undefined?{body:JSON.stringify(data)}:{}),signal:AbortSignal.timeout(20000)});
 let result;try{result=await response.json();}catch{throw Error('厨房返回了无法识别的内容，请稍后重试');}
 if(!response.ok)throw Error(result.error||'操作失败，请重试');
 return result;
}
function connection(online){state.connected=online;$('#connection-label').textContent=online?'家里的厨房在线':'厨房暂时离线';$('#connection-banner').hidden=online;$('#network-button').classList.toggle('offline',!online);}
function cartItems(){return (state.db?.dishes||[]).filter(d=>Number.isInteger(state.cart[d.id])&&state.cart[d.id]>0&&state.cart[d.id]<=99).map(d=>({...d,quantity:state.cart[d.id]}));}
function total(){return cartItems().reduce((s,d)=>s+Math.round(d.price*100)*d.quantity,0)/100;}
function portions(){return cartItems().reduce((s,d)=>s+d.quantity,0);}
function reconcileCart(){
 let removed=false;
 for(const id of Object.keys(state.cart)){if(!state.db.dishes.some(d=>d.id===id)||!Number.isInteger(state.cart[id])||state.cart[id]<1||state.cart[id]>99){delete state.cart[id];removed=true;}}
 if(removed){saveLocal('cart',state.cart);toast('点菜单中已下架的菜品已移除');}
}
async function refresh(render=true){
 if(refreshBusy)return;refreshBusy=true;
 try{state.db=await api('/state');connection(true);reconcileCart();updatePending();if(render)renderView();}
 catch(error){connection(false);if(!state.db)main.innerHTML='<div class="empty-state">'+icon('wifi')+'<h3>还没有连接到家里的厨房</h3><p>请确认启动窗口正在运行，然后再试一次。</p><button class="primary-button" data-action="retry">重新连接</button></div>';}
 finally{refreshBusy=false;}
}
function updatePending(){const count=state.db.orders.filter(o=>o.status==='pending').length;$('#pending-count').hidden=!count;$('#pending-count').textContent=count;}
function setView(view){state.view=view;state.query='';if(panel.open)panel.close();renderView();window.scrollTo({top:0,behavior:'instant'});}
function renderView(){
 if(!state.db)return;
 $$('.nav-link').forEach(b=>{b.classList.toggle('active',b.dataset.view===state.view);b.setAttribute('aria-current',b.dataset.view===state.view?'page':'false');});
 if(state.view==='menu')renderMenu();else if(state.view==='manage')renderManage();else renderOrders();
 updateMobileCart();
}
function categoryName(id){return state.db.categories.find(c=>c.id===id)?.name||'家常菜';}
function dishImage(d){return d.image||'/assets/rice.svg';}
const catIcon=id=>({all:'grid',sichuan:'pepper',cantonese:'fish',hunan:'pepper',jiangsu:'leaf',soup:'soup',staple:'bowl',favorites:'heart'}[id]||'bowl');
const internationalNames=new Set(['西式简餐','意大利菜','日式料理','日本料理','日本菜','日式','韩式料理','韩国菜','韩式','泰国菜','泰式','印度菜','墨西哥菜']);
function internationalCategory(id){const c=state.db.categories.find(c=>c.id===id);return internationalNames.has(c?.name)||['western','italian','japanese','korean','thai','indian','mexican'].includes(c?.id);}
function renderMenu(){
 const scopeDishes=state.db.dishes.filter(d=>state.cuisine==='all'||(state.cuisine==='world'?internationalCategory(d.categoryId):!internationalCategory(d.categoryId)));
 const favoritesCount=scopeDishes.filter(d=>state.favorites.includes(d.id)).length;
 const cats=[{id:'all',name:'全部菜品'},...state.db.categories.filter(c=>state.cuisine==='all'||(state.cuisine==='world'?internationalCategory(c.id):!internationalCategory(c.id)))];
 main.innerHTML='<div class="menu-layout"><aside class="category-sidebar" aria-label="菜系分类"><p class="sidebar-label">家的味道</p><div class="cuisine-tabs" aria-label="菜谱范围">'+[['all','全部'],['china','中餐'],['world','国际']].map(([id,label])=>'<button data-cuisine="'+id+'" class="'+(state.cuisine===id?'active':'')+'" aria-pressed="'+(state.cuisine===id)+'">'+label+'</button>').join('')+'</div><div class="category-list">'+cats.map(c=>categoryButton(c,c.id==='all'?scopeDishes.length:scopeDishes.filter(d=>d.categoryId===c.id).length)).join('')+categoryButton({id:'favorites',name:'我的收藏'},favoritesCount)+'</div><div class="sidebar-bottom"><button class="category-button" data-action="new-dish">'+icon('plus')+'添加拿手菜</button></div><div class="sidebar-note">'+icon('leaf')+'<strong>应季而食，简单就好</strong>几道拿手菜，<br>一桌家人喜欢的味道。</div></aside><div class="menu-content"><section class="hero" aria-labelledby="hero-title"><img class="hero-art" src="/assets/hero.svg" alt=""><div class="hero-copy"><div class="eyebrow">MADE AT HOME, MADE WITH LOVE</div><h1 id="hero-title">人间烟火气，<br>最抚<span>家人</span>心。</h1><p>把想吃的加入点菜单，今天也要好好吃饭。</p></div><span class="hero-seal">家有好味</span></section><section class="menu-section"><div class="section-toolbar"><div class="section-title"><h2 id="menu-section-title">'+escape(menuTitle())+'</h2><span id="dish-count"></span></div><label class="search">'+icon('search')+'<input id="menu-search" type="search" placeholder="搜索菜名或食材" aria-label="搜索菜名或食材" value="'+escape(state.query)+'"></label></div><div class="filter-row"><button class="filter-chip '+(state.filter==='all'?'active':'')+'" data-filter="all">全部口味</button><button class="filter-chip '+(state.filter==='mild'?'active':'')+'" data-filter="mild">清淡不辣</button><button class="filter-chip '+(state.filter==='quick'?'active':'')+'" data-filter="quick">30 分钟内</button><select class="sort-select" id="menu-sort" aria-label="菜品排序"><option value="default">默认排序</option><option value="price">价格从低到高</option><option value="time">用时从短到长</option></select></div><div id="dish-grid" class="dish-grid"></div><p class="menu-footnote">价格为每份家庭食材估算 · 插画为菜品或同类食物示意 · 点开菜品可查看做法与来源</p></section></div><aside class="cart-column" aria-label="我的点菜单">'+cartHTML()+'<div class="kitchen-note"><strong>'+icon('heart')+'好好吃饭，好好在一起</strong>选几道喜欢的，再搭一道时蔬和暖汤。<br>一餐不必复杂，合口味就好。</div></aside></div>';
 $('#menu-sort').value=state.sort;renderDishGrid();
}
function menuTitle(){return state.category==='all'?'今天，想吃点什么？':state.category==='favorites'?'收藏的好味道':categoryName(state.category);}
function categoryButton(c,count){return '<button class="category-button '+(state.category===c.id?'active':'')+'" data-category="'+escape(c.id)+'" aria-pressed="'+(state.category===c.id)+'">'+icon(catIcon(c.id))+'<span>'+escape(c.name)+'</span><span class="count">'+count+'</span></button>';}
function filteredDishes(){
 let ds=state.db.dishes.filter(d=>(state.cuisine==='all'||(state.cuisine==='world'?internationalCategory(d.categoryId):!internationalCategory(d.categoryId)))&&(state.category==='all'||(state.category==='favorites'?state.favorites.includes(d.id):d.categoryId===state.category))&&(!state.query||(d.name+' '+d.ingredients.map(i=>i.name).join(' ')).toLowerCase().includes(state.query.toLowerCase()))&&(state.filter!=='mild'||d.spice===0)&&(state.filter!=='quick'||d.minutes<=30));
 if(state.sort==='price')ds.sort((a,b)=>a.price-b.price);if(state.sort==='time')ds.sort((a,b)=>a.minutes-b.minutes);return ds;
}
function renderDishGrid(){const ds=filteredDishes();$('#dish-count').textContent=ds.length+' 道家常好菜';$('#dish-grid').innerHTML=ds.length?ds.slice(0,state.limit).map(dishCard).join('')+(ds.length>state.limit?'<div class="load-more"><button class="secondary-button" data-action="more-dishes">再看看 '+Math.min(24,ds.length-state.limit)+' 道菜</button><p>已展示 '+state.limit+' / '+ds.length+' 道，所有菜品都可以直接搜索</p></div>':''):'<div class="empty-state">'+icon('search')+'<h3>还没有找到这道味道</h3><p>换个菜名、食材试试，或添加一道家里的拿手菜。</p><button class="secondary-button" data-action="reset-filter">查看全部菜品</button></div>';}
function stepper(d){return '<div class="stepper"><button aria-label="减少'+escape(d.name)+'份数" data-qty="-1" data-id="'+escape(d.id)+'">'+icon('minus')+'</button><span>'+state.cart[d.id]+'</span><button aria-label="增加'+escape(d.name)+'份数" data-qty="1" data-id="'+escape(d.id)+'" '+(state.cart[d.id]>=99?'disabled':'')+'>'+icon('plus')+'</button></div>';}
function dishCard(d){return '<article class="dish-card"><div class="dish-picture"><button data-detail="'+escape(d.id)+'" aria-label="查看'+escape(d.name)+'详情"><img src="'+escape(dishImage(d))+'" alt="'+escape(d.name)+'" loading="lazy"></button><span class="dish-tag">'+escape(categoryName(d.categoryId))+'</span><button class="favorite-button '+(state.favorites.includes(d.id)?'is-favorite':'')+'" data-favorite="'+escape(d.id)+'" aria-label="'+(state.favorites.includes(d.id)?'取消收藏':'收藏')+escape(d.name)+'" aria-pressed="'+state.favorites.includes(d.id)+'">'+icon('heart')+'</button></div><div class="dish-info"><h3><button class="dish-name" data-detail="'+escape(d.id)+'">'+escape(d.name)+'</button></h3><div class="dish-meta"><span>'+icon('clock')+d.minutes+' 分钟</span><span>·</span><span class="'+(d.spice?'spicy':'')+'">'+(d.spice?icon('pepper'):'')+spiceNames[d.spice]+'</span></div><p class="dish-ingredients">'+escape(d.ingredients.map(i=>i.name).join(' · '))+'</p><div class="dish-bottom"><span class="price"><span class="currency">¥</span>'+money(d.price)+'<span class="per-serving">/ 份</span></span>'+(state.cart[d.id]?stepper(d):'<button class="add-button" data-qty="1" data-id="'+escape(d.id)+'" aria-label="添加'+escape(d.name)+'到点菜单">'+icon('plus')+'</button>')+'</div></div></article>';}
function cartHTML(inDialog=false){
 const items=cartItems(),nameId=inDialog?'mobile-diner-name':'diner-name',noteId=inDialog?'mobile-order-note':'order-note';
 const empty='<div class="cart-empty"><svg viewBox="0 0 90 75" fill="none" stroke="currentColor" aria-hidden="true"><path d="M13 35h64c-2 22-16 30-32 30S15 57 13 35ZM30 68h30M29 26c-6-6 6-9 0-15m16 15c-6-6 6-9 0-15m16 15c-6-6 6-9 0-15"/><path d="M8 35h74" stroke-width="2"/></svg><h3>今天的美味，由你来选</h3><p>点击菜品旁的 ＋<br>把喜欢的味道加入这一餐</p></div>';
 return '<div class="cart"><div class="cart-title">'+icon('bag')+'<h2>我的点菜单</h2>'+(items.length?'<button class="text-button" data-action="clear-cart">清空</button>':'')+'</div><p class="cart-subtitle">给家里的大厨，留一份期待</p>'+(items.length?'<div class="cart-list">'+items.map(d=>'<div class="cart-item"><img src="'+escape(dishImage(d))+'" alt=""><div><h3>'+escape(d.name)+'</h3><div class="cart-item-bottom"><span class="cart-item-price">¥'+money(d.price*d.quantity)+'</span>'+stepper(d)+'</div></div></div>').join('')+'</div><div class="cart-form"><label for="'+nameId+'">怎么称呼你 <span class="required">*</span></label><input id="'+nameId+'" data-cart-field="name" maxlength="30" placeholder="例如：妈妈、小宝" autocomplete="nickname" value="'+escape(state.name)+'"><label for="'+noteId+'">口味小叮嘱</label><textarea id="'+noteId+'" data-cart-field="note" maxlength="300" placeholder="少放辣、不吃香菜…">'+escape(state.note)+'</textarea></div>':empty)+'<div class="cart-total"><span>预估食材费'+(items.length?' · '+portions()+' 份':'')+'</span><strong><small>¥</small>'+money(total())+'</strong></div><button class="primary-button full-width" data-action="submit-order" '+(!items.length||state.submitting?'disabled':'')+'>'+(state.submitting?'正在送到厨房…':'就吃这些，交给大厨')+icon('arrow')+'</button><p class="cart-help">仅记录家庭点单，无需支付</p></div>';
}
function updateMobileCart(){
 const b=$('#mobile-cart-button');b.hidden=state.view!=='menu';b.innerHTML='<span class="mobile-cart-summary">'+icon('bag')+'<strong>¥'+money(total())+'</strong><small>'+portions()+' 份菜</small></span><span class="mobile-cart-cta">查看点菜单'+icon('arrow')+'</span>';
}
function changeQuantity(id,delta){
 if(!state.db.dishes.some(d=>d.id===id))return;
 const previous=Number(state.cart[id])||0,next=Math.min(99,Math.max(0,previous+delta));
 if(next)state.cart[id]=next;else delete state.cart[id];
 orderRequest=null;saveLocal('request',null);saveLocal('cart',state.cart);
 if(state.view==='menu')renderMenu();updateMobileCart();
 if(panel.open&&panel.dataset.kind==='cart')showCart();
 if(panel.open&&panel.dataset.kind==='detail'){const b=$('[data-action="detail-add"]',panel);if(b)b.textContent=next?'再加一份（已选 '+next+' 份）':'加入这一餐';}
}
function showPanel(html,kind){panel.className='panel-dialog'+(kind==='cart'?' dialog-cart':'');panel.dataset.kind=kind;panel.innerHTML=html;if(!panel.open)panel.showModal();}
function panelHeading(title,subtitle=''){return '<div class="dialog-heading"><div><h2 id="panel-title">'+escape(title)+'</h2>'+(subtitle?'<p>'+escape(subtitle)+'</p>':'')+'</div><button class="icon-button" data-action="close-panel" aria-label="关闭">'+icon('close')+'</button></div>';}
function showCart(){showPanel(panelHeading('这一餐，想吃这些')+cartHTML(true),'cart');}
function recipeHTML(d){
 const steps=Array.isArray(d.steps)&&d.steps.length?'<h3 class="detail-section-title">跟着做，端上桌</h3><ol class="recipe-steps">'+d.steps.map(s=>'<li>'+escape(s)+'</li>').join('')+'</ol>':'';
 const source=d.source?.url?'<div class="recipe-source">'+icon('book')+'<div><a href="'+escape(d.source.url)+'" target="_blank" rel="noopener noreferrer">参考来源：'+escape(d.source.name)+icon('arrow')+'</a><p>做法整理为家庭简版，用量可按人数调整。</p></div></div>':'';
 return steps+source;
}
function showDetail(id){
 const d=state.db.dishes.find(d=>d.id===id);if(!d)return;
 showPanel(panelHeading(d.name,categoryName(d.categoryId))+'<img class="detail-image" src="'+escape(dishImage(d))+'" alt="'+escape(d.name)+'">'+(dishImage(d).startsWith('/assets/')?'<p class="illustration-caption">'+escape(d.imageNote||'菜品示意插画，可替换为自家照片')+'</p>':'')+'<div class="dialog-body"><div class="detail-meta"><span class="pill">'+icon('clock')+' '+d.minutes+' 分钟</span><span class="pill '+(d.spice?'orange':'green')+'">'+spiceNames[d.spice]+'</span><span class="price"><span class="currency">¥</span>'+money(d.price)+'<span class="per-serving">/ 份</span></span></div><p class="detail-subtitle">'+escape(d.description||'一道属于家里的好味道。')+'</p><h3 class="detail-section-title">准备这些材料 <span class="per-serving">每份用量</span></h3><ul class="ingredient-list">'+d.ingredients.map(i=>'<li><span>'+escape(i.name)+'</span><span>'+escape(i.quantity)+'</span></li>').join('')+'</ul>'+recipeHTML(d)+'<p class="form-hint">食材价格随时节浮动，按家人的胃口调整用量。</p></div><div class="detail-footer"><button class="secondary-button" data-edit="'+escape(d.id)+'">'+icon('edit')+'编辑菜谱</button><button class="primary-button" data-action="detail-add" data-id="'+escape(d.id)+'">'+(state.cart[id]?'再加一份（已选 '+state.cart[id]+' 份）':'加入这一餐')+'</button></div>','detail');
}
function confirmAction(title,message,label='确定'){
 const d=$('#confirm-dialog');d.innerHTML='<h2 id="confirm-title">'+escape(title)+'</h2><p>'+escape(message)+'</p><div class="confirm-actions"><button class="secondary-button" data-confirm="cancel" autofocus>取消</button><button class="primary-button" data-confirm="ok">'+escape(label)+'</button></div>';
 d.showModal();return new Promise(resolve=>confirmResolve=resolve);
}
$('#confirm-dialog').addEventListener('close',()=>{if(confirmResolve){confirmResolve(false);confirmResolve=null;}});
function renderManage(){
 main.innerHTML='<div class="page-wrap"><div class="page-heading"><div><div class="eyebrow">OUR RECIPE COLLECTION</div><h1>把拿手菜，写进家的菜单</h1><p>收藏家人的口味，也记录每一道菜的用心。</p></div><div class="heading-actions"><button class="secondary-button" data-action="categories">'+icon('grid')+'管理分类</button><button class="primary-button" data-action="new-dish">'+icon('plus')+'添加菜品</button></div></div><div class="manage-tools"><label class="search">'+icon('search')+'<input id="manage-search" type="search" placeholder="搜索菜名或材料" aria-label="搜索管理中的菜品" value="'+escape(state.query)+'"></label><span class="pill">'+state.db.dishes.length+' 道菜品</span></div><div class="manage-table-wrap"><table class="manage-table"><thead><tr><th>菜品</th><th class="optional-column">菜系</th><th>预估价格</th><th class="optional-column">用时 / 辣度</th><th>操作</th></tr></thead><tbody id="manage-rows"></tbody></table></div><div class="heading-actions backup-note"><span>'+icon('download')+' 菜谱、图片和订单保存在这台电脑。</span><a class="text-button" href="/api/backup" download="家常备份.json">导出完整备份</a><button class="text-button" data-action="restore">从备份恢复</button><input type="file" id="restore-input" accept=".json,application/json" hidden></div></div>';renderManageRows();
}
function renderManageRows(){
 const ds=state.db.dishes.filter(d=>(d.name+' '+d.ingredients.map(i=>i.name).join(' ')).toLowerCase().includes(state.query.toLowerCase()));
 $('#manage-rows').innerHTML=ds.length?ds.map(d=>'<tr><td><div class="table-dish"><img src="'+escape(dishImage(d))+'" alt=""><div><strong>'+escape(d.name)+'</strong><small>'+escape(d.ingredients.map(i=>i.name).join(' · '))+'</small></div></div></td><td class="optional-column"><span class="pill">'+escape(categoryName(d.categoryId))+'</span></td><td>¥'+money(d.price)+'</td><td class="optional-column">'+d.minutes+' 分钟 / '+spiceNames[d.spice]+'</td><td><div class="table-actions"><button class="text-button" data-edit="'+escape(d.id)+'">编辑</button><button class="text-button" data-delete="'+escape(d.id)+'">删除</button></div></td></tr>').join(''):'<tr><td colspan="5"><div class="empty-state"><h3>还没有匹配的菜品</h3><p>添加一道拿手菜，开始记录家的味道。</p></div></td></tr>';
}
function ingredientRow(i={name:'',quantity:''}){return '<div class="ingredient-input-row"><input name="ingredient-name" aria-label="材料名称" placeholder="材料，如鸡蛋" maxlength="50" required value="'+escape(i.name)+'"><input name="ingredient-quantity" aria-label="材料用量" placeholder="用量，如 3 个" maxlength="50" required value="'+escape(i.quantity)+'"><button type="button" class="icon-button" data-action="remove-ingredient" aria-label="移除这项材料">'+icon('close')+'</button></div>';}
function showEditor(id){
 const old=id?state.db.dishes.find(d=>d.id===id):null;
 if(id&&!old)return;
 editor=old?structuredClone(old):{name:'',categoryId:state.category!=='all'&&state.category!=='favorites'?state.category:'home',price:'',minutes:20,spice:0,description:'',ingredients:[{name:'',quantity:''}],image:''};
 if(!state.db.categories.some(c=>c.id===editor.categoryId))editor.categoryId='home';
 const d=editor;
 showPanel(panelHeading(old?'编辑这道拿手菜':'添加一道拿手菜','一份菜谱，记住全家人喜欢的味道。')+'<form id="dish-form" class="dish-form dialog-body"><div id="form-error" class="form-error" role="alert" hidden></div><div class="form-group"><label>菜品照片</label><div class="upload-box"><img id="upload-preview" src="'+escape(d.image||'/assets/rice.svg')+'" alt="菜品图片预览" '+(!d.image?'hidden':'')+'><label for="dish-photo">'+icon('image')+'<span id="upload-label">'+(d.image?'更换菜品照片':'点击上传一张香喷喷的照片')+'</span><input id="dish-photo" type="file" accept="image/jpeg,image/png,image/webp"></label></div><p class="form-hint">支持 JPG、PNG、WebP，最大 10MB，上传时自动压缩并保存在电脑。</p></div><div class="form-group"><label for="dish-name">菜品名称 <span class="required">*</span></label><input id="dish-name" name="name" maxlength="50" placeholder="例如：外婆红烧肉" value="'+escape(d.name)+'" required></div><div class="form-grid"><div class="form-group"><label for="dish-category">菜系分类 <span class="required">*</span></label><select id="dish-category" name="categoryId">'+state.db.categories.map(c=>'<option value="'+escape(c.id)+'" '+(c.id===d.categoryId?'selected':'')+'>'+escape(c.name)+'</option>').join('')+'</select></div><div class="form-group"><label for="dish-price">预估食材费（元 / 份） <span class="required">*</span></label><input id="dish-price" name="price" type="number" min="0" max="9999" step="0.01" inputmode="decimal" required value="'+d.price+'" placeholder="例如：28"></div></div><div class="form-grid"><div class="form-group"><label for="dish-minutes">预计用时（分钟）</label><input id="dish-minutes" name="minutes" type="number" min="1" max="1440" step="1" required value="'+d.minutes+'"></div><div class="form-group"><label for="dish-spice">辣度</label><select id="dish-spice" name="spice">'+spiceNames.map((s,i)=>'<option value="'+i+'" '+(i===d.spice?'selected':'')+'>'+s+'</option>').join('')+'</select></div></div><div class="form-group"><label>准备哪些材料 <span class="required">*</span></label><div id="ingredient-inputs">'+d.ingredients.map(ingredientRow).join('')+'</div><button type="button" class="text-button" data-action="add-ingredient">'+icon('plus')+' 再加一项材料</button><p class="form-hint">填写每份用量，点菜后会按份数汇总备菜清单。</p></div><div class="form-group"><label for="dish-description">这道菜的小介绍</label><textarea id="dish-description" name="description" maxlength="500" placeholder="写下味道、做法小贴士，或这道菜的故事…">'+escape(d.description)+'</textarea></div><div class="form-group"><label for="dish-steps">做法步骤（每行一步）</label><textarea id="dish-steps" name="steps" rows="5" placeholder="洗净材料，切好备用。&#10;热锅下油，炒熟后装盘。">'+escape((d.steps||[]).join('\n'))+'</textarea><p class="form-hint">最多 30 步，每步不超过 600 字。</p></div><div class="form-group"><label for="dish-source-url">参考菜谱链接（选填）</label><input id="dish-source-url" name="sourceUrl" type="url" maxlength="2048" placeholder="https://…" value="'+escape(d.source?.url||'')+'"></div><div class="form-group"><label for="dish-source-name">来源名称（选填）</label><input id="dish-source-name" name="sourceName" maxlength="100" placeholder="例如：HowToCook" value="'+escape(d.source?.name||'')+'"></div><div class="form-actions"><button type="button" class="secondary-button" data-action="close-panel">取消</button><button class="primary-button" type="submit" id="save-dish">'+icon('check')+'保存到家里的菜单</button></div></form>','editor');
}
async function compressImage(file){
 if(!['image/jpeg','image/png','image/webp'].includes(file.type))throw Error('请选择 JPG、PNG 或 WebP 图片');
 if(file.size>10*1024*1024)throw Error('图片超过 10MB，请先选择较小的照片');
 const image=await createImageBitmap(file);
 const ratio=Math.min(1,1200/Math.max(image.width,image.height));
 const canvas=document.createElement('canvas');canvas.width=Math.round(image.width*ratio);canvas.height=Math.round(image.height*ratio);
 const ctx=canvas.getContext('2d');ctx.fillStyle='#f7f6f2';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.drawImage(image,0,0,canvas.width,canvas.height);image.close();
 const data=canvas.toDataURL('image/jpeg',.82);if(data.length>2*1024*1024)throw Error('压缩后图片仍较大，请换一张较小的照片');
 return data;
}
async function saveDish(form){
 const button=$('#save-dish');if(button.disabled)return;
 button.disabled=true;button.textContent='正在保存…';$('#form-error').hidden=true;
 try{
 const data=new FormData(form);
 const ingredients=$$('.ingredient-input-row',form).map(row=>({name:$('[name="ingredient-name"]',row).value.trim(),quantity:$('[name="ingredient-quantity"]',row).value.trim()}));
 const payload={name:String(data.get('name')).trim(),categoryId:data.get('categoryId'),price:Number(data.get('price')),minutes:Number(data.get('minutes')),spice:Number(data.get('spice')),description:data.get('description'),ingredients,image:editor.image,version:editor.version,steps:String(data.get('steps')||'').split('\n').map(s=>s.trim()).filter(Boolean),source:String(data.get('sourceUrl')||'').trim()?{name:String(data.get('sourceName')||'').trim()||'参考菜谱',url:String(data.get('sourceUrl')).trim()}:null,imageNote:editor.imageNote||''};
 const wasEdit=Boolean(editor.id);
 await api(editor.id?'/dishes/'+encodeURIComponent(editor.id):'/dishes',editor.id?'PUT':'POST',payload);
 panel.close();await refresh();toast(wasEdit?'拿手菜已更新':'新菜已加入家里的菜单');
 }catch(error){$('#form-error').textContent=error.message;$('#form-error').hidden=false;$('#form-error').scrollIntoView({block:'center'});button.disabled=false;button.textContent='保存到家里的菜单';}
}
async function deleteDish(id){
 const d=state.db.dishes.find(d=>d.id===id);if(!d)return;
 if(!await confirmAction('删除「'+d.name+'」？','这道菜将从菜单移除，已经提交的家庭点单会保留。','删除菜品'))return;
 try{await api('/dishes/'+encodeURIComponent(id),'DELETE',{version:d.version});await refresh();toast('菜品已删除');}catch(error){toast(error.message);await refresh();}
}
function showCategories(){
 showPanel(panelHeading('管理菜系分类','把相似的味道放在一起，点菜更方便。')+'<div class="dialog-body"><div>'+state.db.categories.map(c=>'<div class="category-manager-row"><span>'+escape(c.name)+'<small>'+state.db.dishes.filter(d=>d.categoryId===c.id).length+' 道菜</small></span>'+(c.id==='home'?'<span class="pill">默认分类</span>':'<button class="text-button" data-delete-category="'+escape(c.id)+'">删除</button>')+'</div>').join('')+'</div><form id="category-form" class="inline-form"><input class="field-control" name="category" placeholder="新分类，例如：东北菜" aria-label="新分类名称" maxlength="20" required><button class="primary-button" type="submit">添加分类</button></form><p class="form-hint">删除分类时，其中的菜品会移到「家常菜」。</p></div>','categories');
}
function renderOrders(){
 const orders=state.db.orders.filter(o=>state.orderFilter==='all'||o.status===state.orderFilter);
 main.innerHTML='<div class="page-wrap"><div class="page-heading"><div><div class="eyebrow">FROM OUR FAMILY, WITH LOVE</div><h1>家人想吃的，都记在这里</h1><p>看一看今天的期待，备好材料，就可以开火了。</p></div><div class="heading-actions"><button class="secondary-button" data-action="shopping-all">'+icon('bag')+'汇总待做材料</button><button class="secondary-button" data-action="refresh-orders">'+icon('clock')+'刷新点单</button></div></div><div class="order-tabs">'+[['pending','待下厨'],['done','已做好'],['all','全部记录']].map(([id,name])=>'<button class="filter-chip '+(state.orderFilter===id?'active':'')+'" data-order-filter="'+id+'">'+name+' '+state.db.orders.filter(o=>id==='all'||o.status===id).length+'</button>').join('')+'</div><div class="order-grid">'+(orders.length?orders.map(o=>'<article class="order-card"><div class="order-top"><div><h2>'+escape(o.name)+'的点菜单</h2><time datetime="'+escape(o.createdAt)+'">'+new Date(o.createdAt).toLocaleString('zh-CN',{month:'long',day:'numeric',hour:'2-digit',minute:'2-digit'})+'</time></div><span class="pill '+(o.status==='pending'?'orange':'green')+'">'+(o.status==='pending'?'等待大厨接招':'这一餐，做好啦')+'</span></div><div class="order-items">'+o.items.map(i=>'<div class="order-item-row"><span>'+escape(i.name)+' <span class="per-serving">× '+i.quantity+'</span></span><span>¥'+money(i.priceCents*i.quantity/100)+'</span></div>').join('')+'</div>'+(o.note?'<p class="order-note">口味叮嘱：'+escape(o.note)+'</p>':'')+'<div class="order-bottom"><div><span class="form-hint">预估食材费</span><br><strong>¥'+money(o.totalCents/100)+'</strong></div><div class="order-bottom-actions"><button class="text-button" data-shopping="'+escape(o.id)+'">备菜清单</button><button class="'+(o.status==='pending'?'primary-button':'secondary-button')+'" data-order-status="'+(o.status==='pending'?'done':'pending')+'" data-id="'+escape(o.id)+'">'+(o.status==='pending'?icon('check')+'做好了':'恢复待做')+'</button></div></div></article>').join(''):'<div class="empty-state">'+icon('book')+'<h3>'+(state.orderFilter==='done'?'每一餐，都值得记录':'厨房还在等你的点菜单')+'</h3><p>'+(state.orderFilter==='done'?'将待下厨的点单标记为做好，就会出现在这里。':'去菜单里挑几道喜欢的，给大厨一点灵感。')+'</p><button class="primary-button" data-view="menu">去看看今天的菜单</button></div>')+'</div></div>';
}
function shoppingEntries(orders){
 const entries=new Map();
 const conversions=new Map([['g',['克',1]],['克',['克',1]],['kg',['克',1000]],['千克',['克',1000]],['公斤',['克',1000]],['斤',['克',500]],['ml',['毫升',1]],['毫升',['毫升',1]],['l',['毫升',1000]],['升',['毫升',1000]]]);
 for(const order of orders)for(const dish of order.items)for(const ing of dish.ingredients){
  const match=ing.quantity.match(/^\s*(\d+(?:\.\d+)?)\s*(.*)$/);
  const rawUnit=match?match[2].trim():'';
  const conversion=conversions.get(rawUnit.toLowerCase());
  const unit=conversion?conversion[0]:rawUnit;
  const key=ing.name+'|'+(match?'number:'+unit:'text:'+ing.quantity);
  if(!entries.has(key))entries.set(key,{name:ing.name,unit,amount:0,text:match?'':ing.quantity,count:0});
  const entry=entries.get(key);if(match)entry.amount+=Number(match[1])*dish.quantity*(conversion?conversion[1]:1);else entry.count+=dish.quantity;
 }
 return [...entries.values()].map(e=>({name:e.name,quantity:e.text?(e.text+(e.count>1?' × '+e.count+' 份':'')):money(e.amount)+(e.unit?' '+e.unit:'')}));
}
function showShopping(orders){
 if(!orders.length){toast('目前没有需要准备的点单');return;}
 const entries=shoppingEntries(orders);
 showPanel(panelHeading('这一餐的备菜清单',orders.length===1?orders[0].name+'的点单 · '+orders[0].items.reduce((s,d)=>s+d.quantity,0)+' 份菜':orders.length+' 份待下厨点单，合并相同材料')+'<div class="dialog-body"><p class="form-hint">相同材料与单位会相加；不同单位分开列出。可勾选已经备好的材料。</p><ul class="ingredient-list">'+entries.map(i=>'<li><label class="shopping-label"><input type="checkbox"><span>'+escape(i.name)+'</span></label><span>'+escape(i.quantity)+'</span></li>').join('')+'</ul><p class="form-hint">盐、油等基础调味料请按自家口味准备。勾选仅用于当前查看。</p></div><div class="detail-footer"><button class="secondary-button" data-action="print">'+icon('download')+'打印清单</button><button class="primary-button" data-action="copy-shopping">'+icon('copy')+'复制材料清单</button></div>','shopping');
 panel.dataset.shoppingText='家常 · 备菜清单\n'+entries.map(i=>i.name+'：'+i.quantity).join('\n');
}
async function submitOrder(){
 if(state.submitting||!cartItems().length)return;
 if(!state.name.trim()){toast('先告诉大厨怎么称呼你');$('[data-cart-field="name"]',panel.open?panel:main)?.focus();return;}
 state.submitting=true;
 const items=cartItems().map(d=>({dishId:d.id,quantity:d.quantity,expectedPrice:d.price}));
 const payload={name:state.name.trim(),note:state.note.trim(),items};
 const signature=JSON.stringify(payload);
 if(!orderRequest||orderRequest.signature!==signature){orderRequest={signature,id:globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+'-'+Math.random().toString(36).slice(2)};saveLocal('request',orderRequest);}
 payload.requestId=orderRequest.id;
 $$('[data-action="submit-order"]').forEach(b=>{b.disabled=true;b.textContent='正在送到厨房…';});
 try{
 await api('/orders','POST',payload);
 state.cart={};state.note='';orderRequest=null;saveLocal('cart',{});saveLocal('note','');saveLocal('request',null);
 if(panel.open)panel.close();state.view='orders';state.orderFilter='pending';await refresh();toast('点单已送到家里的厨房，等着开饭吧！');
 }catch(error){toast(error.message);await refresh(false);}
 finally{state.submitting=false;renderView();if(panel.open&&panel.dataset.kind==='cart')showCart();}
}
async function showNetwork(){
 try{
 const data=await api('/network');
 showPanel(panelHeading('邀请家人，一起点菜','手机与这台电脑连接同一 Wi-Fi。')+'<div class="dialog-body"><p>在家人的手机浏览器里，输入下面的地址：</p><div class="network-info">'+(data.addresses.length?data.addresses.map(url=>'<div class="network-url"><code>'+escape(url)+'</code><button class="text-button" data-copy="'+escape(url)+'">'+icon('copy')+' 复制</button></div>').join(''):'<p>暂未发现局域网地址，请检查电脑的 Wi-Fi 连接。</p>')+'</div><ol class="guide-list"><li>保持电脑上的启动窗口运行。</li><li>手机连接相同 Wi-Fi，输入上面的地址。</li><li>如果打不开，检查 Windows 防火墙是否允许 Node.js 通过专用网络，以及路由器是否开启了访客隔离。</li></ol><p class="form-hint">这是全家共用的厨房，连接的家人都可以点菜和管理菜谱。多个地址通常来自不同网卡，选择与家庭 Wi-Fi 对应的地址。</p></div>','network');
 }catch(error){toast(error.message);}
}
async function copyText(value){
 try{if(navigator.clipboard&&window.isSecureContext){await navigator.clipboard.writeText(value);}else{
 const input=document.createElement('textarea');input.value=value;input.className='copy-fallback';(panel.open?panel:document.body).appendChild(input);input.select();const ok=document.execCommand('copy');input.remove();if(!ok)throw Error();}
 toast('已复制');
 }catch{toast('当前浏览器不支持复制，请长按文字手动复制');}
}
async function restoreBackup(file){
 if(!file)return;
 if(file.size>256*1024*1024){toast('备份文件超过 256MB');return;}
 try{
 restoreFile=JSON.parse(await file.text());
 if(restoreFile.schemaVersion!==1||!Array.isArray(restoreFile.dishes)||!Array.isArray(restoreFile.orders))throw Error('不是有效的家常备份文件');
 if(!await confirmAction('恢复这份厨房备份？','备份包含 '+restoreFile.dishes.length+' 道菜和 '+restoreFile.orders.length+' 份点单，将替换当前数据。恢复前会自动保存当前数据副本。','恢复备份'))return;
 await api('/restore','POST',restoreFile);state.cart={};saveLocal('cart',{});await refresh();toast('厨房备份已恢复');
 }catch(error){toast(error.message);}finally{restoreFile=null;const input=$('#restore-input');if(input)input.value='';}
}
document.addEventListener('click',async event=>{
 const button=event.target.closest('button,a');if(!button)return;
 if(button.matches('.brand')){event.preventDefault();setView('menu');return;}
 const d=button.dataset;
 if(d.view){setView(d.view);return;}
 if(d.confirm){const resolve=confirmResolve;confirmResolve=null;$('#confirm-dialog').close();resolve?.(d.confirm==='ok');return;}
 if(d.cuisine){state.cuisine=d.cuisine;state.category='all';state.limit=24;renderMenu();return;}
 if(d.category){state.category=d.category;state.limit=24;renderMenu();return;}
 if(d.filter){state.filter=d.filter;state.limit=24;renderMenu();return;}
 if(d.qty){changeQuantity(d.id,Number(d.qty));return;}
 if(d.favorite){
 state.favorites=state.favorites.includes(d.favorite)?state.favorites.filter(id=>id!==d.favorite):[...state.favorites,d.favorite];saveLocal('favorites',state.favorites);renderMenu();return;
 }
 if(d.detail){showDetail(d.detail);return;}
 if(d.edit){showEditor(d.edit);return;}
 if(d.delete){await deleteDish(d.delete);return;}
 if(d.orderFilter){state.orderFilter=d.orderFilter;renderOrders();return;}
 if(d.shopping){showShopping(state.db.orders.filter(o=>o.id===d.shopping));return;}
 if(d.orderStatus){
 button.disabled=true;try{await api('/orders/'+encodeURIComponent(d.id),'PATCH',{status:d.orderStatus});await refresh();toast(d.orderStatus==='done'?'做好啦，叫家人开饭吧！':'已恢复为待下厨');}catch(error){toast(error.message);button.disabled=false;}return;
 }
 if(d.deleteCategory){
 const c=state.db.categories.find(c=>c.id===d.deleteCategory);
 if(await confirmAction('删除「'+c.name+'」分类？','分类里的菜品会移到「家常菜」，菜品本身不会删除。','删除分类')){
 try{await api('/categories/'+encodeURIComponent(c.id),'DELETE');if(state.category===c.id)state.category='all';await refresh();showCategories();toast('分类已删除');}catch(error){toast(error.message);}
 }return;
 }
 if(d.copy){await copyText(d.copy);return;}
 switch(d.action){
 case 'retry':await refresh();break;
 case 'more-dishes':state.limit+=24;renderDishGrid();break;
 case 'new-dish':showEditor();break;
 case 'close-panel':if(panel.dataset.kind==='editor'){if(await confirmAction('退出菜谱编辑？','尚未保存的修改会丢失。','退出编辑'))panel.close();}else panel.close();break;
 case 'detail-add':changeQuantity(d.id,1);toast('已加入这一餐');break;
 case 'reset-filter':state.category='all';state.cuisine='all';state.limit=24;state.filter='all';state.query='';renderMenu();break;
 case 'clear-cart':if(await confirmAction('清空这一餐的选择？','已提交给厨房的点单不会受到影响。','清空选择')){state.cart={};orderRequest=null;saveLocal('cart',{});saveLocal('request',null);renderView();if(panel.open&&panel.dataset.kind==='cart')showCart();}break;
 case 'submit-order':await submitOrder();break;
 case 'categories':showCategories();break;
 case 'add-ingredient':if($$('.ingredient-input-row',panel).length>=50){toast('最多填写 50 项材料');break;}$('#ingredient-inputs').insertAdjacentHTML('beforeend',ingredientRow());$$('[name="ingredient-name"]',panel).at(-1).focus();break;
 case 'remove-ingredient':if($$('.ingredient-input-row',panel).length<=1){toast('至少保留一项材料');break;}button.closest('.ingredient-input-row').remove();break;
 case 'shopping-all':showShopping(state.db.orders.filter(o=>o.status==='pending'));break;
 case 'refresh-orders':await refresh();toast(state.connected?'点单已更新':'厨房暂时离线');break;
 case 'copy-shopping':await copyText(panel.dataset.shoppingText);break;
 case 'print':window.print();break;
 case 'restore':$('#restore-input').click();break;
 }
});
document.addEventListener('input',event=>{
 const target=event.target;
 if(target.id==='menu-search'){state.query=target.value;state.limit=24;renderDishGrid();}
 if(target.id==='manage-search'){state.query=target.value;renderManageRows();}
 if(target.dataset.cartField){state[target.dataset.cartField]=target.value;saveLocal(target.dataset.cartField,target.value);}
});
document.addEventListener('change',async event=>{
 const target=event.target;
 if(target.id==='menu-sort'){state.sort=target.value;renderDishGrid();}
 if(target.id==='restore-input')await restoreBackup(target.files[0]);
 if(target.id==='dish-photo'&&target.files[0]){
 const currentEditor=editor;const save=$('#save-dish');save.disabled=true;$('#upload-label').textContent='正在处理照片…';
 try{const data=await compressImage(target.files[0]);if(editor!==currentEditor)return;editor.image=data;$('#upload-preview').src=data;$('#upload-preview').hidden=false;$('#upload-label').textContent='更换菜品照片';}
 catch(error){toast(error.message);if($('#upload-label'))$('#upload-label').textContent='重新选择菜品照片';}
 finally{if(editor===currentEditor&&save.isConnected)save.disabled=false;}
 }
});
document.addEventListener('submit',async event=>{
 if(event.target.id==='dish-form'){event.preventDefault();await saveDish(event.target);}
 if(event.target.id==='category-form'){
 event.preventDefault();const form=event.target;const button=$('button',form);button.disabled=true;
 try{await api('/categories','POST',{name:new FormData(form).get('category')});await refresh();showCategories();toast('新分类已添加');}
 catch(error){toast(error.message);button.disabled=false;}
 }
});
document.addEventListener('error',event=>{if(event.target instanceof HTMLImageElement&&!event.target.src.endsWith('/assets/rice.svg'))event.target.src='/assets/rice.svg';},true);
panel.addEventListener('cancel',async event=>{if(panel.dataset.kind==='editor'){event.preventDefault();if(await confirmAction('退出菜谱编辑？','尚未保存的修改会丢失。','退出编辑'))panel.close();}});
panel.addEventListener('close',()=>{editor=null;});
$('#network-button').addEventListener('click',showNetwork);
$('#mobile-cart-button').addEventListener('click',showCart);
$$('[data-icon]').forEach(el=>el.innerHTML=icon(el.dataset.icon));
setInterval(async()=>{
 if(document.hidden||panel.open||$('#confirm-dialog').open||state.submitting||['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName))return;
 await refresh();
},12000);
window.addEventListener('online',()=>refresh());
await refresh();
