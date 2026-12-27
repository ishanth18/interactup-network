(() => {
  'use strict';
  const $ = (selector, root = document) => root.querySelector(selector);
  const $$ = (selector, root = document) => Array.from(root.querySelectorAll(selector));

  // Mobile navigation
  const menuToggle = $('#menuToggle');
  const mainNav = $('#mainNav');
  if (menuToggle && mainNav) {
    menuToggle.addEventListener('click', () => {
      const open = mainNav.classList.toggle('is-open');
      menuToggle.setAttribute('aria-expanded', String(open));
      menuToggle.setAttribute('aria-label', open ? 'Close navigation' : 'Open navigation');
    });
    $$('#mainNav a').forEach(link => link.addEventListener('click', () => {
      mainNav.classList.remove('is-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation');
    }));
  }

  // Initiative directory: category filters + live text search
  const filterButtons = $$('.filter-chip');
  const initiativeCards = $$('.initiative-card');
  const searchInput = $('#initiativeSearch');
  const emptyState = $('#emptyState');
  let activeFilter = 'all';
  function filterInitiatives() {
    const query = (searchInput?.value || '').trim().toLowerCase();
    let visible = 0;
    initiativeCards.forEach(card => {
      const categoryMatch = activeFilter === 'all' || card.dataset.category === activeFilter;
      const textMatch = !query || `${card.dataset.name || ''} ${card.textContent}`.toLowerCase().includes(query);
      const show = categoryMatch && textMatch;
      card.hidden = !show;
      if (show) visible += 1;
    });
    if (emptyState) emptyState.hidden = visible !== 0;
  }
  filterButtons.forEach(button => button.addEventListener('click', () => {
    activeFilter = button.dataset.filter || 'all';
    filterButtons.forEach(item => item.classList.toggle('is-active', item === button));
    filterInitiatives();
  }));
  searchInput?.addEventListener('input', filterInitiatives);

  // 30-second speaking sprint. Timer only: no microphone or recording.
  const prompts = [
    'The best lessons rarely come from a classroom.',
    'One small change that could improve student life.',
    'A skill every young professional should practise.',
    'What makes a community worth showing up for?',
    'If you could solve one campus problem, what would it be?',
    'Why should people make time for creative hobbies?',
    'A technology that could make everyday life better.',
    'What does meaningful leadership look like to you?',
    'Describe a project you would love to build with a team.',
    'Is curiosity more useful than having all the answers?'
  ];
  const promptText = $('#promptText');
  const timerValue = $('#timerValue');
  const timerRing = $('#timerRing');
  const speakerStart = $('#speakerStart');
  const speakerNew = $('#speakerNew');
  const speakerResult = $('#speakerResult');
  let seconds = 30;
  let timerId = null;
  let running = false;
  let lastPrompt = -1;
  function setTimer(value) {
    seconds = value;
    if (timerValue) timerValue.textContent = String(value);
    if (timerRing) timerRing.style.background = `conic-gradient(var(--lime) ${((30 - value) / 30) * 360}deg, rgba(201,243,107,.12) 0deg)`;
  }
  function choosePrompt() {
    let index = Math.floor(Math.random() * prompts.length);
    if (prompts.length > 1 && index === lastPrompt) index = (index + 1) % prompts.length;
    lastPrompt = index;
    if (promptText) promptText.textContent = prompts[index];
    setTimer(30);
    if (speakerResult) speakerResult.textContent = 'New prompt ready. Press start when you are ready.';
  }
  function finishTimer() {
    window.clearInterval(timerId);
    timerId = null;
    running = false;
    if (speakerStart) { speakerStart.textContent = 'Start again ↻'; speakerStart.disabled = false; }
    if (speakerResult) speakerResult.textContent = 'Time. Take a breath and reflect: did you make one clear point, give an example and finish with a takeaway?';
  }
  speakerStart?.addEventListener('click', () => {
    if (running) return;
    if (seconds === 0) setTimer(30);
    running = true;
    speakerStart.disabled = true;
    speakerStart.textContent = 'Challenge running…';
    if (speakerResult) speakerResult.textContent = 'Your 30-second round is live. Speak your thoughts aloud—nothing is being recorded.';
    timerId = window.setInterval(() => {
      setTimer(Math.max(0, seconds - 1));
      if (seconds <= 0) finishTimer();
    }, 1000);
  });
  speakerNew?.addEventListener('click', () => {
    if (running) {
      window.clearInterval(timerId);
      timerId = null;
      running = false;
    }
    if (speakerStart) { speakerStart.disabled = false; speakerStart.textContent = 'Start challenge →'; }
    choosePrompt();
  });

  const year = $('#year');
  if (year) year.textContent = String(new Date().getFullYear());
})();
