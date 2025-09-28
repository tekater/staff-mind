document.addEventListener('DOMContentLoaded', function() {
    console.log('Quiz script loaded');
    
    const API_BASE_URL = '/api';
    
    let quizState = {
        currentQuestion: 0,
        answers: {},
        timeElapsed: 0,
        timerInterval: null,
        isTimerRunning: true,
        startTime: null
    };
    
    let questions = [];
    let allDishes = [];

    const elements = {
        questionsGrid: document.getElementById('questionsGrid'),
        questionText: document.getElementById('questionText'),
        ingredientsList: document.getElementById('ingredientsList'),
        answerOptions: document.getElementById('answerOptions'),
        answerFeedback: document.getElementById('answerFeedback'),
        prevBtn: document.getElementById('prevBtn'),
        nextBtn: document.getElementById('nextBtn'),
        completeBtn: document.getElementById('completeBtn'),
        timerDisplay: document.getElementById('timerDisplay')
    };

    async function initQuiz() {
        try {
            console.log('Initializing quiz...');
            await loadDishes();
            await generateQuestions();
            setupTimer();
            renderQuestionNumbers();
            showQuestion(0);
            setupEventListeners();
            console.log('Quiz initialized successfully!');
        } catch (error) {
            console.error('Error initializing quiz:', error);
            alert('Ошибка загрузки викторины: ' + error.message);
        }
    }

    async function loadDishes() {
        try {
            const response = await fetch(`${API_BASE_URL}/get_dishes.php?t=${Date.now()}`);
            if (!response.ok) {
                throw new Error('Failed to load dishes');
            }
            allDishes = await response.json();
            console.log('Dishes loaded:', allDishes.length);
        } catch (error) {
            console.error('Error loading dishes:', error);
            allDishes = [];
        }
    }

    async function generateQuestions() {
        let quizQuestions = [];
        
        try {
            const validDishes = allDishes.filter(dish => 
                dish.ingredients && dish.ingredients.length >= 3
            );
            
            const menuQuestionsCount = Math.min(10, validDishes.length);
            for (const dish of validDishes.slice(0, menuQuestionsCount)) {
                const randomIndex = Math.floor(Math.random() * dish.ingredients.length);
                const correctAnswer = dish.ingredients[randomIndex];
                
                const allIngredients = new Set();
                allDishes.forEach(d => {
                    if (d.ingredients) {
                        d.ingredients.forEach(ing => allIngredients.add(ing));
                    }
                });
                
                const wrongAnswers = Array.from(allIngredients)
                    .filter(ing => ing !== correctAnswer && !dish.ingredients.includes(ing))
                    .slice(0, 3);
                
                if (wrongAnswers.length >= 3) {
                    const question = {
                        type: 'menu',
                        dish: dish,
                        question: `Какого ингредиента не хватает в блюде "${dish.title}"?`,
                        correctAnswer: correctAnswer,
                        displayIngredients: dish.ingredients.filter(ing => ing !== correctAnswer),
                        options: shuffleArray([...wrongAnswers, correctAnswer])
                    };
                    quizQuestions.push(question);
                }
            }
            
            const serviceQuestions = [
                {
                    question: "Что делать если гость буянит и мешает другим посетителям?",
                    correctAnswer: "Вежливо предложить покинуть заведение, при необходимости вызвать охрану",
                    wrongAnswers: ["Игнорировать поведение гостя", "Начать спорить с гостем", "Предложить алкоголь для успокоения"]
                },
                {
                    question: "Гость жалуется на холодное блюдо. Ваши действия?",
                    correctAnswer: "Извиниться, забрать блюдо и предложить замену или разогрев",
                    wrongAnswers: ["Сказать что так и должно быть", "Предложить скидку на следующий визит", "Обвинить гостя в медленной еде"]
                },
                {
                    question: "Гость утверждает что нашел волос в еде. Что делать?",
                    correctAnswer: "Извиниться, немедленно заменить блюдо и предложить компенсацию",
                    wrongAnswers: ["Сказать что это специя", "Предложить убрать волос и продолжить трапезу", "Обвинить гостя в подставе"]
                },
                {
                    question: "Гость требует скидку без видимой причины. Ваши действия?",
                    correctAnswer: "Вежливо объяснить политику заведения, предложить бонусную программу",
                    wrongAnswers: ["Сразу согласиться на любую скидку", "Грубо отказать", "Предложить бесплатный алкоголь"]
                },
                {
                    question: "Гость опоздал на бронь на 30 минут. Место занято. Что делать?",
                    correctAnswer: "Предложить альтернативное место или записать на ближайшее время",
                    wrongAnswers: ["Отказать в обслуживании", "Заставить ждать у стойки", "Предложить поесть у барной стойки"]
                }
            ];
            
            serviceQuestions.forEach(q => {
                quizQuestions.push({
                    type: 'service',
                    question: q.question,
                    correctAnswer: q.correctAnswer,
                    options: shuffleArray([...q.wrongAnswers, q.correctAnswer])
                });
            });
            
            const priceDishes = allDishes.filter(dish => dish.price && dish.price > 0)
                                        .slice(0, 5);
            
            priceDishes.forEach(dish => {
                const correctPrice = parseFloat(dish.price);
                const priceOptions = generatePriceOptions(correctPrice);
                
                quizQuestions.push({
                    type: 'price_choice',
                    dish: dish,
                    question: `Сколько стоит "${dish.title}"?`,
                    correctAnswer: `${correctPrice} руб.`,
                    options: priceOptions
                });
            });
            
            questions = shuffleArray(quizQuestions).slice(0, 20);
            console.log('Generated questions:', questions.length, 'Menu:', menuQuestionsCount, 'Service: 5', 'Prices: 5');
            
        } catch (error) {
            console.error('Error creating questions:', error);
            throw error;
        }
    }

    function generatePriceOptions(correctPrice) {
        const options = new Set();
        
        options.add(`${correctPrice} руб.`);
        
        const deviations = [50, 100, 150, 200];
        
        deviations.forEach(deviation => {
            const higher = correctPrice + deviation;
            const lower = Math.max(0, correctPrice - deviation);
            
            options.add(`${higher} руб.`);
            options.add(`${lower} руб.`);
        });
        
        const optionsArray = Array.from(options);
        
        const shuffled = shuffleArray(optionsArray);
        const finalOptions = shuffled.slice(0, 4);
        
        if (!finalOptions.includes(`${correctPrice} руб.`)) {
            finalOptions[0] = `${correctPrice} руб.`;
        }
        
        return shuffleArray(finalOptions);
    }

    function setupTimer() {
        quizState.startTime = Date.now();
        quizState.timerInterval = setInterval(() => {
            if (quizState.isTimerRunning) {
                quizState.timeElapsed = Math.floor((Date.now() - quizState.startTime) / 1000);
                updateTimerDisplay();
            }
        }, 1000);
    }

    function updateTimerDisplay() {
        if (!elements.timerDisplay) return;
        const minutes = Math.floor(quizState.timeElapsed / 60);
        const seconds = quizState.timeElapsed % 60;
        elements.timerDisplay.textContent = 
            `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
    }

    function showQuestion(index) {
        if (index < 0 || index >= questions.length) return;
        
        quizState.currentQuestion = index;
        const question = questions[index];
        
        hideAllQuestionElements();
        
        if (elements.questionText) {
            if (question.type === 'price_choice') {
                elements.questionText.innerHTML = `
                    <strong>Блюдо: ${question.dish.title}</strong><br><br>
                    <p>${question.question}</p>
                `;
            } else if (question.type === 'menu') {
                elements.questionText.textContent = question.question;
                showIngredients(question.displayIngredients);
            } else {
                elements.questionText.textContent = question.question;
            }
        }
        
        showAnswerOptions(question);
        
        if (elements.answerFeedback) {
            elements.answerFeedback.style.display = 'none';
        }
        
        if (quizState.answers[index]) {
            showQuestionResult(question, index);
        }
        
        updateNavigation();
        renderQuestionNumbers();
    }

    function hideAllQuestionElements() {
        if (elements.ingredientsList) elements.ingredientsList.style.display = 'none';
    }

    function showIngredients(ingredients) {
        if (!elements.ingredientsList) return;
        elements.ingredientsList.innerHTML = `
            <h3>Состав блюда:</h3>
            <div class="ingredients-container">
                ${ingredients.map(ing => `<span class="ingredient-tag">${ing}</span>`).join('')}
            </div>
        `;
        elements.ingredientsList.style.display = 'block';
    }

    function showAnswerOptions(question) {
        if (!elements.answerOptions) return;
        
        elements.answerOptions.innerHTML = '';
        const questionIndex = quizState.currentQuestion;
        const userAnswer = quizState.answers[questionIndex];
        
        const questionName = `question-${questionIndex}`;
        
        question.options.forEach((option, i) => {
            const isSelected = userAnswer && userAnswer.answer === option;
            const isCorrect = userAnswer && option === question.correctAnswer;
            
            const optionDiv = document.createElement('div');
            optionDiv.className = `answer-option ${isSelected ? (userAnswer.isCorrect ? 'correct' : 'incorrect') : ''}`;
            
            optionDiv.innerHTML = `
                <input type="radio" name="${questionName}" id="option-${questionIndex}-${i}" value="${option}" 
                       ${isSelected ? 'checked' : ''} ${userAnswer ? 'disabled' : ''}>
                <label for="option-${questionIndex}-${i}">${option}</label>
            `;
            
            if (!userAnswer) {
                optionDiv.addEventListener('click', () => selectAnswer(option));
            }
            
            elements.answerOptions.appendChild(optionDiv);
        });
        
        elements.answerOptions.style.display = 'block';
    }

    function showQuestionResult(question, questionIndex) {
        const userAnswer = quizState.answers[questionIndex];
        
        if (elements.answerFeedback) {
            elements.answerFeedback.textContent = userAnswer.isCorrect ? 
                'Правильно!' : `Неправильно. Правильный ответ: ${question.correctAnswer}`;
            elements.answerFeedback.className = `answer-feedback ${userAnswer.isCorrect ? 'correct' : 'incorrect'}`;
            elements.answerFeedback.style.display = 'block';
        }
    }

    function selectAnswer(answer) {
        const questionIndex = quizState.currentQuestion;
        const question = questions[questionIndex];
        const isCorrect = answer === question.correctAnswer;
        
        quizState.answers[questionIndex] = {
            answer: answer,
            isCorrect: isCorrect,
            type: question.type
        };
        
        showQuestion(questionIndex);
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
            
            const answer = quizState.answers[index];
            if (answer) {
                numberBtn.classList.add(answer.isCorrect ? 'answered-correct' : 'answered-incorrect');
            }
            
            numberBtn.textContent = index + 1;
            numberBtn.addEventListener('click', () => showQuestion(index));
            elements.questionsGrid.appendChild(numberBtn);
        });
    }

    function setupEventListeners() {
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

    async function completeQuiz() {
        const answeredCount = Object.keys(quizState.answers).length;
        const totalQuestions = questions.length;
        
        if (answeredCount < totalQuestions) {
            if (!confirm(`Вы ответили на ${answeredCount} из ${totalQuestions} вопросов. Завершить тест?`)) {
                return;
            }
        }
        
        const correctAnswers = Object.values(quizState.answers).filter(a => a.isCorrect).length;
        const percentage = Math.round((correctAnswers / totalQuestions) * 100);
        
        clearInterval(quizState.timerInterval);
        
        const user = JSON.parse(localStorage.getItem('user') || '{}');
        
        if (user.id) {
            try {
                await saveQuizResultAPI({
                    user_id: parseInt(user.id),
                    total_questions: totalQuestions,
                    correct_answers: correctAnswers,
                    percentage: percentage,
                    time_spent: quizState.timeElapsed,
                    quiz_type: 'mixed'
                });
                alert(`Тест завершен! Правильных ответов: ${correctAnswers}/${totalQuestions} (${percentage}%)`);
                window.location.href = 'profile.html';
            } catch (error) {
                console.error('Error saving result:', error);
                saveResultToLocal(totalQuestions, correctAnswers, percentage);
                alert(`Тест завершен! Правильных ответов: ${correctAnswers}/${totalQuestions} (результат сохранен локально)`);
            }
        } else {
            saveResultToLocal(totalQuestions, correctAnswers, percentage);
            alert(`Тест завершен! Правильных ответов: ${correctAnswers}/${totalQuestions} (${percentage}%)`);
        }
    }

    function saveResultToLocal(totalQuestions, correctAnswers, percentage) {
        const results = JSON.parse(localStorage.getItem('quizResults') || '[]');
        results.push({
            id: Date.now(),
            date: new Date().toISOString(),
            total_questions: totalQuestions,
            correct_answers: correctAnswers,
            percentage: percentage,
            time_spent: quizState.timeElapsed
        });
        localStorage.setItem('quizResults', JSON.stringify(results));
    }

    async function saveQuizResultAPI(resultData) {
        try {
            const response = await fetch('/api/save_result.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(resultData)
            });
            if (!response.ok) throw new Error('Failed to save');
            return await response.json();
        } catch (error) {
            console.error('Error saving result:', error);
            throw error;
        }
    }

    function shuffleArray(array) {
        const newArray = [...array];
        for (let i = newArray.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
        }
        return newArray;
    }

    initQuiz();
});