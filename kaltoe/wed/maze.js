(w=>{const DAY={
 2:{day:'수',name:'사내 카페',keep:50,doors:[0],hero:[2,2],C:[[0,0],[0,1],[0,2],[1,2],[2,2],[3,2]],E:[[[3,1],[2,1],[1,1],[1,0],[2,0],[3,0],[4,0],[4,1],[5,1],[5,0],[6,0],[7,0],[7,1]],[[3,3],[2,3],[1,3],[1,4],[2,4],[3,4],[4,4],[4,3],[5,3],[5,4],[6,4],[7,4],[7,3]]]},
 3:{day:'목',name:'강당',keep:50,doors:[0,7],hero:[3,3],S:[[[0,0],[0,1],[0,2],[0,3],[1,3],[1,2],[1,1],[1,0],[2,0],[2,1],[2,2]],[[7,0],[7,1],[7,2],[6,2],[6,1],[6,0],[5,0],[5,1],[5,2],[4,2]]],C:[[3,2],[3,3],[3,4],[4,4],[4,3],[5,3],[5,4],[6,4],[6,3],[7,3],[7,4]]},
 4:{day:'금',name:'옥상 정원',keep:56,doors:[0,4],hero:[3,3],S:[[[0,0],[1,0],[1,1],[0,1],[0,2],[0,3],[0,4],[1,4],[1,3],[1,2]],[[4,0],[4,1],[3,1],[3,0],[2,0],[2,1]]],C:[[2,2],[2,3],[2,4],[3,4],[3,3],[3,2],[4,2]],E:[[[5,2],[5,1],[5,0],[6,0],[6,1],[6,2],[7,2],[7,1]],[[4,3],[4,4],[5,4],[5,3],[6,3],[6,4],[7,4],[7,3]]]}};
 const DN=w.DN||2,Y=DAY[DN],KEEP=w.KEEP||Y.keep,cw=1.5,nx=8,nz=5,CM=Y.C,LN=[0,1].map(l=>[...(Y.S?Y.S[l]:[]),...CM,...(Y.E?Y.E[l]:[])]),keep=KEEP,A='가',M=w.MAPS[0],D=1.5,P=cw+D,X0=-11,Z=-7,W=nx*P-D,H=nz*P-D,nX=i=>X0+i*P,nZ=j=>Z+j*P,inC=q=>CM.some(c=>c[0]===q[0]&&c[1]===q[1]);
 const open=[];LN.forEach((N,ln)=>N.forEach(([a,b],i)=>{const k=inC(N[i])?0:ln+1,seg=i&&inC(N[i])&&inC(N[i-1])?0:ln+1;if(!(ln&&!k))open.push([nX(a),nX(a)+cw,nZ(b),nZ(b)+cw,k]);if(i&&!(ln&&!seg)){const[c,d]=N[i-1];if(c!==a){const x=nX(Math.min(a,c))+cw;open.push([x,x+D,nZ(b),nZ(b)+cw,seg])}else{const z=nZ(Math.min(b,d))+cw;open.push([nX(a),nX(a)+cw,z,z+D,seg])}}}));
 const isO=(x,z)=>open.some(q=>x>q[0]&&x<q[1]&&z>q[2]&&z<q[3]),link=(a,b,c,d)=>LN.some(N=>N.some((q,i)=>i&&((q[0]===a&&q[1]===b&&N[i-1][0]===c&&N[i-1][1]===d)||(q[0]===c&&q[1]===d&&N[i-1][0]===a&&N[i-1][1]===b))));
 const desk=[],slot=[],put=(a,b,c,d)=>{desk.push([a,b,c,d]);slot.push([(a+b)/2,(c+d)/2])};
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=nX(i)+cw,z=nZ(j)+cw;if(i+1<nx&&!link(i,j,i+1,j))put(x,x+D,nZ(j),z);if(j+1<nz&&!link(i,j,i,j+1))put(nX(i),x,z,z+D);if(i+1<nx&&j+1<nz)put(x,x+D,z,z+D);if(!LN.some(N=>N.some(q=>q[0]===i&&q[1]===j)))put(nX(i),x,nZ(j),z)}
 const half=n=>n*(A==='가'?1.5:2)+.75,S=.5;
 const cells=[];for(let x=X0+.25;x<X0+W;x+=S)for(let z=Z+.25;z<Z+H;z+=S)if(isO(x,z))cells.push([x,z]);
 const cov=(x,z,n)=>cells.reduce((s,c)=>s+(Math.abs(c[0]-x)<half(n)&&Math.abs(c[1]-z)<half(n)?1:0),0)/(cw/S)**2;
 const rank=slot.map((q,i)=>[cov(q[0],q[1],1)+cov(q[0],q[1],2)*.1,i]).sort((a,b)=>b[0]-a[0]),on=new Set(rank.slice(0,keep).map(q=>q[1])),used=slot.filter((_,i)=>on.has(i)),idle=slot.filter((_,i)=>!on.has(i));
 const X1=X0+W,Z1=Z+H,DX=LN.map(N=>nX(N[0][0])+cw/2),dx=DX[0];
 const SL=w.BEND||[.45,1.3],LS=LN.map((N,ln)=>{const dx=DX[ln],gz=nZ(N.at(-1)[1])+cw/2,line=[[dx,Z-.6],...N.map(([a,b])=>[nX(a)+cw/2,nZ(b)+cw/2]),[X1,gz]],T=[0];for(let i=1;i<line.length;i++)T.push(T[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]));const L=T.at(-1),turn=[];
  for(let i=1;i<line.length-2;i++){const v=(a,b)=>[Math.sign(b[0]-a[0]),Math.sign(b[1]-a[1])],p=v(line[i-1],line[i]),q=v(line[i],line[i+1]),j=i+1,r=v(line[j],line[j+1]),c1=p[0]*q[1]-p[1]*q[0],c2=q[0]*r[1]-q[1]*r[0];if(c1&&c1===c2)turn.push({a:T[i]-.8,b:T[j]+.8,x:(line[i][0]+line[j][0])/2,z:(line[i][1]+line[j][1])/2,dx:-p[0],dz:-p[1]})}
  return{gz,line,T,L,turn}});
 const pace=(d,l=0)=>LS[l].turn.some(t=>d>t.a&&d<t.b)?SL[0]:SL[1];
 const at=(d,l=0)=>{const{T,line,L}=LS[l];d=Math.max(0,Math.min(L,d));let i=1;while(i<T.length-1&&T[i]<d)i++;const f=(d-T[i-1])/(T[i]-T[i-1]||1),a=line[i-1],b=line[i];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]};
 const near=(x,z,k=0)=>{const{T,line}=LS[k];let b=0,bd=1e9;for(let i=1;i<line.length;i++){const p=line[i-1],q=line[i],l=T[i]-T[i-1]||1,u=Math.max(0,Math.min(1,((x-p[0])*(q[0]-p[0])+(z-p[1])*(q[1]-p[1]))/l/l)),d=Math.hypot(p[0]+(q[0]-p[0])*u-x,p[1]+(q[1]-p[1])*u-z);if(d<bd){bd=d;b=T[i-1]+l*u}}return b};
 const {L,line}=LS[0],turn=[...LS[0].turn.map(t=>({...t,l:0})),...LS[1].turn.map(t=>({...t,l:1}))],split=LS[0].T[CM.length],kind=(d,l)=>{const[x,z]=at(d,l),q=open.find(o=>x>=o[0]&&x<=o[1]&&z>=o[2]&&z<=o[3]);return q?q[4]:l+1};
 const gate=Y.doors.map(i=>nX(i)+cw/2),back=[];{let a=X0-1;for(const g of gate){back.push([a,g-cw/2,Z-1,Z]);a=g+cw/2}back.push([a,X1+1,Z-1,Z])}
 Object.assign(M,{day:Y.day,name:Y.name,X0,Z0:Z-1,X1,Z1,NX:W*2,NZ:(H+1)*2,doors:gate.map(x=>[x,Z-.6]),goals:LS.map(q=>[X1-.7,q.gz]),lanes:gate.length>1?[[0,0],[1,1]]:[[0,0],[0,1]],blocks:[],walls:[...back,...desk],slots:used.map(([x,z])=>({x,z,y:.64,ry:0})),hero:[nX(Y.hero[0])+cw/2,nZ(Y.hero[1])+cw/2],home:{copier:[X0-3,3],cabinet:[X0-3,0],plant:[X0-3,-3]}});
 w.MAZE={DN,LS,kind,split,turn,pace,A,cw,D,P,open,desk,slot:used,idle,line,L,X0,X1,Z,Z1,W,H,S,isO,at,near,half,cov,cells};
})(typeof window==='undefined'?globalThis:window);
