(() => {
  'use strict';
  const Q=window.Qimera;
  const categories=[['todos','Todas las prendas'],['poleras','Poleras'],['camisas','Camisas'],['chaquetas','Polerones'],['faldas','Faldas'],['shorts','Shorts'],['vestidos','Vestidos'],['accesorios','Accesorios']];
  const categoryName=id=>categories.find(c=>c[0]===id)?.[1]||'Prendas';
  const clean=text=>String(text||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLocaleLowerCase('es');
  const freshFilters=()=>({category:'todos',query:'',order:'collection',savedOnly:false,maxPrice:null});
  Q.collectionFilters=freshFilters();
  Q.collectionCategories=categories;
  Q.collectionFilterProducts=(filters=Q.collectionFilters)=>{
    const needle=clean(filters.query).trim();
    const products=Q.content.products.filter(p=>(!filters.category||filters.category==='todos'||p.category===filters.category)&&(!needle||clean(p.name+' '+categoryName(p.category)+' '+p.description+' '+p.id.replaceAll('-',' ')).includes(needle))&&(!filters.savedOnly||(Q.plan().member&&Q.state.saved.includes(p.id)))&&(filters.maxPrice==null||Q.productPrice(p)<=filters.maxPrice));
    if(filters.order==='name-asc')products.sort((a,b)=>a.name.localeCompare(b.name,'es'));
    if(filters.order==='name-desc')products.sort((a,b)=>b.name.localeCompare(a.name,'es'));
    if(filters.order==='price-asc')products.sort((a,b)=>Q.productPrice(a)-Q.productPrice(b));
    if(filters.order==='price-desc')products.sort((a,b)=>Q.productPrice(b)-Q.productPrice(a));
    return products;
  };
  const saveButton=(p,large=false)=>{
    const saved=Q.state.saved.includes(p.id);
    return `<button type="button" class="${large?'pill-button collection-save-large':'collection-save'} ${saved?'is-saved':''}" data-save="${p.id}" aria-pressed="${saved}" aria-label="${saved?'Quitar de guardados':'Guardar'} ${Q.escape(p.name)}">${Q.icon('heart',24)}${large?`<span data-collection-save-label>${saved?'Prenda guardada':'Guardar prenda'}</span>`:''}</button>`;
  };
  Q.collectionCard=p=>`<article class="collection-product" data-collection-product="${p.id}">
    <div class="collection-product-art"><a data-route href="${Q.url('/coleccion/producto/'+p.id)}" aria-label="Ver ${Q.escape(p.name)}"><img src="${p.image}" alt="Diseño original de ${Q.escape(p.name)}" width="440" height="440" loading="lazy"></a>${saveButton(p)}</div>
    <div class="collection-product-copy"><p class="collection-product-type">${categoryName(p.category)}</p><h3><a data-route href="${Q.url('/coleccion/producto/'+p.id)}">${Q.escape(p.name)}</a></h3><div class="collection-card-buy"><p class="collection-product-price">${Q.money(Q.productPrice(p))}<span> CLP</span></p><button type="button" class="collection-buy-button" data-cart-add="${p.id}" title="Agregar al carrito" aria-label="Agregar ${Q.escape(p.name)} al carrito"><span>Agregar</span>${Q.icon('bag',17)}</button></div></div>
  </article>`;
  Q.collectionResultsHTML=()=>{
    const products=Q.collectionFilterProducts();
    return products.length?products.map(Q.collectionCard).join(''):`<div class="collection-empty">${Q.icon('search',34)}<h3>No encontramos prendas con estos filtros.</h3><p>Prueba con otro nombre o explora toda la colección.</p><button type="button" class="pill-button" data-collection-reset>Limpiar filtros</button></div>`;
  };
  const back=(parent='/coleccion',label='Volver a Colección')=>`<button type="button" class="back-link collection-back" data-back="${parent}">${label}</button>`;
  const exclusiveArt=()=>`<div class="collection-exclusive-art" aria-hidden="true"><span class="collection-exclusive-stamp"><img src="assets/qimera-simbolo.png" alt="" width="120" height="120"></span><span class="collection-exclusive-seal">${Q.icon('lock',30)}<span>Solo suscriptores</span></span>${Q.doodle('sparkles','collection-exclusive-sparkles')}<span class="checker-tape collection-exclusive-tape"></span></div>`;
  const exclusiveBand=()=>`<section class="collection-exclusive-band" aria-labelledby="collection-exclusive-title"><div class="collection-exclusive-inner collection-inner"><div><p class="collection-overline">Un espacio para suscriptores</p><h2 id="collection-exclusive-title">Exclusivo<br>Qimera</h2></div><div class="collection-exclusive-copy"><p>La selección de Colección reservada a quienes se suscriben a la revista.</p>${Q.linkButton(Q.plan().subscribed?'Entrar a Exclusivo':'Descubrir Exclusivo','/coleccion/exclusivo','collection-exclusive-button')}</div>${exclusiveArt()}</div></section>`;
  Q.collectionLooks=[
    {src:'assets/coleccion/editorial-vestido.jpg',label:'Vestido Qimera',alt:'Fotografía original de Qimera#00: vestido patchwork rosa y celeste.'},
    {src:'assets/coleccion/editorial-cuadros.jpg',label:'Gráfica y cuadros',alt:'Fotografía original de Qimera#00: polera gráfica negra y falda rosa de cuadros.'},
    {src:'assets/coleccion/editorial-duo.jpg',label:'Qimera en movimiento',alt:'Fotografía original de la sesión Qimera#00 con ambas modelos sentadas.'}
  ];
  Q.collectionPriceLimit=()=>Math.ceil(Math.max(0,...Q.content.products.map(p=>Q.productPrice(p)))/1000)*1000;
  const featuredHTML=()=>`<section class="collection-featured collection-inner" aria-labelledby="collection-featured-title"><div class="collection-shop-heading"><h2 id="collection-featured-title">Destacados de la colección</h2><button type="button" class="collection-view-all" data-collection-category="todos">Ver todas las prendas</button></div><div class="collection-featured-grid">
    <article class="collection-feature-card"><div class="collection-feature-media"><img src="assets/coleccion/editorial-duo.jpg" alt="Sesión original de la primera colección Qimera" width="600" height="400" loading="lazy">${Q.star('collection-feature-star')}</div><div class="collection-feature-copy"><h3>Primera edición</h3><p>Las prendas de Qimera#00.</p><button type="button" class="collection-feature-button" data-collection-category="todos">Explorar colección</button></div></article>
    <article class="collection-feature-card collection-feature-dresses"><div class="collection-feature-media"><img src="assets/prenda-vestido.webp" alt="Diseño original de vestido patchwork" width="612" height="715" loading="lazy"><span class="checker-tape" aria-hidden="true"></span></div><div class="collection-feature-copy"><h3>Mezclas y vestidos</h3><p>Estampas que se encuentran.</p><button type="button" class="collection-feature-button" data-collection-category="vestidos">Ver vestidos</button></div></article>
    <article class="collection-feature-card collection-feature-checks"><div class="collection-feature-media"><img src="assets/coleccion/editorial-cuadros.jpg" alt="Polera gráfica y falda rosa de cuadros de Qimera" width="400" height="600" loading="lazy">${Q.doodle('sparkles','collection-feature-star')}</div><div class="collection-feature-copy"><h3>Cuadros y tartán</h3><p>Un hilo entre distintos diseños.</p><button type="button" class="collection-feature-button" data-collection-feature-query="cuadros">Ver prendas</button></div></article>
    <article class="collection-feature-card collection-feature-exclusive"><div class="collection-feature-media"><img src="assets/qimera-simbolo-crema.png" alt="" aria-hidden="true" width="140" height="140" loading="lazy"><span class="collection-feature-lock" aria-hidden="true">${Q.icon('lock',28)}</span><span class="checker-tape" aria-hidden="true"></span></div><div class="collection-feature-copy"><h3>Exclusivo Qimera</h3><p>Un espacio para suscriptores.</p>${Q.linkButton('Ver selección','/coleccion/exclusivo','collection-feature-button')}</div></article>
  </div></section>`;
  const lookStripHTML=()=>`<section class="collection-shop-looks collection-inner" aria-labelledby="collection-looks-title"><div class="collection-looks-heading"><h2 id="collection-looks-title">Shop<br>the look</h2><p>Ideas de looks desde<br>nuestra primera edición.</p></div><div class="collection-looks-photos">${Q.collectionLooks.map((photo,i)=>`<button type="button" data-collection-look="${i}" aria-label="Ver look: ${photo.label}"><img src="${photo.src}" alt="${photo.alt}" width="400" height="500" loading="lazy"></button>`).join('')}</div><button type="button" class="pill-button collection-looks-button" data-collection-look="0">Ver looks</button><span class="checker-tape collection-looks-tape" aria-hidden="true"></span>${Q.doodle('sparkles','collection-looks-star')}</section>`;
  const lookDialogHTML=()=>`<dialog id="collection-look-dialog" class="collection-image-dialog collection-look-dialog" aria-label="Looks originales de Qimera#00"><div class="collection-image-dialog-head"><p>Looks Qimera#00</p><button type="button" class="icon-button" data-dialog-close aria-label="Cerrar look">${Q.icon('close')}</button></div><img id="collection-look-image" src="${Q.collectionLooks[0].src}" alt="${Q.collectionLooks[0].alt}" width="1365" height="2048"><p id="collection-look-caption" class="collection-zoom-caption">${Q.collectionLooks[0].label}</p><div class="collection-look-thumbs" role="group" aria-label="Elegir fotografía">${Q.collectionLooks.map((photo,i)=>`<button type="button" data-collection-look="${i}" aria-pressed="${i===0}" aria-label="${photo.label}"><img src="${photo.src}" alt="" width="70" height="70"></button>`).join('')}</div></dialog>`;
  Q.collectionPage=()=>{
    const f=Q.collectionFilters,count=Q.collectionFilterProducts().length,limit=Q.collectionPriceLimit();
    return `<div class="collection-page collection-shop-page">
      ${exclusiveBand()}
      <section class="collection-hero" aria-labelledby="collection-title"><div class="collection-hero-inner">
        <div class="collection-hero-copy"><p class="collection-edition">Moda + Arte + Identidad</p><h1 id="collection-title"><span>Colección</span></h1><p class="collection-hero-lead">Tu identidad,<br>tu forma de vestir.</p><p class="collection-hero-description">Prendas, <mark>prints</mark> y colaboraciones de nuestra primera edición.</p></div>
        <div class="collection-hero-editorial"><figure class="collection-hero-photo"><img src="assets/coleccion/editorial-vestido.jpg" alt="Fotografía de la colección Qimera#00: vestido patchwork rosa y celeste" width="1365" height="2048" fetchpriority="high"><figcaption>Qimera#00</figcaption></figure><img class="collection-hero-print" src="assets/prenda-polera.webp" alt="" aria-hidden="true" width="508" height="431"><span class="checker-tape collection-hero-paper-tape" aria-hidden="true"></span>${Q.star('collection-hero-paper-star')}${Q.doodle('sparkles','collection-hero-paper-sparkles')}</div>
        <div class="collection-hero-edition-note"><p class="collection-hero-note-label">Primera edición</p><h2>Qimera<br><span>#00</span></h2><p>Estampas, cuadros y mezclas que dan forma a nuestra primera colección.</p><button class="pill-button collection-main-cta" type="button" data-collection-scroll="collection-catalogue">Explorar prendas</button></div>
      </div></section>
      ${featuredHTML()}
      <section class="collection-catalogue collection-inner" id="collection-catalogue" aria-labelledby="collection-catalogue-title" tabindex="-1">
        <div class="collection-shop-heading collection-catalogue-heading"><h2 id="collection-catalogue-title">Prendas de la colección</h2><p>Precios de Qimera#00 en CLP</p></div>
        <div class="collection-catalogue-layout"><aside class="collection-filter-panel" aria-label="Filtrar prendas"><button type="button" class="collection-filters-toggle" data-collection-toggle-filters aria-expanded="false" aria-controls="collection-filter-options"><span>Filtrar productos</span>${Q.icon('menu',20)}</button><div id="collection-filter-options" class="collection-filter-options"><h3>Filtrar productos</h3><h4>Tipo de prenda</h4><div class="collection-type-filters" role="group" aria-label="Tipo de prenda">${categories.map(([id,label])=>`<button type="button" data-collection-category="${id}" aria-pressed="${f.category===id}"><span>${label}</span><span class="collection-category-count">${id==='todos'?Q.content.products.length:Q.content.products.filter(p=>p.category===id).length}</span></button>`).join('')}</div><div class="collection-price-filter"><label for="collection-price-max">Precio máximo</label><input id="collection-price-max" type="range" min="0" max="${limit}" step="1000" value="${f.maxPrice??limit}"><output id="collection-price-output" for="collection-price-max">${Q.money(f.maxPrice??limit)} CLP</output></div><label class="collection-saved-filter"><input id="collection-saved-filter" type="checkbox" ${f.savedOnly?'checked':''}>${Q.icon('heart',19)}<span>Mis guardados</span></label><button type="button" class="collection-clear" data-collection-reset>Limpiar filtros</button></div></aside>
          <div class="collection-catalogue-content"><div class="collection-toolbar"><label class="collection-search-label" for="collection-search">Buscar una prenda<span class="collection-search-field">${Q.icon('search',20)}<input id="collection-search" type="search" maxlength="100" placeholder="Nombre, estampado…" value="${Q.escape(f.query)}" autocomplete="off"></span></label><label class="collection-order-label" for="collection-order">Ordenar por<select id="collection-order">${[['collection','Destacados'],['name-asc','Nombre: A–Z'],['name-desc','Nombre: Z–A'],['price-asc','Menor precio'],['price-desc','Mayor precio']].map(([id,label])=>`<option value="${id}" ${f.order===id?'selected':''}>${label}</option>`).join('')}</select></label></div>
          <div class="collection-result-bar"><p id="collection-result-count" role="status" aria-live="polite" aria-atomic="true">${count} ${count===1?'diseño':'diseños'}</p><a class="collection-cart-link" data-route href="${Q.url('/carrito')}">Ver carrito (<span data-cart-count>${Q.cartCount()}</span>)</a></div><div class="collection-product-grid" id="collection-products" tabindex="-1">${Q.collectionResultsHTML()}</div></div>
        </div>
      </section>
      ${lookStripHTML()}${lookDialogHTML()}
    </div>`;
  };
  Q.collectionViews=p=>p.gallery||[{image:p.image,label:'Diseño',source:p.source}];
  Q.collectionProductPage=path=>{
    const p=Q.content.products.find(product=>path==='/coleccion/producto/'+product.id);
    if(!p)return null;
    const views=Q.collectionViews(p);
    const related=[...Q.content.products.filter(item=>item.id!==p.id&&item.category===p.category),...Q.content.products.filter(item=>item.id!==p.id&&item.category!==p.category)].slice(0,4);
    return `<div class="collection-page collection-detail-page"><div class="collection-inner">${back()}
      <article class="collection-product-detail" data-collection-detail="${p.id}" aria-labelledby="collection-product-title"><div class="collection-product-gallery"><figure class="collection-main-image"><img id="collection-detail-image" src="${p.image}" alt="${Q.escape(p.name)}${views.length>1?' · Frente':''}" width="760" height="760"><figcaption id="collection-view-caption">${views.length>1?'Vista de frente':'Diseño de Qimera#00'}</figcaption><button type="button" class="collection-enlarge" data-collection-zoom>Ampliar imagen</button></figure>${views.length>1?`<div class="collection-gallery-views" role="group" aria-label="Vistas de ${Q.escape(p.name)}">${views.map((view,i)=>`<button type="button" data-collection-view="${i}" aria-pressed="${i===0}" aria-controls="collection-detail-image"><img src="${view.image}" alt="" width="90" height="90"><span>${view.label}</span></button>`).join('')}</div>`:''}</div>
        <div class="collection-product-info"><p class="collection-overline">Qimera#00 · ${categoryName(p.category)}</p><h1 id="collection-product-title">${Q.escape(p.name)}</h1><p class="collection-product-description">${Q.escape(p.description)}</p><div class="collection-availability"><span>Precio en Qimera#00</span><p>${Q.money(Q.productPrice(p))} <small>CLP</small></p><span>Tallas y disponibilidad por confirmar.</span></div><div class="collection-product-actions"><button type="button" class="pill-button collection-add-large" data-cart-add="${p.id}">${Q.icon('bag',23)}Agregar al carrito</button>${saveButton(p,true)}</div><a class="collection-cart-link collection-product-cart-link" data-route href="${Q.url('/carrito')}">Ver carrito (<span data-cart-count>${Q.cartCount()}</span>)</a><dl class="collection-product-facts"><div><dt>Colección</dt><dd>Primera edición · Qimera#00</dd></div><div><dt>Tipo de prenda</dt><dd>${categoryName(p.category)}</dd></div><div><dt>Imágenes</dt><dd>Diseño original de la colección</dd></div></dl><div class="collection-product-wordmark" aria-hidden="true">Mezcla.<br><span>Exprésate.</span>${Q.doodle('sparkles','collection-detail-sparkles')}</div></div>
      </article><section class="collection-related" aria-labelledby="collection-related-title"><div class="collection-section-heading"><h2 id="collection-related-title">Sigue mezclando</h2>${Q.linkButton('Ver toda la colección','/coleccion','collection-secondary-button')}</div><div class="collection-product-grid">${related.map(Q.collectionCard).join('')}</div></section>
      <dialog id="collection-image-dialog" class="collection-image-dialog" aria-label="${Q.escape(p.name)} en detalle"><div class="collection-image-dialog-head"><p>${Q.escape(p.name)}</p><button type="button" class="icon-button" data-dialog-close aria-label="Cerrar imagen ampliada">${Q.icon('close')}</button></div><img id="collection-enlarged-image" src="${p.image}" alt="${Q.escape(p.name)}" width="1060" height="1060"><p class="collection-zoom-caption">Diseño original de Qimera#00</p></dialog>
      </div></div>`;
  };
  Q.collectionExclusivePage=()=>`<div class="collection-page collection-exclusive-page"><div class="collection-inner">${back()}<section class="collection-exclusive-stage" aria-labelledby="collection-exclusive-page-title"><div><p class="collection-edition">Colección · Qimera#00</p><h1 id="collection-exclusive-page-title">Exclusivo<br>Qimera</h1><p class="collection-exclusive-lead">Un espacio de la colección<br>para suscriptores de la revista.</p>${Q.plan().subscribed?`<div class="collection-exclusive-access" role="status">${Q.icon('check',26)}<div><h2>Tu acceso está activo.</h2><p>La selección de prendas exclusivas estará disponible próximamente.</p></div></div>`:`<div class="collection-exclusive-access"><span>${Q.icon('lock',26)}</span><div><h2>Acceso con suscripción activa</h2><p>Mientras llega la selección exclusiva, puedes explorar las prendas de la primera edición.</p>${Q.linkButton('Ver suscripción','/suscripcion')}</div></div>`}${Q.linkButton('Explorar la colección','/coleccion','collection-secondary-button')}</div>${exclusiveArt()}</section></div></div>`;
  Q.refreshCollectionResults=()=>{
    const grid=document.getElementById('collection-products');if(!grid)return;
    grid.innerHTML=Q.collectionResultsHTML();
    const count=Q.collectionFilterProducts().length;
    document.getElementById('collection-result-count').textContent=`${count} ${count===1?'diseño':'diseños'}`;
    document.querySelectorAll('[data-collection-category]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.collectionCategory===Q.collectionFilters.category)));
    const range=document.getElementById('collection-price-max'),output=document.getElementById('collection-price-output');
    if(range)range.value=Q.collectionFilters.maxPrice??Q.collectionPriceLimit();
    if(output)output.textContent=Q.money(Q.collectionFilters.maxPrice??Q.collectionPriceLimit())+' CLP';
  };
  const syncFilterInputs=()=>{
    const search=document.getElementById('collection-search'),order=document.getElementById('collection-order'),saved=document.getElementById('collection-saved-filter');
    if(search)search.value=Q.collectionFilters.query;if(order)order.value=Q.collectionFilters.order;if(saved)saved.checked=Q.collectionFilters.savedOnly;
  };
  const scrollToCatalogue=()=>{const section=document.getElementById('collection-catalogue');section?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});section?.focus({preventScroll:true});};
  Q.collectionStateChanged=()=>{
    const refresh=Q.collectionFilters.savedOnly;
    if(!Q.plan().member&&Q.collectionFilters.savedOnly){Q.collectionFilters.savedOnly=false;const box=document.getElementById('collection-saved-filter');if(box)box.checked=false;}
    if(refresh)Q.refreshCollectionResults();
    document.querySelectorAll('[data-collection-save-label]').forEach(label=>{const saved=Q.state.saved.includes(label.closest('[data-save]').dataset.save);label.textContent=saved?'Prenda guardada':'Guardar prenda';});
  };
  Q.collectionClick=event=>{
    const filterToggle=event.target.closest('[data-collection-toggle-filters]');if(filterToggle){filterToggle.setAttribute('aria-expanded',String(filterToggle.getAttribute('aria-expanded')!=='true'));return true;}
    const category=event.target.closest('[data-collection-category]');
    if(category&&categories.some(c=>c[0]===category.dataset.collectionCategory)){const featured=!!category.closest('.collection-featured');if(featured)Q.collectionFilters=freshFilters();Q.collectionFilters.category=category.dataset.collectionCategory;syncFilterInputs();Q.refreshCollectionResults();if(featured)scrollToCatalogue();return true;}
    const feature=event.target.closest('[data-collection-feature-query]');if(feature){Q.collectionFilters=freshFilters();Q.collectionFilters.query=feature.dataset.collectionFeatureQuery;syncFilterInputs();Q.refreshCollectionResults();scrollToCatalogue();return true;}
    const jump=event.target.closest('[data-collection-scroll]');
    if(jump){const section=document.getElementById(jump.dataset.collectionScroll);section?.scrollIntoView({behavior:window.matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth',block:'start'});section?.focus({preventScroll:true});return true;}
    if(event.target.closest('[data-collection-reset]')){
      Q.collectionFilters=freshFilters();syncFilterInputs();Q.refreshCollectionResults();if(!event.target.isConnected)document.getElementById('collection-search')?.focus({preventScroll:true});return true;
    }
    const view=event.target.closest('[data-collection-view]');
    if(view){const p=Q.content.products.find(product=>product.id===view.closest('[data-collection-detail]').dataset.collectionDetail);const index=Number(view.dataset.collectionView),photo=p&&Q.collectionViews(p)[index];if(!photo)return true;const image=document.getElementById('collection-detail-image');image.src=photo.image;image.alt=p.name+' · '+photo.label;document.getElementById('collection-view-caption').textContent='Vista: '+photo.label;document.querySelectorAll('[data-collection-view]').forEach(button=>button.setAttribute('aria-pressed',String(button===view)));return true;}
    if(event.target.closest('[data-collection-zoom]')){const source=document.getElementById('collection-detail-image'),large=document.getElementById('collection-enlarged-image');large.src=source.src;large.alt=source.alt;document.getElementById('collection-image-dialog').showModal();return true;}
    const look=event.target.closest('[data-collection-look]');
    if(look){const index=Number(look.dataset.collectionLook),photo=Q.collectionLooks[index];if(!photo)return true;const dialog=document.getElementById('collection-look-dialog'),image=document.getElementById('collection-look-image');if(!dialog||!image)return true;image.src=photo.src;image.alt=photo.alt;document.getElementById('collection-look-caption').textContent=photo.label;dialog.querySelectorAll('[data-collection-look]').forEach(button=>button.setAttribute('aria-pressed',String(Number(button.dataset.collectionLook)===index)));if(!dialog.open)dialog.showModal();return true;}
    if(['collection-image-dialog','collection-look-dialog'].includes(event.target.id)){const dialog=event.target,box=dialog.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)dialog.close();return true;}
    return false;
  };
  Q.collectionInput=event=>{
    if(event.target.id==='collection-search'){Q.collectionFilters.query=event.target.value;Q.refreshCollectionResults();}
    if(event.target.id==='collection-price-max'){const value=Number(event.target.value),limit=Q.collectionPriceLimit();if(Number.isFinite(value)&&value>=0&&value<=limit){Q.collectionFilters.maxPrice=value>=limit?null:value;Q.refreshCollectionResults();}}
  };
  Q.collectionChange=event=>{
    if(event.target.id==='collection-order'&&['collection','name-asc','name-desc','price-asc','price-desc'].includes(event.target.value)){Q.collectionFilters.order=event.target.value;Q.refreshCollectionResults();}
    if(event.target.id==='collection-saved-filter'){if(event.target.checked&&!Q.plan().member){event.target.checked=false;Q.openLoginDemo();return;}Q.collectionFilters.savedOnly=event.target.checked;Q.refreshCollectionResults();}
  };
})();
