import {getStore} from '@netlify/blobs';
import {cloudAction} from '../../cloud.mjs';
export const config={path:'/api/:action'};
export default async function handler(req){
 const send=(data,status=200)=>Response.json(data,{status,headers:{'Cache-Control':'no-store','X-Content-Type-Options':'nosniff'}});
 if(req.method!=='POST')return send({error:'Método não permitido.'},405);
 try{const raw=await req.text();if(raw.length>4096)return send({error:'Pedido muito grande.'},413);let b;try{b=JSON.parse(raw)}catch{return send({error:'JSON inválido.'},400)}
 const action=new URL(req.url).pathname.split('/').pop();
 return send(await cloudAction(getStore({name:'splish-rooms-v1',consistency:'strong'}),{...b,action}));
 }catch(e){if(!e.status)console.error('Splish API',e);return send({error:e.status?e.message:'Erro interno. Tente novamente.'},e.status||500)}
}
