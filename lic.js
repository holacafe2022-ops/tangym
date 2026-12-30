/* Activation codes. The coach signs them with a key that stays on his phone; the app only holds the public half, so a client cannot make one. */
const PUB='MFkwEwYHKoZIzj0CAQYIKoZIzj0DAQcDQgAEm3K6f7UjbhWypW_CeK5mxgMviOA2AmXpqlZdK0OC5kxbTCv7Nc4BPS7CYReerCH6Bs-d6gjVO7LGvAoAkUT1Iw',KK='hissa-coach-key',GRACE=3;
const b64=u=>btoa(String.fromCharCode(...new Uint8Array(u))).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
const unb=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const enc=o=>b64(new TextEncoder().encode(JSON.stringify(o))),dec=s=>JSON.parse(new TextDecoder().decode(unb(s)));
const ALG={name:'ECDSA',namedCurve:'P-256'},SIG={name:'ECDSA',hash:'SHA-256'};
const askMsg=o=>'TGREQ1.'+enc(o);
function readReq(t){const m=String(t).match(/TGREQ1\.([A-Za-z0-9_\-]+)/);if(!m)return null;try{const o=dec(m[1]);
  return /^\w{4,16}$/.test(o.id)&&['gain','lose','keep'].includes(o.g)&&[2,3,4].includes(o.days)?{id:o.id,name:String(o.name||'').slice(0,24),g:o.g,days:o.days}:null;}catch(e){return null;}}
async function makeCode(keyText,o){const m=String(keyText).match(/TGKEY1\.([A-Za-z0-9_\-]+)/);if(!m)throw 0;
  const k=await crypto.subtle.importKey('pkcs8',unb(m[1]),ALG,false,['sign']),body=enc(o);
  return 'TGC1.'+body+'.'+b64(await crypto.subtle.sign(SIG,k,new TextEncoder().encode(body)));}
async function readCode(t,pub=PUB){const m=String(t||'').match(/TGC1\.([A-Za-z0-9_\-]+)\.([A-Za-z0-9_\-]+)/);if(!m)return null;
  try{const k=await crypto.subtle.importKey('spki',unb(pub),ALG,false,['verify']);
    return await crypto.subtle.verify(SIG,k,unb(m[2]),new TextEncoder().encode(m[1]))?dec(m[1]):null;}catch(e){return null;}}
/* ok: running · late: a few days past the end · wrong: another client or changed goal/days · none */
function state(c,id,p,today){if(!c)return'none';if(c.id!==id||c.g!==p.goal||c.days!==p.days)return'wrong';
  if(today<=c.exp)return'ok';return (new Date(today+'T12:00')-new Date(c.exp+'T12:00'))/864e5<=GRACE?'late':'none';}
if(typeof module!=='undefined')module.exports={askMsg,readReq,makeCode,readCode,state};
