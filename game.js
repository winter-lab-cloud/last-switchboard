{
const $=i=>document.getElementById(i),COL=['#c8483c','#d9a441','#5b8fb0','#e6dcc4'];
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
const g={phase:'title',day:7,t:0,time:0,q:[],ring:[],held:null,act:[],lit:{},done:{},n:{ok:0,cut:0,miss:0},white:0,phone:0,hush:0};
for(const p of PEOPLE)g.lit[p]=p!=='市外';
let ptr=null,down=null;
// 忙しさの調整。GAP:呼び出しの間隔(秒) / WAIT:鳴り止むまでの秒数 / READ:台詞一行を出しておく秒数
const GAP={7:13,6:11,5:9,4:8,3:8,2:10,1:8},WAIT={7:60,6:50,5:42,4:36,3:32,2:32,1:24};
const READ=t=>1.6+t.length*.15;

// ---- 音 ----
let ac,out,rum,muted=false,ringT=0;
function audio(){if(ac){ac.resume();return}try{ac=new AudioContext();out=ac.createGain();out.gain.value=muted?0:.5;out.connect(ac.destination);
 const b=ac.createBuffer(1,ac.sampleRate*3,ac.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){v=(v+(Math.random()*2-1)*.03)*.995;d[i]=v}
 const s=ac.createBufferSource(),f=ac.createBiquadFilter();rum=ac.createGain();rum.gain.value=0;f.type='lowpass';f.frequency.value=130;s.buffer=b;s.loop=true;s.connect(f).connect(rum).connect(out);s.start()}catch(e){ac=null}}
function tone(f,len,vol=.1,type='square',at=0){if(!ac)return;const o=ac.createOscillator(),e=ac.createGain(),t=ac.currentTime+at;o.type=type;o.frequency.value=f;e.gain.setValueAtTime(vol,t);e.gain.exponentialRampToValueAtTime(.0008,t+len);o.connect(e).connect(out);o.start(t);o.stop(t+len)}
const plug=()=>{tone(160,.06,.35);tone(1900,.025,.12,'square',.012)},pull=()=>{tone(420,.04,.2);tone(110,.09,.3,'square',.03)},thud=()=>tone(75,.16,.3);
const bell=(a,b)=>{for(let i=0;i<9;i++)tone(i%2?a:b,.07,.05,'triangle',i*.045)};
const voice=n=>{const base=130+(PEOPLE.indexOf(n)+1)*15;for(let i=0;i<7;i++)tone(base*(1+Math.random()*.25),.06,.05,'triangle',i*.08)};

// ---- 画面 ----
const J={};
for(const n of PEOPLE){const b=document.createElement('button');b.className='j';b.innerHTML='<i class="lamp"></i><i class="hole"></i><span></span>';b.lastChild.textContent=n;b.dataset.n=n;$('board').append(b);J[n]=b;
 b.addEventListener('click',e=>{if(e.detail===0)press(n)}); // キーボード
 b.addEventListener('pointerdown',e=>{if(b.hasPointerCapture?.(e.pointerId))b.releasePointerCapture(e.pointerId);move(e);const was=g.held;press(n);down=g.held&&g.held!==was?n:null})}
addEventListener('pointerup',e=>{move(e);if(down&&g.held){const n=document.elementFromPoint(e.clientX,e.clientY)?.closest?.('.j')?.dataset.n;if(n&&n!==down)press(n)}down=null});
addEventListener('pointermove',move);
$('log').onclick=()=>{const a=floor();if(g.fin){if(g.fin.i>=0)g.fin.left=0}else if(a&&!g.held&&a.i>=0)a.left=0}; // 読み終えたら押して先へ
function move(e){const r=$('app').getBoundingClientRect();ptr=[e.clientX-r.left,e.clientY-r.top]}
function log(who,text){const p=document.createElement('p');if(who){const i=document.createElement('i');i.textContent=who;p.append(i)}else p.className='sys';p.append(text);$('log').append(p);while($('log').children.length>7)$('log').firstChild.remove()}
function ask(who,text,no){$('askt').replaceChildren();if(who){const b=document.createElement('b');b.textContent=who+'　';$('askt').append(b)}$('askt').append(text);$('no').hidden=!no;$('no').textContent=typeof no==='string'?no:'つながない'}
const cords=()=>DAYS[g.day].cords,free=()=>cords()-g.act.length-(g.held&&!g.held.self?1:0);
const floor=()=>g.act.find(a=>!a.lg);   // いま聞こえている通話。ほかは順番を待つ
const talking=()=>g.act.flatMap(a=>[a.c.from,a.c.to2]).filter(Boolean);
const frac=()=>Math.min(1,g.t/g.len),rem=()=>g.day-1+.25*(1-frac());
function color(){const used=[...g.act.map(a=>a.col),g.held?.col];return [0,1,2,3].find(i=>!used.includes(i))??0}

function idle(){if(g.phase!=='play'||g.held)return;
 if(g.act.length&&!free()&&g.ring.length)ask('','コードが足りない。通話中の差込口を押せば、途中で抜ける。');
 else if(g.ring.length)ask('',g.day===7&&!g.n.ok?'赤く光っている差込口を押して、用件を聞く。':'呼び出しが鳴っている。');
 else ask('',g.phone===1?'右手の電話が鳴っている。':g.day===1&&g.phone===0&&!g.q.length&&!g.act.length?'もう、どのランプも光らない。':'')}

function press(n){
 if(g.phase!=='play')return;
 const h=g.held;
 if(h){
  if(h.self){last(n);return}
  if(n===h.c.from)return;
  if(h.c.to===null)return;
  if(talking().includes(n)){thud();log('','そこは話し中だ。終わるまで、少し待とう。');return}
  if(h.c.to==='self'){if(n!==ME){thud();ask(h.c.from,'いえ、交換台の人なんです。（右手の電話で受ける）',true);return}}
  else if(n==='市外'){thud();log('','市外線は、向こうからしかつながらない。');return}
  else if(h.c.to!=='any'&&!h.c.to.includes(n)){thud();h.wrong=(h.wrong||0)+1;log(n,'……どちらさまですか。');ask(h.c.from,`そこじゃない。「${[].concat(h.c.to)[0]}」へ。`,true);return}
  h.c.to2=n;if(h.c.by)h.c.lines=h.c.by[n];g.act.push({c:h.c,i:-1,left:.5,col:h.col});g.held=null;g.ring=g.ring.filter(r=>r.c!==h.c);plug();idle();return}
 const a=g.act.find(a=>a.c.from===n||a.c.to2===n);
 if(a){g.act.splice(g.act.indexOf(a),1);g.n.cut++;g.lit[a.c.from]=false;pull();log(a.c.from,['もしもし？　もしも','待って、まだ','……切れた。'][g.n.cut%3]);idle();return}
 const r=g.ring.find(r=>r.c.from===n);
 if(r){if(free()<1){thud();idle();return}
  g.ring.splice(g.ring.indexOf(r),1);plug();voice(n);g.held={c:r.c,left:r.c.to===null?READ(r.c.ask)+1:45,col:color()};ask(n,r.c.ask+(r.c.to==='self'?'（右手の電話で受ける）':''),r.c.to!==null)}
}
$('no').onclick=()=>{const h=g.held;if(!h)return;if(h.self){last(null);return}g.held=null;g.lit[h.c.from]=false;g.n.miss++;pull();log(h.c.from,h.c.no||'……そうですか。');idle()};
$('mute').onclick=()=>{muted=!muted;if(out)out.gain.value=muted?0:.5;$('mute').textContent=muted?'音を出す':'音を消す'};
$('phone').onclick=()=>{if(g.held?.c?.to==='self'||talking().includes(ME)){press(ME);return}if(g.phone!==1||g.held)return;
 if(g.act.length){thud();ask('','コードが足りない。通話中の差込口を押せば、途中で抜ける。');return}g.phone=2;plug();finale()};

// ---- 最後の電話 ----
function finale(){
 const F=FINALE,m=F.memory.filter(m=>m.when.some(i=>g.done[i])).slice(0,3).flatMap(m=>m.lines);
 $('log').replaceChildren();ask('','');
 scene([...F.open,...(m.length?[...m,...F.good]:F.none),...(g.n.miss+g.n.cut?F.missed:[]),...(g.done['26']?F.family:F.alone),...F.offer],.74,()=>{g.held={self:true,col:0};ask(TONARI,'一本だけ、つながります。どちらへ？','このまま話す')})}
function scene(q,to,then){g.fin={q,i:-1,left:.8,dur:.8,from:g.t,to:g.len*to,then}}
function last(n){const F=FINALE;g.held=null;g.phone=3;ask('','');
 if(!n){scene([...F.stay,...F.talk,...F.closeTalk],1,finish);return}
 plug();g.dial=n;const fam=n==='市外',on=g.lit[n]||fam;
 const body=fam?(g.done['26']?F.familyYes:F.familyNo):on?[[n,n==='団地'&&(g.done['51']||g.done['22']||g.done['12'])?LAST_DAUGHTER:n==='研究所'&&g.done['39']?LAST_LAB:LAST[n]],['',n==='研究所'&&g.done['39']?LAST_LAB2:'声の向こうに、その町の夜の音がしている。']]:[...F.noAnswer(n),...F.talk];
 scene([...F.put(n),...body,...(on?F.close:F.closeTalk)],1,finish)}
function finStep(dt){const f=g.fin;f.left-=dt;
 if(f.left<0){f.i++;const l=f.q[f.i];if(!l){g.fin=null;f.then();return}
  log(l[0],l[1]);if(l[0])voice(l[0]);if(l[0]==='灯台')Scene.aim(1);f.left=f.dur=READ(l[1])*1.2+(f.i===f.q.length-1&&f.to===g.len?2.5:0)}
 const p=Math.max(0,f.i+1-f.left/f.dur)/f.q.length;g.t+=(f.from+(f.to-f.from)*Math.min(1,p)-g.t)*Math.min(1,dt*3)}

// ---- 進行 ----
function start(day){g.day=day;g.t=0;g.ring=[];g.act=[];g.held=null;g.phone=0;g.fin=null;g.dial=null;g.hush=0;g.white=0;Scene.aim(0);
 g.q=DAYS[day].calls.map((c,i)=>({...c,...(c.alt&&g.done[c.alt.when]?c.alt:{}),at:1+i*GAP[day]}));
 g.len=day===1?170:g.q.at(-1).at+28;g.phase='play';$('card').hidden=true;$('log').replaceChildren();idle()}
function card(day){g.phase='card';g.day=day;g.t=0;g.len=1;g.act=[];g.ring=[];g.held=null;const D=DAYS[day],c=$('card');c.className='';c.hidden=false;
 c.innerHTML=`<h2>あと${day}日</h2><p>${D.news}</p><p>${D.memo}</p><p>使えるコード　${D.cords}本</p><button class="go">席につく</button>`;c.querySelector('.go').onclick=()=>{audio();start(day)};c.querySelector('.go').focus({preventScroll:true})}
function title(){g.phase='title';g.day=7;g.t=0;g.len=1;const c=$('card');c.className='title';c.hidden=false;
 c.innerHTML='<h1>最後の交換台</h1><p>隕石が落ちるまで七日。あなたは電話をつなぐ。<br>赤く光った差込口を押し、用件を聞いて、相手の差込口を押す。<br>コードには限りがある。誰かの通話を抜けば、一本空く。<br>会話は一つずつ聞こえる。文字を押せば先へ進む。</p><button class="go">はじめる</button><div class="d">日を選ぶ </div>';
 c.querySelector('.go').onclick=()=>{audio();reset();card(7)};for(let d=7;d;d--){const b=document.createElement('button');b.textContent=d;b.setAttribute('aria-label',`あと${d}日から`);b.onclick=()=>{audio();reset();card(d)};c.querySelector('.d').append(b)}}
function reset(){g.done={};g.n={ok:0,cut:0,miss:0};for(const p of PEOPLE)g.lit[p]=p!=='市外'}
function finish(){g.phase='end';g.white=1;g.act=[];g.ring=[];g.held=null;$('phone').className='';if(rum)rum.gain.setValueAtTime(0,ac.currentTime);const c=$('card');c.className='end';c.hidden=false;c.innerHTML='';
 const on=PEOPLE.filter(p=>g.lit[p]);setTimeout(()=>{if(g.phase!=='end')return;c.innerHTML=`<p>最後の夜、街に残っていた灯は${on.length}。</p><p>${on.join('　')||'どこにも、なかった。'}</p><p>最後までつないだ電話　${g.n.ok}<br>途中で抜いた電話　${g.n.cut}<br>つながなかった電話　${g.n.miss}</p><button class="go">はじめに戻る</button>`;c.querySelector('.go').onclick=title},still?500:4500)}

function step(dt){
 g.time+=dt;if(g.phase!=='play')return;
 const tut=g.day===7&&!g.done['71']&&!g.n.cut&&!g.n.miss&&g.t>=1.2;
 const busy=g.ring.length||g.act.length||g.held;
 const quiet=!!(floor()?.c.quiet&&floor().i>=0);g.hush=Math.max(0,Math.min(1,g.hush+(quiet?dt*.6:-dt*.5)));$('talk').classList.toggle('quiet',quiet);
 if(g.fin){finStep(dt);if(g.phase!=='play')return}
 if(!(tut&&(g.ring.length||g.held))&&!g.fin&&!g.held?.self)g.t+=dt*(g.phone===1?2:!busy&&g.day>1&&g.t>1?3.5:1);
 const engaged=[...talking(),g.held?.c?.from];
 for(const c of [...g.q])if(c.at<=g.t&&!engaged.includes(c.from)&&!g.ring.some(r=>r.c.from===c.from)){g.q.splice(g.q.indexOf(c),1);g.ring.push({c,left:c.wait||WAIT[g.day]});ringT=0;idle()}
 for(const r of [...g.ring])if(!tut&&!quiet&&!engaged.includes(r.c.from)&&(r.left-=dt)<0){g.ring.splice(g.ring.indexOf(r),1);g.n.miss++;g.lit[r.c.from]=false;log('',`${r.c.from}の呼び出しが、止んだ。`);idle()}
 const h=g.held;if(h&&!h.self&&!tut&&(h.left-=dt)<0){g.held=null;pull();if(h.c.to===null&&h.c.lines){g.act.unshift({c:h.c,i:-1,left:.6,col:h.col});$('log').replaceChildren()}else if(h.c.to===null){g.done[h.c.id]=1;g.n.ok++;g.lit[h.c.from]=true;log(h.c.from,'……切れた。')}else{g.n.miss++;g.lit[h.c.from]=false;log(h.c.from,'もういい。')}idle()}
 const fl=floor(); // 用件を聞いているあいだ、通話の声は止まる(レシーバーは一つしかない)
 for(const a of [...g.act])if((a.lg||a===fl&&(!g.held||talking().includes(g.held.c?.to)))&&(a.left-=dt)<0){a.i++;const l=a.c.lines[a.i];
  if(!l&&a.c.linger&&!a.lg){a.lg=1;a.left=a.c.linger;continue}
  if(a.lg===1){a.lg=2;log(a.c.from,a.c.bye);voice(a.c.from);a.left=READ(a.c.bye);continue}
  if(!l){g.act.splice(g.act.indexOf(a),1);g.done[a.c.id]=1;g.n.ok++;g.lit[a.c.from]=true;if(a.c.to2)g.lit[a.c.to2]=true;pull();idle();continue}
  const who=l[0]==='a'?a.c.from:a.c.to2,text=l[0]==='b*'?ANY[a.c.to2]:l[1];log(who,text);if(l[2]==='bell')bell(1150,1420);a.c.quiet?tone([523,587,392,440,349][a.i%5],3,.09,'sine'):voice(who);a.left=READ(text)*(a.c.quiet?1.35:1)}
 if(g.day===1&&g.phone===0&&g.t>62&&!busy&&!g.q.length||g.day===1&&g.phone===0&&g.t>78){g.phone=1;ringT=0;if(!g.held)idle()}
 if(!quiet&&(ringT-=dt)<0&&(g.ring.length||g.phone===1)){g.phone===1?bell(620,780):bell(1150,1420);ringT=g.phone===1?1.5:1.9}
 if(g.day===1)g.white=Math.max(0,(g.t-g.len+9)/9)**2;
 if(rum)rum.gain.value=(1-g.hush)*Math.min(1.6,.05/Math.max(rem(),.02)+(7-g.day)*.03);
 if(g.t>=g.len){if(g.day===1)finish();else if(!busy&&!g.q.length)card(g.day-1)}
}
let html='';
function paint(){
 const fl=floor(),tk=talking(),rg=g.ring.map(r=>r.c.from).filter(n=>!tk.includes(n));
 for(const n of PEOPLE){const k='j'+(g.lit[n]?' lit':'')+(tk.includes(n)?' busy'+(g.act.some(a=>a!==fl&&!a.lg&&(a.c.from===n||a.c.to2===n))?' wait':''):rg.includes(n)?' ring':'')+(g.held?.c?.from===n?' hold':'')+(g.held&&g.held.c?.from!==n&&!tk.includes(n)?' aim':'');if(J[n].className!==k)J[n].className=k}
 $('phone').className=g.phase!=='play'?'':g.phone===1||g.held?.c?.to==='self'?'on':tk.includes(ME)?'use':'';
 const m=Math.min(1439,1080+frac()*360|0);$('day').textContent=`あと${g.day}日`;$('clock').textContent=g.phase==='play'?`${m/60|0}:${String(m%60).padStart(2,'0')}`:'';
 const used=g.phase==='play'?[...g.act.map(a=>a.col),g.held?.col]:[],c=`空きコード ${COL.map((v,i)=>used.includes(i)?'':`<u style="background:${v}"></u>`).filter(Boolean).slice(0,g.phase==='play'?Math.max(0,free()):cords()).join('')}`;if($('cords').dataset.c!==c){$('cords').dataset.c=c;$('cords').innerHTML=c}
 const R=$('app').getBoundingClientRect(),at=n=>{const r=J[n].children[1].getBoundingClientRect();return [r.left+r.width/2-R.left,r.top+r.height/2-R.top]};
 const wire=(a,b,c,s)=>{const sag=Math.min(70,24+Math.hypot(a[0]-b[0],a[1]-b[1])*.22),y=Math.min(R.height-8,(a[1]+b[1])/2+sag);const d=`M${a}Q${(a[0]+b[0])/2+s} ${y} ${b}`;return `<path d="${d}" stroke="#0007" transform="translate(0 4)"/><path d="${d}" stroke="${COL[c]}"/><circle cx="${a[0]}" cy="${a[1]}" r="8" fill="#d8b06a"/><circle cx="${b[0]}" cy="${b[1]}" r="8" fill="#d8b06a"/>`};
 const ear=()=>{const v=$('view').getBoundingClientRect();return [v.width*.553,v.height*.45]},tel=()=>{const v=$('view').getBoundingClientRect();return [v.width*.31,v.height*.8]};
 let s='';for(const a of g.act)s+=wire(at(a.c.from),a.c.to2===ME?tel():a.c.to2?at(a.c.to2):ear(),a.col,still?0:Math.sin(g.time*2+a.col)*3);
 if(g.dial&&g.phase==='play')s+=wire(tel(),at(g.dial),0,0);
 if(g.held){const a=g.held.self?tel():at(g.held.c.from);if(g.held.self||g.held.c.to!==null)s+=wire(a,ptr||[a[0]+30,a[1]+40],g.held.col,0)}
 if(s!==html)$('wire').innerHTML=html=s;
 const shake=!still&&g.day===1&&g.phase==='play'&&g.t>g.len-16?(g.t-g.len+16)*.2:0;$('view').style.transform=shake?`translate(${(Math.random()-.5)*shake}px,${(Math.random()-.5)*shake}px)`:'';
}
let acc=1;
function frame(dt){step(dt);paint();acc+=dt;if(acc>.08){acc=0;Scene.draw({day:g.day,frac:frac(),rem:rem(),lit:g.lit,ring:g.ring.map(r=>r.c.from),talk:talking(),time:g.time,phone:g.phone===1,hush:g.hush,white:Math.min(1,g.white)})}}
let prev=0;function loop(t){const dt=Math.min(.1,(t-prev)/1000||0);prev=t;frame(dt);requestAnimationFrame(loop)}
function boot(d){title();if(d?.lit&&d.day){Object.assign(g,{lit:d.lit,done:d.done,n:d.n});card(d.day)}requestAnimationFrame(loop)}
const hot=window.claude?.hot;hot?.snapshot?.(()=>['play','card'].includes(g.phase)?{day:g.day,lit:g.lit,done:g.done,n:g.n}:{});
hot?.ready?hot.ready(boot):boot(hot?.data);
if(location.hash==='#debug')window.proto={g,press,start,card,frame}; // 動作確認用
}
