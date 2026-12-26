const assert=require("node:assert/strict");
const {start}=require("./hlidac.js");
class Target {
 constructor(){this.listeners={}}
 addEventListener(n,f){(this.listeners[n]??=new Set()).add(f)}
 removeEventListener(n,f){this.listeners[n]?.delete(f)}
 emit(n,e={}){for(const f of [...(this.listeners[n]||[])])f(e)}
}
function environment(){
 const w=new Target(),d=new Target(),v=new Target();
 Object.assign(w,{document:d,visualViewport:v,innerWidth:390,innerHeight:800,
  screen:{orientation:{type:"portrait-primary"}},setTimeout,clearTimeout});
 v.scale=1;d.hidden=false;return {w,d,v};
}
(async()=>{
 let {w,d}=environment(),hits=[];
 const test=start({window:w,mode:"test",interruptOnBlur:true,onInterrupt:e=>hits.push(e)});
 w.emit("blur");d.hidden=true;d.emit("visibilitychange");
 assert.equal(hits.length,1);test.stop();w.emit("blur");assert.equal(hits.length,1);
 ({w,d}=environment());hits=[];
 const training=start({window:w,mode:"training",onInterrupt:e=>hits.push(e)});
 d.hidden=true;d.emit("visibilitychange");assert.equal(hits.length,0);training.stop();
 const env=environment();({w,d}=env);hits=[];
 const words=[110,130,150,170,190].map(x=>({getBoundingClientRect:()=>({left:x-5,top:115,width:10,height:10})}));
 const q={isConnected:true,getBoundingClientRect:()=>({left:100,top:100,right:200,bottom:140}),querySelectorAll:()=>words};
 d.querySelector=()=>q;
 const circle=start({window:w,mode:"challenge",interruptOnCircle:true,onInterrupt:e=>hits.push(e)});
 d.emit("touchcancel");d.emit("pointercancel");
 const point=i=>({isPrimary:true,button:0,pointerId:1,clientX:150+75*Math.cos(i*2*Math.PI/60),clientY:120+38*Math.sin(i*2*Math.PI/60)});
 d.emit("pointerdown",point(0));
 for(let i=1;i<60;i++)d.emit("pointermove",point(i));
 d.emit("pointerup",point(60));
 assert.equal(hits.length,1);assert.equal(hits[0].type,"circle");assert.equal(hits[0].counts.touchcancel,1);circle.stop();
 ({w,d}=environment());hits=[];
 const resize=start({window:w,mode:"test",interruptOnResize:true,onInterrupt:e=>hits.push(e)});
 w.innerHeight=500;w.emit("resize");await new Promise(r=>setTimeout(r,1050));
 assert.equal(hits.length,1);assert.equal(hits[0].type,"resize");resize.stop();
 console.log("Simulace hlídače prošla.");
})().catch(e=>{console.error(e);process.exitCode=1});
