// 数据键名
const STORAGE_KEYS = {
    USERS: 'secondhand_users',
    PRODUCTS: 'secondhand_products',
    CARTS: 'secondhand_carts',
    ORDERS: 'secondhand_orders'
};

// 初始化默认数据
function initData() {
    // 用户
    if (!localStorage.getItem(STORAGE_KEYS.USERS)) {
        const defaultUsers = [
            { id: 1, username: 'buyer1', password: '123456', email: 'buyer@test.com', role: 'user', avatar: '👤' },
            { id: 2, username: 'seller1', password: '123456', email: 'seller@test.com', role: 'user', avatar: '🛒' },
            { id: 3, username: 'admin', password: 'admin123', email: 'admin@test.com', role: 'admin', avatar: '👑' }
        ];
        localStorage.setItem(STORAGE_KEYS.USERS, JSON.stringify(defaultUsers));
    }
    // 商品 - 强制使用新数据
    const defaultProducts = [
        { id: 1, title: '二手iPhone12', price: 2800, category: '数码', description: '九成新，电池健康85%', sellerId: 2, sellerName: 'seller1', status: 'available', image: 'img/二手iPhone12.png', createdAt: Date.now() },
        { id: 2, title: '高等数学教材', price: 20, category: '书籍', description: '几乎全新，无笔记', sellerId: 2, sellerName: 'seller1', status: 'available', image: 'img/高等数学教程.png', createdAt: Date.now() },
        { id: 3, title: '尤克里里', price: 150, category: '其他', description: '入门练习琴', sellerId: 1, sellerName: 'buyer1', status: 'available', image: 'img/尤克里里.png', createdAt: Date.now() }
    ];
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(defaultProducts));
    // 购物车
    if (!localStorage.getItem(STORAGE_KEYS.CARTS)) {
        localStorage.setItem(STORAGE_KEYS.CARTS, JSON.stringify([]));
    }
    // 订单
    if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
        localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify([]));
    }
}

// 辅助函数：获取当前登录用户
function getCurrentUser() {
    const userJson = sessionStorage.getItem('currentUser');
    return userJson ? JSON.parse(userJson) : null;
}

// 保存当前用户
function setCurrentUser(user) {
    if (user) {
        sessionStorage.setItem('currentUser', JSON.stringify(user));
    } else {
        sessionStorage.removeItem('currentUser');
    }
}

// 登出
function logout() {
    setCurrentUser(null);
    window.location.href = 'index.html';
}

// 获取所有商品
function getAllProducts() {
    return JSON.parse(localStorage.getItem(STORAGE_KEYS.PRODUCTS)) || [];
}

// 保存商品
function saveProducts(products) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
}

// 获取购物车(用户ID)
function getCartByUser(userId) {
    const carts = JSON.parse(localStorage.getItem(STORAGE_KEYS.CARTS)) || [];
    return carts.filter(item => item.userId === userId);
}

// 保存购物车全量
function saveCarts(carts) {
    localStorage.setItem(STORAGE_KEYS.CARTS, JSON.stringify(carts));
}

// 添加至购物车
function addToCart(userId, productId, quantity = 1) {
    let carts = JSON.parse(localStorage.getItem(STORAGE_KEYS.CARTS)) || [];
    const existing = carts.find(item => item.userId === userId && item.productId === productId);
    if (existing) {
        existing.quantity += quantity;
    } else {
        carts.push({ userId, productId, quantity });
    }
    saveCarts(carts);
}

// 更新购物车数量
function updateCartItem(userId, productId, quantity) {
    let carts = JSON.parse(localStorage.getItem(STORAGE_KEYS.CARTS)) || [];
    const idx = carts.findIndex(item => item.userId === userId && item.productId === productId);
    if (idx !== -1) {
        if (quantity <= 0) {
            carts.splice(idx, 1);
        } else {
            carts[idx].quantity = quantity;
        }
        saveCarts(carts);
    }
}

// 获取订单
function getOrdersByUser(userId) {
    const orders = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS)) || [];
    return orders.filter(order => order.userId === userId);
}

// 创建订单
function createOrder(userId, items, totalAmount, address, phone) {
    const orders = JSON.parse(localStorage.getItem(STORAGE_KEYS.ORDERS)) || [];
    const newOrder = {
        id: Date.now(),
        userId,
        items: items, // [{productId, title, price, quantity}]
        totalAmount,
        address,
        phone,
        status: '待付款',
        createTime: new Date().toLocaleString()
    };
    orders.push(newOrder);
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
    // 清空该用户购物车
    let carts = JSON.parse(localStorage.getItem(STORAGE_KEYS.CARTS)) || [];
    carts = carts.filter(item => item.userId !== userId);
    saveCarts(carts);
    return newOrder;
}

// 发布商品
function addProduct(product) {
    const products = getAllProducts();
    const newId = products.length ? Math.max(...products.map(p => p.id)) + 1 : 1;
    product.id = newId;
    products.push(product);
    saveProducts(products);
}

// 更新商品
function updateProduct(productId, updatedData) {
    let products = getAllProducts();
    const idx = products.findIndex(p => p.id === productId);
    if (idx !== -1) {
        products[idx] = { ...products[idx], ...updatedData };
        saveProducts(products);
    }
}

// 删除商品
function deleteProduct(productId) {
    let products = getAllProducts();
    products = products.filter(p => p.id !== productId);
    saveProducts(products);
    // 同时从购物车中移除该商品
    let carts = JSON.parse(localStorage.getItem(STORAGE_KEYS.CARTS)) || [];
    carts = carts.filter(item => item.productId !== productId);
    saveCarts(carts);
}

initData();