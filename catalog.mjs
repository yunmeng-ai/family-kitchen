import { chineseCategories, chineseDishes } from './catalog-chinese.mjs';
import { worldCategories, worldDishes } from './catalog-world.mjs';

export const CATALOG_VERSION = 'cuisines-2026-09-v1';
export const catalogCategories = [...chineseCategories,...worldCategories];
export const catalogDishes = [...chineseDishes,...worldDishes];
const normalize = name => name.trim().replace(/\s+/g,'');
function illustration(dish) {
 const name=dish.name;
 if(/牛排/.test(name))return 'steak';
 if(/意面|意大利面|肉酱面|通心粉/.test(name))return 'pasta';
 if(/披萨|比萨/.test(name))return 'pizza';
 if(/咖喱|黄油鸡|土豆花菜/.test(name))return 'curry';
 if(/寿司|饭团/.test(name))return 'sushi';
 if(/塔可|墨西哥/.test(name))return 'taco';
 if(/饺|馄饨/.test(name))return 'dumplings';
 if(/拉面|荞麦面|油泼面|炸酱面|焖面|炒面/.test(name))return 'noodles';
 return null;
}
// 一次性增补；重启、备份恢复与主动删除都不会重复添加本版本菜谱。
export function mergeRecipeCatalog(current) {
 if(current.catalogImports?.includes(CATALOG_VERSION))return {data:current,changed:false,added:0,skipped:0};
 const next=structuredClone(current);
 const categoryMap=new Map();
 for(const category of catalogCategories) {
  let existing=next.categories.find(c=>normalize(c.name)===normalize(category.name));
  if(!existing) {
   let id=category.id;
   if(next.categories.some(c=>c.id===id))id+='-catalog';
   while(next.categories.some(c=>c.id===id))id+='-new';
   existing={id,name:category.name};
   next.categories.push(existing);
  }
  categoryMap.set(category.id,existing.id);
 }
 const names=new Set(next.dishes.map(d=>normalize(d.name)));
 let added=0,skipped=0;
 for(const recipe of catalogDishes) {
  const id='recipe-'+recipe.id;
  if(names.has(normalize(recipe.name))||next.dishes.some(d=>d.id===id)){skipped++;continue;}
  const art=illustration(recipe);
  const dish={...structuredClone(recipe),id,categoryId:categoryMap.get(recipe.categoryId),image:art?'/assets/'+art+'.svg':recipe.image,imageNote:'同类菜品示意插画，可替换为自家照片',version:1};
  if(!dish.categoryId)throw Error('菜谱缺少分类：'+recipe.name);
  next.dishes.push(dish);
  names.add(normalize(dish.name));added++;
 }
 next.catalogImports=[...(next.catalogImports||[]),CATALOG_VERSION];
 return {data:next,changed:true,added,skipped};
}
