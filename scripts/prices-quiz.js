document.addEventListener('DOMContentLoaded', function() {
    console.log('Prices quiz script loaded');
    
    let allDishes = [];
    let questions = [];
    let quizState = {
        currentQuestion: 0,
        answers: {},
        timeElapsed: 0
    };

    let timerInterval;

    const elements = {
        questionsGrid: document.getElementById('questionsGrid'),
        questionText: document.getElementById('questionText'),
        priceInput: document.getElementById('priceInput'),
        submitPrice: document.getElementById('submitPrice'),
        answerFeedback: document.getElementById('answerFeedback'),
        priceHint: document.getElementById('priceHint'),
        prevBtn: document.getElementById('prevBtn'),
        nextBtn: document.getElementById('nextBtn'),
        completeBtn: document.getElementById('completeBtn'),
        timerDisplay: document.getElementById('timerDisplay')
    };

    async function initPricesQuiz() {
        try {
            await loadDishes();
            generateQuestions();
            renderQuestionNumbers();
            showQuestion(0);
            setupEventListeners();
            startTimer();
        } catch (error) {
            console.error('Error initializing prices quiz:', error);
            alert('Ошибка загрузки теста: ' + error.message);
        }
    }

    function startTimer() {
        timerInterval = setInterval(() => {
            quizState.timeElapsed++;
            updateTimerDisplay();
        }, 1000);
    }

    function updateTimerDisplay() {
        if (!elements.timerDisplay) return;
        const minutes = Math.floor(quizState.timeElapsed / 60);
        const seconds = quizState.timeElapsed % 60;
        elements.timerDisplay.textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    async function loadDishes() {
        try {
            const response = await fetch('/api/get_dishes.php?t=' + Date.now());
            if (!response.ok) throw new Error('Failed to load dishes');
            
            allDishes = await response.json();
            console.log('Loaded dishes with prices:', allDishes.length);
        } catch (error) {
            console.error('Error loading dishes:', error);
            allDishes = [];
        }
    }

    function generateQuestions() {
        const dishesWithPrices = allDishes.filter(dish => 
            dish.price && dish.price > 0 && !isNaN(dish.price)
        );
        
        if (dishesWithPrices.length === 0) {
            alert('Нет блюд с ценами для тестирования');
            return;
        }
        
        const questionCount = Math.min(10, dishesWithPrices.length);
        const shuffledDishes = shuffleArray(dishesWithPrices).slice(0, questionCount);
        
        questions = shuffledDishes.map(dish => ({
            type: 'price',
            dish: dish,
            correctPrice: parseFloat(dish.price),
            question: `Сколько стоит "${dish.title}"?`,
            hint: `Категория: ${dish.category_name || 'Не указана'}`
        }));
        
        console.log('Generated price questions:', questions.length);
    }

    function showQuestion(index) {
        if (index < 0 || index >= questions.length) return;
        
        quizState.currentQuestion = index;
        const question = questions[index];
        
        if (elements.questionText) {
            elements.questionText.textContent = question.question;
        }
        
        if (elements.priceInput) {
            elements.priceInput.value = '';
            elements.priceInput.disabled = false;
        }
        if (elements.submitPrice) {
            elements.submitPrice.disabled = false;
        }
        
        if (elements.answerFeedback) {
            elements.answerFeedback.style.display = 'none';
        }
        if (elements.priceHint) {
            elements.priceHint.style.display = 'block';
        }
        
        updateNavigation();
        renderQuestionNumbers();
        
        if (elements.priceInput) {
            elements.priceInput.focus();
        }
    }

    function checkPrice() {
        const questionIndex = quizState.currentQuestion;
        const question = questions[questionIndex];
        
        if (!elements.priceInput) return;
        
        const userPrice = parseFloat(elements.priceInput.value.replace(',', '.'));
        
        if (isNaN(userPrice) || userPrice < 0) {
            alert('Пожалуйста, введите корректную цену');
            if (elements.priceInput) {
                elements.priceInput.focus();
            }
            return;
        }
        
        const correctPrice = question.correctPrice;
        const difference = Math.abs(userPrice - correctPrice);
        const isCorrect = difference <= 50; 
        
        quizState.answers[questionIndex] = {
            userAnswer: userPrice,
            correctAnswer: correctPrice,
            difference: difference,
            isCorrect: isCorrect
        };
        
        showPriceFeedback(isCorrect, userPrice, correctPrice, difference);
        
        if (elements.priceInput) {
            elements.priceInput.disabled = true;
        }
        if (elements.submitPrice) {
            elements.submitPrice.disabled = true;
        }
        
        renderQuestionNumbers();
    }

    function showPriceFeedback(isCorrect, userPrice, correctPrice, difference) {
        if (!elements.answerFeedback) return;
        
        const range = `(Допустимый диапазон: ${correctPrice - 50} - ${correctPrice + 50} руб.)`;
        
        if (isCorrect) {
            elements.answerFeedback.innerHTML = `
                <strong>Правильно!</strong><br>
                Вы указали: <strong>${userPrice} руб.</strong><br>
                Точная цена: <strong>${correctPrice} руб.</strong><br>
                <span class="price-range">Разница: ${difference} руб. ${range}</span>
            `;
            elements.answerFeedback.className = 'answer-feedback correct';
        } else {
            elements.answerFeedback.innerHTML = `
                <strong>Неправильно!</strong><br>
                Вы указали: <strong>${userPrice} руб.</strong><br>
                Правильная цена: <strong>${correctPrice} руб.</strong><br>
                <span class="price-range">Разница: ${difference} руб. ${range}</span>
            `;
            elements.answerFeedback.className = 'answer-feedback incorrect';
        }
        
        elements.answerFeedback.style.display = 'block';
        if (elements.priceHint) {
            elements.priceHint.style.display = 'none';
        }
    }

    function updateNavigation() {
        if (!elements.prevBtn || !elements.nextBtn) return;
        
        elements.prevBtn.disabled = quizState.currentQuestion === 0;
        elements.nextBtn.disabled = quizState.currentQuestion === questions.length - 1;
    }

    function renderQuestionNumbers() {
        if (!elements.questionsGrid) return;
        
        elements.questionsGrid.innerHTML = '';
        
        questions.forEach((_, index) => {
            const numberBtn = document.createElement('div');
            numberBtn.className = 'question-number';
            
            if (index === quizState.currentQuestion) {
                numberBtn.classList.add('current');
            }
            
            if (quizState.answers[index]) {
                numberBtn.classList.add(quizState.answers[index].isCorrect ? 'answered-correct' : 'answered-incorrect');
            }
            
            numberBtn.textContent = index + 1;
            numberBtn.addEventListener('click', () => showQuestion(index));
            elements.questionsGrid.appendChild(numberBtn);
        });
    }

    function setupEventListeners() {
        if (elements.submitPrice) {
            elements.submitPrice.addEventListener('click', checkPrice);
        }
        
        if (elements.priceInput) {
            elements.priceInput.addEventListener('keypress', function(e) {
                if (e.key === 'Enter') {
                    checkPrice();
                }
            });
        }
        
        if (elements.prevBtn) {
            elements.prevBtn.addEventListener('click', () => showQuestion(quizState.currentQuestion - 1));
        }
        if (elements.nextBtn) {
            elements.nextBtn.addEventListener('click', () => showQuestion(quizState.currentQuestion + 1));
        }
        if (elements.completeBtn) {
            elements.completeBtn.addEventListener('click', completeQuiz);
        }
    }

    function completeQuiz() {
        clearInterval(timerInterval);
        const answeredCount = Object.keys(quizState.answers).length;
        const totalQuestions = questions.length;
        
        if (answeredCount < totalQuestions) {
            if (!confirm(`Вы ответили на ${answeredCount} из ${totalQuestions} вопросов. Завершить тест?`)) {
                startTimer();
                return;
            }
        }
        
        const correctAnswers = Object.values(quizState.answers).filter(a => a.isCorrect).length;
        const percentage = Math.round((correctAnswers / totalQuestions) * 100);
        
        alert(`Тест завершен! Правильных ответов: ${correctAnswers}/${totalQuestions} (${percentage}%)`);
        
        window.location.href = 'index.html';
    }

    function shuffleArray(array) {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    }

    initPricesQuiz();
});