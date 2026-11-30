(() => {
  const Q = window.Qimera;
  const previewPosts = [
    {
      category:'arte', label:'Arte', profile:'Perfil creativo', avatar:'✦', title:'Fuera del molde.',
      media:`<div class="wall-post-media wall-media-art" role="img" aria-label="Collage de ejemplo con estrellas, recortes y el texto Fuera del molde"><span class="wall-art-paper">Fuera<br>del <em>molde.</em></span>${Q.doodle('asterisk','wall-art-asterisk')}<img src="assets/estrella-dibujo.webp" alt="" width="70" height="70"><span class="scrap-tape wall-art-tape" aria-hidden="true"></span></div>`,
      copy:'Recortes, texturas y una idea que todavía está tomando forma. ¿Qué estás creando tú?'
    },
    {
      category:'looks', label:'Looks', profile:'Perfil de moda', avatar:'♡', title:'Vestirse también es crear.',
      media:`<div class="wall-post-media wall-media-look"><img src="assets/editorial-yuichan.webp" alt="Fotografía del archivo editorial de Qimera, usada como ejemplo de un look" width="600" height="700" loading="lazy"><span class="wall-photo-label">Un look, muchas versiones.</span></div>`,
      copy:'Un color, una textura y las ganas de probar algo distinto. Un espacio para compartir tu forma de expresarte.'
    },
    {
      category:'proyectos', label:'Proyectos', profile:'Perfil de proyectos', avatar:'Q', title:'Del boceto al objeto.',
      media:`<div class="wall-post-media wall-media-project"><img src="assets/prenda-tote.webp" alt="Diseño original de tote Qimera como ejemplo de un proyecto creativo" width="500" height="500" loading="lazy"><span class="wall-project-sticker">en proceso</span>${Q.doodle('sparkles','wall-project-sparkles')}</div>`,
      copy:'Ideas que salen del cuaderno: comparte tus pruebas, tus procesos y lo que aprendiste en el camino.'
    }
  ];
  Q.communityPreview = () => `<section class="wall-preview" aria-labelledby="wall-preview-title">
    <header class="wall-preview-header"><div><span class="wall-preview-tag">Vista previa del Muro</span><h3 id="wall-preview-title">Tu espacio en <span>Qimera.</span></h3><p>Obras, looks y proyectos. Un lugar para crear, compartir y encontrarnos.</p></div>${Q.linkButton('Ir al Muro','/comunidad','wall-open-button')}</header>
    <div class="wall-toolbar"><div class="wall-filters" role="group" aria-label="Filtrar publicaciones de ejemplo">${[['todos','Todo'],['arte','Arte'],['looks','Looks'],['proyectos','Proyectos']].map(([id,label])=>`<button type="button" class="wall-filter" data-wall-filter="${id}" aria-pressed="${id==='todos'}">${label}</button>`).join('')}</div><span class="wall-result-count" role="status">3 publicaciones de ejemplo</span></div>
    <div class="wall-posts">${previewPosts.map(post=>`<article class="wall-post" data-wall-category="${post.category}">
      <header class="wall-post-header"><span class="wall-avatar ${post.category}" aria-hidden="true">${post.avatar}</span><div><strong>${post.profile}</strong><span>${post.label} · ejemplo</span></div></header>
      ${post.media}<div class="wall-post-copy"><h4>${post.title}</h4><p>${post.copy}</p></div>
      <footer class="wall-post-actions"><button type="button" class="wall-like" data-wall-like aria-pressed="false" aria-label="Me inspira: ${post.title}">${Q.icon('heart',20)}<span>Me inspira</span></button><details class="wall-comments"><summary>Comentar</summary><form class="wall-comment-form"><label for="wall-comment-${post.category}">Tu comentario de ejemplo</label><textarea id="wall-comment-${post.category}" name="comment" rows="2" maxlength="240" required placeholder="Comparte una idea..."></textarea><button type="submit" class="wall-comment-submit">Agregar comentario</button></form><ul class="wall-comment-list" aria-live="polite"></ul></details></footer>
    </article>`).join('')}</div>
    <p class="wall-preview-note">Muro Qimera gratuito. Esta muestra usa publicaciones de ejemplo; tus pruebas aquí no se publican.</p>
  </section>`;
})();
