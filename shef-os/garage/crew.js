// The public garage. It shows the crew at rest: nothing here is connected to the real Shef OS.
// real.js, real-room.js, real-fleet.js and real-toys.js come from the app: change them there and run website/garage-copy.mjs.
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const CREW={
  super:['Supervisor','I take the job, share it out and check what comes back.'],
  planner:['Planner','I turn a job into steps small enough to check.'],
  advisor:['Advisor','I look for risks before any work starts.'],
  maker:['Executioner','I carry out the plan, step by step.'],
  helper:['Researcher','I read the sources and link claims back to them.']};
const E={step:'idle',u:0,job:null,seen:[],talk:null,vers:[],now:null,on(){},gate:()=>false,busy:()=>false,
  name:a=>CREW[a==='order'?'super':a][0],status:()=>'',line:a=>CREW[a][1]};
// The page that opens when the name of a vehicle is pressed, seen from this folder
const PAGES={microprocessors:'../microprocessors.html','quantum-chips':'../quantum-chips.html',memory:'../memory.html',ai:'../ai.html'};
// Small sounds, made by the browser. They are off until someone presses the Sound button.
const S={on:false,ctx:null,
  tone(f,d=.2,type='sine',v=.12,to){if(!this.on)return;const c=this.ctx,o=c.createOscillator(),g=c.createGain();o.type=type;o.frequency.value=f;if(to)o.frequency.exponentialRampToValueAtTime(to,c.currentTime+d);g.gain.setValueAtTime(v,c.currentTime);g.gain.exponentialRampToValueAtTime(.0001,c.currentTime+d);o.connect(g).connect(c.destination);o.start();o.stop(c.currentTime+d)},
  bell(){this.tone(1568,1.2,'sine',.16);this.tone(3136,.7,'sine',.05)},click(){this.tone(180,.06,'square',.08)},pop(){this.tone(320,.14,'sine',.12,640)},no(){this.tone(300,.3,'triangle',.12,150)}};
const V={};
const labels=document.getElementById('labels');
function label(){const e=document.createElement('div');labels.append(e);
  e.at=(x,y,show=true)=>{e.style.display=show?'':'none';const w=e.offsetWidth,W=labels.clientWidth;x=Math.max(w/2+4,Math.min(W-w/2-4,x));e.style.transform=`translate(${x-w/2}px,${Math.max(2,y-e.offsetHeight)}px)`};
  e.set=(h,s)=>{const k=h+'|'+(s||'');if(e.k===k)return;e.k=k;e.textContent=h;if(s){const m=document.createElement('small');m.textContent=s;e.append(m)}};return e}
