// 窓の情景。320×140の荒いドットで、残り日数 rem から毎回描く。
const Scene = (() => {
 const W=320,H=140,cv=document.getElementById('scene'),x=cv.getContext('2d');
 cv.width=W;cv.height=H;
 const WX=14,WY=5,WW=292,WH=103,HZ=78;           // 窓と水平線
 const img=x.createImageData(WW,WH);
 const B=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>v/16-.5);
 const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
 const mix=(a,b,t)=>a.map((v,i)=>v+(b[i]-v)*t);
 const css=a=>`rgb(${a.map(v=>Math.max(0,Math.min(255,v))|0)})`;
 const rnd=s=>{let v=Math.sin(s*127.1+311.7)*43758.5453;return v-Math.floor(v)};
 // 日ごとの空 [夕方の上,下, 夜の上,下]
 const SKY={7:['#26406e','#f09a62','#0b1430','#24345e'],6:['#2b3a68','#e88a5a','#0f1432','#30315e'],5:['#33295a','#dd6a55','#150f30','#47294e'],
  4:['#41222f','#cc5a38','#1f0f1d','#65302c'],3:['#4a1a1c','#c44a26','#2c0d13','#8a3220'],2:['#0f4142','#7fb096','#0b3338','#4f917f'],1:['#4d4a78','#d8c9d6','#6b6796','#f1e2dd']};
 for(const d in SKY)SKY[d]=SKY[d].map(hex);
 const LIT=[0,0,.05,.16,.3,.46,.6,.72],FIRE=[0,0,2,8,6,1,0,0],SHOOT=[0,9,3,2,1,0,0,0];
 const far=[],near=[];
 for(let i=0,p=WX+52;p<WX+WW;i++){const w=6+rnd(i)*10|0;far.push([p,w,8+rnd(i+50)*20|0]);p+=w+(rnd(i+9)*3|0)}
 for(let i=0,p=WX+34;p<WX+WW;i++){const w=9+rnd(i+200)*11|0;near.push([p,w,5+rnd(i+250)*13|0]);p+=w+1}
 const SPOT={'灯台':[27,66],'酒場':[50,98],'寺':[69,93],'理髪店':[90,99],'団地':[111,87],'天文台':[284,61],'駅':[205,98],'学校':[222,90],'病院':[239,82],'新聞社':[255,88],'警察':[270,97],'工場':[293,92],'公衆電話':[60,104],'動物園':[196,90],'市外':[40,77],'研究所':[262,72]};
 let shot=[],beamTo=0;
 const R=(a,b,w,h,c)=>{x.fillStyle=c;x.fillRect(a|0,b|0,w|0,h|0)};
 const radius=rem=>14*Math.pow(Math.max(rem,.004),-.75);
 function pos(rem){const k=Math.max(0,Math.min(1,(6.25-rem)/6));return [252-86*k*k-6*k,27+20*k]}

 function draw(s){ // {day,frac,rem,lit,ring,talk,time,phone,white,seated}
  const {day,frac,rem}=s,hush=day===1?1:s.hush||0,time=s.time,f=Math.floor(time*10),[mx,my]=pos(rem),mr=radius(rem);
  const sk=SKY[day],n=Math.min(1,frac*2.2),top=mix(sk[0],sk[2],n),bot=mix(sk[1],sk[3],n);
  const glow=mix([255,226,190],[226,255,238],day<=2?1:0),power=mr*mr*(day===1?1.5:3.2),px=img.data;
  const tail=mr*5+16,rot=.34;
  for(let j=0;j<WH;j++)for(let i=0;i<WW;i++){
   const X=i+WX,Y=j+WY,d=B[(i&3)+(j&3)*4],k=Math.min(1,j/(HZ-WY)),dx=X-mx,dy=Y-my,q=dx*dx+dy*dy;
   let g=power/(q+mr*mr*.9+6);
   const u=dx*Math.cos(rot)-dy*Math.sin(rot),v=dx*Math.sin(rot)+dy*Math.cos(rot);
   if(u>0){const wd=mr*.8+u*.22;g+=.6*Math.max(0,1-u/tail)*Math.max(0,1-Math.abs(v)/wd)}
   g=Math.min(1,g);const o=(j*WW+i)*4;
   for(let c=0;c<3;c++){let val=top[c]+(bot[c]-top[c])*Math.pow(k,1.6);val+=(glow[c]-val)*g;px[o+c]=Math.round((val+d*26)/13)*13}
   px[o+3]=255;
  }
  x.fillStyle='#000';x.fillRect(0,0,W,H);x.putImageData(img,WX,WY);
  x.save();x.beginPath();x.rect(WX,WY,WW,WH);x.clip();
  if(day>3)for(let i=0;i<34;i++)if(n>.35&&rnd(i+f*.013|0)>.1)R(WX+rnd(i+700)*WW,WY+rnd(i+800)*48,1,1,`rgba(255,255,255,${(.7*n*rnd(i+3)).toFixed(2)})`);
  // 本体。芯はごつごつした岩、日が迫るほど表面が見える
  const core=Math.max(1.5,mr*.62);
  for(let j=-Math.ceil(core);j<=core&&core<260;j++){const half=Math.sqrt(core*core-j*j)*(1+.07*Math.sin(j*.9+2));if(my+j<WY||my+j>WY+WH)continue;R(mx-half,my+j,half*2,1,'#fffdf2')}
  if(mr>9){const c=day===1?'#e9c9b8':'#d9e8cf',c2=day===1?'#b98f8d':'#a9c4a8';for(let i=0;i<26;i++){const a=rnd(i+30)*6.28,q=Math.sqrt(rnd(i+60))*core*.8,w=Math.max(1,core*(.05+rnd(i+90)*.17));R(mx+Math.cos(a)*q,my+Math.sin(a)*q,w*1.5,w*.7,i%3?c:c2)}}
  if(rnd(f)<SHOOT[day]*.035)shot.push([WX+rnd(f+1)*WW,WY,0]);
  shot=shot.filter(p=>p[2]<9);for(const p of shot){R(p[0]-p[2]*4,p[1]+p[2]*4,3,1,'#fff');R(p[0]-p[2]*4+3,p[1]+p[2]*4-1,3,1,'#ffffff88');p[2]+=.4}
  if(day<=4)shower(time,[0,0,20,7,2][day],'#fff',day===2?'#a9d8c4':'#e8a08a');
  // 海
  const sea=mix(bot,[14,26,44],day===1?.35:.62);R(WX,HZ,WW,30,css(sea));
  for(let i=0;i<22;i++){const y=HZ+1+rnd(i)*24;R(WX+(rnd(i+40)*62+Math.sin(time*.6+i)*2),y,3+rnd(i)*5,1,css(mix(sea,glow,.35)))}
  // 街
  const lf=LIT[day],shade=day===1?.32:.16,cf=css(mix([16,20,34],bot,shade+.12)),cn=css(mix([12,14,24],bot,shade));
  x.fillStyle=cf;x.beginPath();x.moveTo(250,HZ+8);x.lineTo(272,66);x.lineTo(296,65);x.lineTo(312,76);x.lineTo(312,HZ+30);x.lineTo(250,HZ+30);x.fill();
  far.forEach(([p,w,h],i)=>{const y=HZ+8-h;R(p,y,w,h+30,cf);for(let a=p+1;a<p+w-1;a+=2)for(let b=y+2;b<HZ+10;b+=3)if(rnd(a*7+b*13)<lf*.7)R(a,b,1,1,'#e9b96e')});
  near.forEach(([p,w,h],i)=>{const y=HZ+20-h;R(p,y,w,h+20,cn);for(let a=p+2;a<p+w-2;a+=3)for(let b=y+2;b<WY+WH-2;b+=4)if(rnd(a*3+b*17+i)<lf*.75)R(a,b,2,1+(i&1),rnd(a+b)>.75?'#cfe0e6':'#ffd48a')});
  // 車の列
  if(day>=5){const m=day===7?9:day===6?26:40;for(let i=0;i<m;i++){const sp=day===5?3:day===6?6:12;R(WX+36+((i*WW/m+time*sp)%(WW-36)),103+(i%2)*2,2,1,i%2?'#ff6a4d':'#fff0c8')}}
  if(day===4||day===3)for(let i=0;i<34;i++)R(WX+38+i*7.4,103+(i%2)*2,2,1,i%5?'#231a20':'#ff6a4d');
  marks(s,cn,f);
  // 火と煙
  for(let i=0;i<FIRE[day];i++){const p=60+((i*61)%232),y=HZ+12+rnd(i+5)*8;if(day!==2)for(let k=0;k<16;k++){const u=(k+time*2+i)%16;R(p+Math.sin(u*.5+i)*2+u*.9,y-u*3.2,3+u*.45,3,`rgba(28,18,24,${(.5*(1-u/16)).toFixed(2)})`)}
   for(let k=0;k<5;k++)R(p-3+k*1.5,y-2-rnd(f+k+i*9)*6,2,3+rnd(f+k)*4,k%2?'#ff7a2e':'#ffd35a')}
  if(day<=3)for(let i=0;i<(day===1?70:44);i++){const up=day===1?-1:1,y=((rnd(i)*WH+up*time*(5+rnd(i+4)*7))%WH+WH)%WH;R(WX+(rnd(i+20)*WW+Math.sin(time+i)*4),WY+y,1,1,day===3?'#e8c8b8aa':'#ffffffaa')}
  // 科学者の電話のあいだ、窓は墨と白だけになる。黒い空、白い輪郭の街、斜めに降る石
  if(hush>0)ink(s,hush,mx,my,mr);
  x.restore();
  room(s,mr,glow);
  if(hush>0){x.globalCompositeOperation='saturation';x.fillStyle=`rgba(128,128,128,${hush})`;x.fillRect(0,0,W,H);x.globalCompositeOperation='source-over';
   // 色が残るのは、つないだ人の灯だけ
   if(day===1){x.save();x.beginPath();x.rect(WX,WY,WW,95);x.rect(WX,100,68,8);x.rect(232,100,WX+WW-232,8);x.clip();lights(s);x.restore()}}
  if(s.white>0){x.fillStyle=`rgba(255,255,255,${s.white})`;x.fillRect(0,0,W,H)}
 }
 // 斜めに降る石。n:数。大きいものは頭に岩肌が見える
 function shower(t,n,c1,c2,many){for(let i=0;i<n;i++){
  const big=i%(many?4:6)===0,sp=big?.03:.05+rnd(i+31)*.07,q=(t*sp+rnd(i+11))%1,a=WX+WW*(rnd(i+61)*1.45)-q*130,b=WY-30+q*118,l=big?46:10+rnd(i+41)*30;
  if(many)for(let k=0;k<l;k++){const w=big?Math.max(1,5-k*.11):1;R(a+k-1,b-k*.78-1,w+2,w+2,'#070708')}
  if(many&&big){R(a-4,b-2,10,8,'#070708');R(a-3,b-3,8,10,'#070708')}
  for(let k=0;k<l;k++){const w=big?Math.max(1,5-k*.11):k<l*.3&&i%3===0?2:1;R(a+k,b-k*.78,w,w,k<l*.62?c1:c2)}
  if(big){R(a-3,b-1,8,6,c1);R(a-2,b-2,6,8,c1);R(a-1,b,2,2,'#111');R(a+2,b+2,1,2,'#111');R(a,b+4,1,1,'#111')}}}
 // 墨と白の窓。科学者の電話のあいだと、最後の夜
 function ink(s,h,mx,my,mr){
  const t=s.time,end=s.day===1,K='#070708',f=end?s.frac:0,rr=end?mr*(.42+.4*f**6):mr;x.globalAlpha=h;R(WX,WY,WW,WH,K);
  const lo=end?34:46;for(let j=lo;j<HZ-WY+10;j++)for(let i=0;i<WW;i++)if((j-lo)/(HZ-WY+4-lo)+B[(i&3)+(j&3)*4]*.9>.6)R(WX+i,WY+j,1,1,'#f4f4f2');
  for(let i=0;i<110;i++)R(WX+rnd(i+700)*WW,WY+rnd(i+800)*50,1,1,i%4?'#8b8b8b':'#fff');
  for(let k=0;k<70;k++)R(mx+rr*.5+k,my-rr*.4-k*.6,2,Math.max(1,rr*1.1*(1-k/70)),k<44||k%2?'#fff':'#8b8b8b');
  if(!end)shower(t,10,'#fff','#9a9a9a');
  // 本体の岩。右上から光が当たり、左下は点描の影に沈む
  for(let j=-Math.ceil(rr);j<=rr;j++){const w=Math.sqrt(Math.max(0,rr*rr-j*j))*(1+Math.min(.05,1.2/rr)*Math.sin(j*.7))|0,Y=(my|0)+j;if(Y<WY||Y>108)continue;R((mx|0)-w-1,Y,w*2+2,1,K);for(let i=-w;i<w;i++){const X=(mx|0)+i;if((i-j)/rr*.5+.72+B[(X&3)+(Y&3)*4]*.8>.5)R(X,Y,1,1,'#fff')}}
  if(rr>7){x.save();x.beginPath();x.rect(WX,WY,WW,103);x.clip();for(let i=0;i<16;i++){const a=rnd(i+30)*6.28,q=rr*.82*Math.sqrt(rnd(i+60)),w=Math.max(1.5,rr*(.05+rnd(i+90)*.12)),X=mx+Math.cos(a)*q,Y=my+Math.sin(a)*q;for(let k=0;k<w*7;k++){const u=k/(w*7)*6.28;if(u<4.6||k%3===0)R(X+Math.cos(u)*w*1.25,Y+Math.sin(u)*w*.8,1,1,K)}for(let k=0;k<w*2;k++)R(X-w+rnd(k+i)*w*1.6,Y-w*.4+rnd(k+i+9)*w*.8,1,1,K)}x.restore()}
  if(end)shower(t,40+f*50,'#fff','#b5b5b5',1);
  // 海と大地。最後の夜は地面そのものが流れだす
  R(WX,HZ,WW,30,K);for(let i=0;i<40;i++)R(WX+rnd(i)*66,HZ+1+rnd(i+77)*25,3+rnd(i+5)*12,1,i%3?'#fff':'#8b8b8b');
  if(end){for(let j=0;j<30;j+=1)for(let i=40;i<WW;i++){const v=Math.sin(i*.07+j*.55+Math.sin(i*.035+t*.25+j*.2)*2.6);if(Math.abs(v)<.13+.1*(j%3===0))R(WX+i,HZ+j,1,1,v>0?'#fff':'#9a9a9a')}
   for(let i=0;i<7;i++){const q=(t*.16+rnd(i+5))%1,a=WX+44+rnd(i+15+Math.floor(t*.16+rnd(i+5))*9)*(WW-54),hh=(q<.25?q*4:1-(q-.25)/.75)*(9+rnd(i)*13);for(let k=0;k<hh;k++){const w=(1-k/hh)*4;R(a-w,HZ+6-k,w*2+1,1,K);R(a-w,HZ+6-k,1,1,'#fff');R(a+w,HZ+6-k,1,1,'#fff')}if(q<.35)for(let k=0;k<7;k++)R(a+(rnd(k+i)-.5)*q*70,HZ-q*44*rnd(k+9)-4,1,1,'#fff')}}
  const box=(a,b,w,c,i)=>{const cut=f*rnd(i+3)*13;b+=cut;R(a,b,w,120-b,K);if(cut>3)for(let k=0;k<w;k++)R(a+k,b-rnd(k+i)*4,1,4,k%2?K:'#fff');else R(a,b,w,1,'#fff');R(a,b,1,120-b,'#fff');R(a+w-1,b,1,120-b,'#fff');for(let k=0;k<c;k++)R(a+2+rnd(a+k)*(w-4),b+3+rnd(a+k*3)*16,1,1,'#bbb')};
  far.forEach(([p,w,v],i)=>{if(!end||i%3)box(p,HZ+8-v,w,3,i)});near.forEach(([p,w,v],i)=>{if(!end||i%4!==1)box(p,HZ+20-v,w,5,i+40)});
  if(!end){const [a,b]=SPOT['研究所'];box(a-6,b-3,13,2,0);R(a-1,b,3,3,'#fff')}
  x.globalAlpha=1;if(end)marks(s,'#19191c',0)}
 function marks(s,c,f){
  const D=(n,fn)=>fn(...SPOT[n]);
  R(14,76,20,4,c);D('灯台',(a,b)=>{R(a-2,b-2,5,2,c);R(a-1,b+2,3,12,'#d9d2c6');R(a-1,b+6,3,3,'#a8483a');
   if(s.lit['灯台']){const t=beamTo?0:s.time*.9,dir=beamTo?1:Math.cos(t),len=(beamTo?150:80)*Math.abs(dir);x.fillStyle=beamTo?'rgba(255,250,214,.55)':'rgba(255,250,214,.26)';x.beginPath();x.moveTo(a,b);x.lineTo(a+len*Math.sign(dir),b-9+(beamTo?-4:0));x.lineTo(a+len*Math.sign(dir),b+7);x.fill()}});
  D('寺',(a,b)=>{R(a-8,b-3,17,2,c);R(a-6,b-5,13,2,c);R(a-3,b-7,7,2,c);R(a-5,b-1,11,12,c)});
  D('団地',(a,b)=>{R(a-7,b-7,15,26,c);R(a-7,b-7,15,1,'#ffffff22')});
  D('酒場',(a,b)=>R(a-5,b-4,11,14,c));D('理髪店',(a,b)=>{R(a-5,b-4,11,14,c);for(let i=0;i<4;i++)R(a+6,b-3+i*2,2,1,['#d8574a','#eee','#4f78b8'][(i+(s.day>2?f>>2:0))%3])});
  D('天文台',(a,b)=>{R(a-6,b-1,13,8,c);R(a-5,b-4,11,3,c);R(a-3,b-6,7,2,c)});
  D('駅',(a,b)=>{R(a-10,b-4,21,14,c);R(a-3,b-9,7,6,c);R(a-1,b-8,3,3,'#e8e0cc')});
  D('公衆電話',(a,b)=>{R(a-2,b-3,5,9,'#8d3a34');R(a-1,b-2,3,5,'#d9d2c6')});D('動物園',(a,b)=>{R(a-6,b-3,13,14,c);for(let i=0;i<5;i++)R(a-6+i*3,b-7,1,4,c);R(a-6,b-7,13,1,c)});
  D('研究所',(a,b)=>{R(a-6,b-3,13,16,c);R(a+3,b-7,2,5,c)});
  D('学校',(a,b)=>{R(a-8,b-3,17,20,c);R(a-2,b-8,5,6,c)});
  D('病院',(a,b)=>{R(a-7,b-9,15,34,c);R(a-1,b-8,3,1,'#e86a5c');R(a,b-9,1,3,'#e86a5c')});
  D('新聞社',(a,b)=>{R(a-6,b-7,13,30,c);R(a,b-14,1,8,c)});D('警察',(a,b)=>R(a-6,b-4,12,14,c));
  D('工場',(a,b)=>{R(a-8,b-3,20,20,c);R(a-5,b-17,3,15,c);R(a+3,b-13,3,11,c);if(s.day>2)for(let k=0;k<7;k++)R(a-5+k*1.6,b-20-k*2.4-(s.time*3%2),3+k*.4,2,'rgba(210,200,200,.25)')});
  lights(s)}
 function lights(s){
  for(const n in SPOT){const [a,b]=SPOT[n],ring=s.ring.includes(n),talk=s.talk.includes(n),on=ring?(Math.floor(s.time*5)%2):s.lit[n];
   if(ring&&on){R(a-3,b-3,7,7,'#ff5a4a66');R(a-1,b-1,3,3,'#ff6a55')}
   else if(!ring&&on){R(a-2,b-2,5,5,talk?'#ffffff77':s.day===1?'#ffb83c88':'#ffe09a44');R(a-1,b-1,3,3,talk?'#ffffff':s.day===1?'#ffcf5a':'#ffe6a6')}
   else R(a-1,b-1,3,3,'#0a0c14')}
 }
 const DIG={1:'010110010010111',2:'111001111100111',3:'111001111001111',4:'101101111001001',5:'111100111001111',6:'111100111101111',7:'111001010010010'};
 function room(s,mr,glow){
  const {day,time}=s,dark=day<=2,wall=dark?'#141a1c':'#2a3733',lite=dark?'#222b2c':'#3b4b45';
  R(0,0,W,WY,wall);R(0,0,WX,H,wall);R(WX+WW,0,WX,H,wall);R(0,WY+WH,W,H,wall);
  R(WX-2,WY-2,WW+4,2,lite);R(WX-2,WY-2,2,WH+4,lite);R(WX+WW,WY-2,2,WH+4,lite);R(WX-4,WY+WH,WW+8,3,lite);
  R(WX+72,WY,3,WH,wall);R(WX+WW-75,WY,3,WH,wall);
  if(day<=4){const t='#d8cfae66';for(let i=0;i<34;i++){R(WX+2+i*2,WY+i*3,3,2,t);R(WX+70-i*2,WY+i*3,3,2,t)}}
  if(day<=3){x.strokeStyle='#ffffff99';x.lineWidth=1;x.beginPath();x.moveTo(306,20);x.lineTo(291,30);x.lineTo(284,27);x.lineTo(268,42);x.moveTo(291,30);x.lineTo(287,47);x.lineTo(293,58);if(day<=2){x.moveTo(268,42);x.lineTo(251,45);x.moveTo(287,47);x.lineTo(272,63);x.moveTo(306,62);x.lineTo(293,58)}x.stroke()}
  // 椅子
  const back='#2a1512';R(134,58,52,58,back);R(136,56,48,2,back);R(137,60,46,50,'#4a211b');for(let i=0;i<3;i++)R(143+i*16,66,2,2,'#2a1512');
  // 交換手。窓を背負った逆光の影。隕石が明るくなるほど影は深く、輪郭だけが光る
  const g=Math.min(1,mr/45),bl=css(mix([38,42,52],[20,18,30],g)),bs=css(mix([30,33,43],[14,13,24],g)),sk=css(mix([58,54,62],[28,25,38],g)),sh=css(mix([46,43,52],[22,20,32],g)),hr=css(mix([22,20,28],[12,11,20],g)),rim=css(mix([92,88,98],glow,day===1?1:.2+g*.8));
  [[150,82,20],[145,84,30],[141,86,38],[137,88,46],[134,91,52],[132,95,56],[131,100,58]].forEach(v=>R(v[0],v[1],v[2],118-v[1],bl));R(171,90,15,28,bs);
  [[145,83,5],[141,85,4],[137,87,4],[134,90,3],[132,94,2]].forEach(v=>{R(v[0],v[1],v[2],1,rim);R(320-v[0]-v[2],v[1],v[2],1,rim)});R(131,96,1,4,rim);R(188,96,1,4,rim);R(130,100,1,12,rim);R(189,100,1,12,rim);
  R(154,75,13,10,sh);R(151,83,18,3,bs);
  [[153,39,14],[150,40,20],[148,42,24],[147,45,26]].forEach(v=>R(v[0],v[1],v[2],68-v[1],hr));R(148,68,4,3,hr);R(168,68,4,3,hr);
  R(150,52,21,18,sk);R(152,70,17,4,sk);R(155,74,11,2,sh);R(165,53,6,17,sh);R(150,50,21,4,hr);R(150,54,7,2,hr);R(157,54,4,1,hr);
  if(time%4.3>.14){const e=css(mix([128,126,134],glow,g*.45));R(156,60,1,1,e);R(164,60,1,1,e)}
  const hs='#121319';R(144,55,4,11,hs);R(173,55,4,11,hs);R(143,56,1,9,rim);R(177,56,1,9,rim);
  [[153,37,14],[149,38,5],[166,38,5],[147,40,3],[170,40,3]].forEach(v=>{R(v[0],v[1],v[2],2,hs);R(v[0],v[1]-1,v[2],1,rim)});R(145,42,3,14,hs);R(172,42,3,14,hs);R(144,43,1,12,rim);R(175,43,1,12,rim);R(146,66,1,5,hs);R(147,71,7,1,hs);
  // 机
  R(0,113,W,27,dark?'#2a1a17':'#4c2c22');R(0,113,W,2,dark?'#3e2821':'#74442f');for(let i=0;i<9;i++)R(rnd(i)*300,118+i*2.3,30+rnd(i+3)*50,1,dark?'#22140f':'#42251d');
  R(166,110,20,6,bs);R(180,111,9,5,bs);R(157,112,10,4,sk);
  R(127,108,13,7,bl);R(117,111,12,5,bl);
  // 右手の電話
  const sx=s.phone?(Math.floor(time*16)%2):0;R(84,113,31,9,'#0c0d10');R(87,108,25,6,'#17191d');R(89,106,21,3,'#17191d');R(94,109,11,9,'#2c3036');R(96,110,7,7,'#d9d4c4');R(98,112,3,3,'#17191d');
  R(82+sx,100-sx*2,35,4,'#22252b');R(81+sx,101-sx*2,8,6,'#0c0d10');R(110+sx,101-sx*2,8,6,'#0c0d10');R(86+sx,100-sx*2,26,1,s.phone?'#ff8f7c':'#7a828c');
  R(110,108,8,3,sk);
  // 日めくり
  R(208,96,22,23,'#efe8d8');R(208,96,22,4,'#a83a32');R(208,119,22,2,'#b9ae98');[...DIG[day]].forEach((v,i)=>{if(v==='1')R(214+(i%3)*3,102+(i/3|0)*3,3,3,'#231d1e')});
  if(dark){R(243,106,5,11,'#e9e0ca');const h=3+rnd(Math.floor(time*8))*2;R(244,105-h,3,h,'#ffd070');R(245,103,1,2,'#fff');x.fillStyle='rgba(255,190,90,.10)';x.beginPath();x.arc(245,104,22,0,7);x.fill();x.beginPath();x.arc(245,104,12,0,7);x.fill()}
  else{R(243,109,11,8,'#d8d2c4');R(254,111,2,4,'#d8d2c4');R(244,109,9,2,'#4a2c1c');if(day>4)for(let i=0;i<3;i++)R(246+Math.sin(time+i)*2,105-i*3,1,2,'#ffffff44')}
 }
 return {draw,W,H,aim:v=>beamTo=v};
})();
