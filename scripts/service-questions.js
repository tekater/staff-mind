document.addEventListener('DOMContentLoaded', function() {
    console.log('Service questions script loaded');
    
    const serviceQuestions = [
        {
            question: "Что делать если гость буянит и мешает другим посетителям?",
            correctAnswer: "Вежливо предложить покинуть заведение, при необходимости вызвать охрану",
            wrongAnswers: [
                "Игнорировать поведение гостя",
                "Начать спорить с гостем",
                "Предложить алкоголь для успокоения"
            ]
        },
        {
            question: "Гость жалуется на холодное блюдо. Ваши действия?",
            correctAnswer: "Извиниться, забрать блюдо и предложить замену или разогрев",
            wrongAnswers: [
                "Сказать что так и должно быть",
                "Предложить скидку на следующий визит",
                "Обвинить гостя в медленной еде"
            ]
        },
        {
            question: "Гость утверждает что нашел волос в еде. Что делать?",
            correctAnswer: "Извиниться, немедленно заменить блюдо и предложить компенсацию",
            wrongAnswers: [
                "Сказать что это специя",
                "Предложить убрать волос и продолжить трапезу",
                "Обвинить гостя в подставе"
            ]
        },
        {
            question: "Гость требует скидку без видимой причины. Ваши действия?",
            correctAnswer: "Вежливо объяснить политику заведения, предложить бонусную программу",
            wrongAnswers: [
                "Сразу согласиться на любую скидку",
                "Грубо отказать",
                "Предложить бесплатный алкоголь"
            ]
        },
        {
            question: "Гость опоздал на бронь на 30 минут. Место занято. Что делать?",
            correctAnswer: "Предложить альтернативное место или записать на ближайшее время",
            wrongAnswers: [
                "Отказать в обслуживании",
                "Заставить ждать у стойки",
                "Предложить поесть у барной стойки"
            ]
        }
    ];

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
        answerOptions: document.getElementById('answerOptions'),
        answerFeedback: document.getElementById('answerFeedback'),
        prevBtn: document.getElementById('prevBtn'),
        nextBtn: document.getElementById('nextBtn'),
        completeBtn: document.getElementById('completeBtn'),
        timerDisplay: document.getElementById('timerDisplay')
    };

    function initServiceQuiz() {
        try {
            generateQuestions();
            renderQuestionNumbers();
            showQuestion(0);
            setupEventListeners();
            startTimer();
        } catch (error) {
            console.error('Error initializing service quiz:', error);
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

    function generateQuestions() {
        const shuffled = shuffleArray([...serviceQuestions]).slice(0, 5);
        
        questions = shuffled.map(q => ({
            type: 'service',
            question: q.question,
            correctAnswer: q.correctAnswer,
            options: shuffleArray([...q.wrongAnswers, q.correctAnswer])
        }));
        
        console.log('Generated service questions:', questions.length);
    }

    function showQuestion(index) {
        if (index < 0 || index >= questions.length) return;
        
        quizState.currentQuestion = index;
        const question = questions[index];
        
        if (elements.questionText) {
            elements.questionText.textContent = question.question;
        }
        
        renderAnswerOptions(question, index);
        
        updateNavigation();
        renderQuestionNumbers();
    }

    function renderAnswerOptions(question, questionIndex) {
        if (!elements.answerOptions) return;
        
        elements.answerOptions.innerHTML = '';
        
        const questionId = `question-${questionIndex}`;
        
        question.options.forEach((option, optionIndex) => {
            const isSelected = quizState.answers[questionIndex]?.answer === option;
            const isCorrect = option === question.correctAnswer;
            const isAnswered = quizState.answers[questionIndex];
            
            const optionDiv = document.createElement('div');
            optionDiv.className = `answer-option ${isSelected ? (isCorrect ? 'correct' : 'incorrect') : ''}`;
            
            const optionId = `option-${questionIndex}-${optionIndex}`;
            
            optionDiv.innerHTML = `
                <input type="radio" name="answer-${questionId}" id="${optionId}" 
                       value="${option}" ${isSelected ? 'checked' : ''} 
                       ${isAnswered ? 'disabled' : ''}>
                <label for="${optionId}">${option}</label>
            `;
            
            if (!isAnswered) {
                optionDiv.addEventListener('click', () => selectAnswer(option, questionIndex));
            }
            
            elements.answerOptions.appendChild(optionDiv);
        });
        
        if (elements.answerFeedback) {
            if (quizState.answers[questionIndex]) {
                const answer = quizState.answers[questionIndex];
                showFeedback(answer.isCorrect, question.correctAnswer);
            } else {
                elements.answerFeedback.style.display = 'none';
            }
        }
    }

    function selectAnswer(answer, questionIndex) {
        const question = questions[questionIndex];
        const isCorrect = answer === question.correctAnswer;
        
        quizState.answers[questionIndex] = {
            answer: answer,
            isCorrect: isCorrect,
            type: 'service'
        };
        
        showFeedback(isCorrect, question.correctAnswer);
        
        showQuestion(questionIndex);
    }

    function showFeedback(isCorrect, correctAnswer) {
        if (!elements.answerFeedback) return;
        
        elements.answerFeedback.innerHTML = isCorrect ? 
            '<strong>Правильно!</strong> Это стандартный протокол действий.' : 
            `<strong>Неправильно.</strong> Правильный ответ: ${correctAnswer}`;
        elements.answerFeedback.className = `answer-feedback ${isCorrect ? 'correct' : 'incorrect'}`;
        elements.answerFeedback.style.display = 'block';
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

    initServiceQuiz();
});