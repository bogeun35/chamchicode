(w=>{const LAY={
 가:{cw:1.5,nx:8,nz:5,keep:w.KEEP||50,N:[[7,0],[6,0],[5,0],[4,0],[3,0],[2,0],[1,0],[0,0],[0,1],[0,2],[0,3],[0,4],[1,4],[2,4],[3,4],[4,4],[5,4],[5,3],[5,2],[4,2],[4,3],[3,3],[3,2],[2,2],[2,3],[1,3],[1,2],[1,1],[2,1],[3,1],[4,1],[5,1],[6,1],[7,1],[7,2],[6,2],[6,3],[6,4],[7,4],[7,3]]},
 나:{cw:2.5,nx:6,nz:4,keep:30,N:[[1,0],[0,0],[0,1],[0,2],[0,3],[1,3],[1,2],[1,1],[2,1],[2,0],[3,0],[3,1],[3,2],[2,2],[2,3],[3,3],[4,3],[4,2],[4,1],[4,0],[5,0],[5,1],[5,2],[5,3]]}};
 const A=w.LAYOUT||'가',{cw,nx,nz,keep,N}=LAY[A],M=w.MAPS[0],D=1.5,P=cw+D,X0=-11,Z=-7,W=nx*P-D,H=nz*P-D,nX=i=>X0+i*P,nZ=j=>Z+j*P;
 const open=[];N.forEach(([a,b],i)=>{open.push([nX(a),nX(a)+cw,nZ(b),nZ(b)+cw]);if(i){const[c,d]=N[i-1];if(c!==a){const x=nX(Math.min(a,c))+cw;open.push([x,x+D,nZ(b),nZ(b)+cw])}else{const z=nZ(Math.min(b,d))+cw;open.push([nX(a),nX(a)+cw,z,z+D])}}});
 const isO=(x,z)=>open.some(q=>x>q[0]&&x<q[1]&&z>q[2]&&z<q[3]),link=(a,b,c,d)=>N.some((q,i)=>i&&((q[0]===a&&q[1]===b&&N[i-1][0]===c&&N[i-1][1]===d)||(q[0]===c&&q[1]===d&&N[i-1][0]===a&&N[i-1][1]===b)));
 const desk=[],slot=[],put=(a,b,c,d)=>{desk.push([a,b,c,d]);slot.push([(a+b)/2,(c+d)/2])};
 for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const x=nX(i)+cw,z=nZ(j)+cw;if(i+1<nx&&!link(i,j,i+1,j))put(x,x+D,nZ(j),z);if(j+1<nz&&!link(i,j,i,j+1))put(nX(i),x,z,z+D);if(i+1<nx&&j+1<nz)put(x,x+D,z,z+D)}
 const half=n=>n*(A==='가'?1.5:2)+.75,S=.5;
 const cells=[];for(let x=X0+.25;x<X0+W;x+=S)for(let z=Z+.25;z<Z+H;z+=S)if(isO(x,z))cells.push([x,z]);
 const cov=(x,z,n)=>cells.reduce((s,c)=>s+(Math.abs(c[0]-x)<half(n)&&Math.abs(c[1]-z)<half(n)?1:0),0)/(cw/S)**2;
 const rank=slot.map((q,i)=>[cov(q[0],q[1],1)+cov(q[0],q[1],2)*.1,i]).sort((a,b)=>b[0]-a[0]),on=new Set(rank.slice(0,keep).map(q=>q[1])),used=slot.filter((_,i)=>on.has(i)),idle=slot.filter((_,i)=>!on.has(i));
 const X1=X0+W,Z1=Z+H,dx=nX(N[0][0])+cw/2,gz=nZ(N.at(-1)[1])+cw/2,line=[[dx,Z-.6],...N.map(([a,b])=>[nX(a)+cw/2,nZ(b)+cw/2]),[X1,gz]],T=[0];for(let i=1;i<line.length;i++)T.push(T[i-1]+Math.hypot(line[i][0]-line[i-1][0],line[i][1]-line[i-1][1]));const L=T.at(-1);
 const turn=[];for(let i=1;i<line.length-2;i++){const v=(a,b)=>[Math.sign(b[0]-a[0]),Math.sign(b[1]-a[1])],p=v(line[i-1],line[i]),q=v(line[i],line[i+1]);const j=i+1,r=v(line[j],line[j+1]);const c1=p[0]*q[1]-p[1]*q[0],c2=q[0]*r[1]-q[1]*r[0];if(c1&&c1===c2){const x=(line[i][0]+line[j][0])/2,z=(line[i][1]+line[j][1])/2;turn.push({a:T[i]-.8,b:T[j]+.8,x:x-p[0]*0,z,dx:-p[0],dz:-p[1]})}}
 const SL=w.BEND||[.45,1.3],pace=d=>turn.some(t=>d>t.a&&d<t.b)?SL[0]:SL[1];
 const at=d=>{d=Math.max(0,Math.min(L,d));let i=1;while(i<T.length-1&&T[i]<d)i++;const f=(d-T[i-1])/(T[i]-T[i-1]||1),a=line[i-1],b=line[i];return[a[0]+(b[0]-a[0])*f,a[1]+(b[1]-a[1])*f]};
 const near=(x,z)=>{let b=0,bd=1e9;for(let i=1;i<line.length;i++){const p=line[i-1],q=line[i],l=T[i]-T[i-1]||1,u=Math.max(0,Math.min(1,((x-p[0])*(q[0]-p[0])+(z-p[1])*(q[1]-p[1]))/l/l)),d=Math.hypot(p[0]+(q[0]-p[0])*u-x,p[1]+(q[1]-p[1])*u-z);if(d<bd){bd=d;b=T[i-1]+l*u}}return b};
 Object.assign(M,{day:'화',name:'택배 하역장',X0,Z0:Z-1,X1,Z1,NX:W*2,NZ:(H+1)*2,doors:[[dx,Z-.6]],goals:[[X1-.7,gz]],blocks:[],walls:[[X0-1,dx-cw/2,Z-1,Z],[dx+cw/2,X1+1,Z-1,Z],...desk],slots:used.map(([x,z])=>({x,z,y:.64,ry:0})),hero:[nX(N[2][0])+cw/2,nZ(N[2][1])+cw/2],home:{copier:[X0-3,3],cabinet:[X0-3,0],plant:[X0-3,-3]}});
 w.MAZE={turn,pace,A,cw,D,P,open,desk,slot:used,idle,line,L,X0,X1,Z,Z1,W,H,S,isO,at,near,half,cov,cells};
})(typeof window==='undefined'?globalThis:window);
