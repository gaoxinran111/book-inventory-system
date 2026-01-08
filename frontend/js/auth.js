// 认证相关功能
class Auth {
  static getToken() {
    return localStorage.getItem('token');
  }

  static setToken(token) {
    localStorage.setItem('token', token);
  }

  static removeToken() {
    localStorage.removeItem('token');
  }

  static getUser() {
    const userStr = localStorage.getItem('user');
    return userStr ? JSON.parse(userStr) : null;
  }

  static setUser(user) {
    localStorage.setItem('user', JSON.stringify(user));
  }

  static removeUser() {
    localStorage.removeItem('user');
  }

  static isAuthenticated() {
    return !!this.getToken();
  }

  static isAdmin() {
    const user = this.getUser();
    return user && user.role === 'admin';
  }

  static login(username, password) {
    return fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, password })
    })
    .then(response => {
      if (!response.ok) {
        throw new Error('Invalid username or password');
      }
      return response.json();
    })
    .then(data => {
      this.setToken(data.token);
      this.setUser(data.user);
      return data;
    });
  }

  static register(username, password, role = 'customer') {
    return fetch('/api/auth/register', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ username, password, role })
    })
    .then(response => {
      if (!response.ok) {
        throw new Error('Registration failed');
      }
      return response.json();
    });
  }

  static logout() {
    this.removeToken();
    this.removeUser();
    window.location.href = '/login.html';
  }
}

// API请求封装
class Api {
  static request(endpoint, method = 'GET', data = null) {
    const url = `/api${endpoint}`;
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json'
      }
    };

    // 添加认证令牌
    const token = Auth.getToken();
    if (token) {
      options.headers['Authorization'] = `Bearer ${token}`;
    }

    // 添加请求体
    if (data) {
      options.body = JSON.stringify(data);
    }

    return fetch(url, options)
      .then(response => {
        if (!response.ok) {
          return response.json().then(err => {
            throw new Error(err.message || 'Request failed');
          });
        }
        return response.json();
      })
      .catch(error => {
        console.error('API Error:', error);
        throw error;
      });
  }

  static get(endpoint) {
    return this.request(endpoint, 'GET');
  }

  static post(endpoint, data) {
    return this.request(endpoint, 'POST', data);
  }

  static put(endpoint, data) {
    return this.request(endpoint, 'PUT', data);
  }

  static delete(endpoint) {
    return this.request(endpoint, 'DELETE');
  }
}

// 页面加载时检查认证状态
document.addEventListener('DOMContentLoaded', () => {
  // 如果不是登录页面且未认证，跳转到登录页
  const currentPath = window.location.pathname;
  if (currentPath !== '/login.html' && currentPath !== '/register.html' && !Auth.isAuthenticated()) {
    window.location.href = '/login.html';
  }

  // 如果是登录页面且已认证，跳转到首页
  if (currentPath === '/login.html' && Auth.isAuthenticated()) {
    window.location.href = '/index.html';
  }

  // 显示当前用户信息
  const user = Auth.getUser();
  if (user) {
    const userInfo = document.getElementById('user-info');
    if (userInfo) {
      userInfo.textContent = `${user.username} (${user.role})`;
    }
  }

  // 设置登出按钮事件
  const logoutBtn = document.getElementById('logout-btn');
  if (logoutBtn) {
    logoutBtn.addEventListener('click', () => {
      Auth.logout();
    });
  }
});

// 显示消息函数
function showMessage(message, type = 'success') {
  const messageDiv = document.createElement('div');
  messageDiv.className = `message ${type}`;
  messageDiv.textContent = message;
  
  // 添加到页面顶部
  const main = document.querySelector('main');
  if (main) {
    main.insertBefore(messageDiv, main.firstChild);
  } else {
    document.body.appendChild(messageDiv);
  }
  
  // 3秒后自动移除
  setTimeout(() => {
    messageDiv.remove();
  }, 3000);
}

// 显示加载指示器
function showLoading(element) {
  element.innerHTML = '<div class="loading"></div> Loading...';
}

// 隐藏加载指示器
function hideLoading(element, text = '') {
  element.textContent = text;
}