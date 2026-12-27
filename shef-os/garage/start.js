{
  const box=document.getElementById('real');
  const tip=document.getElementById('tip'),read=()=>tip.classList.add('read');tip.textContent=V.real.tip;box.addEventListener('pointerdown',read,{once:true});setTimeout(read,20000);
  // The page of a topic takes the place of the whole window, not only of this frame
  V.real.open=(to,job)=>{const a=document.createElement('a');a.href=PAGES[job];a.target='_top';a.click()};
  V.real.leave=leave;
  const snd=document.getElementById('snd');snd.onclick=()=>{S.on=!S.on;if(S.on){S.ctx=S.ctx||new (window.AudioContext||webkitAudioContext)();S.ctx.resume();S.bell()}snd.textContent=S.on?'Sound on':'Sound off';snd.setAttribute('aria-pressed',S.on)};
  const begin=()=>{
    try{V.real.init(box)}catch(e){console.error(e);box.innerHTML='<p class="load">The garage needs 3D graphics, which are turned off in this browser.</p>';return}
    let last=performance.now();
    const loop=n=>{const dt=Math.min(.1,(n-last)/1000);last=n;if(E.talk&&(E.talk.t-=dt)<=0)E.talk=null;if(V.real.frame)V.real.frame(dt,n/1000);requestAnimationFrame(loop)};
    requestAnimationFrame(loop);
  };
  new ResizeObserver(()=>V.real.resize&&V.real.resize()).observe(document.getElementById('stage'));
  const fonts=['230px Yellowtail','700 60px "Saira Condensed"','600 16px Figtree'].map(f=>document.fonts.load(f));
  Promise.race([Promise.all(fonts),new Promise(r=>setTimeout(r,1800))]).catch(()=>{}).then(begin);
}
