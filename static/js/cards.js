// Flashcards page: spaced-repetition review, browsing/editing/generating cards, Anki export.
import {
  $, $$, S, api, esc, icon, busy, toast, emptyState, loadBooks, chapterOptions, scopeParams, queryString,
  registerView, cardEditor, setBadge, confirmDialog, hearButton, refreshNav, loading, fillIcons, download, modKey, modLabel,
  altCombo,
} from './core.js';
import { aiTag, isAiCard } from './aitag.js';

const GRADES = [['Again', 1], ['Hard', 2], ['Good', 3], ['Easy', 4]];

registerView('cards', loadCards);

async function loadCards() {
  await loadBooks();
  cardTab(S.cardTab || 'review');
}

function cardTab(tab) {
  S.cardTab = tab;
  $$('[data-tab]').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  $$('#view-cards .tab').forEach(t => t.classList.toggle('hidden', t.id !== 'tab-' + tab));
  if (tab === 'review') loadReview();
  if (tab === 'browse') loadBrowse();
  if (tab === 'library') loadLibrary();
  if (tab === 'sort') loadSort();
  if (tab === 'anki') $('#anki-scope').innerHTML = chapterOptions(S.cardScope || '', { all: true });
}
$$('[data-tab]').forEach(b => b.addEventListener('click', () => cardTab(b.dataset.tab)));

// ---------- review ----------
// Normal mode follows the spaced-repetition schedule. "Practice" mode shows any cards now and
// doesn't change when they come back.
const R = { queue: [], counts: null, scope: null, ahead: false, extraNew: 0, revealed: false, typed: '', shownAt: 0, done: 0, undo: null, editing: false };
const TRICKY = 4; // missed this many times: the card probably needs rewording

// "in 25 min", "in 13 h", "tomorrow 9:58 PM", "in 3 days"
export function whenText(iso) {
  const d = new Date(iso), mins = (d - Date.now()) / 60000;
  if (mins <= 0) return 'now';
  if (mins < 60) return `in ${Math.round(mins)} min`;
  if (mins < 18 * 60) return `in ${Math.round(mins / 60)} h`;
  const days = Math.round((new Date(d).setHours(0, 0, 0, 0) - new Date().setHours(0, 0, 0, 0)) / 864e5);
  const time = d.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  return days <= 1 ? `tomorrow ${time}` : `in ${days} days`;
}

export function startReview(scope = '', { ahead = false } = {}) {
  Object.assign(S, { reviewScope: scope, cardTab: 'review' });
  R.ahead = ahead;
  R.extraNew = 0;
  cardTab('review');
}

async function loadReview() {
  $('#rv-scope').innerHTML = chapterOptions(S.reviewScope || '', { all: true });
  const params = { ...scopeParams(S.reviewScope || ''), extra_new: R.extraNew || '', ahead: R.ahead || '' };
  const r = await api('/review/queue?' + queryString(params));
  Object.assign(R, { queue: r.cards, counts: r.counts, scope: r.scope, revealed: false, typed: '', done: 0, undo: null, editing: false });
  loadStats();
  if (R.ahead) R.queue.sort(() => Math.random() - 0.5);
  renderReview();
}

$('#rv-scope').addEventListener('change', e => { S.reviewScope = e.target.value; R.extraNew = 0; loadReview(); });

function renderMode() {
  const manyNew = !R.ahead && R.scope?.new >= SORT_OFFER;
  $('#rv-mode').innerHTML = R.ahead
    ? `<span class="pill-note">${icon('sparkles')}Practice mode: your answers here don't change when cards come back</span><button class="link-btn" id="rv-exit">Back to scheduled review</button>`
    : manyNew ? `<span class="pill-note">${icon('cards')}${R.scope.new} new cards are waiting. Already know many of them?</span><button class="link-btn" id="rv-sort">Sort new cards</button>` : '';
  $('#rv-exit')?.addEventListener('click', () => { R.ahead = false; loadReview(); });
  $('#rv-sort')?.addEventListener('click', () => startSort(S.reviewScope || ''));
  $('#rv-keys').innerHTML = '<kbd>Enter</kbd> show answer &nbsp; <kbd>Alt</kbd>+<kbd>H</kbd> hint &nbsp; ' + (R.ahead
    ? '<kbd>1</kbd> Again &nbsp; <kbd>2</kbd> Got it'
    : '<kbd>1</kbd> Again &nbsp; <kbd>2</kbd> Hard &nbsp; <kbd>3</kbd> Good &nbsp; <kbd>4</kbd> Easy');
  $('#rv-keys').classList.toggle('hidden', !R.queue.length);
}

function emptyReview() {
  const s = R.scope, k = R.counts;
  const waitingNew = R.ahead ? 0 : s.new;
  let title, text = '', buttons = '';
  if (!s.total) {
    title = 'No cards here yet';
    text = '<p>Add a ready-made deck (no book or AI needed), make cards from a chapter under Browse &amp; create, or turn words into cards in the Reader.</p>';
    buttons = '<button data-goto="library">Ready-made decks</button><button class="ghost" data-goto="browse">Make cards</button>';
  } else {
    title = R.done ? `Session complete: ${R.done} card${R.done === 1 ? '' : 's'} reviewed` : 'All caught up for now';
    const parts = [];
    if (waitingNew) {
      parts.push(`You've reached today's limit of ${S.settings.new_cards_per_day} new cards. <b>${waitingNew}</b> more new card${waitingNew === 1 ? ' is' : 's are'} waiting. (You can change the limit in Settings.)`);
      buttons += `<button data-more>${icon('plus')}Learn 10 more new cards now</button>`;
    }
    if (s.later) {
      parts.push(`<b>${s.later}</b> card${s.later === 1 ? '' : 's'} will come back for review. The next one is due <b>${whenText(s.next_due)}</b>.`);
    }
    parts.push('<span class="muted">Cards disappear after you grade them and return just before you\'d forget them. That\'s how spaced repetition works.</span>');
    text = parts.map(p => `<p>${p}</p>`).join('');
    buttons += `<button class="${waitingNew ? 'ghost' : ''}" data-ahead>${icon('cards')}Practice all ${s.total} cards now</button>`;
  }
  return `<div class="flash done-card">${icon(s.total ? 'check' : 'cards')}<div class="flash-front">${title}</div>${text}
    <div class="row wrap center-row">${buttons}</div></div>`;
}

function renderReview() {
  const c = R.queue[0], k = R.counts;
  setBadge('cards', k.due + k.new_available);
  renderMode();
  const box = $('#review-box');
  if (!c) {
    box.innerHTML = emptyReview();
    $('[data-more]', box)?.addEventListener('click', () => { R.extraNew += 10; loadReview(); });
    $('[data-ahead]', box)?.addEventListener('click', () => { R.ahead = true; loadReview(); });
    $$('[data-goto]', box).forEach(b => b.addEventListener('click', () => cardTab(b.dataset.goto)));
    if (R.undo) box.insertAdjacentHTML('beforeend', undoHtml());
    $('#rv-undo')?.addEventListener('click', undoGrade);
    if (R.done) loadStats();
    return;
  }
  if (!R.revealed) R.shownAt = Date.now();
  if (R.editing) return renderEditCard(c, box);
  const left = R.queue.length;
  // Typed answers may use ae, oe, ue and ss for ä, ö, ü and ß.
  const norm = s => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').replace(/[^\p{L}\p{N} ]/gu, '').replace(/\s+/g, ' ').trim();
  const typedOk = R.typed && norm(c.back).includes(norm(R.typed));
  const grades = R.ahead
    ? [['Again', 1, 'see it again'], ['Got it', 3, 'next card']]
    : GRADES.map(([l, g]) => [l, g, c.previews?.[g] || '']);
  box.innerHTML = `
    <div class="review-top"><span>${left} left in this session</span><span class="muted">${R.ahead ? 'practice' : `${k.due} due · ${k.new_available} new today`}</span></div>
    <div class="session-bar"><span style="width:${(100 * R.done) / (R.done + left)}%"></span></div>
    <div class="flash ${R.revealed ? 'revealed' : ''}">
      <div class="flash-type">${esc(c.type)}${c.due ? '' : ' · new'}${isAiCard(c) ? ' ' + aiTag() : ''}${c.lapses >= TRICKY ? ` · <span class="tricky" title="Consider rewording it or adding a hint (Browse & create → edit)">tricky: missed ${c.lapses} times</span>` : ''}</div>
      ${frontHtml(c)}
      ${!R.revealed && hintTopics(c).length ? `<button class="flash-hint" id="rv-hint" title="Show which grammar point this card is about (${altCombo('H')})">${icon('sparkles')}<span class="q">Hint</span><span class="a">${hintTopics(c).map(esc).join(' · ')}</span></button>` : ''}
      ${R.revealed ? `<div class="flash-answer"><div class="flash-back">${esc(c.back)}</div>
        ${c.extra ? `<div class="flash-extra">${esc(c.extra)}</div>` : ''}
        ${R.typed ? `<div class="typed ${typedOk ? 'ok' : 'bad'}">${icon(typedOk ? 'check' : 'x')}You typed: ${esc(R.typed)}</div>` : ''}</div>`
      : `<input id="typed" placeholder="Type your answer (optional), then Enter" autocomplete="off" spellcheck="false" value="${esc(R.typed)}">`}
    </div>
    <div class="flash-actions ${R.ahead ? 'two' : ''}">${R.revealed
      ? grades.map(([l, g, sub]) => `<button class="grade grade-${g}" data-grade="${g}"><b>${l}</b><small>${sub}</small></button>`).join('')
      : `<button id="reveal" class="reveal">Show answer</button>`}</div>
    <p class="center rv-undo rv-tools">${R.undo ? `<button class="link-btn" id="rv-undo">${icon('undo')}Undo last grade <kbd>Ctrl</kbd>+<kbd>Z</kbd></button>` : ''}
      <button class="link-btn" id="rv-edit" title="Fix a typo, reword it or add a hint, without leaving the review">${icon('edit')}Edit this card ${R.revealed ? '<kbd>E</kbd>' : '<kbd>Alt</kbd>+<kbd>E</kbd>'}</button></p>`;
  $('#rv-undo')?.addEventListener('click', undoGrade);
  $('#rv-edit')?.addEventListener('click', editCard);
  $('#reveal')?.addEventListener('click', reveal);
  $('#rv-hint')?.addEventListener('pointerdown', e => e.preventDefault()); // keep the cursor in the answer box
  $('#rv-hint')?.addEventListener('click', toggleHint);
  const typed = $('#typed');
  typed?.addEventListener('keydown', e => { if (e.key === 'Enter') { e.preventDefault(); R.typed = typed.value.trim(); reveal(); } });
  // Ready to type the next answer straight away, so a whole session works without the mouse.
  if (typed && S.view === 'cards') typed.focus();
  $$('[data-grade]', box).forEach(b => b.addEventListener('click', () => grade(+b.dataset.grade)));
}

// Mistake cards hold "instruction\n\nsentence": show the instruction small and the sentence as the card.
function frontHtml(c) {
  const split = c.type === 'fix' ? c.front.indexOf('\n\n') : -1;
  if (split > 0) {
    return `<div class="flash-task">${esc(c.front.slice(0, split))}</div><div class="flash-front fix">${esc(c.front.slice(split + 2))}</div>`;
  }
  return `<div class="flash-front">${esc(c.front)}${!['cloze', 'fix'].includes(c.type) ? hearButton(c.front.split(',')[0]) : ''}</div>`;
}

function reveal() { R.revealed = true; renderReview(); }

// Edit the card being reviewed right where it is (E). Saving keeps your place: the same card, still to be graded.
function editCard() {
  if (!R.queue.length || R.editing) return;
  R.typed = R.typed || $('#typed')?.value.trim() || '';
  R.editing = true;
  renderReview();
}

function renderEditCard(c, box) {
  box.innerHTML = `<div class="flash rv-editing"><div class="flash-type">Edit card</div>
      <label class="small muted">Front<textarea rows="2" class="e-front" lang="de">${esc(c.front)}</textarea></label>
      <label class="small muted">Back<textarea rows="2" class="e-back">${esc(c.back)}</textarea></label>
      <label class="small muted">Extra (example, note or hint)<textarea rows="2" class="e-extra">${esc(c.extra || '')}</textarea></label>
      <div class="row rv-edit-row"><span class="grow muted small"><kbd>Ctrl</kbd>+<kbd>Enter</kbd> saves · <kbd>Esc</kbd> cancels</span>
        <button class="ghost" data-ecancel>Cancel</button><button data-esave>${icon('check')}Save</button></div></div>`;
  const front = $('.e-front', box);
  front.focus();
  front.setSelectionRange(front.value.length, front.value.length);
  const done = () => { R.editing = false; renderReview(); };
  const save = async () => {
    const body = { front: $('.e-front', box).value.trim(), back: $('.e-back', box).value.trim(), extra: $('.e-extra', box).value.trim(), type: c.type };
    if (!body.front || !body.back) return toast('Fill in the front and back first', 'error');
    try {
      await api(`/cards/${c.id}`, { method: 'PUT', body });
      Object.assign(c, { front: body.front, back: body.back, extra: body.extra });
      toast('Card saved');
      done();
      if (!R.revealed) $('#typed')?.focus();
    } catch (err) { toast(err.message, 'error'); }
  };
  $('[data-esave]', box).addEventListener('click', save);
  $('[data-ecancel]', box).addEventListener('click', done);
  $('.rv-editing', box).addEventListener('keydown', e => {
    if (e.key === 'Escape') { e.preventDefault(); e.stopPropagation(); done(); }
    else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); save(); }
  });
}

// The grammar point a card practices, from its tags (e.g. "Possessives in the dative"), hidden until asked for.
const NOT_HINTS = new Set(['ai', 'mistake-book', 'grammar', 'declension', 'verbs', 'vocab', 'vocabulary']);
function hintTopics(c) {
  if (!['fix', 'cloze', 'rule'].includes(c.type)) return [];
  let tags = [];
  try { tags = JSON.parse(c.tags || '[]'); } catch { /* old cards without tags */ }
  return tags.filter(t => t && !NOT_HINTS.has(t.toLowerCase()) && !t.startsWith('decl:'));
}
function toggleHint() { $('#rv-hint')?.classList.toggle('shown'); }

async function grade(g) {
  const c = R.queue.shift();
  if (!c) return;
  const seconds = Math.round((Date.now() - R.shownAt) / 1000);
  R.revealed = false;
  R.typed = '';
  if (R.ahead) { // practice: no scheduling, but the time still counts toward today's study minutes
    if (g === 1) R.queue.push(c); else R.done++;
    R.undo = { card: c, again: g === 1 };
    api('/activity', { method: 'POST', body: { kind: 'flashcards', seconds: Math.min(seconds, 90) } }).catch(() => {});
    return renderReview();
  }
  try {
    const r = await api(`/review/${c.id}`, { method: 'POST', body: { grade: g, seconds } });
    R.counts = r.counts;
    if (g === 1) R.queue.push(r.card); // see it again this session
    else R.done++;
    R.undo = { card: c, again: g === 1, server: r.undo };
  } catch (err) { toast(err.message, 'error'); R.queue.unshift(c); }
  renderReview();
}

const undoHtml = () => '<p class="center rv-undo"><button class="link-btn" id="rv-undo">' + icon('undo') + `Undo last grade <kbd>${modLabel}</kbd>+<kbd>Z</kbd></button></p>`;

// Take back the last grade: the card returns to the front with its old schedule.
async function undoGrade() {
  const u = R.undo;
  if (!u) return;
  R.undo = null;
  try {
    let card = u.card;
    if (u.server) {
      const r = await api('/review-undo', { method: 'POST', body: u.server });
      card = r.card;
      R.counts = r.counts;
    }
    if (u.again) {
      const i = R.queue.map(x => x.id).lastIndexOf(card.id);
      if (i >= 0) R.queue.splice(i, 1);
    } else R.done = Math.max(0, R.done - 1);
    R.queue.unshift(card);
    Object.assign(R, { revealed: false, typed: '' });
    toast('Grade undone');
  } catch (err) { toast(err.message, 'error'); }
  renderReview();
}

async function loadStats() {
  let st;
  try { st = await api('/review/stats'); } catch { return; }
  const max = Math.max(1, ...st.forecast.map(f => f.due));
  const d = st.deck;
  if (!d.total) { $('#rv-stats').innerHTML = ''; return; }
  $('#rv-stats').innerHTML = `<div class="panel rv-stats">
    <div class="rv-forecast"><h2>Coming up</h2><p class="muted small">Reviews due over the next two weeks</p>
      <div class="bars mini">${st.forecast.map((f, i) => {
        const day = new Date(f.date + 'T12:00');
        return `<div class="bar ${i === 0 ? 'today' : ''}" title="${f.due} due ${i === 0 ? 'today' : 'on ' + day.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short' })}">
          <em>${f.due || ''}</em><div class="bar-track"><span style="height:${f.due ? Math.max(6, (100 * f.due) / max) : 0}%"></span></div><small>${i === 0 ? 'now' : day.toLocaleDateString(undefined, { weekday: 'narrow' })}</small></div>`;
      }).join('')}</div></div>
    <div class="rv-facts">
      <div><b>${st.retention == null ? '–' : st.retention + '%'}</b><span>remembered</span><small>${st.retention == null ? 'needs a few more reviews' : 'reviews in the last 30 days'}</small></div>
      <div><b>${d.total}</b><span>cards</span><small>${d.learning} learning · ${d.mature} well known · ${d.new} new</small></div>
      ${d.tricky ? `<button class="rv-tricky" id="rv-tricky"><b>${d.tricky}</b><span>tricky card${d.tricky === 1 ? '' : 's'}</span><small>missed ${st.tricky_lapses}+ times · take a look</small></button>` : ''}
    </div></div>`;
  $('#rv-tricky')?.addEventListener('click', () => { S.cardFilter = 'tricky'; S.cardScope = ''; cardTab('browse'); });
}

document.addEventListener('keydown', e => {
  if (S.view !== 'cards' || S.cardTab !== 'review' || R.editing) return;
  if (modKey(e) && !e.shiftKey && e.key.toLowerCase() === 'z' && R.undo && !(e.target.closest('input, textarea') && e.target.value)) {
    e.preventDefault();
    return undoGrade();
  }
  if (e.altKey && e.code === 'KeyH' && !R.revealed) { e.preventDefault(); return toggleHint(); }
  if (e.altKey && e.code === 'KeyE' && R.queue.length) { e.preventDefault(); return editCard(); }
  if (e.target.closest('input, textarea, select')) return;
  if (e.key.toLowerCase() === 'e' && !e.ctrlKey && !e.metaKey && !e.altKey && R.queue.length) { e.preventDefault(); return editCard(); }
  if (e.key === ' ') {
    e.preventDefault(); // stop Space from also pressing a focused button
    if (!R.revealed && R.queue.length) reveal();
  } else if (R.revealed && R.ahead && ['1', '2'].includes(e.key)) grade(e.key === '1' ? 1 : 3);
  else if (R.revealed && !R.ahead && ['1', '2', '3', '4'].includes(e.key)) grade(+e.key);
});

// ---------- sorting new cards ----------
// A big imported deck is full of words the learner already knows. Front only, one key per card: 1 Know it (retired
// as known, comes back once in a month or two), 2 Learn it (stays new, moves to the front), 3 Skip (suspended).
const SORT_OFFER = 200;   // the Review tab suggests sorting from this many new cards
const SPOT_EVERY = 20;    // every 20th "Know it" asks for the meaning first
const T = { queue: [], after: 0, left: 0, end: false, tally: { known: 0, learn: 0, skip: 0 }, undo: [], spot: null, presses: 0, chain: Promise.resolve() };

export function startSort(scope = '') {
  S.sortScope = scope;
  cardTab('sort');
}

async function loadSort() {
  $('#ts-scope').innerHTML = chapterOptions(S.sortScope || '', { all: true });
  $('#ts-source').value = S.sortSource ?? '';
  Object.assign(T, { queue: [], after: 0, left: 0, end: false, tally: { known: 0, learn: 0, skip: 0 }, undo: [], spot: null, presses: 0 });
  $('#ts-box').innerHTML = loading('Finding new cards...', 'cards');
  try { await fetchSort(); } catch (err) { toast(err.message, 'error'); }
  renderSort();
}

async function fetchSort() {
  if (T.end) return;
  const params = { ...scopeParams(S.sortScope || ''), source: S.sortSource ?? '', after: T.after };
  const r = await api('/cards/triage?' + queryString(params));
  const have = new Set(T.queue.map(c => c.id));
  T.queue.push(...r.cards.filter(c => !have.has(c.id)));
  if (r.cards.length) T.after = r.cards[r.cards.length - 1].id;
  else T.end = true;
  T.left = r.left;
}

$('#ts-scope').addEventListener('change', e => { S.sortScope = e.target.value; loadSort(); });
$('#ts-source').addEventListener('change', e => { S.sortSource = e.target.value; loadSort(); });
$('#ts-done').addEventListener('click', () => { refreshNav(); startReview(S.sortScope || ''); });

function tallyText() {
  const t = T.tally;
  return `${t.known} known · ${t.learn} to learn · ${t.skip} skipped`;
}

function renderSort() {
  const box = $('#ts-box'), c = T.queue[0];
  const sorted = T.tally.known + T.tally.learn + T.tally.skip;
  if (!c) {
    box.innerHTML = `<div class="flash done-card">${icon('check')}<div class="flash-front">${sorted ? 'All sorted' : 'No new cards to sort here'}</div>
      ${sorted ? `<p>${tallyText()}</p>` : ''}<div class="row wrap center-row"><button data-ts-review>${icon('play')}Start reviewing</button></div></div>${T.undo.length ? sortUndoHtml() : ''}`;
    $('[data-ts-review]', box).addEventListener('click', () => { refreshNav(); startReview(S.sortScope || ''); });
    $('#ts-undo')?.addEventListener('click', undoSort);
    return;
  }
  const spot = T.spot === c.id;
  box.innerHTML = `
    <div class="review-top"><span>${T.left} new card${T.left === 1 ? '' : 's'} left to sort</span><span class="muted">${tallyText()}</span></div>
    <div class="flash ts-card"><div class="ts-front">${esc(c.front)}</div>
      ${spot ? `<div class="ts-spot"><p class="muted small">Quick check: what does it mean?</p>
        <input id="ts-meaning" placeholder="Type the meaning, then Enter" autocomplete="off" spellcheck="false"></div>` : ''}</div>
    ${spot ? '<p class="muted small center">Enter checks it · Esc goes back</p>' : `<div class="flash-actions ts-actions">
      <button class="grade grade-3" data-ts="known"><b>Know it</b><small>1</small></button>
      <button class="grade grade-4" data-ts="learn"><b>Learn it</b><small>2</small></button>
      <button class="grade ts-skip" data-ts="skip"><b>Skip</b><small>3</small></button></div>`}${T.undo.length ? sortUndoHtml() : ''}`;
  $$('[data-ts]', box).forEach(b => b.addEventListener('click', () => sortCard(b.dataset.ts)));
  $('#ts-undo')?.addEventListener('click', undoSort);
  const input = $('#ts-meaning');
  if (input) {
    input.focus();
    input.addEventListener('keydown', e => {
      if (e.key === 'Enter') { e.preventDefault(); spotCheck(input.value); }
      if (e.key === 'Escape') { e.preventDefault(); T.spot = null; renderSort(); }
    });
  }
}

const sortUndoHtml = () => '<p class="center rv-undo"><button class="link-btn" id="ts-undo">' + icon('undo') + 'Undo <kbd>Z</kbd></button></p>';

// Loose: "to go" matches "gehen · to go, walk"; any real word of the answer found in the back is enough.
const looseNorm = s => s.toLowerCase().replace(/\([^)]*\)/g, ' ').replace(/[^\p{L}\p{N} ]/gu, ' ').replace(/\s+/g, ' ').trim();
const FILLER = new Set(['to', 'the', 'a', 'an', 'be', 'of', 'sth', 'sb']);
function meaningOk(typed, back) {
  const t = looseNorm(typed), b = looseNorm(back);
  if (!t) return false;
  if (b.includes(t)) return true;
  const words = new Set(b.split(' '));
  return t.split(' ').some(w => w.length >= 3 && !FILLER.has(w) && words.has(w));
}

function spotCheck(typed) {
  const c = T.queue[0];
  T.spot = null;
  if (meaningOk(typed, c.back || '')) return sortCard('known', true);
  toast(`Not quite: ${c.back}. It stays with your new cards.`, 'error');
  sortCard('learn', true);
}

function sortCard(action, checked = false) {
  const c = T.queue[0];
  if (!c) return;
  if (action === 'known' && !checked && ++T.presses % SPOT_EVERY === 0) { T.spot = c.id; return renderSort(); }
  T.queue.shift();
  T.tally[action]++;
  T.left = Math.max(0, T.left - 1);
  // Requests go one after another, so an undo always follows the action it takes back.
  const entry = { card: c, action };
  entry.server = T.chain = T.chain.then(() => api('/cards/triage', { method: 'POST', body: { id: c.id, action } }))
    .then(r => r.undo)
    .catch(err => { toast(err.message, 'error'); return null; });
  T.undo.push(entry);
  if (T.undo.length > 50) T.undo.shift();
  if (T.queue.length < 20 && !T.end) {
    T.chain = T.chain.then(fetchSort).then(() => { if (!$('#ts-box .ts-card')) renderSort(); }).catch(() => {});
  }
  renderSort();
}

function undoSort() {
  const entry = T.undo.pop();
  if (!entry) return;
  T.spot = null;
  T.queue.unshift(entry.card);
  T.tally[entry.action] = Math.max(0, T.tally[entry.action] - 1);
  T.left++;
  renderSort();
  T.chain = T.chain.then(async () => {
    const u = await entry.server;
    if (u) await api('/cards/triage-undo', { method: 'POST', body: u });
  }).catch(err => toast(err.message, 'error'));
}

document.addEventListener('keydown', e => {
  if (S.view !== 'cards' || S.cardTab !== 'sort' || e.altKey) return;
  if (e.target.closest('input, textarea, select')) return;
  if (e.key.toLowerCase() === 'z' && !e.shiftKey) { e.preventDefault(); return undoSort(); }  // Z or Ctrl+Z
  if (e.ctrlKey || e.metaKey || T.spot) return;
  const action = { 1: 'known', 2: 'learn', 3: 'skip' }[e.key];
  if (action) { e.preventDefault(); sortCard(action); }
});

// ---------- browse & create ----------
async function loadBrowse() {
  $('#cb-scope').innerHTML = chapterOptions(S.cardScope || '', { all: true });
  if (!$('#cb-new').childElementCount) {
    $('#cb-new').append(cardEditor({}, {
      context: () => scopeParams($('#cb-scope').value),
      onSaved: ed => { $$('input, textarea', ed).forEach(i => { i.value = ''; }); $('.ce-front', ed).focus(); loadCardList(); },
    }));
  }
  await loadCardList();
}

function cardStatus(c) {
  if (c.suspended) return { cls: 'suspended', text: 'Suspended' };
  if (!c.due) return { cls: 'new', text: 'New' };
  if (new Date(c.due) <= Date.now()) return { cls: 'due', text: 'Due now' };
  return { cls: 'later', text: 'Back ' + whenText(c.due) };
}

async function loadCardList(justAdded = 0) {
  const scope = $('#cb-scope').value;
  const params = { ...scopeParams(scope), q: $('#cb-search').value.trim() };
  let cards = await api('/cards?' + queryString(params));
  const tricky = S.cardFilter === 'tricky';
  if (tricky) cards = cards.filter(c => c.lapses >= TRICKY);
  S.cardList = cards;
  const scopeName = $('#cb-scope').selectedOptions[0]?.textContent || 'All cards';
  const counts = { new: 0, due: 0, later: 0, suspended: 0 };
  cards.forEach(c => counts[cardStatus(c).cls]++);
  const ready = counts.new + counts.due;
  const bar = `<div class="review-cta ${justAdded ? 'fresh' : ''}">
      <div class="grow">${justAdded ? `<b>${icon('check')}Added ${justAdded} cards.</b> ` : ''}
        <span>${cards.length} card${cards.length === 1 ? '' : 's'} in ${esc(scopeName)}:
        <span class="st new">${counts.new} new</span> <span class="st due">${counts.due} due now</span> <span class="st later">${counts.later} scheduled later</span>${counts.suspended ? ` <span class="st suspended">${counts.suspended} suspended</span>` : ''}</span></div>
      ${ready ? `<button data-review>${icon('play')}Review ${ready === 1 ? 'it' : 'these'} now</button>` : ''}
      ${counts.new ? `<button class="ghost" data-sort title="Front only: mark the ones you already know, keep the rest">${icon('check')}Sort new cards</button>` : ''}
      <button class="ghost" data-practice>${icon('cards')}Practice all</button></div>`;
  const filterNote = tricky ? `<p class="pill-note filter-note">${icon('target')}Showing only tricky cards: ones you've missed ${TRICKY} or more times. Rewording them or adding a hint usually helps more than repeating them.<button class="link-btn" data-clear-filter>Show all cards</button></p>` : '';
  $('#cb-list').innerHTML = cards.length ? filterNote + bar + '<div class="card-list"></div><div class="cb-more"></div>'
    : tricky ? filterNote + emptyState('check', 'No tricky cards', '') : S.books.length ? emptyState('cards', 'No cards here yet', 'Pick a chapter above and press <b>Generate cards</b>, or add one by hand.')
      : emptyState('cards', 'No cards here yet', 'Add one by hand above, or take a ready-made deck: no book or AI needed.') + '<p class="center"><button data-lib-go>Ready-made decks</button></p>';
  $('[data-lib-go]', $('#cb-list'))?.addEventListener('click', () => cardTab('library'));
  B.shown = 0;
  if (cards.length) moreRows();
  $('[data-clear-filter]', $('#cb-list'))?.addEventListener('click', () => { S.cardFilter = null; loadCardList(); });
  $('[data-review]', $('#cb-list'))?.addEventListener('click', () => startReview(scope));
  $('[data-practice]', $('#cb-list'))?.addEventListener('click', () => startReview(scope, { ahead: true }));
  $('[data-sort]', $('#cb-list'))?.addEventListener('click', () => startSort(scope));
}

// Thousands of cards: rows are drawn a page at a time, the next page when you scroll near the end of the list.
const PAGE = 120;
const B = { shown: 0, observer: null };
function moreRows() {
  const list = $('#cb-list .card-list'), more = $('#cb-list .cb-more');
  if (!list) return;
  const next = S.cardList.slice(B.shown, B.shown + PAGE);
  list.insertAdjacentHTML('beforeend', next.map(cardRow).join(''));
  B.shown += next.length;
  const left = S.cardList.length - B.shown;
  more.innerHTML = left > 0 ? `<button class="ghost small" data-more-cards>Show ${Math.min(left, PAGE)} more</button><span class="muted small">${B.shown} of ${S.cardList.length} shown</span>` : '';
  B.observer?.disconnect();
  if (left > 0 && 'IntersectionObserver' in window) {
    B.observer = new IntersectionObserver(es => { if (es.some(x => x.isIntersecting)) moreRows(); }, { rootMargin: '600px' });
    B.observer.observe(more);
  }
}

function cardRow(c) {
  const st = cardStatus(c);
  return `<div class="card-row" data-id="${c.id}">
    <div class="cr-front">${esc(c.front)}</div><div class="cr-back">${esc(c.back)}${c.extra ? `<small>${esc(c.extra)}</small>` : ''}</div>
    <div class="cr-meta"><span class="chip">${esc(c.type)}</span><span class="st ${st.cls}">${st.text}</span>${isAiCard(c) ? aiTag() : ''}${c.lapses >= TRICKY ? `<span class="st due" title="Missed ${c.lapses} times">tricky</span>` : ''}</div>
    <div class="cr-acts">${c.suspended ? '<button class="link-btn" data-unsuspend title="Bring it back into your reviews">Unsuspend</button>' : `<button class="icon-btn" data-suspend title="Suspend: never show this card">${icon('pause')}</button>`}<button class="icon-btn" data-edit title="Edit">${icon('edit')}</button><button class="icon-btn danger-hover" data-del title="Delete">${icon('trash')}</button></div></div>`;
}

$('#cb-scope').addEventListener('change', e => { S.cardScope = e.target.value; loadCardList(); });
// A card made with quick add (Ctrl/Cmd+K) while the list is open shows up in it.
document.addEventListener('cardadded', () => { if (S.view === 'cards' && S.cardTab === 'browse') loadCardList(); });
let searchTimer;
$('#cb-search').addEventListener('input', () => { clearTimeout(searchTimer); searchTimer = setTimeout(loadCardList, 300); });

$('#cb-list').addEventListener('click', async e => {
  const row = e.target.closest('.card-row');
  if (!row) return;
  const id = +row.dataset.id;
  const card = S.cardList.find(c => c.id === id);
  try {
    if (e.target.closest('[data-del]')) {
      if (!await confirmDialog('Delete this card?', card.front, { ok: 'Delete', danger: true })) return;
      await api(`/cards/${id}`, { method: 'DELETE' });
      S.cardList = S.cardList.filter(c => c.id !== id);
      B.shown--;
      row.remove();
      refreshNav();
    } else if (e.target.closest('[data-suspend], [data-unsuspend]')) {
      const suspended = !!e.target.closest('[data-suspend]');
      await api(`/cards/${id}/suspend`, { method: 'PUT', body: { suspended } });
      card.suspended = suspended ? 1 : 0;
      redrawRow(row, card);  // in place: redrawing the whole list would lose your scroll position
      refreshNav();
    } else if (e.target.closest('[data-edit]')) {
      row.classList.add('editing');
      row.innerHTML = `<textarea rows="2" class="e-front">${esc(card.front)}</textarea><textarea rows="2" class="e-back">${esc(card.back)}</textarea>
        <textarea rows="2" class="e-extra" placeholder="Extra">${esc(card.extra)}</textarea>
        <div class="row"><span class="grow muted small"><kbd>Ctrl</kbd>+<kbd>Enter</kbd> saves · <kbd>Esc</kbd> cancels</span><select class="e-type"><option value="vocab">Vocab</option><option value="verb">Verb</option><option value="phrase">Phrase</option><option value="cloze">Cloze</option><option value="fix">Fix the mistake</option></select>
        <button class="small" data-save>${icon('check')}Save</button><button class="ghost small" data-cancel>Cancel</button></div>`;
      $('.e-type', row).value = card.type;
      if (!$('.e-type', row).value) $('.e-type', row).insertAdjacentHTML('beforeend', `<option value="${esc(card.type)}" selected>${esc(card.type)}</option>`);
      $('.e-front', row).focus();
    } else if (e.target.closest('[data-save]')) {
      await saveRow(row, card);
    } else if (e.target.closest('[data-cancel]')) {
      redrawRow(row, card);
    }
  } catch (err) { toast(err.message, 'error'); }
});

function redrawRow(row, card) {
  row.insertAdjacentHTML('afterend', cardRow(card));
  const fresh = row.nextElementSibling;
  row.remove();
  return fresh;
}

async function saveRow(row, card) {
  const body = { front: $('.e-front', row).value.trim(), back: $('.e-back', row).value.trim(), extra: $('.e-extra', row).value.trim(), type: $('.e-type', row).value };
  if (!body.front || !body.back) return toast('Fill in the front and back first', 'error');
  const saved = await api(`/cards/${card.id}`, { method: 'PUT', body });
  Object.assign(card, saved || body);
  redrawRow(row, card).querySelector('[data-edit]')?.focus();
}

// Keyboard in a row being edited: Ctrl/Cmd+Enter saves, Esc cancels.
$('#cb-list').addEventListener('keydown', e => {
  const row = e.target.closest('.card-row.editing');
  if (!row) return;
  const card = S.cardList.find(c => c.id === +row.dataset.id);
  if (e.key === 'Escape') { e.preventDefault(); redrawRow(row, card).querySelector('[data-edit]')?.focus(); }
  else if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); saveRow(row, card).catch(err => toast(err.message, 'error')); }
});
$('#cb-list').addEventListener('click', e => { if (e.target.closest('[data-more-cards]')) moreRows(); });

$('#cb-generate').addEventListener('click', e => {
  const v = $('#cb-scope').value;
  if (!v || v.startsWith('b')) return toast('Pick a single chapter in the list first', 'error');
  busy(e.currentTarget, 'Making cards...', async () => {
    const r = await api(`/chapters/${v}/cards`, { method: 'POST', body: { count: +$('#cb-count').value, focus: $('#cb-focus').value } });
    await loadCardList(r.added);
    refreshNav();
  });
});

// ---------- words from a chapter (offline dictionary, no AI) ----------
$('#cb-words').addEventListener('click', e => {
  const v = $('#cb-scope').value;
  if (!v || v.startsWith('b')) return toast('Pick a single chapter in the list first', 'error');
  const box = $('#cb-words-box');
  if (!box.classList.contains('hidden') && box.dataset.chapter === v) { box.classList.add('hidden'); return; }
  busy(e.currentTarget, 'Reading the chapter...', async () => {
    const r = await api(`/chapters/${v}/words`);
    box.dataset.chapter = v;
    box.classList.remove('hidden');
    renderWords(r.words);
  });
});

function renderWords(words) {
  const box = $('#cb-words-box');
  if (!words.length) {
    box.innerHTML = '<p class="muted small">No German words found in this chapter (it may be mostly English explanations or pictures).</p>';
    return;
  }
  const fresh = words.filter(w => !w.have).length;
  box.innerHTML = `<div class="w-head"><b>${words.length} words in this chapter</b>
      <span class="muted small">${fresh} not in your cards yet · in the order they appear · very common words left out</span>
      <span class="grow"></span><button type="button" class="link-btn" data-wsel="all">Select all</button><button type="button" class="link-btn" data-wsel="none">None</button></div>
    <div class="w-list">${words.map((w, i) => `<label class="w-row ${w.have ? 'have' : ''}">
      <input type="checkbox" data-w="${i}" ${w.have ? 'disabled' : 'checked'}>
      <span class="w-word ${w.article ? 'g-' + w.article : ''}">${esc([w.article, w.word].filter(Boolean).join(' '))}</span>
      <span class="muted small">${esc(w.pos === 'noun' && w.plural ? 'die ' + w.plural : w.forms || w.pos_name)}</span>
      <span class="w-mean small">${esc(w.meaning)}</span>${w.have ? '<span class="chip">have it</span>' : ''}</label>`).join('')}</div>
    <div class="row"><button id="cb-words-add"><span>Add the selected as cards</span></button>
      <span class="muted small">Meanings come from Wiktionary, in English. Example sentences come from your book.</span></div>`;
  $('#cb-words-add').insertAdjacentHTML('afterbegin', icon('plus'));
  box.onclick = ev => {
    const s = ev.target.closest('[data-wsel]');
    if (s) $$('input[data-w]:not(:disabled)', box).forEach(c => { c.checked = s.dataset.wsel === 'all'; });
  };
  $('#cb-words-add').addEventListener('click', ev => {
    const picked = $$('input[data-w]:checked', box).map(c => words[+c.dataset.w]);
    if (!picked.length) return toast('Tick some words first', 'error');
    busy(ev.currentTarget, 'Adding...', async () => {
      const r = await api(`/chapters/${box.dataset.chapter}/words/cards`, { method: 'POST', body: { words: picked } });
      toast(`${r.added} card${r.added === 1 ? '' : 's'} added`);
      box.classList.add('hidden');
      await loadCardList(r.added);
      refreshNav();
    });
  });
}

// ---------- Anki ----------
$('#anki-download').addEventListener('click', () => {
  download('/api/anki/export?' + queryString(scopeParams($('#anki-scope').value)));
});
$('#anki-push').addEventListener('click', e => busy(e.currentTarget, 'Sending...', async () => {
  const r = await api('/anki/push', { method: 'POST', body: scopeParams($('#anki-scope').value) });
  toast(`Sent ${r.added} cards to Anki${r.skipped ? ` (${r.skipped} were already there)` : ''}`);
}));

// ---------- Anki import ----------
$('#ai-choose').addEventListener('click', () => $('#ai-file').click());
$('#ai-file').addEventListener('change', async e => {
  const f = e.target.files[0];
  e.target.value = '';
  if (!f) return;
  const fd = new FormData();
  fd.append('file', f);
  $('#ai-preview').innerHTML = loading(`Reading ${f.name}...`);
  try {
    renderImport(await api('/anki/import/preview', { method: 'POST', body: fd }));
  } catch (err) { $('#ai-preview').innerHTML = ''; toast(err.message, 'error'); }
});

function renderImport(p) {
  const learned = p.decks.reduce((a, d) => a + d.learned, 0);
  $('#ai-preview').innerHTML = `<div class="ai-preview" data-token="${p.token}">
    <p><b>${esc(p.file)}</b>: ${p.total} card${p.total === 1 ? '' : 's'}${p.media ? ` · ${p.media} pictures or sounds (not imported)` : ''}</p>
    <ul class="ai-decks">${p.decks.map(d => `<li><label><input type="checkbox" checked value="${esc(d.name)}">
      <span class="grow"><b>${esc(d.name)}</b> <span class="muted small">${d.count} cards${d.duplicates ? ` · ${d.duplicates} already in your cards` : ''}${d.learned ? ` · ${d.learned} learned` : ''}</span>
      <small class="muted ai-sample">${d.sample.map(s => `${esc(s.front)} → ${esc(s.back)}`).join(' · ')}</small></span></label></li>`).join('')}</ul>
    ${learned ? `<label class="check"><input type="checkbox" id="ai-progress" checked> Keep Anki's review progress (${learned} learned cards keep their intervals and due dates)</label>` : ''}
    <div class="row"><button id="ai-go" data-icon="check"><span>Import</span></button><button id="ai-cancel" class="ghost">Cancel</button></div></div>`;
  fillIcons($('#ai-preview'));
}

$('#ai-preview').addEventListener('click', e => {
  if (e.target.closest('#ai-cancel')) { $('#ai-preview').innerHTML = ''; return; }
  const go = e.target.closest('#ai-go');
  if (!go) return;
  const box = $('.ai-preview');
  const decks = $$('.ai-decks input:checked', box).map(i => i.value);
  if (!decks.length) return toast('Tick at least one deck.', 'error');
  busy(go, 'Importing...', async () => {
    const r = await api('/anki/import', { method: 'POST', body: { token: box.dataset.token, decks, keep_progress: $('#ai-progress')?.checked ?? true } });
    $('#ai-preview').innerHTML = `<p class="ok-line">${icon('check')}Imported ${r.added} card${r.added === 1 ? '' : 's'}${r.learned ? ` (${r.learned} with their Anki progress)` : ''}${r.skipped ? `. Skipped ${r.skipped} you already had` : ''}.</p>`;
    refreshNav();
  });
});

// ---------- pack library ----------
async function loadLibrary() {
  if (!$('#lib-list').innerHTML) $('#lib-list').innerHTML = loading('Opening the library...', 'cards');
  const { packs } = await api('/packs');
  const groups = [['Words', 'Vocabulary'], ['Topics', 'By topic'], ['Grammar', 'Grammar']];
  $('#lib-list').innerHTML = groups.map(([g, title]) => `<h2 class="lib-group">${title}</h2><div class="lib-grid">${
    packs.filter(p => p.group === g).map(packHtml).join('')}</div>`).join('');
  fillIcons($('#lib-list'));
}

function packHtml(p) {
  const left = p.count - p.have;
  return `<div class="lib-pack ${p.added ? 'added' : ''}" data-pack="${p.id}">
    <div class="lib-head"><b>${esc(p.title)}</b><span class="chip">${p.level}</span></div>
    <p class="muted small">${esc(p.description)}</p>
    <ul class="lib-sample">${p.sample.map(c => `<li><span>${esc(c.front)}</span><span class="muted">${esc(c.back)}</span></li>`).join('')}</ul>
    <div class="lib-foot"><span class="muted small">${p.count} cards${p.added ? ` · ${p.added} in your deck` : p.have ? ` · you have ${p.have}` : ''}</span><span class="grow"></span>
      <button class="link-btn" data-lib="view">See all</button>
      ${left > 0 ? `<button class="small" data-lib="add" data-icon="plus"><span>Add ${left}</span></button>` : `<span class="chip ok">${icon('check')}In your deck</span>`}
      ${p.added ? `<button class="link-btn" data-lib="remove">Remove</button>` : ''}</div>
    <div class="lib-all hidden"></div></div>`;
}

$('#lib-list').addEventListener('click', async e => {
  const b = e.target.closest('[data-lib]');
  if (!b) return;
  const box = b.closest('[data-pack]'), id = box.dataset.pack;
  if (b.dataset.lib === 'view') {
    const all = $('.lib-all', box);
    if (all.classList.toggle('hidden')) { b.textContent = 'See all'; return; }
    b.textContent = 'Hide';
    if (!all.innerHTML) {
      const { cards } = await api(`/packs/${id}`);
      all.innerHTML = `<table class="lib-table">${cards.map(c => `<tr><td>${esc(c.front)}</td><td>${esc(c.back)}</td><td class="muted small">${esc(c.extra)}</td></tr>`).join('')}</table>`;
    }
  } else if (b.dataset.lib === 'add') {
    await busy(b, 'Adding...', async () => {
      const r = await api(`/packs/${id}/add`, { method: 'POST' });
      toast(`Added ${r.added} cards. They come up a few a day, after your other new cards.`);
      refreshNav();
      await loadLibrary();
    });
  } else if (b.dataset.lib === 'remove') {
    const all = await confirmDialog('Remove this pack?', "Removes all of the pack's cards from your deck, including their review history. Press Cancel to remove only the ones you haven't studied yet.", { ok: 'Remove all', danger: true });
    const onlyNew = !all && await confirmDialog('Remove only the cards you haven\'t studied?', "Cards you've already reviewed stay in your deck.", { ok: 'Remove unstudied cards' });
    if (!all && !onlyNew) return;
    const r = await api(`/packs/${id}/remove`, { method: 'POST', body: { only_new: onlyNew } });
    toast(`Removed ${r.removed} cards`);
    refreshNav();
    loadLibrary();
  }
});
