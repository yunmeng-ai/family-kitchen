export function initialData() {
 const categories = [{id:'home',name:'家常菜'},{id:'sichuan',name:'川菜'},{id:'cantonese',name:'粤菜'},{id:'hunan',name:'湘菜'},{id:'jiangsu',name:'江浙菜'},{id:'soup',name:'汤羹'},{id:'staple',name:'主食'}];
 const rows = [
 ['kungpao','宫保鸡丁','sichuan',26,25,2,'鸡丁鲜嫩，花生香脆，酸甜微辣的一口下饭。','鸡胸肉:300克,花生米:50克,黄瓜:1根,干辣椒:6个','chicken'],
 ['pork','外婆红烧肉','jiangsu',38,60,0,'小火慢炖的熟悉味道，软糯入味，记得多煮一点饭。','五花肉:500克,冰糖:25克,生姜:4片,八角:2个','pork'],
 ['tofu','麻婆豆腐','sichuan',16,20,3,'红油裹着嫩豆腐，花椒的香气刚刚好。','嫩豆腐:400克,牛肉末:80克,豆瓣酱:20克,花椒粉:3克','tofu'],
 ['fish','清蒸鲈鱼','cantonese',42,25,0,'简单的姜葱，留住一条鲜鱼最本真的滋味。','鲈鱼:1条,生姜:15克,小葱:3根,蒸鱼豉油:20毫升','fish'],
 ['tomato','番茄炒蛋','home',12,15,0,'酸甜多汁的番茄，遇上蓬松嫩滑的鸡蛋。','番茄:2个,鸡蛋:3个,小葱:1根','tomato'],
 ['greens','蒜蓉时蔬','cantonese',10,10,0,'大火快炒的一抹翠绿，清爽又解腻。','小青菜:400克,大蒜:4瓣','greens'],
 ['pepper','农家小炒肉','hunan',28,20,2,'青椒的鲜辣和肉香，是家里最受欢迎的下饭搭档。','五花肉:250克,青椒:4个,大蒜:3瓣,豆豉:10克','pepper'],
 ['soup','玉米排骨汤','soup',35,70,0,'慢慢炖出玉米的清甜，给家人盛上一碗暖汤。','排骨:400克,玉米:1根,胡萝卜:1根,生姜:3片','soup'],
 ['rice','家常蛋炒饭','staple',10,15,0,'米饭粒粒分明，一碗就能装下简单的幸福。','米饭:300克,鸡蛋:2个,胡萝卜:半根,小葱:1根','rice']
 ];
 return {schemaVersion:1,categories,dishes:rows.map(([id,name,categoryId,price,minutes,spice,description,ingredients,art])=>({id,name,categoryId,price,minutes,spice,description,ingredients:ingredients.split(',').map(s=>{const [name,quantity]=s.split(':');return {name,quantity}}),image:'/assets/'+art+'.svg',version:1})),orders:[]};
}
