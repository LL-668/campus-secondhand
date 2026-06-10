let currentCategory = '全部';
let currentKeyword = '';

function renderCategoryNav() {
    const categories = ['全部', '数码', '书籍', '服饰', '其他'];
    const container = document.getElementById('categoryNav');
    container.innerHTML = categories.map(cat => 
        `<span class="category-item ${cat === currentCategory ? 'active' : ''}" data-cat="${cat}">${cat}</span>`
    ).join('');
    document.querySelectorAll('.category-item').forEach(el => {
        el.addEventListener('click', (e) => {
            currentCategory = e.target.dataset.cat;
            renderCategoryNav(); // 重新渲染高亮
            loadProducts();
        });
    });
}

function searchProducts() {
    currentKeyword = document.getElementById('searchInput').value.trim();
    loadProducts();
}

function loadProducts() {
    let products = getAllProducts().filter(p => p.status === 'available');
    if (currentCategory !== '全部') {
        products = products.filter(p => p.category === currentCategory);
    }
    if (currentKeyword) {
        products = products.filter(p => p.title.includes(currentKeyword) || p.description.includes(currentKeyword));
    }
    const container = document.getElementById('productList');
    if (products.length === 0) {
        container.innerHTML = '<p style="text-align:center">没有找到商品</p>';
        return;
    }
    container.innerHTML = products.map(p => {
        const imgContent = p.image && (p.image.startsWith('img/') || p.image.startsWith('data:image')) 
            ? `<img src="${p.image}" alt="${p.title}" style="width:100%;height:100%;object-fit:cover;">` 
            : p.image || '📦';
        return `
        <div class="product-card">
            <div class="product-img">${imgContent}</div>
            <div class="product-info">
                <div class="product-title">${p.title}</div>
                <div class="product-price">¥${p.price}</div>
                <div class="product-desc">${p.description}</div>
                <button class="btn btn-primary" onclick="viewProduct(${p.id})">查看详情</button>
            </div>
        </div>
        `;
    }).join('');
}

function viewProduct(id) {
    window.location.href = `product-detail.html?id=${id}`;
}

// 轮播图逻辑
let slideIndex = 0;
const slides = document.querySelectorAll('.carousel-item');
function showSlide(n) {
    if (!slides.length) return;
    if (n >= slides.length) slideIndex = 0;
    if (n < 0) slideIndex = slides.length - 1;
    const offset = -slideIndex * 100;
    document.querySelector('.carousel-inner').style.transform = `translateX(${offset}%)`;
}
function nextSlide() { slideIndex++; showSlide(slideIndex); }
function prevSlide() { slideIndex--; showSlide(slideIndex); }
function initCarousel() { setInterval(() => nextSlide(), 4000); }