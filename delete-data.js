"use strict";
document.getElementById("delete").onclick=async()=>{
 if(!confirm("Bu cihazdaki tüm Aydınlık Diyar kayıtları silinsin mi? Bu işlem geri alınamaz."))return;
 const status=document.getElementById("result");
 try{
  for(const key of ["aydinlik_diyar_save_v1","ad-story-v1","ad-hero-name","ad-hero-race","ad-hero-job","ad-ql","ad-atmo-v2","ad-story-voice","ad-effects","ad-policy-consent-v1","ad-blocked-v1"])localStorage.removeItem(key);
  if("caches" in window){
   const prefix="ayd-"+new URL("./",location.href).href+"-";
   for(const key of await caches.keys())if(key.startsWith(prefix))await caches.delete(key);
  }
  status.textContent="Bu tarayıcıdaki oyun verileri temizlendi. Oyuna döndüğünde yeniden başlayabilirsin.";
 }catch(e){status.textContent="Bazı veriler kaldırılamadı. Tarayıcı ayarlarında bu sitenin kayıtlı verilerini temizle."}
};
