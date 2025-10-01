(function () {
  const gridEl = document.getElementById('grid');
  const scoreEl = document.getElementById('score');
  const movesEl = document.getElementById('moves');
  const timeEl = document.getElementById('time');
  const resetBtn = document.getElementById('reset-btn');
  const gridSizeSelect = document.getElementById('grid-size');
  const fxCanvas = document.getElementById('fx');

  // Debug: Check if elements are found
  console.log('Grid element:', gridEl);
  console.log('Score element:', scoreEl);
  console.log('Moves element:', movesEl);
  console.log('Time element:', timeEl);
  console.log('Reset button:', resetBtn);
  console.log('Grid size select:', gridSizeSelect);
  console.log('FX canvas:', fxCanvas);

  /** State */
  let symbolsPool = [
    '🐯','🦁','🐘','🦒','🦏','🦛','🦓','🦘','🐒','🦧','🦜','🦚','🐦','🦅','🦉','🦇','🐍','🐢','🦎','🐸','🦋','🐛','🦗','🕷️','🦂','🐊','🦕','🦖','🐅','🐆','🦌','🐗','🐃','🐂','🐄','🐪','🐫','🦙','🦏','🐘'
  ];
  let firstFlippedCard = null;
  let isBoardLocked = false;
  let moves = 0;
  let score = 0;
  let matchedPairs = 0;
  let totalPairs = 0;
  let timerInterval = null;
  let startTime = null;
  let audioCtx = null;

  function formatTime(ms) {
    const totalSec = Math.floor(ms / 1000);
    const m = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const s = String(totalSec % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function startTimer() {
    stopTimer();
    startTime = Date.now();
    timerInterval = setInterval(() => {
      const elapsed = Date.now() - startTime;
      timeEl.textContent = formatTime(elapsed);
    }, 250);
  }

  function stopTimer() {
    if (timerInterval) {
      clearInterval(timerInterval);
      timerInterval = null;
    }
  }

  function shuffle(array) {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
    return array;
  }

  // Simple confetti
  function confettiBurst(x, y, count = 120) {
    if (!fxCanvas) return;
    const ctx = fxCanvas.getContext('2d');
    const dpr = window.devicePixelRatio || 1;
    const { innerWidth: w, innerHeight: h } = window;
    fxCanvas.width = w * dpr; fxCanvas.height = h * dpr;
    fxCanvas.style.width = w + 'px'; fxCanvas.style.height = h + 'px';
    ctx.scale(dpr, dpr);

    const colors = ['#7c5cff', '#25d0f5', '#2bd576', '#ff5c7a', '#ffd166'];
    const particles = Array.from({ length: count }, () => ({
      x, y,
      vx: (Math.random() - 0.5) * 8,
      vy: Math.random() * -6 - 4,
      g: 0.18 + Math.random() * 0.12,
      s: 4 + Math.random() * 3,
      a: 1,
      c: colors[(Math.random() * colors.length) | 0],
      r: Math.random() * Math.PI
    }));

    const start = performance.now();
    function frame(t) {
      const dt = Math.min(16, t - (frame.lt || t));
      frame.lt = t;
      ctx.clearRect(0, 0, w, h);
      particles.forEach(p => {
        p.vy += p.g; p.x += p.vx; p.y += p.vy;
        p.a -= 0.01; p.r += 0.2;
        ctx.globalAlpha = Math.max(0, p.a);
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.r);
        ctx.fillStyle = p.c;
        ctx.fillRect(-p.s/2, -p.s/2, p.s, p.s);
        ctx.restore();
      });
      ctx.globalAlpha = 1;
      if (performance.now() - start < 2000 && particles.some(p => p.a > 0)) requestAnimationFrame(frame);
      else ctx.clearRect(0, 0, w, h);
    }
    requestAnimationFrame(frame);
  }

  // Web Audio feedback
  function ensureAudio() {
    if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }

  function playToneSequence(steps) {
    ensureAudio();
    const now = audioCtx.currentTime;
    steps.forEach(({ freq, dur, type = 'sine', gain = 0.04, t = 0 }) => {
      const osc = audioCtx.createOscillator();
      const g = audioCtx.createGain();
      osc.type = type; osc.frequency.value = freq;
      g.gain.value = gain;
      osc.connect(g).connect(audioCtx.destination);
      const start = now + t;
      const end = start + dur;
      osc.start(start);
      osc.stop(end);
      // Envelope
      g.gain.setValueAtTime(0, start);
      g.gain.linearRampToValueAtTime(gain, start + 0.02);
      g.gain.linearRampToValueAtTime(0.0001, end);
    });
  }

  function playMatchSound() {
    playToneSequence([
      { freq: 660, dur: 0.12, type: 'triangle', gain: 0.06, t: 0 },
      { freq: 880, dur: 0.14, type: 'triangle', gain: 0.06, t: 0.08 },
      { freq: 1046.5, dur: 0.18, type: 'triangle', gain: 0.06, t: 0.18 }
    ]);
  }

  function playMismatchSound() {
    playToneSequence([
      { freq: 220, dur: 0.12, type: 'sawtooth', gain: 0.05, t: 0 },
      { freq: 180, dur: 0.14, type: 'sawtooth', gain: 0.05, t: 0.1 }
    ]);
  }

  function createDeck(size) {
    const cells = size * size;
    totalPairs = cells / 2;
    const symbolsNeeded = totalPairs;
    const pool = [...symbolsPool];
    if (symbolsNeeded > pool.length) {
      // Reuse pool with slight variation if larger grids are added later
      while (pool.length < symbolsNeeded) pool.push(...symbolsPool);
    }
    const chosen = pool.slice(0, symbolsNeeded);
    const deck = shuffle([...chosen, ...chosen]).map((emoji, idx) => ({ id: idx, emoji, matched: false }));
    return deck;
  }

  function renderGrid(size, deck) {
    console.log('renderGrid called with size:', size, 'deck length:', deck.length);
    console.log('Grid element before render:', gridEl);
    gridEl.style.setProperty('--cols', String(size));
    gridEl.innerHTML = '';
    console.log('Grid cleared, creating cards...');
    deck.forEach((card, idx) => {
      const cardEl = document.createElement('button');
      cardEl.className = 'card';
      cardEl.setAttribute('role', 'gridcell');
      cardEl.setAttribute('aria-label', 'Hidden card');
      cardEl.setAttribute('data-idx', String(idx));
      cardEl.innerHTML = `
        <div class="card__inner" tabindex="0">
          <div class="card__face card__face--front"><span class="emoji">${card.emoji}</span></div>
          <div class="card__face card__face--back"><span class="emoji">🌿</span></div>
        </div>
      `;
      gridEl.appendChild(cardEl);
    });
    console.log('Cards created, grid children count:', gridEl.children.length);
    fitGridToViewport(size);
  }

  function fitGridToViewport(size) {
    // Compute card size so that grid fits into viewport height minus header/footer
    const app = document.querySelector('.app');
    const header = document.querySelector('.app__header');
    const hud = document.querySelector('.hud');
    const footer = document.querySelector('.app__footer');
    const vh = window.innerHeight;
    const vw = window.innerWidth;
    const paddingY = parseFloat(getComputedStyle(app).paddingTop || '24') + parseFloat(getComputedStyle(app).paddingBottom || '24');
    const headerH = header ? header.getBoundingClientRect().height : 0;
    const hudH = hud ? hud.getBoundingClientRect().height : 0;
    const footerH = footer ? footer.getBoundingClientRect().height : 0;
    const availableH = Math.max(200, vh - paddingY - headerH - hudH - footerH - 24);
    const gap = 12;

    // aspect ratio 3/4 → height = width * 4/3
    // For size x size grid: totalWidth = size*cardW + (size-1)*gap
    // Fit both width and height
    const maxW = Math.floor((vw - 48 - (size - 1) * gap) / size);
    const maxH = Math.floor(((availableH - (size - 1) * gap) / size) * 3 / 4);
    const cardW = Math.max(56, Math.min(maxW, maxH));
    gridEl.style.setProperty('--card-size', cardW + 'px');
  }

  function updateHUD() {
    scoreEl.textContent = String(score);
    movesEl.textContent = String(moves);
  }

  function handleCardSelect(cardButton) {
    if (!cardButton) return;
    const idx = Number(cardButton.getAttribute('data-idx'));
    const inner = cardButton.querySelector('.card__inner');
    if (!inner) return;

    if (isBoardLocked || cardButton.classList.contains('is-flipped') || cardButton.classList.contains('is-matched')) return;

    // Flip
    cardButton.classList.add('is-flipped');
    cardButton.setAttribute('aria-label', 'Revealed card');

    if (!firstFlippedCard) {
      firstFlippedCard = cardButton;
      if (!timerInterval) startTimer();
      return;
    }

    // Compare
    isBoardLocked = true;
    moves += 1;
    updateHUD();

    const firstIdx = Number(firstFlippedCard.getAttribute('data-idx'));
    const firstEmoji = firstFlippedCard.querySelector('.emoji').textContent;
    const secondEmoji = cardButton.querySelector('.emoji').textContent;

    if (firstEmoji === secondEmoji) {
      // Match
      score += 10; // increase score for each pair
      matchedPairs += 1;
      firstFlippedCard.classList.add('is-matched');
      cardButton.classList.add('is-matched');
      updateHUD();
      playMatchSound();

      // Confetti burst at midpoint between the two cards
      const rect1 = firstFlippedCard.getBoundingClientRect();
      const rect2 = cardButton.getBoundingClientRect();
      const cx = (rect1.left + rect1.right + rect2.left + rect2.right) / 4;
      const cy = (rect1.top + rect1.bottom + rect2.top + rect2.bottom) / 4;
      confettiBurst(cx, cy);

      // Small delay to let animation play
      setTimeout(() => {
        firstFlippedCard = null;
        isBoardLocked = false;
        if (matchedPairs === totalPairs) endGame();
      }, 350);
    } else {
      // Not a match
      score = Math.max(0, score - 1);
      updateHUD();
      playMismatchSound();
      firstFlippedCard.classList.add('is-mismatch');
      cardButton.classList.add('is-mismatch');
      setTimeout(() => {
        firstFlippedCard.classList.remove('is-flipped', 'is-mismatch');
        cardButton.classList.remove('is-flipped', 'is-mismatch');
        firstFlippedCard.setAttribute('aria-label', 'Hidden card');
        cardButton.setAttribute('aria-label', 'Hidden card');
        firstFlippedCard = null;
        isBoardLocked = false;
      }, 850);
    }
  }

  function endGame() {
    stopTimer();
    setTimeout(() => {
      alert(`Great job!\nScore: ${score}\nMoves: ${moves}\nTime: ${timeEl.textContent}`);
    }, 200);
  }

  function bindEvents(size, deck) {
    gridEl.addEventListener('click', (e) => {
      const target = e.target;
      const button = target.closest('.card');
      if (button) handleCardSelect(button);
    });

    // Keyboard support
    gridEl.addEventListener('keydown', (e) => {
      const focused = document.activeElement?.closest('.card');
      if (!focused) return;
      const idx = Number(focused.getAttribute('data-idx'));
      const total = size * size;
      const col = idx % size;
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        handleCardSelect(focused);
        return;
      }
      if (e.key === 'ArrowRight') {
        e.preventDefault();
        const next = (idx + 1) % total;
        gridEl.querySelector(`.card[data-idx="${next}"] .card__inner`).focus();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        const prev = (idx - 1 + total) % total;
        gridEl.querySelector(`.card[data-idx="${prev}"] .card__inner`).focus();
      } else if (e.key === 'ArrowDown') {
        e.preventDefault();
        const next = (idx + size) % total;
        gridEl.querySelector(`.card[data-idx="${next}"] .card__inner`).focus();
      } else if (e.key === 'ArrowUp') {
        e.preventDefault();
        const next = (idx - size + total) % total;
        gridEl.querySelector(`.card[data-idx="${next}"] .card__inner`).focus();
      }
    });
  }

  function init(size) {
    console.log('Initializing game with size:', size);
    // reset state
    firstFlippedCard = null;
    isBoardLocked = false;
    moves = 0;
    score = 0;
    matchedPairs = 0;
    updateHUD();
    timeEl.textContent = '00:00';
    stopTimer();

    const deck = createDeck(size);
    console.log('Created deck:', deck.length, 'cards');
    renderGrid(size, deck);
    console.log('Rendered grid');
    bindEvents(size, deck);
    console.log('Bound events');

    // Focus first card for keyboard users
    setTimeout(() => {
      const first = gridEl.querySelector('.card__inner');
      first && first.focus();
    }, 0);

    // Resize handler
    const onResize = () => fitGridToViewport(size);
    window.removeEventListener('resize', onResize);
    window.addEventListener('resize', onResize);

    // Ambient animals removed
  }

// positionAmbientAnimals removed

  // Controls
  resetBtn.addEventListener('click', () => {
    const size = Number(gridSizeSelect.value);
    init(size);
  });
  gridSizeSelect.addEventListener('change', () => {
    const size = Number(gridSizeSelect.value);
    init(size);
  });

  // Boot
  init(Number(gridSizeSelect.value || 4));
})();


