/* Coach side. No server: each client sends one message, the coach pastes it here, and the clients are kept on the coach's phone. */
const CK='hissa-coach';
const pack=o=>'HISSA1:'+btoa(String.fromCharCode(...new TextEncoder().encode(JSON.stringify(o)))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
function unpack(t){ // everything pasted is checked, since anyone could have written it
  const m=String(t).match(/HISSA1:([A-Za-z0-9_\-\s]+)/);if(!m)return null;
  try{const o=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(m[1].replace(/\s/g,'').replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)))),N=x=>Number.isFinite(+x)?+x:0,D=x=>/^\d{4}-\d\d-\d\d$/.test(x)?x:null,p=o.p||{};
    if(!TPL[p.days]||!Array.isArray(o.log)||!/^\w{4,16}$/.test(o.id))return null;
    const own=(T,k)=>Object.prototype.hasOwnProperty.call(T,k);
    return{id:o.id,at:N(o.at),bans:(o.bans||[]).filter(i=>own(EX,i)),w:(o.w||[]).filter(x=>D(x.d)).map(x=>({d:x.d,kg:N(x.kg)})),
      p:{name:String(p.name||'').slice(0,24),goal:['gain','lose','keep'].includes(p.goal)?p.goal:'keep',days:+p.days,time:N(p.time),level:N(p.level),kg:N(p.kg),inj:(p.inj||[]).filter(i=>'ksb'.includes(i)&&i.length===1)},
      log:o.log.filter(x=>D(x.d)&&own(DN,x.key)).map(x=>({d:x.d,t:N(x.t),key:x.key,feel:['easy','ok','hard'].includes(x.feel)?x.feel:'ok',min:N(x.min),
        ex:Object.fromEntries(Object.entries(x.ex||{}).filter(([i,s])=>own(EX,i)&&Array.isArray(s)).map(([i,s])=>[i,s.slice(0,9).map(q=>[N(q[0]),N(q[1])])])),
        pl:(x.pl||[]).filter(a=>own(EX,a[0])).map(a=>[a[0],N(a[1])])}))};}catch(e){return null;}}
const coachLoad=()=>{try{const x=JSON.parse(localStorage.getItem(CK));return Array.isArray(x)?x:[];}catch(e){return[];}};
const coachSave=C=>{try{localStorage.setItem(CK,JSON.stringify(C));return true;}catch(e){return false;}};
function coachAdd(C,c){const o=C.find(x=>x.id===c.id),L=[...(o?o.log:[]),...c.log],seen={};
  c.log=L.filter(x=>!seen[x.t]&&(seen[x.t]=1)).sort((a,b)=>b.t-a.t).slice(0,60);return[c,...C.filter(x=>x.id!==c.id)];}
/* done / partly / skipped for each planned exercise */
function marks(x){const P=x.pl.length?x.pl:Object.keys(x.ex).map(i=>[i,x.ex[i].length]);return P.map(([i,n])=>{const d=(x.ex[i]||[]).length;return{id:i,n,d,s:!d?'no':d<n?'part':'yes',sets:x.ex[i]||[]};});}
function skipped(c){const m={};c.log.slice(0,6).forEach(x=>marks(x).forEach(k=>{if(k.s==='no')m[k.id]=(m[k.id]||0)+1;}));return Object.keys(m).filter(i=>m[i]>1);}
function samples(now){const day=n=>{const d=new Date(now-n*864e5);return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`;};
  const mk=(id,name,p,S)=>{p=Object.assign({name,level:1,days:3,time:60,inj:[],prio:'none',kg:75},p);return{id,ex:1,at:now-S[0][0]*864e5,p,bans:p.ban||[],w:[],log:S.map(([ago,di,feel,skip,add],k)=>{const B=build(p,di,p.time),e={};B.items.forEach((x,j)=>{if(!skip.includes(j)){const r=rx(x.id,p);e[x.id]=Array.from({length:x.sets},()=>[has(x.id,'n')?0:(has(x.id,'c')?30:10)+add,r.lo+2]);}});return{d:day(ago),t:now-ago*864e5-k,key:B.key,feel,min:B.min,ex:e,pl:B.items.map(x=>[x.id,x.sets])};})};};
  return[mk('exmpl1','Yassine',{goal:'gain'},[[1,1,'ok',[],5],[3,0,'ok',[],2.5],[6,2,'easy',[],0]]),mk('exmpl2','Salma',{goal:'lose',inj:['k'],kg:68},[[2,0,'ok',[6],0],[5,2,'ok',[5,6],0],[8,1,'hard',[6],0],[10,0,'ok',[6],0]]),mk('exmpl3','Omar',{goal:'keep',days:2,kg:84,ban:['lat']},[[12,0,'hard',[4,5],0],[16,1,'hard',[],0]])];}
if(typeof module!=='undefined')module.exports={pack,unpack,coachAdd,marks,skipped,samples};
