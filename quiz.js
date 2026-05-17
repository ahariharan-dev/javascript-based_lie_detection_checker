/* =============================================
   LIE DETECTOR QUIZ — quiz.js
   Tracks: answer time, hesitation, answer changes
   Calculates: Honesty, Suspicion, Confidence
   ============================================= */

'use strict';

// ─── QUESTION BANK ────────────────────────────────────────────────────────────
const QUESTIONS = [
  {
    id: 1,
    category: '🧠 Memory Test',
    text: 'Have you ever blamed someone else for something that was actually YOUR fault?',
    type: 'yesno',
    options: ['Absolutely not! I\'m an angel.', 'Maybe once… or twice.', 'Yes, regularly.', 'I plead the fifth.']
  },
  {
    id: 2,
    category: '💡 Logic Check',
    text: 'You find ₹500 on the floor in a crowded restaurant. What do you do?',
    type: 'mcq',
    options: ['Hand it to the manager immediately.', 'Wait to see if anyone claims it.', 'Pocket it — finders keepers!', 'Ask loudly if anyone dropped money.']
  },
  {
    id: 3,
    category: '🔍 Honesty Probe',
    text: 'How often do you tell people "I\'m 5 minutes away" when you haven\'t left yet?',
    type: 'mcq',
    options: ['Never — I\'m always punctual.', 'Occasionally, when stuck.', 'Almost every time.', 'I invented this phrase.']
  },
  {
    id: 4,
    category: '🕵️ Suspicion Check',
    text: 'Have you ever read someone\'s chat messages without their permission?',
    type: 'yesno',
    options: ['Never! That\'s an invasion of privacy.', 'Accidentally once.', 'Yes, I was concerned.', 'Frequently, no regrets.']
  },
  {
    id: 5,
    category: '🧪 Behavioral Analysis',
    text: 'When a website asks "Are you 18+?" what do you typically do?',
    type: 'mcq',
    options: ['Only click Yes if I actually am.', 'Click Yes no matter what.', 'Close the website immediately.', 'Google "is this website safe" first.']
  },
  {
    id: 6,
    category: '💬 Social Honesty',
    text: 'A friend shows you their terrible new haircut. You say:',
    type: 'mcq',
    options: ['"Wow, that\'s… bold!"', '"It suits you!" (lying).', '"I love it! So unique!"', '"Honestly? It\'s not great."']
  },
  {
    id: 7,
    category: '🔐 Secret Keeper',
    text: 'Someone tells you a secret. How long before you tell at least ONE person?',
    type: 'mcq',
    options: ['Never — secrets die with me.', '1–2 weeks, maybe.', 'By the next day.', 'Within the hour.']
  },
  {
    id: 8,
    category: '📝 Self Assessment',
    text: 'Have you ever taken credit for an idea that wasn\'t originally yours?',
    type: 'yesno',
    options: ['No, I always give credit.', 'Sort of — I built on it.', 'Yes, I polished it up.', 'Wait, ownership of ideas is complex.']
  },
  {
    id: 9,
    category: '🎭 Moral Dilemma',
    text: 'You get extra change back from the cashier by mistake. What do you do?',
    type: 'mcq',
    options: ['Return it immediately.', 'Return it if it\'s a lot.', 'Keep it — it\'s their error.', 'Pretend not to notice.']
  },
  {
    id: 10,
    category: '🧬 Final Scan',
    text: 'How honestly have you answered all questions in THIS quiz?',
    type: 'mcq',
    options: ['100% honestly!', 'Mostly honest.', 'I may have stretched the truth.', 'I lied on at least 3 questions.']
  }
];

// ─── SUSPICION WEIGHTS ────────────────────────────────────────────────────────
// index of the "least honest" option for each question (0-based)
const SUSPICIOUS_OPTION = [2, 2, 2, 3, 1, 1, 3, 2, 2, 3];

// ─── TICKER MESSAGES ─────────────────────────────────────────────────────────
const TICKER_MSGS = [
  'Analyzing neural patterns… 🧠',
  'Heartbeat variance detected… 💓',
  'Micro-expression scan active… 👁️',
  'Hesitation index rising… ⚠️',
  'Cross-referencing behavior… 📊',
  'Voice stress analysis running… 🎙️',
  'Suspicious pause noted… 🚨',
  'Confidence meter calibrating… ⚙️',
  'Truth serum effect: 42% active… 🧪',
  'Polygraph baseline established… 📈',
];

// ─── VERDICT TEMPLATES ───────────────────────────────────────────────────────
const VERDICTS = [
  {
    minHonesty: 80,
    emoji: '😇',
    title: 'Highly Honest',
    desc: 'You are either a saint, or you\'ve mastered the art of lying so well that even our AI can\'t catch you. We choose to believe the former. Congratulations, you pure soul!'
  },
  {
    minHonesty: 60,
    emoji: '🙂',
    title: 'Mostly Trustworthy',
    desc: 'You\'re honest… most of the time. You probably have a good heart but know when to bend the truth to save an awkward situation. Totally relatable.'
  },
  {
    minHonesty: 40,
    emoji: '🤨',
    title: 'Suspicious Activity Detected',
    desc: 'Our AI is raising an eyebrow. You answered a little TOO quickly on some questions, and those answer changes don\'t go unnoticed. We\'re watching you. 👀'
  },
  {
    minHonesty: 20,
    emoji: '🎭',
    title: 'Professional Excuse Maker',
    desc: 'You have a talent — you can spin any situation in your favour. Politicians are jealous. You didn\'t lie; you just told an "alternative version of the truth."'
  },
  {
    minHonesty: 0,
    emoji: '🕵️‍♂️',
    title: 'Master Manipulator',
    desc: 'Congratulations. You have achieved peak dishonesty. Our detector is on fire. The machine is filing for emotional damages. You might want to call your lawyer.'
  }
];

// ─── MOTIVATIONAL QUOTES ─────────────────────────────────────────────────────
const QUOTES = [
  '"Honesty is the best policy." – Someone who definitely lied once.',
  '"Always tell the truth — unless you\'re really good at lying." – Anonymous',
  '"A lie gets halfway around the world before truth puts on its shoes." – Winston Churchill',
  '"The truth will set you free… but first it will make you uncomfortable." – John 8:32',
  '"I\'m not lying, I\'m creating alternative facts." – Every politician ever',
  '"Be yourself; everyone else is already taken." – Oscar Wilde (a beautiful honest man)',
  '"The only way out of a maze of lies is honesty." – Unknown (probably someone who got caught)',
];

// ─── STATE ────────────────────────────────────────────────────────────────────
let state = {
  currentIndex:  0,
  answers:       [],         // selected option index per question
  changeCounts:  [],         // how many times option changed per question
  startTimes:    [],         // when each question was first shown
  answerTimes:   [],         // ms taken to answer each question
  hesitations:   [],         // seconds before first interaction per question
  firstTouchTime: null,      // first click/hover on options
  questionTimer:  null,      // setInterval ID for per-question clock
  hesitationTimer: null,     // setInterval ID for hesitation bar
  quizStarted:    false,
};

// ─── SCREEN HELPERS ───────────────────────────────────────────────────────────
function showScreen(id) {
  document.querySelectorAll('.screen').forEach(s => {
    s.classList.remove('active');
    s.style.display = 'none';
  });
  const target = document.getElementById(id);
  target.style.display = 'flex';
  // allow repaint before adding class for animation
  requestAnimationFrame(() => target.classList.add('active'));
}

// ─── START QUIZ ───────────────────────────────────────────────────────────────
function startQuiz() {
  // Reset state
  state = {
    currentIndex:  0,
    answers:       new Array(QUESTIONS.length).fill(null),
    changeCounts:  new Array(QUESTIONS.length).fill(0),
    startTimes:    new Array(QUESTIONS.length).fill(null),
    answerTimes:   new Array(QUESTIONS.length).fill(null),
    hesitations:   new Array(QUESTIONS.length).fill(null),
    firstTouchTime: null,
    questionTimer:  null,
    hesitationTimer: null,
    quizStarted:    true,
  };

  document.getElementById('q-total').textContent = QUESTIONS.length;
  showScreen('screen-quiz');
  renderQuestion(0);
}

// ─── RENDER QUESTION ─────────────────────────────────────────────────────────
function renderQuestion(index) {
  // Clear old timers
  clearInterval(state.questionTimer);
  clearInterval(state.hesitationTimer);
  state.firstTouchTime = null;

  const q = QUESTIONS[index];
  state.startTimes[index] = Date.now();

  // Update HUD
  document.getElementById('q-current').textContent = index + 1;
  const pct = ((index) / QUESTIONS.length) * 100;
  document.getElementById('progress-fill').style.width = pct + '%';

  // Question content
  document.getElementById('q-category').textContent  = q.category;
  document.getElementById('question-text').textContent = q.text;

  // Build options
  const grid = document.getElementById('options-grid');
  grid.innerHTML = '';
  const letters = ['A', 'B', 'C', 'D'];
  q.options.forEach((opt, i) => {
    const btn = document.createElement('button');
    btn.className = 'option-btn' + (state.answers[index] === i ? ' selected' : '');
    btn.id = `opt-${index}-${i}`;
    btn.innerHTML = `<span class="option-letter">${letters[i]}</span><span>${opt}</span>`;
    btn.addEventListener('click', () => selectOption(index, i));
    // Track first hover/touch for hesitation
    btn.addEventListener('mouseenter', () => recordFirstTouch(index), { once: true });
    grid.appendChild(btn);
  });

  // Hesitation bar
  const hbar = document.getElementById('hesitation-bar');
  hbar.classList.remove('visible');
  document.getElementById('hesitation-fill').style.width = '0%';

  // Nav buttons
  document.getElementById('btn-prev').disabled = index === 0;
  document.getElementById('btn-next').disabled = state.answers[index] === null;
  updateChangeDisplay(index);

  // Ticker
  rotateTickerMsg();

  // Start per-question clock display
  startQuestionTimer(index);

  // Start hesitation tracker (show bar after 5s without an answer)
  startHesitationTracker(index);

  // Update orb colour based on suspicion so far
  updateOrb(index);
}

// ─── OPTION SELECT ───────────────────────────────────────────────────────────
function selectOption(qIndex, optIndex) {
  const prev = state.answers[qIndex];

  // Record time if first answer
  if (prev === null) {
    state.answerTimes[qIndex] = Date.now() - state.startTimes[qIndex];
  } else if (prev !== optIndex) {
    // Changing answer
    state.changeCounts[qIndex]++;
  }

  state.answers[qIndex] = optIndex;
  updateChangeDisplay(qIndex);

  // Re-render options (highlight selection)
  document.querySelectorAll('.option-btn').forEach((btn, i) => {
    btn.classList.toggle('selected', i === optIndex);
  });

  // Enable Next
  document.getElementById('btn-next').disabled = false;

  // Card pulse
  const card = document.getElementById('question-card');
  card.classList.add('shake');
  setTimeout(() => card.classList.remove('shake'), 400);
}

// ─── NAV ─────────────────────────────────────────────────────────────────────
function nextQuestion() {
  if (state.answers[state.currentIndex] === null) return;

  if (state.currentIndex < QUESTIONS.length - 1) {
    state.currentIndex++;
    renderQuestion(state.currentIndex);
  } else {
    // Last question — show results
    clearInterval(state.questionTimer);
    clearInterval(state.hesitationTimer);
    computeAndShowResults();
  }
}

function prevQuestion() {
  if (state.currentIndex > 0) {
    state.currentIndex--;
    renderQuestion(state.currentIndex);
  }
}

// ─── TIMER DISPLAY ────────────────────────────────────────────────────────────
function startQuestionTimer(index) {
  const display = document.getElementById('timer-display');
  state.questionTimer = setInterval(() => {
    const elapsed = Math.floor((Date.now() - state.startTimes[index]) / 1000);
    display.textContent = elapsed + 's';
  }, 500);
}

// ─── HESITATION TRACKER ───────────────────────────────────────────────────────
function startHesitationTracker(index) {
  let elapsed = 0;
  const THRESHOLD = 5; // seconds before bar appears
  const MAX_HESITATION = 20; // seconds = 100%

  state.hesitationTimer = setInterval(() => {
    // Only track if no answer yet
    if (state.answers[index] !== null) {
      clearInterval(state.hesitationTimer);
      return;
    }
    elapsed++;
    if (elapsed >= THRESHOLD) {
      const hbar = document.getElementById('hesitation-bar');
      hbar.classList.add('visible');
      const pct = Math.min(((elapsed - THRESHOLD) / (MAX_HESITATION - THRESHOLD)) * 100, 100);
      document.getElementById('hesitation-fill').style.width = pct + '%';

      // Record high hesitation
      if (state.hesitations[index] === null) {
        state.hesitations[index] = elapsed;
      } else {
        state.hesitations[index] = elapsed;
      }
    }
  }, 1000);
}

// ─── FIRST TOUCH ─────────────────────────────────────────────────────────────
function recordFirstTouch(index) {
  if (state.firstTouchTime === null) {
    state.firstTouchTime = Date.now() - state.startTimes[index];
  }
}

// ─── UPDATE HELPERS ───────────────────────────────────────────────────────────
function updateChangeDisplay(index) {
  const total = state.changeCounts.reduce((s, c) => s + c, 0);
  const el = document.getElementById('change-display');
  el.textContent = total === 1 ? '1 change' : `${total} changes`;
}

function rotateTickerMsg() {
  const msg = TICKER_MSGS[Math.floor(Math.random() * TICKER_MSGS.length)];
  document.getElementById('ticker-msg').textContent = msg;
}

function updateOrb(index) {
  const orb = document.getElementById('detector-orb');
  orb.className = 'detector-orb'; // reset
  const totalChanges = state.changeCounts.reduce((s, c) => s + c, 0);
  if (totalChanges >= 4) {
    orb.classList.add('orb-suspicious');
  } else if (totalChanges >= 2) {
    orb.classList.add('orb-warning');
  }
}

// ─── SCORE COMPUTATION ────────────────────────────────────────────────────────
function computeAndShowResults() {
  const n = QUESTIONS.length;

  /* ── 1. Answer-based suspicion score (0–40 pts) ─────────── */
  let suspiciousAnswers = 0;
  state.answers.forEach((ans, i) => {
    if (ans === SUSPICIOUS_OPTION[i]) suspiciousAnswers++;
  });
  const answerSuspicion = (suspiciousAnswers / n) * 40;

  /* ── 2. Speed-based score (0–25 pts) ────────────────────── */
  // Very fast answers (< 3s) = suspicious (reflexive denial)
  // Very slow answers (> 25s) = honest (actually thinking)
  const validTimes = state.answerTimes.filter(t => t !== null);
  const avgTime = validTimes.length
    ? validTimes.reduce((s, t) => s + t, 0) / validTimes.length
    : 5000;
  const avgSecs = avgTime / 1000;
  let speedSuspicion;
  if (avgSecs < 3)       speedSuspicion = 25; // super fast = suspicious
  else if (avgSecs < 6)  speedSuspicion = 15;
  else if (avgSecs < 15) speedSuspicion = 5;
  else                   speedSuspicion = 0;  // slow = thoughtful = honest

  /* ── 3. Answer-change suspicion (0–25 pts) ──────────────── */
  const totalChanges = state.changeCounts.reduce((s, c) => s + c, 0);
  const changeSuspicion = Math.min(totalChanges * 5, 25);

  /* ── 4. Hesitation suspicion (0–10 pts) ─────────────────── */
  const highHesitationCount = state.hesitations.filter(h => h !== null && h > 10).length;
  const hesitationSuspicion = Math.min(highHesitationCount * 5, 10);

  /* ── Final scores ───────────────────────────────────────── */
  const rawSuspicion = answerSuspicion + speedSuspicion + changeSuspicion + hesitationSuspicion;
  const suspicionScore  = Math.min(Math.round(rawSuspicion), 100);
  const honestyScore    = Math.max(100 - suspicionScore, 0);
  const confidenceScore = Math.round(
    100 - (totalChanges * 6) - (highHesitationCount * 5) - Math.max(0, (avgSecs < 3 ? 10 : 0))
  );
  const confidenceClamped = Math.min(Math.max(confidenceScore, 5), 98);

  /* ── Stats ──────────────────────────────────────────────── */
  const fastestTime = validTimes.length ? Math.min(...validTimes) : 0;

  /* ── Verdict ─────────────────────────────────────────────── */
  const verdict = VERDICTS.find(v => honestyScore >= v.minHonesty) || VERDICTS[VERDICTS.length - 1];

  /* ── Quote ───────────────────────────────────────────────── */
  const quote = QUOTES[Math.floor(Math.random() * QUOTES.length)];

  /* ── Notes ───────────────────────────────────────────────── */
  const honestyNote    = honestyScore >= 70 ? 'Looking clean! 👍' : honestyScore >= 40 ? 'Some red flags… 🚩' : 'Significant lies detected! 🚨';
  const suspicionNote  = suspicionScore < 30 ? 'Very low suspicion ✅' : suspicionScore < 60 ? 'Moderate concern 🟡' : 'HIGH ALERT 🔴';
  const confidenceNote = confidenceClamped >= 70 ? 'Very decisive ⚡' : confidenceClamped >= 40 ? 'Some uncertainty 🤔' : 'Very indecisive 😅';

  showResults({
    honestyScore,
    suspicionScore,
    confidenceClamped,
    avgSecs,
    totalChanges,
    highHesitationCount,
    fastestTime,
    verdict,
    quote,
    honestyNote,
    suspicionNote,
    confidenceNote,
  });
}

// ─── SHOW RESULTS ─────────────────────────────────────────────────────────────
function showResults(data) {
  showScreen('screen-results');

  // Header
  document.getElementById('results-title').textContent = 'Analysis Complete';
  document.getElementById('results-subtitle').textContent = 'Here\'s what the machine thinks about you…';
  document.getElementById('verdict-badge').textContent   = data.verdict.emoji;

  // Animate score values after a short delay
  setTimeout(() => {
    animateValue('honesty-value',    0, data.honestyScore,      1200, '%');
    animateValue('suspicion-value',  0, data.suspicionScore,    1200, '%');
    animateValue('confidence-value', 0, data.confidenceClamped, 1200, '%');

    document.getElementById('honesty-bar').style.width    = data.honestyScore + '%';
    document.getElementById('suspicion-bar').style.width  = data.suspicionScore + '%';
    document.getElementById('confidence-bar').style.width = data.confidenceClamped + '%';
  }, 300);

  // Notes
  document.getElementById('honesty-note').textContent    = data.honestyNote;
  document.getElementById('suspicion-note').textContent  = data.suspicionNote;
  document.getElementById('confidence-note').textContent = data.confidenceNote;

  // Breakdown stats
  document.getElementById('stat-avg-time').textContent   = data.avgSecs.toFixed(1) + 's';
  document.getElementById('stat-changes').textContent    = data.totalChanges;
  document.getElementById('stat-hesitation').textContent = data.highHesitationCount;
  document.getElementById('stat-fastest').textContent    = (data.fastestTime / 1000).toFixed(1) + 's';

  // Verdict card
  document.getElementById('verdict-emoji').textContent = data.verdict.emoji;
  document.getElementById('verdict-title').textContent = data.verdict.title;
  document.getElementById('verdict-desc').textContent  = data.verdict.desc;

  // Quote
  document.getElementById('motivational-quote').textContent = data.quote;
}

// ─── ANIMATED COUNTER ─────────────────────────────────────────────────────────
function animateValue(elId, start, end, duration, suffix = '') {
  const el = document.getElementById(elId);
  const startTime = performance.now();
  function step(now) {
    const elapsed = now - startTime;
    const progress = Math.min(elapsed / duration, 1);
    // ease out cubic
    const eased = 1 - Math.pow(1 - progress, 3);
    el.textContent = Math.round(start + (end - start) * eased) + suffix;
    if (progress < 1) requestAnimationFrame(step);
  }
  requestAnimationFrame(step);
}

// ─── RESTART ─────────────────────────────────────────────────────────────────
function restartQuiz() {
  showScreen('screen-intro');
}

// ─── INIT ─────────────────────────────────────────────────────────────────────
// Show intro screen on load
showScreen('screen-intro');
