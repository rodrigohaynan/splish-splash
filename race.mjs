import {randomBytes,randomInt,createHash} from 'node:crypto';
export const PHRASES=['Oi, pessoal! 👋','Boa sorte! 🍀','Vamos nadar! 🏊','Estou pronto!','Mandou bem! ⭐','Parabéns! 🏆','Foi divertido! 😄','Vamos de novo?','Até a próxima!'];
export const ROOM_TTL=24*60*60*1000, SEAT_TTL=30*60*1000;
const badWords=new Set('merda merdas bosta bostas porra porras caralho caralhos cacete cacetes puta putas puto putos putaria putarias foda fodas foder fodase fodido fodida fodidos fodidas fudido fudida fuder fudase fdp vsf vtnc pqp arrombado arrombada arrombados arrombadas cu cus cuzinho cuzao cuzona buceta bucetas boceta bocetas xoxota piroca pica viado viados vadia vadias vagabunda vagabundo vagabundas vagabundos desgracado desgracada desgracados desgracadas babaca babacas otario otaria otarios otarias imbecil imbecis retardado retardada corno cornos corna filhodaputa filhadaputa vaitefoder tomarnocu fuck fucking fucker shit bitch asshole motherfucker dick cunt'.split(' '));
const fold=s=>String(s).normalize('NFKD').replace(/\p{M}/gu,'').replace(/[\u200B-\u200F\u202A-\u202E\u2060-\u206F\uFEFF]/g,'').toLowerCase().replace(/[0134578@$]/g,ch=>({'0':'o','1':'i','3':'e','4':'a','5':'s','7':'t','8':'b','@':'a','$':'s'})[ch]);
const variants=s=>[s,s.replace(/(.)\1+/g,'$1')];
const foldedBad=new Set([...badWords].flatMap(variants));
export function hasProfanity(input){
 const normal=fold(input), tokens=normal.match(/[a-z]+/g)||[];
 if(tokens.some(t=>variants(t).some(v=>foldedBad.has(v))))return true;
 for(const part of normal.split(/\s+/)){const joined=part.replace(/[^a-z]/g,'');if(joined&&variants(joined).some(v=>foldedBad.has(v)))return true}
 for(let j=0;j<tokens.length;j++){let joined='';for(let k=j;k<Math.min(tokens.length,j+8);k++){joined+=tokens[k];if(k>j&&joined.length>=3&&foldedBad.has(joined)&&(tokens.slice(j,k+1).every(w=>w.length<=2)||['filhodaputa','filhadaputa','vaitefoder','tomarnocu','fodase','fudase'].includes(joined)))return true}}
 return false
}
export function validateChat(text){if(typeof text!=='string')fail('Digite uma mensagem.');const clean=text.trim().replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g,'');if(!clean.trim()||clean.length>280)fail('Digite de 1 a 280 caracteres.');if(hasProfanity(clean))fail('Mensagem bloqueada: retire os palavrões e tente novamente.',422);return clean}

const id=(n=24)=>randomBytes(n).toString('hex');
// A random browser secret is a credential, not a public device fingerprint.
const deviceHash=key=>typeof key==='string'&&/^[a-f0-9]{64}$/.test(key)?createHash('sha256').update(key).digest('hex'):null;
function bindDevice(r,p,hash){if(hash&&!p.deviceHash&&!r.players.some(x=>x!==p&&x.deviceHash===hash))p.deviceHash=hash}
function credentials(r,p){return {code:r.code,id:p.id,token:p.token}}
const fail=(message,status=400)=>{throw Object.assign(new Error(message),{status})};
const alphabet='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
const palette={skin:['#f8d3ad','#eeb182','#c88758','#9b5c37','#643a27'],hair:['#33221b','#69412a','#b77532','#f1cb65','#af4432','#212a37'],suit:['#087de0','#f14182','#f0aa16','#23b981','#8f63ea','#e74c3c','#263b56']};
function player(p={},now){p=p&&typeof p==='object'?p:{};const gender=p.gender==='girl'?'girl':'boy';if(hasProfanity(String(p.name||'')))fail('Escolha um apelido sem palavrões.',422);const x={id:id(8),token:id(),name:String(p.name||'Nadador').replace(/[\u0000-\u001f\u007f]/g,'').trim().slice(0,18)||'Nadador',gender,style:['short','curly','long',gender==='girl'?'bun':'bald'].includes(p.style)?p.style:'short',waiting:false,lastSeen:now,pos:0,speed:0,finish:null,seq:-1,budget:8,budgetAt:now,updated:now,lastChat:0};for(const [k,v] of Object.entries(palette))x[k]=v.includes(p[k])?p[k]:v[0];return x}
const active=r=>r.players.filter(p=>!p.waiting);
const chatOpen=r=>r.status!=='race';
function reset(r,now){r.status='lobby';r.epoch++;r.startAt=0;r.endAt=0;r.winnerAt=null;for(const p of r.players)Object.assign(p,{waiting:false,pos:0,speed:0,finish:null,seq:-1,budget:8,budgetAt:now,updated:now});}
function advance(r,now){
 if(r.status!=='race'||now<r.startAt)return;
 const until=Math.min(now,r.endAt,r.winnerAt===null?Infinity:r.winnerAt+20000);
 for(const p of active(r)){if(p.finish!==null)continue;const from=Math.max(p.updated,r.startAt),dt=Math.max(0,(until-from)/1000);if(!dt)continue;
 const v=Math.max(.35,p.speed),decay=2.3,fall=Math.min(dt,(v-.35)/decay),dist=v*fall-.5*decay*fall*fall+.35*(dt-fall);
 if(p.pos+dist>=r.distance){let lo=0,hi=dt,remain=r.distance-p.pos;for(let i=0;i<24;i++){let mid=(lo+hi)/2,f=Math.min(mid,(v-.35)/decay);if(v*f-.5*decay*f*f+.35*(mid-f)>=remain)hi=mid;else lo=mid;}p.finish=(from-r.startAt)/1000+hi;p.pos=r.distance;p.speed=0;const finishAt=r.startAt+p.finish*1000;r.winnerAt=r.winnerAt===null?finishAt:Math.min(r.winnerAt,finishAt);}
 else{p.pos+=dist;p.speed=Math.max(.35,v-decay*dt)}p.updated=until;
 }
 if(active(r).every(p=>p.finish!==null)||now>=r.endAt||(r.winnerAt!==null&&now>=r.winnerAt+20000)){r.status='finished';for(const p of active(r))p.speed=0}
}
function prune(r,now){r.players=r.players.filter(p=>now-p.lastSeen<SEAT_TTL);if(!r.players.some(p=>p.id===r.host))r.host=(active(r)[0]||r.players[0])?.id||null;if(r.status==='race'&&!active(r).length)r.status='finished'}
function snapshot(r,p,now){return {code:r.code,host:r.host,status:r.status,epoch:r.epoch,distance:r.distance,remaining:r.startAt?r.startAt-now:0,waiting:p.waiting,waitingPlayers:r.players.filter(x=>x.waiting).map(x=>({id:x.id,name:x.name})),players:active(r).map(x=>({id:x.id,name:x.name,gender:x.gender,style:x.style,skin:x.skin,hair:x.hair,suit:x.suit,pos:x.pos,speed:x.speed,finish:x.finish,host:x.id===r.host})),chatOpen:chatOpen(r),chat:chatOpen(r)?r.chat:[],serverNow:now}}
export function handle(b,rooms,now=Date.now()){
 if(!b||typeof b!=='object'||Array.isArray(b))fail('Pedido inválido.');
 if(b.action==='create'){let code;do{code=Array.from({length:5},()=>alphabet[randomInt(alphabet.length)]).join('')}while(rooms.has(code));const p=player(b.profile,now),r={code,host:p.id,status:'lobby',epoch:0,distance:50,startAt:0,endAt:0,winnerAt:null,players:[p],chat:[],chatSeq:0,touched:now};bindDevice(r,p,deviceHash(b.deviceKey));rooms.set(code,r);return credentials(r,p)}
 const code=String(b.code||'').trim().toUpperCase(),r=rooms.get(code);if(!r||now-r.touched>ROOM_TTL)fail('Sala não encontrada ou expirada.',404);
 advance(r,now);prune(r,now);if(!r.players.length&&b.action==='join'){reset(r,now);r.chat=[];r.chatSeq=0;}else if(!r.players.length)fail('Sua sessão expirou. Entre novamente com o código da sala.',403);
 if(b.action==='join'){const hash=deviceHash(b.deviceKey);let existing=null;if(b.id||b.token){existing=r.players.find(x=>x.id===b.id&&x.token===b.token);if(!existing)fail('Sessão inválida. Entre novamente.',403)}else if(hash)existing=r.players.find(x=>x.deviceHash===hash);if(existing){bindDevice(r,existing,hash);existing.lastSeen=now;r.touched=now;return credentials(r,existing)}if(r.players.length>=4)fail('Sala cheia (4 jogadores).',409);const p=player(b.profile,now);if(r.players.some(x=>x.name.toLowerCase()===p.name.toLowerCase()))fail('Escolha outro apelido.',409);p.waiting=r.status!=='lobby';r.players.push(p);bindDevice(r,p,hash);if(!r.host)r.host=p.id;r.touched=now;return credentials(r,p)}
 const p=r.players.find(x=>x.id===b.id&&x.token===b.token);if(!p)fail('Sessão inválida. Entre novamente.',403);
 bindDevice(r,p,deviceHash(b.deviceKey));if(b.action!=='sync'||now-p.lastSeen>8000){p.lastSeen=now;r.touched=now}
 if(b.action==='leave'){r.players=r.players.filter(x=>x.id!==p.id);prune(r,now);return {ok:true}}
 if(b.action==='sync'){
  if(r.status==='race'&&!p.waiting&&now>=r.startAt&&p.finish===null&&b.epoch===r.epoch&&Number.isSafeInteger(b.seq)&&b.seq>p.seq){
   p.seq=b.seq;p.budget=Math.min(12,p.budget+Math.max(0,now-p.budgetAt)*.012);p.budgetAt=now;
   const taps=Math.min(12,Math.floor(p.budget),Math.max(0,Math.floor(Number(b.taps)||0)));p.budget-=taps;p.speed=Math.min(6,p.speed+taps*.56);
  }
  return snapshot(r,p,now)
 }
 if(b.action==='chat'){if(!chatOpen(r))fail('Chat pausado durante a corrida.',409);const message=validateChat(b.text);const clientId=typeof b.clientId==='string'&&/^[a-zA-Z0-9_-]{1,80}$/.test(b.clientId)?b.clientId:null;if(clientId&&r.chat.some(m=>m.id===p.id&&m.clientId===clientId))return snapshot(r,p,now);if(now-p.lastChat<700)fail('Aguarde um instante.',429);p.lastChat=now;r.chat.push({seq:++r.chatSeq,id:p.id,name:p.name,text:message,sentAt:now,clientId});r.chat=r.chat.slice(-80);return snapshot(r,p,now)}
 if(r.host!==p.id)fail('Somente o organizador pode fazer isso.',403);
 if(b.action==='start'){if(r.status!=='lobby'||active(r).length<2)fail('Convide pelo menos mais um nadador.',409);r.distance=[25,50,100].includes(b.distance)?b.distance:50;r.epoch++;r.status='race';r.startAt=now+3500;r.endAt=r.startAt+Math.max(60000,r.distance*1800);r.winnerAt=null;for(const x of active(r))Object.assign(x,{pos:0,speed:0,finish:null,seq:-1,budget:8,budgetAt:r.startAt,updated:r.startAt});return snapshot(r,p,now)}
 if(b.action==='reset'){if(r.status!=='finished')fail('A corrida ainda não terminou.',409);reset(r,now);return snapshot(r,p,now)}
 fail('Ação desconhecida.',404)
}
