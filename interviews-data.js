/* Transcripción de las páginas originales 32, 33, 35 y 36.
   La referencia visual se utiliza únicamente para diagramación. */
(() => {
  'use strict';
  const Q=window.Qimera;
  Q.interviewPath=id=>'/revista/entrevistas/'+(id==='lamestiza'?'la-mestiza':id);
  Q.interviewRoutes=Q.magazineData.interviews.map(item=>Q.interviewPath(item.id));
  Q.interviewForPath=path=>Q.magazineData.interviews.find(item=>Q.interviewPath(item.id)===path);
  Q.interviewTitle=path=>{const item=Q.interviewForPath(path);return item?'Entrevista a '+item.name:null;};
  Q.interviewEditorial={
    lamestiza:{
      name:'La Mestiza',
      person:'Melissa Cáceres',
      handle:'@lamestiza_',
      title:'Lo que no se dice, pero sí se siente.',
      source:{document:'Paginas Qimera.pdf',printedPages:[31,32,33,34,35,36],readerPages:[33,34,35,36,37,38]},
      introduction:[
        'Melissa Cáceres es una diseñadora de 29 años. Estudió Diseño de Vestuario en el 2017, en el Instituto Crearte.',
        'Tuvo una tienda en conjunto a una compañera del instituto, sin embargo, desde hace seis años se dedica por completo a su marca La Mestiza, creada a partir de la necesidad de buscar su identidad y representación auténtica.'
      ],
      questions:[
        {id:'nombre',page:32,question:'¿Por qué se llama La Mestiza?',answer:[
          'La Mestiza se llama así, en verdad, por Harry Potter... Partió por ahí, pero después sentí que, porque yo me llamo Melissa, ‘La Mestiza’, sentí que fue como un juego.'
        ]},
        {id:'identidad',page:33,question:'¿Qué sientes que tiene La Mestiza que sigue vigente hasta hoy y quizá con los otros proyectos no pudo ser?',answer:[
          'Yo creo que fue porque fui creando mi propia identidad y me fui soltando, fui siendo yo. Porque antes era un proyecto compartido, ahora era solo yo, explorándome a mí, lo que me gustaba a mí en realidad. Intento hacer realmente lo que me gusta a mí, siento que eso ha funcionado.'
        ]},
        {id:'melissa',page:33,question:'O sea, ¿hay algo de Melissa dentro de La Mestiza?',answer:['Sí, totalmente.']},
        {id:'valores',page:33,question:'¿Qué crees que caracteriza a tu marca? ¿Cuáles son, por ejemplo, los valores que tú intentas llevar dentro de tu marca?',answer:[
          'Yo pienso que me gusta que todo sea colaborativo con mis clientas, como que es un trabajo, no solo vender y ya, que es compartido. Porque yo no trabajo tanto con stock en sí, trabajo más a pedido. Entonces me gusta eso de poder hacer para todas las tallas, no solo como stock de ciertas tallas. Eso siento que sería.'
        ]},
        {id:'comunidad',page:33,question:'¿Crees que has logrado lograr una comunidad como con tus seguidores?',answer:[
          'Sí, yo encuentro que sí, siento que mis clientas son muy lindas, no sé, no he tenido nunca ningún problema, porque siento como que se entiende. Por eso te digo que siento que es colaborativo porque hay mucha comunicación; no es como solo la venta y ya, ¿cachai? Como que hay mucha cercanía, eso siento.'
        ]},
        {id:'sensibilidad',page:35,question:'¿Qué crees que los demás encuentran en La Mestiza que les permite encontrarse a ellos también?',answer:[
          'Yo siento que es la fragilidad, no sé, siento que yo me identifico mucho con lo sensible, que no es algo malo la sensibilidad en sí.',
          '“Puede ser una mujer muy sensible o dulce, pero no quiere decir que eres tonta” esa es mi fuerte, la verdad.'
        ]},
        {id:'desafios',page:35,question:'¿Cuáles han sido los desafíos que tú has visto a lo largo de estar creando tu marca?',answer:[
          'Hay muchísimo, muchísimo, muchísimo. Psicológicamente, muchísimo.'
        ]},
        {id:'mostrarse',page:35,question:'¿Puedes profundizar sobre eso?',answer:[
          'Es un estrés siento. Tener una marca es lindo, pero también de forma un poco estresante porque pongo todo de mí y a veces dudo mucho de “si eso está bien” o “eso va a gustar” o “si voy por ahí”, “voy por allá”. Entonces siento que igual eso es una lucha psicológica conmigo misma porque siento que',
          '“no es fácil mostrarse al mundo, mostrar lo de uno; hay que tener fuerza, o valentía.”'
        ]},
        {id:'objetivos',page:36,question:'¿Cuáles son los objetivos que tienes? A corto plazo y a largo plazo.',answer:[
          'Yo creo que te diría que mi objetivo a largo plazo sería crear una comunidad más grande de lo que ya está, porque siento que aún está el espacio, siento que falta que sea un poquito más grande. Y me gustaría tener algún espacio, algún lugar colaborativo, no solo yo, sino como más marcas, eso me llama.'
        ]},
        {id:'espacio',page:36,question:'¿Te gustaría tener un espacio físico entonces?',answer:[
          'Sí, para poder tener mi marca y más marcas. No necesariamente de vestuario, sino puede ser joyería y accesorios.'
        ]},
        {id:'palabras',page:36,question:'Si tuvieras que definirte a ti en una palabra y a tu marca en una palabra, ¿cuáles serían esas palabras?',answer:[
          'Qué difícil. Puede ser sensibilidad. Y mi marca yo diría que puede ser emociones.'
        ]},
        {id:'consejo',page:36,question:'¿Qué consejos le darías a alguien esté empezando y está atravesando por estos miedos o desafíos?',answer:[
          'El consejo que le daría sería que lo haga igual, aunque tenga ese miedo. Porque al final “por algo está sintiendo que lo quiere hacer”. Siento que al final esa era la lucha interna que sentía yo, como que lo quería hacer, pero sentía un temor. Pero hay que hacerlo, porque si no nos quedamos con las ganas.'
        ]}
      ],
      quotes:[
        {question:'identidad',text:'Intento hacer realmente lo que me gusta a mí, siento que eso ha funcionado.'},
        {question:'sensibilidad',text:'Puede ser una mujer muy sensible o dulce, pero no quiere decir que eres tonta'},
        {question:'consejo',text:'Pero hay que hacerlo, porque si no nos quedamos con las ganas.'}
      ],
      photos:{
        hero:'assets/entrevistas/dsc01085.jpg',
        standing:'assets/entrevistas/dsc01045.jpg',
        profile:'assets/entrevistas/dsc01052.jpg',
        front:'assets/entrevistas/dsc01063.jpg',
        leaning:'assets/entrevistas/dsc01110.jpg',
        seated:'assets/entrevistas/dsc01154.jpg',
        wide:'assets/entrevistas/dsc01174.jpg',
        glasses:'assets/entrevistas/dsc01236.jpg',
        shoulder:'assets/entrevistas/dsc01239.jpg',
        hands:'assets/entrevistas/dsc01241.jpg',
        close:'assets/entrevistas/dsc01253.jpg',
        closing:'assets/entrevistas/dsc01272.jpg'
      }
    },
    'kony-vera':{
      name:'Kony Vera',role:'Creadora de Qimera',pending:true,
      image:'assets/entrevistas/kony-vera.png',
      introduction:'Kony Vera es la creadora de Qimera.'
    }
  };
})();
