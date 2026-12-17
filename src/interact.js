const root=document.documentElement,body=document.body;
const st=sceneState;
function gestures(el,pan,zoom){
 const cache=new Map();
 let sep=0;
 function dist(){let [a,b]=cache.values();return Math.hypot(a.x-b.x,a.y-b.y)}
 el.addEventListener('pointerdown',e=>{
  if(e.target.closest('button,input,a')||e.button>0)return;
  el.setPointerCapture(e.pointerId);cache.set(e.pointerId,{x:e.clientX,y:e.clientY});if(cache.size===2)sep=dist()
 });
 el.onpointermove=e=>{if(!cache.has(e.pointerId))return;
  const prev=cache.get(e.pointerId);cache.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(cache.size===2&&zoom){let d=dist();if(sep>8)zoom(d/sep);sep=d}
  else if(cache.size===1)pan(e.clientX-prev.x,e.clientY-prev.y)
 };
 const end=e=>cache.delete(e.pointerId);el.onpointerup=end;el.onlostpointercapture=end;el.onpointercancel=end;
 if(zoom)el.addEventListener('wheel',e=>{if(!(e.ctrlKey||e.metaKey||el.closest('.wide')))return;e.preventDefault();zoom(Math.exp(-e.deltaY*.002))},{passive:false})
}
function expand(el){
 const on=el.classList.toggle('wide');
 body.classList.toggle('frozen',on);
 el.querySelector('[data-action="full"]').setAttribute('aria-pressed',String(on));
 if(on)el.querySelector('[data-action="full"]').focus({preventScroll:true});
 requestAnimationFrame(()=>{if(el.id==='mapmount')placeMap();else if(rigs[el.id].ready)rigs[el.id].resize()})
}
function drawEra(){
 let [d,a,b,z,e,k,f,g]=eras[st.date];$('#eratext').innerHTML=evidence(st.date>=5?1:2)+'<h3>'+t(a,b)+'</h3><p>'+t(z,e)+'</p>'+source(k,f,g);
 let on=st.texture||st.date>=5;
 $('#relief span').innerHTML=on?t('地形沙盤','Relief'):t('鋪上堡圖','Fort Map');
 $('#relief').setAttribute('aria-pressed',String(on));
 $('#day span').innerHTML=t(['日光','暮色','月夜'][st.light],['Daylight','Dusk','Moonlight'][st.light])
}
function showPlace(i){
 let place=markers[i];$('#placechoice').innerHTML=i===-1?'<b>'+t('山谷讀圖','Reading the valley')+'</b><p>'+t('試著點擊「渡船頭」，看舊渡口與今日政大的關係。','Select Landing to locate the early crossing near the university.')+'</p>':'<b>'+t(place[0],place[1])+'</b><p>'+t(place[4],place[5])+'</p>'+source(place[6], '地名與文獻','Place reference')
}
binding('.timestrip',i=>{st.date=i;st.texture=false;st.port=-1;drawEra();showPlace(-1);rigs.terrain.defaults();rigs.terrain.gen()});
$('#relief').onclick=()=>{
 if(st.date>=5){st.date=3;st.texture=false;press($('.timestrip'),3)}
 else st.texture=!st.texture;
 drawEra();rigs.terrain.gen()
};
$('#day').onclick=()=>{
 st.light=(st.light+1)%3;
 const el=$('#terrain');el.classList.toggle('evening',st.light===1);el.classList.toggle('night',st.light===2);
 rigs.terrain.tone=tones[st.light];rigs.terrain.dirty=true;drawEra()
};
const corners=[
 ['前間闊一丈五尺，門向西開，面對街道。','The front measured one zhang and five chi across. It opened west to the street.'],
 ['契約記後間一丈八尺，位在靠埤塘的那一側。','The deed records one zhang and eight chi for the rear section on the pond side.'],
 ['西至街路中為界。量到街道中央，才是這筆買賣的西界。','The west boundary ran to the centre of the street, past the shop threshold.'],
 ['東至埤為界。契約還提到屋後埤邊的一叢竹。','A pond marked the eastern edge. The deed also records bamboo on its bank.'],
 ['北面是永賞店。錄文裡，族兄永賞也在契約末尾以中人身分出現。','Yongshang’s shop adjoined the north. A senior relative named Yongshang also appears as the intermediary.'],
 ['南面以蔡桂朔的店為界。兩間鄰店連同隘門，留下街屋排列的線索。','Cai Guishuo’s shop marked the south side. The neighbours and gate help us read the order of the street.']
];
function showCorner(i){$('#margintext').innerHTML=t(...corners[i])}
binding('.diagram',showCorner);
function setAngle(i){
 let s=rigs.model;if(!s)return;
 let angles=[[.68,.45,st.building===3?.87:1],[.02,.14,1.34],[st.building===0?pi/2:.004,1.563,st.building===0?.96:1.03],[-2.71,.44,1.29],[-.12,.09,2.9],[0,.09,2.5],[0,.08,2.5]];
 [s.yaw,s.pitch,s.zoom]=angles[i];s.look=[0,i===4?1.08:i===2?0:1.28,i===4?2.28:0];s.way=i;s.inside=i>=5?i:0;s.dirty=true;
 press($('#viewbuttons'),i)
}
function updateHouse(){
 const [_,n,a,b,c,d,e,f,k,k2]=buildings[st.building];
 $('#modelstory').innerHTML=(st.known?evidence(1):evidence(3))+'<h3>'+t(a,b)+'</h3><p>'+t(c,d)+'</p><p class="note">'+t(e,f)+'</p>'+source(k,'史料與參照','Source')+(k2?'　'+source(k2,'延伸閱讀','Further reading'):'');
 $('#peel span').innerHTML=st.off?t('蓋回屋頂','Restore roof'):t('揭開屋頂','Lift roofs');
 $('#known span').innerHTML=st.known?t('回到街屋','Shop model'):t('契約視圖','Deed view');
 $('#known').hidden=st.building!==0;$('#peel').hidden=st.known;
 $('#peel').setAttribute('aria-pressed',String(st.off));$('#known').setAttribute('aria-pressed',String(st.known));
 const ang=[['全景','Overview'],['正面','Front'],['俯視','Top'],['屋後','Rear']];
 if(st.building===0)ang.push(['走近店面','At the door'],['進入前間','Step inside'],['走到後間','Rear room']);
 $('#viewbuttons').innerHTML=st.known?'':rowButtons(ang,'',rigs.model?.way||0);
 binding('#viewbuttons',setAngle)
}
binding('#housetabs',i=>{st.building=i;st.off=false;st.known=false;setAngle(0);updateHouse();rigs.model.gen()});
$('#peel').onclick=()=>{st.off=!st.off;setAngle(st.off?2:0);updateHouse();rigs.model.gen()};
$('#known').onclick=()=>{st.known=!st.known;st.off=false;setAngle(st.known?2:0);updateHouse();rigs.model.gen()};
let elapsed=0,rideIndex=-1;
const duration=54,stops=[0,.223,.503,.776];
function seek(value){
 st.travel=cap(value);$('#riverpath').value=Math.round(st.travel*1000);
 let i=stops.filter(x=>x<=st.travel).length-1;
 if(i!==rideIndex){rideIndex=i;press($('#riverstops'),i);
  $('#sailtext').innerHTML=$('#moviecaption').innerHTML=t(...sailing[i].slice(2));
 }
 $('#boatbar time').textContent='0:'+String(Math.floor(st.travel*duration)).padStart(2,'0');
 if(st.travel>=1)setPlaying(false);if(rigs.ride)rigs.ride.dirty=true
}
function setPlaying(on){
 st.playing=on;$('#play').innerHTML=on?ico.pause+t('暫停','Pause'):ico.play+(st.travel===1?t('再航行','Replay'):t('啟航','Sail'));
 $('#play').setAttribute('aria-pressed',String(on))
}
$('#play').onclick=()=>{if(st.travel>=.999)seek(0);setPlaying(!st.playing)};
$('#riverpath').oninput=e=>{seek(+e.target.value/1000);setPlaying(st.playing)};
binding('#riverstops',i=>{st.turn=st.tilt=0;seek(stops[i]);setPlaying(st.playing)});
function land(i){
 const [, ,z,e,a,b]=ferries[i];$('#landstory').innerHTML='<h3>'+t(z,e)+'</h3><p>'+t(a,b)+'</p>';
 $('#landing').classList.toggle('altered',i>=2);
 $('#landing .then').style.opacity=i===2?1:0;$('#landing .now').style.opacity=i===3?1:0;
 $('#landlabel').innerHTML=i<2?evidence(3):i===2?t('災前參照 · 1904 年堡圖','Before the flood · 1904 survey'):t('今日 · 國土測繪中心','Present · NLSC')
}
binding('#landtabs',land);$('#seeMap').onclick=()=>{switchMap(0);$('#maps').scrollIntoView()};
let mapIndex=0,geo={zoom:1,x:0,y:0};
const mount=$('#mapmount'),handle=$('#divider');
function placeMap(){
 let w=$('#mapmove').clientWidth,h=$('#mapmove').clientHeight;
 const im=$('#oldplane img');$('#mapmove').classList.toggle('zoomed',geo.zoom>1);if(!im.naturalWidth)return;
 const scale=Math.min(w/im.naturalWidth,h/im.naturalHeight)*geo.zoom;
 let xl=Math.max(0,(im.naturalWidth*scale-w)/2),yl=Math.max(0,(im.naturalHeight*scale-h)/2);
 geo.x=cap(geo.x,-xl,xl);geo.y=cap(geo.y,-yl,yl);
 $$('.panmap img').forEach(p=>p.style.transform='translate('+geo.x+'px,'+geo.y+'px) scale('+geo.zoom+')')
}
function divide(n){
 handle.value=n;mount.style.setProperty('--ratio',n+'%');press($('#mapmodes'),n===0?2:n===100?0:1);
 $('#oldname').style.visibility=n<14?'hidden':'visible';$('#newname').style.visibility=n>84?'hidden':'visible'
}
function switchMap(i){
 mapIndex=i;const [key,a,b,d,e,z,en,s,extra]=maps[i],single=i>=6;
 press($('#maptabs'),i);geo={zoom:1,x:0,y:0};
 $('#oldname').innerHTML=t(d,e);$('#splitter').hidden=single;$('#mapmodes').hidden=single;
 const left=$('#oldplane img'),right=$('#newplane img');
 left.onload=placeMap;right.onload=placeMap;
 left.src=images[single?key:key+'-old'];right.src=images[single?key:(i===3?'bank':key)+'-now'];
 left.alt=d+' · '+e;right.alt='今日地圖 · Present-day map';
 divide(single?100:59);
 $('#mapstory').innerHTML=evidence(i<2||single?1:2)+'<h3>'+t(a,b)+'</h3><p>'+t(z,en)+'</p>';
 $('#maprefs').innerHTML=source(s,'原圖出處','Map source')+'　'+source(extra,'相關記載','Related record')+(!single?'　'+source('NLSC','今日底圖','Base map'):'');
 placeMap()
}
function magnify(f){geo.zoom=cap(geo.zoom*f,1,5.5);placeMap()}
binding('#maptabs',switchMap);binding('#mapmodes',i=>divide([100,50,0][i]));handle.oninput=()=>divide(+handle.value);
const dragmap=$('#mapmove');
function panmap(dx,dy){geo.x+=dx;geo.y+=dy;placeMap()}
gestures(dragmap,panmap,magnify);
dragmap.onkeydown=e=>{const k={ArrowLeft:[38,0],ArrowRight:[-38,0],ArrowUp:[0,38],ArrowDown:[0,-38]}[e.key];if(k){e.preventDefault();panmap(...k)}};
new ResizeObserver(placeMap).observe(mount);
mount.onclick=e=>{let k=e.target.closest('[data-action]')?.dataset.action;
 if(k==='plus'||k==='minus')magnify(k==='plus'?1.36:1/1.36);
 if(k==='reset')switchMap(mapIndex);
 if(k==='full')expand(mount)
};
let currentDoc=0,docScale=1;
const page=$('#doc'),menu=$('#menu');
function sizeDoc(){
 const leaf=$('#leaf'),im=$('img',leaf);
 if(im){
  if(!im.naturalWidth)return;
  let w=Math.min((leaf.clientHeight-70)*im.naturalWidth/im.naturalHeight,leaf.clientWidth-34)*docScale;
  im.style.width=w+'px'
 }else $('.trans',leaf).style.fontSize=(1.12*docScale)+'rem'
}
function openArticle(i){
 currentDoc=i;docScale=1;
 const [d,z,e,p,a,b,txt,en,k,kz,ke]=archive[i];
 $('#doctitle').innerHTML=(d==='地籍'?t('地籍','Cadastral'):d)+'　'+t(z,e);
 let leaf=$('#leaf');
 if(i!==0)leaf.innerHTML='<img alt="'+z+' · '+e+'" src="'+images[p]+'">';
 if(i===0)leaf.innerHTML='<div class="trans"><small>'+t('店契錄文節選，省略處以刪節號標示。','Selected lines of the shop deed. Omissions are marked.')+'</small><p>南邊隘門內第四坎，坐東向西，前後二進。<br>⋯⋯<br>東至埤為界，西至街路中為界。<br>⋯⋯<br>乾隆伍拾柒年六月□日</p></div>';
 if(i!==0)$('img',leaf).onload=sizeDoc;if(!reduced)leaf.animate?.([{opacity:.2,transform:'perspective(1000px) rotateY(-12deg)'},{opacity:1,transform:'none'}],{duration:330});
 $('#doccontent').innerHTML=evidence(1)+'<h3>'+t(a,b)+'</h3><p>'+t(txt,en)+'</p><small>'+t(kz,ke)+'</small>'+source(k,'開啟原始資料','Open source')+
 (i===1?'　'+source('deed','契抄影像','Facsimile'):i===2?'　'+source('travel','中譯與考證','Commentary'):'')+'<div class="tabs mini"><button id="prevDoc">'+t('上一件','Previous')+'</button><button id="nextDoc">'+t('下一件','Next')+'</button></div>';
 if(!page.open)page.showModal();$('#doccontent').scrollTop=0;leaf.scrollTop=0;leaf.scrollLeft=0;page.scrollTop=0;sizeDoc();
 $('#prevDoc').onclick=()=>openArticle((i+archive.length-1)%archive.length);$('#nextDoc').onclick=()=>openArticle((i+1)%archive.length)
}
$$('[data-doc]').forEach(btn=>btn.onclick=()=>openArticle(+btn.dataset.doc));
page.addEventListener('click',e=>{let k=e.target.closest('[data-action]')?.dataset.action;if(['minus','plus','reset'].includes(k)){
 docScale=cap(k==='reset'?1:docScale*(k==='plus'?1.43:1/1.43),.7,currentDoc===0?2:7);
 sizeDoc()
}});
window.addEventListener('resize',()=>{if(page.open)sizeDoc()});
for(let dlg of [page,menu]){
 $('[data-action="close"]',dlg).onclick=()=>dlg.close();
 dlg.addEventListener('click',e=>{let rc=dlg.getBoundingClientRect();if(e.target===dlg&&(e.clientX<rc.left||e.clientX>rc.right||e.clientY<rc.top||e.clientY>rc.bottom))dlg.close()})
}
$('#openmenu').onclick=()=>{menu.showModal();$('#openmenu').setAttribute('aria-expanded','true')};
menu.onclose=()=>$('#openmenu').setAttribute('aria-expanded','false');
$$('nav a').forEach(a=>a.onclick=()=>menu.close());
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&$('.wide'))expand($('.wide'));if(page.open&&['ArrowRight','ArrowLeft'].includes(e.key)&&docScale===1){e.preventDefault();$(e.key==='ArrowRight'?'#nextDoc':'#prevDoc').click()}});
function language(en){
 let where=anchor(),start=where.getBoundingClientRect().top;
 english=en;root.classList.toggle('en',en);root.classList.toggle('zh',!en);root.lang=en?'en':'zh-Hant';
 document.title=l('木柵，沿溪而上 · 清代木柵數位特展','Muzha, A Journey Upstream · A Qing-era Exhibition');
 $$('[data-zh]').forEach(btn=>{btn.title=l(btn.dataset.zh,btn.dataset.en);btn.setAttribute('aria-label',btn.title)});
 $$('.viewer .point').forEach(p=>p.removeAttribute('title'));
 requestAnimationFrame(()=>{window.scrollBy({top:where.getBoundingClientRect().top-start,behavior:'instant'});Object.values(rigs).forEach(v=>v.dirty=true)});
 try{localStorage.setItem('muzha-locale',en?'en':'zh')}catch{}
}
$('.language').onclick=()=>language(!english);
const sections=$$('main section'),scrollmeter=$('#scrollProgress');
function anchor(){return sections.filter(s=>s.getBoundingClientRect().top<innerHeight*.4).slice(-1)[0]||sections[0]}
let region='';
function onScroll(){
 const sy=scrollY;
 $('#mast').classList.toggle('solid',sy>42);
 scrollmeter.style.transform='scaleX('+cap(sy/(root.scrollHeight-innerHeight))+')';
 let v=anchor().id;
 if(v!==region){
  region=v;$$('nav a').forEach(a=>a.classList.toggle('current',a.hash==='#'+v));
  if(v!=='voyage'&&st.playing&&!$('#ride').classList.contains('wide'))setPlaying(false)
 }
}
function motion(off){reduced=off;root.classList.toggle('reduce',off);root.classList.toggle('anim',!off);$('#motion').setAttribute('aria-pressed',String(off));$('#motion').innerHTML=off?t('恢復動態效果','Enable movement'):t('減少動態效果','Reduce movement');if(off)mistpen.clearRect(0,0,mist.width,mist.height)}
$('#motion').onclick=()=>motion(!reduced);

