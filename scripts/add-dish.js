
document.addEventListener('DOMContentLoaded', function() {
    console.log('Add Dish script loaded'); 
    
    const API_BASE_URL = '/api'; 
    let categories = []; 
    let allIngredients = []; 
    let selectedIngredients = [];

    const dishForm = document.getElementById('dishForm');
    const categorySelect = document.getElementById('dishCategory');
    const ingredientSearch = document.getElementById('ingredientSearch');
    const ingredientSuggestions = document.getElementById('ingredientSuggestions');
    const ingredientsList = document.getElementById('ingredientsList');
    const newIngredientSection = document.getElementById('newIngredientSection');
    const newIngredientName = document.getElementById('newIngredientName');
    const newCategorySection = document.getElementById('newCategorySection');
    const newCategoryName = document.getElementById('newCategoryName');

    async function initAddDish() {
        await loadCategories(); 
        await loadIngredients(); 
        setupEventListeners(); 
    }

    async function loadCategories() {
        try {
            categories = await getCategories(); 
            populateCategorySelect(); 
        } catch (error) {
            console.error('Error loading categories:', error);
        }
    }

    async function loadIngredients() {
        try {
            allIngredients = await getIngredients();
        } catch (error) {
            console.error('Error loading ingredients:', error);
        }
    }

    function populateCategorySelect() {
        categorySelect.innerHTML = '<option value="">Выберите категорию</option>'; 
        categories.forEach(category => {
            const option = document.createElement('option');
            option.value = category.id;
            option.textContent = category.name;
            categorySelect.appendChild(option);
        });
    }

    function setupEventListeners() {
        ingredientSearch.addEventListener('input', handleIngredientSearch);
        ingredientSearch.addEventListener('focus', handleIngredientSearch);
        
        document.getElementById('addNewIngredientBtn').addEventListener('click', function() {
            newIngredientSection.style.display = 'block'; 
            ingredientSearch.value = ''; 
            ingredientSuggestions.style.display = 'none'; 
        });

        document.getElementById('saveNewIngredientBtn').addEventListener('click', async function() {
            const name = newIngredientName.value.trim(); 
            if (name) {
                await createNewIngredient(name); 
            }
        });

        document.getElementById('addCategoryBtn').addEventListener('click', function() {
            newCategorySection.style.display = 'block'; 
            categorySelect.disabled = true; 
        });

        document.getElementById('saveNewCategoryBtn').addEventListener('click', async function() {
            const categoryName = newCategoryName.value.trim(); 
            if (categoryName) {
                await createNewCategory(categoryName); 
            }
        });

        dishForm.addEventListener('submit', async function(e) {
            e.preventDefault(); 
            await saveDish(); 
        });

        document.addEventListener('click', function(e) {
            if (!ingredientSearch.contains(e.target) && !ingredientSuggestions.contains(e.target)) {
                ingredientSuggestions.style.display = 'none'; 
            }
        });
    }

    function handleIngredientSearch() {
        const query = ingredientSearch.value.trim().toLowerCase(); 
        
        if (query.length === 0) {
            ingredientSuggestions.style.display = 'none';
            return;
        }

        const filtered = allIngredients.filter(ing => 
            ing.name.toLowerCase().includes(query) &&
            !selectedIngredients.some(selected => selected.id === ing.id)
        );

        showSuggestions(filtered);
    }

    function showSuggestions(ingredients) {
        ingredientSuggestions.innerHTML = ''; 
        
        if (ingredients.length === 0) {
            ingredientSuggestions.style.display = 'none';
            return;
        }

        ingredients.forEach(ingredient => {
            const div = document.createElement('div');
            div.className = 'ingredient-suggestion';
            div.textContent = ingredient.name;
            div.addEventListener('click', () => {
                addIngredient(ingredient); 
                ingredientSearch.value = ''; 
                ingredientSuggestions.style.display = 'none';
            });
            ingredientSuggestions.appendChild(div); 
        });

        ingredientSuggestions.style.display = 'block'; 
    }

    function addIngredient(ingredient) {
        if (!selectedIngredients.some(ing => ing.id === ingredient.id)) {
            selectedIngredients.push(ingredient); 
            renderSelectedIngredients(); 
        }
    }

    function removeIngredient(ingredientId) {
        selectedIngredients = selectedIngredients.filter(ing => ing.id !== ingredientId);
        renderSelectedIngredients(); 
    }

    function renderSelectedIngredients() {
        ingredientsList.innerHTML = ''; 
        
        if (selectedIngredients.length === 0) {
            ingredientsList.innerHTML = '<p>Нет выбранных ингредиентов</p>';
            return;
        }

        selectedIngredients.forEach(ingredient => {
            const chip = document.createElement('div');
            chip.className = 'ingredient-chip';
            chip.innerHTML = `
                ${ingredient.name}
                <button type="button" onclick="removeIngredient(${ingredient.id})">×</button>
            `;
            ingredientsList.appendChild(chip); 
        });
    }

    async function createNewIngredient(name) {
        try {
            const result = await createIngredientAPI(name); 

            if (result.ingredient) {
                allIngredients.push(result.ingredient); 
                addIngredient(result.ingredient); 
                newIngredientName.value = ''; 
                newIngredientSection.style.display = 'none'; 
                alert('Ингредиент успешно добавлен!'); 
            } else {
                alert(result.message || 'Ошибка при создании ингредиента');
            }
        } catch (error) {
            console.error('Error creating ingredient:', error);
            alert('Ошибка при создании ингредиента');
        }
    }

    async function createNewCategory(name) {
        try {
            const result = await createCategoryAPI(name); 

            if (result.category) {
                categories.push(result.category); 
                populateCategorySelect();
                categorySelect.value = result.category.id;
                newCategorySection.style.display = 'none';
                categorySelect.disabled = false;
                alert('Категория успешно добавлена!'); 
            } else {
                alert(result.message || 'Ошибка при создании категории');
            }
        } catch (error) {
            console.error('Error creating category:', error);
            alert('Ошибка при создании категории');
        }
    }

    async function saveDish() {
    if (selectedIngredients.length === 0) {
        alert('Пожалуйста, выберите хотя бы один ингредиент');
        return;
    }

    const formData = new FormData(dishForm);
    const dishData = {
        title: formData.get('title'),
        price: parseFloat(formData.get('price')),
        portions: formData.get('portions'),
        restaurant: formData.get('restaurant'),
        category_id: parseInt(formData.get('category_id')),
        ingredients: selectedIngredients.map(ing => parseInt(ing.id))
    };

    console.log('Saving dish data:', dishData);

    try {
        const result = await createDishAPI(dishData);
        console.log('Server response:', result);

        if (result.success) {
            alert('Блюдо успешно сохранено!');
            window.location.href = 'index.html';
        } else {
            alert(result.message || 'Ошибка при сохранении блюда');
        }
    } catch (error) {
        console.error('Error saving dish:', error);
        alert('Ошибка при сохранении блюда: ' + error.message);
    }
}

    window.removeIngredient = removeIngredient;

    initAddDish();
});