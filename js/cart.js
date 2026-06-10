function loadCart() {
    const user = getCurrentUser();
    if (!user) { alert('请先登录'); window.location.href = 'login.html'; return; }
    const cartItems = getCartByUser(user.id);
    const allProducts = getAllProducts();
    const validItems = cartItems.map(item => {
        const p = allProducts.find(p => p.id === item.productId);
        if (!p) return null;
        return { ...item, title: p.title, price: p.price, image: p.image || '📦' };
    }).filter(i => i);
    const tbody = document.querySelector('#cartTable tbody');
    const totalSpan = document.getElementById('totalAmount');
    if (!tbody) return;
    if (validItems.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6">购物车空空如也，去首页逛逛吧~</td></tr>';
        if (totalSpan) totalSpan.innerText = '0';
        return;
    }
    let total = 0;
    tbody.innerHTML = validItems.map(item => {
        const subtotal = item.price * item.quantity;
        total += subtotal;
        const imgContent = item.image && (item.image.startsWith('img/') || item.image.startsWith('data:image')) 
            ? `<img src="${item.image}" alt="${item.title}" style="width:60px;height:60px;object-fit:cover;">` 
            : item.image;
        return `
            <tr data-product-id="${item.productId}">
                <td>${imgContent}</td><td>${item.title}</td><td>¥${item.price}</td>
                <td><button class="btn btn-sm" onclick="updateQty(${item.productId}, ${item.quantity-1})">-</button>
                    <span style="margin:0 8px">${item.quantity}</span>
                    <button class="btn btn-sm" onclick="updateQty(${item.productId}, ${item.quantity+1})">+</button></td>
                <td>¥${subtotal.toFixed(2)}</td>
                <td><button class="btn btn-danger btn-sm" onclick="removeItem(${item.productId})">删除</button></td>
            </tr>
        `;
    }).join('');
    if (totalSpan) totalSpan.innerText = total.toFixed(2);
}
function updateQty(productId, newQty) {
    const user = getCurrentUser();
    if (!user) return;
    if (newQty <= 0) removeItem(productId);
    else updateCartItem(user.id, productId, newQty);
    loadCart();
}
function removeItem(productId) {
    const user = getCurrentUser();
    if (user) updateCartItem(user.id, productId, 0);
    loadCart();
}
function clearCart() {
    const user = getCurrentUser();
    if (user) {
        let allCarts = JSON.parse(localStorage.getItem(STORAGE_KEYS.CARTS)) || [];
        allCarts = allCarts.filter(item => item.userId !== user.id);
        saveCarts(allCarts);
        loadCart();
    }
}
function goCheckout() {
    const user = getCurrentUser();
    if (!user) { alert('请先登录'); window.location.href = 'login.html'; return; }
    const cart = getCartByUser(user.id);
    if (cart.length === 0) { alert('购物车为空，无法结算'); return; }
    window.location.href = 'checkout.html';
}
document.addEventListener('DOMContentLoaded', () => {
    updateNav();
    displayStudentInfo();
    loadCart();
});