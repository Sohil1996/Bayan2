/* Bayan reading mode — "Step inside" layer.
   A living 3D world behind the page that follows the story's time and weather, a real paper leaf you
   turn with your finger, cinematic chapter openings with self-writing titles, words that come alive,
   characters who step into the margin, lantern reading, a golden thread of your journey, your book's
   constellation, and a voice for every character. Three immersion levels: Calm, Living, Cinematic. */
(function(){
'use strict';
var W=window,D=document,RX=W.BayanReader;if(!RX||!RX.__||W.__rxLive)return;
var I=RX.__,S=I.S,ST=I.ST,T=I.T,N=I.N,esc=I.esc;
var RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
function MOB(){return innerWidth<700}
if(!S.imm)S.imm=RM?'calm':'living';if(S.focus==null)S.focus=false;if(S.lw==null)S.lw=false;
function on(){return S.imm!=='calm'}
function cine(){return S.imm==='cinematic'}
function R(){return I.R()}
function q(s){return R().querySelector(s)}
function clamp(x,a,b){return Math.max(a,Math.min(b,x))}
function lerp(a,b,t){return a+(b-a)*t}
function hash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}

/* ======================================================================
   1. THE SKY — a quiet gradient behind the page that carries the mood:
      story time (dawn, day, dusk, night), a soft sun or moon, a few stars,
      slow clouds and a light touch of weather. Never behind the text.
   ====================================================================== */
var WD={ok:false,run:false,raf:0,flash:0,last:0};
var PRE={storm:{tint:'#5a6878',w:'rain',k:.22,tod:.62,sun:0},night:{tint:'#3a4070',w:'stars',k:.18,tod:.8,sun:1},sea:{tint:'#3f8aa0',w:'mist',k:.2,tod:.42,sun:1},fire:{tint:'#c0683a',w:'embers',k:.22,tod:.8,sun:1},rain:{tint:'#5a6670',w:'rain',k:.2,tod:.6,sun:0},winter:{tint:'#9fc0dc',w:'snow',k:.2,tod:.3,sun:.7},battle:{tint:'#b0583a',w:'embers',k:.2,tod:.5,sun:.8},salon:{tint:'#9a7650',w:'dust',k:.18,tod:.78,sun:1},desert:{tint:'#e0a860',w:'dust',k:.24,tod:.4,sun:1},quiet:{tint:'#7a7f9a',w:'dust',k:.1,tod:.55,sun:1}};
/* [top, middle, horizon] per story time, for light and dark reading themes */
var PAL={light:{dawn:['#EBD3C6','#F4E3D6','#FAF1E8'],day:['#D3E3F2','#E6EFF7','#F5F5F0'],dusk:['#DCCBDD','#EDD9D6','#F7E8DC'],night:['#C6CBE0','#D8DCEA','#E9EAF1']},
 dark:{dawn:['#231F38','#3D2E48','#5E4244'],day:['#16253B','#22364F','#33475E'],dusk:['#1D1A32','#3A2640','#64403F'],night:['#05070F','#0B1020','#161C30']}};
function hex(h){h=h.replace('#','');return [parseInt(h.slice(0,2),16),parseInt(h.slice(2,4),16),parseInt(h.slice(4,6),16)]}
function mix(a,b,t){return [lerp(a[0],b[0],t),lerp(a[1],b[1],t),lerp(a[2],b[2],t)]}
function rgb(c,a){return 'rgba('+(c[0]|0)+','+(c[1]|0)+','+(c[2]|0)+','+(a==null?1:a)+')'}
function thm(){var r=R();return (r&&r.dataset.theme)||S.theme||'night'}
function dark(){var t=thm();return t==='night'||t==='black'}
function presetFor(){return PRE[ST.mood]||PRE.quiet}
function todName(t){return t<.12?'dawn':t<.45?'day':t<.62?'dusk':'night'}
function palAt(t){var P=PAL[dark()?'dark':'light'],keys=[[0,'dawn'],[.25,'day'],[.55,'dusk'],[.78,'night'],[1,'night']];for(var i=0;i<keys.length-1;i++){if(t<=keys[i+1][0]){var k=(t-keys[i][0])/(keys[i+1][0]-keys[i][0]),a=P[keys[i][1]],b=P[keys[i+1][1]];return [0,1,2].map(function(j){return mix(hex(a[j]),hex(b[j]),clamp(k,0,1))})}}var e=P.night;return e.map(hex)}
var KW={dawn:/\b(dawn|daybreak|sunrise|morning)\b|فجر|صباح|شروق/gi,day:/\b(noon|midday|sunshine|sunlight|daylight)\b|ظهيرة|نهار|شمس/gi,dusk:/\b(evening|sunset|dusk|twilight)\b|مساء|غروب|غسق/gi,night:/\b(night|midnight|moon|moonlight|stars?|darkness)\b|ليل|منتصف الليل|قمر|نجوم|ظلام/gi,
 rain:/\b(rain|raining|drizzle|shower)\b|مطر|أمطار/gi,snow:/\b(snow|snowing|frost|freezing)\b|ثلج|صقيع/gi,storm:/\b(storm|thunder|lightning|tempest|gale)\b|عاصفة|رعد|برق/gi,fog:/\b(fog|mist|haze)\b|ضباب/gi,fire:/\b(fire|flames?|blaze|burning|candles?|torch)\b|نار|لهب|شموع|شمعة/gi};
function cnt(t,re){return (t.match(re)||[]).length}
var WX={t:.55,rain:0,snow:0,storm:0,fog:0,fire:0};
function readWeather(){if(!ST.book)return;var t=I.visibleParas().map(function(e){return e.textContent}).join(' '),n=ST.book.ch.length,P=presetFor();
 var base=lerp(lerp(.08,.86,n>1?ST.ci/(n-1):.3),P.tod,.45),c={dawn:cnt(t,KW.dawn),day:cnt(t,KW.day),dusk:cnt(t,KW.dusk),night:cnt(t,KW.night)},tot=c.dawn+c.day+c.dusk+c.night;
 if(tot>=1)base=lerp(base,(c.dawn*.04+c.day*.22+c.dusk*.52+c.night*.82)/tot,clamp(tot/3,0,.85));
 WX.t=base;WX.rain=clamp(cnt(t,KW.rain)/3,0,1);WX.snow=clamp(cnt(t,KW.snow)/3,0,1);WX.storm=clamp(cnt(t,KW.storm)/2,0,1);WX.fog=clamp(cnt(t,KW.fog)/3,0,1);WX.fire=clamp(cnt(t,KW.fire)/3,0,1);
 var r=R();if(r)r.dataset.tod=todName(WX.t);if(RM)draw(0)}
function weather(){var P=presetFor();if(WX.snow>.3)return 'snow';if(WX.rain>.3||WX.storm>.4)return 'rain';if(WX.fire>.4)return 'embers';return P.w}
var PS=[],CL=[];
function seed(){PS=[];for(var i=0;i<(MOB()?50:90);i++)PS.push({x:Math.random(),y:Math.random(),z:Math.random(),s:Math.random()});CL=[];for(var j=0;j<5;j++)CL.push({x:Math.random(),y:.06+Math.random()*.3,w:.25+Math.random()*.3,h:.05+Math.random()*.05,v:.004+Math.random()*.006})}
function applyPreset(){}
function walk(){}
function worldInit(){if(WD.ok)return;var host=q('.rx-world');if(!host)return;var c=D.createElement('canvas');host.appendChild(c);WD.c=c;WD.x=c.getContext('2d');WD.ok=true;WD.tod=WX.t;WD.t0=performance.now();seed();size();
 addEventListener('resize',function(){if(WD.ok)size()});loop()}
function size(){var k=Math.min(devicePixelRatio||1,1.5);WD.w=innerWidth;WD.h=innerHeight;WD.c.width=WD.w*k;WD.c.height=WD.h*k;WD.x.setTransform(k,0,0,k,0,0);draw(0)}
function loop(){WD.raf=requestAnimationFrame(loop);if(!WD.run||D.hidden||RM)return;var now=performance.now();if(now-WD.last<33)return;WD.last=now;draw((now-WD.t0)/1000)}
function draw(t){if(!WD.ok)return;var x=WD.x,w=WD.w,h=WD.h,P=presetFor(),dk=dark();WD.tod=WD.tod==null?WX.t:lerp(WD.tod,WX.t,RM?1:.03);var td=WD.tod,pal=palAt(td),tint=hex(P.tint),k=P.k*(dk?1:.6);
 if(thm()==='paper')pal=pal.map(function(c){return mix(c,[240,226,196],.35)});if(thm()==='black')pal=pal.map(function(c){return mix(c,[0,0,0],.45)});
 var cols=pal.map(function(c){return mix(c,tint,k)}),gloom=Math.max(WX.storm,WX.rain*.7)*(dk?.25:.12);cols=cols.map(function(c){return mix(c,dk?[20,24,32]:[170,176,186],gloom)});
 var g=x.createLinearGradient(0,0,0,h);g.addColorStop(0,rgb(cols[0]));g.addColorStop(.55,rgb(cols[1]));g.addColorStop(1,rgb(cols[2]));x.fillStyle=g;x.fillRect(0,0,w,h);
 var night=clamp((td-.6)/.18,0,1),rtl=ST.book&&ST.book.dir==='rtl';
 // stars
 if(night>0){var sr=hash(ST.k||'b');for(var i=0;i<(MOB()?40:90);i++){sr=(sr*16807)%2147483647;var sx=(sr%10000)/10000*w;sr=(sr*16807)%2147483647;var sy=(sr%10000)/10000*h*.6;var tw=.5+.5*Math.sin(t*1.2+i);x.fillStyle=dk?'rgba(255,255,255,'+(night*(.25+.45*tw)*(1-gloom*3)).toFixed(3)+')':'rgba(90,100,140,'+(night*.22*tw).toFixed(3)+')';x.fillRect(sx,sy,i%7?1:1.6,i%7?1:1.6)}}
 // sun or moon: high in the outer corner, never behind the text column
 var sunK=P.sun*(1-WX.storm*.8)*(1-WX.rain*.6),ang=(night>0?(td-.6)/.4:td/.6),bx=(rtl?.12:.88)*w+(rtl?1:-1)*Math.sin(ang*Math.PI)*w*.04,by=h*(.2-Math.sin(clamp(ang,0,1)*Math.PI)*.09);
 if(false&&sunK>.05){var moon=night>.5,R0=Math.min(w,h)*(MOB()?.06:.045),sc=moon?(dk?[236,236,255]:[150,160,200]):(td<.12||td>.45?(dk?[255,190,130]:[240,150,100]):(dk?[255,236,190]:[255,214,140]));
  var halo=x.createRadialGradient(bx,by,0,bx,by,R0*7);halo.addColorStop(0,rgb(sc,(moon?.22:.35)*sunK));halo.addColorStop(1,rgb(sc,0));x.fillStyle=halo;x.fillRect(bx-R0*7,by-R0*7,R0*14,R0*14);
  x.fillStyle=rgb(sc,(dk?.9:.75)*sunK);x.beginPath();x.arc(bx,by,R0,0,7);x.fill();
  if(moon){x.fillStyle=rgb(cols[0],.92*sunK);x.beginPath();x.arc(bx+R0*.42*(rtl?-1:1),by-R0*.18,R0*.9,0,7);x.fill()}}
 // clouds: slow, soft, faint
 CL.forEach(function(cl){var cx=((cl.x+t*cl.v*.2)%1.4-.2)*w,cy=cl.y*h,cw=cl.w*w,ch=cl.h*h,a=(dk?.05:.28)*(1+gloom*4);var gg=x.createRadialGradient(cx,cy,0,cx,cy,cw/2);gg.addColorStop(0,dk?'rgba(200,210,230,'+a+')':'rgba(255,255,255,'+a+')');gg.addColorStop(1,'rgba(255,255,255,0)');x.save();x.translate(cx,cy);x.scale(1,ch/cw*2.2);x.translate(-cx,-cy);x.fillStyle=gg;x.beginPath();x.arc(cx,cy,cw/2,0,7);x.fill();x.restore()});
 // a light touch of weather
 var wt=weather(),inten=on()?(cine()?1:.7):0;x.lineCap='round';
 PS.forEach(function(p,i){var px,py,a;if(wt==='rain'){px=((p.x*w+t*40*(1+p.z))%w);py=((p.y*h+t*(380+p.z*240))%(h+40))-20;a=(dk?.16:.22)*inten*(.4+p.z*.6);x.strokeStyle=dk?'rgba(200,215,240,'+a+')':'rgba(90,110,140,'+a+')';x.lineWidth=1;x.beginPath();x.moveTo(px,py);x.lineTo(px-3,py+12+p.z*8);x.stroke()}
  else if(wt==='snow'){px=(p.x*w+Math.sin(t*.5+i)*20)%w;py=(p.y*h+t*(14+p.z*22))%h;a=(dk?.5:.65)*inten*(.4+p.z*.6);x.fillStyle=dk?'rgba(255,255,255,'+a+')':'rgba(150,170,195,'+a+')';x.beginPath();x.arc(px,py,1+p.z*1.8,0,7);x.fill()}
  else if(wt==='embers'){px=(p.x*w+Math.sin(t*.8+i)*14)%w;py=h-((p.y*h+t*(16+p.z*20))%h);a=(.25+.35*Math.sin(t*3+i))*inten*(py/h);x.fillStyle='rgba(255,'+(140+p.z*60|0)+',70,'+Math.max(0,a).toFixed(3)+')';x.beginPath();x.arc(px,py,.8+p.z*1.4,0,7);x.fill()}
  else if(wt==='stars'||wt==='dust'||wt==='mist'){if(i>30)return;px=(p.x*w+Math.sin(t*.15+i)*30)%w;py=(p.y*h+Math.cos(t*.12+i)*20);a=(.12+.12*Math.sin(t*.9+i*1.7))*inten;x.fillStyle=dk?'rgba(255,240,210,'+a+')':'rgba(160,130,80,'+a*.7+')';x.beginPath();x.arc(px,py,1+p.z*1.6,0,7);x.fill()}});
 // a far-off flash in a storm: a gentle brightening of the sky only
 if(on()&&!RM&&(ST.mood==='storm'||WX.storm>.3)&&t>(WD.nextBolt||6)){WD.flash=1;WD.nextBolt=t+9+Math.random()*12;setTimeout(function(){thunder(.6)},500+Math.random()*900)}
 if(WD.flash>.01){x.fillStyle=dk?'rgba(200,215,255,'+(WD.flash*.18)+')':'rgba(255,255,255,'+(WD.flash*.35)+')';x.fillRect(0,0,w,h*.7);WD.flash*=.85}
 // lower glow so the page sits on a soft horizon
 var hg=x.createLinearGradient(0,h*.7,0,h);hg.addColorStop(0,rgb(cols[2],0));hg.addColorStop(1,rgb(cols[2],.6));x.fillStyle=hg;x.fillRect(0,h*.7,w,h*.3)}
function worldStart(){if(!on())return;R().classList.add('rx-has-world');worldInit();if(WD.ok){WD.run=true;readWeather();draw(0);R().classList.add('rx-world-on')}}
function worldStop(){WD.run=false;R()&&R().classList.remove('rx-world-on')}

/* ======================================================================
   2. SOUND — paper, thunder, a soft swell on chapter openings
   ====================================================================== */
function actx(){var A=I.AU;if(!S.sound||!A.ctx)return null;return A}
var PC=null;function pctx(){if(S.psnd===false)return null;try{if(!PC){var AC=W.AudioContext||W.webkitAudioContext;if(!AC)return null;PC=new AC()}if(PC.state==='suspended')PC.resume()}catch(e){return null}return PC}
function noise(c,len,shape){var b=c.createBuffer(1,Math.max(1,c.sampleRate*len|0),c.sampleRate),d=b.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*shape(i/d.length);var s=c.createBufferSource();s.buffer=b;return s}
function paper(dir){return;var c=pctx();if(!c)return;var t=c.currentTime+.01,out=c.createGain();out.gain.value=.55;out.connect(c.destination);
 /* the lift: a soft brush of paper */var a=noise(c,.32,function(x){return Math.pow(Math.sin(Math.PI*Math.min(1,x*1.4)),2)*(.55+.45*Math.random())}),fa=c.createBiquadFilter();fa.type='bandpass';fa.frequency.setValueAtTime(900,t);fa.frequency.exponentialRampToValueAtTime(dir<0?1400:3200,t+.3);fa.Q.value=.6;var ga=c.createGain();ga.gain.value=.35;a.connect(fa);fa.connect(ga);ga.connect(out);a.start(t);
 /* the flick: a crisp snap of the edge */var b=noise(c,.07,function(x){return Math.pow(1-x,3)}),fb=c.createBiquadFilter();fb.type='highpass';fb.frequency.value=2400;var gb=c.createGain();gb.gain.value=.5;b.connect(fb);fb.connect(gb);gb.connect(out);b.start(t+.24);
 /* the settle: a low, soft landing */var l=noise(c,.18,function(x){return Math.pow(1-x,2)}),fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=380;var gl=c.createGain();gl.gain.value=.6;l.connect(fl);fl.connect(gl);gl.connect(out);l.start(t+.3)}
function coverSound(){var c=pctx();if(!c)return;var t=c.currentTime+.01,out=c.createGain();out.gain.value=.6;out.connect(c.destination);
 var a=noise(c,.5,function(x){return Math.pow(Math.sin(Math.PI*x),1.5)}),f=c.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(500,t);f.frequency.exponentialRampToValueAtTime(1800,t+.45);f.Q.value=.5;var g=c.createGain();g.gain.value=.3;a.connect(f);f.connect(g);g.connect(out);a.start(t+.15);
 var th=noise(c,.25,function(x){return Math.pow(1-x,2.5)}),fl=c.createBiquadFilter();fl.type='lowpass';fl.frequency.value=220;var gl=c.createGain();gl.gain.value=1.1;th.connect(fl);fl.connect(gl);gl.connect(out);th.start(t+.95);
 setTimeout(function(){paper(1)},1150)}
function thunder(v){var A=actx();if(!A)return;var c=A.ctx,t=c.currentTime,len=3.2,b=c.createBuffer(1,c.sampleRate*len,c.sampleRate),d=b.getChannelData(0),l=0;for(var i=0;i<d.length;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*6*Math.exp(-i/d.length*2.2)*(1+.6*Math.sin(i/900))}
 var s=c.createBufferSource();s.buffer=b;var f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=260;var g=c.createGain();g.gain.value=(v||.7)*S.vol;s.connect(f);f.connect(g);g.connect(A.master);s.start(t)}
function swell(){var A=actx();if(!A)return;var c=A.ctx,t=c.currentTime;[220,277.2,329.6,440].forEach(function(fq,i){var o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=fq*(ST.book&&ST.book.lang==='ar'?.89:1);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035*S.vol,t+.9+i*.15);g.gain.exponentialRampToValueAtTime(.0001,t+3.6);o.connect(g);g.connect(A.master);o.start(t);o.stop(t+3.8)})}
function shake(v){return;var s=q('.rx-sheet');if(!s)return;s.style.setProperty('--sh',(v||.5));s.classList.remove('rx-shake');void s.offsetWidth;s.classList.add('rx-shake')}

/* ======================================================================
   3. THE LEAF — a real paper page you turn
   ====================================================================== */
var DR=null;
function sheetRect(){var s=q('.rx-sheet');if(!s)return null;var stE=q('.rx-stage'),st=stE.getBoundingClientRect(),l=st.left+s.offsetLeft-stE.scrollLeft,t=st.top+s.offsetTop-stE.scrollTop;return {left:l,top:t,width:s.offsetWidth,height:s.offsetHeight,right:l+s.offsetWidth,bottom:t+s.offsetHeight}}
function cloneView(){var V=q('.rx-view'),sr=sheetRect(),vr=V.getBoundingClientRect(),st=q('.rx-stage').getBoundingClientRect();var d=D.createElement('div');d.className='rx-leaf-face';var c=V.cloneNode(true);c.removeAttribute('tabindex');c.classList.add('rx-clone');c.style.position='absolute';c.style.left=(vr.left-sr.left)+'px';c.style.top=(vr.top-sr.top)+'px';c.style.width=vr.width+'px';c.style.height=vr.height+'px';c.querySelectorAll('[id]').forEach(function(x){x.removeAttribute('id')});d.appendChild(c);return d}
function mkLeaf(face,back){var sr=sheetRect(),st=q('.rx-stage').getBoundingClientRect(),rtl=ST.book&&ST.book.dir==='rtl';var L=D.createElement('div');L.className='rx-leaf'+(rtl?' rtl':'');L.style.left=(sr.left-st.left+q('.rx-stage').scrollLeft)+'px';L.style.top=(sr.top-st.top+q('.rx-stage').scrollTop)+'px';L.style.width=sr.width+'px';L.style.height=sr.height+'px';
 var f=D.createElement('div');f.className='rx-lf front';f.appendChild(face);var b=D.createElement('div');b.className='rx-lf back';if(back)b.appendChild(back);var sh=D.createElement('i');sh.className='rx-lsh';f.appendChild(sh);var sh2=D.createElement('i');sh2.className='rx-lsh';b.appendChild(sh2);L.appendChild(f);L.appendChild(b);q('.rx-stage').appendChild(L);return L}
function leafAngle(L,a){var rtl=L.classList.contains('rtl');L.style.transform='rotateY('+(rtl?-a:a)+'deg)';var k=Math.abs(a)/180;L.style.setProperty('--k',k.toFixed(3));L.style.setProperty('--bend',(Math.sin(k*Math.PI)*14).toFixed(2)+'deg')}
function preTurn(old,p){if(!ok()||!on()||RM||S.mode!=='page'||!q('.rx-sheet'))return null;if(DR&&DR.live)return null;var fwd=p>old;var face=cloneView();if(fwd){var L=mkLeaf(face);leafAngle(L,0);return {L:L,fwd:true,a0:0,a1:-180}}
 var under=cloneView();var U=D.createElement('div');U.className='rx-under';var sr=sheetRect(),st=q('.rx-stage').getBoundingClientRect();U.style.left=(sr.left-st.left+q('.rx-stage').scrollLeft)+'px';U.style.top=(sr.top-st.top+q('.rx-stage').scrollTop)+'px';U.style.width=sr.width+'px';U.style.height=sr.height+'px';U.appendChild(under);q('.rx-stage').appendChild(U);return {U:U,fwd:false,a0:-180,a1:0,later:true}}
function postTurn(o){walk(o.fwd?3:-3);
 if(o.later){var face=cloneView();var L=mkLeaf(face);o.L=L;leafAngle(L,-180)}
 if(DR&&DR.pending===o){DR.leaf=o;return}
 animLeaf(o,o.a0,o.a1,cine()?720:560)}
function animLeaf(o,a0,a1,ms,done){var t0=performance.now();(function st(now){var k=Math.min(1,(now-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;leafAngle(o.L,a0+(a1-a0)*e);if(k<1)requestAnimationFrame(st);else{o.L.remove();if(o.U)o.U.remove();if(done)done()}})(t0)}
// drag the corner
function dragInit(){var V=q('.rx-stage');V.addEventListener('pointerdown',function(e){if(RM||S.mode!=='page'||e.button>0||two())return;if(e.target.closest('button:not(.rx-tap),a,input,textarea,mark,.lw-who,.rx-margin,.rx-cast,.rx-presence,.rx-pan,.rx-ov,.rx-sel'))return;var sr=sheetRect();if(!sr)return;var x=e.clientX,rtl=ST.book&&ST.book.dir==='rtl',edge=MOB()?.3:.2;
 var nearOuter=rtl?(x<sr.left+sr.width*edge):(x>sr.right-sr.width*edge),nearInner=rtl?(x>sr.right-sr.width*edge):(x<sr.left+sr.width*edge);if(!nearOuter&&!nearInner)return;
 if(nearOuter&&ST.page>=ST.pages-1)return;if(nearInner&&ST.page<=0)return;DR={x0:x,y0:e.clientY,fwd:nearOuter,live:false,id:e.pointerId,sr:sr,rtl:rtl}},true);
 addEventListener('pointermove',function(e){if(!DR||e.pointerId!==DR.id)return;var dx=e.clientX-DR.x0;if(!DR.live){if(Math.abs(dx)<10)return;if((DR.fwd&&(DR.rtl?dx<0:dx>0))||(!DR.fwd&&(DR.rtl?dx>0:dx<0))){DR=null;return}
  DR.live=true;try{W.getSelection().removeAllRanges()}catch(x){}R().classList.add('rx-dragging');var face=cloneView();if(DR.fwd){DR.L=mkLeaf(face);DR.mode='f'}else{var under=cloneView(),U=D.createElement('div');U.className='rx-under';var st=q('.rx-stage').getBoundingClientRect();U.style.left=(DR.sr.left-st.left+q('.rx-stage').scrollLeft)+'px';U.style.top=(DR.sr.top-st.top+q('.rx-stage').scrollTop)+'px';U.style.width=DR.sr.width+'px';U.style.height=DR.sr.height+'px';U.appendChild(under);q('.rx-stage').appendChild(U);DR.U=U}
  DR.pending={};I.setPage(ST.page+(DR.fwd?1:-1),true,false);if(!DR.fwd){DR.L=mkLeaf(cloneView());DR.mode='b'}paper(DR.fwd?1:-1)}
  var w=DR.sr.width,k=clamp(Math.abs(dx)/w,0,1),a=DR.fwd?-k*180:-180+k*180;DR.a=a;leafAngle(DR.L,a)});
 addEventListener('pointerup',function(e){if(!DR||e.pointerId!==DR.id)return;var d=DR;DR=null;if(!d.live)return;setTimeout(function(){R().classList.remove('rx-dragging')},30);var done=d.fwd?d.a<-70:d.a>-110;var o={L:d.L,U:d.U};
  if(done){walk(d.fwd?3:-3);animLeaf(o,d.a,d.fwd?-180:0,280)}else{animLeaf(o,d.a,d.fwd?0:-180,260,function(){I.setPage(ST.page+(d.fwd?-1:1),true,false)})}DR_done=Date.now()})}
var DR_done=0;
function dragging(){return !!(DR&&DR.live)||Date.now()-DR_done<120}

/* ======================================================================
   4. CINEMATIC CHAPTER OPENINGS
   ====================================================================== */
function place(){var U=W.__UNI&&W.__UNI[ST.k];if(!U||!U.loc||ST.book.sample)return '';var c=ST.book.ch[ST.ci],t=(c.p.slice(0,60).map(I.ptext).join(' ')+' '+(c.s||'')+' '+c.t).toLowerCase(),best=null,bs=0;U.loc.forEach(function(l){var ws=String(l[0]).toLowerCase().replace(/^the\s+/,'').split(/[\s,]+/).filter(function(w){return w.length>3}),s=ws.reduce(function(a,w){return a+(t.split(w).length-1)},0);if(s>bs){bs=s;best=l}});return best?best[0]:(c.s||'')}
function cinematic(first){if(!cine())return;var b=ST.book,c=b.ch[ST.ci],ar=b.dir==='rtl',kick=b.kind==='play'?T('Scene','المشهد')+' '+N(ST.ci+1):T('Chapter','الفصل')+' '+N(ST.ci+1),pl=place(),title=c.t;
 var O=q('.rx-cine'),VW=MOB()?560:1200;O.innerHTML='<div class="rx-cine-in"><small>'+esc(kick)+'</small><svg class="rx-ink" viewBox="0 0 '+VW+' 220" preserveAspectRatio="xMidYMid meet" aria-hidden="true"><text x="'+(VW/2)+'" y="150" text-anchor="middle" '+(ar?'direction="rtl" ':'')+'class="'+(ar?'ar':'')+'">'+esc(title)+'</text></svg><h2 class="sr">'+esc(title)+'</h2>'+(pl?'<p>'+esc(pl)+'</p>':'')+'<i class="rx-cine-line"></i></div>';
 var tx=O.querySelector('text');var L=title.length,fs=clamp((VW-50)/Math.max(6,L*(ar?.55:.58)),MOB()?26:46,MOB()?84:118);tx.setAttribute('font-size',fs);
 O.hidden=false;O.className='rx-cine'+(cine()?' big':'');void O.offsetWidth;O.classList.add('go');swell();walk(cine()?40:22);
 var dur=cine()?3600:2600;clearTimeout(O._t);O._t=setTimeout(function(){O.classList.add('out');setTimeout(function(){O.hidden=true;O.classList.remove('go','out')},700)},dur);
 O.onclick=function(){clearTimeout(O._t);O.classList.add('out');setTimeout(function(){O.hidden=true;O.classList.remove('go','out')},400)}}

/* ======================================================================
   5. WORDS THAT COME ALIVE + characters in the text
   ====================================================================== */
var LEX=[['fire',/^(candles?|flames?|fire|fires|lamps?|torch(es)?|embers?|hearth|blaze|burning|شمعة|شموع|نار|النار|مصباح|قنديل|سراج|لهب)$/i],['water',/^(sea|seas|waves?|water|waters|river|canal|ocean|tide|البحر|بحر|موج|الموج|ماء|الماء|نهر|النهر)$/i],['blood',/^(blood|bloody|bleeding|دم|الدم|دماء|الدماء)$/i],['frost',/^(snow|ice|frost|frozen|cold|winter|ثلج|الثلج|برد|البرد|شتاء|الشتاء)$/i],['thunder',/^(thunder|lightning|storm|tempest|thunders|رعد|الرعد|برق|البرق|عاصفة|العاصفة)$/i],['moon',/^(moon|moonlight|stars?|starry|night|القمر|قمر|نجم|النجوم|نجوم|الليل|ليل)$/i],['wind',/^(wind|winds|breeze|gale|الريح|ريح|نسيم|الرياح)$/i],['gold',/^(gold|golden|crown|king|kings|queen|throne|الذهب|ذهب|تاج|التاج|الملك|ملك|عرش)$/i],['whisper',/^(whisper|whispered|whispering|softly|hush|silence|همس|يهمس|صمت|الصمت)$/i],['heart',/^(love|loved|heart|hearts|القلب|قلب|الحب|حب)$/i],['ghost',/^(ghost|ghosts|death|dead|grave|spirit|شبح|الموت|موت|قبر|روح)$/i],['sun',/^(sun|sunlight|sunrise|dawn|الشمس|شمس|الفجر|فجر)$/i]];
function lwType(w){for(var i=0;i<LEX.length;i++)if(LEX[i][1].test(w))return LEX[i][0];return null}
function rendered(){if(!ok()||!on()||!S.lw)return;var C=q('.rx-cols');if(!C)return;var ppl=I.people(),names=[];ppl.forEach(function(c){var n=String(c[0]);names.push([n,c]);n.split(/[\s\-]+/).forEach(function(w){if(w.length>3&&!/^(the|lady|king|prince|count|countess|princess|al|bin|ibn|sir|witches|first|second|third)$/i.test(w))names.push([w,c])})});
 names.sort(function(a,b){return b[0].length-a[0].length});var nre=names.length?new RegExp('('+names.map(function(x){return x[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|')+')','g'):null;
 var count=0,max=MOB()?220:420;var tw=D.createTreeWalker(C,NodeFilter.SHOW_TEXT,{acceptNode:function(n){var p=n.parentNode;if(!p||p.closest('.rx-chh,.sp,.lw,.lw-who,.rx-alt'))return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_ACCEPT}}),nodes=[],n;while((n=tw.nextNode()))nodes.push(n);
 nodes.forEach(function(nd){if(count>max)return;var t=nd.nodeValue,parts=t.split(/([؀-ۿA-Za-z']+)/),changed=false,frag=D.createDocumentFragment();
  for(var i=0;i<parts.length;i++){var w=parts[i];if(!w)continue;var ty=(i%2===1)?lwType(w):null,who=null;
   if(!ty&&nre&&i%2===1){names.some(function(x){if(x[0]===w){who=x[1];return true}return false})}
   if((ty||who)&&count<max){var sp=D.createElement('span');sp.textContent=w;if(ty){sp.className='lw lw-'+ty;sp.dataset.lw=ty;if(!/[؀-ۿ]/.test(w)&&(ty==='water'||ty==='wind'||ty==='whisper')){sp.textContent='';w.split('').forEach(function(ch,j){var l=D.createElement('i');l.textContent=ch;l.style.setProperty('--j',j);sp.appendChild(l)})}}else{sp.className='lw-who';sp.dataset.n=who[0]}frag.appendChild(sp);count++;changed=true}
   else{var lc=frag.lastChild;if(lc&&lc.nodeType===3)lc.nodeValue+=w;else frag.appendChild(D.createTextNode(w))}}
  if(changed)nd.parentNode.replaceChild(frag,nd)})}
function wake(){if(!on()||!S.lw)return;var V=q('.rx-view').getBoundingClientRect(),seen=0,boom=false;q('.rx-cols').querySelectorAll('.lw:not(.awake)').forEach(function(e){var r=e.getBoundingClientRect();if(r.right>V.left&&r.left<V.right&&r.bottom>V.top&&r.top<V.bottom){(function(el,d){setTimeout(function(){el.classList.add('awake')},d)})(e,250+seen*90);seen++;if(e.dataset.lw==='thunder')boom=true}});
 if(boom&&WD.ok){setTimeout(function(){WD.flash=1;shake(.8);setTimeout(function(){thunder(.8)},350)},700)}}
// hover a name: their portrait appears
function whoInit(){var tip=D.createElement('div');tip.className='rx-whotip';tip.hidden=true;R().appendChild(tip);var cur=null,ht=null;
 R().addEventListener('pointerover',function(e){var w=e.target.closest&&e.target.closest('.lw-who');if(!w||w===cur)return;cur=w;var c=I.people().filter(function(x){return String(x[0])===w.dataset.n})[0];if(!c)return;clearTimeout(ht);
  tip.innerHTML='<span class="rx-av">'+I.av(c)+'</span><div><b dir="auto">'+esc(c[0])+'</b><small dir="auto">'+esc(c[1]||'')+'</small><p dir="auto">'+esc(c[2]||'')+'</p><em>'+T('Tap the name to talk','اضغط الاسم لتتحدث')+'</em></div>';tip.hidden=false;var r=w.getBoundingClientRect(),tw=tip.offsetWidth,th=tip.offsetHeight;tip.style.left=clamp(r.left+r.width/2-tw/2,10,innerWidth-tw-10)+'px';tip.style.top=(r.top-th-12<70?r.bottom+12:r.top-th-12)+'px';tip.classList.add('go')});
 R().addEventListener('pointerout',function(e){var w=e.target.closest&&e.target.closest('.lw-who');if(!w)return;cur=null;ht=setTimeout(function(){tip.classList.remove('go');setTimeout(function(){if(!cur)tip.hidden=true},200)},120)});
 R().addEventListener('click',function(e){var w=e.target.closest&&e.target.closest('.lw-who');if(!w)return;var sel=W.getSelection();if(sel&&!sel.isCollapsed)return;e.stopPropagation();tip.hidden=true;I.talkTo(w.dataset.n)},true)}

/* ======================================================================
   6. PRESENCE — the character who is speaking steps into the margin
   ====================================================================== */
function speakerNow(){var vs=I.visibleParas(),best=null,score={};var ppl=I.people();if(!ppl.length)return null;
 vs.forEach(function(e){if(e.classList.contains('sp')){var n=e.textContent.toLowerCase();ppl.forEach(function(c){var cn=String(c[0]).toLowerCase();if(cn===n||cn.split(/\s+/).pop()===n.split(/\s+/).pop())score[c[0]]=(score[c[0]]||0)+3})}});
 q('.rx-cols').querySelectorAll('.lw-who').forEach(function(w){var r=w.getBoundingClientRect(),V=q('.rx-view').getBoundingClientRect();if(r.right>V.left&&r.left<V.right&&r.top<V.bottom&&r.bottom>V.top)score[w.dataset.n]=(score[w.dataset.n]||0)+1});
 var k=Object.keys(score).sort(function(a,b){return score[b]-score[a]})[0];return k?ppl.filter(function(c){return c[0]===k})[0]:null}
function presence(){var P=q('.rx-presence');if(!P)return;if(!cine()||MOB()){P.classList.remove('on');return}var c=speakerNow();if(!c||!c[3]){P.classList.remove('on');P._n=null;return}if(P._n===c[0])return;P._n=c[0];
 P.classList.remove('on');setTimeout(function(){P.innerHTML='<button type="button" class="rx-pres" data-n="'+esc(c[0])+'"><span class="rx-pimg" style="background-image:url(img/'+esc(c[3])+'.jpg)"></span><span class="rx-pname" dir="auto">'+esc(c[0])+'</span><span class="rx-pask">'+T('Ask me about this page','اسألني عن هذه الصفحة')+'</span></button>';P.classList.add('on')},P.innerHTML?380:0)}

/* ======================================================================
   7. LANTERN
   ====================================================================== */
function lanternInit(){var Lm=q('.rx-lamp'),F={x:innerWidth/2,y:innerHeight/2,tx:innerWidth/2,ty:innerHeight/2,raf:0};
 function put(){Lm.style.setProperty('--lx',F.x.toFixed(1)+'px');Lm.style.setProperty('--ly',F.y.toFixed(1)+'px')}
 function step(){var dx=F.tx-F.x,dy=F.ty-F.y;F.x+=dx*.22;F.y+=dy*.22;put();F.raf=(Math.abs(dx)+Math.abs(dy)>.5)?requestAnimationFrame(step):0}
 function to(x,y,now){F.tx=x;F.ty=y;if(now||RM){F.x=x;F.y=y;put();return}if(!F.raf)F.raf=requestAnimationFrame(step)}
 R().addEventListener('pointermove',function(e){if(S.focus)to(e.clientX,e.clientY)});R().addEventListener('pointerdown',function(e){if(S.focus)to(e.clientX,e.clientY)});
 W.__rxSpotTo=to;W.__rxFocusCenter=function(){var V=q('.rx-view');if(!V)return;var r=V.getBoundingClientRect();to(r.left+r.width/2,r.top+Math.min(r.height*.3,220),true)};put()}
var SP={i:-1};
function spotStep(d){var ps=I.visibleParas().filter(function(e){return !e.classList.contains('sp')});if(!ps.length)return;var i=SP.el?ps.indexOf(SP.el):-1;i=i<0?(d>0?0:ps.length-1):i+d;
 if(i>=ps.length){SP.el=null;I.next();setTimeout(function(){spotStep(1)},S.mode==='page'?650:200);return}if(i<0){SP.el=null;I.prev();setTimeout(function(){spotStep(-1)},S.mode==='page'?650:200);return}
 var el=ps[i],r=el.getBoundingClientRect(),V=q('.rx-view').getBoundingClientRect();SP.el=el;var top=Math.max(r.top,V.top),bot=Math.min(r.bottom,V.bottom);W.__rxSpotTo(V.left+V.width/2,(top+bot)/2);if(S.mode==='scroll')el.scrollIntoView({block:'center',behavior:RM?'auto':'smooth'})}
function lanternApply(){var r=R(),on1=!!S.focus;r.classList.toggle('rx-spot',on1);var rad=MOB()?clamp((S.fs||19)*7.5,120,170):clamp((S.fs||19)*11,170,320);r.style.setProperty('--lr',rad+'px');R().querySelectorAll('[data-a="focus"]').forEach(function(b){b.classList.toggle('on',on1);b.setAttribute('aria-pressed',on1)})}

/* ======================================================================
   8. GOLDEN THREAD
   ====================================================================== */
var CC={k:null,c:[]};function chChars(){if(CC.k!==ST.k+ST.ed+(ST.book&&ST.book.lang)){CC.k=ST.k+ST.ed+(ST.book&&ST.book.lang);CC.c=ST.book.ch.map(function(c){return c.p.reduce(function(a,x){return a+String(I.ptext(x)).length+40},(c.t||'').length+200)})}return CC.c}
function pageNums(){var b=ST.book;if(!b)return null;var cc=chChars(),cur=cc[ST.ci]||1,before=0,tot=0;for(var i=0;i<cc.length;i++){tot+=cc[i];if(i<ST.ci)before+=cc[i]}var V=q('.rx-view'),per,here;
 if(S.mode==='scroll'){var fr=V.scrollHeight>0?V.clientHeight/V.scrollHeight:1;per=Math.max(200,cur*fr*.85);here=Math.round(V.scrollTop/Math.max(1,V.clientHeight*.85))}else{per=Math.max(200,cur/Math.max(1,ST.pages));here=ST.page}
 var n=Math.round(before/per)+here+1,t=Math.max(n,Math.round(tot/per));return {n:n,t:t}}
function folio(){var f=q('.rx-folio');if(!f||!ST.book)return;var pn=pageNums();if(!pn)return;var s=f.querySelector('.rx-fo-n');s.innerHTML='<b>'+N(pn.n)+'</b><span> '+T('of','من')+' '+N(pn.t)+'</span>';s.setAttribute('aria-label',T('Page ','الصفحة ')+N(pn.n)+T(' of ',' من ')+N(pn.t));
 var atStart=ST.ci===0&&(S.mode==='scroll'?q('.rx-view').scrollTop<=4:ST.page===0);f.querySelector('[data-fo="-1"]').disabled=atStart}
function turn(d){if(S.mode==='scroll'){var V=q('.rx-view'),edge=d>0?V.scrollTop+V.clientHeight>=V.scrollHeight-8:V.scrollTop<=4;if(!edge)paper(d)}d>0?I.next():I.prev()}
function thread(){var host=q('.rx-thread');if(!host||!ST.book)return;var n=ST.book.ch.length,w=host.clientWidth||600,h=34,step=n>60?Math.ceil(n/60):1,pts=[],rtl=ST.book.dir==='rtl';
 for(var i=0;i<n;i+=step){var x=8+(w-16)*(n>1?i/(n-1):.5);if(rtl)x=w-x;var y=h/2+Math.sin(i*.9+hash(ST.k)%7)*7;pts.push([x,y,i])}
 var d='M'+pts.map(function(p){return p[0].toFixed(1)+' '+p[1].toFixed(1)}).join(' L');var pos=posPct();
 var cx=8+(w-16)*pos;if(rtl)cx=w-cx;
 host.innerHTML='<svg width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" aria-hidden="true"><defs><linearGradient id="rxTg" x1="'+(rtl?1:0)+'" x2="'+(rtl?0:1)+'"><stop offset="0" stop-color="#F6DFA6"/><stop offset="'+pos+'" stop-color="#E9C886"/><stop offset="'+Math.min(1,pos+.001)+'" stop-color="currentColor" stop-opacity=".25"/><stop offset="1" stop-color="currentColor" stop-opacity=".25"/></linearGradient><filter id="rxGl"><feGaussianBlur stdDeviation="2.2"/></filter></defs><path d="'+d+'" fill="none" stroke="url(#rxTg)" stroke-width="2" stroke-linecap="round"/>'+
 pts.map(function(p){var done=p[2]<ST.ci,cur=p[2]===ST.ci||(step>1&&ST.ci>=p[2]&&ST.ci<p[2]+step);return '<circle cx="'+p[0].toFixed(1)+'" cy="'+p[1].toFixed(1)+'" r="'+(cur?4.5:done?3:2.2)+'" class="'+(cur?'cur':done?'done':'')+'" data-ch="'+p[2]+'"><title>'+esc(ST.book.ch[p[2]].t)+'</title></circle>'}).join('')+
 '<circle class="spark" cx="'+cx.toFixed(1)+'" cy="'+(h/2)+'" r="6" filter="url(#rxGl)"/><circle class="spark2" cx="'+cx.toFixed(1)+'" cy="'+(h/2)+'" r="2.6"/></svg>'}
function posPct(){var b=ST.book;if(!b)return 0;var n=b.ch.length,f=S.mode==='scroll'?0:(ST.pages>1?ST.page/(ST.pages-1):1);return clamp((ST.ci+f*.999)/n,0,1)}

/* ======================================================================
   9. CONSTELLATION
   ====================================================================== */
var SKY={raf:0};
function skyStars(){var hs=I.hlAll().filter(function(h){return h.k===ST.k}),n=ST.book?ST.book.ch.length:1;return hs.map(function(h){var r=hash(h.id);return {x:clamp((h.ch+(h.p+1)/((ST.book&&ST.book.ch[h.ch])?ST.book.ch[h.ch].p.length+1:50))/n,.04,.96),y:.15+(r%1000)/1000*.7,m:h.kind==='th'?1.6:1,c:['#F0C85A','#78C896','#6EAAF0','#E6789A'][(h.c||1)-1],t:h.tx,ch:h.ch,p:h.p}}).sort(function(a,b){return a.ch-b.ch||a.p-b.p})}
function skyHTML(fin){var st=skyStars();return '<div class="rx-sky'+(fin?' fin':'')+'"><canvas class="rx-skyc" aria-label="'+esc(T('Your constellation for this book: ','كوكبتك لهذا الكتاب: ')+N(st.length)+T(' stars',' نجمة'))+'"></canvas><div class="rx-skym"><b>'+(st.length?N(st.length)+' '+T(st.length===1?'star':'stars',st.length===1?'نجمة':'نجوم'):T('No stars yet','لا نجوم بعد'))+'</b><span>'+T(st.length?'Every highlight and saved thought became a star.':'Highlight a line or save a thought and it becomes a star here.',st.length?'كل تظليل وكل تأمّل محفوظ صار نجمة.':'ظلّل سطرًا أو احفظ تأمّلًا ليصبح نجمة هنا.')+'</span></div>'+(st.length?'<button type="button" class="rx-btn2" data-a="skydl">'+I.IC.dl+'<span>'+T('Save as image','احفظ كصورة')+'</span></button>':'')+'</div>'}
function skyStart(){cancelAnimationFrame(SKY.raf);var cv=R().querySelector('.rx-skyc');if(!cv)return;var dpr=Math.min(2,devicePixelRatio||1),w=cv.clientWidth||340,h=cv.clientHeight||220;cv.width=w*dpr;cv.height=h*dpr;var x=cv.getContext('2d');x.scale(dpr,dpr);var st=skyStars(),bg=[];for(var i=0;i<120;i++)bg.push([Math.random()*w,Math.random()*h,Math.random()*1.2+.2,Math.random()*6]);var t0=performance.now();
 (function fr(now){if(!cv.isConnected)return;var t=(now-t0)/1000;x.clearRect(0,0,w,h);var g=x.createRadialGradient(w/2,h*.4,10,w/2,h/2,w*.7);g.addColorStop(0,'#1c2547');g.addColorStop(1,'#070a14');x.fillStyle=g;x.fillRect(0,0,w,h);
  bg.forEach(function(s){x.globalAlpha=.25+.25*Math.sin(t*1.5+s[3]);x.fillStyle='#fff';x.fillRect(s[0],s[1],s[2],s[2])});x.globalAlpha=1;
  var k=Math.min(1,t/2.4),P=st.map(function(s){return [s.x*w,s.y*h]});x.strokeStyle='rgba(233,200,134,.55)';x.lineWidth=1;x.beginPath();for(var j=0;j<P.length-1;j++){var a=P[j],b=P[j+1],seg=clamp(k*(P.length-1)-j,0,1);if(seg<=0)break;x.moveTo(a[0],a[1]);x.lineTo(a[0]+(b[0]-a[0])*seg,a[1]+(b[1]-a[1])*seg)}x.stroke();
  st.forEach(function(s,i){var p=P[i],tw=.75+.25*Math.sin(t*2+i),r=(2.2+s.m)*tw;var gg=x.createRadialGradient(p[0],p[1],0,p[0],p[1],r*5);gg.addColorStop(0,s.c);gg.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gg;x.beginPath();x.arc(p[0],p[1],r*5,0,7);x.fill();x.fillStyle='#fff';x.beginPath();x.arc(p[0],p[1],r*.6,0,7);x.fill()});
  SKY.raf=requestAnimationFrame(fr)})(t0)}
function skyDl(){var cv=R().querySelector('.rx-skyc');if(!cv)return;var o=D.createElement('canvas');o.width=1080;o.height=1350;var x=o.getContext('2d');x.fillStyle='#070a14';x.fillRect(0,0,1080,1350);x.drawImage(cv,0,200,1080,1080*cv.height/cv.width);x.fillStyle='#E9C886';x.font='600 34px Inter,sans-serif';x.textAlign='center';x.fillText(I.bookTitle(ST.k),540,120);x.fillStyle='rgba(255,255,255,.6)';x.font='26px Inter,sans-serif';x.fillText(T('My constellation','كوكبتي'),540,165);x.fillText('✦ Bayan',540,1290);
 var a=D.createElement('a');a.download=(ST.k||'book')+'-constellation.png';a.href=o.toDataURL('image/png');D.body.appendChild(a);a.click();a.remove();I.toast(T('Constellation saved','حُفظت الكوكبة'))}

/* ======================================================================
   10. VOICES — every character speaks differently
   ====================================================================== */
function speakerOf(el){var p=el;while(p){if(p.classList&&p.classList.contains('sp'))return p.textContent;p=p.previousElementSibling}return null}
function voice(u,el,s){if(!on())return;var lang=ST.book.lang,pre=lang==='ar'?'ar':'en',vs=speechSynthesis.getVoices().filter(function(v){return v.lang&&v.lang.toLowerCase().indexOf(pre)===0});
 var who=ST.book.kind==='play'?speakerOf(el):(/^\s*["“«]/.test(s.t)?'dialogue':null);if(!who)return;var h=hash(who);if(vs.length>1)u.voice=vs[h%vs.length];u.pitch=.78+(h%50)/100;u.rate=(u.rate||1)*(.94+(h%12)/100);
 var P=q('.rx-presence');var c=I.people().filter(function(x){return String(x[0]).toLowerCase()===String(who).toLowerCase()})[0];if(c&&P&&c[3]&&!MOB()){P._n=null;presence()}
 var A=I.AU;if(A.master&&A.ctx){try{A.master.gain.setTargetAtTime(S.vol*.25,A.ctx.currentTime,.3)}catch(e){}}}
function skipSpeaker(){return on()&&ST.book&&ST.book.kind==='play'}

/* ======================================================================
   wiring
   ====================================================================== */
function pad(){return S.mode==='page'?(MOB()?18:46):0}
function fol(){return S.mode==='page'?(MOB()?26:28):0}
function layout(){if(!ok())return;var sh=q('.rx-sheet'),V=q('.rx-view');if(!sh||!V)return;sh.hidden=S.mode!=='page';sh.classList.toggle('rtl',!!(ST.book&&ST.book.dir==='rtl'));var stE=q('.rx-stage'),x=0,y=0,e=V;while(e&&e!==stE){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}if(e!==stE){var st=stE.getBoundingClientRect(),rr=V.getBoundingClientRect();x=rr.left-st.left;y=rr.top-st.top}var p=pad(),rb=q('.rx-ribbon');if(rb){var rtl=ST.book&&ST.book.dir==='rtl',m=p?22:6;rb.style.top=(y-p-(p?0:14))+'px';rb.style.left=(rtl?(x-p+m):(x+V.offsetWidth+p-m-34))+'px'}var fo=q('.rx-folio');if(S.mode!=='page'){sh.hidden=true;if(fo){fo.classList.add('rx-fofl');fo.style.left='';fo.style.top='';fo.style.width=''}folio();return}var F=fol();sh.style.left=(x-p)+'px';sh.style.top=(y-p)+'px';sh.style.width=(V.offsetWidth+p*2)+'px';sh.style.height=(V.offsetHeight+p*2+F)+'px';if(fo){fo.classList.remove('rx-fofl');fo.style.left=(x-p)+'px';fo.style.width=(V.offsetWidth+p*2)+'px';fo.style.top=(y+V.offsetHeight+p+F-(MOB()?34:40))+'px'}folio();thread()}
var lastCh=-1;
var PK=null;function page(instant){if(!ST.open||!ok())return;var key=ST.k+':'+ST.ci+':'+ST.page;if(PK&&key!==PK&&S.mode==='page'&&!(DR&&DR.live)&&Date.now()-DR_done>400&&!q('.rx-intro'))paper(key>PK?1:-1);PK=key;folio();if(WD.ok&&ST.mood)applyPreset(false);readWeather();setTimeout(wake,instant?60:420);setTimeout(presence,200);thread();setTimeout(layout,0)}
function chapter(instant){if(!ST.book||!ok())return;applyPreset(false);readWeather();var first=lastCh===-1;if(ST.ci!==lastCh&&on())cinematic(first);lastCh=ST.ci;thread()}
function settings(){var r=R();if(!r||!ok())return;setTimeout(function(){draw(WD.ok?(performance.now()-WD.t0)/1000:0)},30);r.dataset.imm=S.imm;r.classList.toggle('rx-calm',!on());if(on()&&ST.open)worldStart();else worldStop();lanternApply()}
function settingsHTML(){return '<div class="rx-set rx-imm"><b>'+T('Immersion','الانغماس')+'</b><div class="rx-seg" role="radiogroup" aria-label="'+T('Immersion','الانغماس')+'">'+[['calm',T('Calm','هادئ')],['living',T('Living','حيّ')],['cinematic',T('Cinematic','سينمائي')]].map(function(o){var x=S.imm===o[0];return '<button type="button" role="radio" aria-checked="'+x+'" data-a="set" data-k="imm" data-v="'+o[0]+'" class="'+(x?'on':'')+'">'+o[1]+'</button>'}).join('')+'</div><p class="rx-src">'+(S.imm==='calm'?T('Just the page, no sky or motion.','الصفحة فقط، دون سماء أو حركة.'):S.imm==='living'?T('A quiet sky behind the page follows the story’s time and weather.','سماء هادئة خلف الصفحة تتبع وقت القصة وطقسها.'):T('Adds chapter openings and the speaking character beside the page.','يضيف افتتاحيات الفصول والشخصية المتحدثة بجانب الصفحة.'))+'</p>'+
 '<label class="rx-tg" style="margin-top:12px"><span>'+T('Focus mode','وضع التركيز')+'<small class="rx-tgs">'+T('Dims everything; a soft light follows your pointer or the ↑ ↓ keys. Key: F','يُعتم كل شيء ويتبع ضوء خفيف المؤشر أو مفاتيح ↑ ↓. المفتاح: F')+'</small></span><button type="button" role="switch" aria-checked="'+!!S.focus+'" data-a="set" data-k="lantern" class="rx-sw2"><i></i></button></label>'+
 '<label class="rx-tg" style="margin-top:10px"><span>'+T('Page-turn sound','صوت تقليب الصفحات')+'</span><button type="button" role="switch" aria-checked="'+(S.psnd!==false)+'" data-a="set" data-k="psnd" class="rx-sw2"><i></i></button></label>'+
 '<label class="rx-tg" style="margin-top:10px"><span>'+T('Animated words','كلمات متحركة')+'<small class="rx-tgs">'+T('Words like fire or sea glow briefly; character names show a card.','كلمات مثل النار والبحر تتوهج للحظة، وأسماء الشخصيات تُظهر بطاقة.')+'</small></span><button type="button" role="switch" aria-checked="'+!!S.lw+'" data-a="set" data-k="lw" class="rx-sw2"><i></i></button></label></div>'}
function set(k,v){if(k==='imm'){S.imm=v;I.saveS();lastCh=ST.ci;settings();I.layout(true);if(on())rendered(),page(true);else{var C=q('.rx-cols');}return true}if(k==='lantern'||k==='focus'){S.focus=v==null?!S.focus:!!v;SP.el=null;I.saveS();if(S.focus&&W.__rxFocusCenter)W.__rxFocusCenter();lanternApply();I.toast(S.focus?T('Focus on · the light follows your pointer, or use ↑ ↓ · F or Esc to leave','التركيز يعمل · الضوء يتبع المؤشر أو استخدم ↑ ↓ · F أو Esc للخروج'):T('Focus off','التركيز متوقف'));return true}
 if(k==='psnd'){S.psnd=S.psnd===false;I.saveS();if(S.psnd!==false)paper(1);return true}
 if(k==='lw'){S.lw=!S.lw;I.saveS();I.layout(true);if(S.lw){rendered();setTimeout(wake,200)}return true}return false}
function ok(){var r=R();if(!r||!r.querySelector('.rx-stage'))return false;build();return true}
function build(){var r=R();if(r.querySelector('.rx-world'))return;var w=D.createElement('div');w.className='rx-world';w.setAttribute('aria-hidden','true');r.insertBefore(w,r.firstChild);
 var st=q('.rx-stage');var sh=D.createElement('div');sh.className='rx-sheet';sh.setAttribute('aria-hidden','true');sh.innerHTML='<i class="rx-sheet-edge"></i>';st.insertBefore(sh,st.firstChild);
 var cine0=D.createElement('div');cine0.className='rx-cine';cine0.hidden=true;r.appendChild(cine0);
 var pr=D.createElement('div');pr.className='rx-presence';r.appendChild(pr);pr.addEventListener('click',function(e){var b=e.target.closest('.rx-pres');if(b)I.talkTo(b.dataset.n)});
 var fo=D.createElement('div');fo.className='rx-folio';var rtlb=ST.book&&ST.book.dir==='rtl';fo.innerHTML='<button type="button" class="rx-fo-b" data-fo="-1" aria-label="'+esc(T('Previous page','الصفحة السابقة'))+'"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg></button><span class="rx-fo-n" role="status"></span><button type="button" class="rx-fo-b" data-fo="1" aria-label="'+esc(T('Next page','الصفحة التالية'))+'"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg></button>';st.appendChild(fo);
 fo.addEventListener('click',function(e){var b=e.target.closest('[data-fo]');if(!b)return;e.stopPropagation();var d=+b.dataset.fo;if(ST.book&&ST.book.dir==='rtl')d=d;turn(d)});
 var lm=D.createElement('div');lm.className='rx-lamp';lm.setAttribute('aria-hidden','true');r.appendChild(lm);
 var th=D.createElement('div');th.className='rx-thread';var pg0=q('.rx-prog');pg0.insertBefore(th,pg0.firstChild);

 r.addEventListener('click',function(e){if(Date.now()-DR_done<350){e.stopPropagation();e.preventDefault();return}var b=e.target.closest('[data-a]');if(!b)return;if(false){}else if(b.dataset.a==='skydl'){e.stopPropagation();skyDl()}},true);
 W.addEventListener('keydown',function(e){if(!ST.open)return;var t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable))return;if(S.focus&&(e.key==='ArrowDown'||e.key==='ArrowUp'||e.key==='j'||e.key==='k')&&!R().classList.contains('rx-pan-open')){e.preventDefault();e.stopPropagation();spotStep(e.key==='ArrowDown'||e.key==='j'?1:-1)}else if(e.key==='Escape'&&S.focus&&!R().classList.contains('rx-pan-open')&&!R().querySelector('.rx-ov:not([hidden])')){e.stopPropagation();e.preventDefault();set('focus',false)}},true);
 var tip=D.createElement('button');tip.type='button';tip.className='rx-sndtip';tip.hidden=true;r.appendChild(tip);tip.addEventListener('click',function(){S.sound=true;I.saveS();I.auPlay(ST.mood);tip.classList.remove('go');setTimeout(function(){tip.hidden=true},300)});
 dragInit();whoInit();lanternInit();
 addEventListener('resize',function(){if(ST.open)setTimeout(layout,140)})}
function sndTip(){var t=q('.rx-sndtip');if(!t||S.sound||!on()||ld1('rx-sndtip'))return;t.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/></svg><span>'+T('Hear this world','اسمع هذا العالم')+'</span>';t.hidden=false;void t.offsetWidth;t.classList.add('go');setTimeout(function(){t.classList.remove('go');setTimeout(function(){t.hidden=true},300)},9000);try{localStorage.setItem('rx-sndtip','1')}catch(e){}}
function ld1(k){try{return localStorage.getItem(k)}catch(e){return null}}
function open(){build();lastCh=-1;settings();rendered();var r=R();if(!r.classList.contains('rx-closed')){r.classList.add('rx-entering');setTimeout(function(){r.classList.remove('rx-entering')},1000)}chapter(false);page(true);I.layout(true);setTimeout(sndTip,2600)}
function close(){worldStop();var c=q('.rx-cine');if(c)c.hidden=true;cancelAnimationFrame(SKY.raf);lastCh=-1}
function bookOpen(){}
/* ======================================================================
   THE READING SHELL — the app's own background, a glass A4 reading panel
   (one page or two side by side), the book and its chapters beside it, and
   only what a reader needs: text size, progress, bookmark and listening.
   (These declarations replace the earlier ones of the same name.)
   ====================================================================== */
function worldStart(){R()&&R().classList.remove('rx-world-on')}
function cinematic(){}
function presence(){}
function rendered(){}
function sndTip(){}
function two(){return !!S.spread&&!MOB()&&innerWidth>=1100}
var G={head:94,foot:94,px:83,z:1};
function HEAD(){return G.head}
function FOOT(){return G.foot}
function PX(){return G.px}
if(S.a4==null){S.a4=1;S.size=16;S.lh=1.6;try{I.saveS()}catch(e){}}
function geo(sw,sh){var A=1.41421,m=MOB()?8:20,H,pw;
 if(MOB()){pw=sw-16;H=sh-16;G={head:56,foot:58,px:20,z:1}}
 else{H=sh-m*2;pw=H/A;var aw=sw-48;if(two()){if(pw*2>aw){pw=aw/2;H=pw*A}}else if(pw>aw){pw=aw;H=Math.min(sh-m*2,pw*A)}G={head:68,foot:64,px:Math.round(clamp(pw*.085,30,62)),z:1}}
 G.m=m;R().style.setProperty('--rx-fs',(S.size||16)+'px');R().style.setProperty('--rx-lh',S.lh||1.6);
 var cw=Math.max(200,pw-G.px*2),gap=G.px*2,vh=Math.max(200,H-G.head-G.foot);
 return {w:two()?cw*2+gap:cw,h:vh,cw:cw,gap:gap,mt:null}}
var IC2={minus:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>',
 plus:'<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M12 5v14M5 12h14"/></svg>',
 one:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="7" y="3.5" width="10" height="17" rx="1.5"/></svg>',
 two:'<svg width="22" height="20" viewBox="0 0 26 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="2.5" y="3.5" width="10" height="17" rx="1.5"/><rect x="13.5" y="3.5" width="10" height="17" rx="1.5"/></svg>',
 head:'<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 15v-3a8 8 0 0 1 16 0v3"/><rect x="3" y="14" width="4.500" height="6.500" rx="1.500"/><rect x="16.500" y="14" width="4.500" height="6.500" rx="1.500"/></svg>',
 prev:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 6l-6 6 6 6"/></svg>',
 next:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>',
 chev:'<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg>',
 done:'<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9" fill="currentColor"/><path d="M8 12.500l2.600 2.600L16 9.500" fill="none" stroke="var(--onacc,#15120B)" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg>',
 cur:'<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.500" fill="none" stroke="currentColor" stroke-width="1.800"/><circle cx="12" cy="12" r="4.500" fill="currentColor"/></svg>',
 todo:'<svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.500" fill="none" stroke="currentColor" stroke-width="1.800"/></svg>'};
function shellBuild(){var r=R(),st=q('.rx-stage');if(q('.rx-phd'))return;
 var hd=D.createElement('div');hd.className='rx-phd';hd.innerHTML='<div class="rx-pht"><small></small><b dir="auto"></b></div>';st.appendChild(hd);
 var tl=D.createElement('div');tl.className='rx-ptools';tl.setAttribute('role','toolbar');tl.setAttribute('aria-label',T('Reading tools','أدوات القراءة'));
 tl.innerHTML='<div class="rx-fs" role="group" aria-label="'+esc(T('Text size','حجم النص'))+'"><button type="button" class="rx-pt" data-x="fs" data-v="-1" aria-label="'+esc(T('Smaller text','نص أصغر'))+'" title="'+esc(T('Smaller text','نص أصغر'))+'"><span class="a1">A</span><span class="pm">−</span></button><i class="rx-fsd" aria-hidden="true"></i><button type="button" class="rx-pt" data-x="fs" data-v="1" aria-label="'+esc(T('Larger text','نص أكبر'))+'" title="'+esc(T('Larger text','نص أكبر'))+'"><span class="a2">A</span><span class="pm">+</span></button></div>'+
  '<button type="button" class="rx-pt rx-sp2" data-x="spread" aria-pressed="false"></button>'+
  '<button type="button" class="rx-pt rx-lis" data-a="listen" aria-label="'+esc(T('Listen','استمع'))+'" title="'+esc(T('Listen','استمع'))+'">'+IC2.head+'</button>';hd.appendChild(tl);
 var ft=D.createElement('div');ft.className='rx-pft';ft.innerHTML='<button type="button" class="rx-pbtn" data-x="turn" data-v="-1" aria-label="'+esc(T('Previous page','الصفحة السابقة'))+'">'+IC2.prev+'</button><div class="rx-pmid"><span class="rx-pno" role="status" aria-live="polite"></span><input type="range" class="rx-scrub" min="0" max="1000" step="1" value="0" aria-label="'+esc(T('Go to a place in the book','انتقل إلى موضع في الكتاب'))+'"><span class="rx-scrubtip" aria-hidden="true" hidden></span></div><button type="button" class="rx-pbtn nx" data-x="turn" data-v="1" aria-label="'+esc(T('Next page','الصفحة التالية'))+'">'+IC2.next+'</button>';
 var sc=ft.querySelector('.rx-scrub'),tip=ft.querySelector('.rx-scrubtip'),chAt=function(v){var cc=chChars(),tot=cc.reduce(function(a,b){return a+b},0),x=v/1000*tot,acc=0;for(var i=0;i<cc.length;i++){if(acc+cc[i]>=x)return {ci:i,f:(x-acc)/cc[i]};acc+=cc[i]}return {ci:cc.length-1,f:1}};
 sc.addEventListener('input',function(){var a=chAt(+sc.value),c=ST.book.ch[a.ci],pn=pageNums2(),tp=pn?Math.max(1,Math.round(+sc.value/1000*pn.t)):0;tip.hidden=false;tip.textContent=(tp?T('Page ','صفحة ')+N(tp)+' · ':'')+c.t;tip.style.setProperty('--p',(+sc.value/10)+'%')});
 sc.addEventListener('change',function(){tip.hidden=true;var a=chAt(+sc.value),c=ST.book.ch[a.ci],pi=Math.min(c.p.length-1,Math.floor(a.f*c.p.length));I.goChapter(a.ci,Math.max(0,pi))});
 sc.addEventListener('blur',function(){tip.hidden=true});st.appendChild(ft);
 r.addEventListener('click',function(e){var b=e.target.closest('[data-x],[data-a="sideopen"],[data-a="sideclose"]');if(!b||!r.contains(b))return;e.stopPropagation();var x=b.dataset.x,a=b.dataset.a;
  if(a==='sideopen')return sideOpen(true);if(a==='sideclose')return sideOpen(false);
  if(x==='fs')return fontSize(+b.dataset.v);if(x==='spread'){S.spread=!S.spread;I.saveS();I.layout(true);return shellSync()}
  if(x==='turn')return turn(+b.dataset.v);if(x==='pg'){var n=+b.dataset.v;if(n!==ST.page)I.setPage(n,false);return}
  if(x==='grp'){var g=b.closest('.rx-grp'),o=g.classList.toggle('open');b.setAttribute('aria-expanded',o);return}
  if(x==='ch'){sideOpen(false);I.goChapter(+b.dataset.v,0);return}},true);
 addEventListener('keydown',function(e){if(e.key==='Escape'&&R()&&R().classList.contains('side-open')){e.stopPropagation();sideOpen(false)}},true)}
function fontSize(d){S.size=clamp((S.size||16)+d,12,28);I.saveS();R().style.setProperty('--rx-fs',S.size+'px');var keep=ST.pi;requestAnimationFrame(function(){I.layout(true)});I.toast(T('Text size ','حجم النص ')+N(Math.round(S.size*0.75))+T(' pt',' نقطة'))}
function sideOpen(v){var r=R();r.classList.toggle('side-open',v);var sc=q('.rx-side-sc');if(sc)sc.hidden=!v;if(v){var c=q('.rx-side .rx-it.cur')||q('.rx-side button');if(c)c.focus({preventScroll:false})}}
/* chapters, grouped the way the book is built: acts, parts or books */
function groups(){var ch=ST.book.ch,key=function(t){var m;t=String(t||'');if((m=t.match(/^(Act\s+[IVXLC]+)\b/i)))return m[1];if((m=t.match(/^(الفصل\s+\S+)\s*[،,]/)))return m[1];if(t.indexOf(' — ')>0)return t.split(' — ')[0];return null},
 ks=ch.map(function(c){return key(c.t)}),uniq={};ks.forEach(function(k){if(k)uniq[k]=1});var nk=Object.keys(uniq).length,out=[];
 if(ks.filter(Boolean).length>=ch.length*.6&&nk>1&&nk<=ch.length*.6){ch.forEach(function(c,i){var k=ks[i]||'',g=out[out.length-1];if(!g||g.k!==k)out.push(g={k:k,t:k||c.t,items:[]});var lab=k?String(c.t).slice(k.length).replace(/^[\s,،—·:\-]+/,''):c.t;g.items.push({i:i,t:(lab||c.t)+(c.s&&ST.book.kind==='play'?' — '+c.s:'')})})}
 else if(ch.length>14){for(var i=0;i<ch.length;i+=10){var it=[];for(var j=i;j<Math.min(ch.length,i+10);j++)it.push({i:j,t:ch[j].t});out.push({k:'g'+i,t:T('Chapters ','الفصول ')+N(i+1)+'–'+N(Math.min(ch.length,i+10)),items:it})}}
 else out.push({k:'',t:'',items:ch.map(function(c,i){return {i:i,t:c.t}})});return out}
function sideRender(){var s=q('.rx-side');if(!s||!ST.book)return;var k=ST.k,gs=groups(),pct=Math.round(posPct()*100);
 var h='<div class="rx-sbk"><span class="rx-scv" style="background-image:url('+esc('img/b-'+k+'.jpg')+')" aria-hidden="true"></span><div><b dir="auto">'+esc(I.bookTitle(k))+'</b><span dir="auto">'+esc(I.bookAuthor(k))+'</span></div><button type="button" class="rx-sx" data-a="sideclose" aria-label="'+esc(T('Close','إغلاق'))+'">×</button></div>'+
  '<div class="rx-spg"><div class="rx-spl"><span>'+T('Reading progress','تقدّم القراءة')+'</span><b class="rx-spp">'+N(pct)+'%</b></div><div class="rx-sbar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+pct+'" aria-label="'+esc(T('Reading progress','تقدّم القراءة'))+'"><i style="width:'+pct+'%"></i></div></div>'+
  '<h3 class="rx-sh">'+T('Chapters','الفصول')+'</h3><nav class="rx-scard" aria-label="'+esc(T('Chapters','الفصول'))+'">';
 gs.forEach(function(g,gi){var lo=g.items[0].i,hi=g.items[g.items.length-1].i,state=ST.ci>hi?'done':(ST.ci>=lo?'cur':'todo'),open=state==='cur';
  var list='<ol class="rx-its">'+g.items.map(function(it,n){var c=it.i===ST.ci;return '<li><button type="button" class="rx-it'+(c?' cur':'')+(it.i<ST.ci?' rd':'')+'" data-x="ch" data-v="'+it.i+'"'+(c?' aria-current="true"':'')+'><span class="rx-in">'+N(n+1)+'.</span><span dir="auto">'+esc(it.t)+'</span></button></li>'}).join('')+'</ol>';
  if(!g.t){h+=list;return}
  h+='<div class="rx-grp '+state+(open?' open':'')+'"><button type="button" class="rx-gh" data-x="grp" aria-expanded="'+open+'"><i class="rx-gst">'+IC2[state]+'</i><span dir="auto">'+esc(g.t)+'</span><i class="rx-gcv">'+IC2.chev+'</i></button>'+list+'</div>'});
 s.innerHTML=h+'</nav>';var c=s.querySelector('.rx-it.cur');if(c&&c.scrollIntoView&&!R().classList.contains('rx-closed')){var sc=s.querySelector('.rx-scard');if(sc)sc.scrollTop=Math.max(0,c.offsetTop-sc.clientHeight/2)}}
function sideProgress(){var pct=Math.round(posPct()*100),b=q('.rx-spp'),i=q('.rx-sbar i'),bar=q('.rx-sbar');if(b)b.textContent=N(pct)+'%';if(i)i.style.width=pct+'%';if(bar)bar.setAttribute('aria-valuenow',pct)}
/* the header, the footer and the bookmark sit on the glass panel */
function shellSync(){if(!ST.book)return;shell2Build();shell3Build();setTimeout(function(){bmPlace();popPlace(q('.rx-ntpop'),q('.rx-ntsb'))},0);bmCount();ntCount();if(q('.rx-ntpop')&&!q('.rx-ntpop').hidden)ntRender();if(q('.rx-bmpop')&&!q('.rx-bmpop').hidden)bmRender();var b=ST.book,c=b.ch[ST.ci],hd=q('.rx-phd');if(!hd)return;
 hd.querySelector('small').textContent=(b.kind==='play'?T('Scene','المشهد'):T('Chapter','الفصل'))+' '+N(ST.ci+1);hd.querySelector('b').textContent=c.t;
 var fmb=q('.rx-fmb');if(fmb)fmb.hidden=MOB()||innerWidth<1100;var sp=q('.rx-sp2');if(sp){var t2=!!S.spread;sp.innerHTML=t2?IC2.two:IC2.one;sp.setAttribute('aria-pressed',t2);var lab=t2?T('Showing two pages · switch to one','صفحتان · التبديل إلى صفحة واحدة'):T('Showing one page · switch to two','صفحة واحدة · التبديل إلى صفحتين');sp.setAttribute('aria-label',lab);sp.title=lab;sp.hidden=MOB()||innerWidth<1100}
 var li=q('.rx-lis');if(li)li.classList.toggle('on',!!(I.LS&&I.LS.on));
 var pn=pageNums2(),no=q('.rx-pno');if(no&&pn){var lbl=pn.b>pn.a?T('Pages ','الصفحتان ')+N(pn.a)+'–'+N(pn.b):T('Page ','الصفحة ')+N(pn.a);no.innerHTML=esc(lbl)+' <span>'+T('of','من')+' '+N(pn.t)+'</span>';
  var pl=q('.rx-pills'),h='';if(pl){var first=Math.max(0,ST.page-(MOB()?0:1)),last=Math.min(ST.pages-1,first+(MOB()?0:2));first=Math.max(0,last-(MOB()?0:2));for(var p=first;p<=last;p++){var nn=pn.base+p*pn.per+1,cur=p===ST.page;h+='<button type="button" class="rx-pill'+(cur?' on':'')+'" data-x="pg" data-v="'+p+'"'+(cur?' aria-current="page"':'')+' aria-label="'+esc(T('Page ','الصفحة ')+N(nn))+'">'+N(nn)+(pn.per>1?'<span>–'+N(nn+1)+'</span>':'')+'</button>'}pl.innerHTML=h}}
 var scr=q('.rx-scrub');if(scr&&D.activeElement!==scr){scr.value=Math.round(posPct()*1000);scr.style.setProperty('--v',(posPct()*100).toFixed(1)+'%')}var atStart=ST.ci===0&&ST.page===0,atEnd=ST.ci>=b.ch.length-1&&ST.page>=ST.pages-1,bp=q('.rx-pbtn[data-v="-1"]'),bn=q('.rx-pbtn[data-v="1"]');if(bp)bp.disabled=atStart;if(bn)bn.disabled=atEnd;sideProgress()}
function pageNums2(){var b=ST.book;if(!b)return null;var cc=chChars(),cur=cc[ST.ci]||1,before=0,tot=0;for(var i=0;i<cc.length;i++){tot+=cc[i];if(i<ST.ci)before+=cc[i]}var per2=two()?2:1,pp=Math.max(200,cur/Math.max(1,ST.pages*per2)),base=Math.round(before/pp),a=base+ST.page*per2+1;return {a:a,b:a+per2-1,t:Math.max(a+per2-1,Math.round(tot/pp)),base:base,per:per2}}
function turn(d){paperOK=false;d>0?I.next():I.prev()}
var paperOK=true;
function layout(){if(!ok())return;shellBuild();var sh=q('.rx-sheet'),V=q('.rx-view');if(!sh||!V)return;var rtl=!!(ST.book&&ST.book.dir==='rtl');sh.hidden=false;sh.classList.toggle('rtl',rtl);sh.classList.toggle('two',two());R().classList.toggle('rx-two',two());
 var stE=q('.rx-stage'),x=0,y=0,e=V;while(e&&e!==stE){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}if(e!==stE){var st=stE.getBoundingClientRect(),rr=V.getBoundingClientRect();x=rr.left-st.left;y=rr.top-st.top}
 stE.style.paddingTop=(HEAD()+(G.m||8))+'px';stE.style.paddingBottom=(FOOT()+(G.m||8))+'px';var px=PX(),hh=HEAD(),ff=FOOT(),L=x-px,Tp=y-hh,Wd=V.offsetWidth+px*2,Ht=V.offsetHeight+hh+ff;sh.style.left=L+'px';sh.style.top=Tp+'px';sh.style.width=Wd+'px';sh.style.height=Ht+'px';
 var hd=q('.rx-phd'),ft=q('.rx-pft'),tl=q('.rx-ptools'),top=q('.rx-top');[hd,ft].forEach(function(el){if(!el)return;el.style.left=L+'px';el.style.width=Wd+'px'});if(hd){hd.style.top=Tp+'px';hd.style.height=hh+'px'}if(ft){ft.style.top=(Tp+Ht-ff)+'px';ft.style.height=ff+'px'}
 if(tl&&top&&tl.parentNode!==top){top.insertBefore(tl,q('.rx-vtools')||q('.rx-chbtn'))}else if(tl&&q('.rx-vtools')&&tl.nextSibling!==q('.rx-vtools')){top.insertBefore(tl,q('.rx-vtools'))}
 var rb=q('.rx-ribbon');if(rb&&rb.parentNode!==top){rb.classList.add('rx-pt','rx-bmcirc');rb.style.top='';rb.style.left='';rb.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true"><path d="M6.500 3.500h11a1 1 0 0 1 1 1V21l-6.500-4.500L5.500 21V4.500a1 1 0 0 1 1-1z" fill="var(--bmf,none)" stroke="currentColor" stroke-width="1.900" stroke-linejoin="round"/></svg>';top.appendChild(rb)}
 shellSync()}
var PK=null;function page(instant){if(!ST.open||!ok())return;var key=ST.ci*100000+ST.page;if(PK!==null&&key!==PK){var se=q('.rx-stage');if(se&&se.scrollTop>0)se.scrollTo({top:0,behavior:RM?'auto':'smooth'})}if(PK!==null&&key!==PK&&!(DR&&DR.live)&&Date.now()-DR_done>400&&!q('.rx-intro'))paper(key>PK?1:-1);PK=key;shellSync();setTimeout(layout,0)}
var lastSide=null;function chapter(instant){if(!ST.book||!ok())return;shellBuild();if(lastSide!==ST.k+':'+ST.ci){lastSide=ST.k+':'+ST.ci;sideRender()}lastCh=ST.ci;shellSync()}
/* two-page spread: the outer page turns about the spine in the middle */
function halfEl(cls,side,clone,shift){var sr=sheetRect(),st=q('.rx-stage').getBoundingClientRect(),w=sr.width/2,el=D.createElement('div');el.className=cls;el.style.left=(sr.left-st.left+q('.rx-stage').scrollLeft+(side==='R'?w:0))+'px';el.style.top=(sr.top-st.top+q('.rx-stage').scrollTop)+'px';el.style.width=w+'px';el.style.height=sr.height+'px';if(clone){var c=clone.firstChild;c.style.left=(parseFloat(c.style.left)-(shift?w:0))+'px';el.appendChild(clone)}return el}
function preSpread(fwd){var rtl=ST.book&&ST.book.dir==='rtl',side=(fwd!==rtl)?'R':'L',other=side==='R'?'L':'R';
 var U=halfEl('rx-under',other,cloneView(),other==='R');q('.rx-stage').appendChild(U);
 var Lf=halfEl('rx-leaf half '+(side==='R'?'or':'ol'),side,null),f=D.createElement('div');f.className='rx-lf front';var fc=cloneView();fc.firstChild.style.left=(parseFloat(fc.firstChild.style.left)-(side==='R'?parseFloat(Lf.style.width):0))+'px';f.appendChild(fc);var s1=D.createElement('i');s1.className='rx-lsh';f.appendChild(s1);Lf.appendChild(f);q('.rx-stage').appendChild(Lf);Lf.style.transform='rotateY(0deg)';
 return {L:Lf,U:U,fwd:fwd,spread:true,side:side,a0:0,a1:side==='R'?-180:180}}
function halfAngle(L,a){L.style.transform='rotateY('+a+'deg)';var k=Math.abs(a)/180;L.style.setProperty('--k',k.toFixed(3))}
function preTurn(old,p){if(!ok()||RM||S.mode!=='page'||!q('.rx-sheet'))return null;if(DR&&DR.live)return null;if(two())return preSpread(p>old);
 var fwd=p>old,face=cloneView();if(fwd){var L=mkLeaf(face);leafAngle(L,0);return {L:L,fwd:true,a0:0,a1:-180}}
 var under=cloneView(),U=D.createElement('div');U.className='rx-under';var sr=sheetRect(),st=q('.rx-stage').getBoundingClientRect();U.style.left=(sr.left-st.left+q('.rx-stage').scrollLeft)+'px';U.style.top=(sr.top-st.top+q('.rx-stage').scrollTop)+'px';U.style.width=sr.width+'px';U.style.height=sr.height+'px';U.appendChild(under);q('.rx-stage').appendChild(U);return {U:U,fwd:false,a0:-180,a1:0,later:true}}
function postTurn(o){if(!o.spread){if(o.later){var face=cloneView();var L=mkLeaf(face);o.L=L;leafAngle(L,-180)}return animLeaf(o,o.a0,o.a1,560)}
 var w=parseFloat(o.L.style.width),bk=D.createElement('div');bk.className='rx-lf back';var bc=cloneView();bc.firstChild.style.left=(parseFloat(bc.firstChild.style.left)-(o.side==='L'?w:0))+'px';bk.appendChild(bc);var s2=D.createElement('i');s2.className='rx-lsh';bk.appendChild(s2);o.L.appendChild(bk);
 var t0=performance.now(),ms=640;(function st(now){var k=Math.min(1,(now-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;halfAngle(o.L,o.a0+(o.a1-o.a0)*e);if(k<1)requestAnimationFrame(st);else{o.L.remove();o.U.remove()}})(t0)}

/* ---- focus mode, bookmarks list, precise progress (Dec 6, later) ---- */
S.focus=false;if(S.fm==null)S.fm=true;
function posPct(){var b=ST.book;if(!b)return 0;var cc=chChars(),tot=0,before=0;for(var i=0;i<cc.length;i++){tot+=cc[i];if(i<ST.ci)before+=cc[i]}var f=ST.pages>1?ST.page/(ST.pages-1):(ST.page>0?1:0);return clamp((before+(cc[ST.ci]||0)*f)/Math.max(1,tot),0,1)}
function pageInfo(){var pn=pageNums2();if(!pn)return null;return {a:pn.a,t:pn.t,pct:Math.round(posPct()*100)}}
function fm(v){S.fm=v==null?!S.fm:!!v;I.saveS();fmApply();I.layout(true);}
IC2.side='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="4" width="18" height="16" rx="2.500"/><path d="M9 4v16M5.500 8h1.500M5.500 11h1.500M5.500 14h1.500"/></svg>';IC2.focus=IC2.side;IC2.unfocus=IC2.side;
function fmApply(){var r=R();if(!r)return;r.classList.toggle('rx-fm',!!S.fm);var b=q('.rx-fmb');if(b){b.setAttribute('aria-pressed',!S.fm);var lab=S.fm?T('Show chapters (F)','إظهار الفصول (F)'):T('Hide chapters (F)','إخفاء الفصول (F)');b.setAttribute('aria-label',lab);b.title=lab;b.innerHTML=S.fm?IC2.unfocus:IC2.focus}}
IC2.focus0='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V5a1 1 0 0 1 1-1h4M20 9V5a1 1 0 0 0-1-1h-4M4 15v4a1 1 0 0 0 1 1h4M20 15v4a1 1 0 0 1-1 1h-4"/></svg>';
IC2.unfocus0='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4v4a1 1 0 0 1-1 1H4M15 4v4a1 1 0 0 0 1 1h4M9 20v-4a1 1 0 0 0-1-1H4M15 20v-4a1 1 0 0 1 1-1h4"/></svg>';
IC2.bms='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h10a1 1 0 0 1 1 1v17l-6-4-6 4V4a1 1 0 0 1 1-1z"/><path d="M10 8h4M10 11.500h4"/></svg>';
IC2.bm='<svg width="14" height="18" viewBox="0 0 26 40" aria-hidden="true"><path d="M3 0h20v37l-10-7-10 7z" fill="currentColor"/></svg>';
IC2.x='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.200" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>';
function set(k,v){if(k==='focus'||k==='lantern'||k==='fm'){if(MOB()||innerWidth<1100)return true;fm(v);return true}
 if(k==='psnd'){S.psnd=S.psnd===false;I.saveS();if(S.psnd!==false)paper(1);return true}return false}
/* bookmarks: where each one sits in the book, as a page number */
function bmPage(m){if(m.ch===ST.ci){var C=q('.rx-cols'),el=C&&C.querySelector('[data-i="'+m.p+'"]'),pn0=pageNums2();if(el&&pn0&&ST.pw){var cr=C.getBoundingClientRect(),rr=el.getClientRects()[0]||el.getBoundingClientRect(),xx=ST.book.dir==='rtl'?(cr.right-rr.right):(rr.left-cr.left),ix=Math.max(0,Math.min(ST.pages-1,Math.floor((xx+4)/ST.pw)));return pn0.base+ix*pn0.per+1}}var cc=chChars(),before=0;for(var i=0;i<m.ch&&i<cc.length;i++)before+=cc[i];var c=ST.book.ch[m.ch];if(c)for(var j=0;j<m.p&&j<c.p.length;j++)before+=String(I.ptext(c.p[j])).length+40;var pn=pageNums2(),per=pn?Math.max(200,(cc[ST.ci]||1)/Math.max(1,ST.pages*pn.per)):1500;return Math.round(before/per)+1}
function bmList(){return I.bmAll().filter(function(x){return x.k===ST.k&&x.ed===ST.ed&&(!x.lang||!ST.book||x.lang===ST.book.lang)}).sort(function(a,b){return a.ch-b.ch||a.p-b.p})}
function bmOpen(v){var P=q('.rx-bmpop:not(.rx-ntpop)');if(!P)return;var show=v==null?P.hidden:v;if(!show){P.hidden=true;var bt=q('.rx-bmsb:not(.rx-ntsb)');if(bt)bt.setAttribute('aria-expanded','false');return}ntOpen(false);bmRender();P.hidden=false;var bt2=q('.rx-bmsb:not(.rx-ntsb)');if(bt2)bt2.setAttribute('aria-expanded','true');bmPlace();var f=P.querySelector('.rx-bmi.cur')||P.querySelector('.rx-bmadd:not([disabled]),.rx-bmi')||P.querySelector('.rx-dkx');if(f)f.focus({preventScroll:true})}
function bmPlace(){popPlace(q('.rx-bmpop:not(.rx-ntpop)'),q('.rx-bmsb:not(.rx-ntsb)'))}
function bmRender(){var P=q('.rx-bmpop:not(.rx-ntpop)');if(!P||!ST.book)return;var L=bmList(),here=L.some(function(x){return x.ch===ST.ci&&x.p===ST.pi});
 var h='<div class="rx-bmh"><h2 id="rxBmT">'+T('Bookmarks','العلامات')+'</h2><span aria-label="'+esc(N(L.length)+' '+T('bookmarks','علامات'))+'">'+N(L.length)+'</span>'+popX()+'</div><button type="button" class="rx-bmadd" data-x="bmadd"'+(here?' disabled':'')+'>'+IC2.bm+'<span>'+(here?T('This page is bookmarked','هذه الصفحة معلَّمة'):T('Bookmark this page','علّم هذه الصفحة'))+'</span></button>';
 if(!L.length)h+='<p class="rx-bme">'+T('No bookmarks yet. Bookmark as many pages as you like and come back to them here.','لا علامات بعد. علّم ما تشاء من الصفحات وارجع إليها من هنا.')+'</p>';
 else h+='<ul class="rx-bml">'+L.map(function(m){var cur=m.ch===ST.ci&&m.p===ST.pi;return '<li><button type="button" class="rx-bmi'+(cur?' cur':'')+'" data-x="bmgo" data-ch="'+m.ch+'" data-p="'+m.p+'"><span class="rx-bmp">'+IC2.bm+'<b>'+T('Page ','صفحة ')+N(bmPage(m))+'</b></span><span class="rx-bmc" dir="auto">'+esc(m.cht||ST.book.ch[m.ch].t)+'</span><span class="rx-bmt" dir="auto">'+esc(m.tx||'')+'</span></button><button type="button" class="rx-bmd" data-x="bmdel" data-id="'+esc(m.id)+'" aria-label="'+esc(T('Remove bookmark, page ','إزالة العلامة، صفحة ')+N(bmPage(m)))+'">'+IC2.x+'</button></li>'}).join('')+'</ul>';
 P.innerHTML=h}
function shell2Build(){if(q('.rx-bmpop'))return;var tl=q('.rx-ptools');if(!tl)return;
 var bs=D.createElement('button');bs.type='button';bs.className='rx-pt rx-bmsb';bs.dataset.x='bms';bs.setAttribute('aria-haspopup','dialog');bs.setAttribute('aria-expanded','false');bs.setAttribute('aria-label',T('Bookmarks','العلامات'));bs.title=T('Bookmarks','العلامات');bs.innerHTML=IC2.bms+'<i class="rx-bmn" hidden></i>';tl.appendChild(bs);
 var vt=D.createElement('div');vt.className='rx-vtools';vt.setAttribute('role','group');vt.setAttribute('aria-label',T('View','العرض'));var top=q('.rx-top');top.insertBefore(vt,q('.rx-chbtn'));var sp=q('.rx-sp2');if(sp)vt.appendChild(sp);var fb=D.createElement('button');fb.type='button';fb.className='rx-pt rx-fmb';fb.dataset.x='fm';vt.appendChild(fb);fmApply();
 var P=D.createElement('div');P.className='rx-bmpop';P.hidden=true;P.setAttribute('role','dialog');P.setAttribute('aria-modal','false');P.setAttribute('aria-labelledby','rxBmT');P.addEventListener('keydown',popKeys);R().appendChild(P);bs.setAttribute('aria-controls','rxBmPop');P.id='rxBmPop';
 R().addEventListener('click',function(e){var b=e.target.closest('[data-x]');var x=b&&b.dataset.x;
  if(x==='popx'){e.stopPropagation();var wasN=q('.rx-ntpop')&&!q('.rx-ntpop').hidden;bmOpen(false);ntOpen(false);var tb=q(wasN?'.rx-ntsb':'.rx-bmsb:not(.rx-ntsb)');if(tb)tb.focus();return}
  if(x==='bms'){e.stopPropagation();return bmOpen()}if(x==='fm'){e.stopPropagation();return fm()}
  if(x==='bmadd'){e.stopPropagation();I.ST&&0;R().querySelector('.rx-ribbon').click();setTimeout(function(){bmRender();bmCount()},50);return}
  if(x==='bmgo'){e.stopPropagation();bmOpen(false);I.goChapter(+b.dataset.ch,+b.dataset.p);return}
  if(x==='bmdel'){e.stopPropagation();var id=b.dataset.id,all=I.bmAll().filter(function(m){return m.id!==id});I.bmSave(all);bmRender();bmCount();var f1=q('.rx-bmpop:not(.rx-ntpop) .rx-bmi')||q('.rx-bmpop:not(.rx-ntpop) .rx-dkx');if(f1)f1.focus();I.toast(T('Bookmark removed','أُزيلت العلامة'));return}
  if(e.target.closest('.rx-ribbon'))setTimeout(function(){bmCount();var P4=q('.rx-bmpop');if(P4&&!P4.hidden)bmRender()},40);var P2=q('.rx-bmpop');if(P2&&!P2.hidden&&!e.target.closest('.rx-bmpop'))bmOpen(false)},true);
 addEventListener('keydown',function(e){var P3=q('.rx-bmpop');if(e.key==='Escape'){if(P3&&!P3.hidden){e.stopPropagation();e.preventDefault();bmOpen(false);var bt=q('.rx-bmsb:not(.rx-ntsb)');if(bt)bt.focus();return}}},true);
 addEventListener('resize',bmPlace)}
function popX(){return '<button type="button" class="rx-dkx" data-x="popx" aria-label="'+esc(T('Close','إغلاق'))+'">'+IC2.x+'</button>'}
function bmCount(){var n=bmList().length,i=q('.rx-bmn');if(i){i.hidden=!n;i.textContent=n>9?'9+':N(n)}}
/* ---- notes & highlights list inside the book ---- */
IC2.notes='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 4h14a1 1 0 0 1 1 1v10l-5 5H5a1 1 0 0 1-1-1V5a1 1 0 0 1 1-1z"/><path d="M15 20v-4a1 1 0 0 1 1-1h4M8 9h8M8 12.500h5"/></svg>';
IC2.pen='<svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 20h4L19 9l-4-4L4 16z"/></svg>';
var NT={f:'all'};
function ntList(){return I.hlAll().filter(function(h){return h.k===ST.k&&h.ed===ST.ed&&(!h.lang||!ST.book||h.lang===ST.book.lang)&&h.kind!=='th'}).sort(function(a,b){return a.ch-b.ch||a.p-b.p||(a.s||0)-(b.s||0)})}
function ntOpen(v){var P=q('.rx-ntpop');if(!P)return;var show=v==null?P.hidden:v;var bt=q('.rx-ntsb');if(!show){P.hidden=true;if(bt)bt.setAttribute('aria-expanded','false');return}bmOpen(false);ntRender();P.hidden=false;if(bt)bt.setAttribute('aria-expanded','true');popPlace(P,bt);var f=P.querySelector('.rx-ntf button.on')||P.querySelector('.rx-dkx');if(f)f.focus({preventScroll:true})}
function popPlace(P,b){if(!P||P.hidden||!b)return;var r=b.getBoundingClientRect(),m=12,w=Math.min(380,innerWidth-m*2),ar=D.documentElement.dir==='rtl',below=innerHeight-r.bottom-m-10,above=r.top-m-10,up=below<300&&above>below;P.style.width=w+'px';P.style.left=clamp(ar?r.right-w:r.left,m,innerWidth-w-m)+'px';P.style.maxHeight=Math.max(200,Math.min(560,up?above:below))+'px';P.classList.toggle('up',up);if(up){P.style.top='auto';P.style.bottom=(innerHeight-r.top+10)+'px'}else{P.style.bottom='auto';P.style.top=(r.bottom+10)+'px'}
 var ax=clamp(r.left+r.width/2-parseFloat(P.style.left),18,w-18);P.style.setProperty('--ax',ax+'px')}
/* keep keyboard focus inside an open pop-up; arrow keys move through the list */
function popKeys(e){var P=e.currentTarget;if(e.key==='Tab'){var f=[].filter.call(P.querySelectorAll('button:not([disabled])'),function(x){return x.offsetParent!==null});if(!f.length)return;var a=f[0],z=f[f.length-1];if(e.shiftKey&&D.activeElement===a){e.preventDefault();z.focus()}else if(!e.shiftKey&&D.activeElement===z){e.preventDefault();a.focus()}}
 else if(e.key==='ArrowDown'||e.key==='ArrowUp'){var it=[].slice.call(P.querySelectorAll('.rx-bmi'));if(!it.length)return;e.preventDefault();e.stopPropagation();var k=it.indexOf(D.activeElement);k=k<0?0:clamp(k+(e.key==='ArrowDown'?1:-1),0,it.length-1);it[k].focus()}
 else if(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key===' '||e.key==='PageDown'||e.key==='PageUp'){e.stopPropagation()}}
function ntRender(){var P=q('.rx-ntpop');if(!P||!ST.book)return;var all=ntList(),withN=all.filter(function(h){return h.n}),L=NT.f==='notes'?withN:all;
 var h='<div class="rx-bmh"><h2 id="rxNtT">'+T('Notes & highlights','الملاحظات والتظليلات')+'</h2><span aria-label="'+esc(N(all.length)+' '+T('items','عناصر'))+'">'+N(all.length)+'</span>'+popX()+'</div><div class="rx-ntf" role="group" aria-label="'+esc(T('Show','عرض'))+'"><button type="button" data-x="ntf" data-v="all" class="'+(NT.f==='all'?'on':'')+'" aria-pressed="'+(NT.f==='all')+'">'+T('All','الكل')+' · '+N(all.length)+'</button><button type="button" data-x="ntf" data-v="notes" class="'+(NT.f==='notes'?'on':'')+'" aria-pressed="'+(NT.f==='notes')+'">'+T('With notes','بملاحظات')+' · '+N(withN.length)+'</button></div>';
 if(!L.length)h+='<p class="rx-bme">'+(all.length?T('None of your highlights has a note yet. Tap a highlight in the text to add one.','لا توجد ملاحظات على تظليلاتك بعد. اضغط على تظليل في النص لإضافة ملاحظة.'):T('Select any words in the text to highlight them or add a note. They will all be listed here.','حدّد أي كلمات في النص لتظليلها أو إضافة ملاحظة، وستظهر كلها هنا.'))+'</p>';
 else h+='<ul class="rx-bml">'+L.map(function(m){return '<li><button type="button" class="rx-bmi rx-nti c'+(m.c||1)+'" data-x="ntgo" data-id="'+esc(m.id)+'"><span class="rx-bmp"><b>'+T('Page ','صفحة ')+N(bmPage(m))+'</b><span class="rx-bmc" dir="auto">'+esc(m.cht||(ST.book.ch[m.ch]||{}).t||'')+'</span></span><span class="rx-ntq" dir="auto">“'+esc(String(m.tx||'').replace(/^[\s"“”«»']+|[\s"“”«»']+$/g,''))+'”</span>'+(m.n?'<span class="rx-ntn" dir="auto">'+IC2.pen+'<span>'+esc(m.n)+'</span></span>':'')+'</button><button type="button" class="rx-bmd" data-x="ntdel" data-id="'+esc(m.id)+'" aria-label="'+esc(T('Remove highlight, page ','إزالة التظليل، صفحة ')+N(bmPage(m)))+'">'+IC2.x+'</button></li>'}).join('')+'</ul>';
 P.innerHTML=h}
function ntCount(){var n=ntList().filter(function(h){return h.n}).length,i=q('.rx-ntn0');if(i){i.hidden=!n;i.textContent=n>9?'9+':N(n)}}
function shell3Build(){if(q('.rx-ntpop'))return;var tl=q('.rx-ptools'),bms=q('.rx-bmsb');if(!tl||!bms)return;
 var b=D.createElement('button');b.type='button';b.className='rx-pt rx-bmsb rx-ntsb';b.dataset.x='nts';b.setAttribute('aria-haspopup','dialog');b.setAttribute('aria-expanded','false');b.setAttribute('aria-label',T('Notes & highlights','الملاحظات والتظليلات'));b.title=T('Notes & highlights','الملاحظات والتظليلات');b.innerHTML=IC2.notes+'<i class="rx-bmn rx-ntn0" hidden></i>';tl.insertBefore(b,bms.nextSibling);
 var P=D.createElement('div');P.className='rx-bmpop rx-ntpop';P.id='rxNtPop';P.hidden=true;P.setAttribute('role','dialog');P.setAttribute('aria-modal','false');P.setAttribute('aria-labelledby','rxNtT');P.addEventListener('keydown',popKeys);R().appendChild(P);b.setAttribute('aria-controls','rxNtPop');
 R().addEventListener('click',function(e){var t=e.target.closest('[data-x]'),x=t&&t.dataset.x;
  if(x==='nts'){e.stopPropagation();return ntOpen()}if(x==='bms'){ntOpen(false);return}
  if(x==='ntf'){e.stopPropagation();NT.f=t.dataset.v;ntRender();var f=q('.rx-ntf button.on');if(f)f.focus();return}
  if(x==='ntgo'){e.stopPropagation();var m=ntList().filter(function(h){return h.id===t.dataset.id})[0];ntOpen(false);if(m)I.goChapter(m.ch,m.p);return}
  if(x==='ntdel'){e.stopPropagation();var id=t.dataset.id;I.hlSave(I.hlAll().filter(function(h){return h.id!==id}));ntRender();ntCount();var f2=q('.rx-ntpop .rx-bmi')||q('.rx-ntpop .rx-dkx');if(f2)f2.focus();I.toast(T('Removed','أُزيلت'));return}
  if(e.target.closest('[data-a=hsave],[data-a=hdel],[data-a=hlc],[data-a=snote]'))setTimeout(ntCount,120);var P2=q('.rx-ntpop');if(P2&&!P2.hidden&&!e.target.closest('.rx-ntpop'))ntOpen(false)},true);
 addEventListener('keydown',function(e){var P3=q('.rx-ntpop');if(e.key==='Escape'&&P3&&!P3.hidden){e.stopPropagation();e.preventDefault();ntOpen(false);var bt=q('.rx-ntsb');if(bt)bt.focus()}},true);
 addEventListener('resize',function(){popPlace(q('.rx-ntpop'),q('.rx-ntsb'))})}
IC2.dots='<svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true"><circle cx="5.500" cy="12" r="1.800" fill="currentColor"/><circle cx="12" cy="12" r="1.800" fill="currentColor"/><circle cx="18.500" cy="12" r="1.800" fill="currentColor"/></svg>';
function menuBuild(){if(q('.rx-more2'))return;var tl=q('.rx-ptools'),bs=q('.rx-bmsb:not(.rx-ntsb)');if(!tl||!bs||!q('.rx-ntsb'))return;
 var b=D.createElement('button');b.type='button';b.className='rx-pt rx-more2';b.dataset.x='more2';b.setAttribute('aria-haspopup','menu');b.setAttribute('aria-expanded','false');b.setAttribute('aria-controls','rxMore');b.setAttribute('aria-label',T('Bookmarks and notes','العلامات والملاحظات'));b.title=T('Bookmarks and notes','العلامات والملاحظات');b.innerHTML=IC2.dots;tl.appendChild(b);
 var M=D.createElement('div');M.className='rx-mmenu';M.id='rxMore';M.hidden=true;M.setAttribute('role','menu');M.setAttribute('aria-label',T('Bookmarks and notes','العلامات والملاحظات'));R().appendChild(M);
 M.addEventListener('keydown',function(e){var it=[].slice.call(M.querySelectorAll('[role=menuitem]')),k=it.indexOf(D.activeElement);if(e.key==='ArrowDown'||e.key==='ArrowUp'){e.preventDefault();e.stopPropagation();k=(k+(e.key==='ArrowDown'?1:-1)+it.length)%it.length;it[k].focus()}else if(e.key==='Home'){e.preventDefault();it[0].focus()}else if(e.key==='End'){e.preventDefault();it[it.length-1].focus()}else if(e.key==='Escape'||e.key==='Tab'){e.preventDefault();e.stopPropagation();menuOpen(false);b.focus()}else if(e.key==='ArrowLeft'||e.key==='ArrowRight'||e.key===' '){e.stopPropagation()}});
 R().addEventListener('click',function(e){var t=e.target.closest('[data-x]'),x=t&&t.dataset.x;
  if(x==='more2'){e.stopPropagation();var P1=q('.rx-bmpop:not(.rx-ntpop)'),P2=q('.rx-ntpop');if((P1&&!P1.hidden)||(P2&&!P2.hidden)){bmOpen(false);ntOpen(false);b.setAttribute('aria-expanded','false');return}return menuOpen(M.hidden)}
  if(x==='mbm'){e.stopPropagation();menuOpen(false);b.setAttribute('aria-expanded','true');return bmOpen(true)}
  if(x==='mnt'){e.stopPropagation();menuOpen(false);b.setAttribute('aria-expanded','true');return ntOpen(true)}
  if(!M.hidden&&!e.target.closest('.rx-mmenu'))menuOpen(false)},true)}
function menuOpen(v){var M=q('.rx-mmenu'),b=q('.rx-more2');if(!M||!b)return;if(!v){M.hidden=true;b.setAttribute('aria-expanded','false');return}bmOpen(false);ntOpen(false);
 var nb=bmList().length,nn=ntList().length;M.innerHTML='<button type="button" role="menuitem" data-x="mbm">'+IC2.bms+'<span>'+T('Bookmarks','العلامات')+'</span><em>'+N(nb)+'</em></button><button type="button" role="menuitem" data-x="mnt">'+IC2.notes+'<span>'+T('Notes & highlights','الملاحظات والتظليلات')+'</span><em>'+N(nn)+'</em></button>';
 M.hidden=false;b.setAttribute('aria-expanded','true');var r=b.getBoundingClientRect(),w=240,ar=D.documentElement.dir==='rtl';M.style.width=w+'px';M.style.left=clamp(ar?r.left:r.right-w,12,innerWidth-w-12)+'px';M.style.top=(r.bottom+8)+'px';M.querySelector('[role=menuitem]').focus()}
W.__rxLive={pageInfo:pageInfo,geo:geo,fol:fol,bookOpen:bookOpen,pad:pad,layout:layout,preTurn:preTurn,postTurn:postTurn,page:page,chapter:chapter,rendered:rendered,settings:settings,settingsHTML:settingsHTML,set:set,dragging:dragging,voice:voice,skipSpeaker:skipSpeaker,skyHTML:skyHTML,skyStart:skyStart,open:open,close:close};
})();
