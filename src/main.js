(function () {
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

  // The app state
  const state = {
    questions: [],
    current: 0,
    score: 0,
    answered: false,
    runningTimer: null,
    timeLeft: 15,
  };

  // Helper function for safe text node insertion
  function setText(el, text) {
    if (!el) return;
    el.textContent = text == null ? '' : String(text);
  }

  // function to show error messages
  function showError(message) {
    setText(progressText, 'Error loading questions');
    setText(questionText, "Sorry!, we couldn't load the quiz.");
    if (answersContainer) answersContainer.innerHTML = '';
    setText(messageEl, message || 'Unexpected error');
  }

    // Load questions from the JSON file
  async function loadQuestions() {
    try {
      const resp = await fetch(QUESTIONS_URL, { cache: 'no-store' });
      if (!resp.ok) throw new Error('Could not fetch questions');
      const json = await resp.json();
      if (!json || !Array.isArray(json.questions)) throw new Error('Bad question format');
      state.questions = json.questions.filter(q => q && q.question && Array.isArray(q.choices));
      if (state.questions.length === 0) throw new Error('No questions available');
      start();
    } catch (err) {
      console.error(err);
      showError(err.message);
    }
  }

  // Start the quiz
  function start() {
    state.current = 0;
    state.score = 0;
    state.answered = false;
    setText(progressText, `Question 1 of ${state.questions.length}`);
    updateProgressBar(0);
    if (resultsScreen) resultsScreen.classList.add('hidden');
    if (appMain) appMain.classList.remove('hidden');
    showCurrent();
  }

  // Show the current question
  function showCurrent() {
    clearTimer();
    state.answered = false;
    setText(messageEl, '');
    if (nextButton) nextButton.disabled = true;

    const q = state.questions[state.current];
    setText(questionText, q.question);
    setText(questionCounter, `Question ${state.current + 1} / ${state.questions.length}`);
    setText(categoryBadge, q.category ? `${q.category}` : '');

    // Answers
    if (answersContainer) answersContainer.innerHTML = '';
    q.choices.forEach((choice, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.dataset.index = i;
      btn.className = 'text-left p-3 border rounded bg-white w-full flex items-center justify-between transition-colors duration-150';
      const span = document.createElement('span');
      span.textContent = choice;
      btn.appendChild(span);
      const mark = document.createElement('span');
      mark.className = 'w-6 h-6 flex items-center justify-center';
      btn.appendChild(mark);
      btn.addEventListener('click', () => selectAnswer(i, btn));
      answersContainer.appendChild(btn);
    });

    setText(progressText, `Question ${state.current + 1} of ${state.questions.length}`);

    if (timerToggle && timerToggle.checked) startTimer(15);
    else if (timerDisplay) timerDisplay.classList.add('hidden');
  }

  // function to start the timer
  function startTimer(seconds) {
    if (!timerDisplay) return;
    timerDisplay.classList.remove('hidden');
    state.timeLeft = seconds;
    setText(timerDisplay, state.timeLeft);
    state.runningTimer = setInterval(() => {
      state.timeLeft -= 1;
      setText(timerDisplay, state.timeLeft);
      if (state.timeLeft <= 0) {
        clearTimer();
        setText(messageEl, "Time's up, moving to the next one");
        revealCorrect(null);
        if (nextButton) nextButton.disabled = false;
      }
    }, 1000);
  }

  // function to clear the timer
  function clearTimer() {
    if (state.runningTimer) {
      clearInterval(state.runningTimer);
      state.runningTimer = null;
    }
  }

  // function to handle answer selection
  function selectAnswer(index, btn) {
    if (state.answered) return;
    state.answered = true;
    clearTimer();
    const q = state.questions[state.current];
    const correct = index === q.correctIndex;
    if (correct) {
      state.score += 1;
      btn.classList.add('bg-green-50', 'border-green-400');
      setText(messageEl, "Nice — that's correct");
    } else {
      btn.classList.add('bg-red-50', 'border-red-400');
      setText(messageEl, `Incorrect!, the right answer was: ${q.choices[q.correctIndex]}`);
    }

    Array.from(answersContainer.children).forEach((c) => {
      c.disabled = true;
      c.classList.add('pointer-events-none', 'opacity-95');
    });

    // Reveal correct answer
    revealCorrect(index);
    if (nextButton) nextButton.disabled = false;
  }

  // function to reveal the correct answer
  function revealCorrect(selected) {
    const correctIdx = state.questions[state.current].correctIndex;
    Array.from(answersContainer.children).forEach((child, i) => {
      child.classList.remove('ring-2', 'ring-green-300');
      if (i === correctIdx) {
        child.classList.add('bg-green-50', 'ring-2', 'ring-green-200');
      }
      if (i !== correctIdx && i === selected) child.classList.add('opacity-80');
    });
    const pct = Math.round(((state.current + 1) / state.questions.length) * 100);
    updateProgressBar(pct);
  }

  // function to update the progress bar
  function updateProgressBar(percent) {
    if (!progressBar) return;
    progressBar.style.width = (percent || 0) + '%';
  }

  if (nextButton) {
    nextButton.addEventListener('click', () => {
      state.current += 1;
      if (state.current >= state.questions.length) return finish();
      showCurrent();
    });
  }

    // Finish the quiz
  function finish() {
    clearTimer();
    if (appMain) appMain.classList.add('hidden');
    if (resultsScreen) resultsScreen.classList.remove('hidden');
    setText(scoreText, `Score: ${state.score} / ${state.questions.length}`);
    setText(messageText, state.score === state.questions.length ? 'Perfect!, well done!' : 'Good effort!, save your score if you like.');
    renderLeaderboard();
    updateProgressBar(100);
  }

  // Leaderboard functions
  function readLeaderboard() {
    try {
      const raw = localStorage.getItem(LEADERBOARD_KEY);
      if (!raw) return [];
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch (e) {
      console.warn('leaderboard read error', e);
      return [];
    }
  }

  // Save a new entry to the leaderboard
  function saveEntry(name, score) {
    const list = readLeaderboard();
    list.push({ name: name || 'Anonymous', score, ts: Date.now() });
    list.sort((a, b) => b.score - a.score || a.ts - b.ts);
    localStorage.setItem(LEADERBOARD_KEY, JSON.stringify(list.slice(0, 10)));
  }

  // Render the leaderboard
  function renderLeaderboard() {
    const list = readLeaderboard();
    if (!list.length) {
      leaderboardContainer.innerHTML = '<p class="text-sm text-gray-600 mt-4">No saved scores yet.</p>';
      return;
    }
    const rows = list.map((r, i) => `\n      <div class="flex justify-between px-4 py-2 ${i % 2 ? 'bg-gray-50' : ''}"><span>${i + 1}. ${escapeHtml(r.name)}</span><span class="font-medium">${r.score}</span></div>`).join('');
    leaderboardContainer.innerHTML = `<div class="mt-4 border rounded overflow-hidden"><div class="bg-gray-100 px-4 py-2 text-sm font-semibold">Top Scores</div>${rows}</div>`;
  }

  // Helper function to escape HTML
  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  }

  if (saveButton) {
    saveButton.addEventListener('click', () => {
      const name = (nameInput.value || '').trim() || 'Anonymous';
      saveEntry(name, state.score);
      renderLeaderboard();
      saveButton.disabled = true;
      nameInput.disabled = true;
    });
  }

  if (restartButton) {
    restartButton.addEventListener('click', () => {
      nameInput.value = '';
      nameInput.disabled = false;
      saveButton.disabled = false;
      if (resultsScreen) resultsScreen.classList.add('hidden');
      if (appMain) appMain.classList.remove('hidden');
      updateProgressBar(0);
      start();
    });
  }

  if (timerToggle) {
    timerToggle.addEventListener('change', () => {
      if (!timerToggle.checked && timerDisplay) timerDisplay.classList.add('hidden');
    });
  }

  // Keyboard navigation
  window.addEventListener('keydown', (e) => {
    if (!answersContainer.children.length) return;
    if (e.key >= '1' && e.key <= '9') {
      const idx = Number(e.key) - 1;
      const btn = answersContainer.children[idx];
      if (btn && !btn.disabled) btn.click();
    }
    if (e.key.toLowerCase() === 'n' && nextButton && !nextButton.disabled) nextButton.click();
  });


  //finally, start the quiz
  loadQuestions();
}());
