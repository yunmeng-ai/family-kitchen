
let seed = 1709;
const rnd = (a=0,b=1) => { seed = (seed*1664525+1013904223)>>>0; return a+(seed/4294967296)*(b-a); };
const n=v=>Number(v.toFixed(1));
const ell=(x,y,rx,ry,fill,extra='')=>`<ellipse cx="${n(x)}" cy="${n(y)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}" ${extra}/>`;
const path=(d,fill,extra='')=>`<path d="${d}" fill="${fill}" ${extra}/>`;
const group=(x,y,a,body,s=1)=>`<g transform="translate(${n(x)} ${n(y)}) rotate(${n(a)}) scale(${s})">${body}</g>`;
const flecks=(amount,cx,cy,rx,ry,color,min=1,max=3)=>{
  let s=''; for(let i=0;i<amount;i++){const a=rnd(0,6.283),r=Math.sqrt(rnd()); s+=ell(cx+Math.cos(a)*rx*r,cy+Math.sin(a)*ry*r,rnd(min,max),rnd(.5,1.5),color,`transform="rotate(${n(rnd(180))} ${n(cx+Math.cos(a)*rx*r)} ${n(cy+Math.sin(a)*ry*r)})"`);}
  return s;
};
const defs=`<defs>
 <radialGradient id="table"><stop stop-color="#faf2df"/><stop offset="1" stop-color="#e7ddc5"/></radialGradient>
 <radialGradient id="ceramic"><stop stop-color="#fffcf4"/><stop offset=".73" stop-color="#faf8ec"/><stop offset=".9" stop-color="#dedccd"/><stop offset=".96" stop-color="#fffef9"/><stop offset="1" stop-color="#d6d4c5"/></radialGradient>
 <radialGradient id="sauce"><stop stop-color="#cb4a1c"/><stop offset=".7" stop-color="#a52e16"/><stop offset="1" stop-color="#642614"/></radialGradient>
 <radialGradient id="broth"><stop stop-color="#eac577"/><stop offset=".7" stop-color="#d6a64c"/><stop offset="1" stop-color="#aa803c"/></radialGradient>
 <radialGradient id="green"><stop stop-color="#82a847"/><stop offset=".6" stop-color="#51803b"/><stop offset="1" stop-color="#305431"/></radialGradient>
 <linearGradient id="fishSkin" x2=".25" y2="1"><stop stop-color="#ebe0be"/><stop offset=".4" stop-color="#b6bba2"/><stop offset=".65" stop-color="#f6e9c6"/><stop offset="1" stop-color="#747d65"/></linearGradient>
 <linearGradient id="glaze" x1="0" x2=".8" y2="1"><stop stop-color="#d87632"/><stop offset=".48" stop-color="#a84521"/><stop offset="1" stop-color="#6c2e19"/></linearGradient>
 <linearGradient id="tofu" x2=".2" y2="1"><stop stop-color="#fff1ca"/><stop offset="1" stop-color="#e6c298"/></linearGradient>
 <linearGradient id="tomato" x2=".5" y2="1"><stop stop-color="#f37345"/><stop offset=".6" stop-color="#dd4229"/><stop offset="1" stop-color="#ab291f"/></linearGradient>
 <filter id="shadow" x="-30%" y="-30%" width="160%" height="170%"><feDropShadow dx="2" dy="8" stdDeviation="9" flood-color="#756146" flood-opacity=".2"/></filter>
 <filter id="foodShadow" x="-25%" y="-25%" width="150%" height="165%"><feDropShadow dx="1" dy="2" stdDeviation="1.8" flood-color="#442c17" flood-opacity=".28"/></filter>
 <pattern id="weave" width="5" height="5" patternUnits="userSpaceOnUse"><path d="M0 1H5M1 0V5" stroke="#887661" stroke-width=".25" opacity=".15"/></pattern>
</defs>`;
const table=`<rect width="480" height="360" fill="url(#table)"/><path d="M-55 64L83 -34L188 393L49 412Z" fill="#dedcc8"/><path d="M-55 64L83 -34L188 393L49 412Z" fill="url(#weave)"/><path d="M-4 16L99 386M5 12L108 384" stroke="#b9b49b" stroke-width="1" opacity=".75"/><path d="M420 -20L387 283" stroke="#b27940" stroke-width="7" stroke-linecap="round"/><path d="M437 -18L404 286" stroke="#9d6639" stroke-width="7" stroke-linecap="round"/><path d="M419 -16L389 273M436 -13L406 275" stroke="#d6a364" stroke-width="1.7" stroke-linecap="round"/>`;
const plate=(color='')=>`<g filter="url(#shadow)">${ell(247,184,153,148,color||'url(#ceramic)')}</g>${ell(247,181,129,124,'none','stroke="#d7d5c3" stroke-width=".7"')}${ell(247,181,125,120,'none','stroke="#fffdf6" stroke-width="1.3"')}`;
const cilantro=(x,y,a=0,s=1)=>group(x,y,a,`<path d="M0 20Q1 5 0 -16M0 4L-13 -5M0 -1L13 -12" fill="none" stroke="#68824a" stroke-width="2"/><path d="M0 -11C-13 -8 -16 -17 -8 -19C-13 -26 -4 -29 0 -21C7 -31 13 -26 11 -21C22 -21 19 -11 10 -11C8 -4 2 -5 0 -11M-8 -1C-14 5 -23 -2 -18 -6C-28 -9 -21 -17 -15 -12C-12 -19 -5 -14 -8 -8M9 -6C7 -16 16 -22 19 -15C28 -18 29 -9 22 -7C27 0 15 4 9 -6" fill="#426d3e"/><path d="M0 -10L0 -20M-9 -6L-16 -12M13 -7L20 -13" stroke="#719053" fill="none"/>`,s);
const scallion=(x,y,a=0,s=1)=>group(x,y,a,`${ell(0,0,5,2.8,'#497e39')}${ell(0,-.3,3.2,1.4,'#d2dca0')}<path d="M-4 1L-3 3L4 2L5 0" fill="#3c6d34"/>`,s);
const chili=(x,y,a=0,s=1)=>group(x,y,a,`<path d="M-18 -4Q-8 -11 7 -5Q15 -1 24 -7Q22 2 6 5Q-9 7 -18 2Z" fill="#b33522" stroke="#842d1e" stroke-width=".7"/><path d="M-13 -3Q-5 -5 6 -2" stroke="#f67c42" stroke-width="2.2" stroke-linecap="round" fill="none"/><path d="M-18 -1L-22 -5" stroke="#62673b" stroke-width="2"/>`,s);
const peanut=(x,y,a=0)=>group(x,y,a,`<path d="M-8 0C-11 -9 0 -12 3 -6C12 -10 15 2 8 6C4 10 0 7 -1 6C-7 10 -12 4 -8 0Z" fill="#d9a564" stroke="#a7773e" stroke-width=".7"/><path d="M-5 -3C-7 4 0 5 2 1M5 -5Q3 -1 8 3" stroke="#efd1a1" stroke-width="1.4" fill="none"/>`);
const chicken=(x,y,a,s=1)=>group(x,y,a,`<path d="M-17 -11L-9 -18L11 -15L18 -6L15 13L1 18L-15 10Z" fill="url(#glaze)" stroke="#874422" stroke-width=".8"/><path d="M-15 -10L-7 -14L10 -11L13 -4L0 3L-13 0Z" fill="#d98e47"/><path d="M-11 -8L-4 -10L5 -8M-10 -1L-6 1" fill="none" stroke="#f0bd79" stroke-width="2.5" stroke-linecap="round"/><path d="M2 6L13 1L10 10L1 13Z" fill="#9f4d23" opacity=".6"/>`,s);
const leaf=(x,y,a,s=1)=>group(x,y,a,`<path d="M0 43Q-3 22 -3 0Q-22 -5 -21 -20C-26 -28 -16 -43 -10 -42C-8 -56 6 -56 10 -46C25 -47 30 -27 23 -19C26 -6 11 3 3 2L4 43Z" fill="url(#green)" stroke="#3e6634" stroke-width=".7"/><path d="M1 43L0 -39M0 -7L-14 -22M0 -17L-14 -33M0 -11L18 -22M0 -26L12 -37" stroke="#b7c873" stroke-width="1.6" fill="none"/><path d="M0 37L0 3" stroke="#d5d59b" stroke-width="5.5"/><path d="M-9 -39Q-14 -29 -13 -23" fill="none" stroke="#a1b966" stroke-width="2.2" opacity=".7"/>`,s);
const dishWrap=(name,body)=>`<svg xmlns="http://www.w3.org/2000/svg" width="960" height="720" viewBox="0 0 480 360" role="img" aria-label="${name}">${defs}${table}${plate()}<g filter="url(#foodShadow)">${body}</g></svg>`;
const assets = {};
{
 let s=ell(247,181,107,94,'#c18c53');
 for(let i=0;i<37;i++){const a=rnd(0,6.283),r=Math.sqrt(rnd());s+=chicken(247+Math.cos(a)*88*r,181+Math.sin(a)*76*r,rnd(-60,60),rnd(.75,1.1));}
 for(let i=0;i<14;i++){const a=rnd(0,6.283),r=Math.sqrt(rnd());s+=peanut(247+Math.cos(a)*94*r,181+Math.sin(a)*81*r,rnd(180));}
 for(let i=0;i<9;i++){const a=rnd(0,6.283),r=Math.sqrt(rnd());s+=chili(247+Math.cos(a)*86*r,181+Math.sin(a)*73*r,rnd(180),rnd(.6,.85));}
 for(let i=0;i<12;i++){const a=rnd(0,6.283),r=Math.sqrt(rnd());s+=group(247+Math.cos(a)*91*r,181+Math.sin(a)*75*r,rnd(180),'<path d="M-9 -7L7 -9L10 7L-6 9Z" fill="#4f773c"/><path d="M-6 -5L5 -7L5 5L-4 7Z" fill="#b1bd6c"/><path d="M-3 -3L2 -4" stroke="#d3d991" stroke-width="2"/>');}
 s+=flecks(32,247,181,100,83,'#f0d2a1',.7,1.5); assets['chicken.svg']=dishWrap('宫保鸡丁',s);
}
{
 let s=ell(247,184,104,95,'#744129');
 const positions=[[195,123,-20],[241,119,9],[291,133,24],[173,167,-17],[222,160,8],[272,170,-7],[318,183,18],[187,214,15],[239,217,-10],[284,229,22],[218,264,-18]];
 for(const [x,y,a] of positions) s+=group(x,y,a,`<path d="M-23 -21Q-3 -28 23 -19L28 14Q9 29 -20 19Z" fill="#7e351d"/><path d="M-23 -21L-18 9Q3 19 28 5L28 14Q9 29 -20 19Z" fill="#bc8452"/><path d="M-23 -21L-20 -5Q0 4 26 -7L27 2Q1 14 -19 4Z" fill="#e3b87e"/><path d="M-23 -21Q-3 -28 23 -19L25 -8Q2 5 -22 -8Z" fill="url(#glaze)" stroke="#7e3d21" stroke-width=".8"/><path d="M-16 -18Q0 -21 17 -16M-13 -14L-7 -15" stroke="#efb678" stroke-width="3" stroke-linecap="round" fill="none"/><path d="M-17 10L-16 14M-9 12L-8 17M2 14L2 20" stroke="#a87549" stroke-width="1.3"/>`);
 s+=cilantro(310,111,37,.9)+cilantro(171,246,-35,.7);
 for(let i=0;i<11;i++)s+=scallion(rnd(183,305),rnd(115,251),rnd(180),rnd(.65,1.1));
 s+=group(322,225,12,'<path d="M0 -12L3 -3L13 -4L6 3L12 11L2 7L-4 15L-5 5L-15 5L-8 -2L-12 -11L-3 -6Z" fill="#6e3820"/><circle r="3" fill="#bc8951"/>');
 assets['pork.svg']=dishWrap('红烧肉',s);
}
{
 let s=ell(247,181,112,103,'url(#sauce)')+flecks(110,247,181,105,96,'#703723',1,3);
 for(let row=0;row<4;row++)for(let col=0;col<4;col++){
  const x=180+col*42+rnd(-8,8),y=120+row*41+rnd(-6,6);
  s+=group(x,y,rnd(-15,15),`<path d="M-19 -15L14 -18L22 -8L20 17L-10 22L-21 11Z" fill="#c79a6d" stroke="#b97341" stroke-width=".7"/><path d="M-19 -15L14 -18L22 -8L-9 0L-21 -7Z" fill="#fff0cb"/><path d="M-9 0L22 -8L20 17L-10 22Z" fill="url(#tofu)"/><path d="M-21 -7L-9 0L-10 22L-21 11Z" fill="#e6c096"/><path d="M-5 3L16 -3" stroke="#fff4dc" stroke-width="1.4"/><path d="M-17 -10L-10 -12M1 -11L7 -12M-3 8L1 7M11 12L14 11" stroke="#d5aa78" stroke-width=".6" opacity=".6"/>`);
 }
 s+=flecks(87,247,181,100,91,'#994c2c',1,2.8);
 for(let i=0;i<27;i++){const a=rnd(0,6.28),r=Math.sqrt(rnd());s+=scallion(247+Math.cos(a)*93*r,181+Math.sin(a)*90*r,rnd(180),rnd(.65,1));}
 s+=chili(208,159,-27,.7)+chili(285,224,46,.65);
 assets['tofu.svg']=dishWrap('麻婆豆腐',s);
}
{
 let s=ell(247,181,106,92,'#ac8953', 'opacity=".68"');
 s+=group(247,182,-35,`<path d="M-75 -9Q-110 -34 -112 -23L-102 1L-114 29Q-91 36 -74 14Z" fill="#76816b"/><path d="M-104 -20L-79 0L-105 20M-102 -10L-80 0L-105 8" stroke="#b5b8a0" fill="none"/><path d="M-76 -10Q-67 -49 13 -42Q54 -40 80 -16Q112 -10 110 6Q105 27 73 29Q40 57 -28 44Q-68 35 -76 12Z" fill="url(#fishSkin)" stroke="#7b8269" stroke-width="1.3"/><path d="M-50 -36Q-34 -59 -10 -61L-5 -41M-38 42Q-16 66 8 53L10 43" fill="#8c9272"/><path d="M-42 -40L-29 -51M-32 -43L-20 -54M-27 45L-14 54M-15 47L-7 52" stroke="#bfc2a0" fill="none"/><path d="M67 -21Q55 5 69 28" fill="none" stroke="#909777" stroke-width="2.4"/><path d="M-47 -28Q-56 -4 -44 24M-19 -35Q-30 -4 -17 32M10 -33Q-1 2 10 37M37 -27Q24 1 36 34" stroke="#7c856e" stroke-width="3.5" fill="none"/><path d="M-44 -29Q-49 -3 -40 20M-16 -33Q-23 -3 -14 28M13 -31Q5 3 14 33M40 -24Q30 3 40 31" stroke="#f7e9c8" stroke-width="3" fill="none"/><path d="M72 -2Q82 -13 94 -4" stroke="#faf0cf" stroke-width="3" fill="none"/><ellipse cx="86" cy="-3" rx="5.2" ry="5" fill="#e0cf9d"/><circle cx="87" cy="-3" r="2.8" fill="#3e473b"/><circle cx="88" cy="-4" r=".9" fill="#fff6db"/><path d="M100 14L108 12" stroke="#787b5f" fill="none"/><path d="M-55 -2Q-8 -9 56 1" stroke="#fff6d9" stroke-width="2" opacity=".55" fill="none"/>`);
 for(let i=0;i<16;i++)s+=group(rnd(198,295),rnd(137,217),rnd(-55,55),`<path d="M-22 -2Q0 -8 29 -1" stroke="${i%3===0?'#c54c30':i%3===1?'#e9d293':'#557b3c'}" stroke-width="${i%3===0?2.2:2.7}" stroke-linecap="round" fill="none"/>`);
 s+=cilantro(219,128,30,.9)+cilantro(288,213,-30,.9)+cilantro(240,162,80,.8);
 assets['fish.svg']=dishWrap('清蒸鲈鱼',s);
}
{
 let s=ell(247,184,108,93,'#e6b45e', 'opacity=".68"');
 for(let i=0;i<17;i++){const a=rnd(0,6.28),r=Math.sqrt(rnd());s+=group(247+Math.cos(a)*85*r,181+Math.sin(a)*75*r,rnd(180),'<path d="M-29 -5C-34 -23 -15 -28 -7 -22C1 -32 19 -23 21 -13C36 -14 36 4 23 9C27 26 12 31 1 21C-11 28 -25 19 -23 10C-36 12 -39 1 -29 -5Z" fill="#efc34e" stroke="#dbaa35" stroke-width=".8"/><path d="M-25 -5C-28 -15 -14 -21 -7 -14C1 -21 11 -16 12 -7C25 -8 28 0 21 5M-12 13Q-1 7 8 16" fill="none" stroke="#fff0a0" stroke-width="5" stroke-linecap="round"/><path d="M-12 2Q0 -5 7 2M13 12L18 11" fill="none" stroke="#d7a637" stroke-width="2" opacity=".6"/>');}
 for(let i=0;i<13;i++){const a=rnd(0,6.28),r=Math.sqrt(rnd());s+=group(247+Math.cos(a)*87*r,181+Math.sin(a)*79*r,rnd(180),'<path d="M-29 -8Q-4 -24 28 -8Q24 15 5 23Q-13 22 -29 -8Z" fill="url(#tomato)" stroke="#b83825" stroke-width=".8"/><path d="M-24 -6Q-3 -19 22 -6Q11 9 3 17Q-12 13 -24 -6Z" fill="#f48455"/><path d="M-19 -5L-3 -8L-2 11ZM3 -8L18 -5L6 12Z" fill="#d54d30"/><path d="M-14 -3L-10 0M-9 -5L-6 -2M9 -4L7 0M13 -2L10 2" stroke="#f9d395" stroke-width="1.7" stroke-linecap="round"/><path d="M-23 -5Q-4 -16 20 -5" stroke="#ffa275" stroke-width="2" fill="none"/>',rnd(.7,1.05));}
 for(let i=0;i<12;i++)s+=scallion(rnd(180,310),rnd(124,252),rnd(180),.9);
 assets['tomato.svg']=dishWrap('番茄炒蛋',s);
}
{
 let s=ell(247,181,102,84,'#d4c997', 'opacity=".4"');
 for(let i=0;i<19;i++){const a=rnd(0,6.28),r=Math.sqrt(rnd());s+=leaf(247+Math.cos(a)*73*r,173+Math.sin(a)*64*r,rnd(-180,180),rnd(.78,1.1));}
 for(let i=0;i<15;i++)s+=group(rnd(181,311),rnd(128,250),rnd(180),'<path d="M-7 -3Q-8 -8 -1 -8Q6 -9 9 -2L4 6Q-6 7 -7 -3Z" fill="#eee0b3" stroke="#cabb8b" stroke-width=".6"/><path d="M-2 -5L3 3" stroke="#fff4d7" stroke-width="2"/>');
 s+=flecks(28,247,181,93,76,'#a5aa66',.6,1.2);
 assets['greens.svg']=dishWrap('蒜蓉时蔬',s);
}
{
 let s=ell(247,181,106,91,'#b0a064', 'opacity=".55"');
 for(let i=0;i<44;i++){const a=rnd(0,6.28),r=Math.sqrt(rnd());s+=group(247+Math.cos(a)*86*r,181+Math.sin(a)*77*r,rnd(180),`<path d="M-23 -13Q-6 -22 14 -12L24 1Q16 15 -1 14L-21 5Z" fill="${i%3===0?'#a47546':'#bd9260'}" stroke="#967040" stroke-width=".6"/><path d="M-19 -9Q-8 -14 9 -8M-14 1Q0 -4 15 4" stroke="#e3c18e" stroke-width="1.5" fill="none"/>`,rnd(.75,1.2));}
 for(let i=0;i<29;i++){const a=rnd(0,6.28),r=Math.sqrt(rnd());s+=group(247+Math.cos(a)*89*r,181+Math.sin(a)*78*r,rnd(180),`<path d="M-32 -5Q-5 -15 27 -6L33 2Q3 -4 -28 6Z" fill="${i%4===0?'#b7512f':'#4d7438'}" stroke="#496134" stroke-width=".6"/><path d="M-27 -2Q-5 -9 25 -3" stroke="${i%4===0?'#e98c55':'#adc36d'}" stroke-width="2" fill="none"/><path d="M-22 3Q0 -3 22 1" stroke="#748d44" stroke-width="1" fill="none"/>`,rnd(.6,1.05));}
 s+=flecks(24,247,181,95,85,'#ead5a4',.8,1.5);
 assets['pepper.svg']=dishWrap('农家小炒肉',s);
}
{
 let s=ell(247,181,114,107,'#889589')+ell(247,181,110,103,'#fff9e5')+ell(247,182,105,98,'url(#broth)');
 s+=flecks(90,247,181,98,91,'#f6dda0',.5,2);
 for(const [x,y,a] of [[188,129,-10],[295,146,34],[222,197,-36],[297,226,14],[191,242,-19]])s+=group(x,y,a,'<path d="M-19 -15L2 -23L24 -10L20 9L0 23L-22 9Z" fill="#ac8f70" stroke="#967856" stroke-width=".8"/><path d="M-19 -15L2 -23L24 -10L6 1L-14 -2Z" fill="#d7b99a"/><path d="M-10 -10Q-10 -21 1 -20Q13 -22 15 -12Q14 -3 4 -2Q-6 0 -10 -10Z" fill="#f2dfbd"/><path d="M-3 -13Q0 -19 6 -15Q13 -13 7 -7Q0 -3 -3 -13Z" fill="#b49e7f"/><path d="M-15 4L-7 9M0 6L3 13M12 5L14 9" stroke="#dcc2a0" stroke-width="2" stroke-linecap="round"/>');
 for(const [x,y,a] of [[236,129,-17],[273,191,28],[214,259,10],[169,188,-32]]){
  let corn='<path d="M-21 -22Q0 -30 21 -22L24 20Q0 31 -24 20Z" fill="#d3a345"/><ellipse cy="-22" rx="21" ry="9" fill="#f7d988"/><ellipse cy="-22" rx="11" ry="5" fill="#f0deac"/>';
  for(let row=0;row<5;row++)for(let col=0;col<5;col++)corn+=ell(-17+col*8.5,-15+row*8.2,4.2,4.7,(row+col)%3===0?'#edc455':'#f7d571','stroke="#d6ab49" stroke-width=".5"');
  s+=group(x,y,a,corn);
 }
 for(const [x,y,a] of [[198,160,12],[297,189,40],[245,231,-20],[275,264,10]])s+=group(x,y,a,'<path d="M-15 -10L8 -17L20 2L7 17L-16 9Z" fill="#d77c39" stroke="#bd6831" stroke-width=".7"/><path d="M-15 -10L8 -17L12 -8L-9 2Z" fill="#efa458"/><path d="M-8 -6L5 -9" fill="none" stroke="#f5bb77" stroke-width="2"/>');
 s+=cilantro(278,120,-24,.8)+cilantro(237,222,52,.65);
 for(let i=0;i<15;i++){const a=rnd(0,6.28),r=Math.sqrt(rnd());s+=scallion(247+Math.cos(a)*86*r,181+Math.sin(a)*80*r,rnd(180),.65);}
 assets['soup.svg']=dishWrap('玉米排骨汤',s);
}
{
 let s=ell(247,186,107,96,'#dbcd9e')+ell(247,178,103,91,'#eee0b2');
 for(let i=0;i<630;i++){const a=rnd(0,6.28),r=Math.sqrt(rnd()),x=247+Math.cos(a)*101*r,y=178+Math.sin(a)*90*r,ang=rnd(180);s+=ell(x,y,rnd(2.7,4.3),rnd(1.1,1.75),['#fff0c7','#e4c990','#f4dda5','#fff6d9','#d9c088'][i%5],`transform="rotate(${n(ang)} ${n(x)} ${n(y)})"`);}
 for(let i=0;i<24;i++){const a=rnd(0,6.28),r=Math.sqrt(rnd());s+=group(247+Math.cos(a)*95*r,178+Math.sin(a)*85*r,rnd(180),'<path d="M-7 -6L5 -8L8 4L-4 8L-8 1Z" fill="#d97b3d"/><path d="M-7 -6L5 -8L6 -2L-5 0Z" fill="#f2a25b"/>');}
 for(let i=0;i<24;i++){const a=rnd(0,6.28),r=Math.sqrt(rnd()),x=247+Math.cos(a)*94*r,y=178+Math.sin(a)*84*r;s+=ell(x,y,5,4.5,'#659347')+ell(x-1,y-1.3,2.8,1.4,'#a0bd6a');}
 for(let i=0;i<19;i++){const a=rnd(0,6.28),r=Math.sqrt(rnd());s+=group(247+Math.cos(a)*91*r,178+Math.sin(a)*83*r,rnd(180),'<path d="M-7 -5L-1 -8L6 -5L9 1L3 7L-6 5L-9 0Z" fill="#edc151"/><path d="M-5 -3L1 -5L6 -1L-1 2Z" fill="#ffe598"/>');}
 for(let i=0;i<15;i++)s+=scallion(rnd(189,305),rnd(122,240),rnd(180),.7);
 assets['rice.svg']=dishWrap('家常蛋炒饭',s);
}
{
 const dish=assets['chicken.svg'];const contents=dish.slice(dish.indexOf('<defs>'),dish.lastIndexOf('</svg>'));
 const noTable=contents.replace(table,'');
 assets['hero.svg']=`<svg xmlns="http://www.w3.org/2000/svg" width="1440" height="700" viewBox="0 0 720 350" role="img" aria-label="一桌好菜，一家人的好时光"><rect width="720" height="350" fill="#eee6d3"/><path d="M0 253Q174 199 307 276T720 251V350H0Z" fill="#e5ddc6"/><g transform="translate(247 -38) scale(1.18)">${noTable}</g><g transform="translate(17 102) rotate(-12)"><rect x="0" y="0" width="153" height="209" rx="3" fill="#dedcc7"/><path d="M8 0V209M15 0V209" stroke="#b6b49b" stroke-width="1"/><path d="M23 0V209M29 0V209" stroke="#f2ead7" stroke-width="1"/></g><g transform="translate(81 248)">${ell(0,0,56,52,'#d1d0bc','filter="url(#shadow)"')}${ell(0,-2,53,48,'#fffae8')}${ell(0,-2,44,39,'#352f24')}${ell(-6,-9,27,20,'#4a3b29')}${flecks(12,0,-2,32,26,'#e0ba77',.8,1.5)}</g><path d="M124 54L227 293M137 49L241 288" stroke="#a7703c" stroke-width="6" stroke-linecap="round"/><path d="M123 55L226 292M136 50L240 286" stroke="#d0a571" stroke-width="1.4" stroke-linecap="round"/>${chili(267,301,12,1.1)}${chili(286,329,-6,.8)}${cilantro(252,76,22,1.4)}${cilantro(225,96,-40,.9)}${peanut(172,316,15)}${peanut(152,327,45)}</svg>`;
}
// Extend the same local illustration set; existing dishes retain their original seed sequence.
const riceBed=(cx,cy,rx,ry)=>{
 let s=ell(cx,cy,rx,ry,'#e7d8b4');
 for(let i=0;i<300;i++){const a=rnd(0,6.28),r=Math.sqrt(rnd()),x=cx+Math.cos(a)*rx*r,y=cy+Math.sin(a)*ry*r;s+=group(x,y,rnd(180),ell(0,0,rnd(2.5,4),1.25,i%3===0?'#e1cfa7':'#fff0d3'));}
 return s;
};
const noodleNest=(cx,cy,rx,ry,color='#efc570')=>{
 let s=ell(cx,cy,rx,ry,'#b68746');
 for(let i=0;i<44;i++){const a=rnd(0,6.28),r=Math.sqrt(rnd()),x=cx+Math.cos(a)*rx*.55*r,y=cy+Math.sin(a)*ry*.6*r;s+=group(x,y,rnd(180),'<path d="M-44 -8C-66 -37 45 -44 46 -13C49 13 -42 24 -30 1C-15 -21 46 6 27 27C13 43 -38 16 -48 30" fill="none" stroke="#b98a45" stroke-width="5.2" stroke-linecap="round"/><path d="M-44 -9C-66 -38 45 -45 46 -14C49 12 -42 23 -30 0C-15 -22 46 5 27 26C13 42 -38 15 -48 29" fill="none" stroke="'+color+'" stroke-width="3.5" stroke-linecap="round"/>',rnd(.65,1));}
 return s;
};
const eggHalf=(x,y,a=0)=>group(x,y,a,`${ell(0,0,23,29,'#f7eed5','stroke="#e3d5b4" stroke-width="1"')}${ell(0,3,13,16,'#efa833')}${ell(-2,1,8,10,'#ffc857')}`);
{
 let s=ell(230,186,93,74,'#d4b286','opacity=".6"');
 s+=group(224,181,-22,'<path d="M-67 -43C-53 -70 2 -65 32 -54C53 -47 80 -40 80 -8C80 19 50 20 41 44C29 69 -34 65 -56 40C-75 19 -87 -12 -67 -43Z" fill="#683c29" stroke="#4e3023" stroke-width="2"/><path d="M-61 -40C-48 -58 -3 -59 28 -48C55 -41 71 -33 70 -10C69 10 42 14 34 35C24 53 -27 56 -46 33C-68 9 -76 -13 -61 -40Z" fill="#985831"/><path d="M-54 -34C-43 -50 -4 -51 25 -41C48 -35 62 -28 62 -12" fill="none" stroke="#bd8150" stroke-width="4"/><path d="M-59 -20L23 -47M-64 4L57 -35M-54 28L63 -10M-34 46L45 20M-43 -48L-5 49M-16 -50L18 45M12 -45L40 25" fill="none" stroke="#603722" stroke-width="6" stroke-linecap="round"/><path d="M-39 -43L-4 43M-10 -46L21 37" fill="none" stroke="#bd804b" stroke-width="1"/>');
 s+=flecks(35,220,180,61,51,'#372d24',.7,1.5);
 for(let i=0;i<6;i++)s+=group(302+i*5,216+i*7,-20+i*5,'<path d="M-11 -20L10 -21L13 20L-10 22Z" fill="#d9a344" stroke="#bb8334" stroke-width="1"/><path d="M-7 -17L4 -17L6 17L-5 18Z" fill="#f3ce78"/>');
 s+=leaf(306,130,45,.55)+leaf(331,148,72,.5)+ell(285,107,13,12,'url(#tomato)')+ell(313,107,12,11,'url(#tomato)');
 s+=cilantro(235,132,-12,.85);
 assets['steak.svg']=dishWrap('香煎牛排',s);
}
{
 let s=noodleNest(247,183,102,89);
 s+=ell(247,177,65,47,'#b94729');
 for(let i=0;i<24;i++){const a=rnd(0,6.28),r=Math.sqrt(rnd());s+=group(247+Math.cos(a)*56*r,177+Math.sin(a)*39*r,rnd(180),'<path d="M-9 -6L2 -9L10 -3L7 8L-4 9L-10 1Z" fill="#b66d3e" stroke="#8c4c2d" stroke-width="1"/><path d="M-6 -4L1 -6L6 -2" stroke="#d69a60" fill="none"/>');}
 s+=flecks(70,247,180,83,70,'#fff0ca',1,2.8)+cilantro(240,149,-45,1.2)+cilantro(267,146,30,.9);
 assets['pasta.svg']=dishWrap('番茄肉酱意面',s);
}
{
 let s=ell(247,181,112,108,'#b7793c')+ell(247,178,108,104,'#e8b264')+ell(247,178,96,92,'#af3d25')+ell(247,178,90,86,'#eccb77');
 for(let i=0;i<35;i++){const a=rnd(0,6.28),r=Math.sqrt(rnd());s+=ell(247+Math.cos(a)*86*r,178+Math.sin(a)*82*r,rnd(3,9),rnd(2,7),i%3===0?'#c89047':'#f7dea2');}
 for(const [x,y] of [[211,119],[268,111],[302,151],[310,204],[271,237],[212,229],[181,179],[237,173]]){s+=ell(x,y,17,16,'#b74f32','stroke="#973923" stroke-width="1.2"')+flecks(9,x,y,13,12,'#e8a36c',.7,1.7);}
 for(let i=0;i<6;i++){const a=i*Math.PI/3;s+=path(`M247 178L${n(247+Math.cos(a)*109)} ${n(178+Math.sin(a)*104)}`,'none','stroke="#ad773c" stroke-width="2.2"');}
 s+=cilantro(244,131,20,.7)+cilantro(275,194,-30,.7)+cilantro(203,197,62,.6);
 assets['pizza.svg']=dishWrap('意式披萨',s);
}
{
 let s=ell(247,181,113,108,'#7e8e80')+ell(247,181,108,103,'#f9eacb')+ell(247,181,103,98,'#b68b4e');
 s+=noodleNest(235,193,76,64,'#f2d397');
 for(const [x,y] of [[280,130],[316,159]])s+=group(x,y,25,`${ell(0,0,31,24,'#936446')}${ell(0,-1,27,20,'#d7b48f')}<path d="M-18 -6C-9 -19 18 -14 18 1C18 16 -16 18 -17 3C-17 -6 9 -9 9 2C9 10 -7 10 -7 3" fill="none" stroke="#aa7756" stroke-width="4"/>`);
 s+=eggHalf(297,222,27)+eggHalf(260,253,-17)+leaf(188,133,-30,.63)+leaf(207,112,8,.6);
 for(let i=0;i<16;i++)s+=scallion(rnd(196,267),rnd(133,194),rnd(180),.9);
 s+=group(180,223,-12,'<path d="M-22 -34L20 -31L25 35L-23 30Z" fill="#3e4936"/><path d="M-17 -26L-12 23M-6 -27L-2 28M6 -25L11 29M-15 -15L17 -11M-14 2L19 5" stroke="#65704d" stroke-width="1" opacity=".6"/>');
 assets['noodles.svg']=dishWrap('日式拉面',s);
}
{
 let s=riceBed(285,177,63,89)+path('M221 91C169 99 141 127 144 179C143 228 172 269 226 273C245 269 257 248 241 224C224 204 243 187 234 165C221 145 247 111 221 91Z','#a26930','stroke="#895323" stroke-width="1"');
 for(const [x,y,a] of [[186,130,12],[216,159,-15],[176,187,23],[210,217,15],[201,248,-15]])s+=chicken(x,y,a,.8);
 for(const [x,y,a] of [[214,117,20],[167,156,-12],[205,185,34],[170,222,10]])s+=group(x,y,a,'<path d="M-13 -10L9 -13L15 6L-6 15L-15 4Z" fill="#e6b667" stroke="#bf8843" stroke-width="1"/><path d="M-9 -7L6 -9L9 0L-5 4Z" fill="#f0cd8b"/>');
 for(const [x,y] of [[187,161],[225,200],[186,244]])s+=group(x,y,20,'<path d="M-10 -7L5 -10L12 2L2 11L-10 5Z" fill="#dc8745"/><path d="M-7 -5L3 -7L7 0L-4 2Z" fill="#edaa64"/>');
 s+=cilantro(282,175,20,.8)+ell(316,236,8,5,'#b44430')+ell(321,244,8,5,'#bd4b36');
 assets['curry.svg']=dishWrap('咖喱鸡肉饭',s);
}
{
 let s='';
 for(const [x,y,a] of [[202,118,-20],[273,113,16],[196,185,-12],[269,181,10]]){
  s+=group(x,y,a,`${ell(0,2,31,28,'#334737')}${ell(0,-1,28,25,'#f5e9cc')}${flecks(40,0,-1,25,22,'#d9caac',.6,1.6)}${ell(0,-1,17,15,'#5e7946')}<path d="M-12 -10L2 -11L5 3L-9 9Z" fill="#e78657"/><path d="M3 -9L13 -5L9 10L0 8Z" fill="#e5c26c"/><path d="M-8 -6L0 -7M-7 0L1 -1" stroke="#ffc99b" stroke-width="1.5"/>`);
 }
 for(const [x,y,a] of [[214,253,-17],[287,249,13]])s+=group(x,y,a,`${riceBed(0,0,30,20)}<path d="M-31 -14Q0 -26 32 -13L31 10Q2 20 -31 9Z" fill="#ec966d" stroke="#d67550" stroke-width="1"/><path d="M-23 -14L-12 10M-10 -18L3 13M5 -18L18 12M19 -16L28 3" stroke="#ffd4b1" stroke-width="3"/>`);
 s+=group(330,189,-20,'<path d="M-15 0Q-13 -13 -4 -8Q-1 -23 7 -12Q21 -18 19 -4Q27 6 12 11Q0 19 -11 8Z" fill="#88a45b"/>')+group(316,130,20,'<path d="M-14 -8Q0 -22 15 -7Q25 2 9 7Q1 21 -9 10Q-24 6 -14 -8Z" fill="#ecc5ae"/><path d="M-9 -6Q2 -12 10 -4M-8 2Q4 -4 12 2" stroke="#d89d8c" fill="none"/>');
 assets['sushi.svg']=dishWrap('寿司拼盘',s);
}
{
 let s='';
 for(const [x,y,a] of [[203,147,-35],[275,166,-20],[265,236,30]]){
  let taco='<path d="M-63 -15Q-42 -53 6 -42Q50 -38 60 -8L50 23Q-2 52 -53 22Z" fill="#d69e4c" stroke="#b67e36" stroke-width="1.5"/><path d="M-54 -10Q-30 -39 6 -31Q40 -26 50 -6L39 14Q-1 30 -45 16Z" fill="#71884a"/>';
  for(let i=0;i<22;i++)taco+=group(rnd(-38,37),rnd(-16,13),rnd(180),'<path d="M-6 -4L1 -7L7 -1L3 6L-5 4Z" fill="#9b6036" stroke="#744327" stroke-width=".5"/>');
  for(let i=0;i<10;i++)taco+=group(rnd(-37,35),rnd(-17,10),rnd(180),'<path d="M-5 -4L4 -5L6 3L-3 5Z" fill="#d95736"/>');
  for(let i=0;i<12;i++)taco+=group(rnd(-34,34),rnd(-15,12),rnd(180),'<path d="M-8 0L8 0" stroke="#f5d486" stroke-width="2.5" stroke-linecap="round"/>');
  taco+='<path d="M-59 -3Q-2 31 57 -2L50 24Q-5 53 -53 23Z" fill="#efc573" stroke="#bf9148" stroke-width="1"/><path d="M-47 12Q0 36 42 13" fill="none" stroke="#f9dda0" stroke-width="3"/>';
  taco+=flecks(22,0,22,43,9,'#c9974b',.7,2);
  s+=group(x,y,a,taco,.95);
 }
 s+=group(172,222,-35,'<path d="M-20 -8Q0 -25 20 -8L0 17Z" fill="#6a8b48"/><path d="M-16 -7Q0 -19 16 -7L0 12Z" fill="#cad892"/><path d="M0 11L0 -14M-1 10L-11 -8M2 10L11 -7" stroke="#f0edc2" stroke-width="1.5"/>')+cilantro(318,128,20,.8);
 assets['taco.svg']=dishWrap('墨西哥塔可',s);
}
{
 let s=ell(248,182,44,42,'#dfd9c5')+ell(248,180,37,35,'#fff8df')+ell(248,180,30,29,'#5e3b27');
 s+=scallion(239,171,12,.8)+scallion(258,187,30,.9)+chili(252,174,20,.35);
 for(let i=0;i<9;i++){
  const a=i*Math.PI*2/9,x=247+Math.cos(a)*88,y=181+Math.sin(a)*83;
  let d='<path d="M-34 9Q-29 -28 0 -30Q31 -29 35 9Q12 28 -13 24Z" fill="#e9d5af" stroke="#c4ae85" stroke-width="1"/><path d="M-32 7Q0 -10 33 7Q12 24 -12 20Z" fill="#fff0cd"/><path d="M-31 8Q0 -7 32 8" stroke="#cfba92" stroke-width="2" fill="none"/>';
  for(let j=0;j<7;j++){const xx=-24+j*8;d+=path(`M${xx} ${n(3+Math.abs(xx)*.16)}Q${xx-5} -12 ${n(xx*.65)} ${n(-27+Math.abs(xx)*.48)}`,'none','stroke="#c6b18b" stroke-width="1.3"');}
  d+='<path d="M-22 6Q0 -2 23 6" fill="none" stroke="#fff7df" stroke-width="3"/>';
  s+=group(x,y,a*180/Math.PI+90,d,.9);
 }
 assets['dumplings.svg']=dishWrap('家常饺子',s);
}
export {assets};

import {writeFile} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
for(const [name, svg] of Object.entries(assets)){await writeFile(fileURLToPath(new URL(name, import.meta.url)), svg, 'utf8');console.log(name);}
