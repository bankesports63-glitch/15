// --- 1. ฐานข้อมูลสินค้า (Product Database) ---
// ใส่ข้อมูลแบรนด์ต่างๆ และรหัสสินค้า (ID) ที่นี่
const products = [
    // BREAKER
    { id: 'BRK-001', name: 'Breaker BK4 Real', brand: 'breaker', price: 1250, img: '👟' },
    { id: 'BRK-002', name: 'Breaker Drive', brand: 'breaker', price: 1450, img: '👟' },
    
    // NIKE
    { id: 'NK-001', name: 'Nike Mercurial Vapor', brand: 'nike', price: 3200, img: '⚡' },
    { id: 'NK-002', name: 'Nike Tiempo Legend', brand: 'nike', price: 2900, img: '⚡' },
    { id: 'NK-003', name: 'Nike Street Gato', brand: 'nike', price: 2500, img: '⚡' },

    // PAN
    { id: 'PAN-001', name: 'Pan Vigor X', brand: 'pan', price: 2190, img: '🦁' },
    { id: 'PAN-002', name: 'Pan Balancer', brand: 'pan', price: 1590, img: '🦁' },

    // JOMA
    { id: 'JM-001', name: 'Joma Top Flex', brand: 'joma', price: 3500, img: '🦅' },
    { id: 'JM-002', name: 'Joma Regate', brand: 'joma', price: 2800, img: '🦅' }
];

let cart = [];
let currentUser = null;

// --- 2. การเริ่มต้นระบบ (Initialization) ---
window.onload = function() {
    renderProducts('all');
    checkLoginStatus();
    updateCartCount();
    
    // ตั้งค่า Radio Button สำหรับการโอนเงิน
    document.querySelectorAll('input[name="payment"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            document.getElementById('transferInfo').style.display = 
                e.target.value === 'transfer' ? 'block' : 'none';
        });
    });
};

// --- 3. ฟังก์ชันแสดงสินค้า (Render Products) ---
function renderProducts(filterBrand) {
    const grid = document.getElementById('productsGrid');
    grid.innerHTML = ''; // ล้างข้อมูลเก่า

    const filtered = filterBrand === 'all' 
        ? products 
        : products.filter(p => p.brand === filterBrand);

    filtered.forEach(product => {
        const card = document.createElement('div');
        card.className = 'product-card';
        card.innerHTML = `
            <div class="product-img-box">${product.img}</div>
            <div class="product-info">
                <div class="product-brand">${product.brand}</div>
                <div class="product-name">${product.name}</div>
                <div class="product-code">รหัส: ${product.id}</div>
                <div class="product-price">฿${product.price.toLocaleString()}</div>
                <button class="add-cart-btn" onclick="addToCart('${product.id}')">เพิ่มลงตะกร้า</button>
            </div>
        `;
        grid.appendChild(card);
    });

    // อัปเดตปุ่ม Filter ให้ Active
    document.querySelectorAll('.filter-btn').forEach(btn => btn.classList.remove('active'));
    event?.target.classList.add('active');
}

// ฟังก์ชันสำหรับเรียกจาก HTML โดยตรง (กรณีปุ่มกด)
function filterProducts(brand) {
    renderProducts(brand);
}

// --- 4. ระบบตะกร้าสินค้า (Cart System) ---
function addToCart(productId) {
    const product = products.find(p => p.id === productId);
    const existingItem = cart.find(item => item.id === productId);

    if (existingItem) {
        existingItem.qty++;
    } else {
        cart.push({ ...product, qty: 1 });
    }
    
    updateCartCount();
    alert(`เพิ่ม ${product.name} ลงตะกร้าแล้ว!`);
}

function updateCartCount() {
    const count = cart.reduce((sum, item) => sum + item.qty, 0);
    document.getElementById('cartCount').innerText = count;
}

function renderCartItems() {
    const container = document.getElementById('cartItemsList');
    container.innerHTML = '';
    let total = 0;

    if (cart.length === 0) {
        container.innerHTML = '<p align="center">ไม่มีสินค้าในตะกร้า</p>';
    } else {
        cart.forEach((item, index) => {
            total += item.price * item.qty;
            container.innerHTML += `
                <div class="cart-item">
                    <div>
                        <strong>${item.name}</strong><br>
                        <small>${item.brand} (x${item.qty})</small>
                    </div>
                    <div>
                        <span>฿${(item.price * item.qty).toLocaleString()}</span>
                        <button onclick="removeFromCart(${index})" style="background:none;border:none;color:red;cursor:pointer;">❌</button>
                    </div>
                </div>
            `;
        });
    }
    document.getElementById('cartTotalDisplay').innerText = '฿' + total.toLocaleString();
    return total;
}

function removeFromCart(index) {
    cart.splice(index, 1);
    renderCartItems();
    updateCartCount();
}

// --- 5. ระบบล็อคอิน (Auth System) ---
function openModal(modalId) {
    document.getElementById(modalId).classList.add('show');
    if (modalId === 'cartModal') renderCartItems();
}

function closeModal(modalId) {
    document.getElementById(modalId).classList.remove('show');
}

function handleLogin(e) {
    e.preventDefault();
    const username = document.getElementById('loginUsername').value;
    
    // จำลองการล็อคอินสำเร็จเสมอ
    currentUser = username;
    localStorage.setItem('futsalUser', username);
    
    checkLoginStatus();
    closeModal('loginModal');
    alert(`ยินดีต้อนรับคุณ ${username}`);
}

function checkLoginStatus() {
    const storedUser = localStorage.getItem('futsalUser');
    if (storedUser) {
        currentUser = storedUser;
        document.getElementById('loginSection').style.display = 'none';
        document.getElementById('userSection').style.display = 'flex';
        document.getElementById('userNameDisplay').innerText = storedUser;
    } else {
        document.getElementById('loginSection').style.display = 'block';
        document.getElementById('userSection').style.display = 'none';
    }
}

function logout() {
    localStorage.removeItem('futsalUser');
    currentUser = null;
    checkLoginStatus();
    window.location.reload();
}

// --- 6. ระบบชำระเงิน (Checkout & Payment) ---
function proceedToCheckout() {
    if (cart.length === 0) return alert('ตะกร้าว่างเปล่า');
    if (!currentUser) {
        alert('กรุณาเข้าสู่ระบบก่อนชำระเงิน');
        closeModal('cartModal');
        openModal('loginModal');
        return;
    }

    closeModal('cartModal');
    
    // Render Summary ในหน้า Checkout
    const summaryContainer = document.getElementById('checkoutItemsList');
    summaryContainer.innerHTML = '';
    let total = 0;
    cart.forEach(item => {
        total += item.price * item.qty;
        summaryContainer.innerHTML += `
            <div style="display:flex; justify-content:space-between; margin-bottom:5px;">
                <span>${item.name} (x${item.qty})</span>
                <span>฿${(item.price * item.qty).toLocaleString()}</span>
            </div>
        `;
    });
    document.getElementById('checkoutTotalDisplay').innerText = '฿' + total.toLocaleString();

    openModal('paymentModal');
}

function handlePayment(e) {
    e.preventDefault();
    // จำลองกระบวนการส่งข้อมูลไป Server
    const btn = e.target.querySelector('button');
    btn.innerText = 'กำลังดำเนินการ...';
    btn.disabled = true;

    setTimeout(() => {
        alert('✅ ชำระเงินเรียบร้อย!\nขอบคุณที่ซื้อสินค้ากับ FUTSAL PRO');
        cart = []; // ล้างตะกร้า
        updateCartCount();
        closeModal('paymentModal');
        btn.innerText = 'ยืนยันคำสั่งซื้อ';
        btn.disabled = false;
        document.getElementById('paymentForm').reset();
    }, 2000);
}

// ปิด Modal เมื่อคลิกพื้นหลัง
window.onclick = function(event) {
    if (event.target.classList.contains('modal')) {
        event.target.classList.remove('show');
    }
}