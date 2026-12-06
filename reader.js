/* Bayan reading mode — "Read with Bayan"
   One calm reader: pages or scroll, four themes, typography, editions (original / retelling / summary),
   highlights + notes, bookmarks, search, read & listen with sentence sync, scene moods (visual + live
   ambience), Ask the margin, who's in this scene, where am I, previously, focus mode, chapter-end moments,
   quote cards and side-by-side reading. */
(function(){
'use strict';
if(window.BayanReader)return;
var W=window,D=document,HTML=D.documentElement;
var RM=matchMedia('(prefers-reduced-motion:reduce)').matches;
var CFG=W.__RXCFG||{};
var BRAND=CFG.brand||['Bayan','بيان'];
var ORIG={macbeth:1,othello:1,war:1,cities:1,nights:1,odyssey:1};
function uiAr(){return HTML.dir==='rtl'}
function T(en,ar){return uiAr()?ar:en}
function N(n){return uiAr()?String(n).replace(/\d/g,function(d){return '٠١٢٣٤٥٦٧٨٩'[d]}):String(n)}
function esc(t){return String(t==null?'':t).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})}
function isAr(t){return /[\u0600-\u06FF]/.test(t||'')}
function ld(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function sv(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
function CAT(){return W.__CAT||{}}
function brand(){return T(BRAND[0],BRAND[1])}
function bookTitle(k){var b=CAT()[k];if(!b)return '';return uiAr()&&W.chART?chART(k,b.t):b.t}
function bookAuthor(k){var b=CAT()[k];if(!b)return '';return uiAr()&&W.chAUT?chAUT(b.a):b.a}

/* ---------------- icons ---------------- */
function I(p,w){return '<svg width="'+(w||20)+'" height="'+(w||20)+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+p+'</svg>'}
var IC={
 back:I('<path d="M15 18l-6-6 6-6"/>'),
 toc:I('<path d="M4 6h16M4 12h16M4 18h10"/>'),
 search:I('<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.500-3.500"/>'),
 aa:'<span class="rx-aa" aria-hidden="true">Aa</span>',
 mood:I('<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z"/><path d="M19 3v4M17 5h4"/>'),
 listen:I('<path d="M3 14v-2a9 9 0 0 1 18 0v2"/><rect x="2.500" y="14" width="5" height="7" rx="2"/><rect x="16.500" y="14" width="5" height="7" rx="2"/>'),
 people:I('<circle cx="9" cy="8" r="3.200"/><path d="M3 20c0-3.300 2.700-6 6-6s6 2.700 6 6"/><path d="M16 5.500a3 3 0 0 1 0 5.500M18 14.500c1.800.8 3 2.700 3 5.500"/>'),
 where:I('<path d="M12 21s-7-6.300-7-11a7 7 0 0 1 14 0c0 4.700-7 11-7 11z"/><circle cx="12" cy="10" r="2.500"/>'),
 focus:I('<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M8 12h8"/>'),
 bm:I('<path d="M6 3h12v18l-6-4-6 4z"/>'),
 x:I('<path d="M6 6l12 12M18 6 6 18"/>',18),
 play:'<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4l13 8-13 8z"/></svg>',
 pause:'<svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><rect x="6" y="4" width="4" height="16" rx="1.200"/><rect x="14" y="4" width="4" height="16" rx="1.200"/></svg>',
 prev:I('<path d="M11 6l-6 6 6 6M19 6l-6 6 6 6"/>',18),
 next:I('<path d="M13 6l6 6-6 6M5 6l6 6-6 6"/>',18),
 note:I('<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.500 6.500l4 4"/>',17),
 explain:I('<path d="M9.500 9a2.500 2.500 0 1 1 3.500 2.300c-.6.300-1 .9-1 1.600V14"/><circle cx="12" cy="12" r="9"/><path d="M12 17h.01"/>',17),
 tr:I('<path d="M4 5h8M8 3v2M5 13c3-2 5-5 6-8M6 9c1.500 2 3 3 5 4"/><path d="M13 21l4-9 4 9M14.500 18h5"/>',17),
 who:I('<circle cx="12" cy="8" r="4"/><path d="M4 21c0-4.400 3.600-8 8-8s8 3.600 8 8"/>',17),
 chat:I('<path d="M21 12a8 8 0 0 1-11.800 7L4 20.500l1.500-4.600A8 8 0 1 1 21 12z"/>',17),
 quote:I('<path d="M7 7h4v4c0 3-1.500 5-4 6M15 7h4v4c0 3-1.500 5-4 6"/>',17),
 copy:I('<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/>',17),
 trash:I('<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>',16),
 sun:I('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.900 4.900l1.400 1.400M17.700 17.700l1.400 1.400M2 12h2M20 12h2M4.900 19.100l1.400-1.400M17.700 6.300l1.400-1.400"/>',18),
 spark:'<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M12 1l1.500 9.500L23 12l-9.500 1.500L12 23l-1.500-9.500L1 12l9.500-1.500z"/></svg>',
 check:I('<path d="M5 12.500l4.500 4.500L19 7.500"/>',16),
 vol:I('<path d="M4 9h4l5-4v14l-5-4H4z"/><path d="M16.500 8.500a5 5 0 0 1 0 7M19 6a8.500 8.500 0 0 1 0 12"/>',18),
 dl:I('<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',17),
 share:I('<path d="M12 3v12M7 8l5-5 5 5M5 14v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5"/>',17)
};

/* ---------------- settings and stores ---------------- */
var S=ld('bayan-rx-set',{})||{};
var DEF={theme:'night',size:19,lh:1.7,width:'normal',font:'serif',mode:'page',moodVis:true,sound:false,vol:.5,rate:1,moodPick:'auto',side:false};
for(var k0 in DEF)if(S[k0]===undefined)S[k0]=DEF[k0];
function saveS(){sv('bayan-rx-set',S)}
function posAll(){return ld('bayan-rx-pos',{})||{}}
function hlAll(){return ld('bayan-rx-hl',[])||[]}
function bmAll(){return ld('bayan-rx-bm',[])||[]}
W.bayanReadingList=function(){var p=posAll();return Object.keys(p).filter(function(k){return CAT()[k]}).map(function(k){var o=p[k];o.k=k;return o}).sort(function(a,b){return b.t-a.t})};
W.bayanHighlights=function(){return hlAll().filter(function(h){return CAT()[h.k]}).sort(function(a,b){return b.t-a.t})};

/* ---------------- glossary (archaic & literary English) ---------------- */
var GL={thou:['you (as subject)','أنتَ'],thee:['you (as object)','إيّاك / لك'],thy:['your','ـك (ملكية)'],thine:['yours','لك / خاصتك'],hath:['has','لديه'],doth:['does','يفعل'],art:['are (with “thou”)','تكون'],ere:['before','قبل أن'],anon:['soon, right away','حالًا'],prithee:['please, I pray you','أرجوك'],wherefore:['why','لماذا'],whither:['to where','إلى أين'],hence:['from here, away','من هنا'],hither:['to here','إلى هنا'],nay:['no','لا'],aye:['yes','نعم'],"'tis":['it is','إنه'],"'twas":['it was','كان'],oft:['often','كثيرًا'],alack:['alas, a cry of sorrow','وا أسفاه'],alas:['a cry of sorrow','وا أسفاه'],morrow:['tomorrow; morning','الغد'],hurlyburly:['uproar, the noise of battle','الصخب والفوضى'],thane:['a Scottish lord holding land from the king','لقب نبيل اسكتلندي'],moor:['a North African; here Othello','المغربي (عطيل)'],ensign:['a junior officer who carries the flag','حامل الراية'],ancient:['ensign, a flag officer','حامل الراية'],cuckold:['a man whose wife is unfaithful','الزوج المخدوع'],wench:['a young woman','فتاة'],knave:['a dishonest man','وغد'],villain:['a wicked man','شرير'],perchance:['perhaps','ربما'],forsooth:['in truth, indeed','حقًا'],sirrah:['sir (to an inferior)','يا هذا'],mine:['my / mine','لي'],ay:['yes','نعم'],anointed:['made king with holy oil','الممسوح ملكًا'],graymalkin:['a grey cat, the witch’s spirit','قطة رمادية (رفيقة الساحرة)'],paddock:['a toad, a witch’s spirit','ضفدع (رفيق الساحرة)'],heath:['open wild land','أرض بور مكشوفة'],dirge:['a song of mourning','نشيد رثاء'],valour:['courage','شجاعة'],dreamer:['one who lives in imagination','الحالم'],salon:['an elegant gathering of society','صالون اجتماعي'],guillotine:['a machine for executions','المقصلة'],muse:['goddess who inspires poets','ربّة الإلهام'],suitors:['men seeking to marry Penelope','الخُطّاب']};

/* ---------------- moods ---------------- */
var MOODS={
 night:{n:['Pale summer night','ليلة صيفية شاحبة'],kw:/\bnight|moon|stars?|starry|dusk|darkness|midnight|lamp/gi,c1:'#203154',c2:'#0d1424',fx:'stars'},
 storm:{n:['Storm on the heath','عاصفة على الأرض البور'],kw:/thunder|lightning|storm|tempest|witch|heath|fog|wind/gi,c1:'#2b3140',c2:'#0b0d12',fx:'rain'},
 sea:{n:['Open sea','البحر المفتوح'],kw:/\bsea\b|ships?|waves?|shore|ocean|sail|harbour|harbor|isle|island|tide|coast/gi,c1:'#123a4a',c2:'#06141b',fx:'mist'},
 fire:{n:['Warm hearth','موقد دافئ'],kw:/\bfire|hearth|flames?|candles?|burn|coffee|dallah|majlis|ember/gi,c1:'#4a2a14',c2:'#140a05',fx:'embers'},
 rain:{n:['Rain on the cobbles','مطر على الحجارة'],kw:/\brain|wet|mud|drizzle|cobble|mist|grey|gray/gi,c1:'#26323a',c2:'#0b1014',fx:'rain'},
 winter:{n:['Winter road','طريق شتوي'],kw:/snow|frost|winter|cold|ice|freez/gi,c1:'#2c3a4a',c2:'#0c1218',fx:'snow'},
 battle:{n:['Distant battle','معركة بعيدة'],kw:/battle|cannon|soldiers?|army|regiment|guns?|bullet|attack|wound/gi,c1:'#3a2a22',c2:'#100b09',fx:'embers'},
 salon:{n:['Candlelit salon','صالون على ضوء الشموع'],kw:/drawing.room|salon|ball|dance|countess|princess|guests|party|reception/gi,c1:'#3a2f22',c2:'#120e0a',fx:'dust'},
 desert:{n:['Desert wind','ريح الصحراء'],kw:/desert|sand|camel|palm|oasis|riyadh|najd|dune|wadi/gi,c1:'#4a3820',c2:'#150f07',fx:'dust'},
 quiet:{n:['Quiet room','غرفة هادئة'],kw:/$^/g,c1:'#22283a',c2:'#0b0d14',fx:'dust'}
};
var BOOKMOOD={macbeth:'storm',othello:'sea',nights:'night',war:'winter',cities:'rain',odyssey:'sea',coffee:'fire',hajj:'desert',riyheart:'desert',riyoasis:'desert',riyold:'desert',riyhist:'desert',riytrans:'desert',riymemory:'desert',tradarch:'desert',central:'desert',vernacular:'desert',mosques:'desert',heritage:'desert',dumah:'desert',abdulaziz:'desert',revival:'desert',jeddah:'sea',gebelawi:'night',tawq:'night',andalus:'fire',season:'rain'};
function moodFor(text,k){if(S.moodPick&&S.moodPick!=='auto'&&MOODS[S.moodPick])return S.moodPick;var best=BOOKMOOD[k]||'quiet',bs=2;Object.keys(MOODS).forEach(function(m){var c=(text.match(MOODS[m].kw)||[]).length*(m===BOOKMOOD[k]?1.4:1);if(c>bs+3){bs=c;best=m}});return best}

/* ---------------- ambience (live WebAudio, no files) ---------------- */
var AU={ctx:null,master:null,nodes:[],timers:[],cur:null};
function noiseBuf(ctx,type){var len=ctx.sampleRate*3,b=ctx.createBuffer(1,len,ctx.sampleRate),d=b.getChannelData(0),last=0,b0=0,b1=0,b2=0;for(var i=0;i<len;i++){var w=Math.random()*2-1;if(type==='brown'){last=(last+.02*w)/1.02;d[i]=last*3.5}else if(type==='pink'){b0=.99765*b0+w*.099046;b1=.963*b1+w*.2965164;b2=.57*b2+w*1.0526913;d[i]=(b0+b1+b2+w*.1848)*.11}else d[i]=w*.5}return b}
function src(type){var s=AU.ctx.createBufferSource();s.buffer=noiseBuf(AU.ctx,type);s.loop=true;s.start();AU.nodes.push(s);return s}
function filt(t,f,q){var x=AU.ctx.createBiquadFilter();x.type=t;x.frequency.value=f;if(q)x.Q.value=q;AU.nodes.push(x);return x}
function gain(v){var g=AU.ctx.createGain();g.gain.value=v;AU.nodes.push(g);return g}
function lfo(target,rate,depth,base){var o=AU.ctx.createOscillator(),g=AU.ctx.createGain();o.frequency.value=rate;g.gain.value=depth;o.connect(g);g.connect(target);if(base!=null)target.value=base;o.start();AU.nodes.push(o,g)}
function chain(a){for(var i=0;i<a.length-1;i++)a[i].connect(a[i+1]);return a[a.length-1]}
function burst(f,dur,vol,type){if(!AU.ctx)return;var s=AU.ctx.createBufferSource();s.buffer=noiseBuf(AU.ctx,type||'white');var b=AU.ctx.createBiquadFilter();b.type='bandpass';b.frequency.value=f;b.Q.value=1.2;var g=AU.ctx.createGain(),t=AU.ctx.currentTime;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.01);g.gain.exponentialRampToValueAtTime(.0001,t+dur);s.connect(b);b.connect(g);g.connect(AU.master);s.start(t);s.stop(t+dur+.05)}
function chirp(){if(!AU.ctx)return;var t=AU.ctx.currentTime;for(var i=0;i<3;i++){var o=AU.ctx.createOscillator(),g=AU.ctx.createGain();o.frequency.value=4300+Math.random()*400;g.gain.setValueAtTime(0,t+i*.09);g.gain.linearRampToValueAtTime(.012,t+i*.09+.01);g.gain.linearRampToValueAtTime(0,t+i*.09+.05);o.connect(g);g.connect(AU.master);o.start(t+i*.09);o.stop(t+i*.09+.06)}}
function every(fn,min,max){var go=function(){fn();AU.timers.push(setTimeout(go,min+Math.random()*(max-min)))};AU.timers.push(setTimeout(go,min*Math.random()))}
function wind(v){var g=gain(v),f=filt('bandpass',500,.8);chain([src('pink'),f,g,AU.master]);lfo(f.frequency,.07,260,520);lfo(g.gain,.11,v*.5,v)}
function auStop(){AU.timers.forEach(clearTimeout);AU.timers=[];AU.nodes.forEach(function(n){try{n.stop&&n.stop()}catch(e){}try{n.disconnect()}catch(e){}});AU.nodes=[];AU.cur=null}
function auPlay(m){if(!S.sound){auStop();return}try{if(!AU.ctx){AU.ctx=new (W.AudioContext||W.webkitAudioContext)();AU.master=AU.ctx.createGain();AU.master.connect(AU.ctx.destination)}}catch(e){return}
 if(AU.ctx.state==='suspended')AU.ctx.resume();AU.master.gain.value=S.vol*.6;if(AU.cur===m)return;auStop();AU.cur=m;
 if(m==='storm'){wind(.5);every(function(){burst(70,2.6,.35,'brown')},9000,20000);chain([src('white'),filt('highpass',2500),gain(.05),AU.master])}
 else if(m==='sea'){var g=gain(.35),f=filt('lowpass',600);chain([src('brown'),f,g,AU.master]);lfo(g.gain,.09,.25,.3);lfo(f.frequency,.09,300,650)}
 else if(m==='night'){wind(.12);every(chirp,1500,4200);var w=gain(.08);chain([src('brown'),filt('lowpass',300),w,AU.master]);lfo(w.gain,.05,.05,.08)}
 else if(m==='fire'){chain([src('brown'),filt('lowpass',380),gain(.35),AU.master]);every(function(){burst(1800+Math.random()*2500,.06+Math.random()*.08,.18)},120,700)}
 else if(m==='rain'){chain([src('white'),filt('highpass',1200),filt('lowpass',7000),gain(.11),AU.master]);every(function(){burst(2500+Math.random()*3000,.03,.06)},40,180)}
 else if(m==='winter'){wind(.35);var h=gain(.03);chain([src('white'),filt('highpass',5000),h,AU.master]);lfo(h.gain,.2,.02,.03)}
 else if(m==='battle'){wind(.12);every(function(){burst(55+Math.random()*40,1.8,.3,'brown')},2500,7000)}
 else if(m==='desert'){wind(.42);chain([src('white'),filt('bandpass',3500,.6),gain(.025),AU.master])}
 else {chain([src('brown'),filt('lowpass',220),gain(.18),AU.master])}}
function auVol(){if(AU.master)AU.master.gain.value=S.vol*.6}

/* ---------------- state ---------------- */
var LV=function(){return W.__rxLive||null};
var R=null,ST={k:null,ed:null,lang:'en',book:null,ci:0,page:0,pages:1,pi:0,open:false,focus:false,fi:0,end:false,from:null};
var BOOKS={};
function sampleOf(k){var b=CAT()[k];return b&&b.l==='AR'?'_sample_ar':'_sample_en'}
function edsFor(k){var a=['orig'];if(W.__RDATA&&W.__RDATA[k])a.push('ret');a.push('sum');return a}
function edName(e){return e==='orig'?(ORIG[ST.k]?T('Original text','النص الأصلي'):T('Full book (sample text)','كتاب كامل (نص نموذجي)')):e==='ret'?T(brand()+' retelling','رواية '+brand()):T('Summary edition','نسخة الملخص')}
function load(k,ed,lang,cb){var key=k+'|'+ed+'|'+lang;if(BOOKS[key]){cb(BOOKS[key]);return}
 if(ed==='orig'){var fk=ORIG[k]?k:sampleOf(k);fetch((CFG.base||'')+'texts/'+fk+'.json').then(function(r){if(!r.ok)throw 0;return r.json()}).then(function(d){var arB=fk==='_sample_ar';var b={k:k,ed:ed,dir:arB?'rtl':'ltr',lang:arB?'ar':'en',src:d.src,trn:d.tr,kind:d.ed,sample:ORIG[k]?null:{t:d.ttl,a:d.au},ch:d.ch.map(function(c){return {t:c.t,s:c.s||'',p:c.p}})};BOOKS[key]=b;cb(b)}).catch(function(){load(k,'sum',lang,cb)});return}
 if(ed==='ret'){var R0=W.__RDATA[k],ar=lang==='ar';var b={k:k,ed:ed,dir:ar?'rtl':'ltr',lang:lang,kind:'prose',ch:R0.map(function(x){return {t:ar?x[2]:x[0],p:[ar?x[3]:x[1]],alt:{t:ar?x[0]:x[2],p:[ar?x[1]:x[3]]}}})};BOOKS[key]=b;cb(b);return}
 var txt=(W.bayanSummaryText?bayanSummaryText(k):'')||'',ch=[];txt.split(/\n\s*\n/).forEach(function(bl){var ls=bl.split('\n').filter(function(x){return x.trim()});if(!ls.length)return;var head=ls.length>1&&!/^•/.test(ls[0])&&ls[0].length<60?ls.shift():null;if(head||!ch.length)ch.push({t:head||T('Summary','الملخص'),p:[]});ls.forEach(function(l){ch[ch.length-1].p.push(l.replace(/^•\s*/,'• '))})});
 var b2={k:k,ed:'sum',dir:isAr(txt)?'rtl':'ltr',lang:isAr(txt)?'ar':'en',kind:'prose',ch:ch.filter(function(c){return c.p.length})};BOOKS[key]=b2;cb(b2)}

/* ---------------- DOM ---------------- */
function build(){R=D.createElement('section');R.className='rx';R.id='rx';R.hidden=true;R.setAttribute('role','dialog');R.setAttribute('aria-modal','true');R.setAttribute('aria-label','Reader');
 R.innerHTML='<div class="rx-mood" aria-hidden="true"><i class="rx-fx"></i></div>'+
 '<header class="rx-top"><button type="button" class="rx-ib rx-back" data-a="close">'+IC.back+'<span class="rx-bt"></span></button><div class="rx-ttl"><b class="rx-bk" dir="auto"></b><span class="rx-chn" dir="auto"></span></div>'+
 '<button type="button" class="rx-ib rx-chbtn" data-a="sideopen" aria-haspopup="dialog">'+IC.toc+'<span>'+T('Chapters','الفصول')+'</span></button></header><aside class="rx-side" aria-label="'+T('Book and chapters','الكتاب والفصول')+'"></aside><div class="rx-side-sc" data-a="sideclose" hidden></div>'+
 '<main class="rx-stage"><button type="button" class="rx-tap rx-tl" data-a="prevp" tabindex="-1" aria-hidden="true"></button><button type="button" class="rx-bmb rx-ribbon" data-a="bm" aria-pressed="false"><svg width="26" height="40" viewBox="0 0 26 40" aria-hidden="true"><path d="M3 0h20v37l-10-7-10 7z"/></svg></button><div class="rx-view" tabindex="0"><div class="rx-cols"></div><div class="rx-curl" aria-hidden="true"></div></div><button type="button" class="rx-tap rx-tr" data-a="nextp" tabindex="-1" aria-hidden="true"></button><aside class="rx-margin" aria-live="polite"></aside><div class="rx-ruler" aria-hidden="true"></div><div class="rx-cast" aria-label="In this scene"></div></main>'+
 '<footer class="rx-bot"><div class="rx-prog"><input type="range" class="rx-rng" min="0" max="1000" value="0" aria-label="Book progress"><span class="rx-tip" aria-hidden="true"></span></div><div class="rx-meta"><span class="rx-m1"></span><span class="rx-m2"></span></div></footer>'+
 '<div class="rx-player" hidden><button type="button" class="rx-ib" data-a="lprev">'+IC.prev+'</button><button type="button" class="rx-pp" data-a="lpp">'+IC.pause+'</button><button type="button" class="rx-ib" data-a="lnext">'+IC.next+'</button><button type="button" class="rx-rate" data-a="lrate">1×</button><button type="button" class="rx-ib" data-a="lstop">'+IC.x+'</button></div>'+
 '<div class="rx-sel" role="toolbar" hidden></div>'+
 '<div class="rx-pan" hidden><div class="rx-pan-sc" data-a="pclose"></div><div class="rx-pan-in" role="dialog" aria-modal="false"><span class="rx-grab" aria-hidden="true"></span><div class="rx-pan-hd"><h3></h3><button type="button" class="rx-ib" data-a="pclose">'+IC.x+'</button></div><div class="rx-pan-bd"></div></div></div>'+
 '<div class="rx-ov" hidden></div><div class="rx-live" aria-live="polite" class="sr"></div>';
 D.body.appendChild(R);
 R.addEventListener('click',onClick);R.addEventListener('input',onInput);R.addEventListener('change',onChange);
 var V=R.querySelector('.rx-view');V.addEventListener('scroll',function(){if(S.mode==='scroll'){anchorFromScroll();meta();cast();schedSave();if(LV())LV().page(true)}},{passive:true});
 V.addEventListener('pointerdown',function(e){tx0=e.clientX;ty0=e.clientY;tt0=Date.now()});
 V.addEventListener('pointerup',onPointerUp);
 V.addEventListener('dblclick',function(e){});
 D.addEventListener('selectionchange',function(){if(ST.open)clearTimeout(selT),selT=setTimeout(selCheck,240)});
 R.addEventListener('pointermove',function(e){if(e.pointerType==='mouse'){if(e.clientY<90||e.clientY>innerHeight-90)bars(true);ruler(e.clientY)}});
 D.addEventListener('keydown',onKey,true);
 addEventListener('resize',function(){if(ST.open){clearTimeout(rzT);rzT=setTimeout(function(){layout(true)},120)}});
 R.querySelector('.rx-rng').addEventListener('input',function(){var b=ST.book;if(!b)return;var ci=Math.min(b.ch.length-1,Math.floor(this.value/1000*b.ch.length));var tp=R.querySelector('.rx-tip');tp.textContent=b.ch[ci].t;tp.style.setProperty('--x',(this.value/10)+'%');tp.classList.add('on')});
 R.querySelector('.rx-rng').addEventListener('change',function(){var b=ST.book;R.querySelector('.rx-tip').classList.remove('on');if(!b)return;var ci=Math.min(b.ch.length-1,Math.floor(this.value/1000*b.ch.length));goChapter(ci,0)});
}
var tx0=0,ty0=0,tt0=0,selT=null,rzT=null,svT=null,barT=null;

/* ---------------- theme / typography ---------------- */
var FONTS={serif:"'Literata','Amiri',Georgia,serif",sans:"'Inter','Cairo',system-ui,sans-serif",naskh:"'Amiri','Literata',serif",read:"'Atkinson Hyperlegible','Cairo',system-ui,sans-serif"};
var WID={narrow:560,normal:680,wide:800};
function fontsLoad(){if(D.getElementById('rxFonts'))return;var l=D.createElement('link');l.id='rxFonts';l.rel='stylesheet';l.href='https://fonts.googleapis.com/css2?family=Amiri:ital,wght@0,400;0,700;1,400&family=Aref+Ruqaa:wght@400;700&family=Atkinson+Hyperlegible:wght@400;700&family=Literata:ital,opsz,wght@0,7..72,400;0,7..72,600;1,7..72,400&display=swap';D.head.appendChild(l)}
function appTheme(){return D.documentElement.getAttribute('data-bayan')==='light'?'day':'night'}
function applyS(){R.dataset.theme=appTheme();R.style.setProperty('--rx-fs',S.size+'px');R.style.setProperty('--rx-lh',S.lh);R.style.setProperty('--rx-ff',FONTS[S.font]||FONTS.serif);R.classList.toggle('rx-scroll',S.mode==='scroll');R.classList.toggle('rx-novis',!S.moodVis);R.classList.toggle('rx-sbs',!!(S.side&&ST.ed==='ret'));if(LV())LV().settings()}

/* ---------------- render a chapter ---------------- */
function pclass(p){var c=p.slice(0,2);return c==='§S'?'sp':c==='§D'?'sd':c==='§V'?'v':c==='§A'?'arg':''}
function ptext(p){return /^§[SDVA]/.test(p)?p.slice(2):p}
function marks(text,hls){if(!hls.length)return esc(text);hls=hls.slice().sort(function(a,b){return a.s-b.s});var o='',at=0;hls.forEach(function(h){if(h.s<at||h.e>text.length||h.e<=h.s)return;o+=esc(text.slice(at,h.s))+'<mark class="rx-hl c'+h.c+(h.n?' hn':'')+'" data-h="'+h.id+'">'+esc(text.slice(h.s,h.e))+'</mark>';at=h.e});return o+esc(text.slice(at))}
function chHls(ci){return hlAll().filter(function(h){return h.k===ST.k&&h.ed===ST.ed&&h.lang===ST.book.lang&&h.ch===ci&&h.kind!=='th'})}
function renderChapter(){var b=ST.book,c=b.ch[ST.ci],hs=chHls(ST.ci),h='',sbs=S.side&&ST.ed==='ret';
 h+='<header class="rx-chh"><small>'+esc(b.ed==='orig'&&b.sample?T('Chapter','الفصل')+' '+N(ST.ci+1)+' / '+N(b.ch.length):b.ed==='orig'?(b.kind==='play'?T('Scene','المشهد')+' '+N(ST.ci+1)+' / '+N(b.ch.length):T('Chapter','الفصل')+' '+N(ST.ci+1)+' / '+N(b.ch.length)):edName(b.ed))+'</small><h2 dir="auto">'+esc(c.t)+'</h2>'+(c.s?'<p dir="auto">'+esc(c.s)+'</p>':'')+(b.sample&&ST.ci===0?'<p class="rx-smp">'+esc(T('Sample text so you can try reading: ','نص نموذجي لتجربة القراءة: ')+b.sample.t+' — '+b.sample.a+T(' (public domain). This book’s own text will appear here once it’s licensed.',' (ملكية عامة). سيظهر نص هذا الكتاب هنا بعد ترخيصه.'))+'</p>':'')+'</header>';
 c.p.forEach(function(p,i){var cl=pclass(p),tx=ptext(p),ph=hs.filter(function(x){return x.p===i});
  if(sbs){var alt=c.alt&&c.alt.p[i]||'';h+='<div class="rx-pair"><p data-i="'+i+'" dir="'+b.dir+'" class="rx-p '+cl+'">'+marks(tx,ph)+'</p><p class="rx-p rx-alt" dir="'+(b.dir==='rtl'?'ltr':'rtl')+'">'+esc(alt)+'</p></div>'}
  else h+='<p data-i="'+i+'" class="rx-p '+cl+'">'+marks(tx,ph)+'</p>'});
 h+='<div class="rx-endmark" aria-hidden="true">'+IC.spark+'</div>';
 var C=R.querySelector('.rx-cols');C.dir=b.dir;C.lang=b.lang;C.innerHTML=h;ST.words=null;if(LV())LV().rendered()}
function chWords(ci){var c=ST.book.ch[ci];return c.p.reduce(function(a,p){return a+ptext(p).split(/\s+/).length},0)}

/* ---------------- pagination ---------------- */
var GAP=56;
function geo(){if(LV()&&LV().geo){var st0=R.querySelector('.rx-stage');return LV().geo(st0.clientWidth,st0.clientHeight)}var st=R.querySelector('.rx-stage'),rw=innerWidth<701?0:Math.max(0,(st.clientWidth>1300?0:150)),w=Math.min(WID[S.width]||680,(S.side&&ST.ed==='ret'?1100:9999),st.clientWidth-rw-(innerWidth<700?36:96));if(S.side&&ST.ed==='ret')w=Math.min(1100,st.clientWidth-rw-(innerWidth<700?24:96));var h=st.clientHeight-(innerWidth<700?44:64);var pd=LV()?LV().pad():0;if(S.mode==='page'&&!(S.side&&ST.ed==='ret')){var A=1.41421,H=Math.min(h,w*A);w=Math.min(w,H/A);h=H}var fo=LV()&&LV().fol?LV().fol():0;w-=pd*2;h-=pd*2+fo;return {w:Math.max(240,w),h:Math.max(220,h)}}
function layout(keep){if(!ST.book)return;var V=R.querySelector('.rx-view'),C=R.querySelector('.rx-cols'),g=geo();V.style.width=g.w+'px';
 if(S.mode==='scroll'){V.style.height='';C.style.height='';C.style.columnWidth='';C.style.transform='';ST.pages=1;if(keep)toPara(ST.pi,true);meta();return}
 V.style.height=g.h+'px';C.style.height=g.h+'px';var gp=g.gap!=null?g.gap:GAP;C.style.columnWidth=(g.cw||g.w)+'px';C.style.columnGap=gp+'px';V.style.marginTop=g.mt==null?'':(g.mt||0)+'px';ST.pw=g.w+gp;
 ST.pages=Math.max(1,Math.round((C.scrollWidth+GAP)/ST.pw));
 if(keep)toPara(ST.pi,true);else{setPage(ST.page,true)}if(LV())LV().layout()}
function paraPage(i){var C=R.querySelector('.rx-cols'),el=C.querySelector('[data-i="'+i+'"]');if(!el)return 0;var cr=C.getBoundingClientRect(),r=el.getClientRects()[0]||el.getBoundingClientRect();var x=ST.book.dir==='rtl'?(cr.right-r.right):(r.left-cr.left);return Math.max(0,Math.min(ST.pages-1,Math.floor((x+4)/ST.pw)))}
function toPara(i,instant){ST.pi=i;if(S.mode==='scroll'){var el=R.querySelector('.rx-cols [data-i="'+i+'"]'),V=R.querySelector('.rx-view');if(el)V.scrollTop=i===0?0:el.offsetTop-24;meta();return}setPage(paraPage(i),instant,true)}
function setPage(p,instant,keepPi){p=Math.max(0,Math.min(ST.pages-1,p));var C=R.querySelector('.rx-cols'),dir=ST.book.dir==='rtl'?1:-1,old=ST.page;ST.page=p;
 var leaf=(!instant&&old!==p&&LV())?LV().preTurn(old,p):null;
 if(!leaf&&!instant&&!RM&&old!==p){C.classList.add('rx-anim');var cu=R.querySelector('.rx-curl');cu.className='rx-curl go '+((p>old)===(ST.book.dir!=='rtl')?'fw':'bw');setTimeout(function(){cu.className='rx-curl'},520);setTimeout(function(){C.classList.remove('rx-anim')},480)}
 C.style.transform='translateX('+(dir*p*ST.pw)+'px)';if(!keepPi)anchorFromPage();meta();cast();schedSave();if(ST.focus)focusTo(firstOnPage(),true);if(LS.on&&!LS.auto)lsStop();announce();if(leaf)LV().postTurn(leaf);if(LV())LV().page(instant)}
function visibleParas(){var C=R.querySelector('.rx-cols'),V=R.querySelector('.rx-view').getBoundingClientRect();return [].filter.call(C.querySelectorAll('[data-i]'),function(el){var r=el.getBoundingClientRect();return r.right>V.left+2&&r.left<V.right-2&&r.bottom>V.top+2&&r.top<V.bottom-2})}
function firstOnPage(){var v=visibleParas();return v.length?+v[0].dataset.i:0}
function anchorFromPage(){var v=visibleParas();if(!v.length)return;var el=v[0],r=el.getClientRects(),V=R.querySelector('.rx-view').getBoundingClientRect();
 // paragraph that started on a previous page: still anchor to it (resume shows its continuation)
 ST.pi=+el.dataset.i}
function anchorFromScroll(){var V=R.querySelector('.rx-view'),top=V.getBoundingClientRect().top;var ps=R.querySelectorAll('.rx-cols [data-i]');for(var i=0;i<ps.length;i++){if(ps[i].getBoundingClientRect().bottom>top+20){ST.pi=+ps[i].dataset.i;return}}}
function next(){if(LS.on)lsAuto(false);if(S.mode==='scroll'){var V=R.querySelector('.rx-view');if(V.scrollTop+V.clientHeight>=V.scrollHeight-8)chapterEnd();else V.scrollBy({top:V.clientHeight*.85,behavior:RM?'auto':'smooth'});return}
 if(ST.page<ST.pages-1)setPage(ST.page+1);else chapterEnd()}
function prev(){if(S.mode==='scroll'){var V=R.querySelector('.rx-view');if(V.scrollTop<=4){if(ST.ci>0)goChapter(ST.ci-1,'end')}else V.scrollBy({top:-V.clientHeight*.85,behavior:RM?'auto':'smooth'});return}
 if(ST.page>0)setPage(ST.page-1);else if(ST.ci>0)goChapter(ST.ci-1,'end')}
function goChapter(ci,pi,instant){if(!ST.book)return;ci=Math.max(0,Math.min(ST.book.ch.length-1,ci));ST.ci=ci;ST.end=false;hideOv();renderChapter();ST.page=0;layout(false);
 if(pi==='end'){if(S.mode==='scroll'){var V=R.querySelector('.rx-view');V.scrollTop=V.scrollHeight}else setPage(ST.pages-1,true)}else if(pi)toPara(pi,true);else{if(S.mode==='scroll')R.querySelector('.rx-view').scrollTop=0;setPage(0,true)}
 moodApply();markRead();meta();cast();schedSave();if(LV())LV().chapter(instant)}
function markRead(){}

/* ---------------- meta / progress ---------------- */
function meta(){var b=ST.book;if(!b)return;var nC=b.ch.length,pct=Math.round(((ST.ci+(S.mode==='scroll'?scrollFrac():(ST.pages>1?ST.page/(ST.pages-1):1)*.999))/nC)*100);ST.pct=Math.max(0,Math.min(100,pct));
 R.querySelector('.rx-rng').value=Math.round(ST.pct*10);R.querySelector('.rx-rng').style.setProperty('--v',ST.pct+'%');
 var c=b.ch[ST.ci],rest=0;c.p.forEach(function(p,i){if(i>=ST.pi)rest+=ptext(p).split(/\s+/).length});var mins=Math.max(1,Math.round(rest/230));
 R.querySelector('.rx-m1').textContent=(b.kind==='play'?T('Scene','المشهد'):T('Chapter','الفصل'))+' '+N(ST.ci+1)+' '+T('of','من')+' '+N(nC)+' · '+N(ST.pct)+'%';
 R.querySelector('.rx-m2').textContent=(S.mode==='page'?T('Page','صفحة')+' '+N(ST.page+1)+' / '+N(ST.pages)+' · ':'')+(uiAr()?'متبقٍّ في '+(b.kind==='play'?'المشهد':'الفصل')+' '+(mins===1?'دقيقة':mins===2?'دقيقتان':mins<=10?N(mins)+' دقائق':N(mins)+' دقيقة'):N(mins)+' min left in '+(b.kind==='play'?'scene':'chapter'));
 R.querySelector('.rx-chn').textContent=c.t;var bmOn=bmAll().some(function(x){return x.k===ST.k&&x.ed===ST.ed&&x.ch===ST.ci&&x.p===ST.pi});var bb=R.querySelector('.rx-bmb');bb.classList.toggle('on',bmOn);bb.setAttribute('aria-pressed',bmOn)}
function scrollFrac(){var V=R.querySelector('.rx-view');return V.scrollHeight>V.clientHeight?V.scrollTop/(V.scrollHeight-V.clientHeight):1}
function announce(){var l=R.querySelector('.rx-live');l.textContent=T('Page ','صفحة ')+N(ST.page+1)+T(' of ',' من ')+N(ST.pages)}
function schedSave(){clearTimeout(svT);svT=setTimeout(savePos,400)}
function savePos(){if(!ST.k||!ST.book)return;var p=posAll(),pg=LV()&&LV().pageInfo?LV().pageInfo():null;p[ST.k]={ed:ST.ed,lang:ST.book.lang,ch:ST.ci,p:ST.pi,pct:pg?pg.pct:(ST.pct||0),pg:pg?pg.a:0,pgt:pg?pg.t:0,cht:ST.book.ch[ST.ci].t,n:ST.book.ch.length,t:Date.now(),last:ptext(ST.book.ch[ST.ci].p[ST.pi]||'').slice(0,240)};sv('bayan-rx-pos',p)}

/* ---------------- the closed book ---------------- */
function introShow(k){var old=R.querySelector('.rx-intro');if(old)old.remove();var b=CAT()[k]||{},rtl=b.l==='AR',p=posAll()[k],cont=p&&p.pct>0;
 var d=D.createElement('div');d.className='rx-intro'+(rtl?' rtl':'');d.setAttribute('role','group');d.setAttribute('aria-label',T('Closed book','كتاب مغلق'));
 d.innerHTML='<div class="rx-bk3"><button type="button" class="rx-bk3-b" aria-label="'+esc(T('Open the book','افتح الكتاب'))+'"><span class="rx-bk3-pages" aria-hidden="true"><i>'+fauxText()+'</i></span><span class="rx-bk3-cover" aria-hidden="true"><span class="rx-bk3-front" style="background-image:url('+esc('img/b-'+k+'.jpg')+')"><em></em></span><span class="rx-bk3-back"></span></span></button><span class="rx-bk3-sh" aria-hidden="true"></span></div>'+
 '<div class="rx-intro-tx"><b dir="auto">'+esc(bookTitle(k))+'</b><span dir="auto">'+esc(bookAuthor(k))+'</span><button type="button" class="rx-btn rx-intro-go">'+(cont?T('Continue reading','تابع القراءة')+' · '+N(p.pct)+'%':T('Open the book','افتح الكتاب'))+'</button><small>'+T('or tap the cover','أو اضغط الغلاف')+'</small></div>';
 R.appendChild(d);R.classList.add('rx-closed');var go=function(e){if(e)e.stopPropagation();introOpen()};d.querySelector('.rx-bk3-b').addEventListener('click',go);d.querySelector('.rx-intro-go').addEventListener('click',go);
 setTimeout(function(){var g=d.querySelector('.rx-intro-go');if(g&&d.isConnected)g.focus({preventScroll:true})},RM?0:500)}
function fauxText(){var w=[92,100,96,88,100,74,0,100,94,98,90,100,62,0,96,100,86,100,92,70],h='<em class="rx-fx-h"></em>';w.forEach(function(x){h+=x?'<b style="width:'+x+'%"></b>':'<s></s>'});return h}
function introOpen(){var d=R.querySelector('.rx-intro');if(!d||d.classList.contains('opening'))return;d.classList.add('opening');if(LV()&&LV().bookOpen)LV().bookOpen();
 setTimeout(function(){R.classList.remove('rx-closed');R.classList.add('rx-entering');d.classList.add('gone');setTimeout(function(){R.classList.remove('rx-entering')},1000);setTimeout(function(){d.remove();var V=R.querySelector('.rx-view');if(V)V.focus({preventScroll:true});layout(true)},RM?0:650)},RM?0:1150)}

/* ---------------- bars ---------------- */
function bars(on){if(!R)return;if(R.classList.contains('rx-closed'))on=true;R.classList.toggle('rx-hide',!on);clearTimeout(barT);if(on&&!R.querySelector('.rx-pan:not([hidden])')&&!LS.on)barT=setTimeout(function(){if(!R.querySelector('.rx-pan:not([hidden])')&&!R.querySelector('.rx-sel:not([hidden])'))R.classList.add('rx-hide')},3200)}

/* ---------------- pointer / keyboard ---------------- */
function onPointerUp(e){if(LV()&&LV().dragging())return;var dx=e.clientX-tx0,dy=e.clientY-ty0,dt=Date.now()-tt0,sel=W.getSelection();if(sel&&!sel.isCollapsed)return;
 if(e.target.closest('mark.rx-hl')&&Math.abs(dx)<6&&Math.abs(dy)<6){hlOpen(e.target.closest('mark.rx-hl').dataset.h);return}
 if(S.mode==='page'&&Math.abs(dx)>50&&Math.abs(dx)>Math.abs(dy)*1.4&&dt<700){var fw=(dx<0)!==(ST.book&&ST.book.dir==='rtl');fw?next():prev();return}
 if(Math.abs(dx)<8&&Math.abs(dy)<8&&dt<500){var V=R.querySelector('.rx-view').getBoundingClientRect(),x=(e.clientX-V.left)/V.width;
  if(ST.focus){var pe=e.target.closest('[data-i]');if(pe){focusTo(+pe.dataset.i);return}}
  if(S.mode==='page'&&(x<.22||x>.78)){var fwd=(x>.78)!==(ST.book&&ST.book.dir==='rtl');fwd?next():prev()}else bars(R.classList.contains('rx-hide'))}}
function onKey(e){if(ST.open&&R&&R.classList.contains('rx-closed')&&e.key!=='Escape'){if((e.key==='Enter'||e.key===' ')&&!(e.target&&e.target.tagName==='BUTTON')){e.preventDefault();introOpen()}return}if(!ST.open)return;var t=e.target,typing=t&&(t.tagName==='INPUT'||t.tagName==='TEXTAREA'||t.isContentEditable);
 if(e.key==='Escape'){e.stopImmediatePropagation();e.preventDefault();if(!R.querySelector('.rx-sel').hidden){selHide();return}if(!R.querySelector('.rx-ov').hidden&&!ST.end){hideOv();return}if(!R.querySelector('.rx-pan').hidden){panClose();return}if(R.querySelector('.rx-margin').classList.contains('on')){noteClose();return}close();return}
 if(typing)return;var rtl=ST.book&&ST.book.dir==='rtl';
 if(e.key==='ArrowRight'){e.preventDefault();rtl?prev():next()}else if(e.key==='ArrowLeft'){e.preventDefault();rtl?next():prev()}
 else if(e.key===' '||e.key==='PageDown'){if(e.target.closest&&e.target.closest('button'))return;e.preventDefault();e.shiftKey?prev():next()}else if(e.key==='PageUp'){e.preventDefault();prev()}
 else if(ST.focus&&(e.key==='ArrowDown'||e.key==='j')){e.preventDefault();focusTo(ST.fi+1)}else if(ST.focus&&(e.key==='ArrowUp'||e.key==='k')){e.preventDefault();focusTo(ST.fi-1)}
 else if(!e.metaKey&&!e.ctrlKey&&!e.altKey){var m={t:'toc',f:'focus',l:'listen',m:'mood',a:'aa',b:'bm','/':'search'}[e.key.toLowerCase()];if(m){e.preventDefault();act(m)}}}

/* ---------------- actions ---------------- */
function onClick(e){var b=e.target.closest('[data-a]');if(!b||!R.contains(b))return;act(b.dataset.a,b,e)}
function act(a,b,e){bars(true);
 if(a==='close')return close();if(a==='nextp')return next();if(a==='prevp')return prev();
 if(a==='toc')return panOpen('toc');if(a==='search')return panOpen('search');if(a==='aa')return panOpen('aa');if(a==='mood')return panOpen('mood');if(a==='people')return panOpen('people');if(a==='where')return panOpen('where');if(a==='more')return panOpen('more');
 if(a==='pclose')return panClose();if(a==='focus')return focusToggle();if(a==='bm')return bmToggle();
 if(a==='listen')return LS.on?lsPause():lsStart();if(a==='lpp')return LS.speaking?lsPause():lsResume();if(a==='lstop')return lsStop();if(a==='lnext')return lsSkip(1);if(a==='lprev')return lsSkip(-1);if(a==='lrate'){S.rate=S.rate>=1.25?.8:S.rate<1?1:1.25;saveS();R.querySelector('.rx-rate').textContent=(S.rate===.8?'0.8':S.rate===1.25?'1.25':'1')+'×';if(LS.on){var i=LS.i;lsStop(true);lsPlayFrom(i)}return}
 if(a==='go'){panClose();var ci=+b.dataset.ch,pi=+(b.dataset.p||0);if(b.dataset.ed&&b.dataset.ed!==ST.ed)return switchEd(b.dataset.ed,b.dataset.lang,ci,pi);goChapter(ci,pi);flash(pi);return}
 if(a==='set')return setOpt(b.dataset.k,b.dataset.v);
 if(a==='hlc')return selHL(+b.dataset.c);if(a==='snote')return selNote();if(a==='sexp')return selAsk('explain');if(a==='str')return selAsk('tr');if(a==='swho')return selAsk('who');if(a==='schar')return selAsk('char');if(a==='squote')return selQuote();if(a==='scopy')return selCopy();
 if(a==='nclose')return noteClose();if(a==='nchat')return chatWith(b.dataset.q);if(a==='talk')return talkTo(b.dataset.n);
 if(a==='hdel')return hlDelete(b.dataset.h);if(a==='hsave')return hlSaveNote(b.dataset.h);if(a==='hquote')return quoteCard(b.dataset.t);
 if(a==='bmdel'){var bm=bmAll().filter(function(x){return x.id!==b.dataset.id});sv('bayan-rx-bm',bm);panOpen('toc','bm');meta();return}
 if(a==='tab')return panOpen(b.dataset.p,b.dataset.t);
 if(a==='sndon'){S.sound=!S.sound;saveS();S.sound?auPlay(ST.mood):auStop();panOpen('mood');return}
 if(a==='nextch'){if(ST.ci<ST.book.ch.length-1)goChapter(ST.ci+1,0);else{hideOv();finishBook()}return}
 if(a==='thsave')return thoughtSave();if(a==='cont'){hideOv();return}if(a==='ovx'){hideOv();return}
 if(a==='qdl')return quoteDl();if(a==='qshare')return quoteShare();
 if(a==='uni'){var k=ST.k;close();setTimeout(function(){if(W.openBookChat&&(!W.__cvCtx||!__cvCtx()||__cvCtx().k!==k))openBookChat(k);setTimeout(function(){var u=D.querySelector('[data-u="loc"],.cvx-tabs button');if(W.bayanUniverse)bayanUniverse(b.dataset.t||'loc')},700)},RM?0:300);return}
}
function setOpt(k,v){if(LV()&&LV().set(k,v)){panOpen(R.dataset.pan,R.dataset.tab);return}if(k==='size')S.size=Math.max(14,Math.min(30,S.size+(+v)));else if(k==='lh')S.lh=+v;else if(k==='width')S.width=v;else if(k==='font')S.font=v;else if(k==='theme')S.theme=v;else if(k==='mode')S.mode=v;else if(k==='moodVis')S.moodVis=!S.moodVis;else if(k==='mood'){S.moodPick=v;moodApply()}else if(k==='vol'){S.vol=+v;auVol()}
 else if(k==='side'){S.side=!S.side}else if(k==='ed'){saveS();return switchEd(v,null,0,0,true)}else if(k==='lang'){saveS();return switchEd('ret',v,ST.ci,0)}
 saveS();applyS();var keep=ST.pi;requestAnimationFrame(function(){if(k==='side'||k==='mode')renderChapter();layout(true);toPara(keep,true)});panOpen(R.dataset.pan,R.dataset.tab)}
function switchEd(ed,lang,ci,pi,mapProgress){var frac=ST.book?(ST.ci+.5)/ST.book.ch.length:0;ST.ed=ed;lang=lang||(ed==='ret'?(uiAr()?'ar':'en'):(uiAr()?'ar':'en'));ST.lang=lang;
 load(ST.k,ed,lang,function(b){ST.book=b;applyS();var c=mapProgress?Math.min(b.ch.length-1,Math.floor(frac*b.ch.length)):Math.min(ci||0,b.ch.length-1);goChapter(c,pi||0,true);if(!R.querySelector('.rx-pan').hidden)panOpen(R.dataset.pan,R.dataset.tab)})}

/* ---------------- panels ---------------- */
function panOpen(which,tab){var P=R.querySelector('.rx-pan'),bd=P.querySelector('.rx-pan-bd'),hd=P.querySelector('h3'),h='';R.dataset.pan=which;R.dataset.tab=tab||'';selHide();
 if(which==='more'){hd.textContent=T('More','المزيد');h='<div class="rx-list">'+[['focus',IC.focus,T('Focus mode','وضع التركيز')],['bm',IC.bm,T('Bookmark this page','علّم هذه الصفحة')]].map(function(x){return '<button type="button" class="rx-row" data-a="'+x[0]+'">'+x[1]+'<span>'+x[2]+'</span></button>'}).join('')+'</div>'}
 if(which==='toc'){hd.textContent=T('Contents','المحتويات');tab=tab||'ch';h='<div class="rx-tabs" role="tablist">'+[['ch',T('Chapters','الفصول')],['bm',T('Bookmarks','العلامات')],['nt',T('Highlights & notes','التظليلات والملاحظات')]].concat(LV()?[['sky',T('Constellation','الكوكبة')]]:[]).map(function(x){return '<button type="button" role="tab" aria-selected="'+(tab===x[0])+'" data-a="tab" data-p="toc" data-t="'+x[0]+'">'+x[1]+'</button>'}).join('')+'</div>';
  if(tab==='ch'){var pp=posAll()[ST.k];h+='<ol class="rx-toc">'+ST.book.ch.map(function(c,i){var cur=i===ST.ci;return '<li><button type="button" data-a="go" data-ch="'+i+'" class="'+(cur?'cur':'')+(i<ST.ci?' done':'')+'"'+(cur?' aria-current="true"':'')+'><i>'+N(i+1)+'</i><span dir="auto">'+esc(c.t)+'</span>'+(cur?'<em>'+T('You are here','أنت هنا')+'</em>':i<ST.ci?IC.check:'')+'</button></li>'}).join('')+'</ol>'}
  if(tab==='bm'){var bms=bmAll().filter(function(x){return x.k===ST.k});h+=bms.length?'<div class="rx-list">'+bms.map(function(x){return '<div class="rx-card"><button type="button" class="rx-cb" data-a="go" data-ch="'+x.ch+'" data-p="'+x.p+'" data-ed="'+x.ed+'" data-lang="'+(x.lang||'')+'"><small dir="auto">'+esc(x.cht)+'</small><span dir="auto">'+esc(x.tx)+'</span></button><button type="button" class="rx-ib" data-a="bmdel" data-id="'+x.id+'" aria-label="'+T('Remove bookmark','إزالة العلامة')+'">'+IC.trash+'</button></div>'}).join('')+'</div>':'<p class="rx-empty">'+T('No bookmarks yet. Tap the bookmark icon (or press B) to keep your place.','لا توجد علامات بعد. اضغط أيقونة العلامة (أو B) لتحفظ مكانك.')+'</p>'}
  if(tab==='sky'&&LV()){h+=LV().skyHTML()}
  if(tab==='nt'){var hs=hlAll().filter(function(x){return x.k===ST.k}).sort(function(a,b){return a.ch-b.ch||a.p-b.p});h+=hs.length?'<div class="rx-list">'+hs.map(function(x){return '<div class="rx-card c'+x.c+'"><button type="button" class="rx-cb" data-a="go" data-ch="'+x.ch+'" data-p="'+x.p+'" data-ed="'+x.ed+'" data-lang="'+x.lang+'"><small dir="auto">'+esc(x.cht||'')+(x.kind==='th'?' · '+T('Thought','تأمّل'):'')+'</small><span dir="auto" class="rx-q">'+esc(x.tx)+'</span>'+(x.n?'<em dir="auto">'+esc(x.n)+'</em>':'')+'</button><button type="button" class="rx-ib" data-a="hdel" data-h="'+x.id+'" aria-label="'+T('Delete','حذف')+'">'+IC.trash+'</button></div>'}).join('')+'</div>':'<p class="rx-empty">'+T('Select any words to highlight them, add a note, or ask '+brand()+' about them.','حدّد أي كلمات لتظليلها أو إضافة ملاحظة أو سؤال '+brand()+' عنها.')+'</p>'}}
 if(which==='search'){hd.textContent=T('Search in this book','ابحث في هذا الكتاب');h='<div class="rx-sbox">'+IC.search+'<input type="search" class="rx-sq" dir="auto" placeholder="'+T('Words, names, places…','كلمات، أسماء، أماكن…')+'" aria-label="'+T('Search in this book','ابحث في هذا الكتاب')+'"></div><div class="rx-sres" role="list"></div>'}
 if(which==='aa'){hd.textContent=T('Reading settings','إعدادات القراءة');var eds=edsFor(ST.k);
  h=(LV()?LV().settingsHTML():'')+'<div class="rx-set"><b>'+T('Theme','السمة')+'</b><div class="rx-sw">'+[['day',T('Day','نهار')],['paper',T('Parchment','رقّ')],['night',T('Night','ليل')],['black',T('Black','أسود')]].map(function(x){return '<button type="button" data-a="set" data-k="theme" data-v="'+x[0]+'" class="th-'+x[0]+(S.theme===x[0]?' on':'')+'" aria-pressed="'+(S.theme===x[0])+'"><i>Aa</i><span>'+x[1]+'</span></button>'}).join('')+'</div></div>'+
  '<div class="rx-set"><b>'+T('Text size','حجم النص')+'</b><div class="rx-sz"><button type="button" data-a="set" data-k="size" data-v="-1" aria-label="'+T('Smaller','أصغر')+'">A−</button><span>'+N(S.size)+'</span><button type="button" data-a="set" data-k="size" data-v="1" aria-label="'+T('Larger','أكبر')+'">A+</button></div></div>'+
  seg(T('Line spacing','تباعد الأسطر'),'lh',[[1.5,T('Compact','متقارب')],[1.7,T('Normal','عادي')],[1.95,T('Airy','واسع')]],S.lh)+
  seg(T('Margins','الهوامش'),'width',[['wide',T('Narrow','ضيقة')],['normal',T('Normal','عادية')],['narrow',T('Wide','واسعة')]],S.width)+
  seg(T('Font','الخط'),'font',[['serif',T('Book serif','خط الكتب')],['sans',T('Clean sans','خط حديث')],['naskh','Naskh'],['read',T('Easy read','سهل القراءة')]],S.font)+
  seg(T('Page turning','تقليب الصفحات'),'mode',[['page',T('Pages','صفحات')],['scroll',T('Scroll','تمرير')]],S.mode)+
  (eds.length>1?seg(T('Edition','النسخة'),'ed',eds.map(function(e){return [e,edName(e)]}),ST.ed):'')+
  (ST.ed==='ret'?seg(T('Language','اللغة'),'lang',[['en','English'],['ar','العربية']],ST.book.lang)+'<div class="rx-set"><label class="rx-tg"><span>'+T('Side by side: English and Arabic','جنبًا إلى جنب: العربية والإنجليزية')+'</span><button type="button" role="switch" aria-checked="'+!!S.side+'" data-a="set" data-k="side" class="rx-sw2"><i></i></button></label></div>':'')+
  (ST.ed==='orig'&&ST.book.sample?'<p class="rx-src">'+esc(T('Sample text: ','نص نموذجي: ')+ST.book.sample.t+' — '+ST.book.sample.a+' · '+(ST.book.src||''))+'</p>':ST.ed==='orig'?'<p class="rx-src">'+esc((ST.book.src||'')+(ST.book.trn?' · '+T('Translated by ','ترجمة ')+ST.book.trn:''))+' · '+T('Public domain','ملكية عامة')+'</p>':ST.ed==='sum'?'<p class="rx-src">'+T('The full text of this book isn’t available to read here yet. You’re reading '+brand()+'’s summary.','النص الكامل لهذا الكتاب غير متاح للقراءة هنا بعد. أنت تقرأ ملخص '+brand()+'.')+'</p>':'<p class="rx-src">'+T(brand()+' retelling: a short, faithful retelling in English and Arabic, not the original text.','رواية '+brand()+': إعادة سرد قصيرة وأمينة بالعربية والإنجليزية، وليست النص الأصلي.')+'</p>')}
 if(which==='mood'){hd.textContent=T('Scene mood','أجواء المشهد');var m=MOODS[ST.mood]||MOODS.quiet;
  h='<div class="rx-moodnow" style="--c1:'+m.c1+';--c2:'+m.c2+'"><small>'+T('Now','الآن')+'</small><b>'+esc(T(m.n[0],m.n[1]))+'</b><span>'+(S.moodPick==='auto'?T('Picked from this chapter','مختارة من هذا الفصل'):T('Chosen by you','اخترتها أنت'))+'</span></div>'+
  '<div class="rx-set"><label class="rx-tg"><span>'+T('Show the mood (soft colours)','أظهر الأجواء (ألوان هادئة)')+'</span><button type="button" role="switch" aria-checked="'+!!S.moodVis+'" data-a="set" data-k="moodVis" class="rx-sw2"><i></i></button></label></div>'+
  '<div class="rx-set"><label class="rx-tg"><span>'+T('Ambient sound','صوت الأجواء')+'</span><button type="button" role="switch" aria-checked="'+!!S.sound+'" data-a="sndon" class="rx-sw2"><i></i></button></label>'+(S.sound?'<div class="rx-vol">'+IC.vol+'<input type="range" min="0" max="1" step="0.05" value="'+S.vol+'" class="rx-volr" aria-label="'+T('Volume','الصوت')+'"></div>':'')+'</div>'+
  '<div class="rx-set"><b>'+T('Mood','الأجواء')+'</b><div class="rx-chips"><button type="button" data-a="set" data-k="mood" data-v="auto" class="'+(S.moodPick==='auto'?'on':'')+'">'+T('Auto','تلقائي')+'</button>'+Object.keys(MOODS).map(function(k){return '<button type="button" data-a="set" data-k="mood" data-v="'+k+'" class="'+(S.moodPick===k?'on':'')+'" style="--c1:'+MOODS[k].c1+'"><i></i>'+esc(T(MOODS[k].n[0],MOODS[k].n[1]))+'</button>'}).join('')+'</div></div>'}
 if(which==='people'){hd.textContent=T('Who’s in this scene','من في هذا المشهد');var ppl=scenePeople(true);
  h=ppl.length?'<div class="rx-list">'+ppl.map(function(c){return '<div class="rx-person"><span class="rx-av">'+av(c)+'</span><div><b dir="auto">'+esc(c[0])+'</b><small dir="auto">'+esc(c[1]||'')+'</small><p dir="auto">'+esc(c[2]||'')+'</p></div><button type="button" class="rx-btn2" data-a="talk" data-n="'+esc(c[0])+'">'+IC.chat+'<span>'+T('Talk','تحدّث')+'</span></button></div>'}).join('')+'</div>':'<p class="rx-empty">'+T('No characters from '+brand()+'’s guide appear on this page.','لا تظهر في هذه الصفحة شخصيات من دليل '+brand()+'.')+'</p>'}
 if(which==='where'){hd.textContent=T('Where am I','أين أنا');h=whereHTML()}
 bd.innerHTML=h;if(LV())LV().skyStart();P.hidden=false;R.classList.add('rx-pan-open');void P.offsetWidth;P.classList.add('go');bars(true);
 R.querySelectorAll('.rx-tools [data-a]').forEach(function(x){x.classList.toggle('on',x.dataset.a===which)});
 var f=bd.querySelector('.rx-sq');if(f){f.focus();f.value=ST.sq||'';if(ST.sq)doSearch(ST.sq)}else{var ff=bd.querySelector('[aria-selected="true"],button.on,button');if(ff&&innerWidth>700)ff.focus({preventScroll:true})}
 var cur=bd.querySelector('.rx-toc .cur');if(cur)cur.scrollIntoView({block:'center'})}
function seg(label,k,opts,cur){return '<div class="rx-set"><b>'+label+'</b><div class="rx-seg" role="radiogroup" aria-label="'+esc(label)+'">'+opts.map(function(o){var on=String(o[0])===String(cur);return '<button type="button" role="radio" aria-checked="'+on+'" data-a="set" data-k="'+k+'" data-v="'+o[0]+'" class="'+(on?'on':'')+'">'+esc(o[1])+'</button>'}).join('')+'</div></div>'}
function panClose(){var P=R.querySelector('.rx-pan');if(P.hidden)return;P.classList.remove('go');R.classList.remove('rx-pan-open');R.querySelectorAll('.rx-tools [data-a]').forEach(function(x){x.classList.remove('on')});setTimeout(function(){P.hidden=true},RM?0:260);R.querySelector('.rx-view').focus({preventScroll:true});bars(true)}
function onInput(e){if(e.target.classList.contains('rx-sq')){clearTimeout(ST.sqT);var v=e.target.value;ST.sqT=setTimeout(function(){doSearch(v)},180)}if(e.target.classList.contains('rx-volr')){S.vol=+e.target.value;auVol();saveS()}}
function onChange(){}
function doSearch(q){ST.sq=q;var box=R.querySelector('.rx-sres');if(!box)return;q=(q||'').trim().toLowerCase();if(q.length<2){box.innerHTML='';return}var out=[],n=0;
 ST.book.ch.forEach(function(c,ci){c.p.forEach(function(p,pi){var t=ptext(p),i=t.toLowerCase().indexOf(q);if(i>-1){n++;if(out.length<80)out.push({ci:ci,pi:pi,s:t.slice(Math.max(0,i-60),i),m:t.slice(i,i+q.length),e:t.slice(i+q.length,i+q.length+80),pre:i>60})}})});
 box.innerHTML='<p class="rx-cnt">'+(n?N(n)+' '+T(n===1?'result':'results',n===1?'نتيجة':'نتائج'):T('No results','لا نتائج'))+'</p>'+out.map(function(r){return '<button type="button" role="listitem" class="rx-res" data-a="go" data-ch="'+r.ci+'" data-p="'+r.pi+'"><small dir="auto">'+esc(ST.book.ch[r.ci].t)+'</small><span dir="auto">'+(r.pre?'…':'')+esc(r.s)+'<mark>'+esc(r.m)+'</mark>'+esc(r.e)+'…</span></button>'}).join('')}
function flash(pi){setTimeout(function(){var el=R.querySelector('.rx-cols [data-i="'+pi+'"]');if(el){el.classList.add('rx-flash');setTimeout(function(){el.classList.remove('rx-flash')},1600)}},120)}

/* ---------------- bookmarks ---------------- */
function bmToggle(){var all=bmAll(),i=all.findIndex(function(x){return x.k===ST.k&&x.ed===ST.ed&&x.ch===ST.ci&&x.p===ST.pi});if(i>-1){all.splice(i,1);toast(T('Bookmark removed','أُزيلت العلامة'))}else{all.push({id:'b'+Date.now(),k:ST.k,ed:ST.ed,lang:ST.book.lang,ch:ST.ci,p:ST.pi,cht:ST.book.ch[ST.ci].t,tx:ptext(ST.book.ch[ST.ci].p[ST.pi]||'').slice(0,140),t:Date.now()});toast(T('Page bookmarked','تم تعليم الصفحة'))}sv('bayan-rx-bm',all);meta()}
function toast(m){var t=D.createElement('div');t.className='rx-toast';t.textContent=m;R.appendChild(t);requestAnimationFrame(function(){t.classList.add('on')});setTimeout(function(){t.classList.remove('on');setTimeout(function(){t.remove()},300)},1800);R.querySelector('.rx-live').textContent=m}

/* ---------------- selection → highlight / ask ---------------- */
function selInfo(){var s=W.getSelection();if(!s||s.isCollapsed||!s.rangeCount)return null;var r=s.getRangeAt(0),C=R.querySelector('.rx-cols');if(!C.contains(r.commonAncestorContainer)&&!C.contains(r.startContainer))return null;
 var pe=(r.startContainer.nodeType===1?r.startContainer:r.startContainer.parentNode).closest('[data-i]');if(!pe)return null;var pend=(r.endContainer.nodeType===1?r.endContainer:r.endContainer.parentNode).closest('[data-i]');
 function off(node,o){var w=D.createTreeWalker(pe,NodeFilter.SHOW_TEXT),n,c=0;while((n=w.nextNode())){if(n===node)return c+o;c+=n.nodeValue.length}return c}
 var s0=off(r.startContainer.nodeType===3?r.startContainer:firstText(r.startContainer,r.startOffset),r.startContainer.nodeType===3?r.startOffset:0),e0=pend===pe?off(r.endContainer.nodeType===3?r.endContainer:firstText(r.endContainer,r.endOffset),r.endContainer.nodeType===3?r.endOffset:0):pe.textContent.length;
 var txt=pe.textContent.slice(s0,e0);if(!txt.trim())return null;var lead=txt.length-txt.replace(/^\s+/,'').length,trail=txt.length-txt.replace(/\s+$/,'').length;s0+=lead;e0-=trail;
 return {p:+pe.dataset.i,s:s0,e:e0,tx:pe.textContent.slice(s0,e0),rect:r.getBoundingClientRect()}}
function firstText(node,o){var c=node.childNodes[o]||node;var w=D.createTreeWalker(c,NodeFilter.SHOW_TEXT);return w.nextNode()||c}
function selCheck(){if(!ST.open)return;var si=selInfo();if(!si){selHide();return}ST.sel=si;var B=R.querySelector('.rx-sel');
 B.innerHTML='<div class="rx-sc">'+[1,2,3,4].map(function(c){return '<button type="button" class="rx-dot c'+c+'" data-a="hlc" data-c="'+c+'" aria-label="'+T('Highlight','تظليل')+' '+N(c)+'"></button>'}).join('')+'</div><span class="rx-div"></span>'+
 [['snote',IC.note,T('Note','ملاحظة')],['scopy',IC.copy,T('Copy','نسخ')]].map(function(x){return '<button type="button" class="rx-sb" data-a="'+x[0]+'">'+x[1]+'<span>'+x[2]+'</span></button>'}).join('');
 B.hidden=false;var mob=innerWidth<700;if(!mob){var r=si.rect,bw=B.offsetWidth,x=Math.max(12,Math.min(innerWidth-bw-12,r.left+r.width/2-bw/2)),y=r.top-B.offsetHeight-12;if(y<70)y=r.bottom+12;B.style.left=x+'px';B.style.top=y+'px'}else{B.style.left='';B.style.top=''}B.classList.add('go');bars(true)}
function selHide(){var B=R&&R.querySelector('.rx-sel');if(B&&!B.hidden){B.hidden=true;B.classList.remove('go')}}
function selClear(){try{W.getSelection().removeAllRanges()}catch(e){}selHide()}
function hlAdd(si,c,note){var all=hlAll(),h={id:'h'+Date.now()+Math.floor(Math.random()*99),k:ST.k,ed:ST.ed,lang:ST.book.lang,ch:ST.ci,p:si.p,s:si.s,e:si.e,c:c,n:note||'',tx:si.tx,cht:ST.book.ch[ST.ci].t,t:Date.now()};
 all=all.filter(function(x){return !(x.k===h.k&&x.ed===h.ed&&x.lang===h.lang&&x.ch===h.ch&&x.p===h.p&&x.s<h.e&&x.e>h.s)});all.push(h);sv('bayan-rx-hl',all);return h}
function rerenderKeep(){var pg=ST.page,pi=ST.pi,st=R.querySelector('.rx-view').scrollTop;renderChapter();layout(false);if(S.mode==='scroll')R.querySelector('.rx-view').scrollTop=st;else{ST.pi=pi;setPage(pg,true,true)}}
function selHL(c){var si=ST.sel;if(!si)return;hlAdd(si,c);selClear();rerenderKeep();toast(T('Highlighted · saved to My Library','تم التظليل · حُفظ في مكتبتي'))}
function selNote(){var si=ST.sel;if(!si)return;var h=hlAdd(si,1,'');selClear();rerenderKeep();hlOpen(h.id,true)}
function selCopy(){var si=ST.sel;if(!si)return;try{navigator.clipboard.writeText('“'+si.tx+'” — '+bookTitle(ST.k))}catch(e){}selClear();toast(T('Copied','تم النسخ'))}
function hlOpen(id,edit){var h=hlAll().filter(function(x){return x.id===id})[0];if(!h)return;noteShow(T('Your highlight','تظليلك'),'<blockquote dir="auto" class="c'+h.c+'">'+esc(h.tx)+'</blockquote><label class="rx-nl"><span>'+T('Note','ملاحظة')+'</span><textarea dir="auto" class="rx-nt" rows="3" placeholder="'+T('Write a thought…','اكتب فكرة…')+'">'+esc(h.n||'')+'</textarea></label>',
 '<button type="button" class="rx-btn" data-a="hsave" data-h="'+h.id+'">'+T('Save note','احفظ الملاحظة')+'</button><button type="button" class="rx-lnk" data-a="hdel" data-h="'+h.id+'">'+IC.trash+'<span>'+T('Remove','إزالة')+'</span></button>',h.p);
 if(edit){var ta=R.querySelector('.rx-nt');if(ta)ta.focus()}}
function hlSaveNote(id){var ta=R.querySelector('.rx-nt'),all=hlAll();all.forEach(function(x){if(x.id===id)x.n=ta?ta.value.trim():''});sv('bayan-rx-hl',all);noteClose();rerenderKeep();toast(T('Note saved','حُفظت الملاحظة'))}
function hlDelete(id){sv('bayan-rx-hl',hlAll().filter(function(x){return x.id!==id}));noteClose();rerenderKeep();if(!R.querySelector('.rx-pan').hidden&&R.dataset.pan==='toc')panOpen('toc','nt');toast(T('Removed','أُزيل'))}

/* ---------------- Ask the margin ---------------- */
function retFor(ci){if(ST.book&&ST.book.sample)return null;var RD=W.__RDATA&&W.__RDATA[ST.k];if(!RD)return null;var i=Math.min(RD.length-1,Math.floor((ci+.5)/ST.book.ch.length*RD.length));return RD[i]}
function people(){if(ST.book&&ST.book.sample)return [];var C=W.__CHR&&W.__CHR[ST.k];return C||[]}
function findPeople(text){var t=(text||'').toLowerCase(),fq={};people().forEach(function(c){String(c[0]).toLowerCase().split(/[\s\-]+/).forEach(function(w){fq[w]=(fq[w]||0)+1})});return people().filter(function(c){var n=String(c[0]).toLowerCase(),parts=n.split(/[\s\-]+/).filter(function(w){return w.length>3&&fq[w]===1&&!/^(the|lady|king|prince|count|countess|princess|al|bin|ibn|sir|witches)$/.test(w)});return t.indexOf(n)>-1||parts.some(function(w){return new RegExp('\\b'+w.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'\\b').test(t)})})}
function selAsk(kind){var si=ST.sel;if(!si)return;selClear();var tx=si.tx,one=tx.trim().split(/\s+/).length<=3,w=tx.trim().toLowerCase().replace(/[^a-z'\-\s]/g,'').trim(),ar=uiAr(),h='',acts='';
 if(kind==='explain'){var g=GL[w];if(g)h='<p class="rx-term"><b dir="auto">'+esc(tx.trim())+'</b> — '+esc(ar?g[1]:g[0])+'</p>'+(ar?'':'<p class="rx-tra" dir="rtl">'+esc(g[1])+'</p>');
  var rt=retFor(ST.ci);if(rt)h+='<h4>'+T('What’s happening here','ماذا يحدث هنا')+'</h4><p dir="auto">'+esc(ar?rt[3]:rt[1])+'</p>';
  else if(!ST.book.sample){var sb=(W.bayanSummaryText?bayanSummaryText(ST.k):'').split(/\n\s*\n/);var pick=sb[Math.min(sb.length-1,1+Math.floor(ST.ci/ST.book.ch.length*(sb.length-2)))]||'';if(pick)h+='<h4>'+T('In the story so far','في القصة حتى الآن')+'</h4><p dir="auto">'+esc(pick.split('\n').slice(-1)[0])+'</p>'}
  if(!h)h='<p>'+T('There’s no note for this passage yet.','لا توجد ملاحظة لهذا المقطع بعد.')+'</p>';
  noteShow(T('Explain','اشرح'),'<blockquote dir="auto">'+esc(tx)+'</blockquote>'+h,'<button type="button" class="rx-btn2" data-a="nchat" data-q="'+esc((ar?'اشرح لي هذا المقطع: ':'Explain this passage: ')+'“'+tx.slice(0,300)+'”')+'">'+IC.chat+'<span>'+T('Ask '+brand()+' more','اسأل '+brand()+' أكثر')+'</span></button>',si.p);return}
 if(kind==='tr'){var cP=ST.book.ch[ST.ci];if(ST.ed==='ret'&&cP.alt){h='<p dir="'+(ST.book.dir==='rtl'?'ltr':'rtl')+'">'+esc(cP.alt.p[0])+'</p><p class="rx-src">'+T('The matching paragraph in the other language.','الفقرة المقابلة باللغة الأخرى.')+'</p>'}
  else{var g2=GL[w];if(g2&&one)h='<p class="rx-term"><b>'+esc(tx.trim())+'</b> → <span dir="rtl">'+esc(g2[1])+'</span></p>';var rt2=retFor(ST.ci);if(rt2)h+='<h4>'+T('This part, in Arabic','هذا الجزء بالعربية')+'</h4><p dir="rtl">'+esc(rt2[3])+'</p><p class="rx-src">'+T('From '+brand()+'’s Arabic retelling of this part, not a line-by-line translation.','من رواية '+brand()+' العربية لهذا الجزء، وليست ترجمة سطرًا بسطر.')+'</p>';
   if(!h)h='<p>'+T('A translation of this passage isn’t available yet. Ask '+brand()+' to translate it.','ترجمة هذا المقطع غير متاحة بعد. اطلب من '+brand()+' ترجمته.')+'</p>'}
  noteShow(T('Translate','ترجم'),'<blockquote dir="auto">'+esc(tx)+'</blockquote>'+h,'<button type="button" class="rx-btn2" data-a="nchat" data-q="'+esc((ar?'ترجم إلى العربية: ':'Translate into Arabic: ')+'“'+tx.slice(0,300)+'”')+'">'+IC.chat+'<span>'+T('Ask '+brand(),'اسأل '+brand())+'</span></button>',si.p);return}
 var found=findPeople(tx);if(!found.length&&kind==='char')found=scenePeople();
 if(kind==='who'){if(found.length){h=found.slice(0,3).map(function(c){return '<div class="rx-person"><span class="rx-av">'+av(c)+'</span><div><b dir="auto">'+esc(c[0])+'</b><small dir="auto">'+esc(c[1]||'')+'</small><p dir="auto">'+esc(c[2]||'')+'</p></div><button type="button" class="rx-btn2" data-a="talk" data-n="'+esc(c[0])+'">'+IC.chat+'<span>'+T('Talk','تحدّث')+'</span></button></div>'}).join('')}
  else h='<p>'+T('No one by that name is in '+brand()+'’s guide to this book.','لا يوجد بهذا الاسم أحد في دليل '+brand()+' لهذا الكتاب.')+'</p>';noteShow(T('Who is this?','من هذا؟'),'<blockquote dir="auto">'+esc(tx)+'</blockquote>'+h,'',si.p);return}
 if(kind==='char'){if(!found.length){noteShow(T('Ask the character','اسأل الشخصية'),'<p>'+T('No character from '+brand()+'’s guide is on this page yet.','لا توجد في هذه الصفحة شخصية من دليل '+brand()+' بعد.')+'</p>','',si.p);return}
  noteShow(T('Ask the character','اسأل الشخصية'),'<blockquote dir="auto">'+esc(tx)+'</blockquote><p>'+T('Who would you like to ask about this line?','من تريد أن تسأله عن هذا السطر؟')+'</p>'+found.slice(0,4).map(function(c){return '<button type="button" class="rx-person rx-pb" data-a="talk" data-n="'+esc(c[0])+'"><span class="rx-av">'+av(c)+'</span><div><b dir="auto">'+esc(c[0])+'</b><small dir="auto">'+esc(c[1]||'')+'</small></div>'+IC.chat+'</button>'}).join(''),'',si.p);ST.askLine=tx}}
function noteShow(title,body,actions,pi){var M=R.querySelector('.rx-margin');M.innerHTML='<div class="rx-note" role="dialog" aria-label="'+esc(title)+'"><div class="rx-nh">'+IC.spark+'<b>'+esc(title)+'</b><button type="button" class="rx-ib" data-a="nclose" aria-label="'+T('Close','إغلاق')+'">'+IC.x+'</button></div><div class="rx-nb">'+body+'</div>'+(actions?'<div class="rx-na">'+actions+'</div>':'')+'</div>';
 var el=R.querySelector('.rx-cols [data-i="'+pi+'"]'),st=R.querySelector('.rx-stage').getBoundingClientRect();if(el&&innerWidth>=1100){var r=el.getBoundingClientRect();M.style.setProperty('--y',Math.max(12,Math.min(st.height-320,r.top-st.top))+'px')}else M.style.removeProperty('--y');
 M.classList.add('on');R.classList.add('rx-noting');bars(true);var f=M.querySelector('.rx-note');f.setAttribute('tabindex','-1');f.focus({preventScroll:true})}
function noteClose(){var M=R.querySelector('.rx-margin');M.classList.remove('on');R.classList.remove('rx-noting');setTimeout(function(){if(!M.classList.contains('on'))M.innerHTML=''},300)}
function chatWith(q){var k=ST.k;close();setTimeout(function(){var go=function(){if(W.__cvSend)__cvSend(q)};if(W.openBookChat&&!(W.__cvCtx&&__cvCtx()&&__cvCtx().k===k)){openBookChat(k);setTimeout(go,1200)}else go()},RM?0:320)}
function talkTo(n){var k=ST.k,line=ST.askLine;close();setTimeout(function(){var go=function(){if(W.bayanTalkTo)bayanTalkTo(n);if(line&&W.__duoAsk)setTimeout(function(){__duoAsk(line)},900)};if(W.openBookChat&&!(W.__cvCtx&&__cvCtx()&&__cvCtx().k===k)){openBookChat(k);setTimeout(go,1300)}else go()},RM?0:320);ST.askLine=null}
function av(c){return c[3]?'<img alt="" src="img/'+c[3]+'.jpg">':'<i>'+esc(String(c[0]).replace(/^(the|al-|ال)\s*/i,'').trim().charAt(0))+'</i>'}

/* ---------------- who's in this scene ---------------- */
function pageText(){return visibleParas().map(function(e){return e.textContent}).join(' ')}
function scenePeople(wide){var t=S.mode==='scroll'?pageText():pageText();var f=findPeople(t);if(!f.length&&wide)f=findPeople(ST.book.ch[ST.ci].p.map(ptext).join(' '));return f}
function cast(){var c=R&&R.querySelector('.rx-cast');if(!c||!ST.book)return;var ps=scenePeople().slice(0,5);c.innerHTML=ps.map(function(p){return '<button type="button" class="rx-castb" data-a="talk" data-n="'+esc(p[0])+'" title="'+esc(T('Talk to ','تحدّث مع ')+p[0])+'"><span class="rx-av">'+av(p)+'</span><span dir="auto">'+esc(p[0])+'</span></button>'}).join('');c.classList.toggle('on',!!ps.length)}

/* ---------------- where am I (map + timeline) ---------------- */
function whereHTML(){if(ST.book.sample)return '<p class="rx-empty">'+T('You’re reading sample text, so there’s no place on this book’s map to show yet.','أنت تقرأ نصًا نموذجيًا، لذا لا يوجد مكان على خريطة هذا الكتاب لعرضه بعد.')+'</p>';var U=W.__UNI&&W.__UNI[ST.k],h='';var spo=false;try{spo=localStorage.getItem('bayan-spo')==='1'}catch(e){}
 var chText=ST.book.ch[ST.ci].p.map(ptext).join(' ').toLowerCase()+' '+String(ST.book.ch[ST.ci].s||'').toLowerCase()+' '+ST.book.ch[ST.ci].t.toLowerCase();
 if(U&&U.loc&&U.loc.length){var hit=U.loc.map(function(l,i){var ws=String(l[0]).toLowerCase().replace(/^the\s+/,'').split(/[\s,]+/).filter(function(w){return w.length>3});var sc=ws.reduce(function(a,w){return a+(chText.split(w).length-1)},0);return {l:l,i:i,sc:sc}}).sort(function(a,b){return b.sc-a.sc});
  var cur=hit[0]&&hit[0].sc>0?hit[0]:null;h+='<h4>'+T('On the map','على الخريطة')+'</h4>';
  h+='<div class="rx-locs">'+U.loc.map(function(l,i){var on=cur&&cur.i===i;return '<div class="rx-loc'+(on?' on':'')+'"><img alt="" src="img/'+esc(l[2])+'.jpg"><div><b dir="auto">'+esc(l[0])+'</b><small dir="auto">'+esc(l[1])+'</small>'+(on?'<em>'+IC.where+T('You are here','أنت هنا')+'</em>':'')+'</div></div>'}).join('')+'</div>';if(!cur)h+='<p class="rx-src">'+T('This chapter doesn’t name a place from the map.','هذا الفصل لا يذكر مكانًا من الخريطة.')+'</p>'}
 var ev=U&&(U.ev||U.time);if(ev&&ev.length){var idx=Math.min(ev.length-1,Math.floor((ST.ci+ (ST.pages>1?ST.page/ST.pages:0))/ST.book.ch.length*ev.length));
  h+='<h4>'+T('On the timeline','على الخط الزمني')+'</h4><ol class="rx-tl">'+ev.map(function(e,i){var fut=i>idx,lock=fut&&spo;return '<li class="'+(i<idx?'past':i===idx?'now':'fut')+'"><i></i><div><b dir="auto">'+(lock?T('Locked until you read on','مخفي حتى تكمل القراءة'):esc(e[0]))+'</b>'+(i===idx?'<em>'+T('You are here','أنت هنا')+'</em>':'')+(lock?'':'<small dir="auto">'+esc(e[1]||'')+'</small>')+'</div></li>'}).join('')+'</ol>'+(spo?'':'<p class="rx-src">'+T('Spoiler free is off, so later moments are shown.','وضع «بدون حرق» متوقف، لذا تظهر اللحظات اللاحقة.')+'</p>')}
 if(!h)h='<p class="rx-empty">'+T('There’s no map or timeline for this book yet.','لا توجد خريطة أو خط زمني لهذا الكتاب بعد.')+'</p>';else h+='<button type="button" class="rx-btn2 rx-wide" data-a="uni" data-t="loc">'+IC.where+'<span>'+T('Open Explore the Universe','افتح استكشف العالم')+'</span></button>';return h}

/* ---------------- focus mode + ruler ---------------- */
function focusToggle(){if(LV()&&LV().set('focus'))return;ST.focus=!ST.focus;R.classList.toggle('rx-focus',ST.focus);var b=R.querySelector('[data-a="focus"]');if(b)b.setAttribute('aria-pressed',ST.focus);if(ST.focus)focusTo(firstOnPage(),true);else R.querySelectorAll('.rx-cols .fx').forEach(function(e){e.classList.remove('fx')});toast(ST.focus?T('Focus mode on · tap a paragraph or use ↑ ↓','وضع التركيز يعمل · اضغط فقرة أو استخدم ↑ ↓'):T('Focus mode off','وضع التركيز متوقف'));if(!R.querySelector('.rx-pan').hidden)panClose()}
function focusTo(i,noturn){var ps=R.querySelectorAll('.rx-cols [data-i]');if(!ps.length)return;var max=+ps[ps.length-1].dataset.i;if(i>max){if(!noturn)next();return}i=Math.max(0,i);ST.fi=i;R.querySelectorAll('.rx-cols .fx').forEach(function(e){e.classList.remove('fx')});var el=R.querySelector('.rx-cols [data-i="'+i+'"]');if(!el)return;el.classList.add('fx');
 if(!noturn){if(S.mode==='page'){var pg=paraPage(i);if(pg!==ST.page)setPage(pg,false,true)}else el.scrollIntoView({block:'center',behavior:RM?'auto':'smooth'})}}
function ruler(y){var r=R.querySelector('.rx-ruler');if(!ST.focus||innerWidth<900){r.classList.remove('on');return}r.classList.add('on');r.style.transform='translateY('+(y-R.querySelector('.rx-stage').getBoundingClientRect().top-18)+'px)'}

/* ---------------- mood ---------------- */
function moodApply(){var t=ST.book.ch[ST.ci].p.slice(0,80).map(ptext).join(' ')+' '+ST.book.ch[ST.ci].t+' '+(ST.book.ch[ST.ci].s||'');var m=moodFor(t,ST.k);ST.mood=m;var M=MOODS[m];R.style.setProperty('--m1',M.c1);R.style.setProperty('--m2',M.c2);R.dataset.fx=M.fx;if(S.sound)auPlay(m)}

/* ---------------- read & listen ---------------- */
var LS={on:false,speaking:false,i:0,sents:[],si:0,auto:false};
function voiceFor(lang){var vs=speechSynthesis.getVoices(),pre=lang==='ar'?'ar':'en';return vs.filter(function(v){return v.lang&&v.lang.toLowerCase().indexOf(pre)===0&&/natural|neural|premium|enhanced/i.test(v.name)})[0]||vs.filter(function(v){return v.lang&&v.lang.toLowerCase().indexOf(pre)===0})[0]||null}
function splitS(t){var out=[],re=/[^.!?؟…\n]+[.!?؟…]*["”’»]?\s*|\n/g,m,at=0;while((m=re.exec(t))){if(!m[0].trim()){continue}out.push({s:m.index,e:m.index+m[0].length,t:m[0]})}return out.length?out:[{s:0,e:t.length,t:t}]}
function lsStart(){if(!('speechSynthesis' in W)){toast(T('Listening isn’t supported in this browser','الاستماع غير مدعوم في هذا المتصفح'));return}LS.on=true;R.classList.add('rx-listening');R.querySelector('.rx-player').hidden=false;R.querySelector('.rx-rate').textContent=(S.rate===.8?'0.8':S.rate===1.25?'1.25':'1')+'×';var b=R.querySelector('[data-a="listen"]');b.classList.add('on');b.setAttribute('aria-pressed','true');lsPlayFrom(S.mode==='page'?firstOnPage():ST.pi)}
function lsPlayFrom(i){LS.i=i;LS.si=0;var el=R.querySelector('.rx-cols [data-i="'+i+'"]');if(!el){if(ST.ci<ST.book.ch.length-1){LS.auto=true;goChapter(ST.ci+1,0);LS.auto=false;setTimeout(function(){if(LS.on)lsPlayFrom(0)},300)}else lsStop();return}LS.sents=splitS(el.textContent);lsSpeak()}
function lsSpeak(){if(!LS.on)return;var el=R.querySelector('.rx-cols [data-i="'+LS.i+'"]');if(!el)return lsPlayFrom(LS.i+1);var s=LS.sents[LS.si];if(!s){LS.i++;LS.si=0;var nx=R.querySelector('.rx-cols [data-i="'+LS.i+'"]');if(!nx){lsPlayFrom(LS.i);return}LS.sents=splitS(nx.textContent);return lsSpeak()}
 if(el.classList.contains('sp')&&LV()&&LV().skipSpeaker()){LS.si=99;LS.i++;LS.si=0;var nx2=R.querySelector('.rx-cols [data-i="'+LS.i+'"]');if(nx2){LS.sents=splitS(nx2.textContent);return lsSpeak()}return lsPlayFrom(LS.i)}
 lsMark(el,s);var u=new SpeechSynthesisUtterance(s.t.replace(/\n/g,' '));u.lang=ST.book.lang==='ar'?'ar-SA':'en-GB';var v=voiceFor(ST.book.lang);if(v)u.voice=v;u.rate=S.rate*(ST.book.lang==='ar'?.95:1);if(LV())LV().voice(u,el,s);
 u.onstart=function(){LS.err=0};u.onend=function(){if(!LS.on||LS.paused)return;LS.si++;lsSpeak()};u.onerror=function(e){if(e.error==='interrupted'||e.error==='canceled')return;LS.err=(LS.err||0)+1;if(LS.err>2){lsStop();toast(T('Read aloud isn’t available on this device right now','القراءة بصوت غير متاحة على هذا الجهاز الآن'));return}LS.si++;setTimeout(lsSpeak,50)};LS.speaking=true;LS.paused=false;lsBtn();speechSynthesis.speak(u)}
function lsMark(el,s){var w=D.createTreeWalker(el,NodeFilter.SHOW_TEXT),n,c=0,rg=D.createRange(),st=false;while((n=w.nextNode())){var L=n.nodeValue.length;if(!st&&s.s<c+L){rg.setStart(n,s.s-c);st=true}if(st&&s.e<=c+L){rg.setEnd(n,s.e-c);break}c+=L}
 if(W.CSS&&CSS.highlights&&W.Highlight){CSS.highlights.set('rx-say',new Highlight(rg))}else{R.querySelectorAll('.rx-speak').forEach(function(x){x.classList.remove('rx-speak')});el.classList.add('rx-speak')}
 var rr=rg.getBoundingClientRect(),V=R.querySelector('.rx-view').getBoundingClientRect();if(S.mode==='page'){if(rr.width&&(rr.left>V.right-4||rr.right<V.left+4)){LS.auto=true;setPage(paraPageRect(rr),false,true);LS.auto=false}}else if(rr.bottom>V.bottom-40||rr.top<V.top){R.querySelector('.rx-view').scrollBy({top:rr.top-V.top-V.height/3,behavior:RM?'auto':'smooth'})}ST.pi=LS.i}
function paraPageRect(rr){var C=R.querySelector('.rx-cols').getBoundingClientRect();var x=ST.book.dir==='rtl'?(C.right-rr.right):(rr.left-C.left);return Math.max(0,Math.min(ST.pages-1,Math.floor((x+4)/ST.pw)))}
function lsAuto(){}
function lsPause(){if(!LS.on)return;LS.paused=true;LS.speaking=false;speechSynthesis.cancel();lsBtn()}
function lsResume(){if(!LS.on)return lsStart();LS.paused=false;lsSpeak()}
function lsSkip(d){if(!LS.on)return;LS.paused=true;speechSynthesis.cancel();LS.paused=false;lsPlayFrom(Math.max(0,LS.i+d))}
function lsStop(keepUI){LS.on=keepUI?LS.on:false;LS.paused=true;LS.speaking=false;try{speechSynthesis.cancel()}catch(e){}if(W.CSS&&CSS.highlights)CSS.highlights.delete('rx-say');R.querySelectorAll('.rx-speak').forEach(function(x){x.classList.remove('rx-speak')});if(!keepUI){R.classList.remove('rx-listening');R.querySelector('.rx-player').hidden=true;var b=R.querySelector('[data-a="listen"]');b.classList.remove('on');b.setAttribute('aria-pressed','false')}lsBtn()}
function lsBtn(){var b=R.querySelector('.rx-pp');if(b){b.innerHTML=LS.speaking?IC.pause:IC.play;b.setAttribute('aria-label',LS.speaking?T('Pause','إيقاف مؤقت'):T('Play','تشغيل'))}}

/* ---------------- overlays: previously / chapter end / quote ---------------- */
function ovShow(html,cls){var O=R.querySelector('.rx-ov');O.className='rx-ov '+(cls||'');O.innerHTML='<div class="rx-ovc" role="dialog" aria-modal="true">'+html+'</div>';O.hidden=false;void O.offsetWidth;O.classList.add('go');bars(true);var f=O.querySelector('.rx-btn,button');if(f)f.focus({preventScroll:true})}
function hideOv(){var O=R&&R.querySelector('.rx-ov');if(!O||O.hidden)return;O.classList.remove('go');ST.end=false;setTimeout(function(){O.hidden=true;O.innerHTML=''},RM?0:240)}
function previously(p){var days=Math.floor((Date.now()-p.t)/864e5);if(days<3||!p.last)return;var ago=uiAr()?('قبل '+(days<11?N(days)+' أيام':N(days)+' يومًا')):(days+' days ago');
 var hs=hlAll().filter(function(h){return h.k===ST.k&&h.ch===p.ch}).length;
 ovShow('<small class="rx-kick">'+T('Previously','سابقًا')+' · '+ago+'</small><h3 dir="auto">'+esc(bookTitle(ST.k))+'</h3><p class="rx-ovm">'+T('You stopped in','توقفت عند')+' <b dir="auto">'+esc(p.cht)+'</b> · '+N(p.pct)+'%</p><blockquote dir="auto">'+esc(p.last)+'…</blockquote>'+(hs?'<p class="rx-ovm">'+T('You highlighted ','ظلّلت ')+N(hs)+T(hs===1?' passage in this chapter.':' passages in this chapter.',' مقاطع في هذا الفصل.')+'</p>':'')+'<div class="rx-ova"><button type="button" class="rx-btn" data-a="cont">'+T('Continue reading','تابع القراءة')+'</button></div>','rx-prev')}
var QS=[['Which line in this chapter would you underline, and why?','أيّ سطر في هذا الفصل ستضع تحته خطًا، ولماذا؟'],['What changed for the people in this chapter?','ما الذي تغيّر لدى الشخصيات في هذا الفصل؟'],['What do you think will happen next?','ماذا تتوقع أن يحدث بعد ذلك؟'],['Which moment surprised you the most?','أيّ لحظة فاجأتك أكثر من غيرها؟'],['If you could ask one character a question now, what would it be?','لو استطعت أن تسأل شخصية واحدة سؤالًا الآن، فماذا ستسأل؟'],['What does this chapter remind you of in your own life?','بماذا يذكّرك هذا الفصل في حياتك؟']];
function chapterEnd(){if(ST.end){if(ST.ci<ST.book.ch.length-1)goChapter(ST.ci+1,0);else finishBook();return}ST.end=true;var q=QS[ST.ci%QS.length],hs=chHls(ST.ci),qt=hs.length?hs[hs.length-1].tx:'';
 ovShow('<span class="rx-done">'+IC.check+'</span><small class="rx-kick">'+T((ST.book.kind==='play'?'Scene':'Chapter')+' complete','اكتمل '+(ST.book.kind==='play'?'المشهد':'الفصل'))+'</small><h3 dir="auto">'+esc(ST.book.ch[ST.ci].t)+'</h3>'+
 '<div class="rx-ref"><b>'+T('A moment to reflect','لحظة تأمّل')+'</b><p>'+esc(T(q[0],q[1]))+'</p><textarea dir="auto" rows="3" class="rx-th" placeholder="'+T('Write your thought…','اكتب ما تفكر فيه…')+'"></textarea><button type="button" class="rx-btn2" data-a="thsave">'+T('Save my thought','احفظ تأمّلي')+'</button></div>'+
 (qt?'<button type="button" class="rx-qprev" data-a="hquote" data-t="'+esc(qt)+'"><span dir="auto">“'+esc(qt.slice(0,140))+(qt.length>140?'…':'')+'”</span><em>'+IC.quote+T('Make a quote card','اصنع بطاقة اقتباس')+'</em></button>':'<p class="rx-src">'+T('Tip: highlight a line and it becomes a quote card you can share.','نصيحة: ظلّل سطرًا ليصبح بطاقة اقتباس يمكنك مشاركتها.')+'</p>')+
 '<div class="rx-ova">'+(ST.ci<ST.book.ch.length-1?'<button type="button" class="rx-btn" data-a="nextch">'+T('Next: ','التالي: ')+'<span dir="auto">'+esc(ST.book.ch[ST.ci+1].t)+'</span></button>':'<button type="button" class="rx-btn" data-a="nextch">'+T('Finish the book','أنهِ الكتاب')+'</button>')+'<button type="button" class="rx-lnk" data-a="ovx">'+T('Stay on this page','ابقَ في هذه الصفحة')+'</button></div>','rx-end');ST.end=true}
function thoughtSave(){var ta=R.querySelector('.rx-th');if(!ta||!ta.value.trim()){ta&&ta.focus();return}var all=hlAll();all.push({id:'t'+Date.now(),kind:'th',k:ST.k,ed:ST.ed,lang:ST.book.lang,ch:ST.ci,p:ST.pi,s:0,e:0,c:4,n:ta.value.trim(),tx:T(QS[ST.ci%QS.length][0],QS[ST.ci%QS.length][1]),cht:ST.book.ch[ST.ci].t,t:Date.now()});sv('bayan-rx-hl',all);var b=R.querySelector('[data-a="thsave"]');b.innerHTML=IC.check+'<span>'+T('Saved to My Library','حُفظ في مكتبتي')+'</span>';b.disabled=true}
function finishBook(){ovShow('<span class="rx-done">'+IC.spark+'</span><small class="rx-kick">'+T('You finished','أنهيت')+'</small><h3 dir="auto">'+esc(bookTitle(ST.k))+'</h3><p class="rx-ovm">'+T('Your highlights and thoughts are waiting in My Library.','تظليلاتك وتأمّلاتك بانتظارك في مكتبتي.')+'</p>'+(LV()?LV().skyHTML(true):'')+'<div class="rx-ova"><button type="button" class="rx-btn" data-a="close">'+T('Back to '+brand(),'العودة إلى '+brand())+'</button></div>','rx-end');if(LV())LV().skyStart()}
var QC=null;
function selQuote(){var si=ST.sel;if(!si)return;selClear();quoteCard(si.tx)}
function quoteCard(text){QC=D.createElement('canvas');QC.width=1080;QC.height=1350;var c=QC.getContext('2d'),th={day:['#FBF8F1','#1D1D1F','#9C7A33'],paper:['#F3E7CF','#3B2F22','#8D6A2E'],night:['#0F1424','#EDE7DA','#E9C886'],black:['#000','#E8E3D8','#E9C886']}[S.theme]||['#0F1424','#EDE7DA','#E9C886'];
 var g=c.createLinearGradient(0,0,1080,1350);g.addColorStop(0,th[0]);g.addColorStop(1,S.theme==='night'||S.theme==='black'?'#1b2440':th[0]);c.fillStyle=g;c.fillRect(0,0,1080,1350);c.fillStyle=th[2];c.globalAlpha=.9;c.font='bold 220px Georgia,serif';c.fillText('“',90,300);c.globalAlpha=1;
 var ar=isAr(text);c.direction=ar?'rtl':'ltr';c.textAlign=ar?'right':'left';c.fillStyle=th[1];var fs=text.length>260?44:text.length>140?52:62;c.font=(ar?'':'italic ')+fs+'px '+(ar?'Amiri,serif':'Literata,Georgia,serif');
 var words=text.replace(/\s+/g,' ').trim().split(' '),lines=[],ln='';words.forEach(function(w){var t2=ln?ln+' '+w:w;if(c.measureText(t2).width>880){lines.push(ln);ln=w}else ln=t2});if(ln)lines.push(ln);if(lines.length>14){lines=lines.slice(0,14);lines[13]+='…'}
 var y=420,x=ar?990:100;lines.forEach(function(l){c.fillText(l,x,y);y+=fs*1.45});c.fillStyle=th[2];c.fillRect(ar?890:100,y+20,90,4);c.font='600 36px Inter,system-ui,sans-serif';c.fillStyle=th[1];c.fillText(bookTitle(ST.k),x,y+90);c.globalAlpha=.7;c.font='32px Inter,system-ui,sans-serif';c.fillText(bookAuthor(ST.k),x,y+138);c.globalAlpha=1;
 c.textAlign='left';c.direction='ltr';c.fillStyle=th[2];c.font='600 30px Inter,system-ui,sans-serif';c.fillText('✦ '+BRAND[0],100,1270);
 noteClose();ovShow('<small class="rx-kick">'+T('Quote card','بطاقة اقتباس')+'</small><img class="rx-qimg" alt="'+esc(T('Quote card: ','بطاقة اقتباس: ')+text.slice(0,120))+'" src="'+QC.toDataURL('image/png')+'"><div class="rx-ova"><button type="button" class="rx-btn" data-a="qdl">'+IC.dl+'<span>'+T('Download','تنزيل')+'</span></button>'+(navigator.share?'<button type="button" class="rx-btn2" data-a="qshare">'+IC.share+'<span>'+T('Share','مشاركة')+'</span></button>':'')+'<button type="button" class="rx-lnk" data-a="ovx">'+T('Close','إغلاق')+'</button></div>','rx-quote')}
function quoteDl(){if(!QC)return;var a=D.createElement('a');a.download=(ST.k||'quote')+'-quote.png';a.href=QC.toDataURL('image/png');D.body.appendChild(a);a.click();a.remove();toast(T('Quote card saved','حُفظت بطاقة الاقتباس'))}
function quoteShare(){if(!QC||!navigator.share)return;QC.toBlob(function(b){var f=new File([b],'quote.png',{type:'image/png'});var d={files:[f],title:bookTitle(ST.k)};if(navigator.canShare&&navigator.canShare(d))navigator.share(d).catch(function(){});else quoteDl()})}

/* ---------------- open / close ---------------- */
function open(k,opt){S.mode='page';opt=opt||{};if(!CAT()[k])return;if(!R)build();fontsLoad();liveLoad();ST.k=k;ST.open=true;ST.focus=false;R.classList.remove('rx-focus');var p=posAll()[k];
 var eds=edsFor(k),ed=opt.ed||(p&&eds.indexOf(p.ed)>-1&&p.ed!=='sum'?p.ed:eds[0]),lang=opt.lang||(p&&p.ed===ed?p.lang:null)||(uiAr()?'ar':'en');ST.ed=ed;
 R.querySelector('.rx-bk').textContent=bookTitle(k);R.querySelector('.rx-bt').textContent=T('Back','رجوع');R.querySelector('.rx-back').setAttribute('aria-label',T('Close the reader','أغلق القارئ'));R.setAttribute('aria-label',T('Reading ','قراءة ')+bookTitle(k));
 var lab={toc:T('Contents','المحتويات')+' (T)',search:T('Search','بحث')+' (/)',aa:T('Reading settings','إعدادات القراءة')+' (A)',mood:T('Scene mood','أجواء المشهد')+' (M)',listen:T('Read aloud','القراءة بصوت')+' (L)',people:T('Who’s in this scene','من في هذا المشهد'),where:T('Where am I','أين أنا'),focus:T('Focus mode','وضع التركيز')+' (F)',bm:T('Bookmark','علامة')+' (B)',more:T('More','المزيد')};
 lab.bm=T('Bookmark this page','علّم هذه الصفحة')+' (B)';R.querySelectorAll('.rx-tools [data-a],.rx-ribbon').forEach(function(b){var l=lab[b.dataset.a];if(l){b.setAttribute('aria-label',l);b.title=l}});
 R.querySelector('.rx-cols').innerHTML='<div class="rx-loading"><i></i><i></i><i></i></div>';R.hidden=false;D.body.classList.add('rx-open');applyS();if(!opt.direct)introShow(k);else{var oi=R.querySelector('.rx-intro');if(oi)oi.remove();R.classList.remove('rx-closed')}void R.offsetWidth;R.classList.add('go');bars(true);
 load(k,ed,lang,function(b){ST.book=b;ST.ed=b.ed;applyS();var ci=opt.ch!=null?opt.ch:(p&&p.ed===b.ed&&p.lang===b.lang?p.ch:0),pi=opt.p!=null?opt.p:(p&&p.ed===b.ed&&p.lang===b.lang?p.p:0);ci=Math.min(ci,b.ch.length-1);goChapter(ci,pi,true);if(opt.flash)flash(pi);
  R.querySelector('.rx-view').focus({preventScroll:true});if(p&&opt.ch==null&&p.ed===b.ed)previously(p);savePos();if(LV())LV().open()})}
 function liveLoad(){if(W.__rxLive||D.getElementById('rxLiveJs'))return;var sc=D.createElement('script');sc.id='rxLiveJs';sc.src=(CFG.base||'')+'reader-live.js?v='+(CFG.v||'1');sc.onload=function(){if(ST.open&&ST.book&&W.__rxLive){__rxLive.open();layout(true)}};D.head.appendChild(sc)}
function close(){if(!ST.open)return;var it=R.querySelector('.rx-intro');if(it)it.remove();R.classList.remove('rx-closed');savePos();ST.open=false;if(LV())LV().close();lsStop();auStop();selHide();noteClose();panClose();hideOv();R.classList.remove('go');D.body.classList.remove('rx-open');setTimeout(function(){R.hidden=true},RM?0:300);try{if(W.bayanSpaceRefresh)bayanSpaceRefresh()}catch(e){}}
W.BayanReader={__:{hlSave:function(a){sv('bayan-rx-hl',a);rerenderKeep()},hlOpen:hlOpen,bmAll:bmAll,bmSave:function(a){sv('bayan-rx-bm',a);meta()},meta:meta,savePos:savePos,R:function(){return R},ST:ST,S:S,saveS:saveS,next:next,prev:prev,setPage:setPage,goChapter:goChapter,layout:layout,visibleParas:visibleParas,people:people,findPeople:findPeople,ptext:ptext,MOODS:MOODS,moodFor:moodFor,AU:AU,auPlay:auPlay,toast:toast,T:T,N:N,uiAr:uiAr,esc:esc,bookTitle:bookTitle,bookAuthor:bookAuthor,hlAll:hlAll,panOpen:panOpen,av:av,talkTo:talkTo,IC:IC,LS:LS,chapterEnd:chapterEnd,RM:RM},open:open,close:close,isOpen:function(){return ST.open},state:function(){return ST.open&&ST.k?{k:ST.k,ci:ST.ci||0}:null}};
})();
