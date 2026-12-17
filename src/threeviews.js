// Three.js coordinates: +x east, +y elevation, +z south in the relief view.
const T=THREE, V=T.Vector3, pi=Math.PI, sin=Math.sin,cos=Math.cos, rcol=(v,f=1)=>[(v>>16&255)*f,(v>>8&255)*f,(v&255)*f], tint=(v,f)=>rgb(...rcol(v,f)),rgb=(a,b,c)=>(cap(a,0,255)|0)*65536+(cap(b,0,255)|0)*256+(cap(c,0,255)|0),lerpcol=(a,b,t)=>rgb(...rcol(a).map((x,i)=>mix(x,rcol(b)[i],t)));
let rng=1;
function rand(){rng=Math.imul(1664525,rng)+1013904223|0;return (rng>>>0)/4294967296}
const pick=x=>x[Math.floor(rand()*x.length)];
const plank=0x71452a,wood=0x58371f,reeds=0xb18342,clay=0xcca474,tile=0x53625d,bark=0x61523d;
let B;
class Maker{
 constructor(seed=127){rng=seed;this.p=[];this.c=[];this.m=[];this.u=[];this.labels=[];this.rule=0;this.cast=0;this.maxH=14;this.zOff=0;B=this}
 tri(a,b,c,v,ty=0){
  const ab0=b[0]-a[0],ab1=b[1]-a[1],ab2=b[2]-a[2],ac0=c[0]-a[0],ac1=c[1]-a[1],ac2=c[2]-a[2],
   x=ab1*ac2-ab2*ac1,y=ab2*ac0-ab0*ac2,z=ab0*ac1-ab1*ac0,mag=Math.hypot(x,y,z)||1,side=y<0?-1:1;
  let shade=ty===1||ty===3?1: .79+.26*Math.max(0,side*(-x*.46+y*.84+z*.31)/mag);
  if(ty===2)shade=.71+.28*Math.max(0,side*(-x*.60+y*.72+z*.25)/mag);
  let C=rcol(v,shade);
  for(let p of [a,b,c]){this.p.push(p[0],p[1],p[2]);this.c.push(...C);this.m.push(ty);this.u.push(p[0]/24+.5,p[2]/12+.5)}
 }
 quad(a,b,c,d,v,ty=0){this.tri(a,b,c,v,ty);this.tri(a,c,d,v,ty)}
 label(x,y,z,a,b){this.labels.push([x,y,z,t(a,b)])}
 build(){
  this.g=new T.BufferGeometry();
  this.p=new Float32Array(this.p);this.c=Uint8Array.from(this.c,n=>cap(n,0,255));this.m=new Uint8Array(this.m);
  this.g.setAttribute('position',new T.BufferAttribute(this.p,3));this.g.setAttribute('color',new T.BufferAttribute(this.c,3,true));
  this.g.setAttribute('kind',new T.BufferAttribute(this.m,1));this.g.setAttribute('uv',new T.Float32BufferAttribute(this.u,2));this.u=null;
  if(this.cast)this.bake();
  return this
 }
 bake(){
  // Orthographic height field along the sun, shared by both render paths.
  let n=this.N=this.river?768:1024,s=this.cast,p=this.p,b=this.depth=new Uint8Array(n*n);
  for(let k=0;k<p.length;k+=9){
   if(this.m[k/3])continue;
   let a=p[k+1],c=p[k+4],d=p[k+7];
   let x0=(.5+(p[k]+.55*a)/s)*n,y0=(.5+(p[k+2]-a*.44+this.zOff)/s)*n,
   x1=(.5+(p[k+3]+.55*c)/s)*n,y1=(.5+(p[k+5]-c*.44+this.zOff)/s)*n,x2=(.5+(p[k+6]+.55*d)/s)*n,y2=(.5+(p[k+8]-d*.44+this.zOff)/s)*n;
   let L=Math.max(0,Math.ceil(Math.min(x0,x1,x2))),R=Math.min(n-1,Math.max(x0,x1,x2)),U=Math.max(0,Math.ceil(Math.min(y0,y1,y2))),D=Math.min(n-1,Math.max(y0,y1,y2));
   let f=(y1-y2)*(x0-x2)+(x2-x1)*(y0-y2);if(!f)continue;
   for(let y=U;y<=D;y++)for(let x=L;x<=R;x++){
    let w=((y1-y2)*(x-x2)+(x2-x1)*(y-y2))/f,v=((y2-y0)*(x-x2)+(x0-x2)*(y-y2))/f;
    if(v<0||w<0||w+v>1)continue;
    let idx=y*n+x,h=255*(d+(a-d)*w+(c-d)*v)/this.maxH;
    if(h>b[idx])b[idx]=Math.min(255,h);
   }
  }
 }
}
function box(x,y,z,w,h,d,col,ty=0){
 let a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2,r=y+h;
 let p=[a,y,c],q=[b,y,c],s=[b,y,e],v=[a,y,e],P=[a,r,c],Q=[b,r,c],S=[b,r,e],W=[a,r,e];
 B.quad(P,W,S,Q,col,ty);B.quad(p,q,s,v,tint(col,.67),ty);B.quad(v,s,S,W,col,ty);B.quad(q,p,P,Q,col,ty);B.quad(p,v,W,P,col,ty);B.quad(s,q,Q,S,col,ty)
}
function sheet(x,y,z,w,d,col,ty=0){let a=x-w/2,b=x+w/2,c=z-d/2,e=z+d/2;B.quad([a,y,c],[a,y,e],[b,y,e],[b,y,c],col,ty)}
function tube(x,y,z,r,h,t,col,n=9,ty=0){
 let p=[x+r,y,z],q=[x+t,y+h,z],m=[x,y+h,z];
 for(let i=1;i<=n;i++){let co=cos(2*pi*i/n),si=sin(2*pi*i/n),u=[x+co*r,y,z+si*r],v=[x+co*t,y+h,z+si*t];
 B.quad(p,q,v,u,col,ty);if(t>0)B.tri(q,m,v,col,ty);p=u;q=v}
}
function rod(p,q,r,col,n=4,t=r){
 let a=new V(...p),b=new V(...q),axis=b.clone().sub(a).normalize(),u=axis.clone().cross(Math.abs(axis.y)<.95?new V(0,1,0):new V(0,0,1)).normalize(),v=axis.clone().cross(u);
 let P,Q;for(let i=0;i<=n;i++){let k=2*pi*i/n,m=u.clone().multiplyScalar(cos(k)).addScaledVector(v,sin(k));let A=a.clone().addScaledVector(m,r).toArray(),C=b.clone().addScaledVector(m,t).toArray();if(i)B.quad(P,Q,C,A,col);P=A;Q=C}
}
function round(x,y,z,a,h,c,col,n=7,ty=0){
 if(n>=6 && ty===0){
   const start=rand()*2*pi;
   let last=null,bi=[x,y-h,z],peak=[x,y+h,z],rings=B.river?2:n>6?4:3;
   for(let j=1;j<=rings;j++){
    let u=pi*j/(rings+1),w=sin(u),cy=y-cos(u)*h,ps=[];
    for(let i=0;i<n;i++){
     let v=start+2*pi*i/n+.22*j,r=w*(.84+rand()*.27);
     ps.push([x+a*r*cos(v),cy+h*(rand()-.5)*.18,z+c*r*sin(v)])
    }
    for(let i=0;i<n;i++){
     let k=(i+1)%n,v=tint(col,(.67+.4*j/rings)*(.87+rand()*.22));
     if(!last)B.tri(bi,ps[i],ps[k],v);else{B.tri(ps[i],last[i],last[k],v);B.tri(last[k],ps[k],ps[i],tint(v,.91+.18*rand()))}
     if(j===rings)B.tri(ps[i],peak,ps[k],tint(v,1.08))
    }
    last=ps
   }
   return
  }
 let u=[x,y+h,z],d=[x,y-h,z],p;
 let b=rand()*pi;
 for(let i=0;i<=n;i++){let v=2*pi*i/n+b;let q=[x+a*cos(v),y+(.5-rand())*h*.25,z+c*sin(v)];if(i){B.tri(u,q,p,tint(col,.87+.2*rand()),ty);B.tri(d,p,q,tint(col,.72+.16*rand()),ty)}p=q}
}
function canopy(x,y,z,h=3,fine=1){
 let c=pick([0x526736,0x57704a,0x375c42,0x63743c,0x365342,0x3d644d,0x617b59]);
 if(fine)tube(x,y,z,h*.046,h*.76,h*.021,bark,5);
 for(let i=0;i<(fine?(B.river?5:14):1);i++){
  let a=2.4*i,r=i?h*(.13+.19*rand()):0,xx=x+r*cos(a),zz=z+r*sin(a),yy=y+h*((fine?.48:.36)+.38*rand());
  if(fine&&i%2===0)rod([x,y+h*.28,z],[xx,yy,zz],h*.024,bark,4,h*.01);
  let w=h*(fine?.19+rand()*.11:.43);
  round(xx,yy,zz,w,w*1.15,w*.92,tint(c,.76+rand()*.49),fine?(B.river?6:8):5)
 }
}
function bamboo(x,y,z,h,count=7){
 for(let i=0;i<count;i++){
  let a=rand()*2*pi,v=(rand()*.3+.04)*h,k=rand()*.46+.56;
  let base=[x+.22*cos(a),y,z+.22*sin(a)],top=[x+cos(a)*v,y+k*h,z+sin(a)*v];
  rod(base,top,.043*h/5,pick([0x758446,0x837e47,0x536e35]),4,.015);
  for(let j=0;j<6;j++){
   let f=.43+rand()*.54,ox=mix(base[0],top[0],f),oz=mix(base[2],top[2],f),oy=y+f*k*h,ang=rand()*2*pi,s=h*(rand()*.11+.04);
   let ex=ox+s*cos(ang),ez=oz+s*sin(ang),ey=oy+.45*s;
   rod([ox,oy,oz],[ex,ey,ez],.015,0x43522a,3,.005);
   for(let m=-2;m<=2;m++){let an=ang+m*.6,l=s*(.43+rand()*.65),w=.1*s;
    let p=[ex-w*sin(an),ey+.04*s,ez+w*cos(an)],q=[ex+w*sin(an),ey-.04*s,ez-w*cos(an)],edge=[ex+l*cos(an),ey-l*.69,ez+l*sin(an)],c=pick([0x526b36,0x8d9343,0x587235,0x6e8035,0x2d542f]);B.tri(p,edge,q,c);B.tri(p,q,[ex-l*.37*cos(an),ey,ez-l*.37*sin(an)],c)}
  }
 }
}
function person(x,y,z,s,hat=true,col=0x3c5362){
 const at=(i,j,k)=>[x+i*s,y+j*s,z+k*s];
 const skin=0xb67c4d;
 for(let k of [-1,1]){
 rod(at(.12*k,.75,0),at(.15*k,.1,.065*k),s*.137,0x3a413b,6,s*.095);
 box(...at(.15*k,0,.04+.065*k),.2*s,.09*s,.31*s,0x473326);
 rod(at(.22*k,1.26,0),at(.31*k,.92,.1),s*.124,col,7,s*.095);
 rod(at(.31*k,.92,.1),at(.22*k,.91,.35),s*.084,skin,6,s*.06)}
 tube(...at(0,.66,0),s*.295,s*.66,s*.234,col);tube(...at(0,.905,0),s*.285,.07*s,.28*s,0x4a4439);
 tube(...at(0,1.32,0),.092*s,.14*s,.091*s,skin);
 tube(...at(0,1.41,0),.116*s,.25*s,.165*s,skin,10);
 tube(...at(0,1.60,0),s*.179,.14*s,.094*s,0x2c3027);
 if(hat)tube(...at(0,1.62,0),s*.44,s*.28,.04*s,0xc4964d,14);
}
function barrel(x,y,z,r,col=0x8a542f,vat=false){
 tube(x,y,z,.8*r,r*1.32,r,col,14);
 for(let k of [.22,.94,1.21])tube(x,y+r*k,z,(.84+.149*k)*r,r*.066,(.844+.149*k)*r,0xb5945a,14);
 tube(x,y+1.322*r,z,.94*r,.01,.945*r,vat?0x19364c:0x613e28,14);
 if(vat)rod([x,y+1.33*r,z],[x+r*.86,y+r*2.48,z],.042,plank,6)
}
function punt(x,y,z,size=1,across=false,fig=false,freight=true){
 const p=(u,v,k)=>across?[x+k*size,y+v*size,z+u*size]:[x+u*size,y+v*size,z+k*size];
 for(let i=0;i<18;i++){
 let f=j=>(j-9)/9,k=f(i),m=f(i+1),h=u=>.37+.46*Math.pow(u,4),w=u=>.83*(1-.83*Math.pow(u,4));
 for(let s of [-1,1]){
   let r=s*w(k),t=s*w(m);
   B.quad(p(r*.7,.01,k*3.9),p(t*.7,.01,m*3.9),p(t,h(m),m*3.9),p(r,h(k),k*3.9),i%2?0x633922:0x694428);
   rod(p(r,h(k),k*3.9),p(t,h(m),m*3.9),size*.05,0xb87d45,5)
 }
 B.quad(p(-w(k)*.76,.08,k*3.9),p(w(k)*.76,.08,k*3.9),p(w(m)*.76,.08,m*3.9),p(-w(m)*.76,.08,m*3.9),i%2?0x875331:0x81502f);
 if(i%3===1)rod(p(-w(k),h(k)-.06,k*3.9),p(w(k),h(k)-.06,k*3.9),.07*size,0x936140);
 }
 for(let s of [-1,1]){B.quad(p(-.141,.826,s*3.9),p(.141,.826,s*3.9),p(.1,.007,s*3.9),p(-.1,.007,s*3.9),plank);rod(p(-.157,.845,s*3.9),p(.157,.845,s*3.9),.038*size,0xc19358)}
 if(freight)for(let i=0;i<4;i++)barrel(...p(.03,.18,(i-2)*.94),size*.46,0x926136)
 if(fig){person(...p(0,.22,2.3),size*.91);rod(p(.27,2.81,.96),p(.63,-.1,3.5),size*.037,plank,6)}
}
function roof(x,y,z,w,d,rise,straw,angle=0,red=false){
 const tf=(a,b,c)=>[x+a*cos(angle)+c*sin(angle),y+b,z-a*sin(angle)+c*cos(angle)];
 let hue=straw?0xae7a38:0x576661;
 for(let side of [-1,1]){
  let n=Math.round(w*(B.river?3:straw?20:6.4)),p=i=>w*(i/n-.5);
  for(let j=0;j<n;j++){
   let a=p(j),b=p(j+1),dz=side*d*.5*(1+(rand()-.5)*(straw?.039:.006)),lift=u=>red?.44*Math.pow(Math.abs(u)*2/w,5):.04*Math.pow(Math.abs(u)*2/w,3),k=lift(a),m=lift(b);
   let c=tint(hue,(straw?.83:.89)+rand()*(straw?.37:.21));
   let A=tf(a,rise+k,0),C=tf(b,rise+m,0),E=tf(b,m,dz),G=tf(a,k,dz);
   B.quad(A,G,E,C,c);B.quad(G,tf(a,k-(straw?.22:.13),dz),tf(b,m-(straw?.22:.13),dz),E,tint(c,.82));
   if(!straw||j%4===2)rod(A,G,straw?.018:.043,tint(c,1.11),straw?3:5);
   if(straw&&!B.river)for(let f=1;f<5;f++) {
    let s=f/5,h=(1-s)*rise;
    B.tri(tf(a,h+k+.012,s*dz),tf(b,h+m+.012,s*dz),tf(a,h+k-.16,(s+.05)*dz),tint(c,.8));
   }
  }
  for(let i=0;i<=(straw?3:9);i++){let f=i/(straw?4:10);rod(tf(-w/2,(1-f)*rise-.116,f*side*d/2),tf(w/2,(1-f)*rise-.116,f*side*d/2),.055,straw?wood:0x444c4b)}
  for(let j of [-1,1])rod(tf(j*w/2,red?.38:0,d*side/2),tf(j*w/2,rise+(red?.41:0),0),.105,red?0xb45631:0x765132,5);
 }
 const cc=red?0xb6572d:straw?0xbf904c:0x78786a;
 rod(tf(-w*.51,rise,.0),tf(w*.51,rise,0),.125,cc,7);
 for(let j of [-1,1])if(red)rod(tf(j*w*.33,rise,0),tf(j*w*.55,rise+.74,0),.16,cc,6,.048);
}
function lodge(x,z,w,d,style='farm',opts={}){
 const {hide=false,ang=0,H=2.55}=opts,straw=['shop','hut','shopBack','dye'].includes(style),open=['shop','dye','temple','hut'].includes(style),red=style==='temple';
 const p=(a,b,c)=>[x+a*cos(ang)+c*sin(ang),b,z-a*sin(ang)+c*cos(ang)],
 block=(a,b,c,u,v,k,col)=>box(...p(a,b,c),ang?k:u,v,ang?u:k,col);
 const rise=.28*d,post=red?0x9e351c:0x664129;
 block(0,0,0,w+.26,.18,d+.3,0x87765b);
 block(0,.18,0,w,.08,d,0xc3a571);
 block(0,.25,-d/2,w,H-.22,.14,clay);
 let colour=['farm','temple'].includes(style)?0xab6448:style==='hut'?0x997446:0xc5985f;
 for(let j of [-1,1]){
  let u=j*w/2;
  block(u,.25,0,.14,H-.25,d,colour);
  block(u,.23,0,.19,.34,d+.04,0x8b7961);
  if(!hide)B.tri(p(u,H,d/2),p(u,H+rise+.19,0),p(u,H,-d/2),colour);
  let layers=Math.floor(H/.23);
  for(let i=3;i<layers;i++){
   block(u,.23*i,0,.15,.016,d,lerpcol(colour,0x392c1f,.2));
   for(let k=-d/2+.45*(i%2);k<d/2;k+=.90)block(u,.23*i,k,.15,.23,.015,tint(colour,.88));
  }
  for(let k of [-.5,0,.5])block(u,.21,d*k,.2,H-.06,.2,post);
  block(u,H-.12,0,.23,.19,d+.24,post);
 }
 block(0,H-.25,d*.5,w+.35,.28,.22,post);
 if(!open){
  for(let j of [-1,1]){
   let len=(w-1.14)*.5;
   block(j*(.57+len/2),.25,d/2,len,H-.22,.15,colour);
   let xx=j*w*.309;
   block(xx,.98,d/2+.08,1.04,.91,.1,0x392f21);
   for(let k=-.46;k<.5;k+=.14)block(xx+k,.98,d/2+.15,.04,.92,.05,0x927145);
   for(let k of [.95,1.43,1.89])block(xx,k,d/2+.15,1.16,.058,.061,post)
  }
  for(let i=0;i<8;i++)block((i-3.5)*.139,.23,d/2,.13,2.05,.11,tint(plank,.83+rand()*.3));
  block(0,2.25,d/2+.08,1.39,.18,.13,wood)
 }else{
  for(let j of [-1,1]){
   block(j*w*.39,.2,d*.5,.79,H-.22,.15,post);
   for(let k=-.34;k<.39;k+=.119)block(j*w*.39+k,.3,d*.5+.09,.083,H-.5,.06,tint(plank,.86+.28*rand()));
  }
 }
 let m=red?4:2;
 for(let j=0;j<=m;j++){
  if(j===1&&m===2)continue;
  let a=(j/m-.5)*w*.93;
  tube(...p(a,.12,d*.5+.42),.105,H-.16,.104,post,8);
  tube(...p(a,.03,d*.5+.42),.17,.26,.149,0x827765,7)
 }
 block(0,H-.16,d/2+.42,w+.6,.18,.22,post);
 if(!hide)roof(x,H+.08,z,w+.93,d+1.46,rise+.32,straw,ang,red);
 if(style==='shop'||red||style==='shopBack'){
   let k=red?-.3:style==='shop'?d*.42:0;
   block(0,.27,k,w*.62,.77,.67,red?0x6e2013:plank);block(0,1.04,k,w*.67,.12,.77,0x925c31);
   for(let i=-1;i<=1;i++){
    tube(...p(.79*i,1.16,k),.23,.19,.305,red?0xb38a32:reeds,12);
    round(...p(.79*i,1.34,k),.29,.13,.29,[0x96502b,0xdead6b,0x908338][i+1],9)}
   if(red){block(0,.25,-d*.38,w*.74,1.98,.3,0x67271b);for(let j of [-1,1]){
     tube(...p(j*w*.32,H-.77,d/2+.2),.241,.57,.23,0x972d17,10);block(j*1.23,.28,-.8,.16,1.43,.16,0xcd9e3c)}
    block(0,H-.28,d/2+.58,w*.29,.43,.075,0x273b34);
   }else{for(let k of [.4,1.15,1.86]){
    block(.07,k,-.39*d,w*.83,.087,.6,wood);for(let i=-2;i<=2;i++)tube(...p(i*.63,k+.08,-.39*d),.16,.38,.127,pick([0x234c5a,0x6e4129,0xad8553]),8)}
    barrel(...p(-.327*w,.25,-.12),.44);
   }
 }
}


function house(i,state){
 const m=new Maker(722);m.cast=28;m.maxH=11;
 const known=i===0&&state.known,hide=state.off||known;
 let W=i===3?17:13,D=i===0?17:13;
 box(0,-.49,0,W,.46,D,0x9a7852);box(0,-.12,0,W,.12,D,known?0xe4ccaa:0xc4ad7d);
 if(!known){
  for(let n=0;n<1900;n++){
   let x=(rand()-.5)*W,z=(rand()-.5)*D,a=.028+rand()*.073;
   B.tri([x,.012,z],[x+a,.012,z-.029],[x,.012,z+.07],tint(0xbda270,.88+rand()*.38))
  }
 }
 if(i===0){
  sheet(0,.023,7.1,W,2.79,0xb6946a);
  sheet(0,.04,-6.94,W,3.12,0x67948a,1);
  let edge=0x3b4c3f;
  if(known){
   for(let [z,w,d,v] of [[3.09,4.5,4.2,0x598372],[-2.55,5.4,4.68,0x3d6c5b]]){
    box(0,.05,z,w,.07,d,v);
    for(let j of [-1,1]){box(j*w*.5,.12,z,.06,.05,d,edge);box(0,.12,z+j*d*.5,w,.05,.06,edge)}
   }
   for(let j of [-1,1])box(j*4.72,.05,0,3.41,.08,10.4,0xad8961);
   m.label(-4.74,.12,0,'北鄰 · 永賞店','Yongshang');m.label(4.74,.12,0,'南鄰 · 蔡家店','Cai Guishuo');
  }else{
   lodge(0,3.09,4.5,4.2,'shop',{hide});lodge(0,-2.55,5.4,4.68,'shopBack',{hide});
   for(let j of [-1,1]){
    for(let k=0;k<8;k++)box(j*3.07,0,k*1.38-4.8,.083,1.21,.08,plank);
    box(j*3.07,.75,0,.072,.065,10,plank);box(j*3.07,.27,0,.073,.07,10,plank);
    for(let a=0;a<2;a++)barrel(j*2.44,.04,4.89-.7*a,.35);
    bamboo(j*3.9,.035,-5.27,4.8,10)
   }
   canopy(-5,.02,-2.42,4.64);bamboo(4.6,.03,-1.44,3.54,9);canopy(5.4,.03,-3.6,3.32);for(let n=0;n<16;n++){let side=n%2?1:-1;round(side*(3.84+rand()*2),.26,-4.3+rand()*3,.76,.49,.78,pick([0x6f813b,0x708f45,0x485e32]),6)}
   person(-1.2,.02,6.83,.86,true);barrel(-2.015,.05,6.95,.33);
   box(.04,.03,.43,1.2,.06,1.45,0x968970)
  }
  if(hide){
   m.label(0,.35,7.55,'西 · 街路','W · street');m.label(0,.38,-6.4,'東 · 埤塘','E · pond');
   m.label(0,known?.18:1.3,3.3,'前間','Front');m.label(0,known?.18:1.3,-2.32,'後間','Rear')
  }
 }else if(i===6){
  sheet(0,.05,3.61,W,5.78,0x5d8f85,1);
  lodge(-2.5,-2.9,4.2,3.21,'hut',{hide});bamboo(4,.041,-4.2,5);canopy(5,.008,-1.3,5);
  for(let k=-4;k<=4;k++){
    box(2.27,.23,1.3+k*.257,2.55,.18,.24,tint(0x955f35,.8+rand()*.45));
    if(k%4===0)for(let j of [-1,1])tube(2.25+j*1.2,.06,1.3+k*.257,.097,.68,.08,wood)
  }
  punt(.4,.06,3.59,1.27,true,true);person(2.48,.46,1.84,.99,false);
  for(let a=-3;a<1;a++)barrel(a,.05,-.21,.45);
  for(let k=0;k<45;k++)round(-3.2+rand()*6,.063,.67+.61*rand(),.24,.18,.17,pick([0xb5ad9e,0x776e53,0xb18b5e]),6)
 }else{
  if(i===3){
   lodge(0,-3.65,10.5,3.55,'farm',{hide});
   for(let j of [-1,1])lodge(j*5.21,1.85,6.8,3.57,'farm',{hide,ang:-j*pi/2});
   barrel(1.06,.038,1.7,.48);sheet(-.56,.049,.7,3.9,2.16,0xe3b559);
  }else{
   lodge(0,-1, i===4?8.85:i===1?4.53:6.46,i===1?3.6:4.53,['','hut','earth','','temple','dye'][i],{hide,H:i===4?3.42:2.55});
   if(i===4){
    tube(0,.05,3.27,.43,1.17,.3,0x655c41);tube(0,1.13,3.27,.33,.59,.69,0x87733c);
    for(let j of [-1,1])tube(j*3.23,.04,3.74,.49,1.6,.22,0x897a68)
   }
   if(i===5){
    for(let k=-1;k<=1;k++)barrel(-1.4+k*1.81,.03,3.45,.74,0x785837,true);
    for(let j of [1,4.1])tube(4.33,.02,j,.048,2.5,.044,plank);
    box(4.33,2.47,2.57,.12,.12,3.4,plank);
    for(let k=0;k<3;k++)box(4.33,1-.19*k,1.59+k,.09,1.49+.19*k,.93,[0x26506a,0x2c4b5d,0x204771][k]);
   }else if(i!==4)for(let j of [-1,1])barrel(-2+j*.5,.02,2.43,.45);
  }
  for(let j of [-1,1]){
   canopy(j*(W*.5-1.22),.02,-4.2,5.3);bamboo(j*(W*.5-.74),.01,-1,5,8)
  }
  person(1.6,.02,3.6,.94,i!==4,0x445c61)
 }
 if(!known)for(let i=0;i<360;i++){
  let x=(rand()-.5)*W*.99,z=(rand()-.5)*D;if(Math.abs(x)<W*.36||z>D*.36||z<-D*.306)continue;
  for(let k=0;k<6;k++){let s=rand()-.5,u=rand()-.5;
  m.tri([x,.025,z],[x+.11,.024,z+.066],[x+.61*s,.08+.41*rand(),z+.37*u],pick([0x9b8e39,0x637236,0x7c893a]))}
 }
 return m.build()
}
// Plan coordinates are digitized in a 960 x 480 crop of the Meiji survey.
const trace=[[12,-15],[51,16],[57,54],[50,92],[68,156],[89,222],[112,274],[151,285],[192,281],[211,328],[223,353],[255,355],[289,333],[303,303],[324,328],[337,354],[325,410],[334,458],[357,471],[391,460],[404,417],[450,428],[488,410],[536,408],[572,390],[606,367],[604,323],[616,299],[603,257],[628,230],[620,189],[641,153],[685,129],[722,101],[779,89],[843,100],[886,120],[906,160],[961,166]];
function relief(idx,texture){
 let m=new Maker(945);let cols=193,rows=97,points=[],layer=texture||(idx>=5);
 m.tex=layer?(idx===6?'wide-now':'wide-old'):null;
 const high=(a,b)=>Math.max(0,(dem[cap(Math.round(b),0,96)*193+cap(Math.round(a),0,192)]-1)*.0138);
 function loc(u,v){return [(u-96)/8,high(u,v),(v-48)/8]}
 const hue=(u,v)=>{
  let h=high(u,v);
  if(layer)return 0xFFFFFF;
  let c=h<.54?[0xb4ac66,0xc4b272,0xbfa958,0xa8b070,0xb6ad6c,0x98a361][Math.abs((Math.floor(u/5.5)*17+Math.floor(v/3.3)*7+Math.floor(3*sin(u*.33)*cos(v*.06)))%6)]:h<.82?0x929d55:h<1.35?0x658352:h<2.03?0x486e50:h<3?0x315844:0x265343;
  return tint(c,.96+.06*rand())
 };
 for(let j=0;j<rows;j++)for(let i=0;i<cols;i++)points.push(loc(i,j));
 for(let j=0;j<rows-1;j++)for(let i=0;i<cols-1;i++){
  let u=j*cols+i,c=hue(i,j);m.quad(points[u],points[u+cols],points[u+cols+1],points[u+1],c,layer?2:0)
 }
 const wall=(p,q)=>{let a=[p[0],-.53,p[2]],b=[q[0],-.53,q[2]];m.quad(p,q,b,a,0x87754e);m.quad(a,b,[q[0],-.67,q[2]],[p[0],-.67,p[2]],0x5b4e33)};
 for(let i=0;i<192;i++)for(let j of [0,96])wall(loc(i,j),loc(i+1,j));
 for(let j=0;j<96;j++)for(let i of [0,192])wall(loc(i,j),loc(i,j+1));
 if(!layer){
  const river=new T.CatmullRomCurve3(trace.map(([x,z])=>new V(x,0,z)),false,'catmullrom',.42);
  for(let j=0;j<430;j++){
   let f=i=>river.getPoint(i/430),p=f(j),q=f(j+1),rt=river.getTangent(j/430),rs=river.getTangent((j+1)/430);
   function side(v,s,w){let r=v===p?rt:rs,u=(v.x+r.z*w*s)/5,b=(v.z-r.x*w*s)/5;return [(u-96)/8,high(u,b)*.28+high(v.x/5,v.z/5)*.72+.132,(b-48)/8]}
   let pu=side(p,-1,5.2),pv=side(p,1,5.2),qu=side(q,-1,5.2),qv=side(q,1,5.2);
   B.quad(pu,pv,qv,qu,0x30736f,1);
   for(let i of [-1,1])B.quad(side(p,i,7.9),side(q,i,7.9),side(q,i,5.2),side(p,i,5.2),0xd6b979)
  }
  for(let i=0;i<1130;i++){
   let u=rand()*191,v=rand()*95,[x,h,z]=loc(u,v);
   if(h<.88||h>3.89)continue;
   canopy(x,h-.061,z,.18+.29*rand(),0)
  }
  for(let k=0;k<4;k++){
   let [a,b,s,u]=markers[k];
   let n=idx===0?2:idx===1?9:idx===2?13:idx===3?18:26;
   for(let i=0;i<n;i++){
    let v=s*192+(i%4-1.5)*1.98,w=u*96+(Math.floor(i/4)-n/8)*1.85,x=(v-96)/8,z=(w-48)/8,h=high(v,w);
    box(x,h,z,.171,.131,.14,0xd4a76d);
    for(let j of [-1,1])B.quad([x-.11,h+.14,z+j*.083],[x+.11,h+.14,z+j*.083],[x+.11,h+.226,z],[x-.11,h+.226,z],j>0?0x8f4329:0x613628)
   }
  }
 }
 for(let [a,b,x,z] of markers)m.label((x-.5)*24,high(192*x,96*z)+.24,(z-.5)*12,a,b);
 return m.build()
}
function center(z){return 3.6*sin(.067*z)-.85*sin(.141*z)}
function reach(){
 const m=new Maker(462);m.river=true;m.cast=233;m.zOff=89;m.maxH=16;
 for(let j=-204;j<25;j+=2)for(let d of [-1,1]){
  let w=j=>8.86+1.26*cos(j*.085)+.34*sin(j*.32);
  let edge=(k,g,h)=>[center(k)+d*(w(k)+g),h,k];
  let stripe=(a,b,h,l,c,kind=0)=>m.quad(edge(j,a,h),edge(j,b,l),edge(j+2,b,l),edge(j+2,a,h),c,kind);
  stripe(-w(j)-.28,.37,0,0,0x478887,1);stripe(-.5,2,-.12,.61,tint(0xbca277,.96+rand()*.08));stripe(2,28,.61,.99,0x89924b);stripe(28,70,.99,7+2*sin(.35*j),0x688450);
  if(j%4===0){
   for(let i=0;i<3;i++){
    let x=36+i*21,rr=j=>14+sin(j*.065+i)*6+3*cos(j*.225+i)+i*3;
    B.quad(edge(j,x-19,.84),edge(j,x,rr(j)),edge(j+4,x,rr(j+4)),edge(j+4,x-19,.84),[0x3d6446,0x38594b,0x3f6556][i]);
   }
   for(let i=0;i<5;i++)canopy(...edge(j+rand()*5,14+rand()*18,.65),6+rand()*10,0)
  }
  let exposed=(j<-30&&j>-72)||(j<-88&&j>-119);
  if(!exposed&&j%4===0)canopy(...edge(j,3+rand()*7,.51),3.8+rand()*5,1);
  if(j%8===0&&!exposed)bamboo(...edge(j,2.28,.58),5+rand()*5,5);
  if(!exposed||d===-1){
   for(let m=0;m<3;m++){
    let p=edge(j+rand()*2,1.22+rand()*1.4,.36);
    for(let f=-3;f<=3;f++){
     let x=p[0],z=p[2],a=f*.68+rand()*.32,h=.32+rand()*.85,w=.38+.72*rand();
     let s=[x,p[1],z],q=[x+cos(a)*w,p[1]+h*.72,z+sin(a)*w],l=[x+cos(a)*w*.5-.1*sin(a),h+.34,z+sin(a)*w*.5+.1*cos(a)],r=[x+cos(a)*w*.5+.1*sin(a),h+.31,z+sin(a)*w*.5-.1*cos(a)];
     let hue=pick([0x66783e,0x809044,0x526535,0xb1ae53]);B.tri(s,l,r,hue);B.tri(l,q,r,tint(hue,1.07))
    }
   }
   if(j%4===0)round(...edge(j,2.89,.8),1.85,.93,1.92,pick([0x476734,0x697734,0x576e46]),7);
  }
  if(j%2===0){
   let amt=j<-118?5:2;
   for(let i=0;i<amt;i++){let r=.25+rand()*(amt>2?.93:.52);
    round(...edge(j+rand()*2,(rand()-.8)*(amt>2?5:2),.043),r,r*.86,r*.89,pick([0x93866a,0xb5a07d,0x77785e,0x665e4e]),6)}
  }
 }
 for(let z=-204;z<15;z+=2)m.quad([center(z)-2,-.025,z],[center(z)+2,-.025,z],[center(z+2)+2,-.025,z+2],[center(z+2)-2,-.025,z+2],0x478887,1);
 for(let i=0;i<480;i++){
  let z=-rand()*190,x=center(z)+(rand()-.5)*14;
  sheet(x,.028,z,.11+rand()*.72,.022+rand()*.045,pick([0x94b5a5,0xe3d097,0x669689]),3)
 }
 const cz=-13,xx=center(cz);
 for(let x of [-12,-5.6,5.6,12]){
  for(let d of [-1,1]){
   box(x,-.15,cz+d*.81,.44,6.27,.38,wood);rod([x,2.3,cz+d*.81],[x+2.37,5.54,cz+d*.81],.162,plank);
   rod([x,2.3,cz+d*.81],[x-2.37,5.54,cz+d*.81],.162,plank)
  }
  box(x,5.35,cz,.56,.45,3,wood)
 }
 for(let i=0;i<4;i++)box(0,5.75+i*.22,cz,38,.204,2.14,tint(plank,.85+rand()*.24));
 for(let i=-17;i<18;i++)for(let d of [-1,1])box(i,5.65,cz+1.1*d,.11,1.13,.13,wood);
 for(let j=0;j<4;j++){let z=-81-j*7,x=center(z)+13.86;
   lodge(x,z,6.46,4.36,j%2?'dye':'shop',{ang:-pi/2,H:3.49});
   for(let k=0;k<3;k++)barrel(x-3,.44,z-1.5+k*1.4,.58,plank,true);
   person(x-4.5,.51,z-.4,.92,j%2===0,0x697584);
   if(j>0){for(let a of [-1,1])tube(x-3.61,.29,z+2.5*a,.055,2.69,.052,wood);
   box(x-3.61,2.92,z,.16,.14,5.7,plank);for(let a=-1;a<=1;a++)box(x-3.62,1.25,z+a*1.47,.11,1.7,1.33,pick([0x274966,0x203e54,0x47687b]))}
 }
 for(let j=0;j<6;j++)for(let k=0;k<6;k++){
  let z=-34-j*5,x=center(z)-(11+k*3.3);
  box(x,.64,z,3.2,.25,4.75,pick([0xbbb449,0x9ca03f,0xbba253]));
 }
 for(let i=0;i<8;i++)round((i-4)*13,-8,-192-25*rand(),38,25+rand()*23,30,0x365e48,10);
 punt(center(-56)-4.7,.05,-56,.93,false,true);
 punt(center(-124)+4.8,.05,-124,1.06,false,true);person(center(-124)+3.53,-.33,-121,1);
 return m.build()
}


// Interleaved colours are authored in display space for parity with the software render path.
const vert=`
attribute vec3 color;
attribute float kind;
varying vec3 base;
varying vec3 world;
varying float mode;
varying vec2 terrainUV;
varying float away;
void main(){
 base=color;mode=kind;terrainUV=uv;world=(modelMatrix*vec4(position,1.)).xyz;
 vec4 view=modelViewMatrix*vec4(position,1.);away=-view.z;
 gl_Position=projectionMatrix*view;
}`;
const frag=`
varying vec3 base;
varying vec3 world;
varying float mode;
varying vec2 terrainUV;
varying float away;
uniform float time;
uniform vec3 tone,shinfo;
uniform bool river;
uniform sampler2D scan;
uniform sampler2D occlusion;
float hash(vec2 p){return fract(sin(dot(p,vec2(47.857,67.09)))*31005.13);}
void main(){
 vec3 c=base;
 if(mode>.5&&mode<1.5){
  vec2 v=world.xz;float x=v.x,y=v.y;
  float rip=.49*sin(y*15.+1.5*sin(x*6.+y*7.+time)+time*1.8)+.37*cos(x*7.+sin(y*1.3+time)+y*25.+time)+.43*sin(x*9.+y*22.-time*.77+sin(y*2.+time))+ .32*sin(y*51.+cos(x*14.+time)+time);
  if(!river)rip*=.52;
  float lum=smoothstep(0.83,1.26,rip)*.65;
  if(river){
   float h=exp(-.053*away);
   float dist=abs(x-3.6*sin(.067*y)+.85*sin(.141*y));
   c=mix(vec3(.66,.765,.702),vec3(.16,.39,.36),min(.94,dist*.1+h*.53+.15*rip));
   float glimmer=1.-smoothstep(1.,4.,abs(x-cameraPosition.x+sin(y*.3)*.6+1.4));
   c+=vec3(.28,.157,.064)*glimmer*(.7+.38*rip);
   lum*=.21+glimmer;
   float trees=smoothstep(4.1,8.2,dist+sin(y*.58)*1.16+rip*.91);
   c=mix(c,vec3(.145,.255,.165),trees*.79);
   float supportX=abs(abs(x+rip*.24)-5.6);
   c=mix(c,vec3(.24,.16,.087),.68*(1.-smoothstep(.2,.5,supportX))*step(-13.,y)*(1.-smoothstep(-12.,-5.,y)));
  }
  c+=vec3(rip*.032)+lum*vec3(.76,.67,.43);
 }else if(mode>1.5&&mode<2.5){
  c=base*mix(vec3(.94,.869,.696),vec3(1.,.98,.94),.44)*texture2D(scan,terrainUV).rgb;
 }
 if(shinfo.x>0.){
  vec2 uv=(world.xz+world.y*vec2(.55,-.44)+vec2(0.,shinfo.z))/shinfo.x+.5;
  float p=0.;
  if(river) p=9.*smoothstep(.44,1.7,texture2D(occlusion,uv).r*shinfo.y-world.y);else for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
   float d=texture2D(occlusion,uv+vec2(float(i),float(j))*.00145).r*shinfo.y;
   p+=smoothstep(.06,.26,d-world.y);
  }
  c*=mix(vec3(1.),vec3(.53,.59,.65),p*.11);
 }
 if(river){float f=1.-exp(-.000232*away*away);c=mix(c,vec3(.92,.858,.687),min(.98,f));}
 else if(shinfo.x>0. && mode<.5){
  float g=hash(floor(world.xz*78.+world.y*89.));
  c+=vec3(.047*(g-.5));
  if(world.y<.021)c*=.94+.05*sin(world.x*1.35+cos(world.z*2.1))+.023*cos(world.z*5.);
 }
 c+=.023*(hash(floor(gl_FragCoord.xy))-.5);
 gl_FragColor=vec4(c*tone,1.);
}`;
const bitmap={};
function loadTex(key,cb){
 if(!key)return;
 if(bitmap[key]){cb(bitmap[key]);return}
 let im=new Image();im.onload=()=>{
  let c=document.createElement('canvas');c.width=im.width;c.height=im.height;let g=c.getContext('2d');g.drawImage(im,0,0);
  bitmap[key]={pic:c,w:im.width,h:im.height,px:g.getImageData(0,0,im.width,im.height).data};cb(bitmap[key])
 };im.src=images[key]
}
function drawMesh(data){
 let sh=null;
 if(data.cast){
  sh=new T.DataTexture(data.depth,data.N,data.N,T.RedFormat,T.UnsignedByteType);
  sh.needsUpdate=true
 }
 const mat=new T.ShaderMaterial({side:T.DoubleSide,vertexShader:vert,fragmentShader:frag,uniforms:{time:{value:0},tone:{value:new V(1,1,1)},scan:{value:null},river:{value:!!data.river},occlusion:{value:sh},shinfo:{value:new V(data.cast,data.maxH,data.zOff)}}});
 let v=new T.Mesh(data.g,mat);v.userData=data;
 v.frustumCulled=false;return v
}
function disposeMesh(q){if(!q)return;let u=q.material.uniforms;u.scan.value?.dispose();u.occlusion.value?.dispose();q.geometry.dispose();q.material.dispose();q.removeFromParent()}
class Software{
 constructor(c){this.ctx=c.getContext('2d');this.c=c}
 resize(w,h){
  let k=Math.min(1.24,Math.sqrt(850000/(w*h)));this.w=this.c.width=Math.ceil(w*k);this.h=this.c.height=Math.ceil(h*k);
  this.im=this.ctx.createImageData(this.w,this.h);this.z=new Float32Array(this.w*this.h);this.hit=new Uint32Array(this.z.length)
 }
 draw(scene,cam,tm,tone,moving){
  let w=this.w,h=this.h;const props=scene.children[0].userData;
  let {tex,depth,N,cast,maxH,zOff,river}=props,bm=bitmap[tex];
  if(moving){let k=Math.min(1,Math.sqrt((river?192000:255000)/(w*h)));w=Math.ceil(w*k);h=Math.ceil(h*k)}
  if(this.im.width!==w||this.im.height!==h){this.c.width=w;this.c.height=h;this.im=this.ctx.createImageData(w,h)}
  let dst=this.im.data,Z=this.z,hit=this.hit;
  Z.fill(0,0,w*h);
  const proj=new T.Matrix4().multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
  function raster(X,Y,b,A,C,g,M,K,r,attribute){
   let L=Math.max(0,Math.ceil(Math.min(X,A,M))),R=Math.min(w-1,Math.max(X,A,M)),U=Math.max(0,Math.ceil(Math.min(Y,C,K))),D=Math.min(h-1,Math.max(Y,C,K));
   if(L>R||U>D)return;
   let det=(C-K)*(X-M)+(M-A)*(Y-K);if(!det)return;
   let aa=(C-K)/det,ab=(M-A)/det,ba=(K-Y)/det,bb=(X-M)/det;
   let idz=aa*(b-r)+ba*(g-r);
   for(let v=U;v<=D;v++){
    let s=aa*(L-M)+ab*(v-K),u=ba*(L-M)+bb*(v-K);
    let low=0,high=R-L,a1=-.00001-s,a2=-.00001-u,a3=-1.00001+s+u,d=-aa-ba;
    if(aa>0)low=Math.max(low,a1/aa);else if(aa<0)high=Math.min(high,a1/aa);else if(a1>0)continue;
    if(ba>0)low=Math.max(low,a2/ba);else if(ba<0)high=Math.min(high,a2/ba);else if(a2>0)continue;
    if(d>0)low=Math.max(low,a3/d);else if(d<0)high=Math.min(high,a3/d);else if(a3>0)continue;
    low=Math.ceil(low);if(low>high)continue;
    let end=v*w+L+high,z=r+s*(b-r)+u*(g-r)+low*idz;
    for(let f=v*w+L+low;f<=end;f++,z+=idz)if(z>Z[f]){Z[f]=z;hit[f]=attribute}
   }
  }
  // Clip polygons that cross the camera plane before dividing by w.
  function clip(p,k,a,attr){
   const q=[];
   for(let i=k;i<k+9;i+=3){
    let x=p[i],y=p[i+1],z=p[i+2];q.push([a[0]*x+a[4]*y+a[8]*z+a[12],a[1]*x+a[5]*y+a[9]*z+a[13],a[3]*x+a[7]*y+a[11]*z+a[15]])
   }
   let out=[];
   for(let j=0;j<3;j++){
    let x=q[j],y=q[(j+1)%3];
    if(x[2]>=.06)out.push(x);
    if((x[2]<.06)!==(y[2]<.06)){let f=(.06-x[2])/(y[2]-x[2]);out.push([mix(x[0],y[0],f),mix(x[1],y[1],f),.06])}
   }
   for(let v of out){v[0]=(.5+.5*v[0]/v[2])*w;v[1]=(.5-.5*v[1]/v[2])*h;v[2]=1/v[2]}
   for(let n=1;n<out.length-1;n++)raster(...out[0],...out[n],...out[n+1],attr)
  }
  for(let q of scene.children){
   let {p,c,m}=q.userData;
   let a=proj.clone().multiply(q.matrixWorld).elements;
   let bow=q.userData!==props;
   for(let j=0;j<p.length;j+=9){
    let x=p[j],y=p[j+1],z=p[j+2];
    if(river&&!bow&&(z>cam.position.z+8&&Math.abs(sceneState.turn)<.28||z<cam.position.z-120&&Math.abs(x)<30))continue;
    let mW=a[3]*x+a[7]*y+a[11]*z+a[15],nW=a[3]*p[j+3]+a[7]*p[j+4]+a[11]*p[j+5]+a[15],pW=a[3]*p[j+6]+a[7]*p[j+7]+a[11]*p[j+8]+a[15];
    if(mW<.06&&nW<.06&&pW<.06)continue;
    let attr=c[j]|(c[j+1]<<8)|(c[j+2]<<16)|((bow?4:m[j/3])<<24);
    if(mW<.06||nW<.06||pW<.06){clip(p,j,a,attr);continue}
    let u=a[0]*x+a[4]*y+a[8]*z+a[12],v=a[0]*p[j+3]+a[4]*p[j+4]+a[8]*p[j+5]+a[12],r=a[0]*p[j+6]+a[4]*p[j+7]+a[8]*p[j+8]+a[12];
    if((u>mW&&v>nW&&r>pW)||(u<-mW&&v<-nW&&r<-pW))continue;
    let U=a[1]*x+a[5]*y+a[9]*z+a[13],V=a[1]*p[j+3]+a[5]*p[j+4]+a[9]*p[j+5]+a[13],R=a[1]*p[j+6]+a[5]*p[j+7]+a[9]*p[j+8]+a[13];
    if((U>mW&&V>nW&&R>pW)||(U<-mW&&V<-nW&&R<-pW))continue;
    raster((.5+.5*u/mW)*w,(.5-.5*U/mW)*h,1/mW,(.5+.5*v/nW)*w,(.5-.5*V/nW)*h,1/nW,(.5+.5*r/pW)*w,(.5-.5*R/pW)*h,1/pW,attr)
   }
  }
  const a=cam.matrixWorld.elements,b=cam.projectionMatrix.elements;
  let ix=2/w/b[0],iy=-2/h/b[5];
  for(let v=0;v<h;v++){
   let u=-1/b[0],t=1/b[5]+v*iy;
   let x0=a[0]*u+a[4]*t-a[8],y0=a[1]*u+a[5]*t-a[9],z0=a[2]*u+a[6]*t-a[10];
   for(let x=0,idx=v*w;x<w;x++,idx++){
    let id=idx*4;if(!Z[idx]){dst[id+3]=0;continue}
    let tag=hit[idx],kind=tag>>>24,d=1/Z[idx],r=tag&255,g=tag>>8&255,bl=tag>>16&255;
    let xx=a[12]+(x0+a[0]*ix*x)*d,zz=a[14]+(z0+a[2]*ix*x)*d;
    if(kind===1){
     let w1=Math.sin(16*zz+tm+1.7*Math.sin(6*xx+zz*2+tm)),w2=Math.cos(46*zz+7*xx-tm+Math.sin(xx*11+tm*1.2)),wave=w1*.59+w2*.49;
     let sparkle=wave>.89?39:0;
     if(river){
      let f=Math.min(.94,Math.abs(xx-center(zz))*.099+Z[idx]*1.66+wave*.11);
      let sun=Math.max(0,1-Math.abs(xx-a[12]+1.5+wave*.5)*.36);
      r=175-f*144+sun*53;g=193-f*106+sun*24;bl=183-f*108+sun*8;sparkle*=.22+sun*1.3
     }
     r+=8*wave+sparkle;g+=9*wave+sparkle*.9;bl+=7*wave+sparkle*.68
    }else if(kind===2&&bm){
     const u0=((Math.min(bm.w-1,Math.max(0,(.5+xx/24)*bm.w))|0)+(Math.min(bm.h-1,Math.max(0,(.5+zz/12)*bm.h))|0)*bm.w)*4;
     r*=bm.px[u0]/264;g*=bm.px[u0+1]/275;bl*=bm.px[u0+2]/307
    }
    if(cast&&kind!==4){
     let yy=a[13]+(y0+a[1]*ix*x)*d,sx=(.5+(xx+yy*.55)/cast)*N+.5|0,sy=(.5+(zz-yy*.44+zOff)/cast)*N+.5|0;
     if(depth[sx+sy*N]*maxH/255>yy+(river?.51:.146)){r*=.62;g*=.68;bl*=.72}
    }
    if(river){let f=Math.min(.98,1-Math.exp(-.000211*d*d));r+=(227-r)*f;g+=(214-g)*f;bl+=(178-bl)*f}
    let noise=((Math.imul(idx^89752,1283801)>>>23)/512-.5)*6;
    dst[id]=r*tone[0]+noise;dst[id+1]=g*tone[1]+noise;dst[id+2]=bl*tone[2]+noise;dst[id+3]=255
   }
  }
  this.ctx.putImageData(this.im,0,0)
 }
}
function press(root,i){$$('button[data-i]',root).forEach(x=>x.setAttribute('aria-pressed',+x.dataset.i===i))}
function binding(id,fn){let root=$(id);$$('button[data-i]',root).forEach(x=>x.onclick=()=>{press(root,+x.dataset.i);fn(+x.dataset.i)})}
const rigs={},sceneState={date:3,texture:false,light:0,building:0,known:false,off:false,port:-1,travel:0,playing:false,turn:0,tilt:0};
const tones=[[1,1,1],[1.18,.86,.61],[.51,.64,.83]];
let boatTime=0;
class Stage{
 constructor(id){
  this.id=id;this.el=$('#'+id);this.surface=$('.touchsurface',this.el);this.canvas=$('canvas',this.el);this.points=$('.points',this.el);this.scene=new T.Scene();this.cam=new T.PerspectiveCamera(34,1,.046,360);
  this.view=this.id==='terrain';this.ride=this.id==='ride';this.visible=false;this.tone=tones[0];
  this.defaults();this.control();
  let ob=new IntersectionObserver(rows=>{for(let e of rows){this.visible=e.isIntersecting;if(this.visible){if(!this.ready)this.init();this.resize();this.dirty=true}}},{rootMargin:'100px 0px'});ob.observe(this.el);
  new ResizeObserver(()=>{if(this.ready)this.resize()}).observe(this.el)
 }
 defaults(){
  this.yaw=this.view?-.10:this.ride?0:.68;this.pitch=this.view?.94:this.ride?0:.45;this.zoom=1;this.look=[0,this.view?.56:1.16,0];this.way=0;this.inside=0;
  if(this.ride){sceneState.turn=0;sceneState.tilt=0}
  this.dirty=true
 }
 init(){
  this.ready=true;let context;try{context=this.canvas.getContext('webgl2',{antialias:true,alpha:true,powerPreference:'low-power'});if(context){this.gl=new T.WebGLRenderer({canvas:this.canvas,context,antialias:true,alpha:true});this.gl.setPixelRatio(Math.min(1.75,devicePixelRatio));this.gl.setClearColor(0,0)}}catch(e){this.gl=null}
  if(!this.gl){
   if(context){this.canvas.replaceWith(this.canvas=this.canvas.cloneNode())}
   this.cpu=new Software(this.canvas)
  }
  this.resize();this.gen()
 }
 resize(){
  this.w=this.surface.clientWidth;this.h=this.surface.clientHeight;if(!this.w||!this.h)return;
  this.cam.aspect=this.w/this.h;
  if(this.gl){this.gl.setPixelRatio(Math.min(devicePixelRatio,Math.sqrt((this.ride?920000:1270000)/(this.w*this.h))));this.gl.setSize(this.w,this.h,false)}
  else this.cpu.resize(this.w,this.h);
  this.dirty=true
 }
 gen(){
  if(!this.ready)return;
  disposeMesh(this.obj);
  const st=sceneState;
  let s=this.view?relief(st.date,st.texture):this.ride?reach():house(st.building,st);
  this.obj=drawMesh(s);this.scene.add(this.obj);this.el.classList.toggle('smallview',this.w<650);
  if(s.tex)loadTex(s.tex,bm=>{if(this.obj.userData!==s)return;let t=new T.CanvasTexture(bm.pic);t.flipY=false;t.needsUpdate=true;this.obj.material.uniforms.scan.value=t;this.dirty=true});
  if(this.ride&&!this.bow){let g=new Maker(519);punt(0,0,0,.87,false,false,false);barrel(.09,.1,-1.56,.36);this.bow=drawMesh(g.build());this.scene.add(this.bow)}
  if(this.points){
   this.points.innerHTML=s.labels.map((p,i)=>this.view?'<button class="point" data-i="'+i+'" aria-pressed="'+(i===st.port)+'">'+p[3]+'</button>':'<span class="point">'+p[3]+'</span>').join('');
   if(this.view)binding('#terrain .points',i=>{st.port=i;showPlace(i);this.aim(i)})
  }
  this.dirty=true
 }
 aim(i){
  let p=this.obj?.userData.labels[i];if(!p)return;
  this.look=[p[0]*.62,.34,p[2]*.67];this.zoom=1.42;this.dirty=true
 }
 render(tm,moving){
  const st=sceneState,c=this.cam,asp=this.w/this.h;
  if(!asp||!this.obj)return;
  if(this.ride){
   let z=4-st.travel*150,x=center(z),ang=Math.atan2(center(z-6)-x,6),sway=reduced?0:sin(tm*1.7);
   this.bow.position.set(x,.022+sway*.023,z);this.bow.rotation.y=-ang;this.bow.rotation.z=sway*.016;
   let a=ang+st.turn;
   c.fov=asp<1?76:60;c.position.set(x-1.82*sin(ang),1.53+sway*.031,z+1.82*cos(ang));
   c.lookAt(c.position.x+10*sin(a),c.position.y-.85+st.tilt, c.position.z-10*cos(a));
   c.rotateZ(sway*.005)
  }else{
   if(!this.view&&this.inside){
    c.fov=cap(75*2.5/this.zoom,44,100);const pz=this.inside===5?4.36:-.48;
    c.position.set(0,1.64,pz);c.lookAt(-sin(this.yaw)*2.7,1.54-sin(this.pitch)*2.6,pz-2.7*cos(this.yaw))
   }else{
   c.fov=this.view?30:34;
   let dist=(this.view?Math.max(30.5,57.7/asp):(st.building===0?Math.max(34,42/asp):Math.max(31.5,38/asp)))/this.zoom;
   let [a,b,f]=this.look,rad=dist*cos(this.pitch);
   c.position.set(a+sin(this.yaw)*rad,b+dist*sin(this.pitch),f+cos(this.yaw)*rad);
   c.lookAt(a,b,f)
   }
  }
  c.updateProjectionMatrix();c.updateMatrixWorld();this.scene.updateMatrixWorld(true);
  if(this.gl){for(let q of this.scene.children){q.material.uniforms.time.value=tm;q.material.uniforms.tone.value.fromArray(this.tone)}this.gl.render(this.scene,c)}
  else this.cpu.draw(this.scene,c,tm,this.tone,moving);
  if(this.points)for(let i=0;i<this.points.children.length;i++){
   const el=this.points.children[i],a=this.obj.userData.labels[i],n=new V(...a.slice(0,3)).project(c);
   const x=(n.x*.5+.5)*this.w,y=(.5-n.y*.5)*this.h;
   el.classList.toggle('under',this.view&&i===2&&this.w<680&&y<this.h-70);
   el.style.left=x+'px';el.style.top=y+'px';el.hidden=n.z>1||x<0||x>this.w||y<45||y>this.h+25
  }
  this.dirty=false
 }
 change(f){this.zoom=cap(this.zoom*f,.65,3.1);this.dirty=true;this.busy=performance.now()+115}
 drag(dx,dy){
  if(this.ride){sceneState.turn=cap(sceneState.turn-dx*.006,-1.5,1.5);sceneState.tilt=cap(sceneState.tilt+dy*.025,-4.5,4.6)}
  else{this.yaw-=dx*.008;this.pitch=cap(this.pitch+dy*.006,this.inside?-.55:.09,1.567)}
  this.dirty=true;this.busy=performance.now()+115
 }
 control(){
  const el=this.surface;
  gestures(el,(x,y)=>this.drag(x,y),this.ride?null:f=>this.change(f));
  el.onkeydown=e=>{
   if(e.target!==el)return;
   let m={ArrowLeft:[24,0],ArrowRight:[-24,0],ArrowUp:[0,21],ArrowDown:[0,-21]}[e.key];
   if(m){e.preventDefault();this.drag(...m)}else if(!this.ride&&['+','-','='].includes(e.key)){e.preventDefault();this.change(e.key==='-'?.86:1.16)}
  };
  this.el.addEventListener('click',e=>{let k=e.target.closest('[data-action]')?.dataset.action;
   if(k==='plus'||k==='minus')this.change(k==='plus'?1.23:.815);
   if(k==='reset'){this.defaults();if(!this.view&&!this.ride)setAngle(0);if(this.view){sceneState.port=-1;press(this.points,-1);showPlace(-1)}}
   if(k==='full')expand(this.el)
  })
 }
 tick(now){
  if(!this.visible||!this.ready)return;
  let busy=now<(this.busy||0)||this.ride&&sceneState.playing;
  let animated=this.ride&&sceneState.playing;
  if(!this.dirty&&(!animated||reduced)&&!this.lastMoving)return;
  if(this.ride&&busy&&now-(this.last||0)<(this.gl?32:68))return;
  if(this.ride&&this.gl){
    let resPix=Math.min(devicePixelRatio,Math.sqrt((busy?395000:1000000)/(this.w*this.h)));
    if(this.gl.getPixelRatio()!==resPix)this.gl.setPixelRatio(resPix);
  }
  this.render(reduced?0:now/1000,busy);this.last=now;this.lastMoving=busy
 }
}

