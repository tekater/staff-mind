const API_BASE_URL = '/api';

async function getDishes() {
    try {
        const response = await fetch(`${API_BASE_URL}/get_dishes.php`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error('Error fetching dishes:', error);
        return [];
    }
}

async function getCategories() {
    try {
        const response = await fetch(`${API_BASE_URL}/get_categories.php`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error('Error fetching categories:', error);
        return [];
    }
}

async function getIngredients() {
    try {
        const response = await fetch(`${API_BASE_URL}/get_ingredients.php`);
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        const data = await response.json();
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error('Error fetching ingredients:', error);
        return [];
    }
}

async function registerUser(name, email, password) {
    try {
        const response = await fetch(`${API_BASE_URL}/register.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, password })
        });
        return await response.json();
    } catch (error) {
        console.error('Error registering user:', error);
        return { message: 'Ошибка соединения с сервером' };
    }
}

async function loginUser(email, password) {
    try {
        const response = await fetch(`${API_BASE_URL}/login.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        return await response.json();
    } catch (error) {
        console.error('Error logging in:', error);
        return { message: 'Ошибка соединения с сервером' };
    }
}

async function saveQuizResultAPI(resultData) {
    try {
        const response = await fetch(`${API_BASE_URL}/save_result.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(resultData)
        });
        return await response.json();
    } catch (error) {
        console.error('Error saving quiz result:', error);
        return { message: 'Ошибка соединения с сервером' };
    }
}

async function getUserResults(userId) {
    try {
        const response = await fetch(`${API_BASE_URL}/get_results.php?user_id=${userId}`);
        const data = await response.json();
        return Array.isArray(data) ? data : [];
    } catch (error) {
        console.error('Error fetching user results:', error);
        return [];
    }
}

async function createIngredientAPI(name) {
    try {
        const response = await fetch(`${API_BASE_URL}/create_ingredient.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name: name })
        });
        return await response.json();
    } catch (error) {
        console.error('Error creating ingredient:', error);
        return { message: 'Ошибка соединения с сервером' };
    }
}

async function createCategoryAPI(name) {
    try {
        const response = await fetch(`${API_BASE_URL}/create_category.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name: name })
        });
        return await response.json();
    } catch (error) {
        console.error('Error creating category:', error);
        return { message: 'Ошибка соединения с сервером' };
    }
}

async function createDishAPI(dishData) {
    try {
        const response = await fetch(`${API_BASE_URL}/create_dish.php`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify(dishData)
        });
        return await response.json();
    } catch (error) {
        console.error('Error creating dish:', error);
        return { message: 'Ошибка соединения с сервером' };
    }
}

