/* Muestras editoriales para revisar el Muro; no representan aportes de usuarios reales. */
(() => {
  'use strict';
  const Q=window.Qimera;
  const categories=[['todos','Todo'],['looks','Looks'],['arte','Arte'],['referentes','Referentes'],['conversacion','Conversación'],['proyectos','Proyectos']];
  const authors=[
    {id:'perfil-creativo',username:'perfil.creativo',name:'Perfil creativo',initial:'✦',bio:'Un perfil de ejemplo para explorar arte, recortes y procesos.'},
    {id:'perfil-moda',username:'perfil.moda',name:'Perfil de moda',initial:'♡',bio:'Un perfil de ejemplo para compartir looks y formas de expresión.'},
    {id:'perfil-proyectos',username:'perfil.proyectos',name:'Perfil de proyectos',initial:'Q',bio:'Un perfil de ejemplo para descubrir procesos y proyectos.'},
    {id:'archivo-qimera',username:'archivo.qimera',name:'Archivo Qimera',initial:'Q',bio:'Material del archivo de Qimera usado para presentar el Muro.'}
  ];
  const posts=[
    {id:'ejemplo-look',author:'perfil-moda',category:'looks',text:'Un color, una textura y las ganas de probar algo distinto. Un espacio para compartir tu forma de expresarte. #looks #moda #qimera',image:{src:'assets/editorial-yuichan.webp',alt:'Fotografía del archivo editorial de Qimera, usada como ejemplo de un look.'},credit:'Archivo editorial Qimera#00 · Yui Chan Store.'},
    {id:'ejemplo-proyecto',author:'perfil-proyectos',category:'proyectos',text:'Ideas que salen del cuaderno: comparte tus pruebas, tus procesos y lo que aprendiste en el camino. #proyectos #diseno #qimera',image:{src:'assets/prenda-tote.webp',alt:'Diseño de Totebag Qimera del catálogo de la primera edición.'},credit:'Diseño de Colección Qimera#00 · Totebag Qimera.'},
    {id:'ejemplo-referentes',author:'archivo-qimera',category:'referentes',text:'Un punto de partida para reunir referencias de moda, identidad y creación. ¿Qué guardarías en tu archivo de inspiración? #referentes #editorial',image:{src:'assets/revista-portada.webp',alt:'Portada original de la revista Qimera#00.'},credit:'Portada original de Qimera#00.'},
    {id:'ejemplo-conversacion',author:'perfil-creativo',category:'conversacion',text:'¿Qué detalle hace que una prenda se sienta tuya? Podemos empezar una conversación desde una textura, un recuerdo o una forma de llevarla. #identidad #conversacion'}
  ].map((post,index)=>({...post,example:true,order:index}));
  Q.communityData={categories,authors,posts};
  Q.communityRoutes=[...new Set(['/comunidad','/comunidad/mis-publicaciones','/comunidad/guardados','/comunidad/convocatorias','/comunidad/normas','/comunidad/perfil/mi-perfil',...authors.map(author=>'/comunidad/perfil/'+author.id),...posts.map(post=>'/comunidad/publicacion/'+post.id)])];
})();
