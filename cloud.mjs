import {handle} from './race.mjs';
const fail=(message,status)=>{throw Object.assign(new Error(message),{status})};
export async function cloudAction(store,b){
 if(!b||typeof b!=='object'||Array.isArray(b))fail('Pedido inválido.',400);
 if(b.action==='create'){for(let i=0;i<12;i++){const rooms=new Map(),result=handle(b,rooms);if((await store.setJSON(result.code,rooms.get(result.code),{onlyIfNew:true})).modified)return result}fail('Tente criar a sala novamente.',503)}
 const code=String(b.code??'').trim().toUpperCase();if(!/^[A-HJ-NP-Z2-9]{5}$/.test(code))fail('Sala não encontrada.',404);
 for(let i=0;i<10;i++){const record=await store.getWithMetadata(code,{type:'json',consistency:'strong'});if(!record?.data)fail('Sala não encontrada.',404);const room=record.data,before=JSON.stringify(room);const result=handle({...b,code},new Map([[code,room]]));if(JSON.stringify(room)===before)return result;if(!record.etag)fail('Não foi possível sincronizar.',503);if((await store.setJSON(code,room,{onlyIfMatch:record.etag})).modified)return result;await new Promise(r=>setTimeout(r,10*(i+1)+Math.random()*20))}
 fail('Sala ocupada. Tente novamente.',409)
}
