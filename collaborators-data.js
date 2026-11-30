(() => {
  'use strict';
  const Q=window.Qimera,D=Q.magazineData;
  const categories=[
    {id:'todos',label:'Todos'},{id:'moda',label:'Moda'},{id:'produccion',label:'Producción'},
    {id:'fotografia',label:'Fotografía'},{id:'diseno',label:'Diseño gráfico'},
    {id:'escritura',label:'Escritura'},{id:'modelo',label:'Modelo'},
    {id:'maquillaje',label:'Maquillaje'},{id:'backstage',label:'Backstage'}
  ];
  const slug=text=>text.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  const roleCategories={'Producción y gestión':'produccion','Fotografía':'fotografia','Diseño gráfico':'diseno','Escrito':'escritura','Modelo':'modelo','Maquillaje':'maquillaje','Apoyo de backstage':'backstage'};
  const brandSlugs={babyangel:'babyangel',malvidal:'malvidal',lamestiza:'la-mestiza',miaumiau:'miaumiau',yuichan:'yui-chan'};
  const brands=D.interviews.filter(item=>!item.pending).map(item=>{
    const editorial=Q.interviewEditorial[item.id];
    const photos=Array.isArray(editorial.photos)?editorial.photos.map(photo=>({src:photo.src,alt:photo.alt})):Object.values(editorial.photos).map(src=>({src,alt:'Fotografía editorial de '+item.name+' para Qimera#00.'}));
    return {id:item.id,slug:brandSlugs[item.id],name:item.name,kind:'marca',roles:['Diseño de vestuario','Marca · Entrevista'],categories:['moda'],edition:'Qimera#00',image:item.image,imageAlt:'Imagen editorial de '+item.name+' en Qimera#00.',creator:editorial.person||null,introduction:'Marca de diseño de vestuario participante en la primera edición de Qimera.',interviewId:item.id,teaser:item.title,gallery:photos.slice(0,4),source:'Archivo editorial y entrevista original de Qimera#00.'};
  });
  const team=D.credits.people.map(person=>{
    const isCreator=person.name==='Kony Vera';
    return {id:slug(person.name),slug:slug(person.name),name:person.name,kind:'equipo',roles:isCreator?['Creadora de Qimera',...person.roles]:[...person.roles],categories:[...new Set(person.roles.map(role=>roleCategories[role]).filter(Boolean))],edition:'Qimera#00',image:isCreator?'assets/entrevistas/kony-vera.png':null,imageAlt:isCreator?'Retrato de Kony Vera proporcionado para Qimera.':null,creator:null,introduction:isCreator?'Kony Vera es la creadora de Qimera y participa en la producción y gestión de su primera edición.':'Su participación en Qimera#00: '+person.roles.join(' y ')+'.',interviewId:isCreator?'kony-vera':null,interviewPending:isCreator,gallery:[],source:'Créditos originales de Qimera#00.',sourcePages:[...person.sourcePages]};
  });
  Q.collaboratorsData={edition:'Qimera#00',categories,people:[...brands,...team],avatarAssignments:{},applicationDisciplines:['Moda','Ilustración','Fotografía','Escritura','Arte','Diseño gráfico','Modelo','Maquillaje','Producción','Backstage'],sourceNote:'Los avatares de 10_Colaboradores no se asignan sin la relación de nombres facilitada por el usuario.'};
  const sheets=[
    {src:'assets/colaboradores/roster-creacion.png',width:1317,height:382,y:34,x:26,count:6},
    {src:'assets/colaboradores/roster-fotografia.png',width:1313,height:358,y:34,x:35,count:6},
    {src:'assets/colaboradores/roster-modelos.png',width:1111,height:390,y:68,x:39,count:5},
    {src:'assets/colaboradores/roster-equipo.png',width:1146,height:367,y:56,x:71,count:5}
  ];
  const roster=[
    ['kony-vera','Kony Vera',['Diseñadora','Creadora de Qimera'],['produccion','diseno'],'kxnekx',0,0],
    ['kate-lopez','Kate Lopez',['Producción'],['produccion'],'arrebol.png',0,1],
    ['babyangel','Baby Angel Desing',['Marca'],['moda'],'babyangel.desing',0,2],
    ['malvidal','Mal Vidal',['Marca'],['moda'],'mal.vidal',0,3],
    ['yuichan','Yui Chan Store',['Marca'],['moda'],'yui_chan_store',0,4],
    ['lamestiza','La Mestiza Ropa & Diseño',['Marca'],['moda'],'lamestiza_',0,5],
    ['miaumiau','Miau Miau',['Marca'],['moda'],'miaumiautienda',1,0],
    ['alvaro-pinto','Alvaro Pinto',['Fotografía'],['fotografia'],'alvar.okzo',1,1],
    ['daniel-salazar','Daniel Salazar',['Fotografía'],['fotografia'],'vansalentin',1,2],
    ['levy','Levy',['Modelaje'],['modelo'],'levy_crowley',1,3],
    ['macarena-del-pino','Macarena DelPino',['Modelaje'],['modelo'],'maca.negra',1,4],
    ['debora','Debora',['Modelaje'],['modelo'],'r4bbit0_',1,5],
    ['fran-cerati','Fran Cerati',['Modelaje'],['modelo'],'francerati',2,0],
    ['mikaela','Mikaela',['Modelaje'],['modelo'],'mikabss',2,1],
    ['alma','Alma',['Modelaje'],['modelo'],'3iris.u',2,2],
    ['alain','Alain',['Modelaje'],['modelo'],'welcomtobangk0k',2,3],
    ['miyu','Miyu',['Modelaje'],['modelo'],'moenemunyan',2,4],
    ['franki','Franki',['Maquillaje'],['maquillaje'],'frankierowilldie',3,0],
    ['cami-verdejo','Cami Verdejo',['Maquillaje'],['maquillaje'],'camiverdejo.mua',3,1],
    ['nicole-gonzales','Nicole Gonzales',['Apoyo Backstage'],['backstage'],'itsvenus',3,2],
    ['odalys-alarcon','Odalys Alarcon',['Apoyo Backstage'],['backstage'],'_epifania_',3,3],
    ['estefani-louis','Estefanie',['Diseño Gráfico'],['diseno'],'by.Onyx',3,4]
  ];
  const known=new Map(Q.collaboratorsData.people.map(person=>[person.id,person]));
  Q.collaboratorsData.people=roster.map(([id,name,roles,categories,handle,sheetIndex,column])=>{
    const base=known.get(id),sheet=sheets[sheetIndex];
    return {...base,id,name,roles,categories,handle,creditName:base.name,creditRoles:base.roles,avatar:{src:sheet.src,width:sheet.width,height:sheet.height,x:sheet.x+225*column,y:sheet.y,size:141},source:base.source+' Nombre, rol, cuenta y avatar según la lista suministrada por el usuario.'};
  });
  Q.collaboratorsData.categories.find(category=>category.id==='diseno').label='Diseño';
  const macarena=Q.collaboratorsData.people.find(person=>person.id==='macarena-del-pino');
  macarena.introduction='Modelo de la sesión editorial de Yui Chan Store para Qimera#00.';
  macarena.profileImage='assets/entrevistas/yuichan-dsc04767.jpg';
  macarena.profileImageAlt='Macarena DelPino con vestido azul oscuro de cuello blanco en la sesión de Yui Chan Store para Qimera#00.';
  macarena.gallery=[
    {src:'assets/entrevistas/yuichan-dsc04789.jpg',alt:'Macarena DelPino con vestido azul oscuro y cuello blanco, levantando un pie. Editorial Yui Chan Store · Qimera#00.',source:'06_Fotos/Yui-chan/DSC04789.jpg; folio 58'},
    {src:'assets/colaboradores/macarena-yuichan-dsc04819.jpg',alt:'Composición con dos participantes en la sesión de Yui Chan Store, con gestos de manos. Qimera#00.',source:'06_Fotos/Yui-chan/DSC04819.jpg; folio 56'},
    {src:'assets/colaboradores/macarena-yuichan-dsc04826.jpg',alt:'Fotografía de dos participantes con vestidos azul y rojo en la sesión de Yui Chan Store. Qimera#00.',source:'06_Fotos/Yui-chan/DSC04826.jpg; folio 56'}
  ];
  macarena.galleryContext='Modelaje · Yui Chan Store · Qimera#00';
  macarena.source+=' Instagram corregido a maca.negra por el usuario. Fotografías vinculadas al editorial indicado en su referencia.';
  Q.collaboratorsData.categories=Q.collaboratorsData.categories.filter(category=>category.id!=='escritura');
  Q.collaboratorsData.sourceNote='Lista de 22 colaboradores facilitada por el usuario. Las fichas sin biografía adicional conservan una presentación base; los créditos originales de la revista se mantienen sin modificar.';
  Q.collaboratorsData.editions=[{id:'qimera-00',label:'Qimera#00 · Primera edición'}];
  const excerptIndex={lamestiza:0,babyangel:2,malvidal:0,miaumiau:0,yuichan:0};
  for(const person of Q.collaboratorsData.people){
    person.editions=['qimera-00'];
    const editorial=Q.interviewEditorial[person.interviewId];
    if(editorial?.quotes?.length&&!person.interviewPending){const quote=editorial.quotes[excerptIndex[person.interviewId]||0];person.excerpt={text:quote.text,question:quote.question,author:editorial.person||person.name,edition:'Qimera#00'};}
  }
  Q.collaboratorRoutes=Q.collaboratorsData.people.map(person=>'/colaboradores/'+person.slug);
})();
