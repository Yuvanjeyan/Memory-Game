/* main1.js
   Netflix Series Memory Cards - game logic
   - Works with ".series" card wrappers containing .out-img and .in-img inside.
   - Prefer using data-card attribute on .series for clear pairing (e.g. data-card="dark").
     If not present, the script falls back to deriving a key from the front-image src or alt.
   - Author: ChatGPT (clean, commented)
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
    // Priority: dataset.card -> front image filename -> alt text -> index fallback
    function getCardKey(cardEl, fallbackIndex = 0) {
      if (!cardEl) return null;
      if (cardEl.dataset && cardEl.dataset.card) return String(cardEl.dataset.card);
      const frontImg = cardEl.querySelector('.in-img');
      if (frontImg) {
        // try to get filename from src
        try {
          const url = new URL(frontImg.src, window.location.href);
          const parts = url.pathname.split('/');
          const filename = parts[parts.length - 1] || url.pathname;
          if (filename) return filename.toLowerCase();
        } catch (e) {
          // ignore
        }
        if (frontImg.alt && frontImg.alt.trim()) return frontImg.alt.trim().toLowerCase();
      }
      // last fallback: use index-based key
      return `card-${fallbackIndex}`;
    }
  
    // Flip visuals: show front (in-img) and hide back (out-img)
    // We use inline styles so you don't need extra CSS classes for flipping.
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
  
    // Reverse flip visuals (show back, hide front) -- used for non-matches and reset
    function visuallyUnflip(cardEl) {
      const outImg = cardEl.querySelector('.out-img');
      const inImg = cardEl.querySelector('.in-img');
      if (outImg) {
        outImg.style.transform = 'none';
        outImg.style.opacity = '1';
        outImg.style.pointerEvents = 'auto';
      }
      if (inImg) {
        // keep the rotated front like in your styles
        inImg.style.transform = 'rotate(90deg) scale(1.02)';
        inImg.style.opacity = '1'; // we keep it visible but visually underneath the out-img
        inImg.style.pointerEvents = 'none';
      }
      cardEl.classList.remove('is-flipped');
    }
  
    // When a pair is matched: keep them flipped and disable further clicks on them
    function lockMatchedPair(cardEl) {
      cardEl.classList.add('matched');
      // ensure pointer-events off to avoid future clicks
      cardEl.style.pointerEvents = 'none';
    }
  
    // Handler for clicking a card
    function onCardClicked(e) {
      const card = e.currentTarget;
      if (lockBoard) return; // temporarily ignore clicks while checking
      if (card === firstCard) return; // clicking the same card twice does nothing
      if (card.classList.contains('matched')) return; // already matched
  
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
  
          if (matchesFound >= totalPairs) {
            // Win condition
            setTimeout(() => showWin(), WIN_DELAY);
          }
        }, 140); // tiny delay to allow flip animation to settle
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
      // get a static array copy
      const nodes = Array.from(board.querySelectorAll('.series'));
      // Fisher–Yates
      for (let i = nodes.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [nodes[i], nodes[j]] = [nodes[j], nodes[i]];
      }
      // Append in shuffled order
      nodes.forEach(n => board.appendChild(n));
    }
  
    // Reset everything: unflip, re-enable pointer events, shuffle, recompute pairs
    function restartGame() {
      // stop interactions
      lockBoard = true;
  
      // reset visuals & state on each card
      cards.forEach((card, idx) => {
        card.classList.remove('matched', 'is-flipped');
        card.style.pointerEvents = 'auto';
        // reset inline styles for images
        const outImg = card.querySelector('.out-img');
        const inImg = card.querySelector('.in-img');
        if (outImg) {
          outImg.style.transform = 'none';
          outImg.style.opacity = '1';
          outImg.style.pointerEvents = 'auto';
        }
        if (inImg) {
          inImg.style.transform = 'rotate(90deg) scale(1.02)';
          // make sure front sits under the back initially
          inImg.style.opacity = '1';
          inImg.style.pointerEvents = 'none';
        }
      });
  
      // shuffle DOM nodes visually
      shuffleCards();
  
      // recompute card collection & pair counts as ordering changed
      cards = Array.from(board.querySelectorAll('.series'));
      totalPairs = computeTotalPairs(cards);
  
      // clear selection & unlock
      resetFlipSelection();
      matchesFound = 0;
      lockBoard = false;
    }
  
    // compute number of pairs by grouping keys
    function computeTotalPairs(cardEls) {
      const map = new Map();
      cardEls.forEach((card, idx) => {
        const key = getCardKey(card, idx);
        map.set(key, (map.get(key) || 0) + 1);
      });
      // Each pair is two elements with same key. To be robust, count how many pairs total:
      let pairs = 0;
      map.forEach(count => {
        pairs += Math.floor(count / 2);
      });
      return pairs;
    }
  
    // Simple notification for win — you can replace with a prettier UI if you want
    function showWin() {
      // simple and non-blocking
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
      // fade out & remove
      setTimeout(() => {
        msg.style.transition = 'opacity 600ms ease';
        msg.style.opacity = '0';
        setTimeout(() => msg.remove(), 700);
      }, 1400);
    }
  
    // Initialize: set up references, initial shuffle, listeners
    function init() {
      if (!board) {
        console.error('Game board element ".series-container" not found.');
        return;
      }
  
      // collect cards
      cards = Array.from(board.querySelectorAll('.series'));
      if (!cards.length) {
        console.error('No cards found. Add .series elements inside .series-container.');
        return;
      }
  
      // Set initial inline styles to ensure consistent starting visuals
      cards.forEach((card, idx) => {
        // ensure front/back images exist and are in the expected order
        const outImg = card.querySelector('.out-img');
        const inImg = card.querySelector('.in-img');
  
        // If front/back exist, initialize their inline styles so JS can toggle reliably
        if (outImg) {
          outImg.style.transition = 'transform 240ms ease, opacity 240ms ease';
          outImg.style.transform = 'none';
          outImg.style.opacity = '1';
          outImg.style.pointerEvents = 'auto';
        }
        if (inImg) {
          inImg.style.transition = 'transform 240ms ease, opacity 240ms ease';
          // keep the rotated look from your CSS; front should be under the back initially
          inImg.style.transform = 'rotate(90deg) scale(1.02)';
          inImg.style.opacity = '1';
          inImg.style.pointerEvents = 'none';
        }
  
        // Attach click listener
        card.addEventListener('click', onCardClicked);
      });
  
      // compute pairs and shuffle to start
      totalPairs = computeTotalPairs(cards);
      shuffleCards();
  
      // attach restart button (if present)
      if (restartBtn) {
        restartBtn.addEventListener('click', () => {
          restartGame();
        });
      }
  
      // unlock board
      lockBoard = false;
    }
  
    // run initialization on DOMContentLoaded in case script is loaded in head
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', init);
    } else {
      init();
    }
  
  })();
  