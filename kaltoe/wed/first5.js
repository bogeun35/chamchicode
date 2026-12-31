(o=>{const M0=window.MAPS[0];const e1=o.e1??6.6,e2=o.e2??-8.4,xs=o.top||[-8.4,-5.5,-2.6,.3,3.1,5.5],xb=o.bot||[1.8,-1,-3.9,-7.2],pad=(x,z)=>({x,z,y:.97,ry:z>0?0:Math.PI});
 const P=o.P||[5,5,5,5,4,4,4,2,2,2],E=o.E??1.5;
 const X0=-13,NX=48,NZ=30,X1=X0+NX/2,dx=-11.2,back=[[X0-1,dx-1.1,-8,-7],[dx+1.1,X1+1,-8,-7]],blocks=[['desk',-18,e1,-3.9,-2],['desk',e2,18,1.9,3.8]];
 const m={...M0,X0,X1,NX,NZ,Z1:-8+NZ/2,doors:[[dx,-7.6]],goals:[[X1-.7,5.5]],lanes:[[0,0]],hero:o.hero||[-6.4,-6.2],home:{copier:[-11.6,5.6],cabinet:[-11.8,.2],plant:[10.2,-5.6]},auto:o.auto??1,ult:1,blocks,walls:[...back,...blocks.map(([,a,b,c,d])=>[a-.4,b+.4,c-.4,d+.4])],money:o.money??12,gap:o.gap??25,early:o.early??1.5,dash:o.dash??3.2,quick:o.quick??3,pick:[],fork:0,hard:o.hard??1,
  slots:[...xs.map(x=>pad(x,-2.95)),...xb.map(x=>pad(x,2.85))],unlock:[...Array(6).fill(['stapler','pencil','copy','water','laser']),['stapler','pencil','copy','water','laser','spray']],
  waves:o.waves||[
   {pay:P[0],early:E,g:[[0,'docs',o.w1??12,.5]]},{pay:P[1],early:E,g:[[0,'phone',3,1.2],[2.5,'docs',12,.5]]},
   {pay:P[2],early:E,h:o.p3??1,big:1,g:[[0,'docs',o.w3??80,o.g3??.13]]},{pay:P[3],early:E,h:o.p??1,g:[[0,'phone',9,.8],[3,'docs',12,.6]]},
   {pay:P[4],h:o.p5??1.1,g:[[0,'docs',8,.5],[2,'chair',2,5,o.c??1],[6,'docs',10,.6]]},{pay:P[5],h:o.h6??1.1,g:[[0,'chair',2,4,o.c??1],[2,'phone',8,.9],[6,'docs',10,.7]]},
   {pay:P[6],h:o.d??1.2,big:1,g:[[0,'docs',o.w7??160,o.g7??.09]]},{pay:P[7],h:o.h8??1.2,g:[[2,'mail',5,1.6],[4,'docs',12,.8]]},
   {pay:P[8],h:o.m??1.4,g:[[0,'phone',10,.8],[3,'chair',2,4,o.c??1],[5,'mail',9,.9],[8,'docs',14,.6]]},{pay:P[9],gift:o.gift??3,h:o.m??1.4,g:[[0,'mon',1,1,o.boss??1],[3,'docs',o.w10??80,o.g10??.16,o.h10??.7]]}]};
 const TP=o.tp??1.4;m.tp=TP;m.gap/=TP;for(const w of m.waves){if(w.gap)w.gap/=TP;for(const g of w.g){g[0]/=TP;g[3]/=TP}}for(const w of m.waves)w.pay*=o.pay??1;m.ultB=o.ub??12;m.chain=o.ch??.1;m.wet=o.wet||[1,.75,.75,.75];m.open=o.open??5;m.boxA=o.boxA;m.boxH=o.boxH;m.waves=null;const DN=window.DN||2,BS={2:'tue',3:'thu',4:'fri'}[DN];{const C='cup',q=(h,g,pay,x)=>({pay,h,l:[0,1],g:g.map(z=>[z[0]/TP,z[1],z[2],z[3]/TP,z[4]??1,z[5]]),early:E/2,...x}),H=o.H||[1,1,1.5,1.3,1.1,1.1,2.2,1.2,1.2,1.2],PP=(o.PP||[7,7,8,7,7,8,9,8,7,3]);
 m.waves={2:[
 [[0,'docs',16,.5]],
 [[0,C,o.c2??4,1.4],[2,'docs',14,.5]],
 [[0,'docs',o.w3??120,.12]],
 [[0,'phone',10,.7],[1,C,o.c4??8,.9]],
 [[0,'docs',o.w5??60,.16],[1,C,o.c5??8,1],[3,'chair',2,4,o.ch5??.45]],
 [[0,C,o.c6??16,.5],[2,'docs',o.w6??90,.12]],
 [[0,'docs',o.w7??240,.075],[2,C,o.c7??10,1]],
 [[0,'mail',8,1.2],[1,'chair',4,3,o.ch8??.45],[4,C,o.c8??12,.7]],
 [[0,'docs',o.w9??260,.08],[1,C,o.c9??16,.8],[4,'mail',8,1]],
 [[0,BS,1,1,o.boss??.27],[2,'docs',o.w10??160,.12],[3,C,o.c10??16,.8]]],
 3:[
 [[0,'docs',16,.5,1,[0]]],
 [[0,'docs',16,.5,1,[1]],[2,'board',o.b2??2,2,1,[1]]],
 [[0,'docs',o.w3??130,.11]],
 [[0,'board',o.b4??8,.9,1,[0]],[1,'phone',10,.7,1,[1]]],
 [[0,'docs',o.w5??70,.14,1,[1]],[2,'board',o.b5??8,.9,1,[0]]],
 [[0,'board',o.b6??16,.6],[2,'docs',o.w6??90,.12]],
 [[0,'docs',o.w7??260,.07],[3,'phone',12,.6]],
 [[0,'mail',10,1],[1,'chair',4,2.5,o.ch8??.3],[4,'board',o.b8??12,.7]],
 [[0,'docs',o.w9??280,.075],[1,'board',o.b9??18,.7],[4,'mail',10,.9]],
 [[0,BS,1,1,o.boss??.27,[0]],[2,'docs',o.w10??180,.11],[3,'board',o.b10??16,.8,1,[1]]]],
 4:[
 [[0,'docs',24,.35]],
 [[0,'box',4,1.4],[2,'docs',20,.35]],
 [[0,'docs',o.w3??150,.1]],
 [[0,'phone',12,.6,1,[0]],[1,C,o.c4??8,.9,1,[1]]],
 [[0,'docs',o.w5??80,.13],[1,'board',o.b5??8,.9]],
 [[0,'box',o.x6??16,.5],[3,'chair',3,3,o.ch6??.3]],
 [[0,'docs',o.w7??300,.06],[2,C,o.c7??12,.9]],
 [[0,'mail',12,.9],[1,'board',o.b8??12,.7],[3,'box',o.x8??12,.7]],
 [[0,'docs',o.w9??300,.07],[1,C,o.c9??12,.9],[2,'board',o.b9??12,.9],[4,'mail',10,.9]],
 [[0,BS,1,1,o.boss??.27,[0]],[2,'docs',o.w10??240,.09],[3,C,o.c10??10,1],[4,'board',o.b10??12,1]]]}[DN].map((g,i)=>q(H[i],g,PP[i]));
 const U={2:['stapler','pencil','copy','water','laser'],3:['stapler','pencil','copy','water','laser','shred'],4:['stapler','pencil','copy','water','laser','shred','tape']}[DN];m.unlock=[...Array(6).fill(U),[...U,'spray']]}{const q=o.stamp||[12,1.6,8,.7];m.stamp={cd:q[0]/TP,r:q[1],dmg:q[2],stun:q[3]};}m.lanes=undefined;window.MAPS[0]=m;window.TUNE=(A,F,B)=>{
  const T=o.T||{},X=(k,d)=>Object.assign(A[k],d,T[k]||{});
  X('stapler',{cost:2,up:[2,3,5],air:.4,dmg:[.9,.9,1.7,1.7],every:[.54,.32,.32,.32],n:[1,1,1,1],many:[1,1,1,2]});
  X('pencil',{cost:4,up:[4,6,8],dmg:[12,21,21,38],every:[5,5,5,5],n:[2,2,3,3]});
  X('copy',{two:0,cost:6,up:[4,6,8],dmg:[3.7,8,8,14],every:[2.6,2.6,2.6,2.6],n:[1,1,2,2]});
  X('water',{cost:2,up:[2,3,4],n:[1,1,2,2],freeze:[0,0,0,1.2]});
  X('spray',{cost:2,up:[2,3,4],dmg:[2,3.8,3.8,7],every:[.8,.8,.8,.8],splash:[.9,.9,1.7,1.7],n:[2,2,2,2]});
  X('shred',{cost:4,up:[4,6,8],dmg:o.sd||[.6,1.1,1.1,1.8],every:[.5,.5,.5,.5],n:[1,1,2,2],air:0});F.board.hp=o.bdh??9;F.board.shield=o.bds??0;F.board.ar=o.ar??.6;F.board.v=.8;X('laser',{cost:3,up:[3,5,7],dmg:o.ld||[4,7,7,13],every:[2,2,2,2],n:[3,3,5,5],air:0});F.cup.hp=o.ch0??9;F.cup.v=o.cv??1.0;m.spill=o.spill||[5,3.5,2,.8];
  m.cut=o.cut??.12;X('tape',{cost:3,up:[3,5,7],dmg:(o.kd||[5,9,9,16]),every:[1.8,1.8,1.8,1.8],hold:[1.2,2,2,2],many:o.tn||[4,4,8,8],n:[1,1,2,2],air:0});F.box.hp=o.bh??6;F.box.v=.8;F.box.brood=o.br??8;F.mon.v*=1;
  for(const k of['shred','laser','tape','stapler','pencil','copy','water','spray']){A[k].range=A[k].n.map(n=>window.MAZE.half(n));A[k].every=A[k].every.map(v=>v/TP)}for(const k in F)F[k].v*=(o.v??1.6)*TP;F.chair.v*=1.3;{const Q=F[BS];Q.hp=o.bhp??420;Q.ar=1.2;Q.cost=o.bc??10;Q.v=.62*(o.v??1.6)*TP*(o.mv??1);Q.ram=0;Q.lay=BS==='tue'?o.lay??5:0;Q.yell=BS==='tue'?0:o.yell??7}F.chair.ram=0;F.phone.trip=0;if(o.tune)o.tune(A,F,B)};
})(Object.assign({2:{"hard":1.22,"ld":[2,3.5,3.5,6],"ch5":.22,"ch8":.2,"c6":13,"H":[1,1,1.3,1.3,1.4,1.5,1.85,2.3,2.7,2.5]},3:{"hard":2.3,"ld":[2,3.5,3.5,6],"H":[1,1,1.3,1.3,1.4,1.5,1.85,2.3,2.7,2.5]},4:{"hard":2,"ld":[2,3.5,3.5,6],"H":[1,1,1.3,1.3,1.4,1.5,1.85,2.3,2.7,2.5]}}[window.DN||2],{"ch":0.15,"lay":7,"E":1.2,"ub":4,"stamp":[32,1.6,2.5,0.6],"boss":0.16,"mv":1.45,"open":2.5},window.F5));
