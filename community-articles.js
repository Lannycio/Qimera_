/* Presentación editorial y metadatos de las publicaciones oficiales del Muro. */
(() => {
  'use strict';
  const Q=window.Qimera,E=Q.escape;
  const defaultDescription='Qimera. Moda, arte, identidad y comunidad. Una plataforma creativa en constante colaboración.';
  const articleDate=value=>new Intl.DateTimeFormat('es-CL',{day:'numeric',month:'long',year:'numeric',timeZone:'UTC'}).format(new Date(value+'T12:00:00Z'));
  const imageHTML=(article,full)=>{
    const image=article.image;
    const photo=`<img src="${E(image.src)}" alt="${E(image.alt)}" width="${image.width}" height="${image.height}" ${full?'fetchpriority="high"':'loading="lazy"'}>`;
    const spread=image.kind==='spread';
    return `<figure class="cm-official-photo${spread?' cm-official-spread':''}"><div class="cm-official-photo-paper"${spread?` role="group" aria-label="${E(article.suggestedImageAlt)}"`:''}>${photo}${spread?`<img src="${E(image.secondarySrc)}" alt="Créditos originales de Qimera#00." width="${image.width}" height="${image.height}" loading="lazy">`:''}</div><figcaption>${E(image.credit)}</figcaption></figure>`;
  };
  Q.communityArticlePresentation=(article,full=false)=>{
    const heading=full?'h1':'h2',title=E(article.title);
    return `<div class="cm-official-editorial${full?' cm-official-editorial--full':''}"><header class="cm-official-head"><p class="cm-official-kicker">Publicación oficial ${Q.star()}</p><p class="cm-official-category">${E(article.category)}</p><${heading} class="cm-official-title" id="cm-article-title-${article.id}">${full?title:`<a data-route href="${Q.url(article.path)}">${title}</a>`}</${heading}><p class="cm-official-byline">Por <a data-route href="${Q.url('/comunidad/perfil/qimera')}">Qimera</a> · <time datetime="${article.published}">${articleDate(article.published)}</time></p><p class="cm-official-intro">${E(article.description)}</p></header>${full?imageHTML(article,true):`<a data-route class="cm-official-cover-link" href="${Q.url(article.path)}" aria-label="Leer artículo: ${title}">${imageHTML(article,false)}</a>`}${full?`<div class="cm-official-body">${article.blocks.map(block=>`<${block.type}>${E(block.text)}</${block.type}>`).join('')}<p class="cm-official-question">${E(article.question)}</p></div>`:Q.linkButton('Leer artículo',article.path,'cm-official-read')}</div>`;
  };
  const absolute=(value,origin)=>{if(/^(?:https?:|data:image\/)/.test(value))return value;const sitePath=Q.sitePath(value);return origin?new URL(sitePath,origin).href:sitePath;};
  Q.communityArticleMetadata=(article,origin='')=>{
    const canonical=absolute(article.path,origin),image=absolute(article.image.src,origin);
    const schema={
      '@context':'https://schema.org','@type':'BlogPosting',headline:article.title,description:article.description,
      inLanguage:'es-CL',datePublished:article.published,articleSection:article.category,
      keywords:[article.keyword,...article.secondaryKeywords],
      author:{'@type':'Organization',name:'Qimera',url:absolute('/comunidad/perfil/qimera',origin)},
      publisher:{'@type':'Organization',name:'Qimera',url:absolute('/',origin)},
      mainEntityOfPage:{'@type':'WebPage','@id':canonical},url:canonical,
      image:{'@type':'ImageObject',url:image,caption:article.image.alt,width:article.image.width,height:article.image.height},
      articleBody:[article.description,...article.blocks.map(block=>block.text),article.question].join('\n\n')
    };
    return {title:article.metaTitle,description:article.metaDescription,keywords:[article.keyword,...article.secondaryKeywords].join(', '),canonical,image,imageAlt:article.image.alt,schema};
  };
  // The same metadata feeds static HTML and client-side route changes.
  Q.communityArticleMetaTags=(article,origin='')=>{
    const meta=Q.communityArticleMetadata(article,origin);
    const values=[['name','keywords',meta.keywords],['property','og:type','article'],['property','og:title',meta.title],['property','og:description',meta.description],['property','og:url',meta.canonical],['property','og:site_name','Qimera'],['property','og:locale','es_CL'],['property','og:image',meta.image],['property','og:image:alt',meta.imageAlt],['property','article:published_time',article.published],['property','article:section',article.category]];
    return `<link rel="canonical" href="${E(meta.canonical)}" data-community-article-meta>\n`+values.map(([attribute,name,content])=>`<meta ${attribute}="${name}" content="${E(content)}" data-community-article-meta>`).join('\n')+`\n<script type="application/ld+json" id="cm-article-schema" data-community-article-meta>${JSON.stringify(meta.schema).replace(/</g,'\\u003c')}</script>`;
  };
  let articleMetadataActive=false;
  Q.updateCommunityArticleMetadata=path=>{
    const article=Q.communityArticleForPath(path);
    if(!article&&!articleMetadataActive)return;
    document.head.querySelectorAll('[data-community-article-meta]').forEach(node=>node.remove());
    const description=document.head.querySelector('meta[name="description"]');
    if(!article){if(description)description.setAttribute('content',defaultDescription);articleMetadataActive=false;return;}
    const origin=location.protocol==='http:'||location.protocol==='https:'?location.origin:'';
    const meta=Q.communityArticleMetadata(article,origin);
    document.title=meta.title;
    if(description)description.setAttribute('content',meta.description);
    // Markup comes exclusively from the trusted article records and is escaped above.
    document.head.insertAdjacentHTML('beforeend',Q.communityArticleMetaTags(article,origin));
    articleMetadataActive=true;
  };
})();
