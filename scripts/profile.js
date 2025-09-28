// scripts/profile.js
document.addEventListener('DOMContentLoaded', function() {
    console.log('Profile script loaded');
    
    const API_BASE_URL = '/api';
    
    const elements = {
        authRequired: document.getElementById('authRequired'),
        authRequiredBtn: document.getElementById('authRequiredBtn'),
        profileContent: document.getElementById('profileContent'),
        userName: document.getElementById('userName'),
        userEmail: document.getElementById('userEmail'),
        userRole: document.getElementById('userRole'),
        totalTests: document.getElementById('totalTests'),
        averageScore: document.getElementById('averageScore'),
        bestScore: document.getElementById('bestScore'),
        emptyHistory: document.getElementById('emptyHistory'),
        historyTable: document.getElementById('historyTable'),
        historyTableBody: document.getElementById('historyTableBody')
    };

    let currentUser = null;
    let isAdmin = false;

    async function getResults() {
    try {
        if (!currentUser || !currentUser.id) {
            console.log('No user ID available');
            return [];
        }
        
        const url = `${API_BASE_URL}/get_results.php?user_id=${currentUser.id}&requested_user_id=${currentUser.id}`;
        
        console.log('Fetching results from:', url);
        
        const response = await fetch(url);
        console.log('Response status:', response.status);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        const data = await response.json();
        console.log('Raw API response:', data);
        
        return Array.isArray(data) ? data : [];
        
    } catch (error) {
        console.error('Error fetching results:', error);
        return [];
    }
}

    function checkAdminStatus(user) {
        return user && (user.role === 'admin' || user.role === 'manager');
    }

    function formatDate(dateString) {
        try {
            const date = new Date(dateString);
            return date.toLocaleDateString('ru-RU');
        } catch (error) {
            return dateString || 'Неизвестно';
        }
    }

    function initProfile() {
        checkAuthStatus();
        setupEventListeners();
    }

    function checkAuthStatus() {
        try {
            const userData = localStorage.getItem('user');
            console.log('User data from localStorage:', userData);
            
            if (userData) {
                currentUser = JSON.parse(userData);
                isAdmin = checkAdminStatus(currentUser);
                console.log('User role:', currentUser.role, 'Is admin:', isAdmin);
                
                showProfileContent(currentUser);
            } else {
                showAuthRequired();
            }
        } catch (error) {
            console.error('Error checking auth status:', error);
            showAuthRequired();
        }
    }

    function showAuthRequired() {
        if (elements.authRequired) {
            elements.authRequired.style.display = 'block';
        }
        if (elements.profileContent) {
            elements.profileContent.style.display = 'none';
        }
    }

    async function showProfileContent(user) {
        if (elements.authRequired) {
            elements.authRequired.style.display = 'none';
        }
        if (elements.profileContent) {
            elements.profileContent.style.display = 'block';
        }
        
        loadProfileData(user);
        await loadResults();
    }

    function loadProfileData(user) {
        if (elements.userName) {
            elements.userName.textContent = user.name || 'Пользователь';
        }
        if (elements.userEmail) {
            elements.userEmail.textContent = user.email || 'Не указан';
        }
        if (elements.userRole) {
            elements.userRole.textContent = getRoleDisplayName(user.role);
        }
    }

    function getRoleDisplayName(role) {
        const roles = {
            'user': 'Пользователь',
            'manager': 'Менеджер',
            'admin': 'Администратор'
        };
        return roles[role] || 'Пользователь';
    }

    async function loadResults() {
        try {
            console.log('Loading results...');
            const results = await getResults();
            console.log('Results loaded:', results);
            
            if (!results || results.length === 0) {
                console.log('No results found');
                showEmptyHistory();
                return;
            }

            showHistoryTable(results);
            updateStats(results);

        } catch (error) {
            console.error('Error loading results:', error);
            showEmptyHistory();
        }
    }

    function showEmptyHistory() {
        if (elements.emptyHistory) {
            elements.emptyHistory.style.display = 'block';
        }
        if (elements.historyTable) {
            elements.historyTable.style.display = 'none';
        }
        updateStats([]);
    }

    function showHistoryTable(results) {
        if (elements.emptyHistory) {
            elements.emptyHistory.style.display = 'none';
        }
        if (elements.historyTable) {
            elements.historyTable.style.display = 'table';
        }
        
        if (elements.historyTableBody) {
            elements.historyTableBody.innerHTML = '';
            
            results.forEach(result => {
                const tr = document.createElement('tr');
                
                let userName, userEmail;
                
                if (isAdmin) {
                    userName = result.user_name || 'Неизвестно';
                    userEmail = result.email || 'Не указан';
                } else {
                    userName = currentUser.name || 'Пользователь';
                    userEmail = currentUser.email || 'Не указан';
                }
                
                tr.innerHTML = `
                    <td>${userName}</td>
                    <td>${userEmail}</td>
                    <td>${formatDate(result.completed_at)}</td>
                    <td>${result.total_questions}</td>
                    <td>${result.correct_answers}</td>
                    <td class="score-cell ${getScoreClass(result.percentage)}">${result.percentage}%</td>
                    <td>${formatTime(result.time_spent)}</td>
                `;
                
                elements.historyTableBody.appendChild(tr);
            });
        }
    }

    function updateStats(results) {
        if (elements.totalTests) {
            elements.totalTests.textContent = results.length;
        }
        
        if (results.length > 0) {
            const percentages = results.map(r => parseFloat(r.percentage) || 0);
            const averagePercentage = Math.round(percentages.reduce((a, b) => a + b, 0) / percentages.length);
            const bestPercentage = Math.max(...percentages);
            
            if (elements.averageScore) {
                elements.averageScore.textContent = `${averagePercentage}%`;
            }
            if (elements.bestScore) {
                elements.bestScore.textContent = `${bestPercentage}%`;
            }
        } else {
            if (elements.averageScore) {
                elements.averageScore.textContent = '0%';
            }
            if (elements.bestScore) {
                elements.bestScore.textContent = '0%';
            }
        }
    }

    function getScoreClass(percentage) {
        const perc = parseFloat(percentage) || 0;
        if (perc >= 80) return 'score-high';
        if (perc >= 60) return 'score-medium';
        if (perc >= 40) return 'score-low';
        return 'score-very-low';
    }

    function formatTime(seconds) {
        if (!seconds) return '00:00';
        const minutes = Math.floor(seconds / 60);
        const remainingSeconds = seconds % 60;
        return `${minutes.toString().padStart(2, '0')}:${remainingSeconds.toString().padStart(2, '0')}`;
    }

    function setupEventListeners() {
        if (elements.authRequiredBtn) {
            elements.authRequiredBtn.addEventListener('click', () => {
                const authModal = document.getElementById('authModal');
                if (authModal) {
                    authModal.style.display = 'block';
                }
            });
        }
    }

    initProfile();
});