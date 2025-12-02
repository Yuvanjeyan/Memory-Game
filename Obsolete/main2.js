/* main1.js - Updated
   Fix: ensure win is only triggered after all real pairs are matched.
   Strategy: derive totalPairs from board card count (cards.length / 2).
   Author: ChatGPT
*/

(() => {
    // Configuration
    const UNFLIP_DELAY = 900; // ms to wait before flipping back non-matching cards
    const WIN_DELAY = 300;    // ms before showing the win notification
  
    // DOM references
    const board = document.querySelector('.series-container');
    const restartBtn = document.getElementById('restartBtn') || document.getElementById('resetBtn');
    let cards = []; // will hold .series elements
  
    // Game state
    let firstCard = null;
    let secondCard = null;
    let lockBoard = false;
    let matchesFound = 0;
    let totalPairs = 0;
  
    // Utility: derive a matching key for a .series element
    function getCardKey(cardEl, fallbackIndex = 0) {
      if (!cardEl) return null;
      if (cardEl.dataset && cardEl.dataset.card) return String(cardEl.dataset.card);
      const frontImg = cardEl.querySelector('.in-img');
      if (frontImg) {
        try {
          const url = new URL(frontImg.src, window.location.href);
          const parts = url.pathname.split('/');
          const filename = parts[parts.length - 1] || url.pathname;
          if (filename) return filename.toLowerCase();
        } catch (e) {
          // ignore malformed URL
        }
        if (frontImg.alt && frontImg.alt.trim()) return frontImg.alt.trim().toLowerCase();
      }
      return `card-${fallbackIndex}`;
    }
  
    // Flip visuals: show front (in-img) and hide back (out-img)
    function visuallyFlip(cardEl) {
      const outImg = cardEl.querySelector('.out-img');
      const inImg = cardEl.querySelector('.in-img');
      if (outImg) {
        outImg.style.transition = 'transform 240ms ease, opacity 240ms ease';
        outImg.style.transform = 'rotateY(180deg) scale(0.98)';
        outImg.style.opacity = '0';
        outImg.style.pointerEvents = 'none';
      }
      if (inImg) {
        inImg.style.transition = 'transform 240ms ease, opacity 240ms ease';
        inImg.style.transform = 'rotate(0deg) scale(1)';
        inImg.style.opacity = '1';
        inImg.style.pointerEvents = 'auto';
      }
      cardEl.classList.add('is-flipped');
    }
  
    // Reverse flip visuals (show back, hide front)
    function visuallyUnflip(cardEl) {
      const outImg = cardEl.querySelector('.out-img');
      const inImg = cardEl.querySelector('.in-img');
      if (outImg) {
        outImg.style.transform = 'none';
        outImg.style.opacity = '1';
        outImg.style.pointerEvents = 'auto';
      }
      if (inImg) {
        inImg.style.transform = 'rotate(90deg) scale(1.02)';
        inImg.style.opacity = '1';
        inImg.style.pointerEvents = 'none';
      }
      cardEl.classList.remove('is-flipped');
    }
  
    // When a pair is matched: keep them flipped and disable further clicks on them
    function lockMatchedPair(cardEl) {
      cardEl.classList.add('matched');
      cardEl.style.pointerEvents = 'none';
    }
  
    // Handler for clicking a card
    function onCardClicked(e) {
      const card = e.currentTarget;
      if (lockBoard) return;
      if (card === firstCard) return;
      if (card.classList.contains('matched')) return;
  
      visuallyFlip(card);
  
      if (!firstCard) {
        firstCard = card;
        return;
      }
  
      secondCard = card;
      lockBoard = true;
  
      const keyA = getCardKey(firstCard);
      const keyB = getCardKey(secondCard);
  
      if (keyA === keyB) {
        // Match found
        setTimeout(() => {
          lockMatchedPair(firstCard);
          lockMatchedPair(secondCard);
          matchesFound += 1;
          resetFlipSelection();
          lockBoard = false;
  
          // WIN condition: only when matchesFound reaches totalPairs
          if (matchesFound >= totalPairs) {
            setTimeout(() => showWin(), WIN_DELAY);
          }
        }, 140);
      } else {
        // Not a match - flip back after a delay
        setTimeout(() => {
          visuallyUnflip(firstCard);
          visuallyUnflip(secondCard);
          resetFlipSelection();
          lockBoard = false;
        }, UNFLIP_DELAY);
      }
    }
  
    function resetFlipSelection() {
      firstCard = null;
      secondCard = null;
    }
  
    // Shuffle the .series elements inside the board using Fisher-Yates
    function shuffleCards() {
      const nodes = Array.from(board.querySelectorAll('.series'));
      for (let i = nodes.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [nodes[i], nodes[j]] = [nodes[j], nodes[i]];
      }
      nodes.forEach(n => board.appendChild(n));
    }
  
    // Restart the game: reset visuals & state, shuffle, recompute totalPairs
    function restartGame() {
      lockBoard = true;
  
      cards.forEach((card) => {
        card.classList.remove('matched', 'is-flipped');
        card.style.pointerEvents = 'auto';
        const outImg = card.querySelector('.out-img');
        const inImg = card.querySelector('.in-img');
        if (outImg) {
          outImg.style.transform = 'none';
          outImg.style.opacity = '1';
          outImg.style.pointerEvents = 'auto';
        }
        if (inImg) {
          inImg.style.transform = 'rotate(90deg) scale(1.02)';
          inImg.style.opacity = '1';
          inImg.style.pointerEvents = 'none';
        }
      });
  
      shuffleCards();
  
      // recompute card list & total pairs deterministically
      cards = Array.from(board.querySelectorAll('.series'));
      totalPairs = Math.floor(cards.length / 2); // <<-- reliable pair count
  
      resetFlipSelection();
      matchesFound = 0;
      lockBoard = false;
    }
  
    // Simple notification for win
    function showWin() {
      const msg = document.createElement('div');
      msg.className = 'win-message';
      msg.style.position = 'fixed';
      msg.style.left = '50%';
      msg.style.top = '14%';
      msg.style.transform = 'translateX(-50%)';
      msg.style.background = 'rgba(0,0,0,0.85)';
      msg.style.color = '#fff';
      msg.style.padding = '12px 18px';
      msg.style.borderRadius = '8px';
      msg.style.zIndex = 9999;
      msg.textContent = '🎉 You found all pairs — well done!';
      document.body.appendChild(msg);
      setTimeout(() => {
        msg.style.transition = 'opacity 600ms ease';
        msg.style.opacity = '0';
        setTimeout(() => msg.remove(), 700);
      }, 1400);
    }
  
    // Initialize the game
    function init() {
      if (!board) {
        console.error('Game board element ".series-container" not found.');
        return;
      }
  
      cards = Array.from(board.querySelectorAll('.series'));
      if (!cards.length) {
        console.error('No cards found. Add .series elements inside .series-container.');
        return;
      }
  
      // Initialize visuals and listeners
      cards.forEach((card, idx) => {
        const outImg = card.querySelector('.out-img');
        const inImg = card.querySelector('.in-img');
  
        if (outImg) {
          outImg.style.transition = 'transform 240ms ease, opacity 240ms ease';
          outImg.style.transform = 'none';
          outImg.style.opacity = '1';
          outImg.style.pointerEvents = 'auto';
        }
        if (inImg) {
          inImg.style.transition = 'transform 240ms ease, opacity 240ms ease';
          inImg.style.transform = 'rotate(90deg) scale(1.02)';
          inImg.style.opacity = '1';
          inImg.style.pointerEvents = 'none';
        }
  
        // attach handler
        card.addEventListener('click', onCardClicked);
      });
  
      // Deterministic total pairs from number of cards
      totalPairs = Math.floor(cards.length / 2);
  
      // Shuffle and unlock
      shuffleCards();
      lockBoard = false;
  
      // Restart button hookup
      if (restartBtn) {
        restartBtn.addEventListener('click', restartGame);
      }
    }
  
    // Run init
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  })();
  