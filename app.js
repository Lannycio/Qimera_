(() => {
  'use strict';
  const Q=window.Qimera;
  const main=document.getElementById('main-content');
  const windowDialog=document.getElementById('window-dialog');
  windowDialog.setAttribute('aria-label','Ventana ampliada');
  let toastTimer,expandedWindow=null,expandedAnchor=null,expandedOriginalBody=null;
  const reduceMotion=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const getPath=()=>{
    let path=Q.useHashRouter?(location.hash.startsWith('#/')?location.hash.slice(1):'/'):location.pathname;
    if(!Q.useHashRouter)path=Q.routePath(path);
    try{path=decodeURIComponent(path);}catch{return '/404';}
    return path.replace(/\/+$/,'')||'/';
  };
  Q.toast=message=>{
    const el=document.getElementById('toast');clearTimeout(toastTimer);el.textContent=message;el.hidden=false;
    toastTimer=setTimeout(()=>{el.hidden=true;},4500);
  };
  const backLink=parent=>`<button type="button" class="back-link" data-back="${Q.escape(parent||'/')}">Volver</button>`;
  const gatePreview=page=>{
    if(!page.exclusive||!Q.isDevelopment)return '';
    const allowed=Q.plan().subscribed;
    return `<section class="gate-preview ${allowed?'access-allowed':''}"><h2>${Q.icon(allowed?'check':'lock',20)} ${allowed?'Acceso de suscriptor activo':'Contenido exclusivo: acceso restringido'}</h2><p>${allowed?'Tu estado de prueba habilita este contenido. La sección se implementará en su etapa correspondiente.':'Con una suscripción activa podrás acceder al contenido completo. Cambia el estado desde el Modo de prueba para comprobar el acceso.'}</p>${!allowed?Q.linkButton('Ver suscripción','/suscripcion'):''}</section>`;
  };
  const accountPreview=()=>{
    if(!Q.isDevelopment)return '';
    const p=Q.plan();
    return `<div class="account-test-summary"><strong>Estado de prueba: ${Q.escape(p.label)}</strong>${p.subscribed?'<span class="subscriber-frame">Aprobado por Qimera</span>':'<p>Perfil base, sin sello ni marco de suscriptor.</p>'}<p>La cuenta completa se construirá en la etapa 6. El cambio de estado de esta vista no crea una cuenta real.</p>${Q.state.renewalNotice?`<p>${Q.escape(Q.state.renewalNotice)}</p>`:''}</div>`;
  };
  const construction=page=>`<div class="construction-page">${backLink(page.parent)}<section class="construction-card"><span class="stage-tag">${page.stage?`Etapa ${page.stage} · En construcción`:'Contenido por confirmar'}</span><h1>${Q.escape(page.title)}</h1><p>${Q.escape(page.description)}</p>${page.product?`<div class="construction-products"><img src="${page.product.image}" alt="Diseño original de ${page.product.name}" width="150" height="170"><p>Diseño original proporcionado para Qimera. El nombre visible es descriptivo y provisional. Precio, tallas y variantes por confirmar.</p></div>`:''}<p class="construction-message">Esta primera entrega permite revisar Inicio, la navegación y el sistema visual. ${page.stage?`Esta sección se desarrollará en la etapa ${page.stage}, después de revisar la portada.`:'La información oficial se incorporará antes de activar servicios reales.'}</p>${gatePreview(page)}${page.path.startsWith('/mi-cuenta')?accountPreview():''}${page.path==='/suscripcion'?'<p>Estándar Mensual: $15.000 CLP/mes. Estándar Anual: precio por definir. Premium: $25.000 CLP por edición. Coleccionista: $55.000 CLP por edición.</p><p>Premium y Coleccionista incluyen un mes de beneficios y luego se renuevan a Estándar Mensual por $15.000 CLP/mes, salvo cancelación. No hay contratación ni cobros habilitados.</p>':''}<div class="construction-actions">${Q.linkButton('Volver a Inicio','/')}${page.path==='/revista'?Q.linkButton('Entrevistas','/revista/entrevistas'):''}${page.path==='/revista'?Q.linkButton('Backstage','/revista/backstage'):''}${page.path==='/coleccion'?Q.linkButton('Exclusivo Qimera','/coleccion/exclusivo'):''}</div></section></div>`;
  const savedPage=()=>`<div class="saved-page"><div class="saved-page-inner">${backLink('/coleccion')}<span class="stage-tag">Guardados de demostración</span><h1>Tus hallazgos</h1><p class="saved-intro">${Q.plan().member?'Estas prendas se guardan solo en este navegador.':'Inicia una sesión de prueba para guardar las prendas que te inspiran.'}</p>${Q.plan().member&&Q.state.saved.length?`<div class="saved-grid">${Q.content.products.filter(p=>Q.state.saved.includes(p.id)).map(Q.productCard).join('')}</div>`:`<div class="empty-saved">${Q.icon('heart',40)}<p>${Q.plan().member?'Todavía no has guardado ninguna prenda. Explora las novedades de Inicio y pulsa el corazón.':'Participar y guardar no requiere una suscripción.'}</p>${Q.isDevelopment&&!Q.plan().member?'<button type="button" class="pill-button" data-action="login-demo">Entrar como usuario de prueba</button>':Q.linkButton('Explorar novedades','/')}</div>`}</div></div>`;
  const render=(path,{initial=false,scroll=0}={})=>{
    Q.unmountMagazine?.();
    Q.communityUnmount?.();
    if(windowDialog.open)windowDialog.close();
    Q.currentPath=path;
    const page=Q.content.pages.find(p=>p.path===path);
    if(path==='/') main.innerHTML=Q.home();
    else if(path==='/revista')main.innerHTML=Q.magazinePage();
    else if(path==='/revista/entrevistas')main.innerHTML=Q.interviewsPage();
    else if(path.startsWith('/revista/entrevistas/'))main.innerHTML=Q.interviewPage(path)||notFound();
    else if(path==='/revista/backstage')main.innerHTML=Q.backstagePage();
    else if(path==='/coleccion')main.innerHTML=Q.collectionPage();
    else if(path==='/coleccion/exclusivo')main.innerHTML=Q.collectionExclusivePage();
    else if(path.startsWith('/coleccion/producto/'))main.innerHTML=Q.collectionProductPage(path)||notFound();
    else if(path==='/carrito')main.innerHTML=Q.cartPage();
    else if(path==='/comunidad'||path.startsWith('/comunidad/'))main.innerHTML=Q.communityPage(path)||notFound();
    else if(path==='/colaboradores')main.innerHTML=Q.collaboratorsPage();
    else if(path==='/colaboradores/convocatorias')main.innerHTML=Q.collaboratorApplicationPage();
    else if(path.startsWith('/colaboradores/'))main.innerHTML=Q.collaboratorProfilePage(path)||notFound();
    else if(Q.accountRoutes.includes(path))main.innerHTML=Q.accountPage(path);
    else if(path==='/suscripcion')main.innerHTML=Q.subscriptionPage();
    else if(path==='/guardados')main.innerHTML=savedPage();
    else if(page)main.innerHTML=construction(page);
    else main.innerHTML=notFound();
    const sectionTitle=path==='/'?'Moda, arte y comunidad':Q.interviewTitle(path)||Q.communityTitle(path)||Q.collaboratorTitle(path)||Q.accountTitle(path)||page?.title||(path==='/guardados'?'Tus guardados':Q.content.products.find(product=>path==='/coleccion/producto/'+product.id)?.name||'Página no encontrada');
    document.title=`Qimera — ${sectionTitle}`;
    Q.updateCommunityArticleMetadata?.(path);
    Q.renderHeader();
    Q.initMagazine?.();
    requestAnimationFrame(()=>{
      if(!initial)main.focus({preventScroll:true});
      window.scrollTo({top:scroll,behavior:'instant'});
    });
  };
  const notFound=()=>`<div class="construction-page">${backLink('/')}<section class="construction-card"><span class="stage-tag">Página no encontrada</span><h1>Nos salimos del margen.</h1><p>Esta dirección todavía no forma parte de Qimera.</p>${Q.linkButton('Volver a Inicio','/')}</section></div>`;
  Q.navigate=(path,{replace=false}={})=>{
    if(!path.startsWith('/')||path.startsWith('//'))return;
    if(path===Q.currentPath){if(windowDialog.open)windowDialog.close();window.scrollTo({top:0,behavior:reduceMotion()?'instant':'smooth'});return;}
    const current=history.state||{qimera:true,depth:0};
    history.replaceState({...current,y:scrollY},'',location.href);
    const next={qimera:true,depth:replace?(current.depth||0):(current.depth||0)+1,y:0};
    // A fragment must resolve against the open file, even when an exported page has a base tag.
    const destination=Q.useHashRouter?new URL('#'+path,location.href).href:Q.url(path);
    history[replace?'replaceState':'pushState'](next,'',destination);
    render(path);
  };
  Q.back=parent=>{
    if(history.state?.qimera&&history.state.depth>0)history.back();
    else Q.navigate(parent||'/',{replace:true});
  };
  const info=(title,body,cls='')=>{
    const dialog=document.getElementById('info-dialog');
    if(dialog.open)dialog.close();
    document.getElementById('info-content').innerHTML=`<div class="dialog-head"><h2 id="info-title">${title}</h2><button type="button" class="icon-button" data-dialog-close aria-label="Cerrar ventana" autofocus>${Q.icon('close')}</button></div><div class="dialog-body ${cls}">${body}</div>`;
    dialog.setAttribute('aria-labelledby','info-title');dialog.showModal();
  };
  Q.openManifesto=()=>info('Nuestro manifiesto',`<img class="manifesto-logo" src="assets/qimera-rosa.png" alt="Qimera" width="679" height="149"><p>${Q.escape(Q.content.manifesto)}</p><p><strong>Moda + Arte + Identidad + Comunidad</strong></p>${Q.linkButton('Explora la revista','/revista')}`,'manifesto-body');
  Q.openLoginDemo=()=>info('Tu espacio en Qimera',`<p>Para guardar prendas necesitas una cuenta. La suscripción es opcional.</p>${Q.isDevelopment?'<p>En esta entrega puedes probarlo como usuario registrado. No se crea ninguna cuenta real.</p><button class="pill-button" data-action="login-demo" type="button">Entrar como usuario de prueba</button>':`<p>El inicio de sesión estará disponible en una próxima etapa.</p>${Q.linkButton('Ver Mi cuenta','/mi-cuenta')}`}`);
  const searchItems=[...Q.content.pages.filter(p=>p.stage).map(p=>({title:p.title,path:p.path,description:p.description})),...Q.content.products.map(p=>({title:p.name,path:'/coleccion/producto/'+p.id,description:'Diseño original de Colección · Qimera#00'})),...Q.collaboratorsData.people.map(p=>({title:p.name,path:Q.collaboratorPath(p.id),description:'Colaboradores · '+p.roles.join(' · ')+' · @'+p.handle}))];
  const normalize=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const updateSearch=query=>{
    const needle=normalize(query.trim());
    const matches=searchItems.filter(p=>!needle||normalize(p.title+' '+p.description).includes(needle)).slice(0,8);
    document.getElementById('search-results').innerHTML=matches.length?matches.map(p=>`<li><a data-route href="${Q.url(p.path)}"><strong>${Q.escape(p.title)}</strong><small>${Q.escape(p.description)}</small></a></li>`).join(''):'<li class="search-no-results">No encontramos coincidencias. Prueba con Revista, Colección o Comunidad.</li>';
  };
  const openSearch=()=>{
    const dialog=document.getElementById('search-dialog');
    document.getElementById('search-content').innerHTML=`<div class="dialog-head"><h2 id="search-title">Buscar en Qimera</h2><button class="icon-button" type="button" data-dialog-close aria-label="Cerrar búsqueda">${Q.icon('close')}</button></div><div class="dialog-body"><form id="search-form"><label for="search-input" class="search-field-label">Secciones, prendas y colaboradores</label><input id="search-input" class="search-input" type="search" placeholder="¿Qué te inspira hoy?" autocomplete="off" maxlength="100" autofocus></form><ul class="search-results" id="search-results" aria-live="polite"></ul></div>`;
    dialog.setAttribute('aria-labelledby','search-title');dialog.showModal();updateSearch('');
  };
  const closeDialogs=()=>document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  const windowAction=(button,action)=>{
    const card=button.closest('.retro-window');if(!card)return;
    if(action==='maximize'){
      if(windowDialog.open){windowDialog.close();return;}
      card.classList.remove('is-minimized');card.querySelector('[data-window-action="minimize"]').setAttribute('aria-expanded','true');
      expandedAnchor=document.createComment('qimera-window-position');card.before(expandedAnchor);expandedWindow=card;
      if(card.dataset.window==='comunidad'){
        expandedOriginalBody=card.querySelector('.window-body');
        const preview=document.createElement('div');preview.className='window-body community-preview-body';preview.innerHTML=Q.communityPreview();
        expandedOriginalBody.replaceWith(preview);
      }
      windowDialog.dataset.window=card.dataset.window;
      windowDialog.append(card);windowDialog.setAttribute('aria-label',card.querySelector('h2').textContent+' ampliada');windowDialog.showModal();
      card.querySelector('[data-window-action="maximize"]').setAttribute('aria-label','Restaurar tamaño de ventana');
    } else if(action==='close'){
      if(windowDialog.open){windowDialog.close();return;}
      card.classList.add('is-closed');Q.toast('Ventana cerrada. Puedes volver a abrirla desde su pestaña.');card.querySelector('.restore-window').focus({preventScroll:true});
    } else if(action==='minimize'){
      if(windowDialog.open)windowDialog.close();
      const minimized=card.classList.toggle('is-minimized');button.setAttribute('aria-expanded',String(!minimized));button.title=minimized?'Restaurar ventana':'Minimizar ventana';
    } else if(action==='restore'){card.classList.remove('is-closed','is-minimized');card.querySelector('[data-window-action="minimize"]').setAttribute('aria-expanded','true');card.querySelector('[data-window-action="minimize"]').focus({preventScroll:true});}
  };
  windowDialog.addEventListener('close',()=>{
    if(expandedWindow){
      if(expandedOriginalBody)expandedWindow.querySelector('.window-body').replaceWith(expandedOriginalBody);
      const maximize=expandedWindow.querySelector('[data-window-action="maximize"]');maximize.setAttribute('aria-label','Ampliar '+expandedWindow.querySelector('h2').textContent);
      if(expandedAnchor?.parentNode){expandedAnchor.replaceWith(expandedWindow);if(expandedWindow.isConnected)maximize.focus({preventScroll:true});}
    }
    expandedWindow=null;expandedAnchor=null;expandedOriginalBody=null;delete windowDialog.dataset.window;
  });
  document.addEventListener('click',event=>{
    const route=event.target.closest('a[data-route]');
    if(route&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey&&event.button===0){event.preventDefault();const raw=route.getAttribute('href');closeDialogs();Q.navigate(raw.startsWith('#')?raw.slice(1):Q.routePath(raw));return;}
    const anchor=event.target.closest('a[href^="#"]');
    if(anchor&&!anchor.hasAttribute('data-route')){const target=document.getElementById(anchor.getAttribute('href').slice(1));if(target){event.preventDefault();target.scrollIntoView({behavior:reduceMotion()?'instant':'smooth',block:'start'});if(target.id==='main-content'||target.id==='sumate-qimera')target.focus({preventScroll:true});return;}}
    const back=event.target.closest('[data-back]');if(back){Q.back(back.dataset.back);return;}
    const save=event.target.closest('[data-save]');if(save){Q.toggleSaved(save.dataset.save);return;}
    if(Q.collectionClick?.(event))return;
    if(Q.cartClick?.(event))return;
    if(Q.collaboratorClick?.(event))return;
    if(Q.communityClick?.(event))return;
    if(Q.accountClick?.(event))return;
    const close=event.target.closest('[data-dialog-close]');if(close){close.closest('dialog').close();return;}
    const windowButton=event.target.closest('[data-window-action]');if(windowButton){windowAction(windowButton,windowButton.dataset.windowAction);return;}
    const wallFilter=event.target.closest('[data-wall-filter]');
    if(wallFilter){
      const wall=wallFilter.closest('.wall-preview');const category=wallFilter.dataset.wallFilter;let visible=0;
      wall.querySelectorAll('[data-wall-filter]').forEach(button=>button.setAttribute('aria-pressed',String(button===wallFilter)));
      wall.querySelectorAll('[data-wall-category]').forEach(post=>{post.hidden=category!=='todos'&&post.dataset.wallCategory!==category;if(!post.hidden)visible++;});
      wall.querySelector('.wall-result-count').textContent=`${visible} ${visible===1?'publicación de ejemplo':'publicaciones de ejemplo'}`;return;
    }
    const wallLike=event.target.closest('[data-wall-like]');if(wallLike){wallLike.setAttribute('aria-pressed',String(wallLike.getAttribute('aria-pressed')!=='true'));return;}
    const carousel=event.target.closest('[data-carousel]');
    if(carousel){const track=document.getElementById('product-track');if(!track)return;const step=track.clientWidth*.8;const end=track.scrollWidth-track.clientWidth;let next=track.scrollLeft+(carousel.dataset.carousel==='next'?-step:step);if(next>end+5)next=0;else if(next< -5)next=end;track.scrollTo({left:Math.min(end,Math.max(0,next)),behavior:reduceMotion()?'instant':'smooth'});return;}
    const action=event.target.closest('[data-action]')?.dataset.action;
    if(action==='manifesto')Q.openManifesto();
    if(action==='search')openSearch();
    if(action==='mobile-menu'){
      const btn=document.querySelector('[data-action="mobile-menu"]');const nav=document.getElementById('mobile-menu');nav.hidden=!nav.hidden;btn.setAttribute('aria-expanded',String(!nav.hidden));btn.setAttribute('aria-label',nav.hidden?'Abrir menú':'Cerrar menú');
    }
    if(action==='test-toggle'){Q.state.testPanelOpen=!Q.state.testPanelOpen;if(Q.state.testPanelOpen&&Q.state.playlist==='open'&&innerWidth<700)Q.playlistAction('minimize');Q.renderTestMode();if(Q.state.testPanelOpen)document.getElementById('test-user').focus({preventScroll:true});}
    if(action==='simulate-renewal')Q.simulateRenewal();
    if(action==='login-demo'&&Q.isDevelopment){Q.setMode('registered');closeDialogs();Q.toast('Usuario registrado de prueba. No se creó una cuenta real.');}
    if(action==='playlist-toggle'){if(Q.state.testPanelOpen&&innerWidth<700){Q.state.testPanelOpen=false;Q.renderTestMode();}Q.playlistAction('open');}
    if(action==='playlist-minimize')Q.playlistAction('minimize');
    if(action==='playlist-close')Q.playlistAction('close');
    if(action==='restore-windows'){document.querySelectorAll('.retro-window').forEach(card=>{card.classList.remove('is-minimized','is-closed');card.querySelector('[data-window-action="minimize"]').setAttribute('aria-expanded','true');});Q.toast('Todas las ventanas restauradas.');}
    if(action==='reset-demo'){Q.communityStore?.reset();Q.state.saved=[];Q.state.cart=[];Q.state.profile={name:'',username:'tu-perfil',bio:'',avatar:''};Q.setMode('visitor');document.dispatchEvent(new CustomEvent('qimera:cart'));Q.toast('Prueba restablecida.');}
  });
  document.addEventListener('input',e=>{if(e.target.id==='search-input')updateSearch(e.target.value);Q.collectionInput?.(e);Q.communityInput?.(e);});
  document.addEventListener('change',e=>{if(e.target.id==='test-user'){Q.setMode(e.target.value);document.getElementById('test-user')?.focus({preventScroll:true});}Q.collectionChange?.(e);Q.cartChange?.(e);Q.collaboratorChange?.(e);Q.accountChange?.(e);Q.communityChange?.(e);});
  document.addEventListener('submit',e=>{
    if(Q.communitySubmit?.(e))return;
    if(Q.collaboratorSubmit?.(e))return;
    if(Q.accountSubmit?.(e))return;
    if(e.target.matches('.wall-comment-form')){
      e.preventDefault();const field=e.target.elements.namedItem('comment');const value=field.value.trim();if(!value)return;
      const item=document.createElement('li');item.textContent=value;e.target.closest('.wall-comments').querySelector('.wall-comment-list').append(item);e.target.reset();return;
    }
    if(e.target.id==='newsletter-form'){
      e.preventDefault();const message=document.getElementById('newsletter-result');message.textContent='Formulario probado. No se ha enviado ni registrado tu correo.';message.hidden=false;e.target.reset();
    }
    if(e.target.id==='search-form'){e.preventDefault();const first=document.querySelector('#search-results a');if(first)first.click();}
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape'){const nav=document.getElementById('mobile-menu');if(nav&&!nav.hidden){nav.hidden=true;document.querySelector('[data-action="mobile-menu"]').setAttribute('aria-expanded','false');}if(Q.state.testPanelOpen){Q.state.testPanelOpen=false;Q.renderTestMode();}}
    if(e.key==='/'&&!['INPUT','TEXTAREA','SELECT'].includes(document.activeElement?.tagName)&&!document.querySelector('dialog[open]')){e.preventDefault();openSearch();}
  });
  document.addEventListener('qimera:state',()=>{
    Q.magazineStateChanged?.();
    Q.renderHeader();Q.renderTestMode();
    if(Q.currentPath!=='/' && (Q.currentPath.startsWith('/revista')||Q.currentPath.startsWith('/colaboradores')||Q.currentPath.startsWith('/comunidad')||Q.currentPath.startsWith('/mi-cuenta')||Q.currentPath==='/guardados'||Q.currentPath==='/suscripcion'||Q.content.pages.find(p=>p.path===Q.currentPath)?.exclusive)){
      const y=scrollY;render(Q.currentPath,{initial:true,scroll:y});
    }
    document.querySelectorAll('[data-save]').forEach(btn=>{const active=Q.state.saved.includes(btn.dataset.save);const p=Q.content.products.find(p=>p.id===btn.dataset.save);btn.classList.toggle('is-saved',active);btn.setAttribute('aria-pressed',String(active));btn.setAttribute('aria-label',(active?'Quitar de guardados ':'Guardar ')+p.name);});
    Q.collectionStateChanged?.();
  });
  document.addEventListener('qimera:community',()=>Q.communityStateChanged?.());
  document.addEventListener('toggle',e=>Q.communityToggle?.(e),true);
  document.addEventListener('qimera:cart',()=>{Q.renderHeader();Q.cartStateChanged?.();});
  document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('click',e=>{if(e.target===dialog){const r=dialog.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dialog.close();}}));
  window.addEventListener('popstate',()=>{const p=getPath();if(p!==Q.currentPath)render(p,{scroll:history.state?.y||0});});
  window.addEventListener('hashchange',()=>{if(Q.useHashRouter&&location.hash.startsWith('#/')&&getPath()!==Q.currentPath)render(getPath());});
  if(!history.state?.qimera)history.replaceState({qimera:true,depth:0,y:0},'',location.href);
  if('scrollRestoration' in history)history.scrollRestoration='manual';
  Q.initMagazineDialogs?.();Q.renderFooter();Q.renderPlaylist();Q.renderTestMode();render(getPath(),{initial:true});
})();
