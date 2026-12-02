import*as f from'node:fs';
const E=e=>({e}),Q=v=>v&&typeof v=='object',N=v=>typeof v=='number',S=v=>typeof v=='string',B=v=>typeof v=='boolean',F=Number.isFinite;
const V=E('#VALUE!'),U=E('#NUM!'),D=E('#DIV/0!'),R=E('#REF!'),A=E('#N/A'),M=E('#NAME?'),C=E('#CIRC!');
const X=e=>{throw e},W=v=>Q(v)?X(v):v,K=(c,r)=>String.fromCharCode(65+c)+r,EP=Date.UTC(1899,11,30),DM=864e5;
const pR=s=>{const m=/^\$?([A-Za-z])\$?([1-9]\d{0,2})$/.exec(s);return m?[m[1].toUpperCase().charCodeAt(0)-65,+m[2]]:0};
const tN=v=>{if(Q(v))X(v);if(N(v))return v;if(B(v))return+v;if(v===null)return 0;const s=v.trim();if(!/^[+-]?(\d+(\.\d*)?|\.\d+)([eE][+-]?\d+)?%?$/.test(s))X(V);const p=s.endsWith('%'),r=p?+s.slice(0,-1)/100:+s;return F(r)?r:X(U)};
const tS=v=>Q(v)?X(v):v===null?'':S(v)?v:B(v)?(v?'TRUE':'FALSE'):v===0?'0':''+Number(v.toPrecision(15));
const tB=v=>{if(Q(v))X(v);if(B(v))return v;if(N(v))return v!==0;if(v===null)return false;const u=v.toUpperCase();return u=='TRUE'?true:u=='FALSE'?false:X(V)};
const tI=v=>Math.trunc(tN(v));
const cmp=(a,b)=>{
if(a===null&&b===null)return 0;
if(a===null)a=N(b)?0:S(b)?'':false;else if(b===null)b=N(a)?0:S(a)?'':false;
const ta=N(a)?0:S(a)?1:2,tb=N(b)?0:S(b)?1:2;
if(ta!=tb)return ta-tb;
if(!ta)return a<b?-1:a>b?1:0;
if(ta==1){const x=a.toLowerCase(),y=b.toLowerCase();return x<y?-1:x>y?1:0}
return a-b;
};
const lkp=(v,cs,t)=>{
const vt=typeof v;let b=-1;
for(let i=0;i<cs.length;i++){
const c=cs[i];if(c===null||Q(c)||typeof c!=vt)continue;
const d=cmp(c,v);
if(!t){if(!d)return i}else if(t>0){if(d<=0)b=i;else break}else{if(d>=0)b=i;else break}
}
return b;
};
const parse=(src,ds)=>{
const ts=[...src.matchAll(/\s*("(?:""|[^"])*"|\d+(?:\.\d+)?|<=|>=|<>|[\w$]+|.)/g)].map(m=>m[1]);
let p=0;const pk=()=>ts[p],go=()=>ts[p++];
const bn=(fn,ops)=>{let a=fn();while(ops.includes(pk()))a=[5,go(),a,fn()];return a};
const c0=()=>bn(c1,['=','<>','<','>','<=','>=']),c1=()=>bn(c2,['&']),c2=()=>bn(c3,['+','-']),c3=()=>bn(c4,['*','/']),c4=()=>bn(c5,['^']);
const c5=()=>{let a=c6();while(pk()=='%'){go();a=[4,a]}return a};
const c6=()=>pk()=='+'||pk()=='-'?[3,go(),c6()]:c7();
const c7=()=>{
const t=go();if(!t)return[0,V];
if(t[0]=='"')return[0,t.slice(1,-1).replace(/""/g,'"')];
if(t[0]>='0'&&t[0]<='9')return[0,+t];
if(t=='('){const e=c0();go();return e}
if(pk()=='('){go();const a=[];if(pk()!=')'){a.push(c0());while(pk()==','){go();a.push(c0())}}go();return[6,t.toUpperCase(),a]}
const r1=pR(t);
if(r1){
if(pk()==':'){go();const r2=pR(go()||'');if(!r2)return[0,M];const c1=Math.min(r1[0],r2[0]),c2=Math.max(r1[0],r2[0]),y1=Math.min(r1[1],r2[1]),y2=Math.max(r1[1],r2[1]);for(let y=y1;y<=y2;y++)for(let x=c1;x<=c2;x++)ds.add(K(x,y));return[2,c1,y1,c2,y2]}
ds.add(K(r1[0],r1[1]));return[1,r1[0],r1[1]];
}
const u=t.toUpperCase();return[0,u=='TRUE'?true:u=='FALSE'?false:M];
};
return c0();
};
const solve=txt=>{
const raw=new Map(),ast=new Map(),dep=new Map(),ord=[];
for(const l of txt.split('\n')){
const i=l.indexOf('\t');if(i<0)continue;
const ref=l.slice(0,i),c=l.slice(i+1);
if(c[0]=='='){const d=new Set();ast.set(ref,parse(c.slice(1),d));dep.set(ref,d);ord.push(ref)}
else raw.set(ref,c[0]=="'"?c.slice(1):c=='TRUE'?true:c=='FALSE'?false:/^-?\d+(\.\d+)?$/.test(c)?+c:c);
}
const mem=new Map();
for(const s of ord){
const sn=new Set(),st=[...dep.get(s)].filter(d=>ast.has(d));
while(st.length){const u=st.pop();if(u==s){mem.set(s,C);break}if(!sn.has(u)){sn.add(u);for(const d of dep.get(u))if(ast.has(d))st.push(d)}}
}
const G=r=>{if(mem.has(r))return mem.get(r);if(ast.has(r)){let v;try{v=ev(ast.get(r))}catch(e){v=e}mem.set(r,v);return v}return raw.has(r)?raw.get(r):null};
const RC=n=>{if(n[0]==1)return[G(K(n[1],n[2]))];const o=[];for(let y=n[2];y<=n[4];y++)for(let x=n[1];x<=n[3];x++)o.push(G(K(x,y)));return o};
const RD=n=>n[0]==1?[n[1],n[2],n[1],n[2]]:n[0]==2?n.slice(1):X(V);
const ev=n=>{
const k=n[0];
if(!k)return W(n[1]);
if(k==1)return W(G(K(n[1],n[2])));
if(k==2)X(V);
if(k==4){const r=tN(ev(n[1]))/100;return F(r)?r:X(U)}
if(k==3){const v=ev(n[2]);if(n[1]=='+')return v;const x=tN(v);return x===0?0:-x}
if(k==5){
const op=n[1],lv=ev(n[2]),rv=ev(n[3]);
if(op=='&')return tS(lv)+tS(rv);
if('=<>'.includes(op[0])){const d=cmp(lv,rv);return op=='='?!d:op=='<>'?!!d:op=='<'?d<0:op=='>'?d>0:op=='<='?d<=0:d>=0}
const a=tN(lv),b=tN(rv);
const r=op=='+'?a+b:op=='-'?a-b:op=='*'?a*b:op=='/'?(b?a/b:X(D)):(!a&&!b?X(U):!a&&b<0?X(D):Math.pow(a,b));
return F(r)?r:X(U);
}
const fn=n[1],as=n[2],L=as.length;
if(fn=='SUM'||fn=='AVERAGE'||fn=='MIN'||fn=='MAX'){
if(!L)X(V);let s=0,c=0,mn=Infinity,mx=-Infinity;
for(const a of as){
if(a[0]==1||a[0]==2){for(const v of RC(a)){if(Q(v))X(v);if(N(v)){s+=v;c++;if(v<mn)mn=v;if(v>mx)mx=v}}}
else{const x=tN(ev(a));s+=x;c++;if(x<mn)mn=x;if(x>mx)mx=x}
}
return fn=='SUM'?(F(s)?s:X(U)):fn=='AVERAGE'?(!c?X(D):F(s/c)?s/c:X(U)):!c?0:fn=='MIN'?mn:mx;
}
if(fn=='COUNT'){
if(!L)X(V);let c=0;
for(const a of as){if(a[0]==1||a[0]==2){for(const v of RC(a))if(N(v))c++}else try{const v=ev(a);if(N(v)||B(v)||(S(v)&&(tN(v),1)))c++}catch{}}
return c;
}
if(fn=='IF'){if(L<2||L>3)X(V);return tB(ev(as[0]))?ev(as[1]):L==3?ev(as[2]):false}
if(fn=='VLOOKUP'){
if(L<3||L>4)X(V);const v=ev(as[0]);if(v===null)X(A);
const d=RD(as[1]),col=tI(ev(as[2])),ap=L==4?tB(ev(as[3])):true;
if(col<1)X(V);if(col>d[2]-d[0]+1)X(R);
const fc=[];for(let y=d[1];y<=d[3];y++)fc.push(G(K(d[0],y)));
const i=lkp(v,fc,ap?1:0);return i<0?X(A):W(G(K(d[0]+col-1,d[1]+i)));
}
if(fn=='INDEX'){
if(L<2||L>3)X(V);const d=RD(as[0]),h=d[3]-d[1]+1,w=d[2]-d[0]+1,a1=tI(ev(as[1]));
const r=L==2&&h==1&&w>1?1:a1,c=L==2?(h==1&&w>1?a1:1):tI(ev(as[2]));
return r<1||c<1?X(V):r>h||c>w?X(R):W(G(K(d[0]+c-1,d[1]+r-1)));
}
if(fn=='MATCH'){
if(L<2||L>3)X(V);const v=ev(as[0]);if(v===null)X(A);
const d=RD(as[1]),t=L==3?Math.sign(tI(ev(as[2]))):1;
if(d[3]>d[1]&&d[2]>d[0])X(A);const i=lkp(v,RC(as[1]),t);return i<0?X(A):i+1;
}
if(fn=='CONCAT'){if(!L)X(V);let o='';for(const a of as)for(const v of(a[0]==1||a[0]==2?RC(a):[ev(a)]))o+=tS(v);return o}
if(fn=='LEFT'||fn=='RIGHT'){if(L<1||L>2)X(V);const s=tS(ev(as[0])),k=L==2?tI(ev(as[1])):1;return k<0?X(V):fn=='LEFT'?s.slice(0,k):k?s.slice(-k):''}
if(fn=='LEN'){if(L!=1)X(V);return tS(ev(as[0])).length}
if(fn=='DATE'){if(L!=3)X(V);const y=tI(ev(as[0])),m=tI(ev(as[1])),d=tI(ev(as[2]));if(y<1900||y>9999)X(U);const s=Math.round((Date.UTC(y,m-1,d)-EP)/DM);return s<61||s>2958465?X(U):s}
if(fn=='YEAR'||fn=='MONTH'||fn=='DAY'){if(L!=1)X(V);const s=Math.floor(tN(ev(as[0])));if(s<61||s>2958465)X(U);const dt=new Date(EP+s*DM);return fn=='YEAR'?dt.getUTCFullYear():fn=='MONTH'?dt.getUTCMonth()+1:dt.getUTCDate()}
X(M);
};
return ord.map(r=>{const v=G(r);return`${r}\t${v===null?0:Q(v)?v.e:N(v)?(v===0?0:v):B(v)?(v?'TRUE':'FALSE'):JSON.stringify(v)}\n`}).join('');
};
const I=process.env.MAKEFUN_INPUT_DIR??'/input',O=process.env.MAKEFUN_OUTPUT_DIR??'/output';
for(const id of f.readdirSync(I).sort()){f.mkdirSync(`${O}/${id}`,{recursive:true});f.writeFileSync(`${O}/${id}/values.txt`,solve(f.readFileSync(`${I}/${id}/workbook.txt`,'utf8')))}
