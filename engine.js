/* Pure rules: no page access, so they can be tested alone. */
const has=(id,f)=>EX[id][9].split(' ').includes(f);
function pool(pat,p,bans){ // usable exercises of a pattern, best first for this level
  let L=Object.keys(EX).filter(i=>EX[i][0]===pat&&EX[i][1]<=p.level&&![...EX[i][2]].some(c=>(p.inj||[]).includes(c))&&!(bans||[]).includes(i));
  return p.level>1?L.sort((a,b)=>EX[b][1]-EX[a][1]):L;}
function rx(id,p){ // reps and rest
  const c=has(id,'c');if(has(id,'t'))return{lo:20,hi:p.level>1?45:30,rest:45};
  if(EX[id][0]==='core')return{lo:10,hi:15,rest:45};
  if(c)return{lo:p.level>1&&p.goal==='gain'?6:8,hi:p.level>1&&p.goal==='gain'?10:12,rest:p.goal==='lose'?90:120};
  return{lo:10,hi:15,rest:p.goal==='lose'?60:75};}
function mins(id,sets,p){const r=rx(id,p).rest,w=(has(id,'u')?80:40);return (sets*w+(sets-1)*r+75)/60;}
function warm(t){return t<=30?3:5;}
function build(p,di,time,o){ // {items:[{id,pat,sets}],off:[ids],min,cardio}
  o=o||{};const T=TPL[p.days],[key,str]=T[di%T.length];let slots=str.split(' ');
  if(PRIO[p.prio]){const a=PRIO[p.prio].split(' '),is=s=>a.includes(s.replace(/\d/,''));
    const mine=slots.filter(is),rest=slots.filter(s=>!is(s));
    if(mine.length)slots=[...rest.slice(0,2),...mine,...rest.slice(2)];}
  const used=[],all=[];
  for(const s of slots){const pat=s.replace(/\d/,''),k=+(s.match(/\d/)||[0])[0],L=pool(pat,p,o.bans).filter(i=>!used.includes(i));
    if(!L.length)continue;const full=pool(pat,p,o.bans),want=full[k%full.length],id=used.includes(want)?L[0]:want;used.push(id);all.push({id,pat,sets:0});}
  const cardio=p.goal==='lose'&&time>=60?10:0,budget=time-warm(time)-2-cardio,maxN=[0,7,8,9][p.level],top=p.level===1?3:4;
  let used_=0;const on=[];
  for(const x of all){const m=mins(x.id,2,p);if(on.length<maxN&&used_+m<=budget){x.sets=2;used_+=m;on.push(x);}}
  const capOf=x=>Math.min(top,has(x.id,'c')?top:3);
  if(!o.light)for(let r=3;r<=4;r++)for(const x of on){if(capOf(x)<r)continue;const d=mins(x.id,r,p)-mins(x.id,r-1,p);if(used_+d<=budget){x.sets=r;used_+=d;}}
  const g=x=>x.pat==='core'?2:has(x.id,'c')?0:1;
  return{key,items:on.slice().sort((a,b)=>g(a)-g(b)),off:all.filter(x=>!x.sets).map(x=>x.id),min:Math.round(used_+warm(time)+2+cardio),cardio};}
function step(id){return has(id,'c')?2.5:1.25;}
function advise(id,hist,p){ // hist: newest first [{sets:[[kg,reps],..]}]
  const r=rx(id,p),l=hist[0];if(has(id,'n'))return{kind:!l?'new':l.sets.every(s=>s[1]>=r.hi)?'max':'rep',kg:0};
  if(!l)return{kind:'new',kg:null};
  const kg=l.sets[0][0],as=has(id,'a'),st=step(id);
  if(l.sets.length>1&&l.sets.every(s=>s[1]>=r.hi&&s[0]===kg)){if(as&&kg<=0)return{kind:'max',kg:0};return{kind:'up',kg:as?Math.max(0,kg-st):kg+st};}
  const bad=h=>h&&h.sets.filter(s=>s[1]<r.lo).length>=Math.ceil(h.sets.length/2);
  if(bad(l)&&bad(hist[1])&&hist[1].sets[0][0]===kg)return{kind:'down',kg:as?Math.round((kg*1.1)/1.25)*1.25+(kg<13?1.25:0):Math.max(0,Math.round(kg*.9/1.25)*1.25)};
  return{kind:'rep',kg};}
function food(p){ // Mifflin-St Jeor 1990; protein range from Morton 2018
  if(p.age<18)return null;const bmi=p.kg/(p.cm/100)**2,bmr=10*p.kg+6.25*p.cm-5*p.age+(p.sex==='f'?-161:5),act=[0,0,1.4,1.5,1.55][p.days];
  const tdee=bmr*act,goal=p.goal==='gain'?250:p.goal==='lose'?-400:0,kcal=Math.max(p.goal==='lose'?bmr:0,tdee+goal+(p.adj||0));
  const ref=bmi>25?25*(p.cm/100)**2:p.kg;return{kcal:Math.round(kcal/10)*10,tdee:Math.round(tdee/10)*10,prot:Math.round(ref*(p.goal==='keep'?1.6:1.8)/5)*5,bmi};}
function trend(W){ // kg per week over the last 28 days, needs 14 days of weigh-ins
  const L=W.slice().sort((a,b)=>a.d<b.d?-1:1);if(L.length<3)return null;const t=x=>new Date(x.d+'T12:00').getTime()/6048e5,e=t(L[L.length-1]),R=L.filter(x=>e-t(x)<=4);
  if(R.length<3||e-t(R[0])<2)return null;const mx=R.reduce((s,x)=>s+t(x),0)/R.length,my=R.reduce((s,x)=>s+x.kg,0)/R.length;
  return R.reduce((s,x)=>s+(t(x)-mx)*(x.kg-my),0)/R.reduce((s,x)=>s+(t(x)-mx)**2,0);}
function weightTip(p,W){const v=trend(W);if(v==null)return null;const pc=v/p.kg*100;
  if(p.goal==='gain')return pc<.1?['up',v]:pc>.5?['down',v]:['ok',v];
  if(p.goal==='lose')return pc>-.2?['down',v]:pc<-1?['up',v]:['ok',v];return Math.abs(pc)<.25?['ok',v]:pc>0?['down',v]:['up',v];}
if(typeof module!=='undefined')module.exports={build,pool,advise,food,trend,weightTip,mins,rx,has};
