(() => {
  'use strict';
  const Q=window.Qimera,D=Q.communityData,S=Q.communityStore,E=Q.escape;
  const view={category:'todos',sort:'recent',query:'',limit:4,manage:'publicaciones'};
  const draft={text:'',category:'looks',link:'',alt:''},photos=new Map();
  let photoSequence=0,searchTimer,renderedPath='/comunidad',pendingDelete=null;
  const localIcons={bookmark:'<path d="M6 3h12v19l-6-4-6 4Z"/>',comment:'<path d="M21 11a9 9 0 0 1-9 9H5l-4 3 1-8a9 9 0 1 1 19-4Z"/>',image:'<rect x="2" y="3" width="20" height="18" rx="2"/><circle cx="8" cy="8" r="2"/><path d="m3 18 5-5 4 4 4-6 6 8"/>',link:'<path d="m9 15 6-6M8 17l-2 2a4 4 0 0 1-6-6l5-5a4 4 0 0 1 6 0M16 7l2-2a4 4 0 0 1 6 6l-5 5a4 4 0 0 1-6 0" transform="translate(1 0) scale(.9)"/>',megaphone:'<path d="m3 9 17-6v18L3 15V9ZM7 16l2 6h4l-2-7M21 9h2M21 15h2"/>',grid:'<rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/>'};
  const icon=(name,size=22)=>localIcons[name]?`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${localIcons[name]}</svg>`:Q.icon(name,size);
  const link=(label,path,cls='')=>`<a data-route class="${cls}" href="${Q.url(path)}">${label}</a>`;
  const postPath=id=>S.getPost(id)?.path||'/comunidad/publicacion/'+id;
  const profilePath=id=>'/comunidad/perfil/'+(id==='self'?'mi-perfil':id);
  const categoryLabel=id=>D.categories.find(([key])=>key===id)?.[1]||'Todo';
  const self=()=>({id:'self',username:Q.state.profile.username,name:Q.state.profile.name||'Tu perfil',bio:Q.state.profile.bio||'Este es tu espacio para compartir lo que te inspira.',photo:Q.state.profile.avatar,initial:'Q',subscribed:Q.plan().subscribed});
  const author=id=>id==='self'?self():D.authors.find(a=>a.id===id);
  const avatar=(person,cls='')=>`<span class="cm-avatar ${cls} ${person?.subscribed?'is-subscriber':''}">${person?.photo?`<img class="cm-avatar-photo" src="${E(person.photo)}" alt="" width="100" height="100">`:`<span aria-hidden="true">${E(person?.initial||'Q')}</span>`}${person?.subscribed?'<img class="cm-avatar-frame" src="assets/recursos/marco-suscriptor.webp" alt="" width="1254" height="1254">':''}</span>`;
  const date=value=>new Intl.DateTimeFormat('es-CL',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'}).format(new Date(value));
  const timestamp=value=>`<time datetime="${E(value)}">${date(value)}</time>`;
  const lines=value=>E(value).replace(/\n/g,'<br>');
  const empty=(title,copy,action='')=>`<div class="cm-empty">${Q.star()}<h3>${title}</h3><p>${copy}</p>${action}</div>`;
  const controls=()=>`<span class="cm-window-controls" aria-hidden="true"><i>${Q.icon('minimize',15)}</i><i>${Q.icon('maximize',15)}</i><i>${Q.icon('close',15)}</i></span>`;
  const panel=(title,body,cls='',id='')=>`<section class="cm-window ${cls}" ${id?`id="${id}"`:''}><header class="cm-window-bar"><h2>${title}</h2>${controls()}</header><div class="cm-window-body">${body}</div></section>`;
  const artworkDefs=()=>'<svg class="cm-collage-defs" width="0" height="0" aria-hidden="true"><defs><image id="cm-wall-source" href="assets/comunidad/muro-collage.webp" width="1024" height="1536"/><clipPath id="cm-wall-bust-cut"><path d="M850 111C894 103 951 128 955 170L940 220 923 267 941 299 970 319 964 344H738L734 310 762 275 766 218 782 164 811 125Z"/></clipPath><clipPath id="cm-wall-eye-cut"><path d="M516 153C580 117 698 111 761 159L795 199C752 222 712 237 635 245L570 223 522 191Z"/></clipPath></defs></svg>';
  const mockFragment=id=>E((location.protocol==='file:'?'':String(location.href||'').split('#')[0]).replace(/'/g,'%27')+'#'+id);
  const mockGraphic=(cls,box,mask='')=>`<svg class="cm-mockup-cut ${cls}" viewBox="${box}" aria-hidden="true"><use href="${mockFragment('cm-wall-source')}"${mask?` clip-path="url('${mockFragment(mask)}')"`:''}/></svg>`;
  const cat=()=>`<svg class="cm-cat" viewBox="850 110 510 310" aria-hidden="true"><defs><clipPath id="cm-cat-cut"><path d="M868 411 938 199 1226 121Q1243 119 1256 126L1342 330Q1350 354 1328 370Z"/></clipPath></defs><image href="assets/recursos/suscripcion-collage.png" width="1535" height="1024" clip-path="url(#cm-cat-cut)"/></svg>`;
  const hero=(article=false)=>'<header class="cm-hero"><div class="cm-hero-copy">'+(article?'<p class="cm-hero-title">Comunidad</p>':'<h1 class="cm-hero-title">Comunidad</h1>')+'<p class="cm-hero-description">Un espacio para compartir<br>ideas, looks, referencias, arte<br>y todo lo que nos inspira.</p></div><div class="cm-hero-collage" aria-hidden="true">'+mockGraphic('cm-hero-eye','500 108 310 160','cm-wall-eye-cut')+mockGraphic('cm-hero-bust','710 105 280 245','cm-wall-bust-cut')+mockGraphic('cm-hero-building','777 1294 247 242')+Q.star('cm-hero-star')+'<span class="cm-checker cm-hero-tape"></span></div></header>';
  const loginButton=(label='Entrar y compartir')=>`<button type="button" class="pill-button" data-community-login>${label}</button>`;
  const sidebar=path=>{
    const member=Q.plan().member,me=self();
    const nav=[['/comunidad','El Muro de Qimera','folder'],['/comunidad/mis-publicaciones','Mis publicaciones','image'],['/comunidad/guardados','Guardados del Muro','bookmark'],['/comunidad/convocatorias','Convocatorias','megaphone'],['/comunidad/normas','Normas de la comunidad','grid']];
    return '<aside class="cm-sidebar">'+panel('Tu espacio',avatar(member?me:{initial:'Q'},'cm-sidebar-avatar')+'<strong>'+(member?'@'+E(me.username):'Hola, Qimera')+'</strong>'+(member?link('Mi perfil público',profilePath('self'),'cm-text-link'):loginButton('Entrar a mi cuenta')),'cm-identity')+'<nav class="cm-nav" aria-label="Comunidad">'+nav.map(([href,label,name])=>link(icon(name)+'<span>'+label+'</span>',href,path===href?'is-current':'')).join('')+(member?link(icon('user')+'<span>Gestionar mi comunidad</span>','/mi-cuenta/comunidad'):'')+'</nav><div class="cm-sidebar-art" aria-hidden="true">'+mockGraphic('cm-sidebar-cat','0 958 210 578')+'</div></aside>';
  };
  const aside=()=>'<aside class="cm-aside">'+panel('Destacado del Muro','<h3 class="cm-feature-title">Destacado<br>del Muro '+Q.star()+'</h3>'+link('<img src="assets/editorial-yuichan.webp" alt="Fotografía del archivo editorial de Yui Chan Store para Qimera#00" width="467" height="700" loading="lazy">',postPath('ejemplo-look'),'cm-feature-image')+'<div class="cm-feature-caption"><div><strong>Archivo Qimera#00</strong><p>Muestra editorial de un look.</p></div>'+link('Ver',postPath('ejemplo-look'),'cm-feature-open')+'</div>','cm-feature')+panel('Convocatorias !',icon('megaphone',52)+'<h3>Tu contenido en una próxima edición.</h3><p>Prepara tus looks, escritos, ilustraciones o proyectos.</p><p class="cm-small">Próximas fechas y condiciones por confirmar.</p>'+link('Ver convocatoria','/comunidad/convocatorias','pill-button'),'cm-call')+panel('Temas en Qimera','<div class="cm-tags">'+['looks','editorial','identidad','moda','arte','qimera'].map(tag=>'<button type="button" data-community-tag="'+tag+'">#'+tag+'</button>').join('')+'</div>'+Q.star('cm-tags-star'),'cm-topics')+'<div class="cm-aside-art" aria-hidden="true">'+mockGraphic('cm-aside-building','777 1294 247 242')+'</div></aside>';
  const dialog=()=>`<dialog class="q-dialog cm-dialog" id="cm-dialog" aria-labelledby="cm-dialog-title"><div class="dialog-head"><h2 id="cm-dialog-title">Comunidad</h2><button type="button" class="icon-button" data-dialog-close aria-label="Cerrar">${Q.icon('close')}</button></div><div class="dialog-body" id="cm-dialog-body"></div></dialog>`;
  const postForm=(id,post=null)=>{
    const value=post||draft,photo=post?.image||photos.get(id)?.image,compact=id==='cm-compose';
    return '<form id="'+id+'" class="cm-post-form '+(compact?'cm-post-form--compact':'')+'" data-community-post-form '+(post?'data-edit-post="'+post.id+'"':'')+'><div class="cm-compose-message">'+(compact?avatar(self(),'cm-compose-avatar'):'')+'<label class="cm-sr-only" for="'+id+'-text">¿Qué quieres compartir hoy?</label><textarea id="'+id+'-text" name="text" rows="'+(compact?'2':'3')+'" maxlength="1500" placeholder="¿Qué quieres compartir hoy?">'+E(value.text||'')+'</textarea></div><details class="cm-compose-options" data-cm-compose-options '+(!compact||value.link?'open':'')+'><summary>'+icon('link',21)+'<span>'+(compact?'Opciones':'Enlace y categoría')+'</span></summary><div class="cm-compose-fields"><label>Categoría<select name="category">'+D.categories.slice(1).map(([key,label])=>'<option value="'+key+'" '+(key===value.category?'selected':'')+'>'+label+'</option>').join('')+'</select></label><label class="cm-compose-link">Enlace opcional<input type="url" name="link" maxlength="2048" placeholder="https://" value="'+E(value.link||'')+'"></label></div></details><div class="cm-attachment" data-cm-photo-preview>'+(photo?photoPreview(photo):'')+'</div><label data-cm-alt '+(photo?'':'hidden')+'>Descripción de la imagen<input type="text" name="alt" maxlength="180" value="'+E(photo?.alt||value.alt||'')+'" '+(photo?'required':'')+'></label><p class="cm-form-error" data-cm-error role="alert" hidden></p><div class="cm-compose-actions"><label class="cm-upload">'+icon('image')+'<span>Imagen</span><input type="file" name="photo" accept="image/jpeg,image/png,image/webp" data-community-photo aria-label="Adjuntar imagen JPG, PNG o WebP de hasta 1 MB"></label><button type="submit" class="pill-button">'+(post?'Guardar cambios':'Publicar')+' '+Q.star()+'</button></div></form>';
  };
  const photoPreview=photo=>`<img src="${E(photo.src)}" alt="Vista previa de tu imagen"><button type="button" class="cm-text-link" data-community-remove-photo>Quitar imagen</button>`;
  const composer=()=>Q.plan().member?'<div class="cm-composer">'+postForm('cm-compose')+'</div>':'<div class="cm-join"><button type="button" class="cm-start-composer" data-community-login>'+avatar({initial:'Q'},'cm-compose-avatar')+'<span>¿Qué quieres compartir hoy?</span></button><div class="cm-join-actions"><span class="cm-small">Compartir es gratuito.</span><button type="button" class="pill-button" data-community-login>Publicar '+Q.star()+'</button></div></div>';
  const commentHTML=comment=>`<li class="cm-comment" id="cm-comment-${comment.id}">${avatar(self())}<div><header>${link('@'+E(self().username),profilePath('self'))} ${timestamp(comment.createdAt)}</header><p>${lines(comment.text)}</p>${comment.edited?'<small>Editado</small>':''}${Q.plan().member?`<div class="cm-comment-management"><details data-cm-expand="edit-${comment.id}"><summary>Editar</summary><form id="cm-edit-comment-${comment.id}" data-community-comment-edit="${comment.id}"><label class="cm-sr-only" for="cm-comment-field-${comment.id}">Editar comentario</label><textarea id="cm-comment-field-${comment.id}" name="comment" maxlength="500" required data-cm-preserve>${E(comment.text)}</textarea><p class="cm-form-error" data-cm-error role="alert" hidden></p><button class="cm-text-link" type="submit">Guardar comentario</button></form></details><button class="cm-text-link" type="button" data-community-delete-comment="${comment.id}">Eliminar</button></div>`:''}</div></li>`;
  const media=post=>post.art==='collage'?'<div class="cm-art-post cm-art-reference" role="img" aria-label="Ilustración de ejemplo del mockup del Muro de Qimera">'+mockGraphic('cm-art-illustration','256 1184 280 190')+'</div>':post.id==='ejemplo-look'?'<figure class="cm-post-photo"><div class="cm-look-collage"><img class="cm-look-full" src="'+E(post.image.src)+'" alt="'+E(post.image.alt)+'" width="467" height="700" loading="lazy"><div class="cm-look-detail" aria-hidden="true"><img src="'+E(post.image.src)+'" alt="" width="467" height="700" loading="lazy"></div><span class="cm-look-label" aria-hidden="true">Look del archivo ♡</span></div><figcaption>'+E(post.credit)+'</figcaption></figure>':post.image?'<figure class="cm-post-photo '+(post.category==='proyectos'||post.category==='referentes'?'is-object':'')+'"><img src="'+E(post.image.src)+'" alt="'+E(post.image.alt)+'" width="600" height="700" loading="lazy">'+(post.credit?'<figcaption>'+E(post.credit)+'</figcaption>':'')+'</figure>':'';
  const conversation=(post,openComments=false)=>{
    const state=S.snapshot(),liked=state.liked.includes(post.id),saved=state.saved.includes(post.id),comments=S.comments(post.id);
    return `<footer class="cm-post-actions"><button type="button" data-community-like="${post.id}" aria-pressed="${liked}" aria-label="${liked?'Quitar':'Marcar'} Me inspira" class="${liked?'is-active':''}">${icon('heart')}<span>${liked?1:0}</span><span class="cm-action-word">Me inspira</span></button><button type="button" data-community-comment-toggle="${post.id}" aria-label="Conversación: ${comments.length} comentarios" aria-expanded="${openComments}" aria-controls="cm-comments-${post.id}">${icon('comment')}<span>${comments.length}</span><span class="cm-action-word">Comentarios</span></button><button type="button" data-community-save="${post.id}" aria-pressed="${saved}" class="${saved?'is-active':''}" aria-label="${saved?'Quitar de':'Agregar a'} guardados del Muro">${icon('bookmark')}</button><button type="button" class="cm-share" data-community-share="${post.id}">${icon('link',19)}<span>Compartir</span></button></footer><details class="cm-comments" id="cm-comments-${post.id}" data-cm-expand="comments-${post.id}" ${openComments?'open':''}><summary>Conversación (${comments.length})</summary><ul>${comments.map(commentHTML).join('')}</ul>${Q.plan().member?`<form id="cm-comment-form-${post.id}" data-community-comment-form="${post.id}"><label for="cm-comment-input-${post.id}">Tu comentario</label><textarea id="cm-comment-input-${post.id}" name="comment" rows="2" maxlength="500" placeholder="Comparte una idea…" required data-cm-preserve></textarea><p class="cm-form-error" data-cm-error role="alert" hidden></p><button type="submit" class="pill-button">Comentar</button></form>`:`<p>Para sumarte a la conversación, entra en tu cuenta.</p>${loginButton('Entrar y comentar')}`}</details>`;
  };
  const postCard=(post,openComments=false,fullArticle=false)=>{
    if(post.articleId){
      const article=Q.communityArticles.find(item=>item.id===post.articleId);
      return `<article class="cm-post cm-official-post${fullArticle?' cm-official-post--full':''}" id="cm-post-${post.id}" aria-labelledby="cm-article-title-${post.id}">${Q.communityArticlePresentation(article,fullArticle)}${conversation(post,openComments)}</article>`;
    }
    const person=author(post.author);
    const tags=[...new Set(post.text.match(/#[\p{L}\p{N}_]+/gu)||[])].slice(0,6);
    return `<article class="cm-post${post.example&&post.art==='collage'?' cm-post--art':''}" id="cm-post-${post.id}"><header class="cm-post-head">${link(avatar(person),profilePath(post.author),'cm-avatar-link')}<div>${link('@'+E(person.username),profilePath(post.author),'cm-author')}<p>${post.example?'<span class="cm-example-label">Ejemplo editorial</span>':link(timestamp(post.createdAt),postPath(post.id))} · ${categoryLabel(post.category)}${post.edited?' · Editado':''}</p></div>${post.author==='self'&&Q.plan().member?`<details class="cm-post-menu" data-cm-expand="menu-${post.id}"><summary aria-label="Opciones de tu publicación">···</summary><div><button type="button" data-community-edit-post="${post.id}">Editar publicación</button><button type="button" data-community-delete-post="${post.id}">Eliminar publicación</button></div></details>`:''}</header>${media(post)}<div class="cm-post-copy"><p>${lines(post.text)}</p>${post.link?`<a class="cm-outbound" href="${E(post.link)}" target="_blank" rel="noopener noreferrer">${icon('link',18)} ${E(post.link)}</a>`:''}${tags.length?`<div class="cm-tags">${tags.map(tag=>`<button type="button" data-community-tag="${E(tag.slice(1))}">${E(tag)}</button>`).join('')}</div>`:''}</div>${conversation(post,openComments)}</article>`;
  };
  const normalize=value=>value.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
  const filteredPosts=()=>{
    const path=renderedPath;let posts=S.posts();
    if(path==='/comunidad/mis-publicaciones')posts=Q.plan().member?posts.filter(p=>p.author==='self'):[];
    if(path==='/comunidad/guardados')posts=Q.plan().member?posts.filter(p=>S.snapshot().saved.includes(p.id)):[];
    if(path.startsWith('/comunidad/perfil/')){const id=path.split('/').pop();posts=posts.filter(p=>p.author===(id==='mi-perfil'?'self':id));}
    if(view.category!=='todos')posts=posts.filter(p=>p.category===view.category);
    if(view.query.trim())posts=posts.filter(p=>normalize((p.title||'')+' '+p.text+' '+categoryLabel(p.category)).includes(normalize(view.query.trim().replace(/^#/,''))));
    if(view.sort==='inspiration'){const liked=S.snapshot().liked;posts.sort((a,b)=>Number(liked.includes(b.id))-Number(liked.includes(a.id)));}
    return posts;
  };
  const feedHTML=()=>{
    const posts=filteredPosts();
    return `<p class="cm-result-count" role="status">${posts.length} ${posts.length===1?'publicación':'publicaciones'}</p>${posts.length?posts.slice(0,view.limit).map(p=>postCard(p)).join(''):empty('Este espacio también puede ser tuyo.','Todavía no hay publicaciones con esta selección. Prueba otra categoría o comparte algo que te inspire.',view.query?'<button type="button" class="cm-text-link" data-community-clear-search>Limpiar búsqueda</button>':'')}${posts.length>view.limit?'<button type="button" class="pill-button cm-load-more" data-community-more>Ver más publicaciones</button>':''}`;
  };
  const toolbar=()=>'<div class="cm-toolbar"><div class="cm-filter-row"><div class="cm-filters" role="group" aria-label="Filtrar publicaciones">'+D.categories.slice(0,5).map(([id,label])=>'<button type="button" data-community-category="'+id+'" aria-pressed="'+(view.category===id)+'">'+label+'</button>').join('')+'</div><details class="cm-wall-options" '+(view.query||view.sort!=='recent'||D.categories.slice(5).some(([id])=>id===view.category)?'open':'')+'><summary aria-label="Buscar, ordenar o ver más categorías" title="Buscar, ordenar y más categorías">'+icon('down',21)+'</summary><div class="cm-advanced-options"><div class="cm-search-row"><label>'+icon('search',19)+'<span class="cm-sr-only">Buscar en el Muro</span><input id="cm-search" type="search" placeholder="Busca una idea o etiqueta" maxlength="80" value="'+E(view.query)+'"></label><label><span class="cm-sr-only">Ordenar publicaciones</span><select id="cm-sort"><option value="recent" '+(view.sort==='recent'?'selected':'')+'>Más recientes</option><option value="inspiration" '+(view.sort==='inspiration'?'selected':'')+'>Me inspiran</option></select></label></div><div class="cm-filters cm-more-categories">'+D.categories.slice(5).map(([id,label])=>'<button type="button" data-community-category="'+id+'" aria-pressed="'+(view.category===id)+'">'+label+'</button>').join('')+'</div></div></details></div></div>';

  const profileHeader=id=>{
    const person=author(id==='mi-perfil'?'self':id);if(!person)return null;
    return `<header class="cm-public-profile">${avatar(person,'cm-public-avatar')}<div><p class="cm-kicker">Perfil público${id==='mi-perfil'?' · tu espacio':person.official?' · Qimera':' · ejemplo'}</p><h2>${E(person.name)}</h2><p class="cm-public-username">@${E(person.username)}</p><p>${E(person.bio)}</p><p class="cm-small"><span data-cm-profile-count>${S.posts().filter(p=>p.author===person.id).length}</span> publicaciones${person.subscribed?' · Suscriptor de Qimera':''}</p>${id==='mi-perfil'&&Q.plan().member?link('Editar mi perfil','/mi-cuenta/editar','cm-text-link'):''}</div></header>`;
  };
  const rules=()=>panel('Normas de la comunidad',`<div class="cm-reading"><p class="cm-kicker">Compartir también es cuidar</p><h2>Un espacio para expresarnos.</h2><ol><li><h3>Respeta a las personas.</h3><p>Comparte ideas sin hostigar, discriminar ni descalificar a otras personas.</p></li><li><h3>Da crédito.</h3><p>Publica contenido propio o que tengas permiso para compartir. Reconoce a quienes lo crearon.</p></li><li><h3>Cuida la privacidad.</h3><p>Evita compartir datos personales de otras personas y pide permiso antes de publicar sus fotografías.</p></li><li><h3>Conversa con cuidado.</h3><p>Una crítica puede aportar sin atacar a quien está creando. Pregunta, escucha y deja espacio a otras miradas.</p></li></ol><p class="cm-small">Estas orientaciones acompañan el prototipo. Las condiciones de uso y los mecanismos de moderación se definirán antes de abrir publicaciones reales.</p>${link('Volver al Muro','/comunidad','pill-button')}</div>`,'cm-rules');
  const calls=()=>panel('Convocatorias',`<div class="cm-reading cm-participation-intro">${icon('megaphone',60)}<p class="cm-kicker">Una próxima edición, nuevas miradas</p><h2>¿Qué te gustaría compartir con Qimera?</h2><p>Looks, ilustraciones, fotografías, escritos o un proyecto en proceso.</p><p>No hay una convocatoria abierta confirmada. Puedes preparar una propuesta y conservarla en Mi comunidad.</p><span class="cm-draft-label">Borrador local · no se envía</span></div>${Q.plan().member?`<form id="cm-participation-form" class="cm-participation-form"><label>Título de tu propuesta<input name="title" maxlength="100" required></label><label>Cuéntanos tu idea<textarea name="text" rows="6" maxlength="1500" required></textarea></label><label>Enlace opcional a tu trabajo<input type="url" name="link" maxlength="2048" placeholder="https://"></label><p class="cm-form-error" data-cm-error role="alert" hidden></p><button type="submit" class="pill-button">Guardar propuesta</button><p class="cm-small">Quedará en Mis participaciones como borrador, sin enviarse al equipo.</p></form>`:`<div class="cm-reading">${loginButton('Entrar y preparar mi propuesta')}</div>`}`,'cm-call-page');
  Q.communityTitle=path=>{
    const labels={'/comunidad':'Comunidad','/comunidad/mis-publicaciones':'Mis publicaciones','/comunidad/guardados':'Guardados del Muro','/comunidad/convocatorias':'Convocatorias de la comunidad','/comunidad/normas':'Normas de la comunidad'};
    if(labels[path])return labels[path];
    const article=Q.communityArticleForPath(path);if(article)return article.title;
    if(path.startsWith('/comunidad/perfil/'))return author(path.split('/').pop()==='mi-perfil'?'self':path.split('/').pop())?.name||null;
    if(path.startsWith('/comunidad/publicacion/'))return S.getPost(path.split('/').pop())&&!S.getPost(path.split('/').pop()).articleId?'Publicación del Muro':null;
    return null;
  };
  Q.communityPage=(path='/comunidad')=>{
    if(!Q.communityTitle(path))return null;
    renderedPath=path;
    const article=Q.communityArticleForPath(path);
    if(article){
      const navigation=`<div class="cm-article-toolbar"><button type="button" class="cm-text-link cm-article-return" data-back="/comunidad">Volver al Muro</button><p>Comunidad · El Muro de Qimera</p><button type="button" class="cm-text-link" data-community-reader-comments="${article.id}" aria-controls="cm-comments-${article.id}">Comentarios</button></div>`;
      return `<div class="cm-page cm-muro-mockup cm-article-view"><div class="cm-article-shell">${navigation}${panel('El Muro de Qimera · Artículo',`<div id="cm-single-post">${postCard(S.getPost(article.id),true,true)}</div>`,'cm-wall cm-article-window')}</div><p class="cm-prototype-note">Muro Qimera gratuito · Tus comentarios e interacciones se guardan solo en este navegador; todavía no se comparten con otras personas.</p>${dialog()}</div>`;
    }
    let center;
    if(path==='/comunidad/normas')center=rules();
    else if(path==='/comunidad/convocatorias')center=calls();
    else if(path.startsWith('/comunidad/publicacion/'))center=panel('Una publicación, una conversación',`${link('Volver al Muro','/comunidad','cm-text-link cm-back')}<div id="cm-single-post">${postCard(S.getPost(path.split('/').pop()),true)}</div>`,'cm-wall');
    else {
      const personal=['/comunidad/mis-publicaciones','/comunidad/guardados'].includes(path),profile=path.startsWith('/comunidad/perfil/');
      center=panel(`${path==='/comunidad'?'El Muro de Qimera':profile?'Lo que comparte':Q.communityTitle(path)} ${Q.star()}`,`${profile?profileHeader(path.split('/').pop()):''}${personal&&!Q.plan().member?empty('Tu selección, en tu cuenta.','Entra para ver tus publicaciones y guardados del Muro. No necesitas una suscripción.',loginButton()):`${toolbar()}${path==='/comunidad'?composer():''}<div id="cm-feed">${feedHTML()}</div>`}`,'cm-wall');
    }
    return `<div class="cm-page cm-muro-mockup">${artworkDefs()}${hero(!!article)}<div class="cm-layout">${sidebar(path)}<div class="cm-main">${center}</div>${aside()}</div><p class="cm-prototype-note">Muro Qimera gratuito · Las muestras son editoriales. Tus aportes e interacciones se guardan solo en este navegador; todavía no se comparten con otras personas.</p>${dialog()}</div>`;
  };
  const activityHTML=()=>{
    const state=S.snapshot(),items=[...state.posts.map(p=>({at:p.createdAt,label:'Publicaste en el Muro',copy:p.text||'Una imagen para compartir.',path:postPath(p.id),icon:'image'})),...state.comments.map(c=>({at:c.createdAt,label:'Comentaste una publicación',copy:c.text,path:postPath(c.postId),icon:'comment'})),...state.participations.map(p=>({at:p.createdAt,label:'Preparaste una propuesta',copy:p.title,path:'/comunidad/convocatorias',icon:'megaphone'}))].sort((a,b)=>b.at.localeCompare(a.at)).slice(0,6);
    return items.length?`<ul class="cm-activity-list">${items.map(item=>`<li>${icon(item.icon,32)}<div><strong>${item.label}</strong><p>${E(item.copy.slice(0,110))}${item.copy.length>110?'…':''}</p>${timestamp(item.at)}</div>${link('Ver',item.path,'cm-text-link')}</li>`).join('')}</ul>`:empty('Tu actividad empieza contigo.','Aquí aparecerán las publicaciones, comentarios y propuestas que prepares en el Muro.');
  };
  const managementHTML=()=>{
    const data=S.snapshot();
    if(view.manage==='publicaciones')return `<h2>Mis publicaciones</h2>${data.posts.length?data.posts.slice().reverse().map(p=>postCard(p)).join(''):empty('Una idea puede ser el comienzo.','Todavía no tienes publicaciones.',link('Ir al Muro','/comunidad','pill-button'))}`;
    if(view.manage==='comentarios')return `<h2>Mis comentarios</h2>${data.comments.length?`<ul class="cm-my-comments">${data.comments.slice().reverse().map(c=>`<li>${commentHTML(c).replace(/^<li[^>]*>|<\/li>$/g,'')}<div class="cm-comment-origin">${link('Ver publicación',postPath(c.postId),'cm-text-link')}</div></li>`).join('')}</ul>`:empty('Hay conversaciones por empezar.','Tus comentarios aparecerán aquí.',link('Explorar el Muro','/comunidad','pill-button'))}`;
    return `<h2>Mis participaciones</h2>${data.participations.length?`<ul class="cm-participation-list">${data.participations.slice().reverse().map(p=>`<li><span class="cm-draft-label">Borrador · no enviado</span><h3>${E(p.title)}</h3><p>${lines(p.text)}</p>${p.link?`<a href="${E(p.link)}" target="_blank" rel="noopener noreferrer">${E(p.link)}</a>`:''}${timestamp(p.createdAt)}<button type="button" class="cm-text-link" data-community-delete-participation="${p.id}">Eliminar borrador</button></li>`).join('')}</ul>`:empty('Una propuesta para lo que viene.','Aquí se guardarán tus borradores para futuras convocatorias.',link('Ver convocatorias','/comunidad/convocatorias','pill-button'))}`;
  };
  Q.accountCommunityPage=()=>{
    const stats=S.stats(),cards=[['publicaciones','Mis publicaciones','image','Administra tus looks, ilustraciones, fotografías y escritos.'],['comentarios','Mis comentarios','comment','Revisa tus aportes y las conversaciones en las que participas.'],['participaciones','Mis participaciones','megaphone','Conserva tus propuestas para próximas convocatorias.']];
    return `<div class="cm-account"><header class="cm-account-hero"><div><h1>Mi comunidad ${Q.star()}</h1><p>${icon('user',32)} Tu espacio para gestionar tus aportes, conversaciones y participaciones en Qimera.</p></div><div class="cm-account-collage" aria-hidden="true">${cat()}${Q.star()}<span class="cm-checker"></span></div>${link('Ir al Muro de Qimera','/comunidad','pill-button')}</header><div class="cm-account-cards">${cards.map(([id,title,name,copy])=>panel(title,`<div class="cm-management-art cm-management-${id}" aria-hidden="true">${icon(name,100)}${Q.star()}</div><p>${copy}</p><p class="cm-small" data-cm-stat="${id}">${stats[{publicaciones:'posts',comentarios:'comments',participaciones:'participations'}[id]]} ${id==='participaciones'?'borradores':id}</p><button type="button" class="pill-button" data-community-manage="${id}" aria-expanded="false" aria-controls="cm-account-results">Ver ${id}</button>`)).join('')}</div><section id="cm-account-results" class="cm-account-results" tabindex="-1" hidden></section><div class="cm-account-bottom">${panel('Actividad reciente',`<div id="cm-account-activity">${activityHTML()}</div>`)}${panel('Muro de Qimera',`<div class="cm-account-wall-art" aria-hidden="true">${Q.star()}<span>Tu próxima<br><em>mezcla.</em></span><i class="cm-checker"></i></div><p>Explora publicaciones, descubre otras propuestas y participa con la tuya.</p>${link('Ir al Muro de Qimera','/comunidad','pill-button')}`)}</div><p class="cm-small cm-account-note">Suscripción opcional. Muro Qimera gratuito. Actividad de prueba guardada en este navegador.</p>${dialog()}</div>`;
  };
  const formError=(form,message)=>{const node=form?.querySelector('[data-cm-error]');if(node){node.textContent=message;node.hidden=!message;}};
  const openDialog=(title,body)=>{
    const node=document.getElementById('cm-dialog');if(!node)return;
    if(node.open)node.close();document.getElementById('cm-dialog-title').textContent=title;document.getElementById('cm-dialog-body').innerHTML=body;node.showModal();node.querySelector('[autofocus]')?.focus();
  };
  const closeDialog=()=>document.getElementById('cm-dialog')?.close();
  const requireMember=()=>{
    if(Q.isDevelopment&&Q.plan().member)return true;
    openDialog('Tu espacio en el Muro',`<p>Publicar, comentar y guardar en el Muro es gratuito. Solo necesitas entrar en tu cuenta.</p>${Q.isDevelopment?'<p>Esta sesión es una prueba local, sin crear una cuenta real.</p><button class="pill-button" type="button" data-action="login-demo">Entrar como usuario de prueba</button>':'<p>Las cuentas reales todavía no están conectadas. Por ahora puedes explorar las muestras editoriales.</p>'}`);return false;
  };
  const replacePreserving=(node,html)=>{
    if(!node)return;
    const open=[...node.querySelectorAll('details[open][data-cm-expand]')].map(el=>el.dataset.cmExpand);
    const fields=[...node.querySelectorAll('[data-cm-preserve]')].map(el=>[el.id,el.value]);
    const focusId=node.contains(document.activeElement)?document.activeElement?.id:'';
    node.innerHTML=html;
    node.querySelectorAll('details[data-cm-expand]').forEach(el=>{if(open.includes(el.dataset.cmExpand))el.open=true;});
    for(const [id,value] of fields){const field=document.getElementById(id);if(field&&node.contains(field))field.value=value;}
    if(focusId)document.getElementById(focusId)?.focus({preventScroll:true});
    node.querySelectorAll('.cm-comments').forEach(el=>Q.communityToggle({target:el}));
  };
  const refresh=()=>{
    replacePreserving(document.getElementById('cm-feed'),feedHTML());
    const single=document.getElementById('cm-single-post');
    if(single){const post=S.getPost((Q.currentPath||renderedPath).split('/').pop());if(post)replacePreserving(single,postCard(post,true,!!post.articleId));else{Q.navigate('/comunidad');return;}}
    const results=document.getElementById('cm-account-results');if(results&&!results.hidden)replacePreserving(results,managementHTML());
    const activity=document.getElementById('cm-account-activity');if(activity)activity.innerHTML=activityHTML();
    const stats=S.stats(),keys={publicaciones:'posts',comentarios:'comments',participaciones:'participations'};
    document.querySelectorAll('[data-cm-stat]').forEach(node=>{node.textContent=`${stats[keys[node.dataset.cmStat]]} ${node.dataset.cmStat==='participaciones'?'borradores':node.dataset.cmStat}`;});
    document.querySelectorAll('[data-community-category]').forEach(node=>node.setAttribute('aria-pressed',String(node.dataset.communityCategory===view.category)));
    const count=document.querySelector('[data-cm-profile-count]');if(count){const id=renderedPath.split('/').pop();count.textContent=String(S.posts().filter(p=>p.author===(id==='mi-perfil'?'self':id)).length);}
  };
  const updatePhoto=form=>{
    const image=photos.get(form.id)?.image,preview=form.querySelector('[data-cm-photo-preview]'),alt=form.querySelector('[data-cm-alt]');
    if(preview)preview.innerHTML=image?photoPreview(image):'';
    if(alt){alt.hidden=!image;alt.querySelector('input').required=!!image;}
  };
  const deletePrompt=(kind,id)=>{
    pendingDelete={kind,id};
    openDialog('Eliminar '+({post:'publicación',comment:'comentario',participation:'borrador'}[kind]),`<p>Se quitará ${kind==='post'?'esta publicación y sus comentarios':kind==='comment'?'este comentario':'este borrador'} de tu prueba local.</p><div class="cm-dialog-actions"><button type="button" class="pill-button" data-community-confirm-delete>Eliminar</button><button type="button" class="cm-text-link" data-dialog-close>Conservar</button></div><p class="cm-form-error" id="cm-delete-error" role="alert" hidden></p>`);
  };
  Q.communityStateChanged=refresh;
  Q.communityUnmount=()=>{clearTimeout(searchTimer);photoSequence++;for(const state of photos.values()){state.reading=false;state.token=photoSequence;}};
  Q.communityToggle=event=>{
    const details=event.target;if(!details.matches?.('.cm-comments'))return;
    const id=details.id.slice('cm-comments-'.length);document.querySelector(`[data-community-comment-toggle="${id}"]`)?.setAttribute('aria-expanded',String(details.open));
  };
  Q.communityClick=event=>{
    const target=event.target;
    if(target.id==='cm-dialog'){const box=target.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)target.close();return true;}
    if(target.closest('[data-community-login]')){requireMember();return true;}
    const readerComments=target.closest('[data-community-reader-comments]');
    if(readerComments){const details=document.getElementById('cm-comments-'+readerComments.dataset.communityReaderComments);if(details){details.open=true;Q.communityToggle({target:details});details.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});details.querySelector('textarea')?.focus({preventScroll:true});}return true;}
    const category=target.closest('[data-community-category]');
    if(category){view.category=category.dataset.communityCategory;view.limit=4;refresh();return true;}
    const tag=target.closest('[data-community-tag]');
    if(tag){view.query=tag.dataset.communityTag;view.category='todos';view.limit=4;if(Q.currentPath!=='/comunidad')Q.navigate('/comunidad');else{const field=document.getElementById('cm-search');if(field)field.value=view.query;const options=document.querySelector('.cm-wall-options');if(options)options.open=true;refresh();}return true;}
    if(target.closest('[data-community-clear-search]')){view.query='';const field=document.getElementById('cm-search');if(field)field.value='';refresh();field?.focus();return true;}
    if(target.closest('[data-community-more]')){view.limit+=4;refresh();return true;}
    const like=target.closest('[data-community-like]'),save=target.closest('[data-community-save]');
    if(like||save){if(!requireMember())return true;const button=like||save,id=like?button.dataset.communityLike:button.dataset.communitySave;const result=S.toggle(like?'liked':'saved',id);if(!result.ok)Q.toast(result.error);else document.querySelector(`[${like?'data-community-like':'data-community-save'}="${id}"]`)?.focus({preventScroll:true});return true;}
    const comments=target.closest('[data-community-comment-toggle]');
    if(comments){const details=document.getElementById('cm-comments-'+comments.dataset.communityCommentToggle);if(details){details.open=!details.open;comments.setAttribute('aria-expanded',String(details.open));if(details.open)details.querySelector('textarea')?.focus({preventScroll:true});}return true;}
    const manage=target.closest('[data-community-manage]');
    if(manage){view.manage=manage.dataset.communityManage;const results=document.getElementById('cm-account-results');results.innerHTML=managementHTML();results.hidden=false;document.querySelectorAll('[data-community-manage]').forEach(button=>button.setAttribute('aria-expanded',String(button===manage)));results.focus({preventScroll:true});results.scrollIntoView({block:'start',behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});return true;}
    const edit=target.closest('[data-community-edit-post]');
    if(edit){if(!requireMember())return true;const post=S.getPost(edit.dataset.communityEditPost);if(post?.author!=='self')return true;photos.set('cm-edit-post',{image:post.image||null,reading:false,token:++photoSequence});openDialog('Editar publicación',postForm('cm-edit-post',post));return true;}
    const removePhoto=target.closest('[data-community-remove-photo]');
    if(removePhoto){const form=removePhoto.closest('form');photos.set(form.id,{image:null,reading:false,token:++photoSequence});form.elements.namedItem('photo').value='';form.elements.namedItem('alt').value='';updatePhoto(form);formError(form,'');return true;}
    const removePost=target.closest('[data-community-delete-post]'),removeComment=target.closest('[data-community-delete-comment]'),removeParticipation=target.closest('[data-community-delete-participation]');
    if(removePost||removeComment||removeParticipation){if(!requireMember())return true;deletePrompt(removePost?'post':removeComment?'comment':'participation',removePost?.dataset.communityDeletePost||removeComment?.dataset.communityDeleteComment||removeParticipation.dataset.communityDeleteParticipation);return true;}
    if(target.closest('[data-community-confirm-delete]')){if(!pendingDelete)return true;const action={post:S.deletePost,comment:S.deleteComment,participation:S.deleteParticipation}[pendingDelete.kind],result=action(pendingDelete.id);if(result.ok){pendingDelete=null;closeDialog();Q.toast('Cambio guardado en este navegador.');}else{const error=document.getElementById('cm-delete-error');if(error){error.textContent=result.error;error.hidden=false;}}return true;}
    const share=target.closest('[data-community-share]');
    if(share){const path=Q.url(postPath(share.dataset.communityShare));let url=path;try{if(location.href)url=new URL(path,location.href).href;}catch{}
      openDialog('Enlace de la publicación',`<label for="cm-share-url">Enlace a esta vista<input id="cm-share-url" readonly value="${E(url)}"></label><p class="cm-small">${S.getPost(share.dataset.communityShare)?.official?'Este enlace abre el artículo oficial de Qimera.':'Los aportes propios están guardados en este navegador. El enlace no transfiere su contenido a otra persona.'}</p><button type="button" class="pill-button" data-community-copy>Copiar enlace</button><p id="cm-copy-result" role="status"></p>`);return true;
    }
    if(target.closest('[data-community-copy]')){const field=document.getElementById('cm-share-url'),result=document.getElementById('cm-copy-result');if(typeof navigator!=='undefined'&&navigator.clipboard&&window.isSecureContext){navigator.clipboard.writeText(field.value).then(()=>{if(result.isConnected)result.textContent='Enlace copiado.';}).catch(()=>{field.focus();field.select();result.textContent='Copia el enlace seleccionado con Ctrl+C.';});}else{field.focus();field.select();result.textContent='Copia el enlace seleccionado con Ctrl+C.';}return true;}
    return false;
  };
  Q.communityInput=event=>{
    if(event.target.id==='cm-search'){view.query=event.target.value.slice(0,80);view.limit=4;clearTimeout(searchTimer);searchTimer=setTimeout(refresh,140);}
    const form=event.target.closest?.('#cm-compose');if(form&&['text','category','link','alt'].includes(event.target.name))draft[event.target.name]=event.target.value;
  };
  Q.communityChange=event=>{
    const input=event.target;
    if(input.id==='cm-sort'){view.sort=input.value;refresh();return;}
    if(input.closest?.('#cm-compose')&&input.name==='category')draft.category=input.value;
    if(!input.matches?.('[data-community-photo]'))return;
    const form=input.closest('form'),old=photos.get(form.id)||{image:null},state={...old,reading:false,token:++photoSequence},file=input.files?.[0];photos.set(form.id,state);formError(form,'');
    if(!file)return;
    if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>1048576){input.value='';formError(form,'Selecciona una imagen JPG, PNG o WebP de hasta 1 MB.');return;}
    state.reading=true;
    const token=state.token,reader=new FileReader(),current=()=>photos.get(form.id)?.token===token&&input.isConnected;
    const failed=()=>{if(!current())return;state.reading=false;input.value='';updatePhoto(form);formError(form,'No se pudo leer esta imagen. La selección anterior se conserva.');};
    reader.onload=()=>{
      if(!current())return;const value=String(reader.result||'');if(!S.photoOK(value)){failed();return;}
      const image=new Image();image.onload=()=>{if(!current())return;if(!image.naturalWidth||image.naturalWidth*image.naturalHeight>24000000){failed();return;}state.image={src:value,alt:form.elements.namedItem('alt').value};state.reading=false;updatePhoto(form);};image.onerror=failed;image.src=value;
    };reader.onerror=failed;reader.readAsDataURL(file);
  };
  Q.communitySubmit=event=>{
    const form=event.target,isPost=form.matches?.('[data-community-post-form]'),comment=form.dataset?.communityCommentForm,editComment=form.dataset?.communityCommentEdit,participation=form.id==='cm-participation-form';
    if(!isPost&&!comment&&!editComment&&!participation)return false;
    event.preventDefault();if(!requireMember())return true;const options=form.querySelector('[data-cm-compose-options]');if(options)options.open=true;if(!form.reportValidity())return true;
    formError(form,'');const data=new FormData(form);let result;
    if(isPost){
      const photo=photos.get(form.id);if(photo?.reading){formError(form,'Espera a que termine de cargar la imagen.');return true;}
      const values={text:data.get('text'),category:data.get('category'),link:data.get('link'),...(photo?.image?{image:{src:photo.image.src,alt:data.get('alt')}}:{})};
      result=form.dataset.editPost?S.updatePost(form.dataset.editPost,values):S.addPost(values);
      if(result.ok){if(form.dataset.editPost)closeDialog();else{draft.text='';draft.link='';draft.alt='';draft.category='looks';photos.set(form.id,{image:null,reading:false,token:++photoSequence});for(const name of ['text','link','alt'])form.elements.namedItem(name).value='';form.elements.namedItem('photo').value='';form.elements.namedItem('category').value='looks';updatePhoto(form);view.category='todos';view.query='';view.sort='recent';view.limit=4;const search=document.getElementById('cm-search');if(search)search.value='';const sort=document.getElementById('cm-sort');if(sort)sort.value='recent';refresh();document.getElementById('cm-post-'+result.id)?.scrollIntoView({block:'nearest',behavior:'instant'});}}
    }else if(comment||editComment){result=comment?S.addComment(comment,data.get('comment')):S.updateComment(editComment,data.get('comment'));if(result.ok){const live=document.getElementById(form.id);if(comment)live?.reset();else{const disclosure=live?.closest('details');if(disclosure)disclosure.open=false;}}}
    else{result=S.saveParticipation({title:data.get('title'),text:data.get('text'),link:data.get('link')});if(result.ok)form.reset();}
    if(result.ok&&options&&form.id==='cm-compose')options.open=false;
    if(!result.ok)formError(form,result.error);else Q.toast(participation?'Propuesta guardada como borrador. No se ha enviado.':'Cambio guardado en este navegador.');return true;
  };
})();
