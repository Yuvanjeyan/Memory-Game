/* main2.js + Move Counter + Scoring System */

(() => {
  const UNFLIP_DELAY = 900;
  const WIN_DELAY = 300;

  const board = document.querySelector('.series-container');
  const restartBtn = document.getElementById('restartBtn') || document.getElementById('resetBtn');
  const moveLabel = document.getElementById('moveCount');
  const scoreLabel = document.getElementById('scoreCount');

  let cards = [];
  let firstCard = null;
  let secondCard = null;
  let lockBoard = false;
  let matchesFound = 0;
  let totalPairs = 0;

  // NEW: move counter & scoring
  let moveCount = 0;
  let score = 0;

  function updateStats() {
    moveLabel.textContent = ` ${moveCount}`;
    scoreLabel.textContent = ` ${score}`;
  }

  function calculateScore() {
    if (moveCount <= 5) return 10;
    if (moveCount <= 10) return 5;
    return 2;
  }

  function getCardKey(cardEl, fallback = 0) {
    if (cardEl.dataset && cardEl.dataset.card) return cardEl.dataset.card;

    const img = cardEl.querySelector('.in-img');
    if (img) {
      try {
        const url = new URL(img.src, location.href);
        const file = url.pathname.split('/').pop();
        if (file) return file.toLowerCase();
      } catch (err) {}

      if (img.alt) return img.alt.toLowerCase();
    }
    return `card-${fallback}`;
  }

  function flipCard(card) {
    card.classList.add('is-flipped');
  }

  function unflipCard(card) {
    card.classList.remove('is-flipped');
  }

  function lockMatched(card) {
    card.classList.add('matched');
    card.style.pointerEvents = 'none';
  }

  function onCardClick(e) {
    const card = e.currentTarget;
    if (lockBoard) return;
    if (card === firstCard) return;
    if (card.classList.contains('matched')) return;

    flipCard(card);

    if (!firstCard) {
      firstCard = card;
      return;
    }

    secondCard = card;
    lockBoard = true;

    const key1 = getCardKey(firstCard);
    const key2 = getCardKey(secondCard);

    // Count this attempt as one move
    moveCount++;
    updateStats();

    if (key1 === key2) {
      // Match found
      setTimeout(() => {
        lockMatched(firstCard);
        lockMatched(secondCard);

        matchesFound++;
        resetTurn();
        lockBoard = false;

        if (matchesFound >= totalPairs) {
          score = calculateScore();
          updateStats();
          setTimeout(showWin, WIN_DELAY);
        }
      }, 200);
    } else {
      // No match → flip back
      setTimeout(() => {
        unflipCard(firstCard);
        unflipCard(secondCard);
        resetTurn();
        lockBoard = false;
      }, UNFLIP_DELAY);
    }
  }

  function resetTurn() {
    firstCard = null;
    secondCard = null;
  }

  function shuffleCards() {
    const list = Array.from(board.querySelectorAll('.series'));

    for (let i = list.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [list[i], list[j]] = [list[j], list[i]];
    }
    list.forEach(card => board.appendChild(card));
  }

  function restartGame() {
    lockBoard = true;

    cards.forEach(card => {
      card.classList.remove('matched', 'is-flipped');
      card.style.pointerEvents = 'auto';
    });

    shuffleCards();

    cards = Array.from(board.querySelectorAll('.series'));
    totalPairs = Math.floor(cards.length / 2);

    moveCount = 0;
    score = 0;
    updateStats();

    matchesFound = 0;
    resetTurn();
    lockBoard = false;
  }

  function showWin() {
    const msg = document.createElement('div');
    msg.className = 'win-message';
    msg.textContent = `You Won! Moves: ${moveCount} | Points: ${score}`;
    document.body.appendChild(msg);

    setTimeout(() => {
      msg.style.transition = 'opacity 600ms ease';
      msg.style.opacity = '0';
      setTimeout(() => msg.remove(), 700);
    }, 1500);
  }

  function init() {
    if (!board) return;

    cards = Array.from(board.querySelectorAll('.series'));
    totalPairs = Math.floor(cards.length / 2);

    // initial stats
    moveCount = 0;
    score = 0;
    updateStats();

    cards.forEach(card => {
      card.classList.remove('is-flipped', 'matched');
      card.style.pointerEvents = 'auto';
      card.addEventListener('click', onCardClick);
    });

    shuffleCards();

    if (restartBtn) {
      restartBtn.addEventListener('click', restartGame);
    }
  }

  document.readyState === 'loading'
    ? document.addEventListener('DOMContentLoaded', init)
    : init();
})();
