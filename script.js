// ===== Data Menu =====
const MENU = [
  { id: 1, name: "Kopi Latte", price: 15000 },
  { id: 2, name: "Cappuccino", price: 18000 },
  { id: 3, name: "Es Teh Manis", price: 8000 },
  { id: 4, name: "Americano", price: 14000 },
  { id: 5, name: "Chocolate", price: 20000 }
];

// ===== Elemen DOM =====
const menuList = document.getElementById("menu-list");
const cartList = document.getElementById("cart-list");
const totalEl = document.getElementById("total");
const checkoutBtn = document.getElementById("checkout-btn");
const historyBtn = document.getElementById("history-btn");
const historyModal = document.getElementById("history-modal");
const historyList = document.getElementById("history-list");
const closeHistory = document.getElementById("close-history");

// ===== State =====
let cart = JSON.parse(localStorage.getItem("cart_v2")) || [];
let transactions = JSON.parse(localStorage.getItem("tx_v2")) || [];

// ===== Helper =====
function formatRupiah(num){
  return "Rp" + Number(num).toLocaleString("id-ID");
}
function saveState(){
  localStorage.setItem("cart_v2", JSON.stringify(cart));
  localStorage.setItem("tx_v2", JSON.stringify(transactions));
}

// ===== Render Menu =====
function renderMenu(){
  menuList.innerHTML = "";
  MENU.forEach(item=>{
    const el = document.createElement("div");
    el.className = "menu-item";
    el.innerHTML = `
      <div class="title">${item.name}</div>
      <div class="price">${formatRupiah(item.price)}</div>
      <div style="font-size:12px;color:var(--muted)">Tap untuk tambah</div>
    `;
    el.onclick = () => addToCart(item.id);
    menuList.appendChild(el);
  });
}

// ===== Cart Logic =====
function addToCart(id){
  const item = MENU.find(m=>m.id===id);
  const exist = cart.find(c=>c.id===id);
  if(exist){ exist.qty += 1; }
  else { cart.push({...item, qty:1}); }
  saveState();
  renderCart();
}
function removeFromCart(index){
  cart.splice(index,1);
  saveState();
  renderCart();
}
function renderCart(){
  cartList.innerHTML = "";
  let total = 0;
  if(cart.length===0){
    cartList.innerHTML = `<li style="color:var(--muted);padding:12px">Keranjang kosong</li>`;
  } else {
    cart.forEach((it,idx)=>{
      const li = document.createElement("li");
      li.className="cart-item";
      li.innerHTML=`
        <div class="left">
          <div class="name">${it.name} x${it.qty}</div>
          <div class="meta">${formatRupiah(it.price)} • Sub: ${formatRupiah(it.price*it.qty)}</div>
        </div>
        <button class="btn-del">❌</button>
      `;
      li.querySelector(".btn-del").onclick=()=>removeFromCart(idx);
      li.onclick=()=>{ it.qty++; saveState(); renderCart(); };
      cartList.appendChild(li);
      total += it.price*it.qty;
    });
  }
  totalEl.textContent = formatRupiah(total);
}

// ===== Checkout =====
function checkout(){
  if(cart.length===0) return alert("Keranjang kosong!");
  const total = cart.reduce((s,i)=>s+i.price*i.qty,0);
  const now = new Date();
  transactions.unshift({
    id:"TX"+now.getTime(),
    items:[...cart],
    total,
    time:now.toISOString()
  });
  cart = [];
  saveState();
  renderCart();
  renderHistory();
  alert("Checkout berhasil!");
}

// ===== History =====
function renderHistory(){
  historyList.innerHTML="";
  if(transactions.length===0){
    historyList.innerHTML=`<div style="color:var(--muted);padding:10px">Belum ada transaksi</div>`;
    return;
  }
  transactions.forEach(tx=>{
    const div=document.createElement("div");
    div.className="txn";
    div.innerHTML=`
      <h4>${tx.id} — ${new Date(tx.time).toLocaleString()}</h4>
      <div class="items">${tx.items.map(it=>`• ${it.name} x${it.qty} = ${formatRupiah(it.price*it.qty)}`).join("<br>")}</div>
      <div class="meta"><strong>Total: ${formatRupiah(tx.total)}</strong></div>
    `;
    historyList.appendChild(div);
  });
}

// ===== Events =====
checkoutBtn.onclick=checkout;
historyBtn.onclick=()=>historyModal.classList.remove("hidden");
closeHistory.onclick=()=>historyModal.classList.add("hidden");
historyModal.onclick=(e)=>{if(e.target===historyModal)historyModal.classList.add("hidden");};

// ===== Init =====
renderMenu();
renderCart();
renderHistory();
