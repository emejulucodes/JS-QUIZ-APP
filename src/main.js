
  const QUESTIONS_URL = 'src/questions.json';
  const LEADERBOARD_KEY = 'quiz_leaderboard_v1';

  // All HTML Elements
  const appMain = document.getElementById('question-area');
  const questionText = document.getElementById('question-text');
  const answersContainer = document.getElementById('answers');
  const progressText = document.getElementById('progress');
  const progressBar = document.getElementById('progress-bar');
  const messageEl = document.getElementById('feedback');
  const nextButton = document.getElementById('next-btn');
  const resultsScreen = document.getElementById('end-screen');
  const scoreText = document.getElementById('final-score');
  const messageText = document.getElementById('final-msg');
  const nameInput = document.getElementById('player-name');
  const saveButton = document.getElementById('save-score');
  const leaderboardContainer = document.getElementById('leaderboard-area');
  const restartButton = document.getElementById('restart');
  const timerToggle = document.getElementById('toggle-timer');
  const timerDisplay = document.getElementById('timer');
  const questionCounter = document.getElementById('question-counter');
  const categoryBadge = document.getElementById('category-badge');
