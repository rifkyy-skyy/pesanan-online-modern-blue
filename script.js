/* Product data */
const products = [
  {id:'p1', name:'Roti Bakar Keju', price:12000, img:'https://images.unsplash.com/photo-1606755962777-6b3a5a9d49d3?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=1'},
  {id:'p2', name:'Sosis Bakar', price:15000, img:'https://images.unsplash.com/photo-1540189549336-e6e99c3679fe?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=2'},
  {id:'p3', name:'Pentol Bakar', price:8000, img:'https://images.unsplash.com/photo-1604908177809-6b43b6f3e3aa?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=3'},
  {id:'p4', name:'Es Teh', price:5000, img:'https://images.unsplash.com/photo-1617191516663-1b9af6f2b4be?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=4'},
  {id:'p5', name:'Es Alpukat', price:18000, img:'https://images.unsplash.com/photo-1615484479272-3b8a4ad9f8b2?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=5'},
  {id:'p6', name:'Es Jeruk', price:7000, img:'https://images.unsplash.com/photo-1550258987-190a2d41a8ba?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=6'},
  {id:'p7', name:'Es Mangga', price:14000, img:'https://images.unsplash.com/photo-1567306226416-28f0efdc88ce?q=80&w=800&auto=format&fit=crop&ixlib=rb-4.0.3&s=7'}
];

const rupiah = n => 'Rp ' + n.toLocaleString('id-ID');

/* CART in localStorage */
function loadCart(){ try{ return JSON.parse(localStorage.getItem('cart')||'[]'); }catch(e){ return []; } }
function saveCart(c){ localStorage.setItem('cart', JSON.stringify(c)); updateCartUI(); }

/* render products */
function renderProducts(){
  const root = document.getElementById('products');
  root.innerHTML='';
  products.forEach(p=>{
    const col = document.createElement('div'); col.className='col-12 col-sm-6 col-lg-4';
    col.innerHTML = `
      <div class="card card-product h-100">
        <img class="product-img" src="${p.img}" alt="${p.name}">
        <div class="card-body d-flex flex-column">
          <h5 class="card-title mb-1">${p.name}</h5>
          <div class="d-flex justify-content-between align-items-center mb-3">
            <div class="badge badge-price text-white p-2 rounded-pill">${rupiah(p.price)}</div>
            <small class="text-muted">Stok: ?</small>
          </div>
          <div class="mt-auto d-flex gap-2">
            <input type="number" min="1" value="1" id="qty_${p.id}" class="form-control form-control-sm" style="width:90px">
            <button class="btn btn-add btn-sm w-100" data-id="${p.id}">Tambah</button>
          </div>
        </div>
      </div>
    `;
    root.appendChild(col);
  });

  document.querySelectorAll('.btn-add').forEach(b=> b.addEventListener('click', ()=>{
    const id=b.dataset.id; const qty = Math.max(1, parseInt(document.getElementById('qty_'+id).value||1));
    addToCart(id, qty);
    showToast('Produk ditambahkan ke keranjang');
  }));
}

/* add to cart */
function addToCart(id, qty){
  const cart = loadCart();
  const prod = products.find(p=>p.id===id); if(!prod) return;
  const found = cart.find(i=>i.id===id);
  if(found) found.qty += qty; else cart.push({id:prod.id, name:prod.name, price:prod.price, qty});
  saveCart(cart);
}

/* update cart UI */
function updateCartUI(){
  const cart = loadCart();
  const count = cart.reduce((s,i)=>s+i.qty,0);
  document.getElementById('cartCount').textContent = count;
  const itemsDiv = document.getElementById('cartItems');
  if(cart.length===0){ itemsDiv.innerHTML = '<div class="text-muted">Keranjang kosong</div>'; document.getElementById('cartTotal').textContent = rupiah(0); return; }
  let html = `<div class="list-group">`;
  let total = 0;
  cart.forEach(it=>{
    const sub = it.price * it.qty; total += sub;
    html += `
      <div class="list-group-item d-flex justify-content-between align-items-center">
        <div>
          <div class="fw-bold">${it.name}</div>
          <small class="text-muted">${it.qty} x ${rupiah(it.price)}</small>
        </div>
        <div class="text-end">
          <div class="fw-bold">${rupiah(sub)}</div>
          <div class="mt-2">
            <button class="btn btn-sm btn-outline-secondary btn-dec" data-id="${it.id}">-</button>
            <button class="btn btn-sm btn-outline-secondary btn-inc" data-id="${it.id}">+</button>
            <button class="btn btn-sm btn-outline-danger btn-rem" data-id="${it.id}">Hapus</button>
          </div>
        </div>
      </div>
    `;
  });
  html += `</div>`;
  itemsDiv.innerHTML = html;
  document.getElementById('cartTotal').textContent = rupiah(total);

  document.querySelectorAll('.btn-inc').forEach(b=> b.addEventListener('click', ()=>{ changeQty(b.dataset.id,1); }));
  document.querySelectorAll('.btn-dec').forEach(b=> b.addEventListener('click', ()=>{ changeQty(b.dataset.id,-1); }));
  document.querySelectorAll('.btn-rem').forEach(b=> b.addEventListener('click', ()=>{ removeItem(b.dataset.id); }));
}

function changeQty(id, delta){
  const c=loadCart(); const it=c.find(x=>x.id===id); if(!it) return; it.qty = Math.max(1, it.qty + delta); saveCart(c);
}
function removeItem(id){ const c = loadCart().filter(x=>x.id!==id); saveCart(c); }

document.getElementById('clearCart').addEventListener('click', ()=>{ if(confirm('Kosongkan keranjang?')){ localStorage.removeItem('cart'); updateCartUI(); }});
document.getElementById('toCheckout').addEventListener('click', ()=>{ window.location.href='#checkout'; });

/* checkout */
document.getElementById('checkoutForm').addEventListener('submit', e=>{
  e.preventDefault();
  const cart = loadCart(); if(cart.length===0){ alert('Keranjang kosong'); return; }
  const order = {
    id: 'ORD'+Date.now(),
    customer: document.getElementById('name').value.trim(),
    phone: document.getElementById('phone').value.trim(),
    address: document.getElementById('address').value.trim(),
    payment: document.getElementById('payment').value,
    items: cart,
    total: cart.reduce((s,i)=>s+i.price*i.qty,0),
    createdAt: new Date().toISOString()
  };
  const orders = JSON.parse(localStorage.getItem('orders')||'[]'); orders.push(order); localStorage.setItem('orders', JSON.stringify(orders));
  localStorage.removeItem('cart'); updateCartUI();
  document.getElementById('orderResult').innerHTML = `<div class="alert alert-success">Pesanan berhasil dibuat — <strong>${order.id}</strong>. Total: <strong>${rupiah(order.total)}</strong></div><p class="small text-muted">Data pesanan tersimpan di browser (localStorage).</p>`;
  document.getElementById('checkoutForm').reset();
});

/* small toast */
function showToast(msg){
  const t = document.createElement('div'); t.className='toast align-items-center show'; t.style.position='fixed'; t.style.right='20px'; t.style.bottom='20px';
  t.innerHTML = `<div class="d-flex"><div class="toast-body">${msg}</div><button class="btn-close btn-close-white me-2 m-auto" onclick="this.parentElement.parentElement.remove()"></button></div>`;
  document.body.appendChild(t);
  setTimeout(()=>{ if(t.parentElement) t.remove(); },2000);
}

/* init */
renderProducts(); updateCartUI();
