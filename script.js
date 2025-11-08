// Small interactive behaviors: menu filter, mobile nav toggle, reservation validation
document.addEventListener('DOMContentLoaded', function(){
  // Year in footer
  const yearEl = document.getElementById('year');
  if(yearEl) yearEl.textContent = new Date().getFullYear();

  // Mobile nav toggle
  const navToggle = document.querySelector('.nav-toggle');
  const siteNav = document.getElementById('site-nav');
  if(navToggle && siteNav){
    navToggle.addEventListener('click', ()=>{
      const expanded = navToggle.getAttribute('aria-expanded') === 'true';
      navToggle.setAttribute('aria-expanded', String(!expanded));
      siteNav.style.display = expanded ? 'none' : 'block';
    });
  }

  // Menu filtering
  const filters = document.querySelectorAll('.filter');
  const items = document.querySelectorAll('.menu-item');
  filters.forEach(btn=>btn.addEventListener('click', ()=>{
    filters.forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    const cat = btn.dataset.cat;
    items.forEach(it=>{
      if(cat === 'all' || it.dataset.category === cat) it.style.display = '';
      else it.style.display = 'none';
    });
  }));

  // Smooth scrolling for internal links
  document.querySelectorAll('a[href^="#"]').forEach(a=>{
    a.addEventListener('click', function(e){
      const hash = this.getAttribute('href');
      if(hash.length>1){
        e.preventDefault();
        const target = document.querySelector(hash);
        if(target) target.scrollIntoView({behavior:'smooth', block:'start'});
        // close mobile nav if open
        if(window.innerWidth <= 600 && siteNav && navToggle){
          siteNav.style.display = 'none'; navToggle.setAttribute('aria-expanded','false');
        }
      }
    });
  });

  // Reservation form validation + fake submit
  const form = document.getElementById('reservationForm');
  const msg = document.getElementById('formMsg');
  if(form){
    form.addEventListener('submit', function(e){
      e.preventDefault();
      const name = form.name.value.trim();
      const email = form.email.value.trim();
      const date = form.date.value;
      const party = parseInt(form.party.value,10);
      let errors = [];
      if(!name) errors.push('Please enter your name.');
      if(!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) errors.push('Please enter a valid email.');
      if(!date) errors.push('Please select date and time.');
      if(!party || party < 1) errors.push('Please enter a valid party size.');

      if(errors.length){
        if(msg) msg.textContent = errors.join(' ');
        return;
      }

      // Simulate submit success
      if(msg) msg.textContent = 'Thanks, ' + name + '! Your reservation request has been received. We will contact you by email.';
      form.reset();
    });
  }

  /* Shopping cart functionality */
  const CART_KEY = 'labubu_cart';
  let cart = [];

  const cartCountEl = document.getElementById('cartCount');
  const cartToggle = document.getElementById('cartToggle');
  const cartPanel = document.getElementById('cartPanel');
  const closeCart = document.getElementById('closeCart');
  const cartItemsEl = document.getElementById('cartItems');
  const cartTotalEl = document.getElementById('cartTotal');
  const clearCartBtn = document.getElementById('clearCart');
  const checkoutBtn = document.getElementById('checkoutBtn');

  function loadCart(){
    try{
      const raw = localStorage.getItem(CART_KEY);
      cart = raw ? JSON.parse(raw) : [];
    }catch(e){cart = []}
    renderCartCount();
  }

  function saveCart(){
    localStorage.setItem(CART_KEY, JSON.stringify(cart));
    renderCartCount();
    renderCartPanel();
  }

  function renderCartCount(){
    const totalCount = cart.reduce((s,i)=>s+i.qty,0);
    if(cartCountEl) cartCountEl.textContent = totalCount;
  }

  function formatPrice(n){return Number(n).toFixed(2)}

  function renderCartPanel(){
    if(!cartItemsEl) return;
    cartItemsEl.innerHTML = '';
    let total = 0;
    cart.forEach((item, idx)=>{
      total += item.price * item.qty;
      const row = document.createElement('div');
      row.className = 'cart-item';
      row.innerHTML = `
        <img src="${item.image||'images/Best Espresso.jfif'}" alt="${item.name}">
        <div class="info">
          <h4>${item.name}</h4>
          <p>$${formatPrice(item.price)} × ${item.qty} = $${formatPrice(item.price*item.qty)}</p>
        </div>
        <div class="qty-controls">
          <button data-idx="${idx}" class="decr">−</button>
          <div class="qty">${item.qty}</div>
          <button data-idx="${idx}" class="incr">+</button>
          <button data-idx="${idx}" class="remove" title="Remove">✕</button>
        </div>
      `;
      cartItemsEl.appendChild(row);
    });
    if(cartTotalEl) cartTotalEl.textContent = formatPrice(total);

    // attach listeners
    cartItemsEl.querySelectorAll('.incr').forEach(b=>b.addEventListener('click', (e)=>{
      const i = Number(e.currentTarget.dataset.idx);
      cart[i].qty += 1; saveCart();
    }));
    cartItemsEl.querySelectorAll('.decr').forEach(b=>b.addEventListener('click', (e)=>{
      const i = Number(e.currentTarget.dataset.idx);
      cart[i].qty = Math.max(0, cart[i].qty-1);
      if(cart[i].qty === 0) cart.splice(i,1);
      saveCart();
    }));
    cartItemsEl.querySelectorAll('.remove').forEach(b=>b.addEventListener('click', (e)=>{
      const i = Number(e.currentTarget.dataset.idx);
      cart.splice(i,1); saveCart();
    }));
  }

  // Add to cart buttons
  document.querySelectorAll('.add-to-cart').forEach(btn=>{
    btn.addEventListener('click', function(){
      const name = this.dataset.name || this.closest('.menu-item')?.querySelector('h3')?.textContent || 'Item';
      const price = Number(this.dataset.price || this.closest('.menu-item')?.querySelector('.meta')?.textContent.replace(/[^0-9.]/g,'' ) || 0);
      const image = this.closest('.menu-item')?.querySelector('img')?.getAttribute('src') || '';
      const existing = cart.find(i=>i.name === name && i.price === price);
      if(existing) existing.qty += 1; else cart.push({name, price, qty:1, image});
      saveCart();
      // small feedback
      this.textContent = 'Added ✓';
      setTimeout(()=> this.textContent = 'Add to cart', 900);
    });
  });

  // Cart toggle
  if(cartToggle){
    cartToggle.addEventListener('click', ()=>{
      const open = cartPanel.classList.toggle('open');
      cartPanel.setAttribute('aria-hidden', String(!open));
      cartToggle.setAttribute('aria-expanded', String(open));
      renderCartPanel();
    });
  }
  if(closeCart) closeCart.addEventListener('click', ()=>{cartPanel.classList.remove('open'); cartPanel.setAttribute('aria-hidden','true'); cartToggle.setAttribute('aria-expanded','false');});
  if(clearCartBtn) clearCartBtn.addEventListener('click', ()=>{cart = []; saveCart();});
  if(checkoutBtn) checkoutBtn.addEventListener('click', ()=>{
    if(cart.length === 0){ alert('Your cart is empty'); return; }
    // Simple simulated checkout
    alert('Thanks! Your order has been placed (demo).');
    cart = []; saveCart(); cartPanel.classList.remove('open');
  });

  // initialize
  loadCart(); renderCartPanel();
});
