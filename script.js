
    const PRODUCTS = [
      {id:1, name:'Headphones', price:6499, img:'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300', cat:'Electronics'},
      {id:2, name:'MacBook Pro', price:124999, img:'https://images.unsplash.com/photo-1517336714731-489689fd1ca8?w=300', cat:'Electronics'},
      {id:3, name:'Smart Watch', price:24999, img:'https://images.unsplash.com/photo-1579586337278-3befd40fd17a?w=300', cat:'Electronics'},
      {id:4, name:'Backpack', price:2999, img:'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=300', cat:'Accessories'},
      {id:5, name:'Shoes', price:4999, img:'https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300', cat:'Fashion'},
      {id:6, name:'iPhone', price:49999, img:'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?w=300', cat:'Electronics'},
      {id:7, name:'Camera', price:54999, img:"https://images.unsplash.com/photo-1606980790024-b8e1e9e87f7d?w=300", cat:'Electronics'}
    ];
    const CODES = {
      'SAVE10': {type:'%', val:10, desc:'10% off'},
      'SAVE20': {type:'%', val:20, desc:'20% off'},
      'FLAT500': {type:'fixed', val:500, desc:'₹500 off'}
    };
    let cart = {}, code = null;

    function init() {
      document.getElementById('products').innerHTML = PRODUCTS.map(p => `
        <div class="product">
          <img src="${p.img}" alt="${p.name}">
          <h3>${p.name}</h3>
          <p>${p.cat}</p>
          <div style="display:flex; justify-content:space-between; align-items:center; margin-top:8px;">
            <span class="price">₹${p.price.toLocaleString('en-IN')}</span>
            <button class="btn btn-add" onclick="add(${p.id})">Add</button>
          </div>
        </div>
      `).join('');
      update();
    }

    function add(id) {
      const p = PRODUCTS.find(x => x.id === id);
      cart[id] = cart[id] ? {...cart[id], qty: cart[id].qty + 1} : {...p, qty: 1};
      update();
    }

    function updateQty(id, d) {
      if (cart[id]) {
        cart[id].qty += d;
        if (cart[id].qty <= 0) delete cart[id];
      }
      update();
    }

    function remove(id) {
      delete cart[id];
      update();
    }

    function calc() {
      const items = Object.values(cart);
      const sub = items.reduce((s, i) => s + i.price * i.qty, 0);
      let discAmt = 0;
      if (code && CODES[code]) {
        const c = CODES[code];
        discAmt = c.type === '%' ? sub * c.val / 100 : c.val;
      }
      const afterDisc = sub - discAmt;
      const taxAmt = afterDisc * 0.08;
      const tot = afterDisc + taxAmt;
      return {sub, discAmt, taxAmt, tot};
    }

    function update() {
      const items = Object.values(cart);
      const cnt = items.reduce((s, i) => s + i.qty, 0);
      document.getElementById('count').textContent = cnt;

      if (items.length === 0) {
        document.getElementById('empty').style.display = 'block';
        document.getElementById('cartContent').classList.add('hidden');
      } else {
        document.getElementById('empty').style.display = 'none';
        document.getElementById('cartContent').classList.remove('hidden');
        
        document.getElementById('items').innerHTML = items.map(i => `
          <div class="cart-item">
            <div class="item-header">
              <div><strong>${i.name}</strong><br><span class="price">₹${i.price.toLocaleString('en-IN')}</span></div>
              <button onclick="remove(${i.id})" style="border:none; background:none; color:red; cursor:pointer; font-size:18px;">🗑️</button>
            </div>
            <div class="qty-control">
              <div style="display:flex; gap:8px; align-items:center;">
                <button class="qty-btn" onclick="updateQty(${i.id}, -1)">-</button>
                <span style="font-weight:600; min-width:25px; text-align:center;">${i.qty}</span>
                <button class="qty-btn" onclick="updateQty(${i.id}, 1)">+</button>
              </div>
              <strong>₹${(i.price * i.qty).toLocaleString('en-IN')}</strong>
            </div>
          </div>
        `).join('');

        const {sub, discAmt, taxAmt, tot} = calc();
        document.getElementById('sub').textContent = `₹${sub.toLocaleString('en-IN')}`;
        document.getElementById('tax').textContent = `₹${Math.round(taxAmt).toLocaleString('en-IN')}`;
        document.getElementById('tot').textContent = `₹${Math.round(tot).toLocaleString('en-IN')}`;
        
        if (code) {
          document.getElementById('discRow').classList.remove('hidden');
          document.getElementById('disc').textContent = `-₹${Math.round(discAmt).toLocaleString('en-IN')}`;
        } else {
          document.getElementById('discRow').classList.add('hidden');
        }
      }
    }

    function applyCode() {
      const c = document.getElementById('code').value.toUpperCase();
      if (CODES[c]) {
        code = c;
        document.getElementById('applied').classList.remove('hidden');
        document.getElementById('codeText').textContent = `${c}: ${CODES[c].desc}`;
        document.getElementById('code').value = '';
        update();
      } else {
        alert('Invalid code');
      }
    }

    function removeCode() {
      code = null;
      document.getElementById('applied').classList.add('hidden');
      update();
    }

    function checkout() {
      document.getElementById('main').classList.add('hidden');
      document.getElementById('checkoutPage').classList.remove('hidden');
      const items = Object.values(cart);
      const {sub, discAmt, taxAmt, tot} = calc();
      
      let html = items.map(i => `<div class="row"><span>${i.name} x${i.qty}</span><span>₹${(i.price * i.qty).toLocaleString('en-IN')}</span></div>`).join('');
      html += `<div class="row" style="border-top:2px solid #ddd; padding-top:10px; margin-top:10px;"><span>Subtotal:</span><span>₹${sub.toLocaleString('en-IN')}</span></div>`;
      if (code) html += `<div class="row" style="color:green;"><span>Discount (${code}):</span><span>-₹${Math.round(discAmt).toLocaleString('en-IN')}</span></div>`;
      html += `<div class="row"><span>Tax:</span><span>₹${Math.round(taxAmt).toLocaleString('en-IN')}</span></div>`;
      html += `<div class="row" style="font-weight:bold; font-size:18px;"><span>Total:</span><span>₹${Math.round(tot).toLocaleString('en-IN')}</span></div>`;
      
      document.getElementById('summary').innerHTML = html;
      document.getElementById('final').textContent = `₹${Math.round(tot).toLocaleString('en-IN')}`;
    }

    function back() {
      document.getElementById('checkoutPage').classList.add('hidden');
      document.getElementById('main').classList.remove('hidden');
    }

    function submit() {
      let valid = true;
      ['name', 'email', 'address', 'card'].forEach(f => {
        document.getElementById(f + 'Err').style.display = 'none';
      });

      const name = document.getElementById('name').value.trim();
      if (!name) { document.getElementById('nameErr').style.display = 'block'; valid = false; }

      const email = document.getElementById('email').value.trim();
      if (!email || !/\S+@\S+\.\S+/.test(email)) { document.getElementById('emailErr').style.display = 'block'; valid = false; }

      const addr = document.getElementById('address').value.trim();
      if (!addr) { document.getElementById('addrErr').style.display = 'block'; valid = false; }

      const cardVal = document.getElementById('card').value.trim();
      if (!cardVal || !/^\d{16}$/.test(cardVal)) { document.getElementById('cardErr').style.display = 'block'; valid = false; }

      if (valid) {
        document.getElementById('checkoutPage').classList.add('hidden');
        document.getElementById('success').classList.remove('hidden');
        setTimeout(() => {
          cart = {}; code = null;
          document.getElementById('success').classList.add('hidden');
          document.getElementById('main').classList.remove('hidden');
          ['name', 'email', 'address', 'card'].forEach(f => document.getElementById(f).value = '');
          update();
        }, 3000);
      }
    }

    init();