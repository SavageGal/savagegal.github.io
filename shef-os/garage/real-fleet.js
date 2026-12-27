// Realistic garage, part 5: the vehicles of the three newer research topics, and the wing of the garage they stand in.
// They were drawn for this garage (design/fleet-models/). None of them carries a light of its own: see "away" in real.js.
{const T=THREE,V3=T.Vector3,clamp=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
// What belongs to each topic. "job" is its name in PAGES, in crew.js.
G.FLEET={
 quantum:{name:'Quantum chips and\ntheir design',bay:'QUANTUM CHIPS',job:'quantum-chips',at:[4.6,1.35],turn:.42,size:[1.55,3.1],top:1.18,voice:[118,820,900]},
 ai:{name:'AI and its evolution',bay:'ARTIFICIAL INTELLIGENCE',job:'ai',at:[7.5,-1.3],turn:-.3,size:[2.75,5.3],top:1.32,voice:[92,700,760]},
 memory:{name:'Memory',bay:'MEMORY',job:'memory',at:[8.1,2.5],turn:-.6,size:[1.5,3.0],top:1.22,voice:[31,130,260]}};
// ---- the wing: things that never move, merged into the room
G.wing=async(P,{D,E})=>{const{M,box,cyl,sph,tor,glow,cv,tex,std}=G,z=-D;
  // racks of computers, for the work on AI
  const led=['#8fe01f','#35d6ff','#ff4f93'].map(c=>glow(c,2.6));for(let k=0;k<3;k++){await rest();const x=8.75+k*.68;P(box(.64,2.1,.8,.015),M.black,x,1.05,z+.46);for(let i=0;i<13;i++){const y=.2+i*.145;P(box(.55,.118,.02,.006),i%4===3?M.steel:M.dark,x,y,z+.865);for(let j=0;j<9;j++)P(box(.034,.05,.006,.003),M.black,x-.2+j*.045,y,z+.877);for(let j=0;j<3;j++)if((i*3+j+k)%4)P(box(.012,.012,.006,0),led[(i+j*2+k)%3],x+.2+j*.022,y+.02,z+.878)}
    P(G.tube([[x-.2,2.1,z+.3],[x-.18,2.5,z+.2],[x+.05,2.62,z+.12],[x+.4,2.66,z+.1]],.02,20),[M.orange,M.main,M.cyan][k])}
  await rest();// a shelf of helmets over a steel cabinet
  P(box(1.9,.86,.55,.015),M.dark,7.25,.45,z+.32);for(let i=0;i<3;i++){P(box(.6,.7,.02,.008),M.main,6.63+i*.62,.46,z+.605);P(box(.03,.2,.03,.008),M.chrome,6.87+i*.62,.5,z+.63)}P(box(1.96,.04,.6,.008),M.wood,7.25,.9,z+.32);
  P(box(2.0,.04,.36,.008),M.wood,7.25,1.62,z+.2);[-.8,.8].forEach(d=>P(box(.03,.22,.3,.005),M.black,7.25+d,1.5,z+.17));
  [M.main,M.gold,M.pearl,M.lilac].forEach((m,i)=>{const x=6.55+i*.47,y=1.79,s=sph(.155,30,22);s.scale(.92,1.02,1.12);P(s,m,x,y,z+.21,0,(i-1.5)*.16);const v=new T.SphereGeometry(.158,26,10,Math.PI*.17,Math.PI*.66,Math.PI*.34,Math.PI*.25);v.scale(.95,1.03,1.13);P(v,M.glass,x,y,z+.214,0,(i-1.5)*.16);P(tor(.118,.018,30),M.black,x,y-.135,z+.21,Math.PI/2)});
  [[6.8,M.orange],[7.15,M.main],[7.42,M.chrome]].forEach(([x,m],i)=>P(cyl(.055,.055,.2+i*.05,24),m,x,1.02+i*.025,z+.3));
  await rest();// a framed plane of magnetic core memory: rings on a grid of wires
  const art=cv(1200,820,(g,w,h)=>{g.fillStyle='#12100f';g.fillRect(0,0,w,h);g.lineWidth=5;for(let i=0;i<22;i++){g.strokeStyle='#b8683a';g.beginPath();g.moveTo(60+i*51.5,20);g.lineTo(60+i*51.5,h-20);g.stroke()}for(let i=0;i<14;i++){g.strokeStyle='#c98a4e';g.beginPath();g.moveTo(20,70+i*52);g.lineTo(w-20,70+i*52);g.stroke()}
    g.strokeStyle='#d9d2c4';g.lineWidth=3;g.beginPath();for(let i=-14;i<22;i++){g.moveTo(60+i*51.5-26,70-26);g.lineTo(60+(i+14)*51.5-26,70+14*52-26)}g.stroke();for(let i=0;i<22;i++)for(let j=0;j<14;j++){g.save();g.translate(60+i*51.5,70+j*52);g.rotate((i+j)%2?.78:-.78);g.strokeStyle='#0008';g.lineWidth=12;g.beginPath();g.ellipse(2,4,17,8,0,0,7);g.stroke();g.strokeStyle='#5d5654';g.lineWidth=9;g.beginPath();g.ellipse(0,0,17,8,0,0,7);g.stroke();g.strokeStyle='#a39a96';g.lineWidth=2;g.beginPath();g.ellipse(-1,-2,17,8,0,3.3,5.6);g.stroke();g.restore()}});
  const o=new T.Mesh(new T.PlaneGeometry(1.0,.68),std(0xffffff,.55,0,{map:tex(art)}));o.position.set(5.45,2.2,z+.075);o.receiveShadow=true;const f=[[0,.36,1.1,.05],[0,-.36,1.1,.05],[-.525,0,.05,.77],[.525,0,.05,.77]];f.forEach(([x,y,w,h])=>P(box(w,h,.07,.012),M.gold,5.45+x,2.2+y,z+.05));P(box(1.04,.72,.03,0),M.black,5.45,2.2,z+.03);return o};
// ---- the vehicles
G.fleet=(sc,A)=>{const{cv,tex,std,glow}=G,flip=(c,x,y,srgb)=>Object.assign(tex(c,x,y,srgb),{flipY:false}),own={},wide=['Glass'];
  const tread=k=>G.bump(cv(512,256,(c,w,h)=>{c.fillStyle='#fff';c.fillRect(0,0,w,h);c.strokeStyle='#000';c.lineCap='round';
    if(k)for(let i=0;i<4;i++)for(const s of[-1,1]){const x=i*128+(s>0?64:0);c.lineWidth=8;c.beginPath();c.moveTo(x,h/2+s*12);c.quadraticCurveTo(x+34,h/2+s*42,x+46,h/2+s*78);c.stroke()}
    else{c.lineWidth=6;for(const y of[.3,.42,.58,.7]){c.beginPath();for(let x=0;x<=w;x+=8)c.lineTo(x,h*y+(Math.abs(x%64-32)-16)*.35);c.stroke()}c.lineWidth=5;for(let i=0;i<16;i++)for(const y of[.14,.86]){c.beginPath();c.moveTo(i*32,h*y-14);c.lineTo(i*32+10,h*y+14);c.stroke()}}}),1.6),slick=tread(1),rib=tread(0);
  const weave=cv(64,64,c=>{for(let y=0;y<4;y++)for(let x=0;x<4;x++){const v=(x+y)%4<2;c.fillStyle=v?'#9a9aa2':'#4a4a52';c.fillRect(x*16,y*16,16,16);c.fillStyle='#0003';for(let i=0;i<4;i++)v?c.fillRect(x*16,y*16+i*4,16,1):c.fillRect(x*16+i*4,y*16,1,16)}});
  const soft=(w,h,b)=>tex(cv(128,256,c=>{c.filter=`blur(${b}px)`;c.fillStyle='#fff';c.fillRect(64-w/2,128-h/2,w,h)})),dim=soft(56,170,14),lit=soft(52,160,18);
  const bays=[],make=(id,src,look)=>{const F=G.FLEET[id],g=new T.Group();g.position.set(F.at[0],0,F.at[1]);g.rotation.y=F.turn;g.userData.fleet=id;g.add(src);sc.add(g);g.updateMatrixWorld(true);const M={},find=n=>src.getObjectByName(n);
    src.traverse(o=>{if(o.isMesh)M[o.material.name]=o.material});
    // the same few kinds of material as the bike beside them, so that the graphics chip has no new shaders to build
    const phy=(n,o)=>{const m=M[n];if(m)M[n]=new T.MeshPhysicalMaterial({name:n,color:m.color,roughness:m.roughness,metalness:m.metalness,clearcoat:1,clearcoatRoughness:.05,...o})};
    for(const n of['Paint','Trim','Rim','Accent'])if(M[n]&&M[n].isMeshPhysicalMaterial)phy(n);phy('Glass',{transparent:true,depthWrite:false,side:T.DoubleSide,opacity:M.Glass.opacity});
    if(M.Tyre){M.Tyre=std(0x0d0d0e,.82,0,{normalMap:flip(id==='memory'?rib:slick,id==='ai'?9:7,1,false)})}
    M.Led=glow('#dfeaff',1);M.Tail=glow('#ff0a2a',1);if(!look.mood)M.Mood=glow('#ffffff',1);
    const c=cv(256,256,()=>{}),dt=flip(c,1,1),V={id,g,at:g.position,find,M,ctx:c.getContext('2d'),dt,rpm:0,rev:0,voice:F.voice};M.Dash=new T.MeshBasicMaterial({map:dt});M.Dash.color.setScalar(1.7);look.dress&&look.dress(M,V,phy);
    src.traverse(o=>{if(!o.isMesh)return;const n=o.material.name||'';if(M[n])o.material=M[n];const see=/Glass/.test(n);o.castShadow=!/Glass|Led|Mood|Dash|Tail/.test(n);o.receiveShadow=!see;if(see)o.renderOrder=3});
    const flat=(w,h,m,y,z=0)=>{const o=new T.Mesh(new T.PlaneGeometry(w,h),m);o.rotation.x=-Math.PI/2;o.position.set(0,y,z);g.add(o);return o},[w,l]=F.size;
    const px=512,py=Math.round(px*l/w),bay=std(0xffffff,.5,0,{map:tex(cv(px,py,(c,w,h)=>{c.strokeStyle='#fff';c.lineWidth=id==='ai'?9:14;c.strokeRect(20,20,w-40,h-40);const b=id==='ai'?74:100;c.fillStyle='#fff';c.fillRect(20,h-b-20,w-40,b);c.globalCompositeOperation='destination-out';c.textAlign='center';c.font=`700 ${b*.74}px "Saira Condensed", sans-serif`;c.fillText(F.bay,w/2,h-20-b*.24,w-70);for(let i=0;i<700;i++){c.globalAlpha=Math.random()*.7;c.beginPath();c.arc(Math.random()*w,Math.random()*h,.4+Math.random()*2.4,0,7);c.fill()}})),transparent:true,polygonOffset:true,polygonOffsetFactor:-2,depthWrite:false});
    bays.push(bay);flat(w,l,bay,.003,id==='ai'?.12:.1).receiveShadow=true;
    const plane=(map,o)=>new T.MeshBasicMaterial({map,transparent:true,depthWrite:false,polygonOffset:true,...o}),car=id==='ai';
    flat(car?2.6:1.25,car?5.4:2.8,plane(dim,{color:0x000000,opacity:.78,polygonOffsetFactor:-3}),.006);
    V.pool=flat(car?3.6:2.0,car?6.2:3.3,plane(lit,{blending:T.AdditiveBlending,opacity:.34,polygonOffsetFactor:-4}),.009);V.pool.material.color.set(look.glow);
    const x=car?1.5:.86;V.beside=(a,z,out)=>g.localToWorld(out.set(clamp(-a*.62,-1,1)*x*1.25,0,z*(car?.8:.42)));
    // Places to stand: along both sides, nearest to the camera first
    V.spots=(car?[[1.52,1.2],[-1.52,.9],[1.55,-.5],[-1.55,-.6]]:[[.92,.35],[-.92,.2],[.9,-.75],[-.88,-.8]]).map(([a,z])=>g.localToWorld(new V3(a,0,z)));
    V.ready=()=>true;V.asm=1;own[id]=V;return V};
  const put=(V,k,f)=>{if(V.was===k)return;V.was=k;const c=V.ctx;c.fillStyle='#05060a';c.fillRect(0,0,256,256);c.textAlign='center';c.textBaseline='middle';f(c);V.dt.needsUpdate=true},ease=(a,b,dt,s)=>a+clamp(b-a,-dt*s,dt*s);
  const spin=(V,o,dt,list,k=36)=>{V.rpm+=((o.rev?1:V.idle||0)-V.rpm)*(1-Math.exp(-dt*(o.rev?1.8:2.2)));if(V.rpm>.12||o.rev)list.forEach(w=>w.rotation.x+=V.rpm*dt*k)};
  // ---- quantum chips: the bike carries a cooling column like the ones that hold quantum chips. A shield slides up round it.
  {const V=make('quantum',A.quantum,{glow:'#1fc8ff',dress(M){if(M.Carbon){M.Carbon.map=null}}}),sh=V.find('Shield'),y0=sh.position.y,chip=new T.Sprite(new T.SpriteMaterial({map:tex(cv(128,128,g=>{const r=g.createRadialGradient(64,64,0,64,64,62);r.addColorStop(0,'#fff');r.addColorStop(.25,'#fff8');r.addColorStop(1,'#fff0');g.fillStyle=r;g.fillRect(0,0,128,128)})),transparent:true,depthWrite:false,blending:T.AdditiveBlending}));chip.position.set(0,.452,.075);V.g.add(chip);
   let shut=0,want=0;const wR=[V.find('WheelR')];V.act=()=>{want=want?0:1};V.says=()=>want?'Open the shield':'Close the shield';V.told=()=>want?'The shield is closed round the chip':'The shield is open';
   V.step=(dt,t,o)=>{shut=ease(shut,want,dt,.9);const e=shut*shut*(3-2*shut),b=.5+.5*Math.sin(t*(2+shut*5));sh.position.y=y0+.255*e;spin(V,o,dt,wR);V.M.Mood.color.set('#22c8ff').multiplyScalar(1.6+.4*Math.sin(t*1.4)+V.rpm*2.6+e*1.2);V.M.Led.color.set('#dfeaff').multiplyScalar(2.6+V.rpm*3);V.M.Tail.color.set('#ff0a2a').multiplyScalar(1.2+(o.rev?4:0));
     chip.material.color.setRGB(.25+.3*e,.9+.5*e,1.6+1.4*e).multiplyScalar(.5+e*(.8+b));chip.scale.setScalar(.12+.1*e+.02*b);V.pool.material.opacity=.3+.12*e+V.rpm*.2;
     put(V,want?'closed':'open',c=>{c.fillStyle='#8ff0ff';c.font='700 58px "Saira Condensed", sans-serif';c.fillText('SHIELD',128,92);c.fillStyle='#fff';c.fillText(want?'CLOSED':'OPEN',128,164)})}}
  // ---- AI: light runs through the network on its flanks, from the front to the tail
  {const wave=tex(cv(256,4,(c,w)=>{for(let x=0;x<w;x++){const u=x/w,v=.5+.5*Math.exp(-(((u-.5)/.07)**2));c.fillStyle=`rgb(${v*255|0},${v*255|0},${v*255|0})`;c.fillRect(x,0,1,4)}}),1.6,1),V=make('ai',A.ai,{glow:'#ff3d9a',mood:1,dress(M){M.Mood=new T.MeshBasicMaterial({map:wave})}}),doors=[['DoorL',1],['DoorR',-1]].map(([n,s])=>{const o=V.find(n);return{o,s,q:o.quaternion.clone(),axis:new V3(Math.cos(.8727),0,s*Math.sin(.8727)),open:0,want:0}}),wheels=['WheelRL','WheelRR'].map(V.find),q=new T.Quaternion();let burst=0,run=0;
   V.doors=doors;V.act=()=>{const on=doors[0].want?0:1;doors.forEach(d=>d.want=on)};V.says=()=>doors[0].want?'Close the doors':'Open the doors';V.told=()=>doors[0].want?'The doors are open':'The doors are closed';V.signal=()=>{burst=3.2};
   V.tap=o=>{for(let p=o;p&&p!==V.g;p=p.parent){const d=doors.find(d=>d.o===p);if(d){d.want=d.want?0:1;return}}V.signal()};
   V.step=(dt,t,o)=>{burst=Math.max(0,burst-dt);const b=Math.min(1,burst);run+=dt*(.22+b*1.5+V.rpm*1.6);wave.offset.x=-(run%1);spin(V,o,dt,wheels,26);for(const d of doors){d.open+=(d.want-d.open)*(1-Math.exp(-dt*3.4));d.o.quaternion.copy(d.q);if(d.open>.002)d.o.quaternion.premultiply(q.setFromAxisAngle(d.axis,1.117*d.open))}
     V.M.Mood.color.set('#ff2f92').multiplyScalar(4.2+b*5+V.rpm*2);V.M.Led.color.set('#eaf1ff').multiplyScalar(2.4+V.rpm*3);V.M.Tail.color.set('#ff0a2a').multiplyScalar(1.6+(o.rev?4:0));V.pool.material.opacity=.3+b*.18+V.rpm*.15;
     put(V,burst?'signal':'ready',c=>{c.fillStyle='#ff9ccb';c.font='700 64px "Saira Condensed", sans-serif';c.fillText(burst?'SIGNAL':'READY',128,128)})}}
  // ---- memory: each press stores the next letter of a word in a plane of eight rings, one ring for each bit
  {const V=make('memory',A.memory,{glow:'#ff9a2a'}),kick=V.find('Kick'),wR=[V.find('WheelR')],pc=cv(512,332,()=>{}),pt=tex(pc),pm=new T.MeshBasicMaterial({map:pt}),WORD='SAVAGE';pm.color.setScalar(1.25);const boxes=[['PlaneL',1],['PlaneR',-1]].map(([n,s])=>{const o=V.find(n),m=new T.Mesh(new T.PlaneGeometry(.198,.128),pm);m.rotation.y=s*Math.PI/2;m.position.x=s*.002;o.add(m);m.userData.plane=1;return m});
   let n=0,flash=0,swing=0;const bits=()=>WORD.charCodeAt(n).toString(2).padStart(8,'0'),show=()=>{const c=pc.getContext('2d'),b=bits();c.fillStyle='#120d0a';c.fillRect(0,0,512,332);c.lineWidth=4;for(let i=0;i<4;i++){c.strokeStyle='#b8683a';c.beginPath();c.moveTo(64+i*76,14);c.lineTo(64+i*76,318);c.stroke()}for(const y of[106,226]){c.beginPath();c.moveTo(14,y);c.lineTo(340,y);c.stroke()}
     [...b].forEach((v,i)=>{const x=64+(i%4)*76,y=106+(i>>2)*120;c.save();c.translate(x,y);c.rotate(i%2?.6:-.6);c.lineWidth=17;c.strokeStyle=v==='1'?'#ffb03a':'#4c4440';c.beginPath();c.ellipse(0,0,30,17,0,0,7);c.stroke();c.restore();c.fillStyle=v==='1'?'#ffd58c':'#a89c94';c.font='700 34px "Saira Condensed", sans-serif';c.textAlign='center';c.fillText(v,x+30,y+48)});c.fillStyle='#fff3e2';c.font='700 190px "Saira Condensed", sans-serif';c.textAlign='center';c.fillText(WORD[n],425,232);pt.needsUpdate=true};show();
   V.act=()=>{n=(n+1)%WORD.length;flash=1;show()};V.says=()=>'Store the next letter';V.told=()=>WORD[n]+' is stored as '+bits();V.kick=()=>{swing=1.3;V.idle=.22;V.stop=9};V.tap=o=>o.userData.plane||/Plane/.test(o.parent&&o.parent.name||'')?V.act():V.kick();V.state=()=>({letter:WORD[n],bits:bits()});
   V.step=(dt,t,o)=>{flash=Math.max(0,flash-dt*1.6);swing=Math.max(0,swing-dt*1.5);if(V.stop&&(V.stop-=dt)<=0){V.stop=0;V.idle=0}kick.rotation.x=-1.22*Math.sin(clamp(swing)*Math.PI);spin(V,o,dt,wR,30);if(V.g.children[0])V.g.children[0].position.y=V.rpm*.002*Math.sin(t*46);
     pm.color.setScalar(1.25+flash*2.2);V.M.Mood.color.set('#ff8a1c').multiplyScalar(1.6+V.rpm*1.5);V.M.Led.color.set('#ffe9c8').multiplyScalar(2.2+V.rpm*2);V.M.Tail.color.set('#ff0a2a').multiplyScalar(1+(o.rev?3:0));V.pool.material.opacity=.26+flash*.2+V.rpm*.15;
     put(V,WORD[n],c=>{c.fillStyle='#ffd58c';c.font='700 170px "Saira Condensed", sans-serif';c.fillText(WORD[n],128,138)})}}
  for(const V of Object.values(own))V.tap=V.tap||(()=>V.act());
  return{...own,bays,list:Object.values(own)}};
}
