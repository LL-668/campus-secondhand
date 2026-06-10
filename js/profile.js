// profile.js
function showTab(tabName) {
    document.querySelectorAll('.tab-content').forEach(tab => tab.style.display = 'none');
    document.querySelectorAll('.tab-btn').forEach(btn => btn.classList.remove('active'));
    document.getElementById(tabName).style.display = 'block';
    event.target.classList.add('active');
    if (tabName === 'orders') loadOrders();
    if (tabName === 'myProducts') loadMyProducts();
}

function loadOrders() {
    const user = getCurrentUser();
    if (!user) return;
    const orders = getOrdersByUser(user.id);
    const container = document.getElementById('ordersList');
    if (!container) return;
    if (orders.length === 0) {
        container.innerHTML = '<p>暂无订单</p>';
        return;
    }
    container.innerHTML = orders.map(order => `
        <div class="order-card">
            <div>订单号：${order.id}</div>
            <div>时间：${order.createTime}</div>
            <div>总金额：¥${order.totalAmount}</div>
            <div>收货地址：${order.address}</div>
            <div>电话：${order.phone}</div>
            <div>状态：${order.status}</div>
            <div>商品列表：
                <ul>
                    ${order.items.map(item => `<li>${item.title} x ${item.quantity} = ¥${item.price * item.quantity}</li>`).join('')}
                </ul>
            </div>
        </div>
    `).join('');
}

function loadMyProducts() {
    const user = getCurrentUser();
    if (!user) return;
    let products = getAllProducts().filter(p => p.sellerId === user.id);
    const container = document.getElementById('myProductsList');
    if (!container) return;
    if (products.length === 0) {
        container.innerHTML = '<p>您还没有发布任何商品，快去发布吧！</p>';
        return;
    }
    container.innerHTML = products.map(p => {
        const imgContent = p.image && (p.image.startsWith('img/') || p.image.startsWith('data:image')) 
            ? `<img src="${p.image}" alt="${p.title}" style="width:80px;height:80px;object-fit:cover;">` 
            : `<span style="font-size:2rem">${p.image || '📦'}</span>`;
        return `
        <div class="product-card">
            <div>${imgContent}</div>
            <div style="flex:1">
                <div><strong>${p.title}</strong> - ¥${p.price}</div>
                <div>${p.description}</div>
                <div>分类：${p.category}</div>
            </div>
            <div>
                <button class="btn btn-primary btn-sm" onclick="editProduct(${p.id})">编辑</button>
                <button class="btn btn-danger btn-sm" onclick="deleteMyProduct(${p.id})">删除</button>
            </div>
        </div>
        `;
    }).join('');
}

function deleteMyProduct(productId) {
    if (confirm('确定删除该商品吗？')) {
        deleteProduct(productId);
        loadMyProducts();
        alert('删除成功');
    }
}

function editProduct(productId) {
    const product = getAllProducts().find(p => p.id === productId);
    if (!product) return;
    const newTitle = prompt('新标题', product.title);
    if (newTitle === null) return;
    const newPrice = parseFloat(prompt('新价格', product.price));
    if (isNaN(newPrice)) return;
    const newDesc = prompt('新描述', product.description);
    if (newDesc === null) return;
    updateProduct(productId, { title: newTitle, price: newPrice, description: newDesc });
    loadMyProducts();
    alert('修改成功');
}

function publishProduct() {
    const user = getCurrentUser();
    if (!user) { alert('请先登录'); return; }
    const title = document.getElementById('prodTitle').value.trim();
    const price = parseFloat(document.getElementById('prodPrice').value);
    const category = document.getElementById('prodCategory').value;
    const desc = document.getElementById('prodDesc').value.trim();
    if (!title || isNaN(price) || price <= 0) {
        alert('请填写有效的商品名称和价格');
        return;
    }
    const fileInput = document.getElementById('prodImage');
    let imageData = '📦';
    
    if (fileInput.files && fileInput.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            imageData = e.target.result;
            saveProduct(imageData);
        };
        reader.readAsDataURL(fileInput.files[0]);
    } else {
        saveProduct(imageData);
    }
    
    function saveProduct(imageData) {
        addProduct({
            title, price, category, description: desc || '无',
            sellerId: user.id, sellerName: user.username,
            status: 'available', image: imageData, createdAt: Date.now()
        });
        alert('发布成功');
        document.getElementById('prodTitle').value = '';
        document.getElementById('prodPrice').value = '';
        document.getElementById('prodDesc').value = '';
        document.getElementById('prodImage').value = '';
        document.getElementById('imagePreview').innerHTML = '';
        loadMyProducts();
        showTab('myProducts');
    }
}

document.getElementById('prodImage')?.addEventListener('change', function(e) {
    const preview = document.getElementById('imagePreview');
    preview.innerHTML = '';
    if (this.files && this.files[0]) {
        const reader = new FileReader();
        reader.onload = function(e) {
            const img = document.createElement('img');
            img.src = e.target.result;
            img.style.maxWidth = '200px';
            img.style.maxHeight = '200px';
            img.style.objectFit = 'cover';
            preview.appendChild(img);
        };
        reader.readAsDataURL(this.files[0]);
    }
});

document.addEventListener('DOMContentLoaded', () => {
    updateNav();
    displayStudentInfo();
    showTab('orders');
    const publishBtn = document.getElementById('publishBtn');
    if (publishBtn) publishBtn.addEventListener('click', publishProduct);
});