"use strict";
const POLICY_CONSENT="ad-policy-consent-v1", POLICY_BLOCKS="ad-blocked-v1";
let policyAccepted=false, policyBlocked=[];
try{policyAccepted=localStorage.getItem(POLICY_CONSENT)==="yes";const saved=JSON.parse(localStorage.getItem(POLICY_BLOCKS)||"[]");if(Array.isArray(saved))policyBlocked=saved.filter(x=>x&&typeof x.id==="string"&&typeof x.uid==="string"&&typeof x.name==="string").slice(0,500)}catch{}
const policyLinks='<div class="policy-links"><a href="./privacy-policy.html" target="_blank" rel="noopener">Gizlilik Politikası</a><a href="./terms.html" target="_blank" rel="noopener">Kullanım Koşulları</a><a href="./contact.html" target="_blank" rel="noopener">Destek</a><a href="./delete-data.html">Veri Silme</a></div>';
function policyDialog(title){
 let d=document.getElementById("policyDialog");
 if(!d){d=document.createElement("dialog");d.id="policyDialog";d.addEventListener("keydown",e=>e.stopPropagation());d.addEventListener("keyup",e=>e.stopPropagation());document.body.append(d)}
 d.replaceChildren();const h=document.createElement("h2");h.textContent=title;d.append(h);if(!d.open)d.showModal();return d
}
function policyParagraph(d,text){const p=document.createElement("p");p.textContent=text;d.append(p);return p}
function policyButtons(d){const a=document.createElement("div");a.className="p-actions";d.append(a);return a}
function policyButton(d,label,cb,cls=""){const b=document.createElement("button");b.type="button";b.textContent=label;b.className=cls;b.onclick=cb;d.append(b);return b}
function policyAddLinks(d){const div=document.createElement("div");div.innerHTML=policyLinks;d.append(div)}
function policySaveBlocks(){try{localStorage.setItem(POLICY_BLOCKS,JSON.stringify(policyBlocked))}catch{}}
function policyIsBlocked(id,uid,name){
 return policyBlocked.some(v=>(id&&v.id===String(id))||(uid&&v.uid===String(uid))||(!id&&!uid&&name&&v.name===String(name)));
}
function policyPeer(id){return (typeof mpPeers!=="undefined"&&mpPeers.get(id))||null}
function policyBlock(id,provided=null){
 const v=provided||policyPeer(id);if(!id||id===mpMyId)return;
 const entry={id:String(id).slice(0,96),uid:String(v?.uid||"").slice(0,42),name:String(v?.name||"Oyuncu").slice(0,18)};
 if(!policyIsBlocked(entry.id,entry.uid,entry.name)){policyBlocked.push(entry);policyBlocked=policyBlocked.slice(-500);policySaveBlocks()}
 for(const el of document.querySelectorAll("[data-peer-id]"))if(el.dataset.peerId===entry.id||el.dataset.peerUid===entry.uid&&entry.uid)el.remove();
 for(const [ref,q] of requests)if(q.from===id)requests.delete(ref);
 if(sent?.id===id)cancelDeal();
 if(mpClientConn?.peer===id)mpDisconnect();
 else{
  if(mpMode==="host"){try{mpHostConns.get(id)?.close()}catch{}}
  mpPeers.delete(id);const mesh=mpMeshes.get(id);if(mesh){try{entityGroup.remove(mesh);release3(mesh)}catch{}mpMeshes.delete(id)}
  updateMpHud();
 }
 note("Oyuncu engellendi. Engeli Güvenlik menüsünden kaldırabilirsin.");if(pm)renderPanel()
}
function policyConfirmBlock(id,v){
 const d=policyDialog("Oyuncuyu engelle");policyParagraph(d,(v?.name||"Oyuncu")+" gizlenecek; sohbet ve doğrudan etkileşimleri engellenecek. Oda sahibini engellersen odadan ayrılırsın.");
 const a=policyButtons(d);policyButton(a,"Engelle",()=>{d.close();policyBlock(id,v)},"accept");policyButton(a,"Vazgeç",()=>d.close())
}
function policyReport(id,v=null,content=false){
 const d=policyDialog(content?"Sohbet mesajını bildir":"Oyuncuyu bildir");
 policyParagraph(d,"Bildirmek istediğin oyuncu: "+(v?.name||policyPeer(id)?.name||"Bilinmiyor"));
 policyParagraph(d,"Bildirimin GitHub'ın herkese açık destek sayfasında açılacak. Gerçek ad, oda şifresi, özel mesaj veya başka hassas bilgi ekleme.");
 const label=document.createElement("label");label.textContent="İhlal nedeni";const sel=document.createElement("select");
 for(const name of ["Taciz veya zorbalık","Nefret söylemi","Tehdit veya şiddet teşviki","Cinsel / çocuk güvenliğini tehlikeye atan içerik","Dolandırıcılık, spam veya özel bilgi paylaşımı","Diğer topluluk kuralı ihlali"]){const opt=document.createElement("option");opt.textContent=name;sel.append(opt)}
 label.append(sel);d.append(label);
 const a=policyButtons(d);policyButton(a,"GitHub’da bildirimi aç",()=>{
  const player=String(v?.name||policyPeer(id)?.name||"Bilinmiyor").replace(/[\r\n]/g," ").slice(0,18);
  const body="Bildirilen oyun içi takma ad: "+player+"\nİhlal türü: "+sel.value+"\nİçerik türü: "+(content?"Sohbet mesajı":"Oyuncu")+"\nOlayın kişisel bilgi içermeyen kısa özeti:\n\nLütfen hassas veri veya özel sohbet kopyası eklemeyin.";
  const url="https://github.com/maxxusta-svg/ayd-nl-k-diyar/issues/new?title="+encodeURIComponent("Topluluk kuralı ihlali")+"&body="+encodeURIComponent(body);
  window.open(url,"_blank","noopener");d.close()
 },"accept");policyButton(a,"Vazgeç",()=>d.close());policyParagraph(d,"GitHub sayfasında oturum açıp bildirimi göndermen gerekir.")
}
function openPolicyPanel(){
 const d=policyDialog("Gizlilik, kurallar ve güvenlik");policyAddLinks(d);
 policyParagraph(d,"Çok oyunculu odalarda gerçek adını veya kişisel bilgilerini paylaşma. İhlali bildir, gerekirse oyuncuyu engelle.");
 const h=document.createElement("h3");h.textContent="Engellenen oyuncular";d.append(h);
 const list=document.createElement("div");list.className="blocked-list";d.append(list);
 if(!policyBlocked.length)policyParagraph(list,"Engellenen oyuncu yok.");
 for(const v of policyBlocked){const row=document.createElement("div"),label=document.createElement("span");label.textContent=v.name;row.append(label);policyButton(row,"Engeli kaldır",()=>{policyBlocked=policyBlocked.filter(x=>x!==v);policySaveBlocks();openPolicyPanel()});list.append(row)}
 const a=policyButtons(d);policyButton(a,"Kapat",()=>d.close())
}
function requireOnlineConsent(action){
 if(policyAccepted)return true;
 const d=policyDialog("Çok oyunculu kuralları");
 policyParagraph(d,"Çok oyunculu modda takma adın, oyun durumun ve sohbetin diğer oyuncularla paylaşılır. PeerJS/WebRTC ağ bağlantısı kurar. Taciz, tehdit, nefret, cinsel ve zararlı içerik yasaktır. Oyun içinden bildirebilir ve engelleyebilirsin.");
 policyAddLinks(d);policyParagraph(d,"Devam etmek için kullanım koşullarını ve topluluk kurallarını kabul et.");
 const a=policyButtons(d);policyButton(a,"Kuralları kabul et ve devam et",()=>{policyAccepted=true;try{localStorage.setItem(POLICY_CONSENT,"yes")}catch{}d.close();action()},"accept");policyButton(a,"Vazgeç",()=>d.close());return false
}
function policyPeerSafetyMsg(msg,id,group=""){
 const sender=id||msg.fromId||[...mpPeers.values()].find(v=>v.name===msg.name)?.id;
 const v=policyPeer(sender);const name=v?.name||String(msg.name||"Oyuncu").slice(0,18);
 if(!sender||policyIsBlocked(sender,v?.uid,name))return;
 say(group+name,String(msg.text||"").slice(0,210),false,v?.lv||1);
 const el=chatEl.lastElementChild;if(!el)return;
 el.dataset.peerId=sender;el.dataset.peerUid=v?.uid||"";
 policyButton(el,"Mesajı bildir",()=>policyReport(sender,v||{name},true),"peer-safety");
 policyButton(el,"Engelle",()=>policyConfirmBlock(sender,v||{name}),"peer-safety");
}
function policyMemberButtons(id,v){
 return act("policyReport",id,"Bildir")+act("policyBlock",id,"Engelle");
}
