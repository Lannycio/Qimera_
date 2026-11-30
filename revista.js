/* La Revista: contenido y lector propios, sin alterar la composición de Inicio. */
(() => {
  'use strict';
  const Q=window.Qimera;
  const D=Q.magazineData;
  const esc=Q.escape;
  const button=(text,attributes='',cls='')=>'<button type="button" class="pill-button '+cls+'" '+attributes+'>'+text+'</button>';
  const back=()=>'<button type="button" class="back-link" data-back="/revista">Volver a La Revista</button>';
  const tag=text=>'<span class="mag-paper-tag">'+text+'</span>';
  const magazineNavigation=()=>'<nav class="mag-section-nav" aria-label="Explorar La Revista"><span>En esta edición</span>'+button('Leer revista','data-open-page="1"','mag-nav-read')+'<a data-route href="'+Q.url('/revista/entrevistas')+'">Entrevistas</a><a data-route href="'+Q.url('/revista/backstage')+'">Backstage</a>'+button('Archivo','data-mag-scroll="archivo-revista"')+'</nav>';
  const backstageNavigation=()=>'<nav class="mag-section-nav" aria-label="Explorar el backstage"><span>En esta página</span>'+button('Entre tomas','data-mag-scroll="backstage-gallery"')+button('Proceso creativo','data-mag-scroll="proceso-creativo"')+button('Objetos Preciados','data-mag-scroll="objetos-preciados"')+'</nav>';
  const subscribe=()=>Q.linkButton('Ver suscripción','/suscripcion');
  const access=()=>Q.plan().subscribed;
  Q.magazineCanRead=index=>Number.isInteger(index)&&index>=0&&index<D.pages.length&&(index<D.sampleCount||access());
  Q.magazineSpread=(index,single=false)=>{
    const i=Math.max(0,Math.min(D.pages.length-1,Math.trunc(Number(index))||0));
    if(single||i===0||i===D.pages.length-1)return [i];
    const left=i%2?i:i-1;
    return [left,left+1].filter(n=>n<D.pages.length);
  };
  Q.magazineStep=(index,direction,single=false)=>{
    const spread=Q.magazineSpread(index,single);
    return direction>0?Math.min(D.pages.length-1,spread.at(-1)+1):Math.max(0,spread[0]-(single||spread[0]===1?1:2));
  };
  Q.readerState={open:false,page:1,zoom:100,indexOpen:false};
  Q.magazineTurnPlan=(index,direction,single=false)=>{
    const dir=direction>0?1:-1,before=[...Q.magazineSpread(index,single)],target=Q.magazineStep(index,dir,single);
    if(target===before[0])return null;
    const after=[...Q.magazineSpread(target,single)],paired=before.length===2||after.length===2;
    return {direction:dir,before,after,target,viewPages:paired?2:1,front:dir>0?before.at(-1):before[0],back:paired?(dir>0?after[0]:after.at(-1)):null,
      under:paired?(dir>0?[before.length===2?before[0]:null,after.length===2?after[1]:null]:[after.length===2?after[0]:null,before.length===2?before[1]:null]):[after[0]],
      shiftFrom:paired&&before.length===1?(dir>0?-.5:.5):0,shiftTo:paired&&after.length===1?(dir>0?.5:-.5):0};
  };
  Q.magazineFitWidth=(width,height,pageCount=2)=>Math.floor(Math.max(0,Math.min(Number(width)||0,(Number(height)||0)*595/842*(pageCount===1?1:2))));
  // One crease divides two complete page faces. Neither face is sampled in strips.
  Q.magazinePageFold=(progress,width,height,lift=0)=>{
    const p=Math.max(0,Math.min(1,progress)),wave=Math.sin(Math.PI*p);
    const corner={x:width*(1-2*p),y:height-height*Math.max(.04,Math.min(.32,.14+lift))*wave};
    const midpoint={x:(width+corner.x)/2,y:(height+corner.y)/2};
    const dx=width-corner.x,dy=height-corner.y,length=Math.hypot(dx,dy);
    const normal=length>1e-7?{x:dx/length,y:dy/length}:{x:1,y:0};
    const distance=point=>(point.x-midpoint.x)*normal.x+(point.y-midpoint.y)*normal.y;
    const rectangle=[{x:0,y:0},{x:width,y:0},{x:width,y:height},{x:0,y:height}];
    const clip=sign=>{
      const polygon=[];
      for(let i=0;i<rectangle.length;i++){
        const a=rectangle[i],b=rectangle[(i+1)%rectangle.length],da=distance(a)*sign,db=distance(b)*sign;
        if(da<=0)polygon.push(a);
        if((da<0&&db>0)||(da>0&&db<0)){
          const t=da/(da-db);polygon.push({x:a.x+(b.x-a.x)*t,y:a.y+(b.y-a.y)*t});
        }
      }
      return polygon;
    };
    const dot=normal.x*midpoint.x+normal.y*midpoint.y;
    const matrix={a:1-2*normal.x*normal.x,b:-2*normal.x*normal.y,c:-2*normal.x*normal.y,d:1-2*normal.y*normal.y,e:2*normal.x*dot,f:2*normal.y*dot};
    const reflect=point=>({x:matrix.a*point.x+matrix.c*point.y+matrix.e,y:matrix.b*point.x+matrix.d*point.y+matrix.f});
    const front=p===0?rectangle:clip(1),folded=p===0?[]:clip(-1);
    return {front,folded,back:folded.map(reflect),matrix,normal,midpoint,corner,wave};
  };
  Q.magazineViewportHeight=(screenHeight,controlsHeight)=>Math.max(140,Math.min(690,Math.floor((Number(screenHeight)||0)-(Number(controlsHeight)||0)-32)));
  let dispose=()=>{};
  Q.unmountMagazine=()=>dispose();
  const locked=(title='Exclusivo Qimera',body='Suscríbete para seguir explorando esta edición.')=>'<div class="mag-access"><span class="mag-lock">'+Q.icon('lock',28)+'</span><h3>'+title+'</h3><p>'+body+'</p>'+subscribe()+'</div>';
  const chapterTitle=index=>D.chapters.filter(c=>c.page<=index).at(-1)?.title||'Portada';
  const pageLabel=index=>D.pages[index]?.label||'Página';
  const pageContent=index=>index===null?'':Q.magazineCanRead(index)?'<img src="'+D.pages[index].image+'" alt="'+esc(pageLabel(index))+'" width="1591" height="2253" draggable="false">':locked('Exclusivo Qimera',chapterTitle(index));
  Q.magazineLeafHTML=index=>'<div class="reader-leaf'+(Q.magazineCanRead(index)?'':' reader-leaf-locked')+'">'+pageContent(index)+'</div>';
  const readerHTML=()=>'<section class="reader-shell" id="revista-reader" aria-label="Lector de Qimera número cero" '+(Q.readerState.open?'':'hidden')+'>'+
    '<div class="reader-top"><strong>Qimera#00 <span>· Identidad en movimiento</span></strong>'+button('Cerrar revista','data-reader="close"','reader-close')+'</div>'+
    '<div class="reader-viewport" tabindex="0" aria-label="Páginas de la revista. Usa las teclas izquierda y derecha para pasar de página."><div class="reader-book"></div></div>'+
    '<div class="reader-controls"><div class="reader-pagination">'+button('Anterior','data-reader="previous"')+'<span class="reader-counter" role="status" aria-live="polite"></span>'+button('Siguiente','data-reader="next"')+'</div>'+
    '<div class="reader-tools">'+button('Índice','data-reader="index" aria-controls="reader-index" aria-expanded="false"')+'<label for="reader-zoom">Zoom <select id="reader-zoom"><option value="100">100%</option><option value="125">125%</option><option value="150">150%</option><option value="200">200%</option></select></label>'+button('Pantalla completa','data-reader="fullscreen"')+'</div></div>'+
    '<nav class="reader-index" id="reader-index" aria-label="Índice de la edición" hidden></nav><p class="reader-hint">Arrastra una esquina para pasar de página. También puedes usar el teclado.</p></section>';
  const preview=()=>'<section class="mag-preview" aria-labelledby="preview-title"><div class="mag-panel-bar"><h2 id="preview-title">'+Q.icon('folder',28)+' Vista previa de la revista</h2>'+tag('Muestra gratuita')+'</div><div class="mag-preview-track">'+
    [0,3,4,5,15,33].map(n=>'<button type="button" class="mag-mini-page '+(n<D.sampleCount?'':'is-locked')+'" data-open-page="'+n+'" aria-label="'+esc(n<D.sampleCount?'Leer '+pageLabel(n):'Ver acceso a '+chapterTitle(n))+'">'+(n<D.sampleCount?'<img src="'+D.pages[n].thumb+'" width="260" height="368" alt="'+esc(pageLabel(n))+'" loading="lazy">':'<span class="mini-lock">'+Q.icon('lock',27)+'<b>Exclusivo<br>Qimera</b></span>')+'</button>').join('')+
    '</div><div class="mag-preview-foot"><p>Abre una selección de páginas de Qimera#00.</p>'+subscribe()+'</div></section>';
  Q.magazinePage=()=>'<div class="revista-page">'+magazineNavigation()+
    '<section class="magazine-stage '+(Q.readerState.open?'is-reading':'')+'" aria-labelledby="revista-title"><div class="magazine-side mag-title-side"><span class="mag-edition">Qimera#00</span><div class="mag-title-lockup"><h1 id="revista-title"><span>La</span><br>Revista</h1>'+Q.star('mag-title-star')+'</div><p class="mag-cutout">Moda, arte, identidad<br>y comunidad.</p><div class="mag-side-portrait"><img class="mag-side-photo" src="assets/editorial-duo.webp" alt="Fotografía editorial de Qimera" width="400" height="500"><span class="checker-tape mag-photo-tape" aria-hidden="true"></span><span class="mag-photo-heart" aria-hidden="true">'+Q.icon('heart',40)+'</span></div></div>'+
    '<div class="mag-cover-area" '+(Q.readerState.open?'hidden':'')+'><div class="mag-cover-stack"><img class="mag-back-sheet" src="'+D.pages[3].thumb+'" alt="" width="260" height="368"><button type="button" class="mag-cover-button" data-open-page="1" aria-label="Abrir Qimera número cero"><img src="'+D.pages[0].image+'" alt="Portada original de Qimera número cero" width="600" height="849"></button>'+Q.star('mag-cover-star')+'</div>'+button('Leer revista','data-open-page="1"','mag-read-button')+'</div>'+
    '<div class="magazine-side mag-intro-side"><div class="mag-intro-ornament" aria-hidden="true"><span class="mag-ornament-stamp"><img src="assets/qimera-simbolo.png" alt="" width="120" height="120"></span><img class="mag-ornament-bow" src="assets/entrevistas/lazo-rosa.jpg" alt="" width="155" height="103"><span class="checker-tape mag-ornament-tape"></span>'+Q.doodle('sparkles','mag-ornament-sparkles')+'</div><h2 class="mag-cutout">Identidad<br>en movimiento</h2><p>Nuestra primera edición explora la moda como expresión, la identidad y las comunidades que la construyen.</p><span class="checker-tape" aria-hidden="true"></span>'+Q.star('mag-intro-star')+'</div>'+readerHTML()+'</section>'+
    '<div class="magazine-content">'+preview()+
    '<section class="mag-features" aria-label="Más allá de las páginas"><article class="mag-feature mag-feature-interviews"><div><h2 class="mag-cutout">Entrevistas</h2><p>Conversaciones con las marcas y voces de esta edición.</p>'+Q.linkButton('Ver entrevistas','/revista/entrevistas')+'</div><img src="assets/editorial-malvidal.webp" alt="Fotografía editorial de Malvidal" width="420" height="500" loading="lazy">'+Q.star('mag-feature-star')+'</article>'+
    '<article class="mag-feature mag-feature-backstage"><div><h2 class="mag-cutout">Backstage</h2><p>El detrás de escena, la inspiración y los secretos de nuestra edición.</p>'+Q.linkButton('Ver backstage','/revista/backstage')+'</div><img src="'+D.backstage[2].thumb+'" alt="Preparación de la sesión de Qimera" width="600" height="400" loading="lazy"></article></section>'+
    '<section class="mag-brands"><div class="mag-panel-bar"><h2>'+Q.icon('folder',28)+' Colaboradores de esta edición</h2></div><div class="mag-brand-list">'+D.interviews.map((a,i)=>'<a data-route href="'+Q.url('/revista/entrevistas')+'" style="--paper-rotation:'+(i%2?2:-2)+'deg"><strong>'+esc(a.name)+'</strong><span>'+esc(a.role||'Marca · Entrevista')+'</span></a>').join('')+'</div><ul class="mag-credit-team" aria-label="Equipo y funciones de esta edición">'+D.credits.people.map(person=>'<li><strong>'+esc(person.name)+'</strong><span>'+person.roles.map(esc).join(' · ')+'</span></li>').join('')+'</ul></section>'+
    '<section class="mag-archive" id="archivo-revista" aria-labelledby="archive-title"><div class="mag-archive-current-group"><div class="mag-archive-copy"><h2 id="archive-title" class="mag-cutout">Más ediciones</h2><p>El archivo de Qimera empieza aquí.</p></div><button class="archive-current" type="button" data-open-page="1"><img src="'+D.pages[0].thumb+'" alt="Abrir la primera edición" width="260" height="368" loading="lazy"><span class="archive-caption"><strong>Qimera#00</strong><span>Primera edición</span></span></button></div><div class="archive-next">'+Q.star()+'<strong>La historia continúa.</strong><p>Las próximas ediciones encontrarán su lugar aquí.</p></div></section>'+
    '</div><section class="mag-join"><div class="mag-join-inner"><h2>¡Suscríbete<br>a la Revista!</h2><div class="mag-join-copy"><p>La edición completa, entrevistas y backstage en un mismo lugar.</p>'+subscribe()+'</div></div><div class="mag-join-ornaments" aria-hidden="true">'+Q.doodle('sparkles','mag-join-sparkles')+Q.star('mag-join-star')+Q.star('mag-join-star mag-join-star-small')+'<span class="mag-join-heart">'+Q.icon('heart',42)+'</span><span class="checker-tape mag-join-tape"></span></div></section></div>';
  const interviewCard=a=>a.pending?'<article class="interview-card interview-card-pending"><img src="assets/qimera-simbolo.png" alt="" width="600" height="700" loading="lazy"><span><strong>'+esc(a.name)+'</strong><small>Entrevista</small></span><span class="interview-card-action">Próximamente</span></article>':'<button type="button" class="interview-card" data-interview="'+a.id+'"><img src="'+a.image+'" alt="Editorial de '+esc(a.name)+'" width="600" height="700" loading="lazy"><span><strong>'+esc(a.name)+'</strong><small>'+esc(a.title)+'</small></span><span class="interview-card-action">Leer entrevista</span></button>';
  Q.interviewsPage=()=>'<div class="revista-subpage interviews-page">'+back()+'<header class="mag-subhead"><div><span class="mag-edition">La Revista · Qimera#00</span><h1>Entrevistas</h1><p class="mag-cutout">Conversaciones con artistas, diseñadores<br>y voces de la comunidad creativa.</p></div>'+Q.eye('mag-subhead-eye')+'</header>'+
    '<section class="interview-feature"><div class="interview-feature-photo"><img src="assets/editorial-babyangel.webp" alt="Editorial de BabyAngel" width="600" height="700">'+tag('Entrevista de esta edición')+'</div><div class="interview-feature-copy">'+tag(access()?'Tu acceso está activo':'Exclusivo Qimera')+'<span>Entrevista a</span><h2>BabyAngel</h2><p>La perseverancia es el camino a los sueños.</p>'+button('Leer entrevista','data-interview="babyangel"')+(access()?'':'<p class="mag-access-note">'+Q.icon('lock',18)+' Entrevistas completas para suscriptores.</p>')+'</div>'+Q.star('interview-feature-star')+'</section>'+
    '<section class="interviews-list"><h2 class="mag-cutout">Más entrevistas</h2><div class="interviews-grid">'+D.interviews.slice(1).map(interviewCard).join('')+'</div></section><div id="interview-detail"></div><section class="mag-crosslink"><p>¿Quieres seguir explorando el proceso?</p>'+Q.linkButton('Entrar al backstage','/revista/backstage')+'</section></div>';
  const galleryCard=(photo,index)=>'<button type="button" class="backstage-tile" data-gallery="'+index+'" aria-label="Ampliar fotografía '+(index+1)+' del backstage"><img src="'+photo.thumb+'" alt="'+esc(photo.alt)+'" width="600" height="600" loading="lazy"><span>Ver foto</span></button>';
  const objectCard=(photo,index)=>'<button type="button" class="object-polaroid" data-object="'+index+'" aria-label="Ampliar fotografía '+(index+1)+' de Objetos Preciados" style="--rotation:'+[-5,3,-2,5,-3,2][index%6]+'deg"><img src="'+photo.thumb+'" alt="Retrato del equipo con un objeto personal, fotografía '+(index+1)+'" width="600" height="700" loading="lazy"></button>';
  Q.backstagePage=()=>'<div class="revista-subpage backstage-page">'+back()+backstageNavigation()+'<header class="backstage-hero"><div><span class="mag-edition">La Revista · Qimera#00</span><h1>Backstage</h1><p class="mag-cutout">El detrás de escena de Qimera.</p><p>El detrás de escena, la inspiración y los secretos de nuestra edición.</p><button type="button" class="pill-button" data-mag-scroll="proceso-creativo">Explorar el proceso</button></div><div class="backstage-hero-photos"><img src="'+D.backstage[0].thumb+'" alt="'+esc(D.backstage[0].alt)+'" width="600" height="700"><img src="'+D.backstage[2].thumb+'" alt="'+esc(D.backstage[2].alt)+'" width="600" height="400"><span class="checker-tape" aria-hidden="true"></span></div>'+Q.eye('backstage-eye')+'</header>'+
    '<section class="backstage-gallery-section" id="backstage-gallery" aria-labelledby="gallery-title"><div class="mag-section-heading"><h2 id="gallery-title" class="mag-cutout">Entre tomas</h2><span>'+ (access()?'28 fotografías de la sesión':'Una mirada al detrás de escena')+'</span></div>'+
    (access()?'':'<div class="backstage-gate"><img src="'+D.backstage[1].thumb+'" alt="" width="600" height="400">'+locked('Contenido exclusivo','Accede a las fotografías y al material completo del proceso.')+'</div>')+
    '<div class="backstage-gallery">'+D.backstage.slice(0,access()?D.backstage.length:2).map(galleryCard).join('')+'</div></section>'+
    '<section class="creative-process" id="proceso-creativo" aria-labelledby="process-title"><div class="mag-section-heading"><h2 class="mag-cutout" id="process-title">Proceso creativo</h2><p>El detrás de escena, la inspiración y los secretos de nuestra edición.</p></div><div class="process-grid">'+
    [[2,'Vestuario','Las prendas, texturas y combinaciones de la sesión.'],[7,'Maquillaje','Los detalles y la preparación antes de cada fotografía.'],[22,'Fotografía','Luces, pruebas y miradas detrás de cámara.']].map(([n,title,body])=>'<article><img src="'+D.backstage[n].thumb+'" alt="'+esc(D.backstage[n].alt)+'" width="600" height="400" loading="lazy"><h3>'+title+'</h3><p>'+body+'</p></article>').join('')+'</div></section>'+
    '<section class="precious-objects" id="objetos-preciados" aria-labelledby="objects-title"><div class="mag-section-heading"><div>'+tag('Moodboard colectivo')+'<h2 class="mag-cutout" id="objects-title">Objetos Preciados</h2></div><p>Cada integrante del equipo nos comparte un objeto clave que inspiró su trabajo en Qimera#00.</p></div>'+
    (access()?'<div class="objects-board">'+D.objects.map(objectCard).join('')+Q.star('objects-star')+'<span class="checker-tape objects-tape" aria-hidden="true"></span></div>':'<div class="objects-preview"><div class="objects-preview-photos" aria-hidden="true">'+D.objects.slice(0,3).map(p=>'<img src="'+p.thumb+'" alt="" width="600" height="700" loading="lazy">').join('')+'</div>'+locked('Objetos con historia','Descubre el moodboard completo junto al equipo de esta edición.')+'</div>')+
    '</section><section class="mag-crosslink"><p>Las historias siguen en las páginas.</p>'+Q.linkButton('Volver a La Revista','/revista')+'</section></div>';
  const dialogHTML=(title,body)=>'<div class="dialog-head"><h2 id="mag-dialog-title">'+esc(title)+'</h2><button type="button" class="icon-button" data-dialog-close aria-label="Cerrar fotografía" autofocus>'+Q.icon('close')+'</button></div><div class="dialog-body mag-lightbox">'+body+'</div>';
  let activePhoto=null;
  const showPhoto=(kind,index)=>{
    const list=kind==='object'?D.objects:kind==='interview'?D.pages:D.backstage;
    const p=list[index];
    if(!p)return;
    if(kind==='interview'&&!Q.magazineCanRead(index))return;
    if((kind==='object'||kind==='gallery'&&index>1)&&!access())return;
    activePhoto={kind,index};
    const dialog=document.getElementById('info-dialog');
    const title=kind==='object'?'Objetos Preciados':kind==='interview'?p.label:'Backstage · Fotografía '+(index+1);
    const alt=kind==='object'?'Integrante del equipo con su objeto personal':p.alt||p.label;
    const navigation=kind==='interview'?'':'<div class="mag-lightbox-navigation">'+button('Anterior','data-photo-step="-1"')+'<span>'+(index+1)+' / '+list.length+'</span>'+button('Siguiente','data-photo-step="1"')+'</div>';
    document.getElementById('info-content').innerHTML=dialogHTML(title,'<img class="mag-lightbox-photo" src="'+p.image+'" alt="'+esc(alt)+'" width="1600" height="2200">'+navigation);
    dialog.classList.add('mag-photo-dialog');dialog.setAttribute('aria-labelledby','mag-dialog-title');
    if(!dialog.open)dialog.showModal();
    dialog.querySelector('[data-dialog-close]').focus();
  };
  const showInterview=id=>{
    const a=D.interviews.find(item=>item.id===id);if(!a||a.pending)return;
    const detail=document.getElementById('interview-detail');if(!detail)return;
    detail.innerHTML='<article class="interview-detail" tabindex="-1"><div class="interview-detail-head"><div><span>Qimera#00 · Entrevista</span><h2>'+esc(a.name)+'</h2><p>'+esc(a.title)+'</p></div>'+button('Cerrar entrevista','data-close-interview')+'</div>'+
      (access()?'<p class="interview-reading-hint">Lee las páginas originales. Toca una página para ampliarla.</p><div class="interview-pages">'+a.pages.map(n=>'<button type="button" data-interview-page="'+n+'" aria-label="Ampliar '+esc(pageLabel(n))+'"><img src="'+D.pages[n].image+'" alt="'+esc(a.name+', '+pageLabel(n))+'" width="1591" height="2253" loading="lazy"></button>').join('')+'</div>':locked('Esta conversación continúa para suscriptores','Conoce todas las voces e historias de Qimera#00.'))+'</article>';
    detail.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});
    detail.querySelector('article').focus({preventScroll:true});
  };
  Q.initMagazine=()=>{
    dispose();
    const root=document.querySelector('.revista-page,.revista-subpage');
    if(!root){dispose=()=>{};return;}
    const controller=new AbortController(),signal=controller.signal;
    const media=window.matchMedia('(max-width: 700px)');
    const S=Q.readerState,shell=root.querySelector('.reader-shell'),stage=root.querySelector('.magazine-stage');
    let drag=null,lastDrag=0,fitFrame=0,flip=null,turnFrame=0,turnToken=0,loadingTurn=false;
    const reduced=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const book=()=>shell?.querySelector('.reader-book');
    const fitReader=()=>{
      fitFrame=0;
      if(!shell||!S.open)return;
      const viewport=shell.querySelector('.reader-viewport');
      const top=shell.querySelector('.reader-top');
      shell.style.setProperty('--reader-menu-top',(top.offsetHeight+8)+'px');
      if(document.fullscreenElement===shell||shell.classList.contains('is-expanded')){
        viewport.style.removeProperty('height');
      }else{
        const shellStyle=getComputedStyle(shell);
        const borders=parseFloat(shellStyle.borderTopWidth)+parseFloat(shellStyle.borderBottomWidth);
        const controlsHeight=[top,shell.querySelector('.reader-controls'),shell.querySelector('.reader-hint')].reduce((total,el)=>total+el.offsetHeight,0)+borders;
        const desired=Q.magazineViewportHeight(window.innerHeight,controlsHeight)+'px';
        if(viewport.style.height!==desired)viewport.style.height=desired;
      }
      const style=getComputedStyle(viewport);
      const width=viewport.clientWidth-parseFloat(style.paddingLeft)-parseFloat(style.paddingRight);
      const height=viewport.clientHeight-parseFloat(style.paddingTop)-parseFloat(style.paddingBottom);
      const fit=Q.magazineFitWidth(width,height,book().querySelectorAll('.reader-leaf').length);
      if(fit>0)book().style.setProperty('--reader-fit-width',fit+'px');
    };
    const scheduleFit=()=>{if(!fitFrame)fitFrame=requestAnimationFrame(fitReader);};
    const updateReader=()=>{
      if(!shell)return;
      const spread=Q.magazineSpread(S.page,media.matches);
      S.page=spread[0];
      shell.hidden=!S.open;stage.classList.toggle('is-reading',S.open);
      root.querySelector('.mag-cover-area').hidden=S.open;
      if(!S.open)return;
      const b=book();b.className='reader-book'+(spread.length===1?' is-single':'');b.style.setProperty('--zoom',S.zoom/100);
      b.innerHTML=spread.map(Q.magazineLeafHTML).join('')+
        (S.page>0?'<button type="button" class="reader-corner reader-corner-prev" data-reader-corner="-1" aria-label="Pasar a la página anterior"></button>':'')+
        (spread.at(-1)<D.pages.length-1?'<button type="button" class="reader-corner reader-corner-next" data-reader-corner="1" aria-label="Pasar a la página siguiente"></button>':'');
      shell.querySelector('.reader-counter').textContent=spread.map(pageLabel).join(' · ');
      shell.querySelector('[data-reader="previous"]').disabled=S.page===0;
      shell.querySelector('[data-reader="next"]').disabled=spread.at(-1)===D.pages.length-1;
      shell.querySelector('#reader-zoom').value=String(S.zoom);
      const idx=shell.querySelector('.reader-index');idx.hidden=!S.indexOpen;
      shell.querySelector('[data-reader="index"]').setAttribute('aria-expanded',String(S.indexOpen));
      idx.innerHTML=D.chapters.map(c=>'<button type="button" data-index-page="'+c.page+'" '+(chapterTitle(S.page)===c.title?'aria-current="page"':'')+'><span>'+esc(c.title)+'</span><small>'+esc(pageLabel(c.page))+'</small>'+(!Q.magazineCanRead(c.page)?Q.icon('lock',16):'')+'</button>').join('');
      scheduleFit();
    };
    const openAt=(page=1)=>{
      cancelTurn();S.open=true;S.page=page;S.zoom=100;S.indexOpen=false;updateReader();
      shell.classList.add('is-opening');setTimeout(()=>shell.classList.remove('is-opening'),650);
      shell.scrollIntoView({behavior:reduced()?'instant':'smooth',block:'start'});
      shell.querySelector('.reader-viewport').focus({preventScroll:true});
    };
    const turnImages=new Map();
    const preloadTurn=plan=>Promise.allSettled([...new Set([...plan.after,plan.front,plan.back])].filter(Q.magazineCanRead).map(index=>{
      const cached=turnImages.get(index);if(cached?.complete&&cached.naturalWidth)return Promise.resolve();
      const image=new Image();image.src=D.pages[index].image;turnImages.set(index,image);
      return image.decode().then(()=>{if(flip&&!controller.signal.aborted)drawTurn(flip.progress);});
    }));
    const busyTurn=busy=>{
      shell.setAttribute('aria-busy',String(busy));
      if(busy)shell.querySelectorAll('.reader-pagination button').forEach(button=>button.disabled=true);
    };
    const cancelTurn=(restore=false)=>{
      turnToken++;loadingTurn=false;
      if(turnFrame)cancelAnimationFrame(turnFrame);turnFrame=0;
      if(flip){flip.sheet.remove();flip.shadow.remove();flip=null;}
      turnImages.clear();shell?.querySelector('.reader-viewport').classList.remove('is-turning');
      if(shell){book().classList.remove('is-turning');book().style.removeProperty('transform');busyTurn(false);}
      if(restore)updateReader();
    };
    const drawTurn=progress=>{
      if(!flip)return;
      flip.progress=Math.max(0,Math.min(1,progress));
      const {plan,width,height,sheet,shadow,context:ctx,pad,dpr}=flip,p=flip.progress,wave=Math.sin(Math.PI*p);
      const shift=(plan.shiftFrom+(plan.shiftTo-plan.shiftFrom)*p)*width;
      book().style.transform='translateX('+shift+'px)';
      ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,sheet.width,sheet.height);
      ctx.setTransform(dpr,0,0,dpr,pad*dpr,pad*dpr);ctx.imageSmoothingEnabled=true;ctx.imageSmoothingQuality='high';
      const fold=Q.magazinePageFold(p,width,height,flip.lift||0);
      const path=polygon=>{
        ctx.beginPath();if(!polygon.length)return;
        ctx.moveTo(polygon[0].x,polygon[0].y);
        for(let i=1;i<polygon.length;i++)ctx.lineTo(polygon[i].x,polygon[i].y);
        ctx.closePath();
      };
      const face=(index,mirror)=>{
        ctx.save();if(mirror){ctx.translate(width,0);ctx.scale(-1,1);}
        ctx.fillStyle=flip.paper;ctx.fillRect(0,0,width,height);
        const image=index===null?null:Q.magazineCanRead(index)?turnImages.get(index):flip.lockedTexture;
        if(image&&(image.tagName==='CANVAS'||image.complete&&image.naturalWidth>0))ctx.drawImage(image,0,0,width,height);
        ctx.restore();
      };
      const spine=plan.viewPages===2?width:plan.direction>0?0:width;
      ctx.translate(spine,0);ctx.scale(plan.direction,1);
      const {normal:n,midpoint:m,matrix:r}=fold,shadeWidth=Math.max(1,Math.min(38,width*.11)*wave);
      // The front keeps its full texture. A clipped fold reveals the page below.
      if(fold.front.length>2){
        ctx.save();path(fold.front);ctx.clip();face(plan.front,plan.direction<0);
        const shade=ctx.createLinearGradient(m.x-n.x*shadeWidth,m.y-n.y*shadeWidth,m.x,m.y);
        shade.addColorStop(0,'#21212100');shade.addColorStop(1,'rgba(33,33,33,'+wave*.15+')');
        ctx.fillStyle=shade;ctx.fillRect(-width,-pad,width*3,height+pad*2);ctx.restore();
      }
      // Reflect the complete reverse side around the moving diagonal crease.
      if(fold.back.length>2){
        ctx.save();path(fold.back);ctx.shadowColor='rgba(33,33,33,'+wave*.3+')';ctx.shadowBlur=14*wave;ctx.shadowOffsetY=4*wave;
        ctx.fillStyle=flip.paper;ctx.fill();ctx.restore();
        ctx.save();path(fold.back);ctx.clip();ctx.transform(r.a,r.b,r.c,r.d,r.e,r.f);face(plan.back,plan.direction>0);ctx.restore();
        ctx.save();path(fold.back);ctx.clip();
        const shade=ctx.createLinearGradient(m.x,m.y,m.x-n.x*shadeWidth,m.y-n.y*shadeWidth);
        shade.addColorStop(0,'rgba(33,33,33,'+wave*.2+')');shade.addColorStop(.35,'rgba(255,252,235,'+wave*.2+')');shade.addColorStop(1,'#fffceb00');
        ctx.fillStyle=shade;ctx.fillRect(-width,-pad,width*3,height+pad*2);ctx.restore();
      }
      shadow.style.opacity=String(wave*.12);
    };
    const finishTurn=commit=>{
      if(!flip)return;
      const target=flip.plan.target;
      cancelTurn();if(commit)S.page=target;updateReader();
      shell.querySelector('.reader-viewport').scrollTo({left:0,top:0});
    };
    const animateTurn=commit=>{
      if(!flip)return;
      if(turnFrame)cancelAnimationFrame(turnFrame);
      const from=flip.progress,to=commit?1:0,duration=Math.max(180,Math.abs(to-from)*780);
      let started;
      const tick=time=>{
        if(!flip)return;if(started===undefined)started=time;
        const t=Math.min(1,(time-started)/duration),ease=t*t*(3-2*t);
        drawTurn(from+(to-from)*ease);
        if(t<1)turnFrame=requestAnimationFrame(tick);else{turnFrame=0;finishTurn(commit);}
      };
      turnFrame=requestAnimationFrame(tick);
    };
    const prepareTurn=plan=>{
      if(flip)return false;
      shell.classList.remove('is-opening');
      const b=book(),existing=[...b.querySelectorAll(':scope > .reader-leaf img')].find(img=>img.getAttribute('src')===D.pages[plan.front].image);
      if(existing?.complete&&existing.naturalWidth)turnImages.set(plan.front,existing);
      const sheet=document.createElement('canvas'),ctx=sheet.getContext('2d',{alpha:true});
      if(!ctx){S.page=plan.target;updateReader();return false;}
      b.classList.toggle('is-single',plan.viewPages===1);
      b.querySelectorAll(':scope > .reader-leaf').forEach(leaf=>leaf.remove());
      const corner=b.querySelector('.reader-corner');
      for(const index of plan.under){
        const leaf=document.createElement('div');
        leaf.className='reader-leaf'+(index===null?' is-blank':Q.magazineCanRead(index)?'':' reader-leaf-locked');
        leaf.setAttribute('aria-hidden','true');leaf.inert=true;leaf.innerHTML=pageContent(index);b.insertBefore(leaf,corner);
      }
      fitReader();
      const width=b.clientWidth/plan.viewPages,height=b.clientHeight;
      if(!width||!height){updateReader();return false;}
      const pad=Math.max(24,height*.12),dpr=Math.min(2,window.devicePixelRatio||1);
      const canvasWidth=b.clientWidth+pad*2,canvasHeight=height+pad*2;
      sheet.width=Math.ceil(canvasWidth*dpr);sheet.height=Math.ceil(canvasHeight*dpr);
      sheet.style.width=canvasWidth+'px';sheet.style.height=canvasHeight+'px';sheet.style.left=-pad+'px';sheet.style.top=-pad+'px';
      sheet.className='reader-turn-sheet';sheet.setAttribute('aria-hidden','true');sheet.inert=true;
      const shadow=document.createElement('div');shadow.className='reader-turn-shadow';shadow.setAttribute('aria-hidden','true');
      const spine=plan.viewPages===2?width:plan.direction>0?0:width;
      shadow.style.left=(plan.viewPages===1?0:plan.direction>0?spine-width:spine)+'px';shadow.style.width=width+'px';
      shadow.style.setProperty('--shadow-direction',plan.direction>0?'to left':'to right');
      const paper=getComputedStyle(document.documentElement).getPropertyValue('--cream').trim()||'#fffceb';
      const lockedTexture=document.createElement('canvas');lockedTexture.width=Math.ceil(width);lockedTexture.height=Math.ceil(height);
      const lock=lockedTexture.getContext('2d');
      lock.fillStyle=paper;lock.fillRect(0,0,width,height);lock.fillStyle='#212121';lock.textAlign='center';
      lock.font='bold italic '+Math.max(21,width*.065)+'px Georgia';lock.fillText('Exclusivo Qimera',width/2,height*.45,width*.86);
      lock.font=Math.max(16,width*.041)+'px sans-serif';lock.fillText('Contenido para suscriptores',width/2,height*.52,width*.86);
      b.append(shadow,sheet);b.classList.add('is-turning');shell.querySelector('.reader-viewport').classList.add('is-turning');busyTurn(true);
      flip={plan,width,height,sheet,shadow,context:ctx,pad,dpr,paper,lockedTexture,progress:0,lift:0};drawTurn(0);return true;
    };
    const turn=async direction=>{
      if(!shell||!S.open||flip||loadingTurn)return;
      const plan=Q.magazineTurnPlan(S.page,direction,media.matches);if(!plan)return;
      if(reduced()){S.page=plan.target;updateReader();shell.querySelector('.reader-viewport').scrollTo({left:0,top:0});return;}
      const token=++turnToken;loadingTurn=true;busyTurn(true);await preloadTurn(plan);
      if(controller.signal.aborted||token!==turnToken)return;
      loadingTurn=false;
      if(prepareTurn(plan))animateTurn(true);else{busyTurn(false);updateReader();}
    };
    root.addEventListener('click',async e=>{
      const jump=e.target.closest('[data-mag-scroll]');
      if(jump){
        const target=document.getElementById(jump.dataset.magScroll);
        if(target&&root.contains(target)){
          target.setAttribute('tabindex','-1');
          target.scrollIntoView({behavior:reduced()?'instant':'smooth',block:'start'});
          target.focus({preventScroll:true});
        }
        return;
      }
      const open=e.target.closest('[data-open-page]');if(open){openAt(Number(open.dataset.openPage));return;}
      const index=e.target.closest('[data-index-page]');if(index){cancelTurn();S.page=Number(index.dataset.indexPage);S.indexOpen=false;updateReader();shell.querySelector('.reader-viewport').focus();return;}
      const corner=e.target.closest('[data-reader-corner]');if(corner){if(Date.now()-lastDrag>350)turn(Number(corner.dataset.readerCorner));return;}
      const action=e.target.closest('[data-reader]')?.dataset.reader;
      if(action==='previous'||action==='next')turn(action==='next'?1:-1);
      if(action==='index'){cancelTurn(true);S.indexOpen=!S.indexOpen;updateReader();if(S.indexOpen)shell.querySelector('.reader-index button').focus({preventScroll:true});}
      if(action==='close'){
        cancelTurn();
        if(document.fullscreenElement===shell)await document.exitFullscreen();
        shell.classList.remove('is-expanded');S.open=false;updateReader();root.querySelector('.mag-read-button').focus({preventScroll:true});
      }
      if(action==='fullscreen'){
        cancelTurn(true);
        if(document.fullscreenElement===shell){await document.exitFullscreen();}
        else if(shell.classList.contains('is-expanded'))shell.classList.remove('is-expanded');
        else{try{if(!shell.requestFullscreen)throw new Error('Fullscreen unavailable');await shell.requestFullscreen();}catch{shell.classList.toggle('is-expanded');}}
        shell.querySelector('[data-reader="fullscreen"]').textContent=document.fullscreenElement===shell||shell.classList.contains('is-expanded')?'Salir de pantalla completa':'Pantalla completa';
        scheduleFit();
      }
      const interview=e.target.closest('[data-interview]');if(interview)showInterview(interview.dataset.interview);
      if(e.target.closest('[data-close-interview]')){root.querySelector('#interview-detail').innerHTML='';root.querySelector('[data-interview]').focus();}
      const page=e.target.closest('[data-interview-page]');if(page)showPhoto('interview',Number(page.dataset.interviewPage));
      const photo=e.target.closest('[data-gallery]');if(photo)showPhoto('gallery',Number(photo.dataset.gallery));
      const object=e.target.closest('[data-object]');if(object)showPhoto('object',Number(object.dataset.object));
    },{signal});
    shell?.addEventListener('change',e=>{if(e.target.id==='reader-zoom'){cancelTurn();S.zoom=Number(e.target.value);updateReader();}},{signal});
    shell?.addEventListener('pointerdown',e=>{
      const corner=e.target.closest('[data-reader-corner]');
      if(!corner||e.button!==0||S.zoom!==100||flip||loadingTurn||reduced())return;
      const plan=Q.magazineTurnPlan(S.page,Number(corner.dataset.readerCorner),media.matches);if(!plan)return;
      drag={x:e.clientX,y:e.clientY,direction:plan.direction,id:e.pointerId,corner,plan,distance:0};
      corner.setPointerCapture(e.pointerId);preloadTurn(plan);
    },{signal});
    shell?.addEventListener('pointermove',e=>{
      if(!drag||e.pointerId!==drag.id)return;
      const dx=e.clientX-drag.x;drag.distance=dx;
      if(!flip&&-dx*drag.direction>4)prepareTurn(drag.plan);
      if(flip){
        e.preventDefault();flip.lift=Math.max(-.1,Math.min(.25,(drag.y-e.clientY)/flip.height));
        flip.pendingProgress=-dx*drag.direction/(flip.width*2);
        if(!turnFrame)turnFrame=requestAnimationFrame(()=>{turnFrame=0;if(flip)drawTurn(flip.pendingProgress);});
      }
    },{signal});
    const endDrag=e=>{
      if(!drag||drag.id!==e.pointerId)return;
      const active=drag;drag=null;
      if(flip){
        if(turnFrame)cancelAnimationFrame(turnFrame);turnFrame=0;
        drawTurn(-active.distance*active.direction/(flip.width*2));
        lastDrag=Date.now();
        animateTurn(e.type==='pointerup'&&(-active.distance*active.direction>48||flip.progress>.2));
      }
    };
    shell?.addEventListener('pointerup',endDrag,{signal});shell?.addEventListener('pointercancel',endDrag,{signal});
    document.addEventListener('keydown',e=>{
      if(!S.open||!shell||document.querySelector('dialog[open]')||['INPUT','TEXTAREA','SELECT'].includes(e.target.tagName))return;
      if(['ArrowRight','PageDown','ArrowLeft','PageUp'].includes(e.key)){e.preventDefault();turn(['ArrowRight','PageDown'].includes(e.key)?1:-1);}
      if(e.key==='Escape'){
        if(shell.classList.contains('is-expanded')){shell.classList.remove('is-expanded');shell.querySelector('[data-reader="fullscreen"]').textContent='Pantalla completa';}
        else if(S.indexOpen){S.indexOpen=false;updateReader();shell.querySelector('[data-reader="index"]').focus();}
      }
    },{signal});
    document.addEventListener('fullscreenchange',()=>{if(shell){shell.querySelector('[data-reader="fullscreen"]').textContent=document.fullscreenElement===shell?'Salir de pantalla completa':'Pantalla completa';scheduleFit();}},{signal});
    media.addEventListener('change',()=>{cancelTurn();drag=null;updateReader();},{signal});
    window.addEventListener('resize',()=>{if(flip||loadingTurn){cancelTurn(true);drag=null;}scheduleFit();},{signal});
    const fitObserver=shell&&typeof ResizeObserver!=='undefined'?new ResizeObserver(scheduleFit):null;
    if(fitObserver)for(const selector of ['.reader-viewport','.reader-top','.reader-controls','.reader-hint'])fitObserver.observe(shell.querySelector(selector));
    updateReader();
    dispose=()=>{controller.abort();cancelTurn();if(fitFrame)cancelAnimationFrame(fitFrame);fitObserver?.disconnect();};
  };
  Q.magazineStateChanged=()=>{
    // Dismiss paid images before re-rendering after a subscription state change.
    const dialog=document.getElementById('info-dialog');
    if(dialog?.classList.contains('mag-photo-dialog')&&dialog.open)dialog.close();
  };
  Q.initMagazineDialogs=()=>{
    const dialog=document.getElementById('info-dialog');
    dialog.addEventListener('close',()=>{dialog.classList.remove('mag-photo-dialog');activePhoto=null;});
    dialog.addEventListener('click',e=>{
      const step=e.target.closest('[data-photo-step]');if(!step||!activePhoto)return;
      const list=activePhoto.kind==='object'?D.objects:D.backstage;
      const length=activePhoto.kind==='gallery'&&!access()?2:list.length;
      showPhoto(activePhoto.kind,(activePhoto.index+Number(step.dataset.photoStep)+length)%length);
    });
    dialog.addEventListener('keydown',e=>{
      if(!activePhoto||activePhoto.kind==='interview'||!['ArrowLeft','ArrowRight'].includes(e.key))return;
      e.preventDefault();dialog.querySelector('[data-photo-step="'+(e.key==='ArrowRight'?1:-1)+'"]').click();
    });
  };
})();

