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
if(!S.imm)S.imm=RM?'calm':'living';if(S.lantern==null)S.lantern=false;
function on(){return S.imm!=='calm'}
function cine(){return S.imm==='cinematic'}
function R(){return I.R()}
function q(s){return R().querySelector(s)}
function clamp(x,a,b){return Math.max(a,Math.min(b,x))}
function lerp(a,b,t){return a+(b-a)*t}
function hash(s){var h=2166136261;s=String(s);for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}

/* ======================================================================
   1. THE WORLD — three.js scene behind the page
   ====================================================================== */
var THREE=null,WD={ok:false,loading:false,raf:0,run:false};
var PRE={
 storm: {terr:[.9,.9,0],c1:'#1e2a24',c2:'#4a5a50',sky:['#1a2130','#3a4652','#55606a'],fog:'#2e3742',fd:.035,part:'rain',pi:.75,light:1,sil:'castle',win:0,water:0,sunC:'#c9d4e0',tod:.62},
 night: {terr:[.06,.6,1],c1:'#141c2e',c2:'#2a3a58',sky:['#1b2240','#6b6f9a','#c9b6c8'],fog:'#5d6488',fd:.018,part:'dust',pi:.35,light:0,sil:'city',win:1,water:1,sunC:'#f3e9ff',tod:.55},
 sea:   {terr:[.55,.35,1],c1:'#0c2b3c',c2:'#3d7c90',sky:['#123047','#5b8fa8','#e8c9a0'],fog:'#6f97a8',fd:.016,part:'mist',pi:.4,light:0,sil:'ships',win:0,water:1,sunC:'#fff1d0',tod:.42},
 fire:  {terr:[.35,.7,0],c1:'#1a120c',c2:'#4a2f1c',sky:['#0d0b12','#2a1a1a','#7a3b1c'],fog:'#24160f',fd:.03,part:'embers',pi:.85,light:0,sil:'tents',win:1,water:0,sunC:'#ffb46b',tod:.8},
 rain:  {terr:[.25,.8,0],c1:'#1b2026',c2:'#3c4650',sky:['#1e252d','#4a5560','#6c7680'],fog:'#3b444e',fd:.03,part:'rain',pi:.6,light:0,sil:'city',win:1,water:0,sunC:'#d8dfe6',tod:.6},
 winter:{terr:[1.1,.55,0],c1:'#9fb2c4',c2:'#eef4fa',sky:['#5d728a','#a9bccd','#e4ecf2'],fog:'#b9c8d6',fd:.03,part:'snow',pi:.7,light:0,sil:'pines',win:0,water:0,sunC:'#fff8ea',tod:.3},
 battle:{terr:[.8,.8,0],c1:'#2a2018',c2:'#5a4030',sky:['#1f1612','#5a2a1a','#c0562a'],fog:'#4a2e22',fd:.035,part:'embers',pi:.6,light:0,sil:'pines',win:0,water:0,sunC:'#ff8a4a',tod:.5},
 salon: {terr:[.2,.6,0],c1:'#1a1612',c2:'#3a2e22',sky:['#120f14','#2e2430','#6a4a3a'],fog:'#2a2026',fd:.025,part:'dust',pi:.55,light:0,sil:'city',win:1,water:0,sunC:'#ffd79a',tod:.78},
 desert:{terr:[.7,.45,2],c1:'#8a5a2c',c2:'#e3b27a',sky:['#3a5a86','#d9a76a','#f6d49a'],fog:'#d8a874',fd:.014,part:'dust',pi:.45,light:0,sil:'palms',win:0,water:0,sunC:'#fff0c8',tod:.4},
 quiet: {terr:[.5,.5,0],c1:'#1c2230',c2:'#3a4258',sky:['#161b2a','#3c4462','#8a7a90'],fog:'#3a4058',fd:.022,part:'dust',pi:.35,light:0,sil:'pines',win:0,water:0,sunC:'#f6e6d0',tod:.55}
};
var TOD=[ // story time keys: [t, zenith, horizon, ground-glow, light]
 [0,'#2b3a66','#f0a77a','#ffd2a0',.55],[.18,'#3f78c0','#bfe0f5','#ffffff',1],[.42,'#3a5f9a','#ffcf9a','#ffe4c0',.85],
 [.55,'#2a2c55','#ff8a5c','#ffb07a',.6],[.7,'#0f1530','#3a3f6e','#6a6a9a',.28],[1,'#05070f','#121a33','#26304e',.15]];
function col(h){return new THREE.Color(h)}
function todAt(t){t=((t%1)+1)%1;for(var i=0;i<TOD.length-1;i++){var a=TOD[i],b=TOD[i+1];if(t<=b[0]){var k=(t-a[0])/(b[0]-a[0]);return {z:col(a[1]).lerp(col(b[1]),k),h:col(a[2]).lerp(col(b[2]),k),g:col(a[3]).lerp(col(b[3]),k),l:lerp(a[4],b[4],k)}}}var e=TOD[TOD.length-1];return {z:col(e[1]),h:col(e[2]),g:col(e[3]),l:e[4]}}

var GLSL_NOISE='vec3 m289(vec3 x){return x-floor(x*(1./289.))*289.;}vec2 m289(vec2 x){return x-floor(x*(1./289.))*289.;}vec3 pm(vec3 x){return m289(((x*34.)+1.)*x);}'+
'float sn(vec2 v){const vec4 C=vec4(.211324865405187,.366025403784439,-.577350269189626,.024390243902439);vec2 i=floor(v+dot(v,C.yy));vec2 x0=v-i+dot(i,C.xx);vec2 i1=(x0.x>x0.y)?vec2(1.,0.):vec2(0.,1.);vec4 x12=x0.xyxy+C.xxzz;x12.xy-=i1;i=m289(i);vec3 p=pm(pm(i.y+vec3(0.,i1.y,1.))+i.x+vec3(0.,i1.x,1.));vec3 m=max(.5-vec3(dot(x0,x0),dot(x12.xy,x12.xy),dot(x12.zw,x12.zw)),0.);m=m*m;m=m*m;vec3 x=2.*fract(p*C.www)-1.;vec3 h=abs(x)-.5;vec3 ox=floor(x+.5);vec3 a0=x-ox;m*=1.79284291400159-.85373472095314*(a0*a0+h*h);vec3 g;g.x=a0.x*x0.x+h.x*x0.y;g.yz=a0.yz*x12.xz+h.yz*x12.yw;return 130.*dot(m,g);}'+
'float fbm(vec2 p){float f=0.,a=.5;for(int i=0;i<5;i++){f+=a*sn(p);p*=2.03;a*=.5;}return f;}';

function loadThree(cb){if(W.THREE){THREE=W.THREE;return cb()}if(WD.loading){WD.q=(WD.q||[]).concat(cb);return}WD.loading=true;WD.q=[cb];var s=D.createElement('script');s.src='https://cdn.jsdelivr.net/npm/three@0.147.0/build/three.min.js';s.onload=function(){THREE=W.THREE;WD.q.forEach(function(f){f()});WD.q=[]};s.onerror=function(){WD.fail=true};D.head.appendChild(s)}

function silTexture(kind,seed){var c=D.createElement('canvas');c.width=2048;c.height=512;var x=c.getContext('2d'),r=seed||1;function rnd(){r=(r*16807)%2147483647;return r/2147483647}
 x.fillStyle='#000';var base=512;
 if(kind==='castle'){x.beginPath();x.moveTo(0,base);for(var i=0;i<=2048;i+=16)x.lineTo(i,430+Math.sin(i*.004+seed)*30+rnd()*10);x.lineTo(2048,base);x.fill();var cx=600+rnd()*800;x.fillRect(cx,250,260,200);[[cx-20,190,60,260],[cx+230,170,60,280],[cx+100,120,70,330]].forEach(function(t){x.fillRect(t[0],t[1],t[2],t[3]);for(var j=0;j<t[2];j+=16)x.fillRect(t[0]+j,t[1]-14,9,14)});x.beginPath();x.moveTo(cx+90,120);x.lineTo(cx+135,60);x.lineTo(cx+180,120);x.fill()}
 else if(kind==='city'){for(var i2=0;i2<2048;){var w=40+rnd()*90,h=90+rnd()*230;x.fillRect(i2,base-h,w,h);if(rnd()>.6){x.beginPath();x.moveTo(i2+w*.2,base-h);x.lineTo(i2+w/2,base-h-30-rnd()*60);x.lineTo(i2+w*.8,base-h);x.fill()}if(rnd()>.75){x.fillRect(i2+w*.4,base-h-50-rnd()*80,6,60)}if(rnd()>.85){x.beginPath();x.arc(i2+w/2,base-h,w*.35,Math.PI,0);x.fill()}i2+=w+rnd()*6}}
 else if(kind==='ships'){x.beginPath();x.moveTo(0,base);for(var i3=0;i3<=2048;i3+=16)x.lineTo(i3,470+Math.sin(i3*.006)*12);x.lineTo(2048,base);x.fill();for(var s=0;s<4;s++){var sx=200+rnd()*1600,sy=440+rnd()*20,sw=70+rnd()*60;x.beginPath();x.moveTo(sx,sy);x.lineTo(sx+sw,sy);x.lineTo(sx+sw*.85,sy+16);x.lineTo(sx+sw*.15,sy+16);x.fill();x.fillRect(sx+sw*.45,sy-110,4,110);x.beginPath();x.moveTo(sx+sw*.47,sy-105);x.lineTo(sx+sw*.47,sy-20);x.lineTo(sx+sw*.95,sy-25);x.fill()}}
 else if(kind==='tents'||kind==='palms'){x.beginPath();x.moveTo(0,base);for(var i4=0;i4<=2048;i4+=16)x.lineTo(i4,440+Math.sin(i4*.003+seed)*40);x.lineTo(2048,base);x.fill();for(var p=0;p<9;p++){var px=rnd()*2048,ph=140+rnd()*120,py=450;x.save();x.translate(px,py);x.fillRect(-4,-ph,8,ph);for(var f=0;f<7;f++){x.save();x.rotate(-1.4+f*.47);x.beginPath();x.ellipse(0,-ph,70,10,0,0,Math.PI*2);x.restore();x.save();x.translate(0,-ph);x.rotate(-2.6+f*.75);x.beginPath();x.ellipse(40,0,48,7,0,0,Math.PI*2);x.fill();x.restore()}x.restore()}
  if(kind==='tents'){for(var t2=0;t2<3;t2++){var tx=300+rnd()*1400;x.beginPath();x.moveTo(tx,460);x.lineTo(tx+90,380);x.lineTo(tx+190,400);x.lineTo(tx+240,460);x.fill()}}
  else{var fx=900+rnd()*400;x.fillRect(fx,330,280,130);for(var j2=0;j2<280;j2+=22)x.fillRect(fx+j2,318,12,14);x.fillRect(fx-20,290,50,170);x.fillRect(fx+250,290,50,170)}}
 else{x.beginPath();x.moveTo(0,base);for(var i5=0;i5<=2048;i5+=16)x.lineTo(i5,420+Math.sin(i5*.004+seed)*40+Math.sin(i5*.013)*14);x.lineTo(2048,base);x.fill();for(var k=0;k<60;k++){var kx=rnd()*2048,kh=60+rnd()*110,ky=430+Math.sin(kx*.004+seed)*40;x.beginPath();x.moveTo(kx,ky-kh);x.lineTo(kx-kh*.22,ky+6);x.lineTo(kx+kh*.22,ky+6);x.fill()}}
 var t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;return t}
function winTexture(kind,seed){var c=D.createElement('canvas');c.width=2048;c.height=512;var x=c.getContext('2d'),r=seed||7;function rnd(){r=(r*16807)%2147483647;return r/2147483647}
 for(var i=0;i<(kind==='city'?260:40);i++){var wx=rnd()*2048,wy=kind==='city'?220+rnd()*270:380+rnd()*70;x.fillStyle='rgba(255,'+(190+rnd()*50|0)+','+(110+rnd()*60|0)+','+(.5+rnd()*.5)+')';x.fillRect(wx,wy,5,7)}var t=new THREE.CanvasTexture(c);t.wrapS=THREE.RepeatWrapping;return t}

function worldInit(){if(WD.ok||WD.fail)return;var host=q('.rx-world');if(!host)return;
 var Rr=new THREE.WebGLRenderer({antialias:!MOB(),alpha:false,powerPreference:'high-performance'});Rr.setPixelRatio(Math.min(devicePixelRatio||1,MOB()?1:1.5));Rr.setSize(innerWidth,innerHeight);host.appendChild(Rr.domElement);WD.R=Rr;
 var sc=new THREE.Scene(),cam=new THREE.PerspectiveCamera(55,innerWidth/innerHeight,.1,600);cam.position.set(0,3.2,0);cam.lookAt(0,3,-50);WD.sc=sc;WD.cam=cam;
 WD.U={uTime:{value:0},uZen:{value:col('#1b2240')},uHor:{value:col('#6b6f9a')},uGlow:{value:col('#c9b6c8')},uSun:{value:new THREE.Vector3(0,.2,-1)},uSunC:{value:col('#ffffff')},uNight:{value:.4},uFlash:{value:0},uFog:{value:col('#555')},uFd:{value:.02},uOff:{value:0},uAmp:{value:1},uFreq:{value:.5},uKind:{value:0},uC1:{value:col('#222')},uC2:{value:col('#555')},uWater:{value:0},uLight:{value:.6},uPI:{value:.4},uPT:{value:0},uWind:{value:.3},uPx:{value:Math.min(devicePixelRatio||1,1.5)}};
 var U=WD.U;
 // sky
 var sky=new THREE.Mesh(new THREE.SphereGeometry(400,32,16),new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,uniforms:U,
  vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform vec3 uZen,uHor,uGlow,uSun,uSunC;uniform float uNight,uFlash,uTime;varying vec3 vP;'+GLSL_NOISE+
  'void main(){float h=clamp(vP.y,-.2,1.);vec3 c=mix(uHor,uZen,pow(clamp(h,0.,1.),.55));float sd=max(dot(normalize(vP),normalize(uSun)),0.);c+=uGlow*pow(sd,6.)*.45;c+=uSunC*smoothstep(.99935,.9997,sd)*1.3;c+=uGlow*pow(max(1.-abs(h)*3.,0.),3.)*.18;'+
  'vec2 sp=vP.xz/(vP.y+.35)*40.;float st=step(.985,fract(sin(dot(floor(sp),vec2(12.9898,78.233)))*43758.5453));float tw=.6+.4*sin(uTime*2.+dot(floor(sp),vec2(3.1,1.7)));c+=vec3(st*tw*uNight*smoothstep(.05,.4,h));'+
  'float cl=fbm(vP.xz/(vP.y+.25)*1.2+vec2(uTime*.01,0.));c=mix(c,mix(uHor,vec3(.9),.25)*(1.-uNight*.6),smoothstep(.1,.7,cl)*.35*smoothstep(0.,.3,h));'+
  'c+=vec3(.75,.8,1.)*uFlash*(.6+.4*cl);gl_FragColor=vec4(c,1.);}'}));sc.add(sky);
 // terrain / water
 var g=new THREE.PlaneGeometry(320,320,MOB()?110:180,MOB()?110:180);g.rotateX(-Math.PI/2);
 var ter=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,extensions:{derivatives:true},
  vertexShader:GLSL_NOISE+'uniform float uTime,uOff,uAmp,uFreq,uKind,uWater;varying vec3 vW;varying float vH;'+
  'float H(vec2 p){p.y+=uOff;float h;if(uKind>1.5){float r=1.-abs(sn(p*vec2(.05,.12)*uFreq));h=pow(r,2.)*6.+fbm(p*.03*uFreq)*3.;}else{h=fbm(p*.025*uFreq)*10.;}h*=uAmp;'+
  'float w=uWater*(sin(p.x*.18+uTime*1.3)*.25+sin(p.y*.23+uTime*1.1)*.3+sn(p*.08+uTime*.25)*.55)*uAmp;h=mix(h,w,uWater);return h;}'+
  'void main(){vec3 p=position;float d=length(p.xz);p.y=H(p.xz)-2.+smoothstep(20.,150.,d)*4.*(1.-uWater);vH=p.y;vec4 wp=modelMatrix*vec4(p,1.);vW=wp.xyz;gl_Position=projectionMatrix*viewMatrix*wp;}',
  fragmentShader:'uniform vec3 uC1,uC2,uFog,uSun,uSunC,uZen,uHor;uniform float uFd,uLight,uWater,uFlash,uNight;varying vec3 vW;varying float vH;'+
  'void main(){vec3 n=normalize(cross(dFdx(vW),dFdy(vW)));float df=clamp(dot(n,normalize(uSun))*.6+.5,0.,1.);vec3 c=mix(uC1,uC2,clamp(vH*.08+.5,0.,1.))*(.35+.75*df*uLight);'+
  'if(uWater>.5){vec3 v=normalize(cameraPosition-vW);vec3 rf=reflect(-v,n);float fr=pow(1.-max(dot(v,n),0.),3.);c=mix(c,mix(uHor,uZen,.3),fr*.85);c+=uSunC*pow(max(dot(rf,normalize(uSun)),0.),80.)*1.4*uLight;}'+
  'c+=vec3(.7,.8,1.)*uFlash*.35;float f=1.-exp(-pow(length(vW-cameraPosition)*uFd,1.6));gl_FragColor=vec4(mix(c,uFog,clamp(f,0.,1.)),1.);}'}));sc.add(ter);
 // silhouettes (3 layers) + lit windows
 WD.sil=[];[[150,52,.55],[110,30,.75],[78,16,.9]].forEach(function(L,i){var m=new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{map:{value:null},wmap:{value:null},uFog:U.uFog,uC:{value:col('#000')},uMix:{value:L[2]},uWin:{value:0},uTime:U.uTime,uOx:{value:0}},
   vertexShader:'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:'uniform sampler2D map,wmap;uniform vec3 uFog,uC;uniform float uMix,uWin,uTime,uOx;varying vec2 vU;void main(){vec2 u=vec2(vU.x+uOx,vU.y);float a=texture2D(map,u).a;if(a<.02)discard;vec3 c=mix(uC,uFog,1.-uMix*.85);float wl=texture2D(wmap,u).a*uWin*(.75+.25*sin(uTime*3.+u.x*400.));c+=vec3(1.,.78,.45)*wl*1.3;gl_FragColor=vec4(c,a*.98);}'});
  var ph=L[0]*.42;var pl=new THREE.Mesh(new THREE.PlaneGeometry(L[0]*4.2,ph),m);pl.position.set(0,ph/2-ph*.1-2.5-(2-i)*1.2,-L[0]);sc.add(pl);WD.sil.push(pl)});
 // particles
 var NP=MOB()?1100:2600,pg=new THREE.BufferGeometry(),pos=new Float32Array(NP*3),sd=new Float32Array(NP);for(var i=0;i<NP;i++){pos[i*3]=Math.random();pos[i*3+1]=Math.random();pos[i*3+2]=Math.random();sd[i]=Math.random()}
 pg.setAttribute('position',new THREE.BufferAttribute(pos,3));pg.setAttribute('aS',new THREE.BufferAttribute(sd,1));
 var pm=new THREE.ShaderMaterial({transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,uniforms:U,
  vertexShader:'uniform float uTime,uPT,uPI,uWind,uPx;attribute float aS;varying float vA;varying float vT;'+
  'void main(){vec3 r=position;vec3 p;float t=uTime;vT=uPT;vA=step(aS,uPI);float sz=2.;'+
  'if(uPT<.5){p=vec3((r.x-.5)*60.+uWind*mod(t*8.+r.z*30.,24.),mod(r.y*30.-t*(22.+r.z*10.),30.)-4.,-r.z*45.-2.);sz=1.6;}'+
  'else if(uPT<1.5){p=vec3((r.x-.5)*60.+sin(t*.6+r.z*9.)*2.+uWind*t*1.5,mod(r.y*26.-t*(1.2+r.z),26.)-4.,-r.z*45.-2.);p.x=mod(p.x+30.,60.)-30.;sz=3.2;}'+
  'else if(uPT<2.5){p=vec3((r.x-.5)*40.+sin(t*1.3+r.z*20.)*1.5,mod(r.y*22.+t*(1.5+r.z*2.),22.)-3.,-r.z*35.-3.);sz=2.6;vA*=.6+.4*sin(t*6.+r.x*40.);}'+
  'else if(uPT<3.5){p=vec3((r.x-.5)*50.+sin(t*.2+r.y*7.)*3.,r.y*14.-1.+sin(t*.4+r.z*5.)*.8,-r.z*50.-6.);sz=1.4+r.z*1.6;vA*=.35+.35*sin(t*.8+r.x*30.);}'+
  'else{p=vec3((r.x-.5)*50.+sin(t*.3+r.z*8.)*2.,r.y*12.+sin(t*.5+r.x*9.),-r.z*40.-3.);sz=2.4;vA*=.5+.5*sin(t*2.+r.y*30.);}'+
  'vec4 mv=modelViewMatrix*vec4(p,1.);gl_PointSize=min(sz*uPx*(28./max(-mv.z,7.)),48.);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'varying float vA;varying float vT;void main(){vec2 c=gl_PointCoord-.5;float d;vec3 col;'+
  'if(vT<.5){d=smoothstep(.12,0.,abs(c.x))*smoothstep(.5,.1,abs(c.y));col=vec3(.75,.82,.95);d*=.55;}'+
  'else if(vT<1.5){d=smoothstep(.5,.1,length(c));col=vec3(1.);d*=.85;}'+
  'else if(vT<2.5){d=smoothstep(.5,0.,length(c));col=vec3(1.,.55,.2);}'+
  'else if(vT<3.5){d=smoothstep(.5,0.,length(c))*.7;col=vec3(1.,.9,.7);}'+
  'else{d=smoothstep(.5,0.,length(c));col=vec3(.9,1.,.85);}if(d*vA<.01)discard;gl_FragColor=vec4(col,d*vA);}'});
 WD.pts=new THREE.Points(pg,pm);WD.pts.frustumCulled=false;cam.add(WD.pts);sc.add(cam);
 WD.cur=null;WD.tgt=null;WD.k=1;WD.off=0;WD.offT=0;WD.mx=0;WD.my=0;WD.tx=0;WD.ty=0;WD.flash=0;WD.nextBolt=0;WD.ok=true;WD.clock=new THREE.Clock();
 addEventListener('resize',function(){if(!WD.ok)return;WD.R.setSize(innerWidth,innerHeight);WD.cam.aspect=innerWidth/innerHeight;WD.cam.updateProjectionMatrix()});
 R().addEventListener('pointermove',function(e){WD.tx=(e.clientX/innerWidth-.5);WD.ty=(e.clientY/innerHeight-.5)});
 W.addEventListener('deviceorientation',function(e){if(e.gamma==null)return;WD.tx=clamp(e.gamma/45,-.5,.5);WD.ty=clamp((e.beta-45)/60,-.5,.5)});
 applyPreset(true);loop()}
var PT={rain:0,snow:1,embers:2,dust:3,mist:3,fire:4};
function presetFor(){var m=ST.mood||'quiet',P=PRE[m]||PRE.quiet;return P}
function applyPreset(snap){if(!WD.ok)return;var P=presetFor(),key=ST.mood+'|'+(ST.k||'');
 if(WD.key!==key){WD.key=key;var sd=hash(key)%1000+1;var kinds=P.water?['none',P.sil,'none']:[P.sil==='city'?'city':'pines',P.sil,P.sil==='castle'?'pines':P.sil];WD.sil.forEach(function(s,i){s.visible=kinds[i]!=='none';s.material.uniforms.map.value=silTexture(kinds[i]==='none'?'pines':kinds[i],sd+i*7);s.material.uniforms.wmap.value=winTexture(P.sil,sd+i*13)})}
 WD.tgt={c1:col(P.c1),c2:col(P.c2),fog:col(P.fog),fd:P.fd,amp:P.terr[0],freq:P.terr[1],kind:P.terr[2],water:P.water,pi:P.pi,pt:PT[P.part]||3,win:P.win,sunC:col(P.sunC),light:P.light,sun:(P.part==='rain'?0:P.sil==='pines'&&P.terr[0]>1?.5:1)};
 if(snap||!WD.cur)WD.cur={sun:WD.tgt.sun,c1:WD.tgt.c1.clone(),c2:WD.tgt.c2.clone(),fog:WD.tgt.fog.clone(),fd:WD.tgt.fd,amp:WD.tgt.amp,freq:WD.tgt.freq,water:WD.tgt.water,pi:WD.tgt.pi,win:WD.tgt.win,sunC:WD.tgt.sunC.clone()};
 var U=WD.U;U.uKind.value=WD.tgt.kind;U.uPT.value=WD.tgt.pt}
/* story time & weather from what's on the page */
var KW={dawn:/\b(dawn|daybreak|sunrise|morning)\b|فجر|صباح|شروق/gi,day:/\b(noon|midday|sunshine|sunlight|daylight)\b|ظهيرة|نهار|شمس/gi,dusk:/\b(evening|sunset|dusk|twilight)\b|مساء|غروب|غسق/gi,night:/\b(night|midnight|moon|moonlight|stars?|darkness|dark)\b|ليل|منتصف الليل|قمر|نجوم|ظلام/gi,
 rain:/\b(rain|raining|drizzle|shower|wet)\b|مطر|أمطار/gi,snow:/\b(snow|snowing|frost|ice|freezing)\b|ثلج|صقيع/gi,storm:/\b(storm|thunder|lightning|tempest|gale)\b|عاصفة|رعد|برق/gi,fog:/\b(fog|mist|haze|smoke)\b|ضباب|دخان/gi,fire:/\b(fire|flames?|blaze|burning|candles?|torch)\b|نار|لهب|شموع|شمعة/gi,sea:/\b(sea|waves?|ocean|ship|sail)\b|بحر|موج|سفينة/gi};
function cnt(t,re){return (t.match(re)||[]).length}
var WX={t:.55,rain:0,snow:0,storm:0,fog:0,fire:0};
function readWeather(){if(!ST.book)return;var t=I.visibleParas().map(function(e){return e.textContent}).join(' ');var n=ST.book.ch.length;var base=lerp(.08,.86,n>1?ST.ci/(n-1):.3);
 var P=presetFor();base=lerp(base,P.tod,.45);var c={dawn:cnt(t,KW.dawn),day:cnt(t,KW.day),dusk:cnt(t,KW.dusk),night:cnt(t,KW.night)},tot=c.dawn+c.day+c.dusk+c.night;
 if(tot>=1){var tt=(c.dawn*.04+c.day*.22+c.dusk*.52+c.night*.8)/tot;base=lerp(base,tt,clamp(tot/3,0,.85))}
 WX.t=base;WX.rain=clamp(cnt(t,KW.rain)/3,0,1);WX.snow=clamp(cnt(t,KW.snow)/3,0,1);WX.storm=clamp(cnt(t,KW.storm)/2,0,1);WX.fog=clamp(cnt(t,KW.fog)/3,0,1);WX.fire=clamp(cnt(t,KW.fire)/3,0,1);
 if(WD.ok){var U=WD.U;if(WX.snow>.3)U.uPT.value=1;else if(WX.rain>.3||WX.storm>.4)U.uPT.value=0;else if(WX.fire>.4)U.uPT.value=2;else U.uPT.value=WD.tgt.pt}
 R().dataset.tod=WX.t<.12?'dawn':WX.t<.45?'day':WX.t<.62?'dusk':'night'}
function loop(){if(!WD.ok)return;WD.raf=requestAnimationFrame(loop);if(!WD.run||D.hidden)return;var dt=Math.min(.05,WD.clock.getDelta()),U=WD.U,t=U.uTime.value+=dt;
 var k=1-Math.pow(.0015,dt),C=WD.cur,G=WD.tgt;C.c1.lerp(G.c1,k*.6);C.c2.lerp(G.c2,k*.6);C.fog.lerp(G.fog,k*.6);C.sunC.lerp(G.sunC,k*.6);C.fd=lerp(C.fd,G.fd+WX.fog*.03+WX.storm*.01,k*.6);C.amp=lerp(C.amp,G.amp,k*.5);C.freq=lerp(C.freq,G.freq,k*.5);C.water=lerp(C.water,G.water,k*.5);C.pi=lerp(C.pi,clamp(G.pi+Math.max(WX.rain,WX.snow,WX.storm)*.4,0,1)*(cine()?1:.75),k);C.win=lerp(C.win,G.win,k);C.sun=lerp(C.sun==null?1:C.sun,G.sun*(1-WX.storm)*(1-WX.rain*.7),k);
 WD.tod=WD.tod==null?WX.t:lerp(WD.tod,WX.t,k*.35);var td=todAt(WD.tod),night=clamp((WD.tod-.5)/.3,0,1);
 var tint=C.fog;U.uZen.value.copy(td.z).lerp(tint,.35);U.uHor.value.copy(td.h).lerp(tint,.45);U.uGlow.value.copy(td.g);U.uNight.value=night;
 var sa=(WD.tod*1.1+.05)*Math.PI;U.uSun.value.set(Math.cos(sa)*.6,Math.max(.03,Math.sin(sa))*.55+(night>.5?.25:0),-1).normalize();U.uSunC.value.copy(C.sunC).multiplyScalar(C.sun);
 U.uC1.value.copy(C.c1);U.uC2.value.copy(C.c2);U.uFog.value.copy(C.fog).lerp(U.uHor.value,.35);U.uFd.value=C.fd;U.uAmp.value=C.amp;U.uFreq.value=C.freq;U.uWater.value=C.water;U.uLight.value=td.l*.9+.15;U.uPI.value=C.pi;U.uWind.value=.3+WX.storm*.8;
 WD.sil.forEach(function(s,i){s.material.uniforms.uWin.value=C.win*(.35+night*.9);s.material.uniforms.uOx.value=-WD.mx*.01*(i+1)});
 // lightning
 var stormy=(ST.mood==='storm'||WX.storm>.3)&&on();if(stormy&&t>WD.nextBolt){WD.flash=1;WD.nextBolt=t+4+Math.random()*(cine()?6:10);setTimeout(function(){thunder(.9)},300+Math.random()*900);shake(.6)}
 WD.flash*=Math.pow(.02,dt);U.uFlash.value=WD.flash>.02?WD.flash*(.6+.4*Math.sin(t*60)):0;R().style.setProperty('--flash',U.uFlash.value.toFixed(3));
 // camera: parallax + walk
 var amp=cine()?1:.55;WD.mx=lerp(WD.mx,WD.tx,k*.8);WD.my=lerp(WD.my,WD.ty,k*.8);WD.off=lerp(WD.off,WD.offT,1-Math.pow(.08,dt));U.uOff.value=-WD.off;
 var bob=Math.sin(t*.35)*.12*amp;WD.cam.position.set(WD.mx*3*amp,3.2+bob-WD.my*1.2*amp+C.water*.6,0);WD.cam.lookAt(WD.mx*-6*amp,2.6-WD.my*3*amp+C.water*.4,-50);WD.cam.rotation.z+=Math.sin(t*.25)*.004*amp;
 WD.R.render(WD.sc,WD.cam)}
function walk(n){WD.offT+=n}
function worldStart(){if(!on()||WD.fail)return;R().classList.add('rx-has-world');loadThree(function(){worldInit();if(WD.ok){WD.run=true;applyPreset(false);readWeather();R().classList.add('rx-world-on')}})}
function worldStop(){WD.run=false;R()&&R().classList.remove('rx-world-on')}

/* ======================================================================
   2. SOUND — paper, thunder, a soft swell on chapter openings
   ====================================================================== */
function actx(){var A=I.AU;if(!S.sound||!A.ctx)return null;return A}
function paper(dir){var A=actx();if(!A)return;var c=A.ctx,t=c.currentTime,len=.42,b=c.createBuffer(1,c.sampleRate*len,c.sampleRate),d=b.getChannelData(0);for(var i=0;i<d.length;i++){var x=i/d.length;d[i]=(Math.random()*2-1)*Math.pow(Math.sin(Math.PI*x),1.6)*(.6+.4*Math.sin(x*40))}
 var s=c.createBufferSource();s.buffer=b;var f=c.createBiquadFilter();f.type='bandpass';f.frequency.setValueAtTime(1800,t);f.frequency.linearRampToValueAtTime(dir>0?4200:1200,t+len);f.Q.value=.7;var g=c.createGain();g.gain.value=.22*S.vol;s.connect(f);f.connect(g);g.connect(A.master);s.start(t)}
function thunder(v){var A=actx();if(!A)return;var c=A.ctx,t=c.currentTime,len=3.2,b=c.createBuffer(1,c.sampleRate*len,c.sampleRate),d=b.getChannelData(0),l=0;for(var i=0;i<d.length;i++){l=(l+.02*(Math.random()*2-1))/1.02;d[i]=l*6*Math.exp(-i/d.length*2.2)*(1+.6*Math.sin(i/900))}
 var s=c.createBufferSource();s.buffer=b;var f=c.createBiquadFilter();f.type='lowpass';f.frequency.value=260;var g=c.createGain();g.gain.value=(v||.7)*S.vol;s.connect(f);f.connect(g);g.connect(A.master);s.start(t)}
function swell(){var A=actx();if(!A)return;var c=A.ctx,t=c.currentTime;[220,277.2,329.6,440].forEach(function(fq,i){var o=c.createOscillator(),g=c.createGain();o.type='sine';o.frequency.value=fq*(ST.book&&ST.book.lang==='ar'?.89:1);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.035*S.vol,t+.9+i*.15);g.gain.exponentialRampToValueAtTime(.0001,t+3.6);o.connect(g);g.connect(A.master);o.start(t);o.stop(t+3.8)})}
function shake(v){if(!on()||RM)return;var s=q('.rx-sheet');if(!s)return;s.style.setProperty('--sh',(v||.5));s.classList.remove('rx-shake');void s.offsetWidth;s.classList.add('rx-shake')}

/* ======================================================================
   3. THE LEAF — a real paper page you turn
   ====================================================================== */
var DR=null;
function sheetRect(){var s=q('.rx-sheet');if(!s)return null;var st=q('.rx-stage').getBoundingClientRect(),l=st.left+s.offsetLeft,t=st.top+s.offsetTop;return {left:l,top:t,width:s.offsetWidth,height:s.offsetHeight,right:l+s.offsetWidth,bottom:t+s.offsetHeight}}
function cloneView(){var V=q('.rx-view'),sr=sheetRect(),vr=V.getBoundingClientRect(),st=q('.rx-stage').getBoundingClientRect();var d=D.createElement('div');d.className='rx-leaf-face';var c=V.cloneNode(true);c.removeAttribute('tabindex');c.classList.add('rx-clone');c.style.position='absolute';c.style.left=(vr.left-sr.left)+'px';c.style.top=(vr.top-sr.top)+'px';c.style.width=vr.width+'px';c.style.height=vr.height+'px';c.querySelectorAll('[id]').forEach(function(x){x.removeAttribute('id')});d.appendChild(c);return d}
function mkLeaf(face,back){var sr=sheetRect(),st=q('.rx-stage').getBoundingClientRect(),rtl=ST.book&&ST.book.dir==='rtl';var L=D.createElement('div');L.className='rx-leaf'+(rtl?' rtl':'');L.style.left=(sr.left-st.left)+'px';L.style.top=(sr.top-st.top)+'px';L.style.width=sr.width+'px';L.style.height=sr.height+'px';
 var f=D.createElement('div');f.className='rx-lf front';f.appendChild(face);var b=D.createElement('div');b.className='rx-lf back';if(back)b.appendChild(back);var sh=D.createElement('i');sh.className='rx-lsh';f.appendChild(sh);var sh2=D.createElement('i');sh2.className='rx-lsh';b.appendChild(sh2);L.appendChild(f);L.appendChild(b);q('.rx-stage').appendChild(L);return L}
function leafAngle(L,a){var rtl=L.classList.contains('rtl');L.style.transform='rotateY('+(rtl?-a:a)+'deg)';var k=Math.abs(a)/180;L.style.setProperty('--k',k.toFixed(3));L.style.setProperty('--bend',(Math.sin(k*Math.PI)*14).toFixed(2)+'deg')}
function preTurn(old,p){if(!ok()||!on()||RM||S.mode!=='page'||!q('.rx-sheet'))return null;if(DR&&DR.live)return null;var fwd=p>old;var face=cloneView();if(fwd){var L=mkLeaf(face);leafAngle(L,0);return {L:L,fwd:true,a0:0,a1:-180}}
 var under=cloneView();var U=D.createElement('div');U.className='rx-under';var sr=sheetRect(),st=q('.rx-stage').getBoundingClientRect();U.style.left=(sr.left-st.left)+'px';U.style.top=(sr.top-st.top)+'px';U.style.width=sr.width+'px';U.style.height=sr.height+'px';U.appendChild(under);q('.rx-stage').appendChild(U);return {U:U,fwd:false,a0:-180,a1:0,later:true}}
function postTurn(o){paper(o.fwd?1:-1);walk(o.fwd?3:-3);
 if(o.later){var face=cloneView();var L=mkLeaf(face);o.L=L;leafAngle(L,-180)}
 if(DR&&DR.pending===o){DR.leaf=o;return}
 animLeaf(o,o.a0,o.a1,cine()?720:560)}
function animLeaf(o,a0,a1,ms,done){var t0=performance.now();(function st(now){var k=Math.min(1,(now-t0)/ms),e=k<.5?2*k*k:1-Math.pow(-2*k+2,2)/2;leafAngle(o.L,a0+(a1-a0)*e);if(k<1)requestAnimationFrame(st);else{o.L.remove();if(o.U)o.U.remove();if(done)done()}})(t0)}
// drag the corner
function dragInit(){var V=q('.rx-stage');V.addEventListener('pointerdown',function(e){if(!on()||RM||S.mode!=='page'||e.button>0)return;if(e.target.closest('button:not(.rx-tap),a,input,textarea,mark,.lw-who,.rx-margin,.rx-cast,.rx-presence,.rx-pan,.rx-ov,.rx-sel'))return;var sr=sheetRect();if(!sr)return;var x=e.clientX,rtl=ST.book&&ST.book.dir==='rtl',edge=MOB()?.3:.2;
 var nearOuter=rtl?(x<sr.left+sr.width*edge):(x>sr.right-sr.width*edge),nearInner=rtl?(x>sr.right-sr.width*edge):(x<sr.left+sr.width*edge);if(!nearOuter&&!nearInner)return;
 if(nearOuter&&ST.page>=ST.pages-1)return;if(nearInner&&ST.page<=0)return;DR={x0:x,y0:e.clientY,fwd:nearOuter,live:false,id:e.pointerId,sr:sr,rtl:rtl}},true);
 addEventListener('pointermove',function(e){if(!DR||e.pointerId!==DR.id)return;var dx=e.clientX-DR.x0;if(!DR.live){if(Math.abs(dx)<10)return;if((DR.fwd&&(DR.rtl?dx<0:dx>0))||(!DR.fwd&&(DR.rtl?dx>0:dx<0))){DR=null;return}
  DR.live=true;try{W.getSelection().removeAllRanges()}catch(x){}R().classList.add('rx-dragging');var face=cloneView();if(DR.fwd){DR.L=mkLeaf(face);DR.mode='f'}else{var under=cloneView(),U=D.createElement('div');U.className='rx-under';var st=q('.rx-stage').getBoundingClientRect();U.style.left=(DR.sr.left-st.left)+'px';U.style.top=(DR.sr.top-st.top)+'px';U.style.width=DR.sr.width+'px';U.style.height=DR.sr.height+'px';U.appendChild(under);q('.rx-stage').appendChild(U);DR.U=U}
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
function cinematic(first){if(!on())return;var b=ST.book,c=b.ch[ST.ci],ar=b.dir==='rtl',kick=b.kind==='play'?T('Scene','المشهد')+' '+N(ST.ci+1):T('Chapter','الفصل')+' '+N(ST.ci+1),pl=place(),title=c.t;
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
function rendered(){if(!ok()||!on())return;var C=q('.rx-cols');if(!C)return;var ppl=I.people(),names=[];ppl.forEach(function(c){var n=String(c[0]);names.push([n,c]);n.split(/[\s\-]+/).forEach(function(w){if(w.length>3&&!/^(the|lady|king|prince|count|countess|princess|al|bin|ibn|sir|witches|first|second|third)$/i.test(w))names.push([w,c])})});
 names.sort(function(a,b){return b[0].length-a[0].length});var nre=names.length?new RegExp('('+names.map(function(x){return x[0].replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}).join('|')+')','g'):null;
 var count=0,max=MOB()?220:420;var tw=D.createTreeWalker(C,NodeFilter.SHOW_TEXT,{acceptNode:function(n){var p=n.parentNode;if(!p||p.closest('.rx-chh,.sp,.lw,.lw-who,.rx-alt'))return NodeFilter.FILTER_REJECT;return NodeFilter.FILTER_ACCEPT}}),nodes=[],n;while((n=tw.nextNode()))nodes.push(n);
 nodes.forEach(function(nd){if(count>max)return;var t=nd.nodeValue,parts=t.split(/([؀-ۿA-Za-z']+)/),changed=false,frag=D.createDocumentFragment();
  for(var i=0;i<parts.length;i++){var w=parts[i];if(!w)continue;var ty=(i%2===1)?lwType(w):null,who=null;
   if(!ty&&nre&&i%2===1){names.some(function(x){if(x[0]===w){who=x[1];return true}return false})}
   if((ty||who)&&count<max){var sp=D.createElement('span');sp.textContent=w;if(ty){sp.className='lw lw-'+ty;sp.dataset.lw=ty;if(!/[؀-ۿ]/.test(w)&&(ty==='water'||ty==='wind'||ty==='whisper')){sp.textContent='';w.split('').forEach(function(ch,j){var l=D.createElement('i');l.textContent=ch;l.style.setProperty('--j',j);sp.appendChild(l)})}}else{sp.className='lw-who';sp.dataset.n=who[0]}frag.appendChild(sp);count++;changed=true}
   else{var lc=frag.lastChild;if(lc&&lc.nodeType===3)lc.nodeValue+=w;else frag.appendChild(D.createTextNode(w))}}
  if(changed)nd.parentNode.replaceChild(frag,nd)})}
function wake(){if(!on())return;var V=q('.rx-view').getBoundingClientRect(),seen=0,boom=false;q('.rx-cols').querySelectorAll('.lw:not(.awake)').forEach(function(e){var r=e.getBoundingClientRect();if(r.right>V.left&&r.left<V.right&&r.bottom>V.top&&r.top<V.bottom){(function(el,d){setTimeout(function(){el.classList.add('awake')},d)})(e,250+seen*90);seen++;if(e.dataset.lw==='thunder')boom=true}});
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
function presence(){var P=q('.rx-presence');if(!P)return;if(!on()||MOB()){P.classList.remove('on');return}var c=speakerNow();if(!c||!c[3]){P.classList.remove('on');P._n=null;return}if(P._n===c[0])return;P._n=c[0];
 P.classList.remove('on');setTimeout(function(){P.innerHTML='<button type="button" class="rx-pres" data-n="'+esc(c[0])+'"><span class="rx-pimg" style="background-image:url(img/'+esc(c[3])+'.jpg)"></span><span class="rx-pname" dir="auto">'+esc(c[0])+'</span><span class="rx-pask">'+T('Ask me about this page','اسألني عن هذه الصفحة')+'</span></button>';P.classList.add('on')},P.innerHTML?380:0)}

/* ======================================================================
   7. LANTERN
   ====================================================================== */
function lanternInit(){var Lm=q('.rx-lamp');var mv=function(x,y){Lm.style.setProperty('--lx',x+'px');Lm.style.setProperty('--ly',y+'px')};R().addEventListener('pointermove',function(e){if(S.lantern)mv(e.clientX,e.clientY)});R().addEventListener('pointerdown',function(e){if(S.lantern)mv(e.clientX,e.clientY)});mv(innerWidth/2,innerHeight/2)}
function lanternApply(){R().classList.toggle('rx-lantern',!!S.lantern&&on());var b=q('[data-a="lantern"]');if(b){b.classList.toggle('on',!!S.lantern);b.setAttribute('aria-pressed',!!S.lantern)}}

/* ======================================================================
   8. GOLDEN THREAD
   ====================================================================== */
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
function pad(){return on()&&S.mode==='page'?(MOB()?16:44):0}
function layout(){if(!ok())return;var sh=q('.rx-sheet'),V=q('.rx-view');if(!sh||!V)return;if(!on()||S.mode!=='page'){sh.hidden=true;return}sh.hidden=false;sh.classList.toggle('rtl',!!(ST.book&&ST.book.dir==='rtl'));var stE=q('.rx-stage'),x=0,y=0,e=V;while(e&&e!==stE){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}if(e!==stE){var st=stE.getBoundingClientRect(),rr=V.getBoundingClientRect();x=rr.left-st.left;y=rr.top-st.top}var p=pad();sh.style.left=(x-p)+'px';sh.style.top=(y-p)+'px';sh.style.width=(V.offsetWidth+p*2)+'px';sh.style.height=(V.offsetHeight+p*2)+'px';thread()}
var lastCh=-1;
function page(instant){if(!ST.open||!ok())return;if(WD.ok&&ST.mood)applyPreset(false);readWeather();setTimeout(wake,instant?60:420);setTimeout(presence,200);thread();setTimeout(layout,0)}
function chapter(instant){if(!ST.book||!ok())return;applyPreset(false);readWeather();var first=lastCh===-1;if(ST.ci!==lastCh&&on())cinematic(first);lastCh=ST.ci;thread()}
function settings(){var r=R();if(!r||!ok())return;r.dataset.imm=S.imm;r.classList.toggle('rx-calm',!on());if(on()&&ST.open)worldStart();else worldStop();lanternApply()}
function settingsHTML(){return '<div class="rx-set rx-imm"><b>'+T('Immersion','الانغماس')+'</b><div class="rx-seg" role="radiogroup" aria-label="'+T('Immersion','الانغماس')+'">'+[['calm',T('Calm','هادئ')],['living',T('Living','حيّ')],['cinematic',T('Cinematic','سينمائي')]].map(function(o){var x=S.imm===o[0];return '<button type="button" role="radio" aria-checked="'+x+'" data-a="set" data-k="imm" data-v="'+o[0]+'" class="'+(x?'on':'')+'">'+o[1]+'</button>'}).join('')+'</div><p class="rx-src">'+(S.imm==='calm'?T('Just the page. No world, motion or effects.','الصفحة فقط، دون عالم أو حركة أو مؤثرات.'):S.imm==='living'?T('A living world behind the page that follows the story.','عالم حيّ خلف الصفحة يتبع القصة.'):T('Everything, stronger: camera moves, storms and long chapter openings.','كل شيء بقوة أكبر: حركة الكاميرا والعواصف وافتتاحيات أطول للفصول.'))+'</p>'+
 '<label class="rx-tg" style="margin-top:12px"><span>'+T('Lantern reading','القراءة بالفانوس')+'</span><button type="button" role="switch" aria-checked="'+!!S.lantern+'" data-a="set" data-k="lantern" class="rx-sw2"><i></i></button></label></div>'}
function set(k,v){if(k==='imm'){S.imm=v;I.saveS();lastCh=ST.ci;settings();I.layout(true);if(on())rendered(),page(true);else{var C=q('.rx-cols');}return true}if(k==='lantern'){S.lantern=!S.lantern;I.saveS();lanternApply();if(S.lantern&&S.theme!=='night'&&S.theme!=='black'){S.theme='night';I.saveS();R().dataset.theme='night'}I.toast(S.lantern?T('Lantern on · move your finger or mouse to light the words','الفانوس يعمل · حرّك إصبعك أو المؤشر لتضيء الكلمات'):T('Lantern off','الفانوس متوقف'));return true}return false}
function ok(){var r=R();if(!r||!r.querySelector('.rx-stage'))return false;build();return true}
function build(){var r=R();if(r.querySelector('.rx-world'))return;var w=D.createElement('div');w.className='rx-world';w.setAttribute('aria-hidden','true');r.insertBefore(w,r.firstChild);
 var st=q('.rx-stage');var sh=D.createElement('div');sh.className='rx-sheet';sh.setAttribute('aria-hidden','true');sh.innerHTML='<i class="rx-sheet-edge"></i>';st.insertBefore(sh,st.firstChild);
 var cine0=D.createElement('div');cine0.className='rx-cine';cine0.hidden=true;r.appendChild(cine0);
 var pr=D.createElement('div');pr.className='rx-presence';r.appendChild(pr);pr.addEventListener('click',function(e){var b=e.target.closest('.rx-pres');if(b)I.talkTo(b.dataset.n)});
 var lm=D.createElement('div');lm.className='rx-lamp';lm.setAttribute('aria-hidden','true');r.appendChild(lm);
 var th=D.createElement('div');th.className='rx-thread';var pg0=q('.rx-prog');pg0.insertBefore(th,pg0.firstChild);
 var tools=q('.rx-ext');var lb=D.createElement('button');lb.type='button';lb.className='rx-ib';lb.dataset.a='lantern';lb.title=lb.ariaLabel=T('Lantern','الفانوس');lb.setAttribute('aria-label',T('Lantern reading','القراءة بالفانوس'));lb.innerHTML='<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 3h6M10 3v2M14 3v2M7 8a5 5 0 0 1 10 0v8a3 3 0 0 1-3 3h-4a3 3 0 0 1-3-3z"/><path d="M12 10c1.2 1.400 1.200 2.800 0 4-1.200-1.200-1.200-2.600 0-4z"/><path d="M10 21h4"/></svg>';tools.insertBefore(lb,tools.firstChild);
 r.addEventListener('click',function(e){if(Date.now()-DR_done<350){e.stopPropagation();e.preventDefault();return}var b=e.target.closest('[data-a]');if(!b)return;if(b.dataset.a==='lantern'){e.stopPropagation();set('lantern');}else if(b.dataset.a==='skydl'){e.stopPropagation();skyDl()}},true);
 D.addEventListener('keydown',function(e){if(!ST.open)return;var t=e.target;if(t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'))return;if(e.key==='n'&&!e.metaKey&&!e.ctrlKey){set('lantern')}});
 var tip=D.createElement('button');tip.type='button';tip.className='rx-sndtip';tip.hidden=true;r.appendChild(tip);tip.addEventListener('click',function(){S.sound=true;I.saveS();I.auPlay(ST.mood);tip.classList.remove('go');setTimeout(function(){tip.hidden=true},300)});
 dragInit();whoInit();lanternInit();
 addEventListener('resize',function(){if(ST.open)setTimeout(layout,140)})}
function sndTip(){var t=q('.rx-sndtip');if(!t||S.sound||!on()||ld1('rx-sndtip'))return;t.innerHTML='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/></svg><span>'+T('Hear this world','اسمع هذا العالم')+'</span>';t.hidden=false;void t.offsetWidth;t.classList.add('go');setTimeout(function(){t.classList.remove('go');setTimeout(function(){t.hidden=true},300)},9000);try{localStorage.setItem('rx-sndtip','1')}catch(e){}}
function ld1(k){try{return localStorage.getItem(k)}catch(e){return null}}
function open(){build();lastCh=-1;settings();rendered();var r=R();r.classList.add('rx-entering');setTimeout(function(){r.classList.remove('rx-entering')},1600);chapter(false);page(true);I.layout(true);setTimeout(sndTip,2600)}
function close(){worldStop();var c=q('.rx-cine');if(c)c.hidden=true;cancelAnimationFrame(SKY.raf);lastCh=-1}
W.__rxLive={pad:pad,layout:layout,preTurn:preTurn,postTurn:postTurn,page:page,chapter:chapter,rendered:rendered,settings:settings,settingsHTML:settingsHTML,set:set,dragging:dragging,voice:voice,skipSpeaker:skipSpeaker,skyHTML:skyHTML,skyStart:skyStart,open:open,close:close};
})();
