// ============================================================
//  KELAS VI AKAH - Islamic Center Samarinda
//  main.js
// ============================================================

// ===== UNLOCK CONFIG =====
var UNLOCK_MS  = Date.UTC(2026, 4, 24, 16, 0, 0); // 25 Mei 2026 00:00:00 WITA
var START_MS   = Date.UTC(2026, 0, 1, 0, 0, 0);
var _p         = ['hari','wisuda','kita','semua'];
var CORRECT_PW = _p.join('');
var BYPASS_CODE = 'bintang0113';

// ===== DOM REFS =====
var cdScr  = document.getElementById('countdown-screen');
var pgScr  = document.getElementById('passgate');
var splEl  = document.getElementById('splash');
var mainEl = document.getElementById('main');

// ===== UTILS =====
function utcNow()  { return new Date().getTime(); }
function isUnlocked() { return utcNow() >= UNLOCK_MS; }

// ===== DAY / MONTH NAMES =====
var DAY_ID   = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
var MONTH_ID = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
function pad(n) { return String(n).padStart(2,'0'); }

// ===== CLOCK =====
function updateClock() {
  var t = new Date(utcNow() + 8 * 3600000);
  document.getElementById('cdClock').textContent =
    pad(t.getUTCHours()) + ':' + pad(t.getUTCMinutes()) + ':' + pad(t.getUTCSeconds());
  document.getElementById('cdDate').textContent =
    DAY_ID[t.getUTCDay()] + ', ' + t.getUTCDate() + ' ' + MONTH_ID[t.getUTCMonth()] + ' ' + t.getUTCFullYear();
}

// ===== COUNTDOWN =====
function updateCountdown() {
  var now = utcNow(), rem = UNLOCK_MS - now;
  if (rem <= 0) {
    ['cdDays','cdHours','cdMins','cdSecs'].forEach(function(id) {
      document.getElementById(id).textContent = '00';
    });
    document.getElementById('cdFill').style.width = '100%';
    document.getElementById('cdPct').textContent  = '100%';
    return true;
  }
  document.getElementById('cdDays').textContent  = pad(Math.floor(rem / 86400000));
  document.getElementById('cdHours').textContent = pad(Math.floor((rem % 86400000) / 3600000));
  document.getElementById('cdMins').textContent  = pad(Math.floor((rem % 3600000) / 60000));
  document.getElementById('cdSecs').textContent  = pad(Math.floor((rem % 60000) / 1000));
  var total   = UNLOCK_MS - START_MS;
  var elapsed = Math.max(0, now - START_MS);
  var pctRaw  = Math.min(100, elapsed / total * 100);
  document.getElementById('cdFill').style.width  = pctRaw.toFixed(4) + '%';
  document.getElementById('cdPct').textContent   = Math.min(100, pctRaw).toFixed(2) + '%';
  return false;
}

var tickId = null;
function startTick() {
  if (tickId) return;
  updateClock(); updateCountdown();
  tickId = setInterval(function() {
    updateClock();
    var done = updateCountdown();
    if (done) { clearInterval(tickId); tickId = null; setTimeout(goToPassgate, 1500); }
  }, 1000);
}

function goToPassgate() {
  cdScr.style.transition = 'opacity 1.2s ease'; cdScr.style.opacity = '0';
  setTimeout(function() { cdScr.style.display = 'none'; pgScr.style.display = 'flex'; pgScr.style.opacity = '1'; }, 1200);
}

function goToSplash() {
  cdScr.style.transition = 'opacity 1s ease'; cdScr.style.opacity = '0';
  setTimeout(function() { cdScr.style.display = 'none'; splEl.style.display = 'flex'; splEl.style.opacity = '1'; }, 1000);
}

// ===== GUARD =====
function guardGate() {
  if (!isUnlocked()) {
    pgScr.style.display = 'none';
    cdScr.style.display = 'flex'; cdScr.style.opacity = '1';
    cdScr.classList.remove('hide');
    startTick();
  }
}

// ===== INIT: Determine which screen to show =====
document.addEventListener('DOMContentLoaded', function() {
  if (isUnlocked()) { cdScr.style.display = 'none'; pgScr.style.display = 'flex'; }
  else              { pgScr.style.display = 'none'; cdScr.style.display = 'flex'; startTick(); }
});

// ===== BYPASS INPUT (on countdown) =====
var cdBypassInput = document.getElementById('cdBypassInput');
var cdBypassBtn   = document.getElementById('cdBypassBtn');
var cdBypassErr   = document.getElementById('cdBypassErr');

function tryBypass() {
  var val = cdBypassInput.value.trim().toLowerCase().replace(/\s/g,'');
  if (val === BYPASS_CODE) {
    cdBypassErr.classList.remove('show');
    goToSplash();
  } else {
    cdBypassInput.classList.add('error');
    cdBypassErr.classList.add('show');
    cdBypassInput.value = '';
    setTimeout(function() { cdBypassInput.classList.remove('error'); }, 500);
  }
}
cdBypassBtn.addEventListener('click', tryBypass);
cdBypassInput.addEventListener('keydown', function(e) { if (e.key === 'Enter') tryBypass(); });

// ===== PASS GATE =====
var gateInput  = document.getElementById('gateInput');
var gateSubmit = document.getElementById('gateSubmit');
var gateError  = document.getElementById('gateError');
var gatePwTog  = document.getElementById('gatePwToggle');
var gatePwIcon = document.getElementById('gatePwIcon');

function tryGate() {
  guardGate(); if (!isUnlocked()) return;
  var val = gateInput.value.trim().toLowerCase().replace(/\s/g,'');
  if (val === CORRECT_PW) {
    gateInput.classList.remove('error'); gateInput.classList.add('success');
    gateError.classList.remove('show');
    pgScr.style.transition = 'opacity 1s ease'; pgScr.style.opacity = '0';
    setTimeout(function() { pgScr.style.display = 'none'; splEl.style.display = 'flex'; }, 1000);
  } else {
    gateInput.classList.add('error'); gateError.classList.add('show');
    gateInput.value = '';
    setTimeout(function() { gateInput.classList.remove('error'); }, 600);
  }
}
gateSubmit.addEventListener('click', tryGate);
gateInput.addEventListener('keydown', function(e) { if (e.key === 'Enter') tryGate(); });
gatePwTog.addEventListener('click', function() {
  var hidden = gateInput.type === 'password';
  gateInput.type = hidden ? 'text' : 'password';
  gatePwIcon.className = hidden ? 'fas fa-eye-slash' : 'fas fa-eye';
});

// ===== CUSTOM CURSOR =====
var dot  = document.getElementById('curDot');
var ring = document.getElementById('curRing');
var mx = window.innerWidth / 2, my = window.innerHeight / 2, rx = mx, ry = my;

document.addEventListener('mousemove', function(e) {
  mx = e.clientX; my = e.clientY;
  dot.style.left = mx + 'px'; dot.style.top = my + 'px';
});
(function r() {
  rx += (mx - rx) * .1; ry += (my - ry) * .1;
  ring.style.left = rx + 'px'; ring.style.top = ry + 'px';
  requestAnimationFrame(r);
})();
document.querySelectorAll('a,button,.toggle,.skill-pill,.h-tag,.hobby-item').forEach(function(el) {
  el.addEventListener('mouseenter', function() { dot.style.transform = 'translate(-50%,-50%) scale(2.5)'; ring.classList.add('expand'); });
  el.addEventListener('mouseleave', function() { dot.style.transform = 'translate(-50%,-50%) scale(1)';   ring.classList.remove('expand'); });
});

// ===== SPLASH =====
var toggleBtn  = document.getElementById('toggleBtn');
var enterBtn   = document.getElementById('enterBtn');
var musicLabel = document.getElementById('musicLabel');
var audio      = document.getElementById('bgAudio');
var musicOn    = false;

toggleBtn.addEventListener('click', function() {
  musicOn = !musicOn; toggleBtn.classList.toggle('on', musicOn);
  if (musicOn) { audio.play().catch(function(){}); musicLabel.textContent = 'Nyalakan'; enterBtn.classList.add('ready'); }
  else         { audio.pause(); musicLabel.textContent = 'Matikan'; enterBtn.classList.remove('ready'); }
});

enterBtn.addEventListener('click', function() {
  if (!enterBtn.classList.contains('ready')) return;
  splEl.classList.add('hide');
  setTimeout(function() {
    splEl.style.display = 'none';
    mainEl.style.display = 'block';
    document.body.classList.remove('locked');
    document.getElementById('miniGameBtn').style.display = 'flex';
    initMain();
  }, 1000);
});

// ===== MAIN INIT =====
function initMain() {
  var nav  = document.getElementById('nav');
  var prog = document.getElementById('progressLine');

  window.addEventListener('scroll', function() {
    var h = document.documentElement.scrollHeight - window.innerHeight;
    prog.style.width = (window.scrollY / h * 100) + '%';
    nav.classList.toggle('scrolled', window.scrollY > 60);
  });

  document.querySelectorAll('a[href^="#"]').forEach(function(a) {
    a.addEventListener('click', function(e) {
      e.preventDefault();
      var t = document.querySelector(a.getAttribute('href'));
      if (t) t.scrollIntoView({ behavior: 'smooth' });
    });
  });

  var io = new IntersectionObserver(function(entries) {
    entries.forEach(function(entry) {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      entry.target.querySelectorAll('.skill-fill,.stat-fill').forEach(function(bar) {
        var w = bar.getAttribute('data-w');
        if (w) setTimeout(function() { bar.style.width = w + '%'; }, 300);
      });
    });
  }, { threshold: .1 });
  document.querySelectorAll('.fu').forEach(function(el) { io.observe(el); });

  window.addEventListener('scroll', function() {
    var g = document.querySelector('.hero-glow');
    if (g) g.style.transform = 'translateY(' + (window.scrollY * .1) + 'px)';
  });
}

// ============================================================
//  MINI GAMES
// ============================================================
var mgOverlay  = document.getElementById('mgOverlay');
var mgGameArea = document.getElementById('mgGameArea');
var currentGame = null;

document.getElementById('miniGameBtn').addEventListener('click', function() {
  mgOverlay.classList.add('open');
  loadGame('tetris');
  setActiveTab('tetris');
});
document.getElementById('mgClose').addEventListener('click', function() {
  mgOverlay.classList.remove('open');
  stopCurrentGame();
});
document.querySelectorAll('.mg-tab').forEach(function(tab) {
  tab.addEventListener('click', function() {
    var g = tab.getAttribute('data-game');
    loadGame(g); setActiveTab(g);
  });
});

function setActiveTab(g) {
  document.querySelectorAll('.mg-tab').forEach(function(t) {
    t.classList.toggle('active', t.getAttribute('data-game') === g);
  });
}
function stopCurrentGame() {
  if (currentGame && currentGame.stop) currentGame.stop();
  currentGame = null;
}
function loadGame(g) {
  stopCurrentGame(); mgGameArea.innerHTML = '';
  if      (g === 'tetris') currentGame = initTetris();
  else if (g === 'flappy') currentGame = initFlappy();
  else if (g === 'guess')  currentGame = initGuess();
  else if (g === 'quiz')   currentGame = initQuiz();
}

// ============================================================
//  TETRIS
// ============================================================
function initTetris() {
  var COLS = 10, ROWS = 20, SZ = 22;
  mgGameArea.innerHTML =
    '<div id="tetrisWrap">' +
    '<div class="t-score-row">Score: <span id="tScore">0</span>&nbsp;&nbsp;Level: <span id="tLevel">1</span>&nbsp;&nbsp;Lines: <span id="tLines">0</span></div>' +
    '<canvas id="tetrisCanvas" width="' + (COLS * SZ) + '" height="' + (ROWS * SZ) + '"></canvas>' +
    '<div class="t-hint">← → Gerak · ↑ Putar · ↓ Cepat · Space Drop</div>' +
    '<button class="t-btn" id="tStartBtn">▶ MULAI</button>' +
    '</div>';

  var canvas = document.getElementById('tetrisCanvas');
  var ctx    = canvas.getContext('2d');
  var board, score, level, lines, running, piece, gameInterval;

  var SHAPES = [
    [[1,1,1,1]],
    [[1,1],[1,1]],
    [[0,1,0],[1,1,1]],
    [[1,0,0],[1,1,1]],
    [[0,0,1],[1,1,1]],
    [[0,1,1],[1,1,0]],
    [[1,1,0],[0,1,1]]
  ];
  var COLORS = ['#c8a432','#e8c96a','#f5e4a0','#9e7a1a','#d4b54a','#b8943c','#e0c060'];

  function newBoard() {
    board = [];
    for (var r = 0; r < ROWS; r++) { board.push([]); for (var c = 0; c < COLS; c++) board[r].push(0); }
  }
  function newPiece() {
    var si = Math.floor(Math.random() * SHAPES.length);
    var s  = JSON.parse(JSON.stringify(SHAPES[si]));
    return { shape: s, color: COLORS[si], x: Math.floor(COLS / 2) - Math.floor(s[0].length / 2), y: 0 };
  }
  function valid(shape, px, py) {
    for (var r = 0; r < shape.length; r++) for (var c = 0; c < shape[r].length; c++) {
      if (!shape[r][c]) continue;
      var nx = px + c, ny = py + r;
      if (nx < 0 || nx >= COLS || ny >= ROWS) return false;
      if (ny >= 0 && board[ny][nx]) return false;
    }
    return true;
  }
  function place() {
    for (var r = 0; r < piece.shape.length; r++) for (var c = 0; c < piece.shape[r].length; c++) {
      if (!piece.shape[r][c]) continue;
      if (piece.y + r < 0) { gameOver(); return; }
      board[piece.y + r][piece.x + c] = piece.color;
    }
    clearLines(); piece = newPiece();
    if (!valid(piece.shape, piece.x, piece.y)) gameOver();
  }
  function clearLines() {
    var cleared = 0;
    for (var r = ROWS - 1; r >= 0; r--) {
      if (board[r].every(function(c) { return c; })) { board.splice(r, 1); board.unshift(new Array(COLS).fill(0)); cleared++; r++; }
    }
    if (cleared) {
      lines += cleared; score += cleared * 100 * level; level = Math.floor(lines / 10) + 1;
      document.getElementById('tScore').textContent = score;
      document.getElementById('tLines').textContent = lines;
      document.getElementById('tLevel').textContent = level;
      clearInterval(gameInterval); gameInterval = setInterval(tick, Math.max(100, 500 - level * 40));
    }
  }
  function tick() { if (!valid(piece.shape, piece.x, piece.y + 1)) place(); else piece.y++; draw(); }
  function draw() {
    ctx.fillStyle = '#050810'; ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = 'rgba(200,164,50,.05)'; ctx.lineWidth = .5;
    for (var r = 0; r < ROWS; r++) { ctx.beginPath(); ctx.moveTo(0, r*SZ); ctx.lineTo(COLS*SZ, r*SZ); ctx.stroke(); }
    for (var c = 0; c < COLS; c++) { ctx.beginPath(); ctx.moveTo(c*SZ, 0); ctx.lineTo(c*SZ, ROWS*SZ); ctx.stroke(); }
    for (var rr = 0; rr < ROWS; rr++) for (var cc = 0; cc < COLS; cc++) if (board[rr][cc]) {
      ctx.fillStyle = board[rr][cc]; ctx.fillRect(cc*SZ+1, rr*SZ+1, SZ-2, SZ-2);
      ctx.fillStyle = 'rgba(255,255,255,.15)'; ctx.fillRect(cc*SZ+1, rr*SZ+1, SZ-2, 3);
    }
    if (piece) for (var pr = 0; pr < piece.shape.length; pr++) for (var pc = 0; pc < piece.shape[pr].length; pc++) if (piece.shape[pr][pc]) {
      ctx.fillStyle = piece.color; ctx.fillRect((piece.x+pc)*SZ+1, (piece.y+pr)*SZ+1, SZ-2, SZ-2);
      ctx.fillStyle = 'rgba(255,255,255,.2)'; ctx.fillRect((piece.x+pc)*SZ+1, (piece.y+pr)*SZ+1, SZ-2, 3);
    }
  }
  function gameOver() {
    clearInterval(gameInterval); running = false;
    ctx.fillStyle = 'rgba(3,5,10,.85)'; ctx.fillRect(0, canvas.height/2-40, canvas.width, 80);
    ctx.fillStyle = '#c8a432'; ctx.font = 'bold 18px Cinzel,serif'; ctx.textAlign = 'center';
    ctx.fillText('GAME OVER', canvas.width/2, canvas.height/2-5);
    ctx.font = '12px JetBrains Mono,monospace'; ctx.fillStyle = '#9e8c5e';
    ctx.fillText('Score: '+score, canvas.width/2, canvas.height/2+18);
    document.getElementById('tStartBtn').textContent = '▶ MAIN LAGI';
  }
  function startGame() {
    newBoard(); score = 0; level = 1; lines = 0; running = true;
    document.getElementById('tScore').textContent = 0;
    document.getElementById('tLevel').textContent = 1;
    document.getElementById('tLines').textContent = 0;
    piece = newPiece(); clearInterval(gameInterval);
    gameInterval = setInterval(tick, 500); draw();
    document.getElementById('tStartBtn').textContent = '⟳ RESTART';
  }
  document.getElementById('tStartBtn').addEventListener('click', startGame);

  function handleKey(e) {
    if (!running || !piece) return;
    if (e.key === 'ArrowLeft' && valid(piece.shape, piece.x-1, piece.y))  { piece.x--; draw(); e.preventDefault(); }
    else if (e.key === 'ArrowRight' && valid(piece.shape, piece.x+1, piece.y)) { piece.x++; draw(); e.preventDefault(); }
    else if (e.key === 'ArrowDown' && valid(piece.shape, piece.x, piece.y+1))  { piece.y++; draw(); e.preventDefault(); }
    else if (e.key === 'ArrowUp') {
      var s = piece.shape, nr = s.length, nc = s[0].length, n2 = [];
      for (var ci = 0; ci < nc; ci++) { n2[ci] = []; for (var ri = nr-1; ri >= 0; ri--) n2[ci].push(s[ri][ci]); }
      if (valid(n2, piece.x, piece.y)) { piece.shape = n2; draw(); } e.preventDefault();
    }
    else if (e.key === ' ') { while (valid(piece.shape, piece.x, piece.y+1)) piece.y++; place(); draw(); e.preventDefault(); }
  }
  document.addEventListener('keydown', handleKey);
  draw();
  return { stop: function() { clearInterval(gameInterval); document.removeEventListener('keydown', handleKey); } };
}

// ============================================================
//  FLAPPY BIRD
// ============================================================
function initFlappy() {
  var W = 300, H = 380, GAP = 90, SPEED = 2, gravity = 0.45, jump = -7;
  mgGameArea.innerHTML =
    '<div id="flappyWrap">' +
    '<canvas id="flappyCanvas" width="' + W + '" height="' + H + '"></canvas>' +
    '<div class="fl-hint">Klik / Spasi / Tap untuk terbang</div>' +
    '</div>';
  var canvas = document.getElementById('flappyCanvas');
  var ctx    = canvas.getContext('2d');
  var bird   = { x: 60, y: H/2, vy: 0, r: 12 };
  var pipes  = [], score = 0, frame = 0, state = 'idle';

  function newPipe() {
    var gapY = 80 + Math.random() * (H - 160 - GAP);
    pipes.push({ x: W, topH: gapY, botY: gapY + GAP });
  }
  function flap() {
    if (state === 'dead') return;
    if (state === 'idle') state = 'play';
    bird.vy = jump;
  }
  canvas.addEventListener('click', flap);
  function handleFlap(e) { if (e.code === 'Space') { e.preventDefault(); flap(); } }
  document.addEventListener('keydown', handleFlap);

  var raf = null;
  function loop() {
    raf = requestAnimationFrame(loop);
    ctx.fillStyle = '#050810'; ctx.fillRect(0, 0, W, H);
    if (state === 'play') {
      bird.vy += gravity; bird.y += bird.vy; frame++;
      if (frame % 90 === 0) newPipe();
      pipes.forEach(function(p) { p.x -= SPEED; });
      pipes = pipes.filter(function(p) { return p.x > -60; });
      pipes.forEach(function(p) {
        if (!p.passed && p.x + 30 < bird.x) { p.passed = true; score++; }
        if ((bird.x + bird.r > p.x && bird.x - bird.r < p.x + 40) && (bird.y - bird.r < p.topH || bird.y + bird.r > p.botY)) die();
      });
      if (bird.y + bird.r > H || bird.y - bird.r < 0) die();
    }
    ctx.fillStyle = 'rgba(200,164,50,.18)'; ctx.strokeStyle = 'rgba(200,164,50,.4)'; ctx.lineWidth = 1;
    pipes.forEach(function(p) {
      ctx.fillRect(p.x, 0, 40, p.topH); ctx.strokeRect(p.x, 0, 40, p.topH);
      ctx.fillRect(p.x, p.botY, 40, H - p.botY); ctx.strokeRect(p.x, p.botY, 40, H - p.botY);
    });
    ctx.save(); ctx.translate(bird.x, bird.y); ctx.rotate(Math.min(Math.max(bird.vy * .06, -.5), .7));
    ctx.fillStyle = '#c8a432'; ctx.beginPath(); ctx.arc(0, 0, bird.r, 0, Math.PI*2); ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,.3)'; ctx.beginPath(); ctx.arc(-3, -3, 4, 0, Math.PI*2); ctx.fill();
    ctx.restore();
    ctx.fillStyle = 'rgba(200,164,50,.6)'; ctx.font = 'bold 18px JetBrains Mono,monospace'; ctx.textAlign = 'center';
    ctx.fillText(score, W/2, 32);
    if (state === 'idle') {
      ctx.fillStyle = 'rgba(3,5,10,.7)'; ctx.fillRect(0, H/2-30, W, 60);
      ctx.fillStyle = '#c8a432'; ctx.font = '14px Cinzel,serif'; ctx.textAlign = 'center';
      ctx.fillText('Klik untuk mulai!', W/2, H/2+5);
    }
    if (state === 'dead') {
      ctx.fillStyle = 'rgba(3,5,10,.8)'; ctx.fillRect(0, H/2-40, W, 80);
      ctx.fillStyle = '#c8a432'; ctx.font = 'bold 16px Cinzel,serif'; ctx.textAlign = 'center';
      ctx.fillText('GAME OVER · Score: '+score, W/2, H/2-5);
      ctx.font = '11px JetBrains Mono,monospace'; ctx.fillStyle = '#9e8c5e';
      ctx.fillText('Klik untuk main lagi', W/2, H/2+18);
    }
  }
  function die() {
    if (state === 'dead') return; state = 'dead';
    canvas.addEventListener('click', restart);
  }
  function restart() {
    canvas.removeEventListener('click', restart);
    bird = { x: 60, y: H/2, vy: 0, r: 12 }; pipes = []; score = 0; frame = 0; state = 'idle';
    canvas.addEventListener('click', flap);
  }
  loop();
  return { stop: function() { cancelAnimationFrame(raf); document.removeEventListener('keydown', handleFlap); } };
}

// ============================================================
//  GUESS THE WORD
// ============================================================
function initGuess() {
  var words = [
    { word: 'WISUDA',      hint: 'Apa yang ditunggu-tunggu?' },
    { word: 'AKAH',        hint: 'Nama kelas kita' },
    { word: 'KOMPAK',      hint: 'Sifat kelas VI AKAH' },
    { word: 'ISLAMIK',     hint: 'Nilai utama sekolah' },
    { word: 'SAMARINDA',   hint: 'Kota tempat sekolah kita' },
    { word: 'KEBERSAMAAN', hint: 'Yang paling berharga di kelas' },
    { word: 'SEMANGAT',    hint: 'Yang selalu ada saat belajar' },
    { word: 'NAYLA',       hint: 'Ketua kelas yang strict' },
    { word: 'ABRY',        hint: 'Ketua kelas pertama' },
  ];
  var current, guessed, wrong, maxWrong = 6, gameOver;

  function pickWord() { return words[Math.floor(Math.random() * words.length)]; }
  function render() {
    var html = '<div id="guessWrap">';
    html += '<div class="gw-hint-txt">💡 Petunjuk: ' + current.hint + '</div>';
    html += '<div class="gw-word">';
    for (var i = 0; i < current.word.length; i++) {
      var ch = current.word[i];
      if      (ch === ' ')                 html += '<div class="gw-letter space-slot"></div>';
      else if (guessed.indexOf(ch) >= 0)   html += '<div class="gw-letter filled">' + ch + '</div>';
      else                                 html += '<div class="gw-letter">_</div>';
    }
    html += '</div>';
    var hearts = '';
    for (var h = 0; h < maxWrong - wrong; h++) hearts += '❤️';
    for (var h2 = 0; h2 < wrong; h2++) hearts += '🖤';
    html += '<div class="gw-lives">' + hearts + '</div>';
    var win = current.word.split('').every(function(c) { return c === ' ' || guessed.indexOf(c) >= 0; });
    if      (win)          { html += '<div class="gw-msg" style="color:#7fda9a;">🎉 Benar! Kamu hebat!</div>'; gameOver = true; }
    else if (wrong >= maxWrong) { html += '<div class="gw-msg" style="color:#da8080;">😢 Jawabannya: ' + current.word + '</div>'; gameOver = true; }
    else                   html += '<div class="gw-msg"></div>';
    html += '<div class="gw-alphabet">';
    'ABCDEFGHIJKLMNOPQRSTUVWXYZ'.split('').forEach(function(l) {
      var inWord   = current.word.indexOf(l) >= 0;
      var guessedL = guessed.indexOf(l) >= 0;
      var cls = 'gw-key' + (guessedL ? (inWord ? ' correct' : ' wrong') : '');
      html += '<button class="' + cls + '"' + (guessedL || gameOver ? ' disabled' : '') + ' data-l="' + l + '">' + l + '</button>';
    });
    html += '</div>';
    if (gameOver) html += '<button class="gw-new-btn" id="gwNewBtn">▶ Kata Baru</button>';
    html += '</div>';
    mgGameArea.innerHTML = html;
    document.querySelectorAll('.gw-key:not(:disabled)').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var l = btn.getAttribute('data-l');
        if (guessed.indexOf(l) < 0) { guessed.push(l); if (current.word.indexOf(l) < 0) wrong++; render(); }
      });
    });
    var nb = document.getElementById('gwNewBtn');
    if (nb) nb.addEventListener('click', function() { current = pickWord(); guessed = []; wrong = 0; gameOver = false; render(); });
  }
  current = pickWord(); guessed = []; wrong = 0; gameOver = false; render();
  return { stop: function() {} };
}

// ============================================================
//  QUIZ
// ============================================================
function initQuiz() {
  var questions = [
    { q: 'Siapa ketua kelas pertama Kelas 6 AKAH?',         opts: ['Awan','Nayla','Abry','Alfira'],          ans: 2 },
    { q: 'Siapa ketua kelas yang paling ribet dan strict?',  opts: ['Nayla','Alfatih','Alvin','Rania'],        ans: 0 },
    { q: 'Siapa wali kelas 6 AKAH?',                        opts: ['Bu Wanti dan Pak Miftah','Pak Nurhadi dan Bu Layla','Bu Putri dan Pak Rozak','Gak tau'], ans: 0 },
    { q: 'Kapan anak kelas 6 AKAH wisuda?',                  opts: ['3 Maret','25 Mei','12 Desember','25 April'], ans: 1 },
    { q: 'Hari apa yang paling disukai anak 6 AKAH?',        opts: ['Minggu','Senin','Jumat','Sabtu'],          ans: 3 },
  ];
  var qIdx = 0, score = 0, answered = false;
  var labels = ['A','B','C','D'];

  function renderQ() {
    var q   = questions[qIdx];
    var pct = Math.round(qIdx / questions.length * 100);
    var html =
      '<div id="quizWrap">' +
      '<div class="qz-progress-wrap"><div class="qz-prog-labels"><span>Soal ' + (qIdx+1) + ' / ' + questions.length + '</span><span>' + pct + '%</span></div>' +
      '<div class="qz-prog-track"><div class="qz-prog-fill" style="width:' + pct + '%"></div></div></div>' +
      '<div class="qz-q-num">PERTANYAAN ' + (qIdx+1) + '</div>' +
      '<div class="qz-question">' + q.q + '</div>' +
      '<div class="qz-options">';
    q.opts.forEach(function(opt, i) {
      html += '<button class="qz-option" data-i="' + i + '"><span class="qz-opt-label">' + labels[i] + '</span>' + opt + '</button>';
    });
    html += '</div><div class="qz-feedback" id="qzFb"></div></div>';
    mgGameArea.innerHTML = html; answered = false;
    document.querySelectorAll('.qz-option').forEach(function(btn) {
      btn.addEventListener('click', function() {
        if (answered) return; answered = true;
        var chosen = parseInt(btn.getAttribute('data-i'));
        document.querySelectorAll('.qz-option').forEach(function(b) { b.disabled = true; });
        var fb = document.getElementById('qzFb');
        if (chosen === q.ans) { btn.classList.add('correct'); score++; fb.textContent = '✅ Betul!'; fb.className = 'qz-feedback right'; }
        else { btn.classList.add('wrong'); document.querySelectorAll('.qz-option')[q.ans].classList.add('correct'); fb.textContent = '❌ Salah! Jawaban: ' + labels[q.ans]; fb.className = 'qz-feedback wrong-fb'; }
        var nb = document.createElement('button'); nb.className = 'qz-next-btn';
        nb.textContent = qIdx + 1 < questions.length ? 'Lanjut →' : 'Lihat Hasil';
        nb.addEventListener('click', function() { qIdx++; if (qIdx < questions.length) renderQ(); else renderResult(); });
        document.getElementById('quizWrap').appendChild(nb);
      });
    });
  }
  function renderResult() {
    var msgs = ['Wah, masih perlu belajar lagi!','Lumayan, tapi bisa lebih baik!','Bagus! Hampir sempurna!','SEMPURNA! Kamu tahu segalanya tentang kelas ini!'];
    var msgIdx = score <= 1 ? 0 : score <= 3 ? 1 : score <= 4 ? 2 : 3;
    mgGameArea.innerHTML =
      '<div id="quizWrap"><div class="qz-result">' +
      '<div class="qz-result-score">' + score + '/' + questions.length + '</div>' +
      '<div class="qz-result-msg">' + msgs[msgIdx] + '</div>' +
      '<button class="qz-restart" id="qzRestart">▶ Main Lagi</button>' +
      '</div></div>';
    document.getElementById('qzRestart').addEventListener('click', function() { qIdx = 0; score = 0; answered = false; renderQ(); });
  }
  renderQ();
  return { stop: function() {} };
}
