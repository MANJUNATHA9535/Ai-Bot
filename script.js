// DOM elements
const themeToggle = document.getElementById('theme-toggle');
const generateBtn = document.getElementById('generate-btn');
const submitBtn = document.getElementById('submit-btn');
const nextBtn = document.getElementById('next-btn');
const topicInput = document.getElementById('topic-input');
const questionText = document.getElementById('question-text');
const answerInput = document.getElementById('answer-input');
const feedbackText = document.getElementById('feedback-text');
const scoreValue = document.getElementById('score-value');
const loading = document.getElementById('loading');
const feedbackSection = document.getElementById('feedback-section');
const historyList = document.getElementById('history-list');
const navBtns = document.querySelectorAll('.nav-btn');
const sections = document.querySelectorAll('.section');

// Backend URL - change this if running on different port
const BACKEND_URL = 'http://localhost:5000';

// Current question
let currentQuestion = '';

// History
let conversationHistory = JSON.parse(localStorage.getItem('interviewHistory')) || [];

// Theme toggle
themeToggle.addEventListener('click', () => {
    document.body.classList.toggle('dark');
    themeToggle.textContent = document.body.classList.contains('dark') ? '☀️' : '🌙';
    localStorage.setItem('theme', document.body.classList.contains('dark') ? 'dark' : 'light');
});

// Load theme
if (localStorage.getItem('theme') === 'dark') {
    document.body.classList.add('dark');
    themeToggle.textContent = '☀️';
}

// Navigation
navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const sectionName = btn.dataset.section;
        showSection(sectionName);
    });
});

function showSection(sectionName) {
    sections.forEach(section => {
        section.classList.remove('active');
    });
    navBtns.forEach(btn => {
        btn.classList.remove('active');
    });
    
    document.getElementById(sectionName).classList.add('active');
    document.querySelector(`[data-section="${sectionName}"]`).classList.add('active');
}

async function generateQuestion() {
    const topic = topicInput.value.trim();
    if (!topic) {
        alert('Please enter a topic');
        return;
    }
    
    try {
        questionText.textContent = 'Generating question...';
        const response = await fetch(`${BACKEND_URL}/generate_question`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ topic }),
        });
        
        const data = await response.json();
        
        if (response.ok && data.question) {
            currentQuestion = data.question;
            questionText.textContent = currentQuestion;
            showSection('interview');
            answerInput.focus();
        } else {
            questionText.textContent = '';
            alert('Error: ' + (data.error || 'Could not generate a question.'));
        }
    } catch (error) {
        questionText.textContent = '';
        alert('Error generating question: ' + error.message);
    }
}

generateBtn.addEventListener('click', generateQuestion);

topicInput.addEventListener('keydown', event => {
    if (event.key === 'Enter') {
        event.preventDefault();
        generateQuestion();
    }
});

// Submit answer
submitBtn.addEventListener('click', async () => {
    const answer = answerInput.value.trim();
    if (!answer) {
        alert('Please enter your answer');
        return;
    }
    
    loading.classList.remove('hidden');
    feedbackSection.classList.add('hidden');
    
    try {
        const response = await fetch(`${BACKEND_URL}/evaluate_answer`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ question: currentQuestion, answer }),
        });
        
        const data = await response.json();
        
        loading.classList.add('hidden');
        
        if (response.ok) {
            feedbackText.textContent = data.feedback;
            scoreValue.textContent = data.score;
            feedbackSection.classList.remove('hidden');
            
            // Add to history
            const historyItem = {
                question: currentQuestion,
                answer: answer,
                feedback: data.feedback,
                score: data.score,
                timestamp: new Date().toLocaleString()
            };
            conversationHistory.unshift(historyItem);
            localStorage.setItem('interviewHistory', JSON.stringify(conversationHistory));
            updateHistory();
        } else {
            alert('Error: ' + data.error);
        }
    } catch (error) {
        loading.classList.add('hidden');
        alert('Error evaluating answer: ' + error.message);
    }
});

// Next question
nextBtn.addEventListener('click', () => {
    answerInput.value = '';
    feedbackSection.classList.add('hidden');
    showSection('home');
    topicInput.focus();
});

// Update history display
function updateHistory() {
    historyList.innerHTML = '';
    conversationHistory.forEach(item => {
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        historyItem.innerHTML = `
            <h4>${item.question}</h4>
            <p><strong>Your Answer:</strong> ${item.answer}</p>
            <p><strong>Feedback:</strong> ${item.feedback}</p>
            <p><strong>Score:</strong> ${item.score}/10</p>
            <small>${item.timestamp}</small>
        `;
        historyList.appendChild(historyItem);
    });
}

// Initialize
updateHistory();