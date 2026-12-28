/* Loads the pinned original browser distribution; applies the exact same native engine hooks. */
(async()=>{
 const status=document.getElementById('status');
 try{
  const base=new URL('./native/alpha2/',location.href);
  const [response,css,ui]=await Promise.all([fetch(new URL('index.html',base)),fetch('./web/parity.css'),fetch('./web/parity-ui.js')]);
  if(!response.ok||!css.ok||!ui.ok)throw Error('Ressources indisponibles');
  const [html,style,extension]=await Promise.all([response.text(),css.text(),ui.text()]);
  let i=0,patched=html.replace(/(<script(?:\s[^>]*)?>)([\s\S]*?)(<\/script\s*>)/gi,(all,open,source,close)=>i++===3?open+FoglineParity.patch(source)+'\n'+FoglineParity.install+'\n'+extension+'\n'+close:all);
  if(i!==4)throw Error('Structure du moteur inattendue');
  patched=patched.replace(/<!doctype html>/i,'<!doctype html><base href="'+base.href.replace(/"/g,'%22')+'"><style>'+style+'</style>');
  patched=patched.replace(/<title>[^<]*<\/title>/i,'<title>FOGLINE v0.26.1 candidate — Joint Operations</title>');
  document.open();document.write(patched);document.close();
 }catch(e){status.textContent='Impossible de charger la version 0.26.1 candidate : '+e.message;console.error(e);}
})();
