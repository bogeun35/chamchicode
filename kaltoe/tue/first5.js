(o=>{const M0=window.MAPS[0];const e1=o.e1??6.6,e2=o.e2??-8.4,xs=o.top||[-8.4,-5.5,-2.6,.3,3.1,5.5],xb=o.bot||[1.8,-1,-3.9,-7.2],pad=(x,z)=>({x,z,y:.97,ry:z>0?0:Math.PI});
 const P=o.P||[5,5,5,5,4,4,4,2,2,2],E=o.E??1.5;
 const X0=-13,NX=48,NZ=30,X1=X0+NX/2,dx=-11.2,back=[[X0-1,dx-1.1,-8,-7],[dx+1.1,X1+1,-8,-7]],blocks=[['desk',-18,e1,-3.9,-2],['desk',e2,18,1.9,3.8]];
 const m={...M0,X0,X1,NX,NZ,Z1:-8+NZ/2,doors:[[dx,-7.6]],goals:[[X1-.7,5.5]],lanes:[[0,0]],hero:o.hero||[-6.4,-6.2],home:{copier:[-11.6,5.6],cabinet:[-11.8,.2],plant:[10.2,-5.6]},auto:o.auto??1,ult:1,blocks,walls:[...back,...blocks.map(([,a,b,c,d])=>[a-.4,b+.4,c-.4,d+.4])],money:o.money??12,gap:o.gap??25,early:o.early??1.5,dash:o.dash??3.2,quick:o.quick??3,pick:[],fork:0,hard:o.hard??1,
  slots:[...xs.map(x=>pad(x,-2.95)),...xb.map(x=>pad(x,2.85))],unlock:[...Array(6).fill(['stapler','pencil','copy','water','tape']),['stapler','pencil','copy','water','tape','spray']],
  waves:o.waves||[
   {pay:P[0],early:E,g:[[0,'docs',o.w1??12,.5]]},{pay:P[1],early:E,g:[[0,'phone',3,1.2],[2.5,'docs',12,.5]]},
   {pay:P[2],early:E,h:o.p3??1,big:1,g:[[0,'docs',o.w3??80,o.g3??.13]]},{pay:P[3],early:E,h:o.p??1,g:[[0,'phone',9,.8],[3,'docs',12,.6]]},
   {pay:P[4],h:o.p5??1.1,g:[[0,'docs',8,.5],[2,'chair',2,5,o.c??1],[6,'docs',10,.6]]},{pay:P[5],h:o.h6??1.1,g:[[0,'chair',2,4,o.c??1],[2,'phone',8,.9],[6,'docs',10,.7]]},
   {pay:P[6],h:o.d??1.2,big:1,g:[[0,'docs',o.w7??160,o.g7??.09]]},{pay:P[7],h:o.h8??1.2,g:[[2,'mail',5,1.6],[4,'docs',12,.8]]},
   {pay:P[8],h:o.m??1.4,g:[[0,'phone',10,.8],[3,'chair',2,4,o.c??1],[5,'mail',9,.9],[8,'docs',14,.6]]},{pay:P[9],gift:o.gift??3,h:o.m??1.4,g:[[0,'mon',1,1,o.boss??1],[3,'docs',o.w10??80,o.g10??.16,o.h10??.7]]}]};
 const TP=o.tp??1.4;m.tp=TP;m.gap/=TP;for(const w of m.waves){if(w.gap)w.gap/=TP;for(const g of w.g){g[0]/=TP;g[3]/=TP}}for(const w of m.waves)w.pay*=o.pay??1;m.ultB=o.ub??12;m.chain=o.ch??.1;m.wet=o.wet||[1,.75,.75,.75];m.open=o.open??5;m.boxA=o.boxA;m.boxH=o.boxH;m.waves=null;{const B='box',q=(h,g,pay,x)=>({pay,h,g:g.map(z=>[z[0]/TP,z[1],z[2],z[3]/TP,z[4]??1]),early:E/2,...x}),H=o.H||[1,1,1.5,1.3,1.1,1.1,2.2,1.2,1.2,1.2],PP=(o.PP||[7,7,8,7,7,8,9,8,7,3]);m.waves=[[[0,'docs',14,.5]],[[0,B,3,1.6],[3,'docs',10,.5]],[[0,'docs',o.w3??110,.12]],[[0,'phone',8,.8],[2,B,o.b4??8,o.g4??1.1,o.b4h??1]],[[0,'docs',10,.5],[2,'chair',2,5,.45],[4,B,o.b5??6,1.2]],[[0,B,o.b6??16,.5]],[[0,B,o.b7??40,.25]],[[0,'mail',6,1.5],[3,'chair',3,4,.45],[6,'docs',16,.6]],[[0,'docs',o.w9??200,.09],[4,'mail',8,1]],[[0,'mon',1,1,o.boss??.27],[3,B,o.b10??26,.5]]].map((g,i)=>q(H[i],g,PP[i]))}{const q=o.stamp||[12,1.6,8,.7];m.stamp={cd:q[0]/TP,r:q[1],dmg:q[2],stun:q[3]};}window.MAPS[0]=m;window.TUNE=(A,F,B)=>{
  const T=o.T||{},X=(k,d)=>Object.assign(A[k],d,T[k]||{});
  X('stapler',{cost:2,up:[2,3,5],air:.4,dmg:[.9,.9,1.7,1.7],every:[.54,.32,.32,.32],n:[1,1,1,1],many:[1,1,1,2]});
  X('pencil',{cost:4,up:[4,6,8],dmg:[12,21,21,38],every:[5,5,5,5],n:[2,2,3,3]});
  X('copy',{two:0,cost:6,up:[4,6,8],dmg:[3.7,8,8,14],every:[2.6,2.6,2.6,2.6],n:[1,1,2,2]});
  X('water',{cost:2,up:[2,3,4],n:[1,1,2,2],freeze:[0,0,0,1.2]});
  X('spray',{cost:2,up:[2,3,4],dmg:[2,3.8,3.8,7],every:[.8,.8,.8,.8],splash:[.9,.9,1.7,1.7],n:[2,2,2,2]});
  m.cut=o.cut??.12;X('tape',{cost:3,up:[3,5,7],dmg:(o.kd||[5,9,9,16]),every:[1.8,1.8,1.8,1.8],hold:[1.2,2,2,2],many:o.tn||[4,4,8,8],n:[1,1,2,2],air:0});F.box.hp=o.bh??6;F.box.v=.8;F.box.brood=o.br??8;F.mon.v*=1;
  for(const k of['tape','stapler','pencil','copy','water','spray']){A[k].range=A[k].n.map(n=>window.MAZE.half(n));A[k].every=A[k].every.map(v=>v/TP)}for(const k in F)F[k].v*=(o.v??1.6)*TP;F.chair.v*=1.3;F.mon.cost=o.bc??10;F.mon.v*=o.mv??1;F.chair.ram=0;F.mon.ram=0;F.mon.lay=o.lay??5;F.phone.trip=0;if(o.tune)o.tune(A,F,B)};
})(Object.assign({"hard":2.75,"p3":1.7,"p":1.6,"p5":1.05,"h6":1.05,"d":3.9,"h8":1.3,"m":1,"h10":1.4,"c":0.45,"w3":100,"w7":240,"w10":150,"ch":0.15,"lay":7,"early":0.5,"E":1.2,"ub":4,"P":[7,7,8,7,7,7,8,8,6,3],"stamp":[32,1.6,2.5,0.6],"boss":0.16,"mv":1.45,"open":2.5,"boxA":0.1,"boxH":0.35,"b6":24,"b4":12,"b4h":1.5,"H":[1,1,1.42,1.3,1.6,2.2,2.2,2.1,1.5,1.42],"b7":46,"b10":32,"w9":220},window.F5));
