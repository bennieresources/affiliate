
const C={paper:'#f8f5ec',ink:'#28372f',muted:'#546458',line:'#c7cec1',white:'#fffdf6',cream:'#ebe5d5',shadow:'#dbe0d4',gold:'#ca954f'};
const themes={
 'printify-review':{kicker:'PRINT ON DEMAND / REVIEW',title:['Printify','Provider network'],subtitle:'Design, production and delivery',kind:'network',accent:'#285c45',soft:'#d9e8d7'},
 'pod-pillar':{kicker:'PRINT ON DEMAND / FIELD GUIDE',title:['From idea','to first order'],subtitle:'A practical fulfilment workflow',kind:'network',accent:'#285c45',soft:'#d9e8d7'},
 'printify-tutorial':{kicker:'PRINT ON DEMAND / TUTORIAL',title:['Build your','first product'],subtitle:'Artwork, sample and listing',kind:'workflow',accent:'#36634d',soft:'#e0ebd9'},
 'etsy-printify':{kicker:'ECOMMERCE / INTEGRATION',title:['Connect your','Etsy store'],subtitle:'Storefront and fulfilment flow',kind:'store',accent:'#9a5d35',soft:'#f1dfc9'},
 'canva-to-printify':{kicker:'DESIGN / PRODUCTION',title:['Artwork to','print-ready'],subtitle:'Canvas, dimensions and export',kind:'design',accent:'#4e617b',soft:'#e2e7ed'},
 'best-products':{kicker:'PRINT ON DEMAND / PRODUCT RESEARCH',title:['Choose your','product mix'],subtitle:'Compare samples and risks',kind:'products',accent:'#8c5147',soft:'#f0dcd5'},
 'etsy-pricing':{kicker:'ECOMMERCE / UNIT ECONOMICS',title:['Price is not','your profit'],subtitle:'Production, fees and contribution',kind:'pricing',accent:'#a16d34',soft:'#efe4cc'},
 'creator-tools':{kicker:'CREATOR TOOLS / WORKFLOW',title:['Design and','mockup tools'],subtitle:'Build a useful creative workflow',kind:'design',accent:'#675675',soft:'#e9dfed'},
 'website-stack':{kicker:'WEBSITE / INFRASTRUCTURE',title:['A lean','website stack'],subtitle:'Domain, hosting and analytics',kind:'stack',accent:'#385e79',soft:'#dbe7ed'},
 'shopify':{kicker:'ECOMMERCE / PLATFORM GUIDE',title:['Your online','storefront'],subtitle:'Products, checkout and fulfilment',kind:'store',accent:'#42664c',soft:'#e0ead9'},
 'leadpages':{kicker:'MARKETING / PLATFORM GUIDE',title:['A focused','landing page'],subtitle:'Offer, form and follow-up',kind:'landing',accent:'#675675',soft:'#e9dfed'},
 'printful':{kicker:'PRINT ON DEMAND / PLATFORM GUIDE',title:['Printful','Fulfilment'],subtitle:'Products, printing and shipping',kind:'products',accent:'#8c5147',soft:'#f0dcd5'},
 'namecheap':{kicker:'WEBSITE / DOMAIN GUIDE',title:['Your domain','and email'],subtitle:'Choose and manage your address',kind:'stack',accent:'#a16d34',soft:'#efe4cc'},
 'resources':{kicker:'BENNIE TAY RESOURCES',title:['Better business','decisions'],subtitle:'Guides, calculators and workbooks',kind:'pricing',accent:'#285c45',soft:'#d9e8d7'}
};
export const editorialCovers=['pod-pillar','printify-review','printify-tutorial','etsy-printify','canva-to-printify','best-products','etsy-pricing','creator-tools','website-stack'];
export const ogThemes={'og-image.png':'resources','og-image-default.png':'resources','og-printify.png':'printify-review','og-shopify.png':'shopify','og-leadpages.png':'leadpages','og-printful.png':'printful','og-bluehost.png':'website-stack','og-namecheap.png':'namecheap'};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
function scene(key){
 const t=themes[key];if(!t)throw Error('Unknown editorial art '+key);
 const a=t.accent,s=t.soft,p=[];
 const rect=(x,y,w,h,fill,stroke=null,r=0)=>p.push({type:'rect',x,y,w,h,fill,stroke,r});
 const circle=(x,y,r,fill)=>p.push({type:'circle',x,y,r,fill});
 const poly=(points,fill)=>p.push({type:'poly',points,fill});
 const line=(x1,y1,x2,y2,color,w=3)=>{const dx=x2-x1,dy=y2-y1,d=Math.hypot(dx,dy)||1,ux=-dy*w/(2*d),uy=dx*w/(2*d);poly([[x1+ux,y1+uy],[x2+ux,y2+uy],[x2-ux,y2-uy],[x1-ux,y1-uy]],color);};
 const text=(x,y,value,size,fill=C.ink,serif=false)=>p.push({type:'text',x,y,value,size,fill,serif});
 const card=(x,y,w,h)=>{rect(x+8,y+9,w,h,C.shadow,null,12);rect(x,y,w,h,C.white,C.line,12);};
 const arrow=(x1,y1,x2,y2)=>{line(x1,y1,x2,y2,a,4);let d=Math.atan2(y2-y1,x2-x1);poly([[x2,y2],[x2-14*Math.cos(d-.5),y2-14*Math.sin(d-.5)],[x2-14*Math.cos(d+.5),y2-14*Math.sin(d+.5)]],a);};
 const shirt=(x,y,z=1,fill=a)=>{const q=[[0,32],[35,4],[72,0],[91,23],[110,0],[147,4],[182,32],[160,78],[139,66],[139,168],[43,168],[43,66],[22,78]].map(([u,v])=>[x+u*z,y+v*z]);poly(q,fill);poly([[x+72*z,y],[x+91*z,y+23*z],[x+110*z,y]],C.white);rect(x+66*z,y+80*z,50*z,30*z,C.cream,null,3);line(x+70*z,y+101*z,x+111*z,y+101*z,C.gold,3);};
 const parcel=(x,y,z=1)=>{poly([[x,y+28*z],[x+70*z,y],[x+140*z,y+28*z],[x+70*z,y+58*z]],'#ead2a1');poly([[x,y+28*z],[x+70*z,y+58*z],[x+70*z,y+136*z],[x,y+105*z]],'#c69a5e');poly([[x+70*z,y+58*z],[x+140*z,y+28*z],[x+140*z,y+105*z],[x+70*z,y+136*z]],'#ae7843');poly([[x+27*z,y+17*z],[x+97*z,y+45*z],[x+113*z,y+38*z],[x+43*z,y+10*z]],'#fff4d4');rect(x+87*z,y+72*z,32*z,21*z,C.white);};
 const laptop=(x,y,w,h,mode='store')=>{card(x,y,w,h);rect(x+12,y+12,w-24,h-24,C.white,C.line,6);rect(x+12,y+12,w-24,25,a,null,5);[0,1,2].forEach(i=>circle(x+24+i*11,y+24,3,C.white));if(mode==='store'){rect(x+30,y+53,w-60,42,s,null,5);rect(x+40,y+65,w*.35,8,a);for(let i=0;i<3;i++){const xx=x+30+i*(w-52)/3;rect(xx,y+110,(w-78)/3,h-140,i===1?C.cream:s,null,4);rect(xx+7,y+h-22,(w-92)/3,5,a);}}else{rect(x+25,y+50,w*.56,h-67,s,null,4);poly([[x+35,y+h-32],[x+w*.29,y+75],[x+w*.5,y+h-32]],a);circle(x+w*.45,y+65,13,C.gold);for(let i=0;i<4;i++)rect(x+w*.66,y+54+i*18,w*.24,7,i===0?a:C.line,null,3);}};
 rect(0,0,1200,630,C.paper);rect(0,0,1200,12,a);rect(39,39,1122,552,C.paper,C.line,16);
 rect(595,60,545,510,s,null,14);
 // A quiet editorial title area, not a simulated platform screenshot.
 rect(78,78,54,5,a);text(78,117,t.kicker,18,a);
 text(78,220,t.title[0],56,C.ink,true);text(78,288,t.title[1],56,C.ink,true);
 rect(78,316,92,4,a);text(78,370,t.subtitle,22,C.muted);
 line(78,500,530,500,C.line,2);text(78,536,'BENNIE TAY RESOURCES',17,a);text(78,559,'INDEPENDENT EDITORIAL ILLUSTRATION',12,C.muted);
 if(t.kind==='network'){
  card(626,110,230,240);shirt(650,137,1,a);text(647,326,'DESIGN & PRODUCT',14,C.muted);
  card(935,100,173,105);rect(951,121,34,34,a,null,6);rect(995,121,93,8,C.line);rect(995,139,70,7,C.line);text(951,184,'PROVIDER A',14,a);
  card(935,225,173,105);rect(951,246,34,34,C.gold,null,6);rect(995,246,93,8,C.line);rect(995,264,70,7,C.line);text(951,309,'PROVIDER B',14,a);
  arrow(865,208,925,155);arrow(865,241,925,276);
  card(733,393,320,145);parcel(756,409,.8);text(889,448,'FULFILMENT',19,a);text(889,477,'PRINT & SHIP',15,C.muted);arrow(1020,343,1008,382);
 }else if(t.kind==='products'){
  card(625,115,239,245);shirt(654,146,.98,a);text(650,339,'APPAREL',15,a);
  card(887,115,219,245);rect(930,170,95,111,C.white,a,10);circle(1032,216,31,a);circle(1032,216,19,C.white);rect(930,178,95,94,C.white,null,8);rect(947,207,60,24,C.gold,null,4);text(914,339,'DRINKWARE',15,a);
  card(625,386,481,143);rect(652,407,206,97,a,null,9);poly([[669,483],[723,428],[786,482]],C.cream);circle(810,437,14,C.gold);text(883,451,'DESK MAT',20,a);text(883,478,'Compare samples',15,C.muted);
 }else if(t.kind==='pricing'){
  card(629,102,469,327);rect(650,125,427,47,a,null,5);text(669,157,'ORDER ECONOMICS',20,C.white);
  const rows=[['SELLING PRICE',330],['PRODUCTION',198],['FEES + DELIVERY',120],['CONTRIBUTION',166]];
  rows.forEach(([label,len],i)=>{const y=194+i*54;rect(650,y,427,43,i%2?C.cream:C.paper,null,4);text(663,y+27,label,13,C.ink);rect(832,y+14,len/1.55,15,i===3?a:C.gold,null,3);});
  card(754,449,344,86);circle(794,490,22,a);line(783,490,791,499,C.white,4);line(791,499,807,480,C.white,4);text(833,496,'CONTRIBUTION',19,a);
 }else if(t.kind==='stack'){
  const labels=['DOMAIN & EMAIL','HOSTING & SITE','MEASUREMENT'];labels.forEach((v,i)=>{let x=660+i*26,y=111+i*140;card(x,y,396,110);rect(x+18,y+19,72,72,i===1?a:C.cream,null,8);if(i===0){circle(x+54,y+55,25,a);line(x+30,y+55,x+78,y+55,C.white,3);line(x+54,y+30,x+54,y+80,C.white,3);}else if(i===1){[0,1,2].forEach(j=>{rect(x+31,y+31+j*17,46,12,C.white,null,2);circle(x+69,y+37+j*17,3,C.gold);});}else{[22,38,54].forEach((h,j)=>rect(x+31+j*14,y+75-h,10,h,a));}text(x+109,y+54,v,19,a);rect(x+109,y+70,170,7,C.line,null,3);if(i<2)arrow(x+190,y+113,x+216,y+134);});
 }else if(t.kind==='design'){
  laptop(631,115,475,298,'design');card(685,439,421,94);['#285c45','#ca954f','#8c5147','#dbe7ed','#28372f'].forEach((v,i)=>rect(707+i*52,459,40,40,v,null,7));text(985,484,'EXPORT',15,a);
 }else if(t.kind==='workflow'){
  card(630,115,220,200);laptop(646,132,186,126,'design');text(647,292,'01 / ARTWORK',15,a);
  card(892,115,213,200);shirt(922,134,.79,a);text(910,292,'02 / SAMPLE',15,a);arrow(858,215,883,215);
  card(754,371,351,160);laptop(769,383,152,120);text(938,438,'03 / LIST',16,a);text(938,465,'CHECK & PUBLISH',12,C.muted);arrow(996,322,996,361);
 }else{
  laptop(628,109,480,322,t.kind==='landing'?'design':'store');card(738,450,370,83);
  if(t.kind==='landing'){rect(758,470,147,35,s,null,5);rect(917,470,164,35,a,null,5);text(946,493,'SIGN UP',14,C.white);}else{parcel(757,458,.43);text(836,486,'ORDER TO FULFILMENT',17,a);}
 }
 return p;
}
export function renderEditorialSvg(key){
 const p=scene(key);
 const shapes=p.map(o=>{if(o.type==='rect')return '<rect x="'+o.x+'" y="'+o.y+'" width="'+o.w+'" height="'+o.h+'" rx="'+o.r+'" fill="'+o.fill+'"'+(o.stroke?' stroke="'+o.stroke+'" stroke-width="2"':'')+'/>';if(o.type==='circle')return '<circle cx="'+o.x+'" cy="'+o.y+'" r="'+o.r+'" fill="'+o.fill+'"/>';if(o.type==='poly')return '<polygon points="'+o.points.map(q=>q.join(',')).join(' ')+'" fill="'+o.fill+'"/>';return '<text x="'+o.x+'" y="'+o.y+'" fill="'+o.fill+'" font-family="'+(o.serif?'Georgia,serif':'Arial,sans-serif')+'" font-size="'+o.size+'" font-weight="'+(o.serif?'400':'600')+'">'+esc(o.value)+'</text>';}).join('');
 return '<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630" role="img" aria-label="'+esc(themes[key].title.join(' '))+'">'+shapes+'</svg>';
}
// A dependency-free 5x7 font for PNG cards, using the same artwork geometry.
const glyphs={
 A:'01110/10001/10001/11111/10001/10001/10001',B:'11110/10001/10001/11110/10001/10001/11110',C:'01111/10000/10000/10000/10000/10000/01111',D:'11110/10001/10001/10001/10001/10001/11110',E:'11111/10000/10000/11110/10000/10000/11111',F:'11111/10000/10000/11110/10000/10000/10000',G:'01111/10000/10000/10111/10001/10001/01111',H:'10001/10001/10001/11111/10001/10001/10001',I:'111/010/010/010/010/010/111',J:'00111/00010/00010/00010/10010/10010/01100',K:'10001/10010/10100/11000/10100/10010/10001',L:'10000/10000/10000/10000/10000/10000/11111',M:'10001/11011/10101/10101/10001/10001/10001',N:'10001/11001/10101/10011/10001/10001/10001',O:'01110/10001/10001/10001/10001/10001/01110',P:'11110/10001/10001/11110/10000/10000/10000',Q:'01110/10001/10001/10001/10101/10010/01101',R:'11110/10001/10001/11110/10100/10010/10001',S:'01111/10000/10000/01110/00001/00001/11110',T:'11111/00100/00100/00100/00100/00100/00100',U:'10001/10001/10001/10001/10001/10001/01110',V:'10001/10001/10001/10001/10001/01010/00100',W:'10001/10001/10001/10101/10101/11011/10001',X:'10001/10001/01010/00100/01010/10001/10001',Y:'10001/10001/01010/00100/00100/00100/00100',Z:'11111/00001/00010/00100/01000/10000/11111','0':'01110/10001/10011/10101/11001/10001/01110','1':'010/110/010/010/010/010/111','2':'01110/10001/00001/00010/00100/01000/11111','3':'11110/00001/00001/01110/00001/00001/11110','/':'00001/00001/00010/00100/01000/10000/10000','&':'01100/10010/10100/01000/10101/10010/01101','+':'00000/00100/00100/11111/00100/00100/00000','-':'00000/00000/00000/11111/00000/00000/00000'};
export function renderEditorialRgb(key){
 const width=1200,height=630,stride=1+width*3,raw=Buffer.alloc(stride*height);
 const rgb=h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)];
 function span(y,x1,x2,c){if(y<0||y>=height)return;const start=Math.max(0,Math.ceil(x1)),end=Math.min(width,Math.ceil(x2));for(let x=start;x<end;x++){const k=y*stride+1+x*3;raw[k]=c[0];raw[k+1]=c[1];raw[k+2]=c[2];}}
 function rect(x,y,w,h,c){for(let yy=Math.max(0,Math.floor(y));yy<Math.min(height,Math.ceil(y+h));yy++)span(yy,x,x+w,c);}
 function poly(points,c){const min=Math.max(0,Math.floor(Math.min(...points.map(q=>q[1])))),max=Math.min(height,Math.ceil(Math.max(...points.map(q=>q[1]))));for(let y=min;y<max;y++){const cross=[];for(let i=0;i<points.length;i++){const [x1,y1]=points[i],[x2,y2]=points[(i+1)%points.length];if((y1<=y&&y2>y)||(y2<=y&&y1>y))cross.push(x1+(y-y1)*(x2-x1)/(y2-y1));}cross.sort((a,b)=>a-b);for(let j=0;j+1<cross.length;j+=2)span(y,cross[j],cross[j+1],c);}}
 for(const o of scene(key)){const c=rgb(o.fill);if(o.type==='rect'){if(o.stroke){rect(o.x,o.y,o.w,o.h,rgb(o.stroke));rect(o.x+2,o.y+2,o.w-4,o.h-4,c);}else rect(o.x,o.y,o.w,o.h,c);}else if(o.type==='poly')poly(o.points,c);else if(o.type==='circle'){for(let y=Math.ceil(o.y-o.r);y<o.y+o.r;y++){let half=Math.sqrt(Math.max(0,o.r*o.r-(y-o.y)**2));span(y,o.x-half,o.x+half,c);}}else{let scale=Math.max(1,Math.floor(o.size/9));const chars=String(o.value).toUpperCase().split('');const units=chars.reduce((n,ch)=>n+(glyphs[ch]?.split('/')[0].length||3)+1,0);if(o.x<595)scale=Math.min(scale,Math.max(1,Math.floor((550-o.x)/units)));let x=o.x;for(const ch of chars){const rows=glyphs[ch]?.split('/');if(rows){rows.forEach((row,i)=>[...row].forEach((v,j)=>{if(v==='1')rect(x+j*scale,o.y-7*scale+i*scale,scale,scale,c);}));x+=(rows[0].length+1)*scale;}else x+=4*scale;}}}
 return raw;
}
