(() => {
  const Q = window.Qimera;
  const configuredBase=document.documentElement.getAttribute?.('data-qimera-base')||'/';
  Q.basePath='/'+configuredBase.split('/').filter(Boolean).join('/')+(configuredBase.split('/').filter(Boolean).length?'/':'');
  Q.useHashRouter = location.protocol === 'file:' || document.documentElement.hasAttribute('data-qimera-standalone');
  Q.isDevelopment = (location.hostname === 'lannycio.github.io' && Q.basePath === '/Qimera_/') || Q.useHashRouter || ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
  let stored;
  try { stored = JSON.parse(localStorage.getItem('qimera-prototype-v1') || '{}'); } catch { stored = {}; }
  if (!stored || typeof stored !== 'object' || Array.isArray(stored)) stored = {};
  const avatarOK=value=>typeof value==='string'&&value.length<=1400000&&/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(value);
  const profile=stored.profile&&typeof stored.profile==='object'?stored.profile:{};
  const cartEntries=new Map();
  if(Array.isArray(stored.cart))for(const item of stored.cart){
    if(!item||!Q.content.products.some(p=>p.id===item.id)||!Number.isInteger(item.quantity)||item.quantity<1||item.quantity>99)continue;
    cartEntries.set(item.id,Math.min(99,(cartEntries.get(item.id)||0)+item.quantity));
  }
  Q.state = {
    mode: Q.isDevelopment && Q.content.plans[stored.mode] ? stored.mode : 'visitor',
    saved: Array.isArray(stored.saved) ? stored.saved.filter(id => Q.content.products.some(p => p.id === id)) : [],
    cart: [...cartEntries].map(([id,quantity])=>({id,quantity})),
    profile: {
      name: typeof profile.name==='string'?profile.name.trim().slice(0,60):'',
      username: typeof profile.username==='string'&&/^[a-z0-9._-]{3,30}$/.test(profile.username)?profile.username:'tu-perfil',
      bio: typeof profile.bio==='string'?profile.bio.trim().slice(0,240):'',
      avatar: avatarOK(profile.avatar)?profile.avatar:''
    },
    renewalNotice: '',
    testPanelOpen: false,
    playlist: 'closed',
    playlistLoaded: false
  };
  Q.plan = () => Q.content.plans[Q.state.mode];
  Q.money = amount => new Intl.NumberFormat('es-CL', { style: 'currency', currency: 'CLP', maximumFractionDigits: 0 }).format(amount);
  Q.persist = () => {
    try { localStorage.setItem('qimera-prototype-v1', JSON.stringify({ mode: Q.state.mode, saved: Q.state.saved, cart: Q.state.cart, profile:Q.state.profile }));return true; } catch {return false;}
  };
  Q.updateProfile = values => {
    if(!Q.isDevelopment||!Q.plan().member)return {ok:false,error:'Entra en tu cuenta de prueba para editar el perfil.'};
    const name=String(values?.name||'').trim(),username=String(values?.username||'').trim().toLowerCase(),bio=String(values?.bio||'').trim(),avatar=values?.avatar??Q.state.profile.avatar;
    if(!name||name.length>60)return {ok:false,error:'Escribe un nombre de hasta 60 caracteres.'};
    if(!/^[a-z0-9._-]{3,30}$/.test(username))return {ok:false,error:'El usuario debe tener entre 3 y 30 letras, números, puntos, guiones o guiones bajos.'};
    if(bio.length>240)return {ok:false,error:'La presentación puede tener hasta 240 caracteres.'};
    if(avatar!==''&&!avatarOK(avatar))return {ok:false,error:'Selecciona una foto JPG, PNG o WebP de hasta 1 MB.'};
    const previous=Q.state.profile;Q.state.profile={name,username,bio,avatar};
    if(!Q.persist()){Q.state.profile=previous;return {ok:false,error:'No se pudo guardar el perfil en este navegador. Prueba con una foto más liviana.'};}
    document.dispatchEvent(new CustomEvent('qimera:state'));return {ok:true};
  };
  Q.productPrice=p=>p?.price??p?.previewPrice??null;
  Q.referencePrice=p=>p?.price==null&&Number.isInteger(p?.previewPrice);
  Q.cartItems=()=>Q.state.cart.map(item=>({...item,product:Q.content.products.find(p=>p.id===item.id)})).filter(item=>item.product&&Number.isInteger(Q.productPrice(item.product))&&Q.productPrice(item.product)>0);
  Q.cartCount=()=>Q.cartItems().reduce((total,item)=>total+item.quantity,0);
  Q.cartTotal=()=>Q.cartItems().reduce((total,item)=>total+item.quantity*Q.productPrice(item.product),0);
  const cartChanged=()=>{Q.persist();document.dispatchEvent(new CustomEvent('qimera:cart'));};
  Q.addToCart=(id,quantity=1)=>{
    const product=Q.content.products.find(p=>p.id===id),price=Q.productPrice(product);
    if(!product||!Number.isInteger(price)||price<=0||!Number.isInteger(quantity)||quantity<1||quantity>99)return false;
    const item=Q.state.cart.find(item=>item.id===id);
    if(item&&item.quantity+quantity>99)return false;
    if(item)item.quantity+=quantity;else Q.state.cart.push({id,quantity});
    cartChanged();Q.toast('Agregado al carrito de prueba.');return true;
  };
  Q.setCartQuantity=(id,quantity)=>{
    const item=Q.state.cart.find(item=>item.id===id);
    if(!item||!Number.isInteger(quantity)||quantity<1||quantity>99)return false;
    item.quantity=quantity;cartChanged();return true;
  };
  Q.removeFromCart=id=>{
    if(!Q.state.cart.some(item=>item.id===id))return false;
    Q.state.cart=Q.state.cart.filter(item=>item.id!==id);cartChanged();Q.toast('Prenda quitada del carrito.');return true;
  };
  Q.setMode = mode => {
    if (!Q.isDevelopment || !Q.content.plans[mode]) return;
    Q.state.mode = mode;
    Q.state.renewalNotice = '';
    Q.persist();
    document.dispatchEvent(new CustomEvent('qimera:state'));
  };
  Q.simulateRenewal = () => {
    if (!Q.isDevelopment || !['premium', 'collector'].includes(Q.state.mode)) return;
    const from = Q.plan().label.split(' ·')[0];
    Q.state.mode = 'monthly';
    Q.state.renewalNotice = `${from} finalizó. Ahora: Estándar Mensual, ${Q.money(15000)} CLP/mes. Se mantienen los accesos digitales y el distintivo de suscriptor; el extra físico no se repite. No se ha realizado ningún cobro.`;
    Q.persist();
    document.dispatchEvent(new CustomEvent('qimera:state'));
    Q.toast('Renovación simulada a Estándar Mensual.');
  };
  Q.toggleSaved = id => {
    if (!Q.content.products.some(p => p.id === id)) return;
    if (!Q.plan().member) return Q.openLoginDemo();
    const saved = Q.state.saved.includes(id);
    Q.state.saved = saved ? Q.state.saved.filter(x => x !== id) : [...Q.state.saved, id];
    Q.persist();
    document.dispatchEvent(new CustomEvent('qimera:state'));
    Q.toast(saved ? 'Prenda quitada de tus guardados de prueba.' : 'Prenda guardada en este navegador.');
  };
})();
