// The public garage. It shows the crew at rest: nothing here is connected to the real Shef OS.
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
const CREW={
  super:['Supervisor','I take the job, share it out and check what comes back.'],
  planner:['Planner','I turn a job into steps small enough to check.'],
  advisor:['Advisor','I look for risks before any work starts.'],
  maker:['Executioner','I carry out the plan, step by step.'],
  helper:['Researcher','I read the sources and link claims back to them.']};
const E={step:'idle',u:0,job:null,seen:[],talk:null,vers:[],now:null,on(){},gate:()=>false,busy:()=>false,
  name:a=>CREW[a==='order'?'super':a][0],status:()=>'',line:a=>CREW[a][1]};
const S={on:false,ctx:null,bell(){},click(){},pop(){},no(){}};
const V={};
const labels=document.getElementById('labels');
function label(){const e=document.createElement('div');labels.append(e);
  e.at=(x,y,show=true)=>{e.style.display=show?'':'none';const w=e.offsetWidth,W=labels.clientWidth;x=Math.max(w/2+4,Math.min(W-w/2-4,x));e.style.transform=`translate(${x-w/2}px,${Math.max(2,y-e.offsetHeight)}px)`};
  e.set=(h,s)=>{const k=h+'|'+(s||'');if(e.k===k)return;e.k=k;e.textContent=h;if(s){const m=document.createElement('small');m.textContent=s;e.append(m)}};return e}
