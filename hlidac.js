/* Hlídač testů 1.1.0. Události prohlížeče nejsou důkaz použití AI. */
(function(root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) module.exports = api;
  if (root) root.HlidacTestu = api;
})(typeof window !== "undefined" ? window : null, function() {
  "use strict";
function circleAroundSentence(points,rects){
 const first=points[0],last=points.at(-1),xs=points.map(p=>p.x),ys=points.map(p=>p.y);
 const width=Math.max(...xs)-Math.min(...xs),height=Math.max(...ys)-Math.min(...ys);
 if(points.length<12||width<50||height<28||Math.hypot(last.x-first.x,last.y-first.y)>Math.min(32,Math.min(width,height)*.45))return false;
 function inside(x,y){
  let angle=0;
  for(let i=0;i<points.length;i++){
   const a=points[i],b=points[(i+1)%points.length];
   const ax=a.x-x,ay=a.y-y,bx=b.x-x,by=b.y-y;
   angle+=Math.atan2(ax*by-ay*bx,ax*bx+ay*by);
  }
  return Math.abs(angle)>5;
 }
 return rects.filter(r=>inside(r.x,r.y)).length>=Math.ceil(rects.length*.8);
}

  function sizeCandidate(base, now) {
    if(!base || !now || (base.width>base.height)!==(now.width>now.height) || Math.abs((now.scale||1)-1)>.05 || Math.abs((base.scale||1)-1)>.05) return false;
    return (now.width<base.width*.72 && now.height>base.height*.75) ||
      (now.height<base.height*.72 && now.width>base.width*.75);
  }
  function start(options={}) {
    const win=options.window || window, doc=win.document;
    if(!["test","challenge"].includes(options.mode)) return {stop(){},snapshot(){return []}};
    const events=[], counts={}, remove=[], vv=win.visualViewport;
    let stopped=false, fired=false, trace=null, resizeTimer=null, base=null, orientation=null;
    const debug=!!options.debug;
    function listen(target,name,fn,opts) {
      if(!target?.addEventListener)return;
      target.addEventListener(name,fn,opts);
      remove.push(()=>target.removeEventListener(name,fn,opts));
    }
    function dimensions(){return {width:win.innerWidth,height:win.innerHeight,scale:vv?.scale||1}}
    function direction(){return win.screen?.orientation?.type || (win.innerWidth>win.innerHeight?"landscape":"portrait")}
    function measure(){base=dimensions();orientation=direction()}
    function record(type, detail=""){
      if(stopped)return;
      counts[type]=(counts[type]||0)+1;
      if(events.length<100)events.push({type,detail,at:Date.now()});
      if(debug)options.onDebug?.({type,detail,at:Date.now()});
    }
    function interrupt(type,detail){
      if(stopped||fired)return;
      fired=true;
      options.onInterrupt?.({type,detail,events:events.slice(),counts:{...counts}});
    }
    function stop(){
      stopped=true;remove.splice(0).forEach(f=>f());
      win.clearTimeout(resizeTimer);trace=null;
    }
    measure();
    listen(doc,"visibilitychange",()=>{
      if(doc.hidden){record("hidden","Stránka byla skryta");interrupt("hidden","Stránka byla skryta")}
    });
    listen(win,"pagehide",()=>{record("pagehide","Odchod ze stránky");interrupt("pagehide","Odchod ze stránky")});
    listen(win,"blur",()=>{record("blur","Ztráta fokusu okna");if(options.interruptOnBlur)interrupt("blur","Ztráta fokusu okna")});
    function resized(resetTrace=true){
      if(resetTrace)trace=null;record("resize-event","Změna rozměrů");
      if(stopped)return;
      if(direction()!==orientation){win.clearTimeout(resizeTimer);measure();record("orientation","Změna orientace");return}
      win.clearTimeout(resizeTimer);
      resizeTimer=win.setTimeout(()=>{
        if(stopped || doc.hidden)return;
        if(sizeCandidate(base,dimensions())){
          record("resize","Výrazná změna rozměrů okna");
          if(options.interruptOnResize)interrupt("resize","Výrazná změna rozměrů okna");
        }
      },900);
    }
    listen(win,"resize",resized);
    listen(vv,"resize",()=>{record("viewport-resize","Změna vizuálního výřezu");resized(false)});
    listen(doc,"touchcancel",()=>record("touchcancel","Zrušení dotyku"));
    listen(doc,"selectionchange",()=>record("selectionchange","Změna výběru"));
    listen(win.screen?.orientation,"change",()=>{win.clearTimeout(resizeTimer);measure()});
    listen(doc,"pointerdown",e=>{
      trace=null;
      if(!e.isPrimary || e.button!==0)return;
      const q=typeof options.question==="function"?options.question():doc.querySelector(options.question||".question");
      if(!q)return;
      const r=q.getBoundingClientRect();
      if(e.clientX<r.left-55||e.clientX>r.right+55||e.clientY<r.top-55||e.clientY>r.bottom+55)return;
      const words=[...q.querySelectorAll("[data-word]")].map(b=>{
        const w=b.getBoundingClientRect();return {x:w.left+w.width/2,y:w.top+w.height/2};
      });
      if(words.length)trace={id:e.pointerId,q,words,points:[{x:e.clientX,y:e.clientY}]};
    },{capture:true,passive:true});
    listen(doc,"pointermove",e=>{
      if(!trace||trace.id!==e.pointerId)return;
      const last=trace.points.at(-1);
      if(Math.hypot(last.x-e.clientX,last.y-e.clientY)>=4){
        if(trace.points.length>=600){trace=null;return}
        trace.points.push({x:e.clientX,y:e.clientY});
      }
    },{capture:true,passive:true});
    listen(doc,"pointercancel",()=>{record("pointercancel","Zrušení ukazatele");trace=null},{capture:true,passive:true});
    listen(win,"scroll",()=>{trace=null},{capture:true,passive:true});
    listen(doc,"pointerup",e=>{
      const t=trace;trace=null;
      if(!t||t.id!==e.pointerId||!t.q.isConnected)return;
      t.points.push({x:e.clientX,y:e.clientY});
      if(circleAroundSentence(t.points,t.words)){
        record("circle","Gesto připomínající zakroužkování");
        if(options.interruptOnCircle)interrupt("circle","Gesto připomínající zakroužkování");
      }
    },{capture:true,passive:true});
    return {stop,snapshot:()=>events.slice(),counts:()=>({...counts})};
  }
  return {version:"1.1.0",start,tests:{circleAroundSentence,sizeCandidate}};
});
