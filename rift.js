'use strict'
const T=THREE,$=id=>document.getElementById(id),V=T.Vector3,PI=Math.PI,{cos,sin,abs,min,max,hypot,floor}=Math
const renderer=new T.WebGLRenderer({canvas:$('screen'),antialias:true,powerPreference:'high-performance'}),scene=new T.Scene(),cam=new T.PerspectiveCamera(60,1,.045,630),mirror=cam.clone(),rt=new T.WebGLRenderTarget(480,270)
scene.background=new T.Color(0x25214c)
scene.fog=new T.FogExp2(0x403467,.006)
let seed=48
function rnd(){seed=seed*16807%2147483647;return seed/2147483647}
function add(p,o,x=0,y=0,z=0){p.add(o);o.position.set(x,y,z);return o}
const group=(p,...a)=>add(p,new T.Group(),...a),cube=new T.BoxGeometry(),plane=new T.PlaneGeometry()
function basic(color,opt={}){return new T.MeshBasicMaterial({color,...opt})}
function mesh(p,g,m,x,y,z,w=1,h=1,d=1){let o=add(p,new T.Mesh(g,m),x,y,z);o.scale.set(w,h,d);return o}
function box(p,c,...a){return mesh(p,cube,typeof c=='object'?c:basic(c),...a)}
function tex(w,h,draw){let c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);let t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t}
const soft=tex(128,128,c=>{let g=c.createRadialGradient(64,64,0,64,64,64);[1,.41,.13,.045,0].forEach((v,i)=>g.addColorStop(i/4,'rgba(255,255,255,'+v+')'));c.fillStyle=g;c.fillRect(0,0,128,128)})
let fx=true,glows=[]
function glow(p,color,x,y,z,w,h=w){let o=add(p,new T.Sprite(new T.SpriteMaterial({map:soft,color,transparent:true,blending:T.AdditiveBlending,depthWrite:false})),x,y,z);o.scale.set(w,h,1);glows.push(o);return o}
add(scene,new T.HemisphereLight(0xffeaff,0xb060b0,1.65))
add(scene,new T.DirectionalLight(0x8fcfff,2.1),5,8,4)
add(scene,new T.DirectionalLight(0xff3f91,2.6),-6,3,-4)
let car=group(scene,3,0,62),hull,steer,wheels=[],hands=[],lamps=[],cars=['VORTEX X1','PHANTOM GT','RAIJIN R7','APEX V12'],choice=0,paint,wing=group(car),trim=group(car)
const tail=0xff123c,ice=0x69faff
async function model(){
 const data=await (await fetch('vortex.glb')).arrayBuffer(),size=new DataView(data).getUint32(12,true),doc=JSON.parse(new TextDecoder().decode(new Uint8Array(data,20,size)))
 for(let node of doc.nodes){
 let g=group(car,...node.translation)
 if(node.name==='Hull')hull=g
 if(node.name==='Steer')steer=g
 if(node.name.startsWith('Wheel'))wheels.push(g)
 for(let pr of doc.meshes[node.mesh].primitives){
 let a=doc.accessors[pr.attributes.POSITION],geo=new T.BufferGeometry(),name=doc.materials[pr.material].name
 geo.setAttribute('position',new T.BufferAttribute(new Float32Array(data,28+size+doc.bufferViews[a.bufferView].byteOffset,3*a.count),3));geo.computeVertexNormals()
 let glass=name==='20345b',m=new T.MeshPhongMaterial({color:'#'+name,side:T.DoubleSide,shininess:65,specular:glass?0xccccff:0x575566,transparent:glass,opacity:glass?.36:1,depthWrite:!glass})
 if(name==='ed1439')paint=m
 if(['96feff','ff1642'].includes(name))m.emissive.copy(m.color)
 mesh(g,geo,m,0,0,0)
 }}
 for(let s of [-1,1]){
 let hand=mesh(steer,new T.SphereGeometry(1,12,10),new T.MeshPhongMaterial({color:0x453654}),s*.172,0,.008,.051,.078,.05)
 hands.push(hand,box(steer,0x1c1b30,s*.189,-.092,.095,.09,.115,.22));hands.at(-1).rotation.x=.77
 box(steer,ice,s*.174,.008,.055,.048,.012,.006)
 glow(car,tail,.56*s,.62,2.27,2.3,1.12)
 lamps.push(glow(car,ice,.59*s,.48,-2.4,2))
 box(wing,0x15162a,s*.63,.946,1.93,.055,.34,.16)
 box(trim,0x15233e,s*.97,.22,0,.16,.13,2.1)
 }
 box(wing,0x20203b,0,1.116,1.92,2.22,.058,.32)
 const shadow=mesh(car,plane,basic(0,{map:soft,transparent:true,opacity:.99,depthWrite:false}),0,.029,0,4.6,7.7);shadow.rotation.x=-PI/2
 select(0)
}
function select(i){choice=(i+4)%4;$('choice').textContent=cars[choice];if(!paint)return
 paint.color.set([0xf41436,0x24243b,0x126aff,0xeffaff][choice]);wing.visible=choice>=2;trim.visible=choice===1||choice===2
 car.scale.set([1,1.03,.96,1.06][choice],[1,1.09,1.04,.94][choice],[1,1.1,.95,1.02][choice])}
$('prev').onclick=()=>select(choice-1);$('next').onclick=()=>select(choice+1)
const districts=['MIDNIGHT HARBOR','NEON DOWNTOWN','ECLIPSE HEIGHTS'],palette=[['#ff7137','#ffc068'],['#ff2377','#38e8ff'],['#54ffbf','#9e89ff']],zone=x=>x< -560?0:x>560?2:1
const names=['DOCK 09','SALTWORKS','EMBER','PORT  /  8','KIRA','NOVA 24','SORA','NITEWAVE','AETHER','LUMEN','ZENITH','MIST']
const facades=names.map((name,i)=>basic(0xffffff,{map:tex(256,512,c=>{
 let col=palette[floor(i/4)][i%2];c.fillStyle=['#14152b','#151835','#0c142a','#181730'][i%4];c.fillRect(0,0,256,512)
 for(let j=0;j<32;j++)for(let k=0;k<10;k++){c.fillStyle=rnd()<.53?'#202540':rnd()<.25?col:rnd()<.42?'#ffe1b3':'#6992cd';c.globalAlpha=.21+rnd()*.76;c.fillRect(k*25+4,j*16+3,[14,20,9,22][i%4],9)}
 c.globalAlpha=1;c.fillStyle=col;c.fillRect(0,3,256,3);if(i%3===0)c.fillRect(5,0,3,512)
})}))
const signs=names.map((n,i)=>basic(0xffffff,{map:tex(512,128,c=>{let color=palette[floor(i/4)][i%2];c.fillStyle='#100e24';c.fillRect(0,0,512,128);c.fillStyle=c.shadowColor=color;c.shadowBlur=15;c.font='900 79px Arial';c.textAlign='center';c.fillText(n,256,93,480);c.fillRect(0,1,512,5);c.fillRect(0,122,512,5)}),side:T.DoubleSide}))

const city=group(scene),solid=basic(0xffffff),cone=new T.ConeGeometry(1,1,7),batch=new Map(),dummy=new T.Object3D(),color=new T.Color()
function inst(m,x,y,z,w,h,d,c=0xffffff,a=0,g=cube,roll=0){
 let key=m.uuid+g.uuid,b=batch.get(key);if(!b)batch.set(key,b={m,g,list:[]})
 dummy.position.set(x,y,z);dummy.scale.set(w,h,d);dummy.rotation.set(0,a,roll);dummy.updateMatrix()
 b.list.push([dummy.matrix.clone(),c])
}
function finish(){
 for(let {m,g,list} of batch.values()){
 let o=new T.InstancedMesh(g,m,list.length)
 list.forEach(([matrix,c],i)=>{o.setMatrixAt(i,matrix);o.setColorAt(i,color.set(c))});city.add(o)
 }batch.clear()
}
const grid=x=>Math.round(x/160)*160,river=(x,z)=>x===-640&&z===0
let last='',falls=[]
function build(){
 let X=grid(car.position.x),Z=grid(car.position.z)
 if(last===X+','+Z)return
 last=X+','+Z
 for(let o of city.children)o.dispose?.()
 city.clear();falls=[]
 for(let i=-3;i<3;i++)for(let j=-3;j<3;j++){
 let x=X+i*160,z=Z+j*160,D=zone(x+80),near=i>=-2&&i<2&&j>=-2&&j<2
 seed=123456+(x+3200)*303+z
 if(x===-640||x===-800){
 for(let k=0;k<8;k++){
 inst(solid,x+24+k*16,.013,z+80,16,.01,131,0x124064)
 inst(solid,x+24+k*16,.025,z+20+rnd()*115,15,.01,.52,0x4686aa)
 }
 for(let s of [-1,1]){
 inst(solid,x+80,1,z+s*14.8,130,.28,.33,ice)
 inst(solid,x+80,13,z+s*14.8,2,26,2,0x373961)
 for(let k=-1;k<=1;k+=2)inst(solid,x+80+k*32,13,z+s*14.8,68,.27,.25,ice,0,cube,-k*.37)
 }
 inst(solid,x+80,26,z,2,1,28,0xab96ff)
 if(x===-640&&near)for(let k=0;k<40;k++){
 inst(solid,x+20+k*2,11,z+56,2.1,22,1,k%2?0x3ecfe8:0x578aca)
 falls.push([x+20+k*2,z+55])}
 continue}
 let off=16
 inst(solid,x+80,.09,z+80,128,.18,128,0x30344a)
 for(let u=0;u<4;u++)for(let v=0;v<4;v++){
 let id=D*4+floor(rnd()*4),w=24+5*rnd(),h=([14,43,15][D]+rnd()*[21,117,46][D]),A=x+34+u*30,B=z+34+v*30
 if(!near&&u%2+v%2)continue
 if(D===2&&v===2&&u>0&&u<3){inst(solid,A,25,B,55,80,55,0x243356,0,cone);continue}
 inst(facades[id],A,h/2,B,w,h,w)
 inst(solid,A,h+1,B,w*.67,2,w*.69,0x181733)
 let c=palette[D][id%2]
 if(id%2===1)inst(solid,A,h/2,B-w/2,.52,h,.52,c)
 if(!near)continue
 for(let [dx,dz] of [[0,-1],[0,1],[-1,0],[1,0]]){
 if(dx===-1&&u||dx===1&&u!==3||dz===-1&&v||dz===1&&v!==3)continue
 let a=Math.atan2(dx,dz),xx=A+dx*(w/2+.3),zz=B+dz*(w/2+.3)
 inst(signs[id],xx,6,zz,17,4,.1,0xffffff,a,plane)
 inst(solid,xx,2,zz,24,3.8,.14,0x13233d,a)
 for(let k=-3;k<=3;k++)inst(solid,xx+dz*k*3,2,zz+dx*k*3,.15,3.8,.24,c,a)
 if(id%3===0)for(let k=0;k<4;k++)inst(solid,xx,11+k,zz,w,.18,.16,c,a)
 }}
 if(!near)continue
 for(let s of [0,1])for(let k=0;k<4;k++){
 let a=x+23+k*38,b=z+(s?144:16),c=palette[D][k%2]
 for(let [xx,zz,n] of [[a,b,0],[x+b-z,z+a-x,1]]){
 let dir=s?1:-1
 inst(solid,xx,4,zz,.18,8,.18,0x515777)
 inst(solid,xx+dir*n*1.8,8,zz+dir*(1-n)*1.8,n?4:.24,.2,n?.24:4,c)
 if(D!==0){for(let t=0;t<(D===2?4:1);t++){
 let tx=xx+(1-n)*(6+t*8)-n*dir*2,tz=zz+n*(6+t*8)-(1-n)*dir*2
 inst(solid,tx,2,tz,.44,4,.44,0x282135);inst(solid,tx,5,tz,2.2,7,2.2,0x125155,0,cone)
 }}
 }}
 }
 finish()
}
const roadTex=tex(1024,1024,c=>{
 c.fillStyle='#181c31';c.fillRect(0,0,1024,1024)
 for(let k=0;k<4;k++){
 c.fillStyle='#e0ad5b';c.fillRect(2,0,2,409);c.fillStyle='#9faaba';c.fillRect(98,0,3,416)
 for(let i=0;i<8;i++)c.fillRect(49,i*52,2,23)
 for(let i=0;i<12;i++)c.fillRect(i*8,391,5,20)
 c.translate(1024,0);c.rotate(PI/2)}
})
roadTex.wrapS=roadTex.wrapT=T.RepeatWrapping;roadTex.anisotropy=8
const uniforms={street:{value:roadTex},ref:{value:rt.texture},time:{value:0},wet:{value:1},pos:{value:car.position},dir:{value:new T.Vector2()},head:{value:1}}
const road=mesh(scene,plane,new T.ShaderMaterial({uniforms,vertexShader:`
varying vec3 p;varying vec4 clip;
void main(){p=(modelMatrix*vec4(position,1.)).xyz;gl_Position=clip=projectionMatrix*viewMatrix*vec4(p,1.);}`,
fragmentShader:`uniform sampler2D street,ref;uniform float time,wet,head;uniform vec3 pos;uniform vec2 dir;
varying vec3 p;varying vec4 clip;
float hash(vec2 v){return fract(sin(dot(v,vec2(41.73,59.91)))*4375.4);}
void main(){
vec2 uv=clip.xy/clip.w*.5+.5;uv.x=1.-uv.x;
vec2 a=p.xz-pos.xz;float d=length(a);float f=dot(a,dir),l=abs(dot(a,dir.yx*vec2(1.,-1.)));
float grit=hash(floor(p.xz*36.));float wave=hash(floor(p.xz*vec2(3.,25.)+time*.8));
uv.y+=(grit+wave-1.)*.047;uv.x+=(grit-.5)*.012;
vec3 r=texture2D(ref,uv).rgb*.58+texture2D(ref,uv+vec2(.005,.023)).rgb*.23+texture2D(ref,uv-vec2(.005,.023)).rgb*.19;
vec3 base=texture2D(street,p.xz/160.).rgb;
vec3 c=base*(.52+.53*grit)+wet*r*(.33+.39*wave)+vec3(.012,.008,.025)*grit;
c+=head*vec3(.26,.48,.65)*smoothstep(2.,4.,f)*exp(-abs(f-5.)*.12-l*l/(2.+f*f*.06));
c+=wet*vec3(.96,.006,.03)*exp(-abs(f+3.)*.85-abs(l-.58)*3.)*grit;
gl_FragColor=vec4(mix(c,vec3(.05,.036,.125),smoothstep(50.,250.,d)),1.);
#include <colorspace_fragment>
}`}),0,0,0,5200,5200);road.rotation.x=-PI/2
let traffic=[],people=[],spray=[],lights=[]
for(let i=0;i<22;i++){
 let o=group(scene),s=i%2?1:-1
 box(o,[0x687196,0x23385c,0x9c3d58,0x504488][i%4],0,.62,0,1.99,.81,4.4)
 box(o,0x131831,0,1.15,.16,1.75,.59,2.42)
 for(let k of [-1,1]){
 box(o,tail,k*.66,.76,2.23,.5,.13,.06);box(o,ice,k*.66,.76,-2.23,.5,.16,.06)
 for(let j of [-1,1])box(o,0x09091a,k*.91,.32,j*1.38,.26,.63,.7)
 }
 traffic.push({o,s,v:9+i%6,offset:i*77})
 let p=group(scene)
 box(p,0xd58f87,0,1.68,0,.28,.32,.25)
 box(p,i%3?0x484487:0xb44361,0,1.16,0,.47,.75,.31)
 for(let j of [-1,1])box(p,0x14142a,j*.13,.43,0,.19,.86,.21)
 people.push(p)
}
for(let i=0;i<24;i++)lights.push(glow(scene,i%2?ice:tail,0,8,0,9))
for(let i=0;i<80;i++)spray.push(box(scene,0xbdffff,0,0,0,.15,.73,.15))
const drops=new Float32Array(2400*6)
for(let i=0;i<drops.length;i+=6){let x=rnd()*54-27,y=rnd()*29,z=rnd()*54-27;drops.set([x,y,z,x+.04,y-.43,z+.05],i)}
let rainGeo=new T.BufferGeometry();rainGeo.setAttribute('position',new T.BufferAttribute(drops,3))
let rain=add(scene,new T.LineSegments(rainGeo,new T.LineBasicMaterial({color:0xa9d6ff,transparent:true,opacity:.32,depthWrite:false})))
const sky=mesh(scene,new T.SphereGeometry(505,32,16),new T.ShaderMaterial({side:T.BackSide,uniforms,vertexShader:`varying vec3 v;void main(){v=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`
varying vec3 v;uniform float time;
void main(){vec3 d=normalize(v);vec2 p=d.xz/(abs(d.y)+.13)+time*.015;float n=sin(p.x*4.+sin(p.y*3.))+cos(p.y*5.+cos(p.x*4.));
gl_FragColor=vec4(mix(vec3(.28,.19,.44),vec3(.012,.023,.106),smoothstep(0.,.64,d.y))+.022*n+.025*sin(time*.04),1.);}`}),0,0,0)
const keys={},P=car.position,route=[[0,-320],[-480,-320],[-960,-320],[-960,160],[-480,160],[0,160],[640,160],[800,160],[800,0],[0,0]]
let yaw=0,v=0,slip=0,turn=0,drift=0,nitro=100,running=false,started=false,time=0,view=0,checkpoint=-1,start=0,notice='',until=0,head=true
const gate=group(scene)
for(let s of [-1,1]){box(gate,ice,13*s,5,0,.33,10,.33);glow(gate,ice,13*s,5,0,6,16)}
box(gate,ice,0,10,0,26,.24,.24)
function tell(t){notice=t;until=time+3}
function reset(){P.set(3,0,62);yaw=v=turn=slip=0;checkpoint=-1;nitro=100;drift=0;last=''}
function trial(){
 if(checkpoint>=0){checkpoint=-1;tell('Free drive');return}
 reset();checkpoint=0;start=time;tell('Pass through the cyan gates')
}
function physics(dt){
 let gas=+(keys.w||keys.arrowup||0),brake=+(keys.s||keys.arrowdown||0),hand=keys[' '],boost=keys.shift&&nitro>1&&v>5
 let steerInput=(keys.a||keys.arrowleft?1:0)-(keys.d||keys.arrowright?1:0)
 let top=[350,315,285,330][choice]/3.6,s=abs(v)
 turn+=(steerInput-turn)*dt*7
 v+=(gas*(v<0?26:13.8-choice*.64)-brake*(v>0?25:7)+(boost?12:0)-v*(.021+.0011*s))*dt
 nitro=max(0,min(100,nitro+dt*(boost?-29:5)))
 v=Math.sign(v)*max(0,abs(v)-dt*(hand?9:gas||brake?0:2));v=max(-14,min(top+(boost?12:0),v))
 let over=hand?1:min(1,s/46)*abs(turn)*(choice===2?.91:.61)
 slip+=(turn*over*min(1,s/15)-slip)*dt*(hand?4:6)
 yaw+=turn*(1.7-min(.98,s*.014)+over*.72)*Math.tanh(v/10)*dt
 let dx=-sin(yaw-slip)*v*dt,dz=-cos(yaw-slip)*v*dt
 let x=P.x+dx,z=P.z+dz,ax=abs(x-grid(x)),az=abs(z-grid(z))
 if(ax>14&&az>14){
 if(abs(P.x-grid(P.x))<=14)x=P.x;else z=P.z
 v*=.94;slip*=.94
 }
 if(max(abs(x),abs(z))>2000){v*=-.28;return}
 P.set(x,0,z)
 if(abs(slip)>.25&&s>12)drift+=abs(slip)*s*dt
 for(let {o} of traffic)if(o.visible&&abs(o.position.x-x)<1.97&&abs(o.position.z-z)<4.2&&v>8){v=-3;slip=0}
 if(checkpoint>=0){
 let [a,b]=route[checkpoint]
 if(hypot(x-a,z-b)<15&&++checkpoint===route.length){
 let t=time-start,best=min(t,+(localStorage.riftBest||1e6));localStorage.riftBest=best;tell('Finish  '+t.toFixed(2)+'s   /   Best  '+best.toFixed(2)+'s');checkpoint=-1
 }}
}
let sound,osc,gain
function play(){
 if(!sound&&window.AudioContext){
 sound=new AudioContext();osc=sound.createOscillator();gain=sound.createGain();osc.type='triangle';osc.connect(gain).connect(sound.destination);osc.start()
 }
 sound?.resume();running=started=true;$('menu').hidden=true;$('hud').hidden=false;tell('T   /   Start a timed circuit')
}
function pause(){if(!running)return;running=false;$('hud').hidden=true;$('menu').hidden=false;$('go').textContent='RESUME   →';$('mode').textContent='PAUSED    /    '+districts[zone(P.x)];if(sound)gain.gain.value=0}
function action(k){
 if(k==='escape')return running?pause():play()
 if(!running){if(k==='enter'||k==='w')play();if(k==='arrowright')select(choice+1);if(k==='arrowleft')select(choice-1);return}
 if(k==='c')view=(view+1)%4
 if(k==='r')reset()
 if(k==='h')head=!head
 if(k==='t')trial()
 if(k==='m')$('map').classList.toggle('big')
 if(k==='f')fx=!fx
}
onkeydown=e=>{if(!hull)return;let k=e.key.toLowerCase();if(!e.repeat)action(k);keys[k]=1;if([' ','enter'].includes(k))e.preventDefault()}
onkeyup=e=>keys[e.key.toLowerCase()]=0
onblur=()=>{for(let k in keys)keys[k]=0;pause()}
$('go').onclick=play;$('pause').onclick=pause;$('view').onclick=()=>action('c');$('map').onclick=()=>action('m');$('race').onclick=trial
for(let b of document.querySelectorAll('[data-k]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);keys[b.dataset.k]=1}
 b.onlostpointercapture=()=>keys[b.dataset.k]=0
}

function drawMap(){
 let m=$('map'),c=m.getContext('2d'),big=m.classList.contains('big'),scale=big?.112:.72
 c.clearRect(0,0,480,480);c.save();c.translate(240,240);c.scale(scale,scale)
 if(!big)c.translate(-P.x,-P.z)
 for(let i=0;i<3;i++){
 c.fillStyle=['#ff793529','#8847ff23','#40ffbd21'][i];c.fillRect([-2000,-560,560][i],-2000,[1440,1120,1440][i],4000)
 }
 c.fillStyle='#8ca6c98a'
 for(let i=-1920;i<=1920;i+=160){c.fillRect(i-7,-2000,14,4000);c.fillRect(-2000,i-7,4000,14)}
 c.fillStyle='#419def88';c.fillRect(-787,-2000,134,4000);c.fillRect(-627,-2000,134,4000)
 if(big){c.fillStyle='white';c.font='bold 70px Arial';districts.forEach((s,i)=>c.fillText(s,-1790+1280*i,-1250))}
 if(checkpoint>=0){
 c.beginPath();c.moveTo(0,62);for(let pt of route)c.lineTo(...pt)
 c.strokeStyle='#67fff1';c.lineWidth=3/scale;c.stroke()
 c.fillStyle='#fe4171';c.beginPath();c.arc(...route[checkpoint],9/scale,0,PI*2);c.fill()
 }
 c.translate(P.x,P.z);c.rotate(-yaw);c.scale(1/scale,1/scale);c.fillStyle='white';c.beginPath();c.moveTo(0,-21);c.lineTo(-15,16);c.lineTo(0,9);c.lineTo(15,16);c.fill();c.restore()
}
let frame=0,clock=0,acc=0,then=0,stamp=0,count=0,quality=1,fps=0
const params=new URLSearchParams(location.search),shot=params.get('shot')
function resize(){
 renderer.setSize(floor(innerWidth*quality),floor(innerHeight*quality),false)
 cam.aspect=innerWidth/innerHeight;cam.updateProjectionMatrix()
 rt.setSize(floor(innerWidth*.44*quality),floor(innerHeight*.44*quality))
}
onresize=resize;resize()
function update(dt){
 build();car.rotation.y=yaw
 let s=sin(yaw),c=cos(yaw),speed=abs(v)
 let local=(x,y,z)=>new V(P.x+x*c+z*s,y,P.z+z*c-x*s)
 for(let w of wheels){if(w.position.z<0)w.rotation.y=turn*.44;w.rotation.x-=v*dt/.372;w.rotation.order='YXZ'}
 steer.rotation.z=turn*1.8
 for(let o of hands)o.visible=view===2&&running
 for(let o of lamps)o.visible=head
 uniforms.dir.value.set(-s,-c);uniforms.head.value=+head;uniforms.time.value=clock;uniforms.wet.value=+fx
 for(let {o,s:sign,v:speed,offset} of traffic){
 let i=offset/77
 o.position.set((Math.round((P.x-(i%5)*160)/800)*800+(i%5)*160)+sign*7,0,((offset-time*speed*sign-P.z+5000)%500)-250+P.z)
 o.rotation.y=sign<0?PI:0;o.visible=true
 }
 people.forEach((p,i)=>{p.position.set(grid(P.x)+(i%2?18:-18),.18,grid(P.z)+(i%4<2?1:-1)*(24+(i*23+time*1.4)%110));p.children[2].rotation.x=sin(time*6+i)*.45;p.children[3].rotation.x=-p.children[2].rotation.x;p.visible=![640,800,480].includes(-grid(P.x))})
 spray.forEach((o,i)=>{o.visible=!!falls.length;if(o.visible){let [x,z]=falls[i%falls.length];o.position.set(x,(i*1.37-clock*13%22+22)%22,z)}})
 lights.forEach((o,i)=>{let z=grid(P.z)+floor(i/8)*160-160+(floor(i/2)%4)*38+23;o.position.set(grid(P.x)+(i%2?12.4:-12.4),8,z)})
 gate.visible=checkpoint>=0
 if(gate.visible){let [a,b]=route[checkpoint],[x,z]=route[checkpoint-1]||[0,62];gate.position.set(a,0,b);gate.rotation.y=a===x?0:PI/2}
 let eye=local(0,2.32,6.35+speed*.015),target=local(0,.86,-4),fov=60+speed*.18
 if(!running){
 let angle=.715+.14*sin(clock*.38)
 eye=local(sin(angle)*6.25,1.32,cos(angle)*6.25);target=local(-1.45,.86,1.26);fov=51
 if(innerWidth<740){eye=local(5,2,5);target=local(0,-.45,0);fov=71}
 }else if(view===1){eye=local(0,.94,-1.14);target=local(0,.73,-8)}
 else if(view===2){eye=local(-.39,1.079,.19);target=local(-.39,.73,-2.8);fov=79}
 else if(view===3){eye=local(4,3.5,9);target=local(0,.66,-3);fov=73}
 if(shot&&shot!=='driver'&&shot!=='street'){
 let a={front:[0,1.14,-5.9],rear:[0,1.14,5.9],side:[7,1.36,0]}[shot]
 if(a){eye=local(...a);target=local(0,.61,0);fov=32}
 }
 cam.position.copy(eye);cam.fov=fov;cam.updateProjectionMatrix();cam.lookAt(target);sky.position.copy(P)
 rain.position.copy(P);rain.visible=fx;rainGeo.setDrawRange(0,2*floor(1340+1030*sin(clock*.19)))
 let arr=rainGeo.attributes.position
 for(let i=1;i<drops.length;i+=6){drops[i]=(drops[i]+29-dt*21)%29;drops[i+3]=drops[i]-.43}arr.needsUpdate=true
 scene.fog.density=fx?.0057:.0036
 for(let o of glows)o.visible=fx&&(!lamps.includes(o)||head)
 if(running){
 $('speed').textContent=String(Math.round(speed*3.6)).padStart(3,'0');$('fuel').value=nitro;$('area').textContent=districts[zone(P.x)];$('score').textContent='DRIFT   '+floor(drift)
 $('msg').textContent=checkpoint>=0?'GATE  '+(checkpoint+1)+' / 10    •    '+(time-start).toFixed(2)+' s    •    '+Math.round(hypot(P.x-route[checkpoint][0],P.z-route[checkpoint][1]))+' m':time<until?notice:''
 $('race').textContent=checkpoint<0?'TIME TRIAL · T':'END · T'
 if(frame%3===0)drawMap()
 if(sound){osc.frequency.value=45+(speed%23)*3+speed*.65;gain.gain.value=.034+speed*.00045}
 }
 renderer.domElement.style.filter=fx&&speed>52?'blur('+min(.8,(speed-52)*.022)+'px)':'none'
 if(fx&&(quality>.76||frame%2===0)){
 mirror.copy(cam);mirror.position.y*=-1;mirror.up.set(0,-1,0);mirror.lookAt(target.x,-target.y,target.z)
 road.visible=false;rain.visible=false;renderer.setRenderTarget(rt);renderer.render(scene,mirror);renderer.setRenderTarget(null);road.visible=rain.visible=true
 }
 renderer.render(scene,cam)
}
function tick(t){
 let dt=min(.1,(t-then)/1000);then=t;clock+=dt;frame++;count++
 if(running){acc+=dt;while(acc>=1/120){time+=1/120;physics(1/120);acc-=1/120}}
 update(dt)
 if(t-stamp>1100){
 fps=Math.round(count*1000/(t-stamp));$('status').textContent=fps+' FPS   /   '+(fx?'WET':'BASIC')+'   '+Math.round(quality*100)+'%'
 if(!shot&&stamp&&fps<50&&quality>.58){quality-=.12;resize()}
 stamp=t;count=0
 }
 requestAnimationFrame(tick)
}
model().then(()=>{
 $('go').disabled=false;$('go').textContent='START ENGINE                  ↗'
 if(shot){running=started=true;$('menu').hidden=true;view=shot==='driver'?2:0;fx=!params.has('basic');if(params.has('x'))P.x=+params.get('x');if(params.has('map')){$('hud').hidden=false;$('map').classList.add('big')}}
 requestAnimationFrame(tick)
}).catch(e=>{$('status').textContent=e.message;console.error(e)})
