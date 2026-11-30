(() => {
  'use strict';
  const Q=window.Qimera,D=Q.communityData,key='qimera-community-v1';
  const categories=new Set(D.categories.slice(1).map(([id])=>id));
  const validId=id=>typeof id==='string'&&/^[a-z0-9-]{1,80}$/.test(id);
  const text=(value,max)=>typeof value==='string'?value.trim().slice(0,max):'';
  const photoOK=value=>typeof value==='string'&&value.length<=1400000&&/^data:image\/(?:png|jpeg|webp);base64,[A-Za-z0-9+/]+=*$/.test(value);
  const safeLink=value=>{if(!value)return '';try{const url=new URL(value);return ['https:','http:'].includes(url.protocol)&&!url.username&&!url.password&&url.href.length<=2048?url.href:'';}catch{return '';}};
  const dateOK=value=>typeof value==='string'&&Number.isFinite(Date.parse(value))&&Date.parse(value)>=0&&Date.parse(value)<=Date.now()+60000;
  const dedupe=items=>[...new Map(items.map(item=>[item.id,item])).values()];
  let raw={};try{raw=Q.isDevelopment?JSON.parse(localStorage.getItem(key)||'{}'):{};}catch{}
  if(!raw||typeof raw!=='object'||Array.isArray(raw))raw={};
  const posts=dedupe((Array.isArray(raw.posts)?raw.posts:[]).filter(p=>p&&validId(p.id)&&p.id.startsWith('p-')&&categories.has(p.category)&&dateOK(p.createdAt)).slice(0,100).map(p=>({id:p.id,author:'self',category:p.category,text:text(p.text,1500),createdAt:p.createdAt,...(photoOK(p.image?.src)?{image:{src:p.image.src,alt:text(p.image.alt,180)||'Imagen compartida en el Muro de Qimera.'}}:{}),link:safeLink(p.link),edited:!!p.edited})).filter(p=>p.text||p.image||p.link));
  const ids=new Set([...D.posts.map(p=>p.id),...posts.map(p=>p.id)]);
  const cleanIds=value=>[...new Set((Array.isArray(value)?value:[]).filter(id=>ids.has(id)))];
  const comments=dedupe((Array.isArray(raw.comments)?raw.comments:[]).filter(c=>c&&validId(c.id)&&c.id.startsWith('c-')&&ids.has(c.postId)&&dateOK(c.createdAt)).slice(0,300).map(c=>({id:c.id,postId:c.postId,text:text(c.text,500),createdAt:c.createdAt,edited:!!c.edited})).filter(c=>c.text));
  const participations=dedupe((Array.isArray(raw.participations)?raw.participations:[]).filter(p=>p&&validId(p.id)&&p.id.startsWith('r-')&&dateOK(p.createdAt)).slice(0,100).map(p=>({id:p.id,title:text(p.title,100),text:text(p.text,1500),link:safeLink(p.link),createdAt:p.createdAt,status:'draft'})).filter(p=>p.title&&p.text));
  let db={posts,comments,participations,liked:cleanIds(raw.liked),saved:cleanIds(raw.saved)},sequence=0;
  const clone=value=>JSON.parse(JSON.stringify(value));
  const fail=error=>({ok:false,error});
  const permission=()=>!Q.isDevelopment?fail('Las cuentas reales todavía no están conectadas.'):!Q.plan().member?fail('Entra en tu cuenta para participar. El Muro es gratuito.'):null;
  const getPost=id=>D.posts.find(p=>p.id===id)||db.posts.find(p=>p.id===id)||null;
  const id=prefix=>{let value;do{value=`${prefix}-${Date.now().toString(36)}-${(++sequence).toString(36)}`;}while([...db.posts,...db.comments,...db.participations].some(item=>item.id===value));return value;};
  const commit=(next,result={})=>{
    try{localStorage.setItem(key,JSON.stringify({version:1,...next}));}catch{return fail('No se pudo guardar el cambio en este navegador. Prueba con una imagen más liviana.');}
    db=next;document.dispatchEvent(new CustomEvent('qimera:community'));return {ok:true,...result};
  };
  const validatePost=values=>{
    const body=typeof values?.text==='string'?values.text.trim():'',category=values?.category;
    if(body.length>1500)return fail('La publicación puede tener hasta 1500 caracteres.');
    if(!categories.has(category))return fail('Elige una categoría para tu publicación.');
    if(values.image&&!photoOK(values.image.src))return fail('Selecciona una imagen JPG, PNG o WebP de hasta 1 MB.');
    if(values.image&&(!text(values.image.alt,180)||String(values.image.alt).length>180))return fail('Describe la imagen en un máximo de 180 caracteres.');
    const link=safeLink(values.link);
    if(values.link&&!link)return fail('Usa un enlace completo que empiece por https:// o http://.');
    if(!body&&!values.image&&!link)return fail('Agrega un texto, una imagen o un enlace.');
    return {ok:true,post:{category,text:body,link,...(values.image?{image:{src:values.image.src,alt:values.image.alt.trim()}}:{})}};
  };
  Q.communityStore={
    snapshot:()=>clone(db),
    posts:()=>[...db.posts.map(p=>({...p})).sort((a,b)=>b.createdAt.localeCompare(a.createdAt)),...D.posts.map(p=>({...p}))],
    getPost:id=>{const p=getPost(id);return p?clone(p):null;},
    comments:id=>clone(db.comments.filter(c=>c.postId===id)),
    stats:()=>({posts:db.posts.length,comments:db.comments.length,participations:db.participations.length,saved:db.saved.length}),
    safeLink,
    photoOK,
    addPost:values=>{
      const denied=permission();if(denied)return denied;
      const checked=validatePost(values);if(!checked.ok)return checked;
      if(db.posts.length>=100)return fail('Este prototipo admite hasta 100 publicaciones locales.');
      const post={...checked.post,id:id('p'),author:'self',createdAt:new Date().toISOString()};
      return commit({...db,posts:[...db.posts,post]},{id:post.id});
    },
    updatePost:(postId,values)=>{
      const denied=permission();if(denied)return denied;
      if(!db.posts.some(p=>p.id===postId))return fail('Solo puedes editar tus propias publicaciones.');
      const checked=validatePost(values);if(!checked.ok)return checked;
      return commit({...db,posts:db.posts.map(p=>p.id===postId?{...p,...checked.post,image:checked.post.image,edited:true}:p)},{id:postId});
    },
    deletePost:postId=>{
      const denied=permission();if(denied)return denied;
      if(!db.posts.some(p=>p.id===postId))return fail('Solo puedes eliminar tus propias publicaciones.');
      return commit({...db,posts:db.posts.filter(p=>p.id!==postId),comments:db.comments.filter(c=>c.postId!==postId),liked:db.liked.filter(id=>id!==postId),saved:db.saved.filter(id=>id!==postId)});
    },
    toggle:(kind,postId)=>{
      const denied=permission();if(denied)return denied;
      if(!['liked','saved'].includes(kind)||!getPost(postId))return fail('Esta publicación ya no está disponible.');
      const active=!db[kind].includes(postId);
      return commit({...db,[kind]:active?[...db[kind],postId]:db[kind].filter(id=>id!==postId)},{active});
    },
    addComment:(postId,value)=>{
      const denied=permission();if(denied)return denied;
      const body=typeof value==='string'?value.trim():'';
      if(!getPost(postId))return fail('Esta publicación ya no está disponible.');
      if(!body||body.length>500)return fail('Escribe un comentario de entre 1 y 500 caracteres.');
      if(db.comments.length>=300)return fail('Este prototipo admite hasta 300 comentarios locales.');
      const comment={id:id('c'),postId,text:body,createdAt:new Date().toISOString()};
      return commit({...db,comments:[...db.comments,comment]},{id:comment.id});
    },
    updateComment:(commentId,value)=>{
      const denied=permission();if(denied)return denied;
      const body=typeof value==='string'?value.trim():'';
      if(!body||body.length>500)return fail('Escribe un comentario de entre 1 y 500 caracteres.');
      if(!db.comments.some(c=>c.id===commentId))return fail('Este comentario ya no está disponible.');
      return commit({...db,comments:db.comments.map(c=>c.id===commentId?{...c,text:body,edited:true}:c)});
    },
    deleteComment:commentId=>{
      const denied=permission();if(denied)return denied;
      if(!db.comments.some(c=>c.id===commentId))return fail('Este comentario ya no está disponible.');
      return commit({...db,comments:db.comments.filter(c=>c.id!==commentId)});
    },
    saveParticipation:values=>{
      const denied=permission();if(denied)return denied;
      const title=typeof values?.title==='string'?values.title.trim():'',body=typeof values?.text==='string'?values.text.trim():'';
      if(!title||title.length>100||!body||body.length>1500)return fail('Agrega un título de hasta 100 caracteres y una propuesta de hasta 1500.');
      const link=safeLink(values.link);if(values.link&&!link)return fail('Usa un enlace completo que empiece por https:// o http://.');
      if(db.participations.length>=100)return fail('Este prototipo admite hasta 100 propuestas locales.');
      const item={id:id('r'),title,text:body,link,createdAt:new Date().toISOString(),status:'draft'};
      return commit({...db,participations:[...db.participations,item]},{id:item.id});
    },
    deleteParticipation:participationId=>{
      const denied=permission();if(denied)return denied;
      if(!db.participations.some(p=>p.id===participationId))return fail('Esta propuesta ya no está disponible.');
      return commit({...db,participations:db.participations.filter(p=>p.id!==participationId)});
    },
    reset:()=>{if(!Q.isDevelopment)return fail('No disponible.');return commit({posts:[],comments:[],participations:[],liked:[],saved:[]});}
  };
})();
