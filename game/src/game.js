'use strict';
/* Syllable Soup — cook real words out of whole syllable chunks.
   The pot always contains the chunks of several target words plus
   decoys, so a serve is always possible; golden chunks double. */
const WORDS = window.SOUP_WORDS;
const WORD_SET = new Map(WORDS.map(w => [w.join(''), w]));
const $ = id => document.getElementById(id);
let rngState = 20261203;
function rnd() { rngState = (rngState * 1103515245 + 12345) % 2147483648; return rngState / 2147483648; }
function shuffle(a) { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; }

let pot = [], bowl = [], score = 0, served = [], streak = 0, timeLeft = 90, timer = null, over = false;

function refillPot() {
  const targets = shuffle(WORDS.slice()).slice(0, 5);
  const chunks = [];
  for (const w of targets) for (const c of w) chunks.push(c);
  const decoyPool = shuffle(WORDS.slice()).slice(0, 14);
  for (const w of decoyPool) chunks.push(w[Math.floor(rnd() * w.length)]);
  pot = shuffle(chunks.slice(0, 18)).map(text => ({ text, golden: rnd() < 0.14, used: false }));
  renderPot();
}
function renderPot() {
  const el = $('pot'); el.innerHTML = '';
  pot.forEach((c, i) => {
    const b = document.createElement('button');
    b.className = 'chunk' + (c.golden ? ' golden' : '') + (c.used ? ' used' : '');
    b.textContent = c.text;
    b.onclick = () => pick(i);
    el.appendChild(b);
  });
}
function renderBowl() {
  $('bowltext').textContent = bowl.length ? bowl.map(c => c.text).join(' · ') + '  =  ' + bowl.map(c => c.text).join('') : 'your bowl is empty…';
}
function hud() {
  $('time').textContent = Math.max(0, Math.ceil(timeLeft));
  $('score').textContent = score;
  $('words').textContent = served.length;
  $('streak').textContent = streak;
  $('timerfill').style.width = Math.max(0, timeLeft / 90 * 100) + '%';
}
function pick(i) {
  if (over || pot[i].used || bowl.length >= 4) return;
  pot[i].used = true; bowl.push(pot[i]);
  renderPot(); renderBowl();
  $('feedback').textContent = bowl.length < 2 ? 'One more chunk at least — then SERVE!' : 'Looks tasty. SERVE it, or add another chunk.';
}
function serve() {
  if (over || bowl.length < 2) { $('feedback').textContent = 'A word needs at least two chunks in the bowl.'; return; }
  const word = bowl.map(c => c.text).join('');
  if (WORD_SET.has(word) && !served.includes(word)) {
    streak++;
    let pts = word.length * 10 * (bowl.length >= 3 ? 2 : 1);
    if (bowl.some(c => c.golden)) pts *= 2;
    pts += Math.min(streak - 1, 5) * 10;
    score += pts; served.push(word);
    const li = document.createElement('li'); li.textContent = word + ' +' + pts;
    $('servedlist').appendChild(li);
    $('feedback').textContent = '🍽 ' + word.toUpperCase() + ' served! +' + pts + ' points' + (streak > 1 ? ' — streak ×' + streak + '!' : '.');
    $('bowl').classList.remove('pop'); void $('bowl').offsetWidth; $('bowl').classList.add('pop');
    bowl = []; renderBowl();
    if (pot.filter(c => !c.used).length < 7) refillPot(); else renderPot();
  } else {
    streak = 0; timeLeft = Math.max(0, timeLeft - 5);
    $('feedback').textContent = served.includes(word)
      ? 'Already served ' + word + ' — cook something new! (−5s)'
      : '💦 Splash! "' + word + '" is not a word in this kitchen. (−5s)';
    for (const c of bowl) c.used = false;
    bowl = []; renderPot(); renderBowl();
    $('pot').classList.remove('splash'); void $('pot').offsetWidth; $('pot').classList.add('splash');
  }
  hud();
}
function undo() {
  if (over || !bowl.length) return;
  bowl.pop().used = false; renderPot(); renderBowl();
}
function stir() {
  if (over) return;
  for (const c of bowl) c.used = false;
  bowl = []; refillPot(); renderBowl();
  $('feedback').textContent = '🥄 Stirred! Fresh chunks bubbling up.';
}
function endGame() {
  over = true; clearInterval(timer); timeLeft = 0; hud();
  const rank = score >= 900 ? 'Master Chef of Syllables 👑' : score >= 600 ? 'Soup Virtuoso 🍲'
    : score >= 350 ? 'Chunk Wrangler 🥄' : score >= 150 ? 'Apprentice Stirrer' : 'Still learning the recipe';
  $('endtitle').textContent = "Soup's cold! " + rank;
  $('endstats').textContent = 'Final score ' + score + ' · ' + served.length + ' words served: ' + (served.join(', ') || 'none yet');
  $('end').hidden = false;
  $('feedback').textContent = 'Time! Press COOK AGAIN for another pot.';
}
function start() {
  score = 0; served = []; streak = 0; timeLeft = 90; over = false; bowl = [];
  $('servedlist').innerHTML = ''; $('end').hidden = true;
  refillPot(); renderBowl(); hud();
  $('feedback').textContent = 'Pick a chunk to start cooking.';
  clearInterval(timer);
  timer = setInterval(() => { timeLeft -= 0.25; hud(); if (timeLeft <= 0) endGame(); }, 250);
}
$('serve').onclick = serve;
$('undo').onclick = undo;
$('stir').onclick = stir;
$('again').onclick = start;
document.addEventListener('keydown', e => {
  if (e.key === 'Enter') serve();
  if (e.key === 'Backspace') undo();
});
start();
/* Demo state for screenshots: a bowl mid-cook with words already served. */
if (location.hash === '#demo') {
  clearInterval(timer); timeLeft = 63;
  served = ['rainbow', 'cupcake', 'butterfly']; score = 340; streak = 3;
  for (const w of served) { const li = document.createElement('li'); li.textContent = w; $('servedlist').appendChild(li); }
  const demo = ['but', 'ter', 'fly', 'rain', 'bow', 'sun', 'shine', 'cup', 'cake', 'snow', 'man', 'star', 'fish', 'pop', 'corn', 'gold', 'en', 'mel'];
  pot = demo.map((text, i) => ({ text, golden: i === 15, used: i < 2 }));
  bowl = [pot[0], pot[1]];
  renderPot(); renderBowl(); hud();
  $('feedback').textContent = 'but · ter … add "fly" and SERVE a butterfly!';
}
if (location.hash === '#end') {
  served = ['rainbow', 'cupcake', 'butterfly', 'sunshine', 'popcorn', 'starfish', 'snowman', 'golden'];
  score = 720; streak = 4;
  for (const w of served) { const li = document.createElement('li'); li.textContent = w; $('servedlist').appendChild(li); }
  endGame();
}
