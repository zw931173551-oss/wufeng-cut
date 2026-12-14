// Editable SVG adaptations of the three OpenFilm data panels. No media or ambient clock.
/** @param {'spark'|'bullet'|'dumbbell'} kind @param {number} t @param {any} opts */
export function dataChartScene(kind,t,opts={}){
  const palette={gold:'#ffb331',green:'#b9eb74',purple:'#ceb6ff'};
  const gold=/^#[0-9a-f]{6}$/i.test(opts.accent||'')?opts.accent:palette[opts.palette]||palette.gold,green='#63d398',red='#ff666c',ink='#f6f1e8',muted='#aba69a',dark='#24180b';
  const uid=/^(spark|bullet|dumbbell)$/.test(opts.id||'')?opts.id:kind;
  const clamp=n=>Math.min(1,Math.max(0,n)), mix=(a,b,p)=>a+(b-a)*p;
  const gain=Math.min(2,Math.max(.4,Number(opts.gain)||1));
  const P=(a,b)=>{const p=clamp((clamp(t)-a)/Math.max(.001,(b-a)/gain));return p*p*(3-2*p);};
  const B=(a,b,c,d)=>P(a,b)*(1-P(c,d));
  const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const num=(v,p=0)=>v.toLocaleString('en-US',{minimumFractionDigits:p,maximumFractionDigits:p});
  const g=(body,attrs='')=>`<g ${attrs}>${body}</g>`;
  const op=(p,body)=>g(body,`opacity="${clamp(p)}"`);
  const xy=(x,y,body)=>g(body,`transform="translate(${x} ${y})"`);
  const rect=(x,y,w,h,r,f,s='none',sw=1)=>`<rect x="${x}" y="${y}" width="${Math.max(0,w)}" height="${Math.max(0,h)}" rx="${r}" fill="${f}" stroke="${s}" stroke-width="${sw}"/>`;
  const line=(x,y,x2,y2,s,w=1,a='')=>`<line x1="${x}" y1="${y}" x2="${x2}" y2="${y2}" stroke="${s}" stroke-width="${w}" stroke-linecap="round" ${a}/>`;
  const circle=(x,y,r,f,s='none',w=1,a='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${f}" stroke="${s}" stroke-width="${w}" ${a}/>`;
  const text=(s,x,y,z,f=ink,w=650,anchor='start',mono=false)=>`<text x="${x}" y="${y}" font-size="${z}" font-weight="${w}" fill="${f}" text-anchor="${anchor}"${mono?' font-family="Menlo, monospace"':''}>${esc(s)}</text>`;
  const chip=(s,x,y,w,h,f,c,z=13)=>rect(x,y,w,h,h/2,f)+text(s,x+w/2,y+h*.70,z,c,750,'middle');
  const metrics=(title,s,by,color,p)=>op(p,xy(11*(1-p),0,line(699,by-14,699,by+27,gold,1.25)+text(title,710,by-4,11,muted,700)+text(s,710,by+25,29,color,760,'start',true)));
  const legend={spark:['01','走势微图','SPARKLINE','跟自己比','每个数旁边配一条近 6 个月的小走势线，涨跌一眼看出'],bullet:['02','子弹目标图','BULLET TARGET','跟目标比','画一条目标线，让人只看离目标还差多少'],dumbbell:['03','哑铃差距图','DUMBBELL','跟改前比','改前改后两个点连一根杆，杆越长差距越大']};
  if(!Object.hasOwn(legend,kind))return '';
  const [id,title,en,compare,how]=legend[kind];
  const count=3;
  const label=v=>String(v??'').slice(0,8), safe=(v,x,min=0,max=1e6)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):x;
  const sourceRows=(rows,defaults,map)=>Array.isArray(rows)&&rows.length>=2?rows.slice(0,count).map((r,i)=>map(r||{},defaults[i])):defaults;
  const ringPath=(x,y,r,p,color,w)=>circle(x,y,r,'none',color,w,`pathLength="100" stroke-dasharray="${Math.max(0,p)} 100" stroke-linecap="round" transform="rotate(-90 ${x} ${y})"`);
  const corners=[[63,78,1,1],[897,78,-1,1],[63,477,1,-1],[897,477,-1,-1]].map(([x,y,a,b])=>line(x,y,x+15*a,y,gold,1.5)+line(x,y,x,y+15*b,gold,1.5)).join('');
  const inner=[rect(84,142,593,272,12,'#0a0c0b','#23241e'),rect(688,142,182,272,12,'#0a0c0b','#23241e'),circle(705,158,3.3,red),text('读数 · READOUT',716,162,11,muted,740,'start',true)].join('');
  const defs=`<defs><linearGradient id="${uid}-panel-fill" x2="100%" y2="100%"><stop stop-color="#1c180f"/><stop offset=".44" stop-color="#0d0e0c"/><stop offset="1" stop-color="#281d0f"/></linearGradient></defs>`;
  const reveal=P(.27,.63),footer=opts.showFootnotes===false?'':rect(84,426,786,33,7,'#1c140b','#76552f')+text('✦ 怎么用',95,448,12,gold)+text(how.slice(0,Math.floor(how.length*reveal)),165,448,15)+text('HOW TO',856,448,10,muted,650,'end',true);
  const shell=rect(68,83,824,388,16,`url(#${uid}-panel-fill)`,gold,.8)+corners+rect(88,96,30,26,6,gold)+text(id,103,115,16,dark,800,'middle',true)+text(title,128,115,25)+text(en,130,132,10,muted,700,'start',true)+chip('参照物 · '+compare,742,96,127,25,'#3a2712',gold,13)+inner+footer;
  let left='',right='';
  if(kind==='spark'){
    // Edit labels, values, units, change percentages and y samples here; data is illustrative.
    const defaults=[['涨粉',5000,'',0,25,[.11,.28,.42,.55,.74,.98]],['营收',12,' 万',0,20,[.12,.38,.47,.57,.57,.99]],['利润',4.8,' 万',1,-6,[.96,.76,.86,.56,.44,.13]]];
    const specs=sourceRows(opts.spark?.rows,defaults,(r,d)=>[label(r.label??d[0]),safe(r.value,d[1],-99999,99999),label(r.unit??d[2]),Math.trunc(safe(r.decimals,d[3],0,2)),safe(r.change,d[4],-999,999),Array.isArray(r.points)&&r.points.length>=2?r.points.slice(0,24).map(v=>safe(v,0,0,1)):d[5]]);
    const focus=B(.34,.43,.68,.76),grid=[[101,152],[385,152],[101,278]];
    const chart=(samples,x,y,w,h,color,p,area=true)=>{
      const v=(samples.length-1)*p,i=Math.floor(v),pts=samples.map((q,j)=>[x+w*j/(samples.length-1),y+h*(1-q)]);
      const [a,b]=[pts[i],pts[i+1]||pts[i]],last=[mix(a[0],b[0],v-i),mix(a[1],b[1],v-i)];
      const path=pts.slice(0,i+1).concat([last]).map(([xx,yy],j)=>`${j?'L':'M'}${xx} ${yy}`).join(' ');
      return `<path d="${path} L${last[0]} ${y+h+3} L${x} ${y+h+3}Z" fill="${color}" opacity="${area?.17:0}"/><path d="${path}" stroke="${color}" stroke-width="2.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`+circle(...last,3.6,color);
    };
    let focusLayers='';
    specs.forEach(([label,v,unit,prec,change,points],i)=>{
      const k=P(.08+i*.032,.18+i*.032),n=P(.14+i*.04,.35+i*.04),p=P(.14+i*.04,.37+i*.04),c=change<0?red:gold,badge=(change<0?'▼ ':'▲ ')+Math.abs(change)+'%';
      const [x,y]=grid[i];
      left+=op(k*(1-.86*focus),rect(x,y+10*(1-k),270,118,11,'#20211c','#403d34')+text(label,x+16,y+25,15,muted)+text(num(v*n,prec)+unit,x+16,y+61,31,ink,800,'start',true)+op(n,chip(badge,x+167,y+39,72,23,change<0?'#49272a':'#203d2e',change<0?red:green))+chart(points,x+17,y+71,233,33,c,p));
      const lx=mix(x+17,223+(i===1?23:0),focus),ly=mix(y+64,155+83*i,focus),w=mix(232,393,focus),h=mix(41,69,focus);
      focusLayers+=op(focus,rect(lx,ly,w,h,9,'#28282a',gold,2.6)+text(label,lx-12,ly+h*.59,19,ink,750,'end')+chart(points,lx+12,ly+12,w-24,h-25,c,p));
    });
    left+=focusLayers;
    const judgments=specs.filter(s=>s[4]>0).length;
    const [key,value,unit,prec,change,points]=specs[0], prior=safe(opts.spark?.reference,4000,-99999,99999);
    right=metrics('REF · 参照上个月',num(prior,prec)+unit,186,ink,P(.32,.44))+metrics('NOW · 本月'+key,num(value*P(.41,.53),prec)+unit,250,gold,P(.41,.52))+op(P(.51,.58),text((change<0?'▼ ':'▲ ')+Math.abs(change)+'%',838,240,12,change<0?red:green,800,'middle'))+metrics('VERDICT · 判断',`${judgments}好 · ${specs.length-judgments}坏`,310,green,P(.67,.79))+op(P(.43,.64),chart(points,704,355,150,36,gold,P(.43,.63),false)+text('6 个月前',702,405,10,muted)+text('本月',853,405,10,muted,650,'end'));
  } else if(kind==='bullet'){
    const target=safe(opts.bullet?.target,100,1,9999),data=sourceRows(opts.bullet?.rows,[['涨粉',83],['更新',75],['商单',133]],(r,d)=>[label(r.label??d[0]),safe(r.value,d[1],0,9999)]),maximum=Math.max(safe(opts.bullet?.maximum,140,1,9999),target,...data.map(r=>r[1])),gap=target-data[0][1],x=198,w=294,xGoal=x+w*target/maximum;
    const emph=B(.47,.55,.63,.68),lens=B(.64,.71,.87,.92);
    left=data.map(([label,v],i)=>{
      const p=P(.11+i*.055,.37+i*.05),y=221+62*i,xEnd=x+w*v*p/maximum,under=v<target;
      return op(P(.06+i*.04,.2+i*.04)*(1-.64*Math.max(emph,lens)),text(label,112,y+6,19)+rect(x,y-15,w,29,6,'#1a1c19')+rect(x,y-7,xEnd-x,14,7,under?'#a5a8a0':gold)+line(xGoal,y-17,xGoal,y+17,'#f8ecd8',2)+op(p,under?line(xEnd,y,xGoal,y,red,1.7,'stroke-dasharray="3 5"'):'')+text(num(v*p)+'%',559,y+7,23,ink,760,'end',true)+op(P(.28+i*.05,.43+i*.05),chip(v===target?'已达标':`${under?'差':'超过'} ${Math.abs(v-target)}%`,571,y-12,89,23,under?'#441d22':'#183b2c',under?red:green,12)));
    }).join('');
    left+=op(emph,rect(xGoal-18,185,36,192,12,'#5a27284f',red,2.6)+line(xGoal,180,xGoal,374,gold,1.6,'stroke-dasharray="4 6"')+chip('目标线',xGoal-40,154,80,26,gold,dark));
    const lensEnd=402-clamp(gap/30)*42+clamp(-gap/30)*42,lensColor=gap>0?red:green;
    left+=op(lens,line(438,204,471,174,gold,8)+circle(402,239,57,'#24262b','#fff0cc',3)+rect(356,231,lensEnd-356,16,7,'#a8aaa5')+line(402,195,402,284,'#fff0cc',4)+line(lensEnd,239,402,239,lensColor,2)+line(lensEnd,227,lensEnd,251,lensColor,1.8)+line(402,227,402,251,lensColor,1.8)+op(P(.70,.76),chip(gap===0?'已达标':(gap>0?'差 ':'超出 ')+Math.abs(gap)+'%',275,209,85,27,lensColor,dark,14)));
    const q=P(.52,.78), ratio=data[0][1]*q/target*100;
    right=metrics('TARGET · 目标',target+'%',186,ink,P(.35,.47))+metrics('DONE · '+data[0][0]+'完成',num(data[0][1]*q)+'%',248,gold,P(.48,.61))+metrics(gap<0?'GAP · 超出':'GAP · 还差',Math.abs(gap)+'%',308,lensColor,P(.69,.82))+op(P(.52,.64),circle(784,372,27,'none','#363126',5)+ringPath(784,372,27,Math.min(100,ratio),gold,5)+text(num(ratio)+'%',784,377,16,ink,780,'middle',true));
  } else {
    const unit=label(opts.dumbbell?.unit??'万'),data=sourceRows(opts.dumbbell?.rows,[['教程类',3.2,5.1],['测评类',2.1,2.6],['口播类',1.8,4]],(r,d)=>[label(r.label??d[0]),safe(r.before,d[1],0,99999),safe(r.after,d[2],0,99999)]),focus=P(.47,.62),hi=P(.5,.65);
    const diff=([,a,b])=>Math.abs(b-a),largest=data.reduce((best,row,i)=>diff(row)>diff(data[best])?i:best,0),[focusLabel,a,b]=data[largest];
    const extent=data.flatMap(r=>r.slice(1)),lo=Math.min(1,...extent),hiValue=Math.max(6,...extent),tick=i=>mix(lo,hiValue,i/5),x=n=>mix(246,263,focus)+(n-lo)/(hiValue-lo)*mix(315,365,focus),y=i=>214+i*60,delta=(v,p=1)=>(v<0?'−':'+')+num(Math.abs(v)*p,1);
    left=op(P(.08,.2),Array.from({length:6},(_,i)=>line(x(tick(i)),179,x(tick(i)),374,'#464944',.8,'stroke-dasharray="2 6"')+text(num(tick(i),hiValue===6&&lo===1?0:1),x(tick(i)),395,13,muted,700,'middle',true)).join(''));
    data.forEach(([name,before,after],i)=>{
      const k=P(.11+i*.048,.25+i*.048),grow=P(.24+i*.047,.43+i*.053),yy=y(i),a=x(before),bb=x(mix(before,after,grow)),fall=after<before,bColor=fall?red:green,c=i===largest?gold:bColor;
      left+=op(k,text(name,111,yy+6,19)+circle(a,yy,6,'#191c1b',muted,2)+op(grow,line(a,yy,bb,yy,c,5)+circle(bb,yy,6,bColor)+text(delta(after-before),(a+bb)/2,yy-13,13,bColor,750,'middle',true)+text(num(after)+unit,bb+(fall?-14:14),yy+5,14,bColor,720,fall?'end':'start'))+text(num(before),a+(fall?14:-14),yy+5,14,muted,750,fall?'start':'end',true));
    });
    const iy=y(largest),xa=x(a),xb=x(b),fall=b<a,bColor=fall?red:green;
    left+=op(hi,rect(Math.min(xa,xb)-34,iy-24,Math.abs(xb-xa)+82,47,12,'none',gold,2.5)+chip('改前',xa+(fall?48:-105),iy-11,53,22,'#989da5',dark,12)+op(P(.64,.77),chip('改后',xb-26,iy-53,52,22,bColor,dark,12))+op(B(.55,.62,.82,.96),circle(xa,iy,11+12*P(.56,.94),'none',gold,1.2)+circle(xb,iy,9+9*P(.67,.94),'none',bColor,1.2)));
    const r1=P(.49,.64),r2=P(.64,.79),r3=P(.78,.9),barTop=Math.max(a,b,1),h0=39*a/barTop*r1,h1=39*b/barTop*r2;
    right=metrics('BEFORE · 改前 '+focusLabel,num(a*r1)+' '+unit,186,ink,r1)+metrics('AFTER · 改后',num(b*r2)+' '+unit,247,bColor,r2)+metrics('GAP · 差距',delta(b-a,r3)+' '+unit,307,gold,r3)+rect(725,397-h0,39,h0,4,'#a7a9a2')+rect(792,397-h1,39,h1,4,bColor);
  }
  return defs+shell+left+right;
}
