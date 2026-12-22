// Run with: node tests/check-levels.js
// Plays a sample answer on every level, then tries every shorter program (up to
// 4 blocks on levels with "repeat") to make sure `best` really is the shortest.
const fs=require('fs'),vm=require('vm'),c={};vm.createContext(c);vm.runInContext(fs.readFileSync(__dirname+'/../js/coding-data.js','utf8'),c);
const SOL=require('./solutions.js'),M=[[-1,0],[0,1],[1,0],[0,-1]];
const setup=l=>{const g=['#'.repeat(l.map[0].length+2),...l.map.map(r=>'#'+r+'#'),'#'.repeat(l.map[0].length+2)];let s,b=[];g.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch==='S')s=[y,x];if(ch==='b')b.push(y*20+x)}));return{g,s,b,d:['up','right','down','left'].indexOf(l.dir)}};
function sim(W,prog){let [y,x]=W.s,d=W.d,got=0,steps=0;const B=W.b;
 const ahead=()=>W.g[y+M[d][0]][x+M[d][1]]==='#';
 const go=list=>{for(const n of list){const t=n.type||n;if(++steps>400)return 'x';
  if(t==='forward'){if(ahead())return 'bump';y+=M[d][0];x+=M[d][1];const k=B.indexOf(y*20+x);if(k>=0)got|=1<<k}
  else if(t==='left')d=(d+3)%4;else if(t==='right')d=(d+1)%4;
  else if(t==='repeat'){for(let i=0;i<n.n;i++){const r=go(n.body);if(r)return r}}
  else if(ahead()){const r=go(n.body);if(r)return r}
  if(W.g[y][x]==='G'&&got===(1<<B.length)-1)return 'win'}};
 return go(prog)}
const count=p=>p.reduce((n,b)=>n+1+(b.body?count(b.body):0),0);
function* lists(n,depth,bl){if(n===0){yield[];return}
 for(const t of bl){if(t!=='repeat'&&t!=='iftree'){for(const rest of lists(n-1,depth,bl))yield[t,...rest]}
  else if(depth<2)for(let k=1;k<n;k++)for(const body of lists(k,depth+1,bl))for(const rest of lists(n-1-k,depth,bl)){
   if(t==='iftree')yield[{type:t,body},...rest];else for(let m=2;m<=9;m++)yield[{type:t,n:m,body},...rest]}}}
let bad=0;for(const s of c.CODING_STAGES)for(const l of s.lessons){const W=setup(l),sol=SOL[l.id]||[],r=sim(W,sol),n=count(sol);let less=null;const upto=Math.min(l.best-1,l.blocks.includes('repeat')?4:7);
 if(new Set(l.map.map(x=>x.length)).size>1)console.log('UNEVEN',l.id);
 out:for(let k=1;k<=upto;k++)for(const p of lists(k,0,l.blocks))if(sim(W,p)==='win'){less=p;break out}
 const ok=r==='win'&&n===l.best&&!less&&(!l.max||n<=l.max);if(!ok)bad++;console.log(ok?'ok  ':'BAD ',l.id,'best',l.best,'sample',r,n,'searched <=',upto,less?JSON.stringify(less):'')}
console.log(bad?bad+' level(s) need fixing':'all levels ok');process.exitCode=bad?1:0;
