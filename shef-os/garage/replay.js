// "Watch how this was built": the five robots act out the record of a real run, step by step.
// The record is runs/<topic>.json, a copy of data/runs/ (made by tools/run-record from the files of the run).
// The numbers come from the run's own files, and the captions written by an AI agent after the run. Only the pace is ours: hours of work pass in about a minute.
// It moves the robots through E (crew.js), as the app does for a running job, and puts everything back at the end.
{
  const TOPICS=[['Microprocessor','microprocessors','car',''],['Quantum','quantum-chips','quantum','quantum'],['AI','ai','ai','ai'],['Memory','memory','memory','memory']];
  const ROBOT={supervisor:'super',planner:'planner',advisor:'advisor',researcher:'helper',executor:'maker'},STEP={super:'order',planner:'planner',advisor:'advisor',helper:'helper',maker:'maker'};
  const BACK={quantum:1.6,ai:1.15,memory:1.6},LONG=6,num=n=>n.toLocaleString('en-US'),make=(tag,text,to)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(to)to.append(e);return e};
  const stage=document.getElementById('stage'),names=document.getElementById('names');
  let run=null,i=0,ask=0;

  // ---- what is said and counted, beside the room
  const box=make('section','',stage);box.id='replay';box.hidden=true;box.setAttribute('aria-label','Replay of a run');
  const top=make('p','',box),said=make('p','',box);top.className='step';said.className='said';said.setAttribute('role','status');
  const facts=make('dl','',box),note=make('p','A replay from the files of the real run. An AI agent wrote the captions afterwards. The work took hours.',box);note.className='note';
  const row=make('div','',box),stop=make('button','Stop',row),again=make('button','Watch again',row),more=make('a','See the whole run',row);
  for(const b of [stop,again])b.type='button';more.href='../how-it-works.html';more.target='_top';

  // Numbers appear once the step that made them has begun
  const counts=()=>{const n=run.record.numbers,ids=run.record.stages.map(s=>s.id),past=id=>i>=ids.indexOf(id);
    return[['Web addresses in the logs',n.sources,past('write')],['Claims in the log now',n.claims,past('write')],['Claims in the first check',n.checked,past('check')],['Did not pass it',n.failed,past('check')]]};
  const show=()=>{const s=run.record.stages[i],a=ROBOT[s.who],all=run.record.stages.length,last=i===all-1;
    E.step=last?'done':STEP[a];E.u=0;E.talk={a,s:s.caption,t:LONG+1};E.seen=[...new Set(run.record.stages.slice(0,i).map(p=>STEP[ROBOT[p.who]]))].filter(p=>p!==E.step);
    top.textContent=`${run.record.title}: step ${i+1} of ${all}`;said.textContent='';make('b',E.name(a)+': ',said);said.append(s.caption);
    const c=counts();facts.replaceChildren(...c.filter(r=>r[2]).map(([t,n])=>{const d=make('div');make('dt',t,d);make('dd',num(n),d);return d}));
    E.board={title:run.record.title,rows:[...c.map(([n,v,on])=>({n,s:on?num(v):'Not yet',on,done:false})),{n:'Step',s:`${i+1} of ${all}`,on:true,done:last}]}};
  const rest=()=>{E.step='idle';E.u=0;E.talk=null;E.job=null;E.seen=[];E.ride='';E.board=null};
  // The robots stand around a bike or the white car on the side where this box is, so there it changes sides, and the camera steps back
  const look=v=>{(V.real.look||V.real.dbg.look)(v);const near=['quantum','ai','memory'].includes(v);box.classList.toggle('right',near);if(near)V.real.dbg.w.r*=BACK[v]};
  const end=()=>{ask++;const t=run&&run.topic;run=null;rest();box.hidden=true;stage.classList.remove('replaying');if(t)look('all');const b=t&&watch.find(w=>w.topic===t);if(b)b.e.focus({preventScroll:true})};
  const begin=async t=>{const mine=++ask,[,topic,,ride]=t;let record;
    try{const r=await fetch(`runs/${topic}.json`);if(!r.ok)throw new Error(r.status);record=await r.json()}catch(e){if(mine!==ask)return;box.hidden=false;top.textContent='';said.textContent='The record of this run could not be loaded. Check the connection and try again.';facts.replaceChildren();again.hidden=more.hidden=note.hidden=true;stop.textContent='Close';stop.focus();return}
    if(mine!==ask)return;run={topic,t,record,over:false};i=0;E.job={name:record.title};E.ride=ride;box.hidden=false;again.hidden=more.hidden=true;note.hidden=false;stop.textContent='Stop';stage.classList.add('replaying');look('crew');show();stop.focus({preventScroll:true})};
  const tick=dt=>{if(!run||run.over)return;/* the room draws only when something moves, and in a replay it always does */if(V.real.stir)V.real.stir(1);E.u=Math.min(1,E.u+dt/LONG);if(E.u<1)return;
    if(++i<run.record.stages.length){/* the start and the end belong to the whole crew, the work to the vehicle */if(i===1)look(run.t[2]);if(i===run.record.stages.length-1)look('crew');return show()}
    // The end: the robots rest, and the numbers stay until someone closes them
    run.over=true;i--;rest();again.hidden=more.hidden=false;stop.textContent='Close'};
  stop.onclick=end;again.onclick=()=>begin(run.t);

  // ---- a button on the sign of each vehicle. It lies over room that garage.css keeps free in the sign, below the name or on a phone to its right,, and goes where the sign goes.
  const layer=make('div','',stage),watch=[];layer.id='watch';
  const sign=()=>{for(const b of names.querySelectorAll('button')){const t=TOPICS.find(t=>b.textContent.startsWith(t[0]));if(!t)continue;
    const o=make('div','',layer),e=make('button','',o);make('i','',e).setAttribute('aria-hidden','true');make('span','Watch how this was built',e);e.type='button';e.setAttribute('aria-label',`Watch how the ${t[0]==='Microprocessor'?'microprocessor':t[0]==='AI'?'AI':t[0].toLowerCase()} research was built`);e.onclick=()=>begin(t);watch.push({e,topic:t[1]});
    const follow=()=>{const to=b.style.transform;if(o.at!==to){o.at=to;o.style.transform=to;o.style.width=b.offsetWidth+'px';o.style.height=b.offsetHeight+'px'}if(o.style.display!==b.style.display)o.style.display=b.style.display};
    new MutationObserver(follow).observe(b,{attributes:true,attributeFilter:['style']});follow()}};
  const wait=setInterval(()=>{if(!V.real.ready)return;clearInterval(wait);const f=V.real.frame;V.real.frame=(dt,t)=>{tick(dt);f(dt,t)};sign()},200);
}
