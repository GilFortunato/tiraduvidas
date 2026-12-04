module.exports = async (req,res)=>{
 if(req.method!=='POST') return res.status(405).json({error:'method_not_allowed'});
 const {sessionId,event,name,phone,consent,message}=req.body||{};
 if(typeof sessionId!=='string'||sessionId.length>100||!['start','message'].includes(event)||typeof name!=='string'||!name.trim()||name.length>120||typeof phone!=='string'||!/^\d{10,15}$/.test(phone)||consent!==true||typeof message!=='string'||message.length>2000) return res.status(400).json({error:'invalid_input'});
 if(!process.env.N8N_WEBHOOK_URL)return res.status(503).json({error:'webhook_not_configured'});
 try{const r=await fetch(process.env.N8N_WEBHOOK_URL,{method:'POST',headers:{'Content-Type':'application/json',...(process.env.N8N_WEBHOOK_SECRET?{'X-Webhook-Secret':process.env.N8N_WEBHOOK_SECRET}:{})},body:JSON.stringify({sessionId,event,name,phone,consent,message}),signal:AbortSignal.timeout(20000)});if(!r.ok)throw Error();const data=await r.json();const reply=data.reply??data.output??data.text;if(typeof reply!=='string')throw Error();return res.status(200).json({reply});}catch{return res.status(502).json({error:'upstream_error'});}
};