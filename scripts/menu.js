// scripts/menu.js
document.addEventListener('DOMContentLoaded', function() {
    console.log('Menu script loaded');
    
    const API_BASE_URL = '/api';
    let currentRestaurant = 'all';
    let currentCategory = 'all';
    let allDishes = [];
    let allCategories = [];
    let currentUser = null;

    async function loadDishes() {
        try {
            console.log('Loading dishes and categories...');
            
            const [dishesResponse, categoriesResponse] = await Promise.all([
                fetch(`${API_BASE_URL}/get_dishes.php?t=${Date.now()}`),
                fetch(`${API_BASE_URL}/get_categories.php?t=${Date.now()}`)
            ]);
            
            if (!dishesResponse.ok || !categoriesResponse.ok) {
                throw new Error('HTTP error loading data');
            }
            
            const dishes = await dishesResponse.json();
            const categories = await categoriesResponse.json();
            
            console.log('Dishes loaded:', dishes.length);
            console.log('Categories loaded:', categories.length);
            
            if (!Array.isArray(dishes) || !Array.isArray(categories)) {
                console.error('API did not return arrays');
                renderDishes([]);
                return;
            }
            
            allDishes = dishes;
            allCategories = categories;
            
            checkUserAuth();
            renderCategoryFilters();
            renderDishes(filterDishes());
            setupEventListeners();
            
        } catch (error) {
            console.error('Error loading data:', error);
            renderDishes([]);
            checkUserAuth(); 
        }
    }

    function checkUserAuth() {
        try {
            const userData = localStorage.getItem('user');
            console.log('User data from localStorage:', userData);
            
            if (userData) {
                currentUser = JSON.parse(userData);
                const isAdmin = currentUser.role === 'admin' || currentUser.role === 'manager';
                console.log('Is admin:', isAdmin, 'User role:', currentUser.role);
                
                showAddButton(isAdmin);
                showExportButton(isAdmin);
                showImportButton(isAdmin);
                showTemplateButton(isAdmin);
            } else {
                console.log('No user data found');
                showAddButton(false);
                showExportButton(false);
                showImportButton(false);
                showTemplateButton(false);
            }
        } catch (error) {
            console.error('Error checking user auth:', error);
            showAddButton(false);
            showExportButton(false);
            showImportButton(false);
            showTemplateButton(false);
        }
    }

    function showAddButton(isAdmin) {
        const addButton = document.getElementById('addDishBtn');
        console.log('Show add button:', isAdmin, 'Button found:', !!addButton);
        
        if (addButton) {
            addButton.style.display = isAdmin ? 'block' : 'none';
        }
    }

    function showExportButton(isAdmin) {
        const exportButton = document.getElementById('exportBtn');
        if (exportButton) {
            exportButton.style.display = isAdmin ? 'inline-block' : 'none';
        }
    }

    function showImportButton(isAdmin) {
        const importButton = document.getElementById('importBtn');
        if (importButton) {
            importButton.style.display = isAdmin ? 'inline-block' : 'none';
        }
    }

    function showTemplateButton(isAdmin) {
        const templateButton = document.getElementById('downloadTemplateBtn');
        console.log('Show template button:', isAdmin, 'Button found:', !!templateButton);
        
        if (templateButton) {
            templateButton.style.display = isAdmin ? 'inline-block' : 'none';
        }
    }

    function downloadTemplate() {
    const template = `Название;Цена;Категория;Порции;Ресторан;Ингредиенты`;

    const blob = new Blob(["\uFEFF" + template], { 
        type: 'text/csv; charset=UTF-8' 
    });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'template_dishes.csv';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    window.URL.revokeObjectURL(url);
}

    async function exportToExcel() {
        try {
            const exportBtn = document.getElementById('exportBtn');
            const originalText = exportBtn.textContent;
            exportBtn.textContent = 'Экспорт...';
            exportBtn.disabled = true;
            
            const response = await fetch(`${API_BASE_URL}/export_dishes_csv.php`);
            if (!response.ok) throw new Error('Export failed');
            
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `dishes_export_${new Date().toISOString().split('T')[0]}.csv`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            window.URL.revokeObjectURL(url);
            
            setTimeout(() => {
                exportBtn.textContent = originalText;
                exportBtn.disabled = false;
            }, 1000);
            
        } catch (error) {
            console.error('Export error:', error);
            alert('Ошибка при экспорте: ' + error.message);
            
            const exportBtn = document.getElementById('exportBtn');
            exportBtn.textContent = 'Экспорт';
            exportBtn.disabled = false;
        }
    }

    async function handleImport() {
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = '.csv';
    fileInput.style.display = 'none';
    
    fileInput.onchange = async (e) => {
        const file = e.target.files[0];
        if (!file) return;
        
        const importBtn = document.getElementById('importBtn');
        const originalText = importBtn.textContent;
        importBtn.textContent = 'Импорт...';
        importBtn.disabled = true;
        
        try {
            const formData = new FormData();
            formData.append('csv_file', file);
            
            const response = await fetch(`${API_BASE_URL}/import_dishes.php`, {
                method: 'POST',
                body: formData
            });
            
            const result = await response.json();
            
            if (result.success) {
                let message = `Импорт завершен!\nУспешно: ${result.imported}\nПропущено: ${result.skipped}`;
                
                if (result.errors && result.errors.length > 0) {
                    message += '\n\nОшибки:\n' + result.errors.slice(0, 3).join('\n');
                }
                
                alert(message);
                loadDishes();
            } else {
                alert('Ошибка: ' + (result.message || result.error));
            }
            
        } catch (error) {
            console.error('Import error:', error);
            alert('Ошибка при импорте: ' + error.message);
        } finally {
            importBtn.textContent = originalText;
            importBtn.disabled = false;
        }
    };
    
    document.body.appendChild(fileInput);
    fileInput.click();
    document.body.removeChild(fileInput);
}

    function filterDishes() {
        let filtered = allDishes;
        
        if (currentRestaurant !== 'all') {
            filtered = filtered.filter(dish => dish.restaurant === currentRestaurant);
        }
        
        if (currentCategory !== 'all') {
            filtered = filtered.filter(dish => dish.category_name === currentCategory);
        }
        
        return filtered;
    }

    function renderCategoryFilters() {
        const categoriesFilter = document.getElementById('categoriesFilter');
        if (!categoriesFilter) return;
        
        categoriesFilter.innerHTML = '';
        
        const allButton = document.createElement('button');
        allButton.className = `category-chip all-category ${currentCategory === 'all' ? 'active' : ''}`;
        allButton.textContent = 'Все категории';
        allButton.addEventListener('click', () => {
            currentCategory = 'all';
            renderCategoryFilters();
            renderDishes(filterDishes());
        });
        categoriesFilter.appendChild(allButton);
        
        allCategories.forEach(category => {
            const button = document.createElement('button');
            button.className = `category-chip ${currentCategory === category.name ? 'active' : ''}`;
            button.textContent = category.name;
            button.addEventListener('click', () => {
                currentCategory = category.name;
                renderCategoryFilters();
                renderDishes(filterDishes());
            });
            categoriesFilter.appendChild(button);
        });
    }

    function setupEventListeners() {
        const restaurantFilter = document.getElementById('restaurantFilter');
        if (restaurantFilter) {
            restaurantFilter.addEventListener('change', function() {
                currentRestaurant = this.value;
                renderDishes(filterDishes());
            });
        }

        const addDishBtn = document.getElementById('addDishBtn');
        if (addDishBtn) {
            addDishBtn.addEventListener('click', function() {
                window.location.href = 'add-dish.html';
            });
        }

        const exportBtn = document.getElementById('exportBtn');
        if (exportBtn) {
            exportBtn.addEventListener('click', exportToExcel);
        }

        const importBtn = document.getElementById('importBtn');
        if (importBtn) {
            importBtn.addEventListener('click', handleImport);
        }

        const downloadTemplateBtn = document.getElementById('downloadTemplateBtn');
        if (downloadTemplateBtn) {
            downloadTemplateBtn.addEventListener('click', downloadTemplate);
        }
    }

    function renderDishes(dishesToRender) {
        const dishesGrid = document.getElementById('dishesGrid');
        if (!dishesGrid) return;
        
        dishesGrid.innerHTML = '';
        
        if (!dishesToRender || dishesToRender.length === 0) {
            dishesGrid.innerHTML = `
                <div class="no-results">
                    <p>Блюда не найдены</p>
                    <p>Попробуйте выбрать другую категорию или ресторан</p>
                </div>
            `;
            return;
        }

        const dishesByCategory = {};
        dishesToRender.forEach(dish => {
            const category = dish.category_name || 'Без категории';
            if (!dishesByCategory[category]) {
                dishesByCategory[category] = [];
            }
            dishesByCategory[category].push(dish);
        });

        Object.keys(dishesByCategory).sort().forEach(category => {
            const categorySection = document.createElement('div');
            categorySection.className = 'category-section';
            
            categorySection.innerHTML = `
                <h2 class="category-title">${category}</h2>
                <div class="category-dishes">
                    ${dishesByCategory[category].map(dish => `
                        <div class="dish-card">
                            <img src="${dish.image_url}" alt="${dish.title}" class="dish-image" 
                                 onerror="this.src='images/default-dish.jpg'">
                            <div class="dish-content">
                                <div class="dish-header">
                                    <h3 class="dish-title">${dish.title || 'Без названия'}</h3>
                                    <div class="dish-price">${dish.price || '0'} ₽</div>
                                </div>
                                <div class="dish-ingredients">
                                    <strong>Состав:</strong>
                                    ${(dish.ingredients && dish.ingredients.length > 0) ? 
                                        dish.ingredients.slice(0, 4).map(ingredient => `
                                            <span class="ingredient">${ingredient}</span>
                                        `).join('') : 
                                        '<span>Не указаны</span>'
                                    }
                                    ${(dish.ingredients && dish.ingredients.length > 4) ? `
                                        <span class="ingredient">+${dish.ingredients.length - 4} еще</span>
                                    ` : ''}
                                </div>
                                ${dish.portions ? `<div class="dish-portions">${dish.portions}</div>` : ''}
                                ${dish.restaurant ? `<div class="dish-restaurant">Ресторан: ${dish.restaurant}</div>` : ''}
                            </div>
                        </div>
                    `).join('')}
                </div>
            `;
            
            dishesGrid.appendChild(categorySection);
        });
    }
    
    loadDishes();
});