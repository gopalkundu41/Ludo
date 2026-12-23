const NAMES=['Red','Green','Yellow','Blue'],COL=['#d7263d','#138a4b','#f2b705','#1f6fd1'];
const TRACK=[];
const run=(x,y,dx,dy,n)=>{for(let i=0;i<n;i++)TRACK.push([x+dx*i,y+dy*i])};
run(1,6,1,0,5);run(6,5,0,-1,6);run(7,0,1,0,1);run(8,0,0,1,6);run(9,6,1,0,6);run(14,7,0,1,1);run(14,8,-1,0,6);run(8,9,0,1,6);run(7,14,-1,0,1);run(6,14,0,-1,6);run(5,8,-1,0,6);run(0,7,0,-1,2);
const HOME=[[1,7,1,0],[7,1,0,1],[13,7,-1,0],[7,13,0,-1]];
const SAFE=[0,8,13,21,26,34,39,47],BASE=[[0,0],[9,0],[9,9],[0,9]];
const CENTER=[[6.55,7.5],[7.5,6.55],[8.45,7.5],[7.5,8.45]];
const PIPS={1:[4],2:[0,8],3:[0,4,8],4:[0,2,6,8],5:[0,2,4,6,8],6:[0,2,3,5,6,8]};
const $=id=>document.getElementById(id),svg=$('board');
let die;
let G={tokens:[],type:['off','off','off','off']},gen=0;
NAMES.forEach((n,i)=>{const s=$('s'+i);s.style.setProperty('--c',COL[i]);
 s.innerHTML=`<button class="die" id="d${i}" aria-label="Roll ${n} die" disabled><span class="cube">${['translateZ(24px)','rotateY(90deg) translateZ(24px)','rotateX(90deg) translateZ(24px)','rotateX(-90deg) translateZ(24px)','rotateY(-90deg) translateZ(24px)','rotateY(180deg) translateZ(24px)'].map((t,f)=>`<b style="transform:${t}">${Array.from({length:9},(_,c)=>`<i style="visibility:${PIPS[f+1].includes(c)?'visible':'hidden'}"></i>`).join('')}</b>`).join('')}</span></button><span><em>${n}</em><small></small></span>`;
 $('d'+i).onclick=()=>{if(G.turn==i)roll()};
});
const ROT=[[0,0],[0,-90],[-90,0],[90,0],[0,90],[0,180]];
let spins=0;
function throwDie(n){
 const[x,y]=ROT[n-1];spins++;
 const end=`rotateX(${x+spins*360}deg) rotateY(${y+spins*360}deg)`;
 const from=die.getBoundingClientRect(),b=svg.getBoundingClientRect(),cube=die.firstChild.cloneNode(true);
 die.firstChild.style.transform=end;
 document.querySelectorAll('.fly').forEach(e=>e.remove());
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const box=document.createElement('div');box.className='fly';box.style.setProperty('--c',COL[G.turn]);box.style.setProperty('--pip',$('s'+G.turn).style.getPropertyValue('--pip'));box.appendChild(cube);document.body.appendChild(box);
 const sx=from.left+8,sy=from.top+8;
 const ex=b.left+b.width*(.3+Math.random()*.4)-24,ey=b.top+b.height*(.3+Math.random()*.4)-24;
 const s=Math.max(1,b.width/420);
 const step=(k,lift,size,offset)=>({transform:`translate(${sx+(ex-sx)*k}px,${sy+(ey-sy)*k-lift*b.height}px) scale(${size*s})`,offset});
 box.animate([step(0,0,1,0),step(.3,.22,1.9,.2),step(.55,0,1.15,.4),step(.74,.11,1.55,.55),step(.87,0,1.15,.7),step(.95,.04,1.3,.8),step(1,0,1.15,.9),step(1,0,1.15,1)],{duration:1500,fill:'forwards',easing:'linear'});
 cube.animate([{transform:'rotateX(0deg) rotateY(0deg) rotateZ(0deg)'},{transform:`${end} rotateZ(720deg)`}],{duration:1350,fill:'forwards',easing:'cubic-bezier(.25,.6,.35,1)'});
 box.animate([{opacity:1},{opacity:0}],{delay:2200,duration:300,fill:'forwards'}).onfinish=()=>box.remove();
}

const rect=(x,y,w,h,f)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${f}" stroke="#14302b" stroke-width=".03"/>`;
const txt=(x,y,t,s,f)=>`<text x="${x}" y="${y}" font-size="${s}" text-anchor="middle" dominant-baseline="central" fill="${f}">${t}</text>`;
const JUMP={6:16,8:35,26:29,50:93,59:84,97:12,82:43,72:47,70:13,63:3,88:25,60:34};
// board picture: position and size in board units
const ART={x:-.314,y:-.063,w:15.505,h:15.645};
const BODY={97:[635,62,590,160,548,280,525,420,505,520,470,640,430,740,398,805],88:[475,236,438,300,440,400,420,480,370,540,340,620,300,690,232,722],82:[720,310,685,350,672,420,688,500,635,562],72:[228,395,225,440,285,470,322,520,307,565],70:[392,392,378,450,385,520,415,580,455,640,490,720,478,810],63:[970,388,900,450,840,540,780,660,720,780,640,900,555,970],60:[805,478,795,520,760,560,680,585,640,655]};
const BOARD_IMG='board.jpg';
const ROWS=[[4,4],[2,7],[4,5],[1,10],[0,12],[0,12],[0,12],[0,12],[1,10],[3,6],[3,6],[4,4]];
function sq(n){let r=0,i=n-1;while(i>=ROWS[r][1])i-=ROWS[r++][1];const[s,len]=ROWS[r];return[(s+(r%2?len-1-i:i)+.5)*1.25,15-(r+.5)*1.25]}
function snakeBoard(){
 return `<image href="${BOARD_IMG}" x="${ART.x}" y="${ART.y}" width="${ART.w}" height="${ART.h}" preserveAspectRatio="none"/>`;
}
const calm=()=>matchMedia('(prefers-reduced-motion:reduce)').matches;
function pop(text,p,x,y){
 const m=svg.getScreenCTM();if(!m)return;
 const at=new DOMPoint(x,y).matrixTransform(m),add=(cls,html,dx=0,dy=0)=>{const e=document.createElement('i');e.className=cls;e.textContent=html;e.style.cssText=`left:${at.x}px;top:${at.y}px;--c:${COL[p]};--x:${dx}px;--y:${dy}px`;document.body.appendChild(e);setTimeout(()=>e.remove(),1200)};
 add('word',text);
 if(!calm())for(let i=0;i<14;i++)add('spark','',Math.cos(i*.45)*(35+i%3*14),Math.sin(i*.45)*(35+i%3*14));
}
async function glide(p,a,b){
 if(calm())return;
 const g=gen,[x,y]=sq(a),[u,v]=sq(b),path=document.createElementNS('http://www.w3.org/2000/svg','path');
 const pts=b>a?[]:(BODY[a]||[]),via=pts.flatMap((n,i)=>i%2?[]:[`L${ART.x+n*ART.w/1024} ${ART.y+pts[i+1]*ART.h/1024}`]).join('');
 path.setAttribute('d',`M${x} ${y}${via}L${u} ${v}`);
 path.setAttribute('fill','none');G.hide=p;draw();svg.appendChild(path);
 const len=path.getTotalLength();svg.insertAdjacentHTML('beforeend',`<g>${guti(0,0,1.5,p,'')}</g>`);
 const t=svg.lastChild,t0=performance.now();
 await new Promise(done=>(function f(now){const k=Math.max(0,Math.min(1,(now-t0)/800)),q=path.getPointAtLength(len*k);t.setAttribute('transform',`translate(${q.x} ${q.y})`);k<1&&g==gen?requestAnimationFrame(f):done()})(t0));
 if(g==gen)G.hide=null;
}
async function flyHome(p,k,[x,y]){
 if(calm())return draw();
 const g=gen,[u,v]=baseXY(p,k);G.fly=p*4+k;draw();svg.insertAdjacentHTML('beforeend',`<g>${guti(0,0,1.3,p,k+1)}</g>`);
 const t=svg.lastChild,t0=performance.now();
 await new Promise(done=>(function f(now){const n=Math.max(0,Math.min(1,(now-t0)/800));t.setAttribute('transform',`translate(${x+(u-x)*n} ${y+(v-y)*n-Math.sin(n*Math.PI)*3}) rotate(${n*720})`);n<1&&g==gen?requestAnimationFrame(f):done()})(t0));
 if(g==gen){G.fly=null;draw()}
}
async function snakeMove(){
 const g=gen,p=G.turn;let note='';
 for(const d of G.dice.splice(0)){
  chips();const q=own(),t=G.tokens[q];
  if(!t[0]&&d!=1){note=`${NAMES[p]} needs a 1 to start. `;continue}
  if(d==1){G.bonus++;note=`${NAMES[p]} rolled a 1. Roll again. `}
  if(t[0]+d>100){note=`${NAMES[p]} needs an exact roll to reach 100. `;continue}
  for(let i=0;i<d;i++){t[0]++;G.mv=q*4;draw();hop(420+t[0]*4);await wait(170);if(g!=gen)return}
  const to=JUMP[t[0]];
  if(to){const up=to>t[0];note=`${NAMES[p]} ${up?'climbed a ladder':'was bitten by a snake'}! `;say(note);await wait(400);if(g!=gen)return;
   pop(up?'🪜 Ladder!':'🐍 Snake!',q,...sq(t[0]));tune(up?[400,500,650,800]:[600,450,300,180],.11);await glide(q,t[0],to);if(g!=gen)return;t[0]=to;G.mv=q*4;draw();await wait(600);if(g!=gen)return}
  if(t[0]==100&&G.team){if(home((q+2)%4))return teamWin(q);note=`${NAMES[q]} reached 100. Rolls now move ${NAMES[(q+2)%4]}. `;continue}
  if(t[0]==100){G.phase='over';die.disabled=true;G.ranks=[p,...[0,1,2,3].filter(q=>q!=p&&G.type[q]!='off').sort((a,b)=>G.tokens[b][0]-G.tokens[a][0])];award();return say(`${NAMES[p]} wins! Start a new game to play again.`)}
 }
 chips();
 if(G.bonus){G.bonus--;return ready(note)}
 next(note);
}
function teamWin(p){
 G.phase='over';G.ranks=[p,(p+2)%4,(p+1)%4,(p+3)%4];draw();die.disabled=true;award();
 say(`Game over. ${NAMES[p]} and ${NAMES[(p+2)%4]} win!`);
}
function staticBoard(){
 if(G.snake)return snakeBoard();
 let s=rect(0,0,15,15,'#fffdf6');
 BASE.forEach(([x,y],p)=>{s+=rect(x,y,6,6,COL[p])+rect(x+1,y+1,4,4,'#fffdf6');
  for(let k=0;k<4;k++){const[a,b]=baseXY(p,k);s+=`<circle cx="${a}" cy="${b}" r=".55" fill="${COL[p]}" opacity=".25"/>`}});
 TRACK.forEach(([x,y],i)=>{const start=i%13==0;s+=rect(x,y,1,1,start?COL[i/13]:'#fffdf6');
  if(SAFE.includes(i))s+=txt(x+.5,y+.52,'★',.75,start?'#fff':'#8a9a95')});
 HOME.forEach(([x,y,dx,dy],p)=>{for(let i=0;i<5;i++)s+=rect(x+dx*i,y+dy*i,1,1,COL[p])});
 ['6,6 6,9','6,6 9,6','9,6 9,9','6,9 9,9'].forEach((pt,p)=>s+=`<polygon points="${pt} 7.5,7.5" fill="${COL[p]}" stroke="#14302b" stroke-width=".03"/>`);
 return s;
}
function art(){
 const ring=(cx,cy,n,d,rx,ry,fill,op)=>Array.from({length:n},(_,i)=>`<ellipse cx="${cx}" cy="${cy-d}" rx="${rx}" ry="${ry}" fill="${fill}" opacity="${op}" transform="rotate(${i*360/n} ${cx} ${cy})"/>`).join('');
 let s='';
 BASE.forEach(([x,y],p)=>{const a=x+3,b=y+3,c=COL[p];
  s+=ring(a,b,12,1.25,.17,.55,c,.22)+ring(a,b,8,.55,.16,.38,c,.35)+ring(a,b,24,1.85,.05,.05,c,.8)+`<circle cx="${a}" cy="${b}" r=".22" fill="#e9b949"/>`;
  [[.55,.55],[5.45,.55],[.55,5.45],[5.45,5.45]].forEach(([u,v])=>s+=ring(x+u,y+v,8,.22,.07,.18,'#fff',.85)+`<circle cx="${x+u}" cy="${y+v}" r=".09" fill="#ffd86b"/>`);
  [[3,.5],[3,5.5],[.5,3],[5.5,3]].forEach(([u,v])=>s+=ring(x+u,y+v,4,.16,.07,.16,'#fff',.7));
  s+=`<rect x="${x+1.12}" y="${y+1.12}" width="3.76" height="3.76" rx=".3" fill="none" stroke="#e9b949" stroke-width=".07"/>`;
 });
 HOME.forEach(([x,y,dx,dy],p)=>s+=`<path d="M-.15-.25L.2 0L-.15 .25" fill="none" stroke="${COL[p]}" stroke-width=".12" stroke-linecap="round" transform="translate(${x-dx+.5} ${y-dy+.5}) rotate(${p*90})"/>`);
 return s+ring(7.5,7.5,8,.36,.12,.3,'#fff',.9)+`<circle cx="7.5" cy="7.5" r=".24" fill="#e9b949" stroke="#fff" stroke-width=".06"/>`;
}
function baseXY(p,k){return[BASE[p][0]+2+(k%2)*2,BASE[p][1]+2+(k>>1)*2]}
function xy(p,k,pos){
 if(pos<0)return baseXY(p,k);
 if(pos==56)return[CENTER[p][0]+(k%2-.5)*.35,CENTER[p][1]+((k>>1)-.5)*.35];
 if(pos>50&&pos<100){const[x,y,dx,dy]=HOME[p];return[x+dx*(pos-51)+.5,y+dy*(pos-51)+.5]}
 const[x,y]=TRACK[cell(p,pos)];return[x+.5,y+.5];
}
const cell=(p,pos)=>(pos%100+p*13)%52;
const onTrack=x=>x>=0&&(x<=50||x>=100);
const step=x=>x<0?0:x==151?0:x+1;
const stepBack=x=>x>=100?x-1:x>51?x-1:150;
const blocked=(p,c)=>{const o=at(c).filter(o=>!ally(o.p,p));return !SAFE.includes(c)&&[0,1,2,3].some(q=>o.filter(t=>t.p==q).length>1)};
function legalBack(p,k,d){
 const pos=G.tokens[p][k],r=pos-d;
 if(!$('kacha').checked||pos<51||pos>55||r>50)return null;
 const c=cell(p,r);
 if(SAFE.includes(c)||!at(c).some(o=>!ally(o.p,p)))return null;
 if($('block').checked)for(let s=50;s>=r;s--)if(blocked(p,cell(p,s)))return null;
 return 100+r;
}
const at=c=>G.tokens.flatMap((t,p)=>t.flatMap((pos,k)=>onTrack(pos)&&cell(p,pos)==c?[{p,k}]:[]));
const ally=(a,b)=>a==b||!!G.team&&(a+b)%2==0;
const home=p=>G.tokens[p].every(x=>x==(G.snake?100:56));
const own=()=>G.team&&home(G.turn)?(G.turn+2)%4:G.turn;
const label=i=>(G.type[i]=='cpu'?'Computer':'Person')+(G.team?`, team ${i%2+1}${!G.snake&&G.six[i]?', got 6':''}`:'');
function legal(p,k,d){
 const pos=G.tokens[p][k];
 if(pos==56||(pos<0&&d!=6))return null;
 let to=pos;
 for(let i=0;i<(pos<0?1:d);i++){
  to=step(to);
  if(to>56&&to<100)return null;
  if($('block').checked&&onTrack(to)&&blocked(p,cell(p,to)))return null;
 }
 return to;
}
const unlocked=p=>G.six[p]&&G.six[(p+2)%4];
const owners=()=>G.team&&unlocked(G.turn)?[G.turn,(G.turn+2)%4]:[G.turn];
const movable=d=>owners().flatMap(p=>[0,1,2,3].filter(k=>legal(p,k,d)!==null).map(k=>p*4+k).concat([0,1,2,3].filter(k=>legalBack(p,k,d)!==null).map(k=>16+p*4+k)));
const moves=()=>movable(G.roll);

const DARK=['#6d0a18','#05401f','#8a6400','#08306b'];
const PAL=[['Red','#d7263d','#6d0a18'],['Green','#138a4b','#05401f'],['Yellow','#f2b705','#8a6400'],['Blue','#1f6fd1','#08306b'],['Purple','#7b3fc4','#341265'],['Orange','#ee6c0a','#7a3000'],['Pink','#e0508f','#741c45'],['Teal','#0e98a0','#03474b']];
const DEF=PAL.slice(0,4).map(c=>c[1]),PICK=[...DEF];
const rgb=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const gap=(a,b)=>Math.hypot(...rgb(a).map((v,i)=>v-rgb(b)[i]));
// the nearest named colour gives a blank seat its name
const colorName=h=>PAL.reduce((m,c)=>gap(c[1],h)<gap(m[1],h)?c:m)[0];
function guti(x,y,z,p,n){
 const f=`fill="url(#g${p})" stroke="#fff" stroke-width=".045"`;
 return `<g transform="translate(${x} ${y}) scale(${z})"><ellipse cx=".05" cy=".3" rx=".36" ry=".15" fill="#000" opacity=".3"/><ellipse cy=".23" rx=".35" ry=".16" ${f}/><path d="M-.27 .23Q-.08 .02-.11-.2L.11-.2Q.08 .02.27 .23Q0 .36-.27 .23Z" ${f}/><circle cy="-.27" r=".21" ${f}/><ellipse cx="-.07" cy="-.34" rx=".06" ry=".045" fill="#fff" opacity=".85"/>${txt(0,.17,n,.21,'#fff')}</g>`;
}
function draw(){
 svg.classList.toggle('art',!!G.snake);
 svg.setAttribute('viewBox',$('game').value=='s'&&G.snake?`${ART.x} ${ART.y} ${ART.w} ${ART.h}`:'0 0 15 15');
 $('skip').hidden=true;
 let s=staticBoard()+'<defs>'+COL.map((c,i)=>`<radialGradient id="g${i}" cx=".35" cy=".3" r=".85"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="${c}"/><stop offset="1" stop-color="${DARK[i]}"/></radialGradient>`).join('')+'</defs>';
 if(G.snake){G.tokens.forEach((t,p)=>{if(G.type[p]=='off'||G.hide===p)return;const n=t[0],[x,y]=n?sq(n):[.5+p*.6,14.55];s+=`<g class="${G.mv===p*4?'hop':''}">${guti(x+(n?(p-1.5)*.28:0),y,1.3,p,'')}</g>`});svg.innerHTML=s;return}
 const can=G.phase=='move'&&G.type[G.turn]=='human'?moves():[];
 const list=[];
 G.tokens.forEach((t,p)=>{if(G.type[p]!='off')t.forEach((pos,k)=>G.fly!==p*4+k&&list.push({p,k,pos,c:can.includes(p*4+k)}))});
 const seen={};
 const depth=o=>{const[a,b]=xy(o.p,o.k,o.pos);return a+b};
 list.sort((a,b)=>a.c-b.c||depth(a)-depth(b)).forEach(o=>{
  let[x,y]=xy(o.p,o.k,o.pos);
  if(o.pos>=0&&o.pos!=56){const key=x+','+y,n=seen[key]=(seen[key]||0)+1;x+=(n-1)*.14;y-=(n-1)*.14}
  const r=o.pos==56?.22:.36;
  s+=`<g class="tk ${o.c?'can':''} ${G.mv===o.p*4+o.k?'hop':''}" data-k="${o.c?o.p*4+o.k:''}" ${o.c?`tabindex="0" role="button" aria-label="Move ${NAMES[o.p]} token ${o.k+1}"`:''}>${guti(x,y,r/.36,o.p,o.k+1)}${o.c?`<circle class="ring" cx="${x}" cy="${y}" r=".48"/>`:''}</g>`;
 });
 can.filter(i=>i<16).forEach(i=>{const p=i>>2,[x,y]=xy(p,i&3,legal(p,i&3,G.roll));
  s+=`<g class="can target" data-k="${i}"><circle cx="${x}" cy="${y}" r=".4" fill="${COL[p]}" fill-opacity=".3" stroke="${COL[p]}" stroke-width=".09" stroke-dasharray=".18 .1"/>${txt(x,y,(i&3)+1,.4,'#14302b')}</g>`});
 can.filter(i=>i>=16).forEach(i=>{const p=(i&15)>>2,[x,y]=xy(p,i&3,legalBack(p,i&3,G.roll));
  s+=`<g class="tk can" data-k="${i}" tabindex="0" role="button" aria-label="Move ${NAMES[p]} token ${(i&3)+1} back to capture"><circle cx="${x+.5*0}" cy="${y}" r=".48" fill="#fff" opacity=".01"/><circle class="ring" cx="${x}" cy="${y}" r=".48" style="stroke:#d7263d;stroke-width:.14"/>${txt(x+.3,y-.3,'↩'+((i&3)+1),.4,'#d7263d')}</g>`});
 svg.innerHTML=s;
 $('skip').hidden=!(can.length&&can.every(i=>i>=16));
}
function seat(p){die=$('d'+p);NAMES.forEach((_,i)=>{$('s'+i).classList.toggle('on',i==p);$('d'+i).disabled=true})}
const say=t=>$('msg').textContent=t;
const wait=ms=>new Promise(r=>setTimeout(r,ms));

const COLORS=[...NAMES];
let ac,master;
function audio(){
 if(!ac){ac=new(window.AudioContext||window.webkitAudioContext)();master=ac.createGain();const c=ac.createDynamicsCompressor();master.connect(c).connect(ac.destination)}
 ac.resume();master.gain.value=$('vol').value/100;return ac;
}
function tone(f,dur=.08,delay=0,type='triangle',vol=.15,to,out){
 if(!$('snd').checked)return;
 try{audio();const t=ac.currentTime+delay,o=ac.createOscillator(),v=ac.createGain();
  o.type=type;o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
  v.gain.setValueAtTime(.001,t);v.gain.exponentialRampToValueAtTime(vol,t+.008);v.gain.exponentialRampToValueAtTime(.001,t+dur);
  o.connect(v).connect(out||master);o.start(t);o.stop(t+dur)}catch(e){}
}
function noise(dur,delay,freq,vol,out){
 if(!$('snd').checked)return;
 try{audio();const t=ac.currentTime+delay,n=ac.sampleRate*dur|0,buf=ac.createBuffer(1,n,ac.sampleRate),d=buf.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*(1-i/n);
  const src=ac.createBufferSource(),f=ac.createBiquadFilter(),v=ac.createGain();
  src.buffer=buf;f.type='bandpass';f.frequency.value=freq;v.gain.value=vol;src.connect(f).connect(v).connect(out||master);src.start(t)}catch(e){}
}
const tune=(notes,gap,type)=>notes.forEach((f,i)=>tone(f,gap*1.6,i*gap,type));
const rattle=()=>{[0,.08,.17,.27].forEach(t=>noise(.04,t,2500,.3));[[.6,.8],[1.05,.55],[1.35,.35]].forEach(([t,v])=>{noise(.07,t,1400,v);tone(190,.08,t,'sine',v*.4,90)})};
const hop=f=>{tone(f,.09,0,'sine',.22,f*1.5);noise(.02,0,3000,.12)};
const captureSound=()=>{noise(.2,0,500,.8);tone(700,.45,.05,'sawtooth',.12,90)};
const homeSound=()=>[784,988,1175,1568].forEach((f,i)=>tone(f,.4,i*.08,'sine',.18));
// iPhone: unlock audio on a tap, and play even with the silent switch on
function unlock(){
 if(!$('snd').checked)return;
 try{if(navigator.audioSession)navigator.audioSession.type='playback';
  audio();const src=ac.createBufferSource();src.buffer=ac.createBuffer(1,1,22050);src.connect(ac.destination);src.start(0)}catch(e){}
}
['touchend','click','keydown'].forEach(t=>addEventListener(t,unlock,true));
let party;
function hush(){if(party){party.disconnect();party=null}}
function fanfare(){
 if(!$('snd').checked)return;
 hush();try{audio();party=ac.createGain();party.connect(master)}catch(e){return}
 const note=(f,t,d)=>{tone(f,d,t,'sawtooth',.07,0,party);tone(f*1.005,d,t,'triangle',.14,0,party)};
 [[523,0,.16],[523,.18,.16],[523,.36,.16],[659,.54,.4],[587,.96,.18],[659,1.16,.18]].forEach(n=>note(...n));
 [523,659,784,1047].forEach(f=>note(f,1.4,1.5));
 [0,.54,.96,1.4].forEach(t=>tone(130,.3,t,'sine',.5,45,party));
 noise(1.2,1.4,6000,.3,party);
 for(let i=0;i<260;i++){const t=1.5+Math.random()*3.5;noise(.025,t,900+Math.random()*1800,.35*(1-(t-1.5)/4),party)}
}

/* celebration */
let fx,lastPeople=1;
function stopConfetti(){cancelAnimationFrame(fx);document.querySelectorAll('.confetti').forEach(c=>c.remove())}
function confetti(host,ms,color){
 stopConfetti();if(matchMedia('(prefers-reduced-motion:reduce)').matches)return;
 const c=document.createElement('canvas');c.className='confetti';host.appendChild(c);
 const x=c.getContext('2d'),W=c.width=innerWidth,H=c.height=innerHeight,cols=[color,color,'#ffd86b',...COL],bits=[],start=performance.now();
 const add=(px,py,vx,vy,spark)=>bits.push({px,py,vx,vy,spark,a:Math.random()*7,c:cols[Math.random()*cols.length|0],life:spark?60:400});
 for(let i=0;i<70;i++){add(0,H,3+Math.random()*9,-8-Math.random()*12);add(W,H,-3-Math.random()*9,-8-Math.random()*12)}
 let last=start,boom=start+500;
 (function frame(now){
  const k=Math.max(0,Math.min(3,(now-last)/16.7));last=now;x.clearRect(0,0,W,H);
  if(now-start<ms){if(Math.random()<.5)add(Math.random()*W,-10,Math.random()*2-1,2+Math.random()*2);
   if(now>boom){boom=now+700;const px=W*(.15+Math.random()*.7),py=H*(.1+Math.random()*.3);for(let i=0;i<36;i++){const a=i/36*6.283,v=2+Math.random()*4;add(px,py,Math.cos(a)*v,Math.sin(a)*v,1)}}}
  for(let i=bits.length;i--;){const b=bits[i];b.vy=Math.min(b.vy+(b.spark?.07:.22)*k,b.spark?9:3.5);b.vx*=.98;b.px+=b.vx*k;b.py+=b.vy*k;b.a+=.12*k;b.life-=k;
   if(b.life<0||b.py>H+20){bits.splice(i,1);continue}
   x.save();x.translate(b.px,b.py);x.rotate(b.a);x.fillStyle=b.c;x.globalAlpha=Math.min(1,b.life/30);
   if(b.spark)x.fillRect(-2,-2,4,4);else x.fillRect(-4,-6*Math.cos(b.a*2),8,12*Math.cos(b.a*2));x.restore()}
  if(bits.length||now-start<ms)fx=requestAnimationFrame(frame);else c.remove();
 })(start);
}
function award(){
 const w=G.ranks[0],g=gen,most=Math.max(...G.hits),el=$('win');
 el.style.setProperty('--c',COL[w]);
 const pair=i=>`${NAMES[G.ranks[i]]} and ${NAMES[G.ranks[i+1]]}`;
 $('wname').textContent=G.team?`${pair(0)} win!`:`${NAMES[w]} wins!`;
 const list=G.team?[G.ranks[0],G.ranks[2]]:G.ranks;
 $('podium').innerHTML=list.map((p,i)=>`<li style="--p:${COL[p]}"><b>${['🥇','🥈','🥉','4th'][i]}</b><span></span></li>`).join('');
 [...$('podium').querySelectorAll('span')].forEach((e,i)=>e.textContent=G.team?pair(i*2):NAMES[list[i]]);
 $('hunter').textContent=most?`Top hunter: ${G.hits.map((h,p)=>h==most?NAMES[p]:'').filter(Boolean).join(', ')} (${most} captured)`:'';
 setTimeout(()=>{if(g!=gen||G.phase!='over')return;el.showModal();confetti(el,7000,COL[w]);fanfare();
  setTimeout(()=>{if(g==gen&&el.open)speak(`Congratulations ${G.team?pair(0):NAMES[w]}, you win!`,`অভিনন্দন ${bname(w)}${G.team?' ও '+bname(G.ranks[1]):''}, আপনারা জিতেছেন!`)},2600)},500);
}
const BN={Red:'লাল',Green:'সবুজ',Yellow:'হলুদ',Blue:'নীল',Purple:'বেগুনি',Orange:'কমলা',Pink:'গোলাপি',Teal:'ফিরোজা'};
const bname=p=>NAMES[p]===COLORS[p]?NAMES[p].replace(/^[A-Za-z]+/,m=>BN[m]):NAMES[p];
function speak(t,bn){
 if(!$('voice').checked||!window.speechSynthesis)return;
 try{speechSynthesis.cancel();
  const isBn=$('lang').value=='bn',u=new SpeechSynthesisUtterance(isBn?bn:t);
  u.lang=isBn?'bn-BD':'en-US';
  const all=speechSynthesis.getVoices(),v=all.find(x=>x.lang.toLowerCase().startsWith(isBn?'bn':'en'));
  if(v)u.voice=v;
  else if(isBn&&all.length)say('This device has no Bangla voice installed.');
  speechSynthesis.speak(u)}catch(e){}
}
function begin(people){
 const order=[0,2,1,3],team=$('team').checked,total=team||$('fill').checked?4:Math.max(2,people),type=['off','off','off','off'];
 order.slice(0,total).forEach((p,i)=>type[p]=i<people?'human':'cpu');
 const inputs=document.querySelectorAll('#names input[maxlength]');
 const used={};
 PICK.forEach((c,i)=>{const base=colorName(c),n=used[base]?`${base} ${++used[base]}`:(used[base]=1,base),[r,g,bl]=rgb(c);
  COLORS[i]=n;COL[i]=c;DARK[i]='#'+rgb(c).map(v=>Math.round(v*.45).toString(16).padStart(2,'0')).join('');
  $('s'+i).style.setProperty('--c',c);$('s'+i).style.setProperty('--pip',r*.3+g*.59+bl*.11>150?'#1a1a1a':'#fff');$('d'+i).setAttribute('aria-label',`Roll ${n} die`)});
 NAMES.splice(0,4,...COLORS);
 inputs.forEach((inp,p)=>NAMES[p]=inp.value.trim()||COLORS[p]);
 NAMES.forEach((n,i)=>$('s'+i).querySelector('em').textContent=n);
 type.forEach((t,i)=>{$('s'+i).classList.toggle('gone',t=='off');$('s'+i).querySelector('small').textContent=t=='cpu'?'Computer':'Person'});
 gen++;document.querySelectorAll('.word,.spark').forEach(e=>e.remove());lastPeople=people;hush();stopConfetti();G={six:[false,false,false,false],hits:[0,0,0,0],type,tokens:type.map(()=>[-1,-1,-1,-1]),turn:type.findIndex(t=>t!='off'),sixes:0,ranks:[],phase:'roll',dice:[],bonus:0,team,snake:$('game').value=='s'};
 type.forEach((t,i)=>$('s'+i).querySelector('small').textContent=label(i));
 if(G.snake){G.tokens=type.map(()=>[0]);}
 svg.animate([{transform:'rotateY(90deg)'},{transform:'none'}],500);
 ready();
}
function ready(note=''){
 G.phase='roll';draw();seat(G.turn);chips();
 const cpu=G.type[G.turn]=='cpu';die.disabled=cpu;
 say(`${note}${NAMES[G.turn]}’s turn. ${cpu?'Computer is rolling.':'Roll the die.'}`);
 speak(`${note}${NAMES[G.turn]}, ${G.said===G.turn?'roll again':'your turn'}.`,`${note.includes('captured')?'গুটি কাটা পড়েছে! ':note.includes('home')?'একটি গুটি ঘরে পৌঁছেছে! ':''}${bname(G.turn)}, ${G.said===G.turn?'আবার চালুন':'এবার আপনার চাল'}।`);G.said=G.turn;
 if(cpu){const g=gen;wait(700).then(()=>g==gen&&roll())}
}
function next(note){
 G.sixes=0;G.dice=[];G.bonus=0;
 do G.turn=(G.turn+1)%4;while(G.type[G.turn]=='off'||G.ranks.includes(G.turn));
 ready(note);
}
async function roll(){
 if(G.phase!='roll')return;
 const g=gen,p=G.turn;G.phase='busy';die.disabled=true;
 G.roll=1+Math.random()*6|0;throwDie(G.roll);rattle();await wait(1700);if(g!=gen)return;
 if(G.roll==(G.snake?1:6))pop(G.snake?'1! Again':'Six!',p,7.5,7.5);
 if(G.snake){G.dice=[G.roll];chips();return play()}
 G.sixes=G.roll==6?G.sixes+1:0;
 if(G.roll==6)G.six[p]=true;
 let skip='';
 if(G.sixes==3){G.dice=[];G.bonus=0;chips();const n=`${NAMES[p]} rolled three 6s. All cancelled. `;say(n);speak(n,`${bname(p)} তিনবার ছক্কা ফেলেছেন। সব বাতিল।`);await wait(2000);if(g==gen)next(n);return}
 G.dice.push(G.roll);chips();
 if(G.roll==6&&$('hold').checked)return ready(`${NAMES[p]} saved a 6. `);
 if(G.roll==6)G.bonus++;
 play();
}
async function play(note=''){
 const g=gen,p=G.turn,usable=d=>G.snake||movable(d).length>0;
 G.phase='busy';
 if(G.snake)return snakeMove();
 if(!G.dice.some(usable)){
  if(G.dice.length){note=`${NAMES[p]}: no move for ${G.dice.join(', ')}. `;say(note);await wait(1100);if(g!=gen)return;G.dice=[];chips()}
  if(G.bonus){G.bonus--;return ready(note)}
  return next(note);
 }
 const cpu=G.type[p]=='cpu';
 G.i=G.dice.indexOf(cpu?Math.max(...G.dice.filter(usable)):G.dice.find(usable));G.roll=G.dice[G.i];
 G.phase='move';draw();chips();say(`${note}${NAMES[p]}: ${G.dice.length>1?'tap a number, then a guti.':`move ${G.roll}${G.team?', your guti or your partner’s':''}.`}`);
 const m=moves();
 if(cpu){await wait(600);if(g==gen)move(best(m))}
 else if(m.every(i=>i>=16))return;
 else if(G.dice.length==1&&m.every(i=>i<16)&&new Set(m.map(i=>(i>>2)+':'+G.tokens[i>>2][i&3])).size==1){await wait(300);if(g==gen)move(m[0])}
}
function chips(){G.type.forEach((t,i)=>{if(t=='off')return;const s=$('s'+i).querySelector('small');
 if(i!=G.turn||!G.dice.length){s.textContent=label(i);return}
 s.innerHTML=G.dice.map((d,j)=>`<button class="chip${G.phase=='move'&&j==G.i?' sel':''}" data-i="${j}" ${G.phase=='move'&&t=='human'&&movable(d).length?'':'disabled'}>${d}</button>`).join('');
})}
addEventListener('click',e=>{const c=e.target.closest('.chip');if(!c||c.disabled||G.phase!='move')return;G.i=+c.dataset.i;G.roll=G.dice[G.i];draw();chips()});
function best(m){
 const danger=c=>!SAFE.includes(c)&&G.tokens.some((t,q)=>!ally(q,G.turn)&&t.some(x=>{if(G.type[q]=='off'||x==56||!onTrack(x))return false;if(x<0)return false;const d=(c-cell(q,x)+52)%52;return d>0&&d<=6&&(x>=100||x+d<=50)}));
 const score=i=>{if(i>=16){const q=(i&15)>>2;return danger(cell(q,legalBack(q,i&3,G.roll)))?0:20}
  const p=i>>2,k=i&3,from=G.tokens[p][k],to=legal(p,k,G.roll);let v=to/10;
  if(from<0)v+=40;if(to==56)v+=60;if(to>50&&to<100&&onTrack(from))v+=25;
  if(onTrack(to)){const c=cell(p,to);if(!SAFE.includes(c)&&at(c).some(o=>!ally(o.p,p)))v+=50;if(SAFE.includes(c))v+=12;if(danger(c))v-=20}
  if(onTrack(from)&&danger(cell(p,from)))v+=18;
  if(p==G.turn)v+=1;
  return v};
 return m.reduce((a,b)=>score(b)>score(a)?b:a);
}
async function move(id){
 const g=gen,back=id>=16,p=(id&15)>>2,k=id&3,to=owners().includes(p)?(back?legalBack:legal)(p,k,G.roll):null;
 if(G.phase!='move'||to===null)return;
 G.phase='busy';
 let pos=G.tokens[p][k];
 while(pos!==to){pos=(back?stepBack:step)(pos);G.tokens[p][k]=pos;G.mv=p*4+k;draw();hop(420+pos*8);await wait(110);if(g!=gen)return}
 G.dice.splice(G.i,1);chips();
 let note='',bonus=false;
 if(onTrack(to)&&!SAFE.includes(cell(p,to)))for(const o of at(cell(p,to)).filter(o=>!ally(o.p,p))){
  const from=xy(o.p,o.k,G.tokens[o.p][o.k]);G.tokens[o.p][o.k]=-1;bonus=true;note=`${NAMES[G.turn]} captured ${NAMES[o.p]}! `;captureSound();pop('Captured!',G.turn,...xy(p,k,to));G.hits[G.turn]++;
  await flyHome(o.p,o.k,from);if(g!=gen)return;
 }
 if(to===0)pop('Out!',p,...xy(p,k,to));
 else if(onTrack(to)&&SAFE.includes(cell(p,to)))pop('Safe ★',p,...xy(p,k,to));
 if(to==56){homeSound();pop('Home!',p,7.5,7.5);bonus=true;note=`${NAMES[p]} got a token home! `}
 if(G.team&&home(p)){
  if(home((p+2)%4))return teamWin(p);
  note=`${NAMES[p]} is all home. `;
 }else if(home(p)){
  G.ranks.push(p);
  const left=[0,1,2,3].filter(q=>G.type[q]!='off'&&!G.ranks.includes(q));
  if(left.length==1){G.ranks.push(left[0]);G.phase='over';draw();die.disabled=true;
   award();
   return say('Game over. '+G.ranks.map((q,i)=>`${i+1}. ${NAMES[q]}`).join(', '))}
  confetti(document.body,1500,COL[p]);tune([523,659,784,1047],.13);
  return next(`${NAMES[p]} finished in place ${G.ranks.length}! `);
 }
 if(bonus&&!(!$('hold').checked&&G.roll==6))G.bonus++;
 play(note);
}
svg.onclick=e=>{const t=e.target.closest('.can');if(t)move(+t.dataset.k)};
$('start').onclick=()=>$('ask').showModal();
let count=2;
const SEAT=['TL · Top left','TR · Top right','BR · Bottom right','BL · Bottom left'];
document.querySelectorAll('#names input[maxlength]').forEach((inp,i)=>{
 const card=document.createElement('div');card.className='seatcard';card.style.order=[0,1,3,2][i];
 const row=document.createElement('div');row.className='namerow';
 const dot=document.createElement('button');dot.type='button';dot.className='dot';dot.setAttribute('aria-label',`Colour for ${SEAT[i]}`);
 const dots=document.createElement('div');dots.className='dots';dots.hidden=true;
 PAL.forEach(c=>{const b=document.createElement('button');b.type='button';b.style.background=c[1];b.setAttribute('aria-label',c[0]);
  b.onclick=()=>{const o=PICK.indexOf(c[1]);if(o>=0&&o!=i)PICK[o]=PICK[i];PICK[i]=c[1];dots.hidden=true;setup()};dots.appendChild(b)});
 dot.onclick=()=>{const open=dots.hidden;document.querySelectorAll('.dots').forEach(d=>d.hidden=true);dots.hidden=!open};
 inp.before(card);card.innerHTML=`<div class="head"><span>${SEAT[i]}</span><i></i></div>`;row.append(inp,dot);card.append(row,dots);inp.placeholder=`Player ${[1,2,3,4][[0,2,1,3].indexOf(i)]}`;
});
function setup(){
 const team=$('team').checked,total=team||$('fill').checked?4:Math.max(2,count),order=[0,2,1,3];
 $('fill').disabled=team||count==4;
 document.querySelectorAll('.n').forEach(b=>b.setAttribute('aria-pressed',+b.textContent==count));
 document.querySelectorAll('.seatcard').forEach((card,i)=>{
  const at=order.indexOf(i),role=at>=total?'Empty':at<count?'Human':'Computer';
  card.dataset.role=role;card.querySelector('i').textContent=role;
  card.querySelectorAll('input,button').forEach(e=>e.disabled=role=='Empty');
  card.style.setProperty('--c',PICK[i]);card.querySelector('input[maxlength]').style.borderColor=PICK[i];
  card.querySelector('.dot').style.background=PICK[i];
  card.querySelectorAll('.dots button').forEach((b,j)=>b.setAttribute('aria-pressed',PICK[i]==PAL[j][1]));
  if(role=='Empty')card.querySelector('.dots').hidden=true;
 });
 const used=order.slice(0,total).map(i=>PICK[i]),alike=used.some((c,i)=>used.some((d,j)=>j>i&&gap(c,d)<60));
 $('sum').textContent=alike?'⚠ Two colours look alike':`${count} human · ${total-count} computer`;
}
document.querySelectorAll('.n').forEach(b=>b.onclick=()=>{count=+b.textContent;setup()});
$('fill').onchange=$('team').onchange=setup;
$('reset').onclick=()=>{count=2;$('game').value='l';['fill','team','kacha'].forEach(i=>$(i).checked=false);document.querySelectorAll('#names input[maxlength]').forEach(i=>i.value='');DEF.forEach((c,i)=>PICK[i]=c);setup()};
$('go').onclick=()=>{$('ask').close();begin(count)};
setup();
addEventListener('keydown',e=>{
 if($('ask').open||G.type[G.turn]!='human')return;
 const t=e.target.closest&&e.target.closest('.can');
 if(t&&(e.key=='Enter'||e.key==' ')){e.preventDefault();return move(+t.dataset.k)}
 if(e.target.closest&&e.target.closest('button,select,input,summary'))return;
 if(e.key==' '){e.preventDefault();roll()}
 const n=+e.key-1;if(n>=0&&n<(G.team?8:4))move(owners()[n>>2]*4+(n&3));
});
function sidebar(open){document.querySelector('aside').hidden=!open;$('show').hidden=open}
$('hide').onclick=()=>sidebar(false);$('show').onclick=()=>sidebar(true);
const root=document.documentElement;
$('dark').checked=root.dataset.theme!='light';
const theme=()=>root.dataset.theme=$('dark').checked?'dark':'light';
$('dark').onchange=theme;theme();
$('skip').onclick=()=>{if(G.phase!='move')return;G.phase='busy';$('skip').hidden=true;G.dice.splice(G.i,1);chips();play()};
$('again').onclick=()=>{$('win').close();begin(lastPeople)};
$('change').onclick=()=>{$('win').close();$('ask').showModal()};
$('close').onclick=()=>$('win').close();
$('win').onclose=()=>{hush();stopConfetti();window.speechSynthesis&&speechSynthesis.cancel()};
draw();$('ask').showModal();
