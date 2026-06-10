function requireAdmin() {
    const user = getCurrentUser();
    if (!user || user.role !== 'admin') {
        alert('无权限访问，请使用管理员账号登录');
        window.location.href = 'index.html';
        return false;
    }
    return true;
}

function loadAllUsers() {
    const users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS)) || [];
    const tbody = document.querySelector('#userTable tbody');
    if (!tbody) return;
    tbody.innerHTML = users.map(user => `
        <tr>
            <td>${user.id}</td><td>${user.username}</td><td>${user.email}</td><td>${user.role}</td>
            <td><button class="btn btn-danger btn-sm" onclick="adminDeleteUser(${user.id})">删除用户</button></td>
        </tr>
    `).join('');
}

function adminDeleteUser(userId) {
    if (!confirm('删除用户将同时删除其发布的商品、购物车和订单，确定吗？')) return;
    let users = JSON.parse(localStorage.getItem(STORAGE_KEYS.USERS)) || [];
    users = users.filter(u => u.id !== userId);
    localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(users));
    let products = getAllProducts();
    products = products.filter(p => p.sellerId !== userId);
    saveProducts(products);
    let carts = JSON.parse(localStorage.getItem(STORAGE_KEYS.CARTS)) || [];
    carts = carts.filter(c => c.userId !== userId);
    saveCarts(carts);
    let orders = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS)) || [];
    orders = orders.filter(o => o.userId !== userId);
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    loadAllUsers();
    loadAllProducts();
    alert('删除成功');
}

function loadAllProducts() {
    let products = getAllProducts();
    const tbody = document.querySelector('#productTable tbody');
    if (!tbody) return;
    tbody.innerHTML = products.map(p => `
        <tr>
            <td>${p.id}</td><td>${p.title}</td><td>¥${p.price}</td><td>${p.category}</td>
            <td>${p.sellerName}</td><td>${p.status}</td>
            <td><button class="btn btn-danger btn-sm" onclick="adminDeleteProduct(${p.id})">删除商品</button></td>
        </tr>
    `).join('');
}

function adminDeleteProduct(productId) {
    if (confirm('确定删除该商品吗？')) {
        deleteProduct(productId);
        loadAllProducts();
        alert('已删除');
    }
}

document.addEventListener('DOMContentLoaded', () => {
    if (!requireAdmin()) return;
    updateNav();
    displayStudentInfo();
    loadAllUsers();
    loadAllProducts();
});