{
  const box=document.getElementById('real');
  document.getElementById('tip').textContent='Drag to look round. Tap a robot, a door or the hood.';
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
