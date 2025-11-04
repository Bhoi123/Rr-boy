
// Simple Color Prediction Demo (no server, localStorage-backed)
(() => {
  const balanceEl = document.getElementById('balance');
  const betInput = document.getElementById('bet');
  const placeBetBtn = document.getElementById('placeBet');
  const timerEl = document.getElementById('timer');
  const resultEl = document.getElementById('result');
  const historyList = document.getElementById('historyList');

  const COLORS = ['Red','Green','Violet'];
  const ROUND_TIME = 10; // seconds

  // state stored in localStorage
  function loadState() {
    const raw = localStorage.getItem('cp_state');
    if (!raw) return { balance: 100, history: [] };
    try { return JSON.parse(raw); } catch(e){ return { balance:100, history:[] }; }
  }
  function saveState(s){ localStorage.setItem('cp_state', JSON.stringify(s)); }

  let state = loadState();
  balanceEl.textContent = state.balance;

  function renderHistory(){
    historyList.innerHTML = '';
    state.history.slice().reverse().forEach(h => {
      const li = document.createElement('li');
      li.textContent = `${h.time} — Bet ₹${h.bet} — Pick: ${h.pick} — Result: ${h.result} — Balance: ₹${h.balanceAfter}`;
      historyList.appendChild(li);
    });
  }
  renderHistory();

  function startRound(userPick, betAmount){
    if (betAmount <= 0 || betAmount > state.balance) return alert('Invalid bet amount');
    placeBetBtn.disabled = true;
    betInput.disabled = true;
    let t = ROUND_TIME;
    timerEl.textContent = 'Time left: ' + t + 's';
    resultEl.textContent = 'Result: —';

    const countdown = setInterval(() => {
      t--;
      timerEl.textContent = 'Time left: ' + t + 's';
      if (t <= 0) {
        clearInterval(countdown);
        // Determine random result fairly
        const idx = Math.floor(Math.random() * COLORS.length);
        const color = COLORS[idx];
        const win = (color === userPick);
        if (win) {
          // payout: simple 2x of bet (demo rule)
          const payout = betAmount * 2;
          state.balance += payout;
        } else {
          state.balance -= betAmount;
        }
        const now = new Date();
        const entry = {
          time: now.toLocaleString(),
          bet: betAmount,
          pick: userPick,
          result: color,
          resultWin: win,
          balanceAfter: state.balance,
        };
        state.history.push(entry);
        saveState(state);
        balanceEl.textContent = state.balance;
        resultEl.textContent = 'Result: ' + color + (win ? ' — YOU WIN!' : ' — YOU LOSE');
        renderHistory();
        placeBetBtn.disabled = false;
        betInput.disabled = false;
      }
    }, 1000);
  }

  placeBetBtn.addEventListener('click', () => {
    const betAmount = Math.floor(Number(betInput.value) || 0);
    if (!betAmount || betAmount <= 0) return alert('Enter a valid bet amount');
    if (betAmount > state.balance) return alert('Bet exceeds balance');
    // let user choose color by clicking option - open a simple prompt
    const pick = prompt('Choose color: Red, Green or Violet').trim();
    if (!pick) return alert('No color chosen');
    const normalized = pick.charAt(0).toUpperCase() + pick.slice(1).toLowerCase();
    if (!COLORS.includes(normalized)) return alert('Invalid color chosen');
    startRound(normalized, betAmount);
  });

  // quick pick by tapping color directly
  document.querySelectorAll('.option').forEach(el => {
    el.addEventListener('click', () => {
      const betAmount = Math.floor(Number(betInput.value) || 0);
      if (!betAmount || betAmount <= 0) return alert('Enter a valid bet amount');
      if (betAmount > state.balance) return alert('Bet exceeds balance');
      const pick = el.dataset.color;
      startRound(pick, betAmount);
    });
  });
})();
