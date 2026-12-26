'use strict';
const MODEL='openai/gpt-5.4-nano',GEN='https://gen.pollinations.ai',ENTER='https://enter.pollinations.ai', PENDING='ziplab-pkce-v1';
const refs={mechanics:'https://www.ykk.com/english/ykk/tech/01.html',structure:'https://ykkamericas.com/the-structure-of-a-zipper/'};
const parts={
 tape:{n:'01',name:'Fabric tape',fact:'Each row of teeth is fixed along a fabric strip. The strips connect the zipper mechanism to the surrounding textile.',observe:'Separate the assembly to see the strips and tooth rows independently.',ref:refs.structure},
 teeth:{n:'02',name:'Interlocking teeth',fact:'Complementary profiles engage to form a chain. Their dimensions must match closely for reliable engagement.',observe:'Close the zipper and examine how alternating teeth meet below the slider.',ref:refs.mechanics},
 slider:{n:'03',name:'Slider',fact:'The slider travels along both rows, guiding them into or out of engagement. It is the moving component, not the teeth themselves.',observe:'Move the range control. Above the slider the rows are apart; below it they meet.',ref:refs.structure},
 channel:{n:'04',name:'Y-shaped channel',fact:'A branching guide within the slider directs the tooth rows between separate paths and a shared path. It brings them together in one direction and splits them in the other.',observe:'Lift the slider cover. The dark Y-shaped path is the guide that changes the motion of the two rows.',ref:refs.mechanics}
};
const cases=[
{id:'tape_flex',title:'Loose fabric backing',question:'In this simulation the teeth mesh normally, but the strip attaching them to the garment has detached. Which component is affected?',part:'tape',hints:{a:'Look for the textile support, not a moving metal part.',b:'The chain works; its attachment to the surrounding fabric does not.'},why:'The fabric tape supports each tooth row and provides the textile attachment.'},
{id:'teeth_gap',title:'Chain opens in the middle',question:'The slider passes freely, but one pair of mismatched tooth profiles fails to engage. Which component explains the gap?',part:'teeth',hints:{a:'Compare the complementary profiles of the two rows.',b:'Matching dimensions matter even when the slider is moving correctly.'},why:'The tooth profiles must engage accurately. A mismatch can leave the chain open.'},
{id:'slider_motion',title:'The guided rows do not move',question:'The rows themselves are intact. The moving assembly that normally travels along both rows is stuck in the simulation. Which component is affected?',part:'slider',hints:{a:'Identify the piece the pull tab moves.',b:'The component travels along both rows rather than being fixed to the tape.'},why:'The slider is the traveling assembly that directs the teeth into or out of engagement.'},
{id:'channel_path',title:'Split path fails',question:'With the cover lifted, the internal diverging guide is absent in the simulation. The assembly can no longer route the two rows apart. What is missing?',part:'channel',hints:{a:'Look inside the moving assembly rather than at the exterior.',b:'The guide has one shared path and two separate branches.'},why:'The Y-shaped guide directs the rows; its geometry is essential to splitting and joining.'},
{id:'chain_fit',title:'Engagement mismatch',question:'Two intact rows differ in their profile dimensions in this simulated example. They reach the slider correctly but cannot form a stable chain. Which component is responsible?',part:'teeth',hints:{a:'This problem concerns shape compatibility, not travel.',b:'When two rows engage, the resulting chain depends on these parts fitting together.'},why:'The interlocking elements must have compatible shapes and dimensions.'}
];
const practice=[{caseId:'teeth_gap',hintId:'a'},{caseId:'channel_path',hintId:'b'},{caseId:'tape_flex',hintId:'a'}];
const $=id=>document.getElementById(id),NS='http://www.w3.org/2000/svg';
let selected=null,visited=new Set(),separated=false,lifted=false,run=practice.slice(),round=0,correct=0,answered=false,finished=false,key=null,keyMode=null,busy=false,epoch=0,controller=null,mode='practice';
const setStatus=(message='')=>{$('status').textContent=message;};
function svgElem(name,attrs){const el=document.createElementNS(NS,name);for(const [k,v] of Object.entries(attrs))el.setAttribute(k,v);return el;}
function draw(){
 const value=Number($('pull').value),y=80+value*3.46;
 $('pullVal').textContent=value+'% open';
 const gapAt=ty=>Math.max(0, Math.min(1,(y-ty)/95))*56;
 const spread=separated?36:0,tapeSpread=separated?20:0;
 const curve=(side,inner,outer)=>{const rows=[];for(let ty=42;ty<=464;ty+=6){const x=260+side*(gapAt(ty)+spread+tapeSpread+inner);rows.push(x+' '+ty);}for(let ty=464;ty>=42;ty-=6){const x=260+side*(gapAt(ty)+spread+tapeSpread+outer);rows.push(x+' '+ty);}return 'M'+rows.join(' L')+'Z';};
 const stitch=(side)=>{const pts=[];for(let ty=42;ty<=464;ty+=6)pts.push((260+side*(gapAt(ty)+spread+tapeSpread+38))+' '+ty);return'M'+pts.join(' L');};
 for(const [p,s] of [['l',-1],['r',1]]){$(p+'tape').setAttribute('d',curve(s,13,78));$(p+'weave').setAttribute('d',curve(s,13,78));$(p+'stitch').setAttribute('d',stitch(s));}
 const teeth=$('teeth');teeth.replaceChildren();
 for(let ty=52;ty<=452;ty+=16){
  for(const side of [-1,1]){const rowY=ty+(side===1?8:0), x=260+side*(gapAt(rowY)+spread+8);const g=svgElem('g',{transform:'translate('+x+' '+rowY+') scale('+side+' 1)'});g.append(svgElem('path',{d:'M-10 -4Q-10 -7 -6 -7H13Q17 -7 17 -3V3Q17 7 13 7H-6Q-10 7 -10 4Z',fill:'url(#metal)',stroke:'#725435','stroke-width':'.7'}));teeth.append(g);}
 }
 $('slider').setAttribute('transform','translate('+(separated?320:260)+' '+y+')');
 $('cover').classList.toggle('lifted',lifted);
 $('stops').style.opacity=separated?'0.35':'1';
 const tx=260+gapAt(407)+spread+8;$('teethLine').setAttribute('d','M'+tx+' 407H396');$('teethDot').setAttribute('cx',tx);
 $('sliderLine').setAttribute('d','M'+(separated?359:304)+' '+y+'H400');
 $('sliderText').setAttribute('y',Math.max(22,y-8));
 $('viewLabel').textContent=separated?'EXPLODED':lifted?'CUTAWAY':'ASSEMBLED';
 $('explode').textContent=separated?'Reassemble parts ↔':'Separate the parts ↔';
 $('explode').setAttribute('aria-pressed',String(separated));
 $('cutaway').textContent=lifted?'Replace slider cover':'Lift the slider cover';
 $('cutaway').setAttribute('aria-pressed',String(lifted));
}
function inspect(id){
 selected=id;visited.add(id);
 if(id==='channel')lifted=true;
 const p=parts[id];$('partNum').textContent=p.n;$('partTitle').textContent=p.name;$('partFact').textContent=p.fact;$('partObserve').textContent=p.observe;$('partSource').href=p.ref;
 $('progress').textContent=visited.size+' / 4';document.querySelectorAll('[data-part]').forEach(b=>{b.classList.toggle('visited',visited.has(b.dataset.part));b.classList.toggle('selected',b.dataset.part===id);b.setAttribute('aria-pressed',String(b.dataset.part===id));});
 draw();if(visited.size===4&&!answered&&!finished&&!$('choices').children.length)renderCase();
}
function renderCase(){
 $('score').textContent=correct+' / 3';$('answer').hidden=true;$('answer').className='feedback';$('hintText').hidden=true;$('choices').replaceChildren();$('next').hidden=true;answered=false;
 if(finished){$('diagnosisTitle').textContent='Lab complete';$('question').textContent=correct+' of 3 cases correctly diagnosed. Reset the lab or start another run.';$('hint').disabled=true;return;}
 $('diagnosisTitle').textContent='Diagnose the fault';
 if(visited.size<4){$('question').textContent='Inspect all four components to unlock a case.';$('hint').disabled=true;return;}
 const c=cases.find(x=>x.id===run[round].caseId);$('question').textContent='CASE '+(round+1)+' / 3 · '+c.question;$('hint').disabled=false;
 for(const [id,p] of Object.entries(parts)){const b=document.createElement('button');b.textContent=p.name;b.dataset.answer=id;b.addEventListener('click',()=>answer(id,c));$('choices').append(b);}
}
function answer(id,c){if(answered)return;answered=true;const right=id===c.part;if(right)correct++;$('score').textContent=correct+' / 3';
 for(const b of $('choices').children){b.disabled=true;if(b.dataset.answer===c.part)b.classList.add('right');else if(b.dataset.answer===id)b.classList.add('wrong');}
 $('answer').textContent=(right?'Correct. ':'Not quite. ')+c.why;$('answer').className='feedback '+(right?'good':'bad');$('answer').hidden=false;$('hint').disabled=true;$('next').hidden=false;$('next').textContent=round===2?'Finish lab →':'Next case →';}
function resetRun(){round=0;correct=0;finished=false;renderCase();}
function modeView(){
 $('modeLabel').textContent=mode==='ai'?'AI-curated run':key?'Connected · practice ready':'Offline rehearsal';
 const balance=keyMode==='quest'?'Quest Pollen only.':'Your balance: Quest, then Paid Pollen if needed.';
 $('modeText').textContent=key?(mode==='ai'?'Three AI-selected cases. '+balance:balance+' Generation needs your explicit approval.'):'Curated practice. No requests, no credits.';
 $('connect').hidden=Boolean(key);$('disconnect').hidden=!key;$('generate').hidden=!key;$('generate').disabled=busy;$('generate').textContent=busy?'Curating…':'Curate diagnostic run ✳';
}
function stop(){epoch++;controller?.abort();controller=null;busy=false;}
function offline(){stop();mode='practice';run=practice.slice();resetRun();modeView();setStatus('Offline practice selected. No model request sent.');}
function reset(){stop();visited.clear();selected=null;separated=false;lifted=false;$('pull').value='50';$('partNum').textContent='—';$('partTitle').textContent='Inspect a component';$('partFact').textContent='Use the buttons beneath the workbench. Follow the way the teeth separate above the slider and meet below it.';$('partObserve').textContent='Try moving the slider before you separate the assembly.';$('partSource').href=refs.mechanics;$('progress').textContent='0 / 4';document.querySelectorAll('[data-part]').forEach(b=>{b.classList.remove('visited','selected');b.setAttribute('aria-pressed','false');});run=practice.slice();mode='practice';resetRun();modeView();draw();setStatus('Lab reset. No model request sent.');}
const rand=()=>{let a=new Uint8Array(32);crypto.getRandomValues(a);return b64(a)};
function b64(a){return btoa(String.fromCharCode(...a)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')}
const callbackURL=()=>location.origin+location.pathname;
async function connect(){
 const verifier=rand(),state=rand(),challenge=b64(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(verifier))));
 sessionStorage.setItem(PENDING,JSON.stringify({verifier,state,at:Date.now(),redirect:callbackURL()}));
 const p=new URLSearchParams({response_type:'code',redirect_uri:callbackURL(),state,code_challenge:challenge,code_challenge_method:'S256',models:MODEL,budget:'1',expiry:'7'});
 location.assign(ENTER+'/authorize?'+p);
}
async function json(url,options={}){const res=await fetch(url,{...options,cache:'no-store',redirect:'error',referrerPolicy:'no-referrer'});if(!res.ok)throw Error('Request failed ('+res.status+').');return res.json();}
function bearer(token){return{Authorization:'Bearer '+token};}
// Model and key checks are reads only. Unknown balance policy fails closed.
function requireKey(info){
 const ms=info?.permissions?.models, scopes=info?.permissions?.account;
 const expiry=info?.expiresIn, budget=info?.pollenBudget;
 if(info?.valid!==true||typeof info.questPollenOnly!=='boolean'||!info.permissions||
    !(scopes===null||(Array.isArray(scopes)&&scopes.length===0))||
    !(expiry===null||(Number.isFinite(expiry)&&expiry>0))||
    !(budget===null||(typeof budget==='number'&&Number.isFinite(budget)&&budget>0))||
    !(ms===null||(Array.isArray(ms)&&ms.every(x=>typeof x==='string')&&(ms.includes(MODEL)||ms.includes('text')))))
  throw Error('Key must be valid, permit the selected text model, have available budget and no extra account permissions. Reconnect with those settings.');
 if(info.questPollenOnly){
  if(!Number.isFinite(expiry)||expiry>604800||typeof budget!=='number'||budget>1||!Array.isArray(ms)||ms.length!==1||ms[0]!==MODEL)
   throw Error('Key must be Quest-only, limited to the exact model and a remaining $1-or-less budget, expiry within seven days, and no extra account permissions. Reconnect with those settings.');
  return 'quest';
 }
 return 'ordinary';
}
async function callback(){
 const p=new URLSearchParams(location.search);
 if(!p.has('code')&&!p.has('error'))return;
 const code=p.get('code'),state=p.get('state'),error=p.get('error');
 let pending;try{pending=JSON.parse(sessionStorage.getItem(PENDING)||'null')}catch{}sessionStorage.removeItem(PENDING);
 history.replaceState(null,'',callbackURL());
 if(!pending||state!==pending.state||pending.redirect!==callbackURL()||Date.now()-pending.at>600000){setStatus('Authorization expired or could not be verified. Connect again.');return;}
 if(error||!code){setStatus('Authorization canceled. Offline practice is available.');return;}
 const myEpoch=epoch;
 $('connect').disabled=true;setStatus('Checking the authorized key…');
 try{
  const t=await json(ENTER+'/api/oauth/token',{method:'POST',headers:{'Content-Type':'application/x-www-form-urlencoded'},body:new URLSearchParams({grant_type:'authorization_code',code,redirect_uri:callbackURL(),code_verifier:pending.verifier})});
  if(typeof t.access_token!=='string'||!t.access_token.startsWith('sk_'))throw Error('Invalid authorization response.');
  const info=await json(GEN+'/account/key',{headers:bearer(t.access_token)}),verifiedMode=requireKey(info);
  if(epoch!==myEpoch)return;key=t.access_token;keyMode=verifiedMode;modeView();
  setStatus(keyMode==='quest'?'Quest-only connection verified. Choose Curate diagnostic run when ready.':'Ordinary connection verified. Each AI run requires your approval to use your own Pollinations balance.');
 }catch(e){if(epoch===myEpoch){key=null;keyMode=null;modeView();setStatus('Could not connect: '+safeError(e));}}
 finally{$('connect').disabled=false;}
}
function safeError(e){const m=e instanceof Error?e.message:'';if(m.startsWith('Request failed (')||m.startsWith('Key must be')||m.startsWith('Invalid authorization')||m.startsWith('The model')||m.startsWith('Malformed')||m.startsWith('Balance policy changed'))return m;return 'Connection failed. No automatic retry.';}
function validateRun(input){
 if(!input||!Array.isArray(input.cases)||input.cases.length!==3)throw Error('Malformed case selection.');
 const ids=new Set(),types=new Set();
 const result=input.cases.map(row=>{const c=cases.find(x=>x.id===row?.caseId);if(!c||!Object.hasOwn(c.hints,row.hintId)||ids.has(c.id)||types.has(c.part))throw Error('Malformed case selection.');ids.add(c.id);types.add(c.part);return{caseId:c.id,hintId:row.hintId};});return result;
}
async function curate(approvedMode){
 if(!key||busy||approvedMode!==keyMode)return;
 const currentKey=key;const mine=++epoch;controller=new AbortController();const signal=controller.signal;busy=true;modeView();setStatus('Checking the live catalogue and your authorized key…');
 try{
  const catalog=await json(GEN+'/models',{signal});
  const m=Array.isArray(catalog)&&catalog.find(x=>x.name===MODEL);
  if(!m||m.paid_only!==false||!m.supported_endpoints?.includes('/v1/chat/completions'))throw Error('The model is not currently Quest-eligible for chat. No generation sent.');
  const info=await json(GEN+'/account/key',{headers:bearer(currentKey),signal}),verifiedMode=requireKey(info);
  if(mine!==epoch||currentKey!==key)return;
  if(verifiedMode!==approvedMode)throw Error('Balance policy changed. Disconnect and reconnect before another AI run. No generation sent.');
  setStatus('AI is selecting three verified case and hint IDs. One model request.');
  const allowed=cases.map(({id,title,part,hints})=>({id,title,part,hintIds:Object.keys(hints)}));
  const payload=await json(GEN+'/v1/chat/completions',{method:'POST',headers:{...bearer(currentKey),'Content-Type':'application/json'},signal,body:JSON.stringify({model:MODEL,max_tokens:220,reasoning_effort:'minimal',response_format:{type:'json_object'},messages:[{role:'system',content:'You curate a short learning sequence. Return JSON only, exactly {"cases":[{"caseId":"...","hintId":"a"},...]} with THREE distinct ids, distinct part categories, and allowed hintId values. Arrange from easiest concept to harder. Never generate a fact, explanation or unlisted id.'},{role:'user',content:JSON.stringify(allowed)}]})});
  const raw=payload?.choices?.[0]?.message?.content;if(typeof raw!=='string')throw Error('Malformed model response.');
  let parsed;try{parsed=JSON.parse(raw)}catch{throw Error('Malformed model response.');}
  const validated=validateRun(parsed);if(mine!==epoch||currentKey!==key)return;
  run=validated;mode='ai';resetRun();setStatus('AI run ready. Three vetted cases selected; no invented anatomy.');
 }catch(e){if(mine===epoch)setStatus('AI run unavailable: '+safeError(e)+' Previous lab kept; no automatic retry.');}
 finally{if(mine===epoch){busy=false;controller=null;modeView();}}
}
$('pull').addEventListener('input',draw);$('explode').addEventListener('click',()=>{separated=!separated;draw();});$('cutaway').addEventListener('click',()=>{lifted=!lifted;draw();});
document.querySelectorAll('[data-part]').forEach(b=>{b.setAttribute('aria-pressed','false');b.addEventListener('click',()=>inspect(b.dataset.part));});
$('hint').addEventListener('click',()=>{if(answered||finished)return;const step=run[round],c=cases.find(x=>x.id===step.caseId);$('hintText').textContent=c.hints[step.hintId];$('hintText').hidden=false;});
$('next').addEventListener('click',()=>{if(!answered)return;if(round===2)finished=true;else round++;renderCase();});
$('restart').addEventListener('click',reset);$('offline').addEventListener('click',offline);
$('connect').addEventListener('click',()=>{const d=$('consent');d.returnValue='cancel';d.showModal();});
$('consent').addEventListener('close',()=>{if($('consent').returnValue==='continue')connect().catch(()=>setStatus('Unable to start secure authorization. Use offline practice or try again.'));});
$('disconnect').addEventListener('click',()=>{stop();key=null;keyMode=null;sessionStorage.removeItem(PENDING);run=practice.slice();mode='practice';resetRun();modeView();setStatus('Disconnected locally. Revoke the key in your Pollinations dashboard if desired.');});
// The ordinary-key dialog is a fresh, single-run approval. Closing or escaping it never spends.
let balanceApproval=null;
$('generate').addEventListener('click',()=>{
 if(!key||busy)return;
 if(keyMode==='quest')curate('quest');
 else if(keyMode==='ordinary'){
  const d=$('balanceConsent');
  if(d.open)return;
  balanceApproval={key,epoch};d.returnValue='cancel';d.showModal();
 }
});
$('balanceConsent').addEventListener('close',()=>{
 const approved=balanceApproval;balanceApproval=null;
 if($('balanceConsent').returnValue==='curate'&&approved?.key===key&&approved?.epoch===epoch&&keyMode==='ordinary')curate('ordinary');
});
draw();renderCase();modeView();callback();
