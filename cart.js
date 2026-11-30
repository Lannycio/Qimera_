(() => {
  'use strict';
  const Q=window.Qimera;
  const amount=p=>`${Q.money(Q.productPrice(p))} CLP`;
  const itemRow=({id,quantity,product:p})=>`<article class="cart-item" data-cart-row="${id}"><a class="cart-item-image" data-route href="${Q.url('/coleccion/producto/'+id)}"><img src="${p.image}" alt="${Q.escape(p.name)}" width="170" height="170"></a><div class="cart-item-copy"><p class="collection-overline">Qimera#00</p><h2><a data-route href="${Q.url('/coleccion/producto/'+id)}">${Q.escape(p.name)}</a></h2><p class="cart-unit-price">${amount(p)} <span>por unidad</span></p><div class="cart-quantity"><button type="button" data-cart-step="-1" data-cart-id="${id}" aria-label="Quitar una unidad de ${Q.escape(p.name)}" ${quantity===1?'disabled':''}>−</button><label class="cart-quantity-label"><span class="cart-visually-hidden">Cantidad de ${Q.escape(p.name)}</span><input type="number" min="1" max="99" step="1" inputmode="numeric" value="${quantity}" data-cart-quantity="${id}"></label><button type="button" data-cart-step="1" data-cart-id="${id}" aria-label="Sumar una unidad de ${Q.escape(p.name)}" ${quantity===99?'disabled':''}>+</button></div></div><div class="cart-item-end"><button type="button" class="cart-remove" data-cart-remove="${id}" aria-label="Eliminar ${Q.escape(p.name)} del carrito">${Q.icon('close',20)}<span>Quitar</span></button><p>${Q.money(Q.productPrice(p)*quantity)}<span> CLP</span></p></div></article>`;
  Q.cartPage=()=>{
    const items=Q.cartItems(),count=Q.cartCount(),total=Q.cartTotal();
    return `<div class="collection-page collection-cart-page"><div class="collection-inner"><button type="button" class="back-link collection-back" data-back="/coleccion">Volver a Colección</button><header class="cart-header"><p class="collection-edition">Tu selección · Qimera#00</p><h1 id="cart-title" tabindex="-1">Tu carrito</h1><p>Prendas para mezclar a tu manera.</p></header>${items.length?`<div class="cart-layout"><section class="cart-items" aria-label="Prendas del carrito">${items.map(itemRow).join('')}</section><aside class="cart-summary" aria-labelledby="cart-summary-title"><h2 id="cart-summary-title">Tu selección</h2><p class="cart-demo-label">Precios de Qimera#00 · Carrito de prueba</p><dl><div><dt>${count} ${count===1?'artículo':'artículos'}</dt><dd>${Q.money(total)} CLP</dd></div><div><dt>Envío</dt><dd>Por calcular</dd></div><div class="cart-total"><dt>Subtotal</dt><dd>${Q.money(total)} CLP</dd></div></dl><button type="button" class="pill-button cart-review-button" data-cart-review>Revisar pedido</button><p class="cart-summary-note">Las tallas y la disponibilidad se confirmarán antes de habilitar la compra.</p>${Q.linkButton('Seguir explorando','/coleccion','cart-continue')}</aside></div><dialog id="cart-review-dialog" class="q-dialog cart-review-dialog" aria-labelledby="cart-review-title"><div class="dialog-head"><h2 id="cart-review-title">Tu selección Qimera</h2><button type="button" class="icon-button" data-dialog-close aria-label="Cerrar revisión">${Q.icon('close')}</button></div><div class="dialog-body"><p class="cart-demo-label">Vista de prueba · Precios de Qimera#00</p><ul class="cart-review-items">${items.map(({product,quantity})=>`<li><span>${quantity} × ${Q.escape(product.name)}</span><strong>${Q.money(Q.productPrice(product)*quantity)} CLP</strong></li>`).join('')}</ul><p class="cart-review-total">Subtotal: <strong>${Q.money(total)} CLP</strong></p><p>No se ha realizado ningún pedido ni cobro.</p><button type="button" class="pill-button" data-dialog-close>Seguir revisando</button></div></dialog>`:`<section class="cart-empty">${Q.icon('bag',48)}<h2>Tu próxima mezcla empieza aquí.</h2><p>Explora la colección y agrega las prendas que te representen.</p>${Q.linkButton('Explorar Colección','/coleccion')}</section>`}</div></div>`;
  };
  Q.cartStateChanged=()=>{
    document.querySelectorAll('[data-cart-count]').forEach(el=>{el.textContent=String(Q.cartCount());});
    if(Q.currentPath!=='/carrito')return;
    const active=document.activeElement,row=active?.closest('[data-cart-row]'),id=row?.dataset.cartRow;
    const step=active?.getAttribute('data-cart-step'),isQuantity=active?.hasAttribute('data-cart-quantity');
    const main=document.getElementById('main-content'),y=window.scrollY;
    main.innerHTML=Q.cartPage();
    const newRow=id?main.querySelector('[data-cart-row="'+id+'"]'):null;
    let focus=newRow&&(isQuantity?newRow.querySelector('[data-cart-quantity]'):step!==null?newRow.querySelector('[data-cart-step="'+step+'"]'):newRow.querySelector('[data-cart-remove]'));
    if(focus?.disabled)focus=newRow.querySelector('[data-cart-quantity]');
    if(row)(focus||main.querySelector('[data-cart-quantity]')||document.getElementById('cart-title'))?.focus({preventScroll:true});
    window.scrollTo({top:y,behavior:'instant'});
  };
  Q.cartClick=event=>{
    const add=event.target.closest('[data-cart-add]');if(add){if(!Q.addToCart(add.dataset.cartAdd))Q.toast('La cantidad máxima de prueba por prenda es 99.');return true;}
    const step=event.target.closest('[data-cart-step]');if(step){const item=Q.state.cart.find(item=>item.id===step.dataset.cartId);if(item)Q.setCartQuantity(item.id,item.quantity+Number(step.dataset.cartStep));return true;}
    const remove=event.target.closest('[data-cart-remove]');if(remove){Q.removeFromCart(remove.dataset.cartRemove);return true;}
    if(event.target.closest('[data-cart-review]')){if(Q.cartCount())document.getElementById('cart-review-dialog')?.showModal();return true;}
    if(event.target.id==='cart-review-dialog'){const box=event.target.getBoundingClientRect();if(event.clientX<box.left||event.clientX>box.right||event.clientY<box.top||event.clientY>box.bottom)event.target.close();return true;}
    return false;
  };
  Q.cartChange=event=>{
    const id=event.target.dataset.cartQuantity;if(!id)return;
    if(!Q.setCartQuantity(id,Number(event.target.value))){event.target.value=Q.state.cart.find(item=>item.id===id)?.quantity||1;Q.toast('Escribe una cantidad entera entre 1 y 99.');}
  };
})();
