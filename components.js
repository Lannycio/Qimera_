(() => {
  const Q = window.Qimera;
  Q.escape = text => String(text ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  Q.sitePath = path => (Q.basePath==='/'?'':Q.basePath.slice(0,-1))+(path.startsWith('/')?path:'/'+path);
  Q.routePath = path => {const base=Q.basePath.slice(0,-1);return base&&(path===base||path.startsWith(base+'/'))?path.slice(base.length)||'/':path;};
  Q.url = path => Q.useHashRouter ? `#${path}` : Q.sitePath(path);
  Q.icon = (name, size = 24) => {
    const paths = {
      search: '<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/>',
      user: '<circle cx="12" cy="7" r="4"/><path d="M3 22v-3a9 9 0 0 1 18 0v3z"/>',
      heart: '<path d="M20.8 4.6a5.6 5.6 0 0 0-7.9 0l-.9.9-.9-.9a5.6 5.6 0 0 0-7.9 7.9L12 22l8.8-9.5a5.6 5.6 0 0 0 0-7.9Z"/>',
      bag: '<path d="M4 7h16l1 15H3L4 7Z"/><path d="M8 8V5a4 4 0 0 1 8 0v3"/>',
      menu: '<path d="M3 6h18M3 12h18M3 18h18"/>',
      close: '<path d="m5 5 14 14M19 5 5 19"/>',
      left: '<path d="M21 12H3m7-7-7 7 7 7"/>',
      right: '<path d="M3 12h18m-7-7 7 7-7 7"/>',
      down: '<path d="m5 8 7 8 7-8"/>',
      folder: '<path fill="#F9E022" d="M2 5h7l2 3h11l-2 13H2Z"/><path d="M2 5V2h8l2 3h8v3"/>',
      minimize: '<path d="M5 15h14"/>',
      maximize: '<path d="M5 5h14v14H5z"/>',
      music: '<path d="M9 18V5l12-3v13M9 9l12-3"/><ellipse cx="5.5" cy="18" rx="3.5" ry="3"/><ellipse cx="17.5" cy="15" rx="3.5" ry="3"/>',
      instagram: '<rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r=".7" fill="currentColor"/>',
      lock: '<rect x="4" y="10" width="16" height="12" rx="2"/><path d="M7 10V7a5 5 0 0 1 10 0v3"/><path d="M12 15v3"/>',
      check: '<path d="m4 12 5 5L20 6"/>',
      mail: '<rect x="2" y="4" width="20" height="16" rx="1"/><path d="m2 5 10 8L22 5M2 20l7-9m13 9-7-9"/>',
      reset: '<path d="M3 11a9 9 0 1 1 2 7M3 3v8h8"/>',
      sparkle: '<path d="m12 1 3.2 7.8L23 12l-7.8 3.2L12 23l-3.2-7.8L1 12l7.8-3.2L12 1Z"/>'
    };
    return `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${paths[name] || paths.sparkle}</svg>`;
  };
  Q.star = (cls = '') => `<span class="sticker-star ${cls}" aria-hidden="true"><svg viewBox="0 0 100 100"><path d="m50 3 10 29L91 14 76 44l21 8-30 9 20 28-31-15-9 24-8-31L9 85l19-29L2 45l31-7L18 9l25 19Z" fill="currentColor" stroke="currentColor" stroke-width="2"/></svg></span>`;
  Q.eye = cls => {
    const source=/(?:hero-eye|mag-subhead-eye|mag-join-eye)/.test(cls||'')?'assets/generated/ojo-collage.webp':'assets/generated/ojo-halftone.webp';
    return `<img class="ink-eye ${Q.escape(cls||'')}" src="${source}" alt="" aria-hidden="true" width="1536" height="1024" decoding="async">`;
  };
  Q.linkButton = (text, path, cls = '') => `<a class="pill-button ${cls}" data-route href="${Q.url(path)}">${text}</a>`;
  Q.windowCard = ({ id, title, color = 'pink', cls = '', body, subtitle = '' }) => `<article class="retro-window ${color} ${cls}" data-window="${id}" aria-labelledby="title-${id}">
    <div class="window-bar"><h2 id="title-${id}">${Q.icon('folder',32)}<span>${title}</span></h2><div class="window-controls">
    <button type="button" data-window-action="minimize" aria-label="Minimizar ${title}" title="Minimizar ${title}" aria-expanded="true">${Q.icon('minimize',18)}</button>
    <button type="button" data-window-action="maximize" aria-label="Ampliar ${title}" title="Ampliar ${title}">${Q.icon('maximize',18)}</button>
    <button type="button" data-window-action="close" aria-label="Cerrar ${title}" title="Cerrar ${title}">${Q.icon('close',18)}</button></div></div>
    <div class="window-body">${body}${subtitle}</div><button class="restore-window" type="button" data-window-action="restore">${Q.icon('folder')} Volver a abrir ${title}</button>
  </article>`;
  Q.renderHeader = () => {
    const current = Q.currentPath || '/';
    document.getElementById('site-header').innerHTML = `<header class="site-header"><div class="header-inner">
      <a data-route href="${Q.url('/')}" class="brand" aria-label="Qimera, Inicio">${Q.star('header-star')}<img src="assets/qimera-rosa.png" alt="Qimera" width="679" height="149"></a>
      <nav class="desktop-nav" aria-label="Navegación principal">${[['Revista','/revista','pink'],['Colección','/coleccion','yellow'],['Colaboradores','/colaboradores','blue'],['Comunidad','/comunidad','lemon']].map(([t,p,c]) => `<a data-route href="${Q.url(p)}" class="nav-paper ${c}" ${current.startsWith(p) ? 'aria-current="page"' : ''}>${t}</a>`).join('')}</nav>
      <div class="header-tools"><button class="icon-button" data-action="search" type="button" aria-label="Buscar en Qimera">${Q.icon('search')}</button>
      <a data-route href="${Q.url('/mi-cuenta')}" class="icon-button account-button ${Q.plan().subscribed ? 'subscriber' : ''}" aria-label="Mi cuenta${Q.plan().subscribed ? ', Aprobado por Qimera' : ''}">${Q.icon('user')}</a>
      <a data-route href="${Q.url('/guardados')}" class="icon-button saved-header" aria-label="Guardados, ${Q.state.saved.length} prendas">${Q.icon('heart')}${Q.state.saved.length ? `<span class="counter">${Q.state.saved.length}</span>` : ''}</a>
      <a data-route href="${Q.url('/carrito')}" class="icon-button cart-button" aria-label="Carrito, ${Q.cartCount()} artículos">${Q.icon('bag')}${Q.cartCount()?`<span class="counter">${Q.cartCount()}</span>`:''}</a>
      <button class="icon-button mobile-menu-button" data-action="mobile-menu" type="button" aria-label="Abrir menú" aria-expanded="false" aria-controls="mobile-menu">${Q.icon('menu')}</button></div>
    </div><nav id="mobile-menu" class="mobile-menu" aria-label="Navegación móvil" hidden>${Q.content.pages.filter(p => ['/revista','/coleccion','/colaboradores','/comunidad','/suscripcion','/carrito'].includes(p.path)).map(p => `<a data-route href="${Q.url(p.path)}" ${current.startsWith(p.path) ? 'aria-current="page"' : ''}>${p.title}</a>`).join('')}</nav></header>`;
  };
  Q.renderFooter = () => {
    document.getElementById('site-footer').innerHTML = `<footer class="site-footer"><div class="footer-inner"><div class="footer-brand"><a data-route href="${Q.url('/')}" aria-label="Qimera, Inicio"><img src="assets/qimera-rosa.png" alt="Qimera" width="679" height="149"></a><p>Revista + Colección + Comunidad</p></div>
    <div><h2>Explora</h2><a data-route href="${Q.url('/revista')}">Revista</a><a data-route href="${Q.url('/coleccion')}">Colección</a><a data-route href="${Q.url('/colaboradores')}">Colaboradores</a><a data-route href="${Q.url('/comunidad')}">Comunidad</a><a data-route href="${Q.url('/suscripcion')}">Suscripción</a></div>
    <div><h2>Información</h2><button data-action="manifesto" type="button">Nuestro manifiesto</button><a data-route href="${Q.url('/informacion/preguntas-frecuentes')}">Preguntas frecuentes</a><a data-route href="${Q.url('/informacion/terminos')}">Términos y condiciones</a><a data-route href="${Q.url('/informacion/privacidad')}">Privacidad</a></div>
    <div><h2>Síguenos</h2><div class="social-links"><a href="${Q.content.instagram}" target="_blank" rel="noopener noreferrer" aria-label="Qimera en Instagram, abre otra pestaña">${Q.icon('instagram',28)}</a><a href="${Q.content.spotify}" target="_blank" rel="noopener noreferrer" aria-label="Playlist Qimera #00 en Spotify, abre otra pestaña">${Q.icon('music',28)}</a></div>${Q.star('footer-star')}</div></div><div class="footer-note"><span>Qimera#00 · Identidad en movimiento</span><button data-action="restore-windows" type="button">Restaurar ventanas</button></div></footer>`;
  };
  Q.renderTestMode = () => {
    const root = document.getElementById('test-mode-root');
    if (!Q.isDevelopment) { root.innerHTML = ''; return; }
    const plan = Q.plan();
    root.innerHTML = `<aside class="test-mode ${Q.state.testPanelOpen ? 'is-open' : ''}" aria-label="Modo de prueba Qimera"><button class="test-trigger" data-action="test-toggle" type="button" aria-expanded="${Q.state.testPanelOpen}" aria-controls="test-panel">${Q.icon('sparkle',18)} Modo de prueba Qimera <span class="test-mini-state">${plan.subscribed ? 'Suscriptor' : plan.member ? 'Registrado' : 'Visitante'}</span></button>
    <div id="test-panel" ${Q.state.testPanelOpen ? '' : 'hidden'}><div class="test-panel-top"><strong>MODO DE PRUEBA QIMERA</strong><button class="icon-button" data-action="test-toggle" type="button" aria-label="Ocultar panel de prueba">${Q.icon('close',18)}</button></div><p>Prototipo de demostración. Sin cuentas ni cobros reales.</p>
    <label for="test-user">Estado del usuario</label><select id="test-user">${Object.entries(Q.content.plans).map(([id,p])=>`<option value="${id}" ${id===Q.state.mode?'selected':''}>${p.label}</option>`).join('')}</select>
    <div class="test-status"><div class="test-avatar ${plan.subscribed?'subscriber-frame':''}"><img src="assets/qimera-simbolo.png" alt="Avatar de prueba"></div><div><strong>${plan.member?'Usuario de prueba':'Sin iniciar sesión'}</strong><span>${plan.subscribed?'Aprobado por Qimera':'Sin sello de suscripción'}</span></div></div>
    <p class="test-price">${Q.state.mode==='visitor'?'Explora el contenido público.':Q.state.mode==='registered'?'Comunidad gratuita y guardados habilitados.':Q.state.mode==='annual'?'Precio anual y descuento en Colección por definir.':`${Q.money(plan.price)} CLP${['premium','collector'].includes(Q.state.mode)?' por esta edición':'/mes'}.`}</p>
    <ul class="access-list"><li>${plan.member?Q.icon('check',16):Q.icon('lock',16)} Comunidad y guardados: ${plan.member?'habilitados':'requieren cuenta'}</li><li>${plan.subscribed?Q.icon('check',16):Q.icon('lock',16)} Revista completa y entrevistas: ${plan.subscribed?'acceso activo':'restringidos'}</li><li>${plan.subscribed?Q.icon('check',16):Q.icon('lock',16)} Backstage y Exclusivo Qimera: ${plan.subscribed?'acceso activo':'restringidos'}</li></ul>
    ${plan.extra?`<p class="test-extra">${plan.extra}<br>Próximo ciclo: Estándar Mensual, ${Q.money(15000)} CLP/mes.</p><button class="pill-button renewal-button" data-action="simulate-renewal" type="button">Simular fin del mes especial</button>`:''}
    ${Q.state.renewalNotice?`<p class="renewal-result" role="status">${Q.escape(Q.state.renewalNotice)}</p>`:''}
    <div class="test-shortcuts"><a data-route href="${Q.url('/revista/entrevistas')}">Probar acceso a Entrevistas</a><a data-route href="${Q.url('/coleccion/exclusivo')}">Probar Exclusivo Qimera</a></div><button class="text-button reset-demo" data-action="reset-demo" type="button">Restablecer prueba</button></div></aside>`;
  };
  Q.renderPlaylist = () => {
    document.getElementById('playlist-root').innerHTML = `<div class="playlist-wrap"><section id="playlist-player" class="playlist-window" aria-label="Playlist oficial de Qimera" hidden><div class="window-bar"><h2>${Q.icon('music',22)}<span>Qimera · Playlist</span></h2><div class="window-controls"><button data-action="playlist-minimize" type="button" aria-label="Minimizar playlist">${Q.icon('minimize',18)}</button><button data-action="playlist-close" type="button" aria-label="Cerrar playlist y detener reproducción">${Q.icon('close',18)}</button></div></div><div class="playlist-body"><p class="playlist-caption">La banda sonora de Qimera</p><div id="spotify-frame"></div><a class="spotify-link" href="${Q.content.spotify}" target="_blank" rel="noopener noreferrer">Abrir la playlist oficial en Spotify</a></div></section><button class="playlist-trigger" data-action="playlist-toggle" type="button" aria-label="Abrir playlist de Qimera" aria-expanded="false" aria-controls="playlist-player">${Q.icon('music',30)}<span>Qimera</span></button></div>`;
  };
  Q.playlistAction = action => {
    const player = document.getElementById('playlist-player');
    const body = player.querySelector('.playlist-body');
    const trigger = document.querySelector('.playlist-trigger');
    if (action === 'close') {
      Q.state.playlist = 'closed'; Q.state.playlistLoaded = false;
      document.getElementById('spotify-frame').replaceChildren();
      player.hidden = true; trigger.hidden = false;
    } else if (action === 'minimize') {
      Q.state.playlist = 'minimized'; player.hidden = true; trigger.hidden = false;
    } else if (Q.state.playlist === 'open') {
      Q.playlistAction('minimize'); return;
    } else {
      Q.state.playlist = 'open'; player.hidden = false; body.hidden = false; trigger.hidden = true;
      if (!Q.state.playlistLoaded) {
        const iframe = document.createElement('iframe');
        iframe.title = 'Playlist oficial Qimera #00 en Spotify'; iframe.src = Q.content.spotifyEmbed;
        iframe.width = '100%'; iframe.height = '352'; iframe.allow = 'autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture';
        iframe.referrerPolicy = 'strict-origin-when-cross-origin'; iframe.loading = 'lazy';
        document.getElementById('spotify-frame').append(iframe); Q.state.playlistLoaded = true;
      }
    }
    trigger.setAttribute('aria-expanded',String(Q.state.playlist==='open'));
  };
})();
