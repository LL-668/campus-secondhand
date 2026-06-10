// 检查登录，未登录跳转
function requireLogin() {
    const user = getCurrentUser();
    if (!user) {
        alert('请先登录');
        window.location.href = 'login.html';
        return false;
    }
    return true;
}

// 显示学号姓名（每个页面footer调用）
function displayStudentInfo() {
    const studentInfo = document.getElementById('student-info');
    if (studentInfo) {
        studentInfo.innerHTML = '学号: 24215220238 | 姓名: 罗启泷 | 校园二手交易平台';
    }
}

// 渲染导航栏登录状态
function updateNav() {
    const user = getCurrentUser();
    const userInfoDiv = document.getElementById('userInfo');
    if (userInfoDiv) {
        if (user) {
            userInfoDiv.innerHTML = `
                <span>欢迎，${user.username}</span>
                <button class="btn btn-primary" onclick="location.href='profile.html'">个人中心</button>
                <button class="btn btn-danger" onclick="logout()">退出</button>
                ${user.role === 'admin' ? '<button class="btn btn-warning" onclick="location.href=\'admin.html\'">管理后台</button>' : ''}
            `;
        } else {
            userInfoDiv.innerHTML = `
                <button class="btn btn-primary" onclick="location.href='login.html'">登录</button>
                <button class="btn" onclick="location.href='register.html'">注册</button>
            `;
        }
    }
}

// 分类列表渲染（用于各页面动态生成分类导航）
function renderCategoryNav() {
    const categories = ['全部', '数码', '书籍', '服饰', '其他'];
    const navContainer = document.getElementById('category-nav');
    if (navContainer) {
        navContainer.innerHTML = categories.map(cat => 
            `<span class="category-item" data-cat="${cat}">${cat}</span>`
        ).join('');
        // 绑定事件（由具体页面实现）
    }
}