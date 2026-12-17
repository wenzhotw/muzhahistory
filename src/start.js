// Local sound synthesis. No microphone, tracking, or remote media requests.
let ac,bus,hiss,ambience,timer,nextPaddle=0,audible=false;
const listen=$('#sound');
function chirp(f,g,t,span,amp,pan=0){
 let o=ac.createOscillator(),a=ac.createGain();o.type='sine';o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(g,t+span*.86);a.gain.setValueAtTime(.00001,t);a.gain.exponentialRampToValueAtTime(amp,t+.034);a.gain.exponentialRampToValueAtTime(.00001,t+span);
 o.connect(a);if(ac.createStereoPanner){let p=ac.createStereoPanner();p.pan.value=pan;a.connect(p);p.connect(bus)}else a.connect(bus);o.start(t);o.stop(t+span+.05)
}
function watery(){
 if(!ac||!audible||document.hidden)return;
 let now=ac.currentTime,water=['home','voyage','landing','maps'].includes(region),village=['stockade','deed','house','landing'].includes(region);
 hiss.gain.setTargetAtTime(water?.18:.065,now,.32);
 if(Math.random()<.13){
  let f=1730+Math.random()*650,d=Math.random()*1.7-.85;
  chirp(f,f*1.32,now,.19,.016,d);chirp(f*1.15,f*.91,now+.2,.26,.012,d)
 }
 if(water){
  let n=8+Math.random()*8;
  for(let i=0;i<n;i++){let f=300+Math.random()*820;chirp(f,f*1.22,now+Math.random()*.65,.09+Math.random()*.08,.0028,Math.random()*1.8-.9)}
  if(now>nextPaddle){
   let s=ac.createBufferSource(),g=ac.createGain(),b=ac.createBiquadFilter();b.type='lowpass';b.frequency.value=1150;s.buffer=ambience;g.gain.setValueAtTime(.001,now);g.gain.linearRampToValueAtTime(.14,now+.2);g.gain.exponentialRampToValueAtTime(.001,now+1.21);s.connect(b).connect(g).connect(bus);s.start(now,0,1.24);nextPaddle=now+2.65}
 }
 if(village&&Math.random()<.29){chirp(520,428,now,.22,.017);chirp(430,330,now+.23,.14,.011)}
}
listen.onclick=async()=>{
 if(!ac){
  const engine=window.AudioContext||window.webkitAudioContext;if(!engine){listen.disabled=true;$('.soundword').innerHTML=t('音效無法使用','No audio');return}
  ac=new engine();bus=ac.createGain();bus.gain.value=0;bus.connect(ac.destination);
  let n=ac.sampleRate*4;ambience=ac.createBuffer(2,n,ac.sampleRate);
  for(let j=0;j<2;j++){let a=ambience.getChannelData(j),u=0;for(let i=0;i<n;i++){u=u*.9+.1*(Math.random()*2-1);a[i]=u*1.9}}
  let s=ac.createBufferSource();s.loop=true;s.buffer=ambience;
  hiss=ac.createGain();let low=ac.createBiquadFilter();low.type='lowpass';low.frequency.value=2600;s.connect(low).connect(hiss).connect(bus);s.start();
  timer=setInterval(watery,720)
 }
 await ac.resume();audible=!audible;listen.setAttribute('aria-pressed',String(audible));$('.soundword').innerHTML=audible?t('靜音','Mute'):t('聆聽','Listen');
 bus.gain.setTargetAtTime(audible?.76:0,ac.currentTime,.094);watery()
};
document.addEventListener('visibilitychange',()=>{if(document.hidden){if(ac)ac.suspend();setPlaying(false)}else if(audible)ac.resume()});
const mist=$('#mist'),mistpen=mist.getContext('2d');
let droplets=Array.from({length:45},()=>[Math.random(),Math.random(),.045+Math.random()*.139,Math.random()*6]);
function paintAir(q){
 const w=mist.width,h=mist.height,g=mistpen;
 g.clearRect(0,0,w,h);
 for(let i=0;i<4;i++){
  let x=w*(.37+.17*i+.068*sin(q*.12+i)),y=h*(.329+.062*cos(i*2+.1*q)),r=.21*w;
  g.save();g.translate(x,y);g.scale(1,.19);
  let color=g.createRadialGradient(0,0,.03*r,0,0,r);color.addColorStop(0,'#fff2d54d');color.addColorStop(1,'#fff9e000');
  g.fillStyle=color;g.fillRect(-r,-r,r*2,r*2);g.restore()
 }
 g.save();g.globalCompositeOperation='screen';
 for(let [x,y,s,p] of droplets){
  let f=sin(q*s*5+p),v=h*(.655+.315*y),cx=w*(.28+.425*x+.018*cos(q*s+p));g.fillStyle='rgba(255,241,171,'+(.14+.13*f)+')';g.fillRect(cx,v,s*100+7,1)
 }
 g.restore()
}
function resizeAir(){mist.width=mist.clientWidth;mist.height=mist.clientHeight}
resizeAir();addEventListener('resize',resizeAir);
for(let k of ['terrain','model','ride'])rigs[k]=new Stage(k);
drawEra();showPlace(-1);showCorner(0);updateHouse();land(0);seek(0);setPlaying(false);switchMap(0);
$('footer').style.setProperty('--cover','url('+images.cover+')');
addEventListener('scroll',onScroll,{passive:true});onScroll();motion(reduced);
let requested=new URLSearchParams(location.search).get('lang');
try{language(requested?requested==='en':localStorage.getItem('muzha-locale')==='en')}catch{}
let lastAir=0,previous=performance.now();
function tick(now){
 let seconds=Math.min(.9,(now-previous)/1000);previous=now;
 if(!document.hidden&&!menu.open&&!page.open){
  if(!reduced&&scrollY<innerHeight&&now-lastAir>52){paintAir(now/1000);lastAir=now}
  if(st.playing&&rigs.ride.visible){seek(st.travel+seconds/duration)}
  for(let v of Object.values(rigs))v.tick(now)
 }
 requestAnimationFrame(tick)
}
requestAnimationFrame(tick);

// A skippable opening follows dated maps into the historical illustrations.
const opener=$('#home .cta');
function enterExhibit(event){
 if(reduced||event.shiftKey||event.metaKey||event.ctrlKey)return;
 event.preventDefault();
 const stage=document.createElement('div');
 stage.id='opening';stage.role='dialog';stage.setAttribute('aria-label',l('從今天回望木柵','Back through time'));
 const frames=[['town-now','2026','從今天的政大出發','Begin at NCCU today'],['town-old','1904','在堡圖上找到渡船頭','Look for the old landing'],['ferryart','1867','河上見聞・情境想像','A river scene, imagined'],['streetart','1792','隘門內的街景・情境想像','An imagined street inside the gate']];
 stage.innerHTML=frames.map(d=>'<div class="openview"><img alt="" src="'+images[d[0]]+'"></div>').join('')+'<div id="openingCopy" aria-live="polite"></div><button id="skip">'+t('略過序幕','Skip prologue')+'</button>';
 body.appendChild(stage);$('#app').inert=true;$('#skip').focus({preventScroll:true});
 let step=0,clock,timer,finished=false;
 const finish=()=>{
  if(finished)return;finished=true;clearTimeout(clock);clearTimeout(timer);
  removeEventListener('keydown',esc);$('#app').inert=false;
  try{history.replaceState(null,'','#valley')}catch{}$('#valley').scrollIntoView({behavior:'instant'});
  $('.timestrip button[aria-pressed="true"]').focus({preventScroll:true});
  stage.classList.add('fadeout');setTimeout(()=>stage.remove(),660);
 };
 let esc=e=>{if(e.key==='Escape')finish()};
 window.addEventListener('keydown',esc);$('#skip').onclick=finish;
 function one(){
  let a=frames[step],c=$('#openingCopy');
  $$('.openview',stage).forEach((el,j)=>el.classList.toggle('shown',j===step));c.innerHTML='<b>'+a[1]+'</b>'+t(a[2],a[3]);
  c.animate?.([{opacity:0,transform:'translateY(12px)'},{opacity:1,transform:'none',offset:.24},{opacity:1,offset:.88},{opacity:0}],{duration:1590,fill:'both'});
  step++;clock=setTimeout(step>=frames.length?finish:one,1600)
 }
 one()
}
opener.addEventListener('click',enterExhibit);
