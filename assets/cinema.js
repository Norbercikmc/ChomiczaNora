(function () {
  "use strict";
  // A decorative canvas, entirely separate from the clicker and its API.
  var d = document, active = false;
  function start() {
    if (active) return;
    var media = window.matchMedia("(prefers-reduced-motion: reduce)");
    var canvas = d.createElement("canvas");
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    active = true;
    canvas.className = "cn-cinema-canvas";
    canvas.setAttribute("aria-hidden", "true");
    d.body.insertBefore(canvas, d.body.firstChild);
    var dock = d.querySelector(".dock");
    var toggle = d.createElement("button");
    toggle.type = "button";
    toggle.className = "cn-cinema-toggle";
    if (dock) dock.appendChild(toggle);
    var enabled = true;
    try { enabled = localStorage.getItem("cn-cinema-enabled") !== "0"; } catch (e) {}
    var frame = 0, last = 0, elapsed = 0, width = 1, height = 1, mobile = false;
    var particles = [];
    // Deterministic decorative seeds; never consume the game's RNG.
    function seed(i) { var n = Math.sin(i * 127.1 + 311.7) * 43758.5453; return n - Math.floor(n); }
    for (var i = 0; i < 72; i++) {
      particles.push({x:seed(i*7+1),y:seed(i*7+2),r:.7+seed(i*7+3)*1.8,
        speed:.025+seed(i*7+4)*.065,phase:seed(i*7+5)*Math.PI*2,gold:i%4===0});
    }
    function resize() {
      var w = window.innerWidth, h = window.innerHeight;
      mobile = w < 800 || window.matchMedia("(pointer: coarse)").matches;
      // Cap the canvas backing store: on mobile it is deliberately lower-resolution.
      var ratio = Math.min(window.devicePixelRatio || 1, mobile ? .85 : 1.15,
        (mobile ? 900 : 1600) / Math.max(w,h));
      width = canvas.width = Math.max(1, Math.round(w*ratio));
      height = canvas.height = Math.max(1, Math.round(h*ratio));
    }
    function cloud(x,y,r,color) {
      var gradient = ctx.createRadialGradient(x,y,0,x,y,r);
      gradient.addColorStop(0,color);
      gradient.addColorStop(.45,color.replace(/,[^,]+\)$/,",0.045)"));
      gradient.addColorStop(1,"rgba(0,0,0,0)");
      ctx.fillStyle=gradient;
      ctx.fillRect(x-r,y-r,r*2,r*2);
    }
    function ribbon(t,index) {
      var w=width,h=height, phase=t*.42+index*2.15;
      var center=h*(.28+index*.17)+Math.sin(phase)*h*.105;
      var gradient=ctx.createLinearGradient(0,0,w,0);
      gradient.addColorStop(0,"rgba(100,50,210,0)");
      gradient.addColorStop(.34,index===1?"rgba(232,164,92,.13)":"rgba(136,73,230,.22)");
      gradient.addColorStop(.68,"rgba(126,65,215,.15)");
      gradient.addColorStop(1,"rgba(100,50,210,0)");
      ctx.beginPath();
      ctx.moveTo(-w*.1,center);
      ctx.bezierCurveTo(w*.22,center-h*.24*Math.sin(phase+.4),w*.68,center+h*.22*Math.cos(phase),w*1.1,center-h*.10);
      ctx.lineWidth=Math.max(16,h*.055);
      ctx.strokeStyle=gradient;
      ctx.lineCap="round";
      ctx.stroke();
    }
    function draw(t) {
      var w=width,h=height,m=Math.max(w,h);
      ctx.clearRect(0,0,w,h);
      ctx.globalCompositeOperation="source-over";
      cloud(w*(.3+.14*Math.sin(t*.38)),h*(.34+.16*Math.cos(t*.32)),m*.42,"rgba(111,55,218,.23)");
      cloud(w*(.72+.12*Math.cos(t*.27)),h*(.62+.13*Math.sin(t*.43)),m*.32,"rgba(65,49,188,.20)");
      cloud(w*(.35+.24*Math.cos(t*.23)),h*(.78+.11*Math.sin(t*.31)),m*.25,"rgba(213,134,54,.13)");
      ctx.globalCompositeOperation="lighter";
      for(var j=0;j<3;j++) ribbon(t,j);
      for(var i=0;i<(mobile?36:72);i++){
        var p=particles[i], y=((p.y-t*p.speed)%1+1)%1;
        var x=((p.x+Math.sin(t*.48+p.phase)*.055)%1+1)%1;
        var alpha=.18+.5*(.5+.5*Math.sin(t*1.6+p.phase));
        var px=x*w,py=y*h,r=p.r*(mobile?.75:1);
        ctx.strokeStyle=p.gold?"rgba(255,191,95,"+alpha*.45+")":"rgba(159,125,255,"+alpha*.4+")";
        ctx.lineWidth=r*.7;
        ctx.beginPath();ctx.moveTo(px,py);ctx.lineTo(px-2,py+5+r*3);ctx.stroke();
        ctx.fillStyle=p.gold?"rgba(255,216,140,"+alpha+")":"rgba(203,177,255,"+alpha+")";
        ctx.beginPath();ctx.arc(px,py,r,0,Math.PI*2);ctx.fill();
      }
      ctx.globalCompositeOperation="source-over";
    }
    function tick(now) {
      frame=0;
      if (!enabled || media.matches || d.hidden) return;
      var interval=mobile?1000/30:1000/60;
      if (!last || now-last>=interval-1) {
        elapsed+=last?Math.min(.1,(now-last)/1000):0;
        last=now;draw(elapsed);
      }
      frame=requestAnimationFrame(tick);
    }
    function update() {
      var running=enabled&&!media.matches;
      d.body.classList.toggle("cn-cinema",running);
      d.body.classList.toggle("cn-cinema-paused",!running);
      canvas.hidden=!running;
      toggle.textContent=running?"Efekty: wł.":"Efekty: wył.";
      toggle.setAttribute("aria-pressed",String(running));
      toggle.title="Animowane tło i filmowe efekty";
      toggle.disabled=media.matches;
      if (frame) cancelAnimationFrame(frame);
      frame=0;last=0;
      if(running&&!d.hidden) frame=requestAnimationFrame(tick);
    }
    toggle.addEventListener("click",function(){
      enabled=!enabled;
      try{localStorage.setItem("cn-cinema-enabled",enabled?"1":"0");}catch(e){}
      update();
    });
    window.addEventListener("resize",resize,{passive:true});
    d.addEventListener("visibilitychange",update);
    if(media.addEventListener)media.addEventListener("change",update);
    else if(media.addListener)media.addListener(update);
    resize();update();
  }
  window.cnCinema={start:start};
})();
