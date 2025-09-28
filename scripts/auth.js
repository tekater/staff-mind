document.addEventListener('DOMContentLoaded', function() {
    const API_BASE_URL = '/api';
    
    const authModal = document.getElementById('authModal');
    const authTabs = document.querySelectorAll('.tab-btn');
    const authTabContents = document.querySelectorAll('.auth-tab-content');
    const loginForm = document.getElementById('loginForm');
    const registerForm = document.getElementById('registerForm');
    const authSection = document.querySelector('.auth-section');
    
    function initAuth() {
        updateAuthUI();
        setupEventListeners();
    }
    
    function isAuthenticated() {
        return localStorage.getItem('user') !== null;
    }
    
    function updateAuthUI() {
        if (isAuthenticated()) {
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            
            authSection.innerHTML = `
                <div class="user-info">
                    <span>${user.name || 'Пользователь'}</span>
                    <button id="logoutBtn" class="btn btn-outline">Выйти</button>
                </div>
            `;
            
            document.getElementById('logoutBtn').addEventListener('click', function() {
                localStorage.removeItem('user');
                updateAuthUI();
                location.reload();
            });
        } else {
            authSection.innerHTML = `
                <button id="loginBtn" class="btn btn-outline">Войти</button>
                <button id="registerBtn" class="btn btn-primary">Регистрация</button>
            `;
            
            document.getElementById('loginBtn').addEventListener('click', () => {
                authModal.style.display = 'block';
                switchAuthTab('login');
            });
            
            document.getElementById('registerBtn').addEventListener('click', () => {
                authModal.style.display = 'block';
                switchAuthTab('register');
            });
        }
    }
    
    function switchAuthTab(tabName) {
        authTabs.forEach(tab => {
            if (tab.getAttribute('data-tab') === tabName) {
                tab.classList.add('active');
            } else {
                tab.classList.remove('active');
            }
        });
        
        authTabContents.forEach(content => {
            if (content.id === `${tabName}Tab`) {
                content.classList.add('active');
            } else {
                content.classList.remove('active');
            }
        });
    }
    
    async function handleLogin(email, password) {
        if (!email || !password) {
            alert('Пожалуйста, заполните все поля');
            return false;
        }
        
        try {
            const result = await loginUser(email, password);
            
            if (result.message && result.user) {
                localStorage.setItem('user', JSON.stringify(result.user));
                updateAuthUI();
                authModal.style.display = 'none';
                if (loginForm) loginForm.reset();
                alert('Добро пожаловать!');
                location.reload();
                return true;
            } else {
                alert(result.message || 'Неверный email или пароль.');
                return false;
            }
            
        } catch (error) {
            console.error('Login error:', error);
            alert('Ошибка при входе в систему');
            return false;
        }
    }
    
    async function handleRegister(name, email, password) {
        if (!name || !email || !password) {
            alert('Пожалуйста, заполните все поля');
            return false;
        }
        
        if (password.length < 6) {
            alert('Пароль должен содержать не менее 6 символов');
            return false;
        }
        
        try {
            const result = await registerUser(name, email, password);
            
            if (result.message && result.user) {
                localStorage.setItem('user', JSON.stringify(result.user));
                updateAuthUI();
                authModal.style.display = 'none';
                if (registerForm) registerForm.reset();
                alert('Регистрация прошла успешно!');
                location.reload();
                return true;
            } else {
                alert(result.message || 'Ошибка при регистрации');
                return false;
            }
            
        } catch (error) {
            console.error('Registration error:', error);
            alert('Ошибка при регистрации');
            return false;
        }
    }
    
    function setupEventListeners() {
        if (loginForm) {
            loginForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const email = document.getElementById('loginEmail').value;
                const password = document.getElementById('loginPassword').value;
                handleLogin(email, password);
            });
        }
        
        if (registerForm) {
            registerForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const name = document.getElementById('registerName').value;
                const email = document.getElementById('registerEmail').value;
                const password = document.getElementById('registerPassword').value;
                handleRegister(name, email, password);
            });
        }
        
        document.querySelectorAll('.modal .close').forEach(closeBtn => {
            closeBtn.addEventListener('click', function() {
                this.closest('.modal').style.display = 'none';
            });
        });
        
        window.addEventListener('click', function(event) {
            if (event.target.classList.contains('modal')) {
                event.target.style.display = 'none';
            }
        });
    }
    
    initAuth();
});