/* Contenido editable. Los precios y datos todavía no confirmados se conservan como null. */
window.Qimera = {
  content: {
    edition: 'Qimera#00',
    manifesto: 'Qimera es una revista colaborativa que busca dar visibilidad a la manifestación de la identidad. Entendiendo a la identidad como un proceso dinámico y en constante transformación. Te invitamos a explorar quién eres a través del arte y la moda. Encuentra inspiración entre nuestras páginas e historias. Somos tu escenario. ¿Qué quieres mostrar?',
    instagram: 'https://www.instagram.com/qimera.magazine/',
    spotify: 'https://open.spotify.com/playlist/75WNMdIGbVBgZoWd0GB8Cj',
    spotifyEmbed: 'https://open.spotify.com/embed/playlist/75WNMdIGbVBgZoWd0GB8Cj?utm_source=generator',
    newsletter: { enabled: false },
    pages: [
      { path: '/', title: 'Inicio', stage: 2, description: 'Moda, arte, identidad y comunidad.' },
      { path: '/revista', title: 'Revista', stage: 3, description: 'La edición Qimera#00, entrevistas y procesos creativos.' },
      { path: '/revista/entrevistas', title: 'Entrevistas', parent: '/revista', stage: 3, exclusive: true, description: 'Conversaciones con quienes dan vida a Qimera.' },
      { path: '/revista/backstage', title: 'Backstage', parent: '/revista', stage: 3, exclusive: true, description: 'El detrás de escena y el moodboard Objetos Preciados.' },
      { path: '/coleccion', title: 'Colección', stage: 4, description: 'Prendas, prints y colaboraciones de la primera edición.' },
      { path: '/coleccion/exclusivo', title: 'Exclusivo Qimera', parent: '/coleccion', stage: 4, exclusive: true, description: 'La categoría de Colección reservada a suscriptores activos.' },
      { path: '/colaboradores', title: 'Colaboradores', stage: 5, description: 'Marcas, artistas, escritorxs e ilustradorxs de Qimera.' },
      { path: '/colaboradores/convocatorias', title: 'Próximas colaboraciones', parent: '/colaboradores', stage: 5, description: 'Un espacio para las próximas creaciones colectivas.' },
      { path: '/comunidad', title: 'Comunidad', stage: 6, description: 'El Muro de Qimera. Participar es gratuito y requiere una cuenta.' },
      { path: '/mi-cuenta', title: 'Mi cuenta', stage: 6, description: 'Tu perfil, tus pedidos, tus guardados y tu actividad.' },
      { path: '/mi-cuenta/pedidos', title: 'Mis pedidos', parent: '/mi-cuenta', stage: 6, description: 'Revisa tus pedidos.' },
      { path: '/mi-cuenta/guardados', title: 'Mis guardados', parent: '/mi-cuenta', stage: 6, description: 'Tu selección de prendas guardadas.' },
      { path: '/mi-cuenta/comunidad', title: 'Mi comunidad', parent: '/mi-cuenta', stage: 6, description: 'Tus publicaciones, comentarios y participaciones.' },
      { path: '/mi-cuenta/ajustes', title: 'Ajustes', parent: '/mi-cuenta', stage: 6, description: 'Gestiona tu perfil.' },
      { path: '/mi-cuenta/editar', title: 'Editar perfil', parent: '/mi-cuenta', stage: 6, description: 'Tu nombre, foto y presentación.' },
      { path: '/mi-cuenta/suscripcion', title: 'Mi suscripción', parent: '/mi-cuenta', stage: 7, description: 'Consulta y gestiona tu modalidad de suscripción.' },
      { path: '/suscripcion', title: 'Suscripción', stage: 7, description: 'Estándar Mensual, Estándar Anual, Premium y Coleccionista.' },
      { path: '/carrito', title: 'Carrito', parent: '/coleccion', stage: 4, description: 'Revisa tus prendas y ajusta las cantidades de tu selección.' },
      { path: '/informacion/preguntas-frecuentes', title: 'Preguntas frecuentes', stage: null, description: 'Las respuestas oficiales están pendientes de confirmación.' },
      { path: '/informacion/terminos', title: 'Términos y condiciones', stage: null, description: 'El contenido legal está pendiente de confirmación.' },
      { path: '/informacion/privacidad', title: 'Privacidad', stage: null, description: 'La política de privacidad se incorporará antes de activar servicios reales.' }
    ],
    products: [
      { id: 'polera-grafica', name: 'Polera Fuck The Clean Look', category: 'poleras', description: 'Polera de algodón estampada con serigrafía.', image: 'assets/prenda-polera.webp', source: 'Recurso 4@3x.png', price: 28990, catalogueFolio: 44 },
      { id: 'falda-cuadros', name: 'Falda Heart', category: 'faldas', description: 'Falda larga de popelina estampada con sublimación, adornada con cinta broderie.', image: 'assets/prenda-falda.webp', source: 'Recurso 15@3x.png', price: 35990, catalogueFolio: 46 },
      { id: 'short-tartan', name: 'Short Redcore', category: 'shorts', description: 'Short baggy de denim estampado.', image: 'assets/prenda-short.webp', source: 'Short baggy@2x (1).png', price: 40990, catalogueFolio: 43 },
      { id: 'vestido-patchwork', name: 'Vestido Qimera', category: 'vestidos', description: 'Vestido con un hombro y volantes.', image: 'assets/prenda-vestido.webp', source: 'Recurso 8@3x.png', price: 38990, catalogueFolio: 44 },
      { id: 'chaqueta-rosa', name: 'Poleron Q · Rosa', category: 'chaquetas', description: 'Poleron con gorro y orejas de conejo, hecho de franela estampado con serigrafía.', image: 'assets/prenda-chaqueta.webp', source: 'Recurso 9@3x.png', price: 30990, catalogueFolio: 45, gallery: [{ image: 'assets/prenda-chaqueta.webp', label: 'Frente', source: 'Recurso 9@3x.png' }, { image: 'assets/coleccion/chaqueta-rosa-espalda.png', label: 'Espalda', source: 'Recurso 10@3x.png' }] },
      { id: 'lazo-tartan', name: 'Cinta Redcore', category: 'accesorios', description: 'Cinta con forma de corbata.', image: 'assets/prenda-lazo.webp', source: 'Recurso 17@3x.png', price: 8990, catalogueFolio: 43 },
      { id: 'camisa-grafica', name: 'Camisa Freak Star', category: 'camisas', description: 'Camisa de popelina estampada con sublimación, adornada con parches serigrafiados.', image: 'assets/prenda-camisa.webp', source: 'camisa@4x.png', price: 30990, catalogueFolio: 43 },
      { id: 'tote-qimera', name: 'Totebag Qimera', category: 'accesorios', description: 'Totebag estampada con serigrafía.', image: 'assets/prenda-tote.webp', source: 'Recurso 16@3x.png', price: 12990, catalogueFolio: 46 },
      { id: 'chaqueta-negra', name: 'Poleron Q · Negro', category: 'chaquetas', description: 'Poleron con gorro y orejas de conejo, hecho de franela estampado con serigrafía.', image: 'assets/coleccion/chaqueta-negra-frente.png', source: 'Recurso 10@4x.png', price: 30990, catalogueFolio: 45, gallery: [{ image: 'assets/coleccion/chaqueta-negra-frente.png', label: 'Frente', source: 'Recurso 10@4x.png' }, { image: 'assets/coleccion/chaqueta-negra-espalda.png', label: 'Espalda', source: 'Recurso 11@4x.png' }] },
      { id: 'vestido-espirales', name: 'Vestido Kaos', category: 'vestidos', description: 'Vestido estilo jumper elasticado de malla, forrado, estampada con sublimación.', image: 'assets/coleccion/vestido-espirales.png', source: 'Recurso 11@3x.png', price: 27990, catalogueFolio: 44 },
      { id: 'falda-collage', name: 'Falda Girl Weird', category: 'faldas', description: 'Falda corta elasticada, estampada con sublimación.', image: 'assets/coleccion/falda-collage.png', source: 'Recurso 14@3x.png', price: 25990, catalogueFolio: 43 },
      { id: 'vestido-floral', name: 'Vestido Lolipop', category: 'vestidos', description: 'Vestido elasticado con falda y mangas amplias, estampada con sublimación.', image: 'assets/coleccion/vestido-floral.png', source: 'Recurso 18@3x.png', price: 33990, catalogueFolio: 43 },
      { id: 'falda-plisada', name: 'Falda Fairy', category: 'faldas', description: 'Sobre falda de encaje adornada con piedrería.', image: 'assets/coleccion/falda-plisada.png', source: 'Recurso 19@3x.png', price: 17990, catalogueFolio: 44 }
    ],
    plans: {
      visitor: { label: 'Visitante', member: false, subscribed: false },
      registered: { label: 'Usuario registrado no suscrito', member: true, subscribed: false },
      monthly: { label: 'Estándar Mensual activo', member: true, subscribed: true, price: 15000, renewal: 'mensual' },
      annual: { label: 'Estándar Anual activo', member: true, subscribed: true, price: null, renewal: 'anual' },
      premium: { label: 'Premium · mes especial activo', member: true, subscribed: true, price: 25000, nextPrice: 15000, renewal: 'mensual', extra: 'Accesorio exclusivo asociado a la edición.' },
      collector: { label: 'Coleccionista · mes especial activo', member: true, subscribed: true, price: 55000, nextPrice: 15000, renewal: 'mensual', extra: 'Una prenda de Colección. Selección y tallas por confirmar.' }
    }
  }
};

