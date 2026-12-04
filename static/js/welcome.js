// The welcome flow: four questions on first start (level, how you learn, daily goal, starter cards), no API key
// and no textbook needed. Settings has a button to run it again.
import { $, S, api, esc, icon, toast, show, refreshNav } from './core.js';
import { openCourseLesson } from './course.js';
import { lang, setLanguage } from './i18n.js';

const LEVELS = [
  ['new', 'A1', "I'm new to German", 'Start from the very first words.'],
  ['basics', 'A1', 'I know a few basics', 'Greetings, some words, simple sentences.'],
  ['some', 'A2', 'I can get by in simple conversations', 'Shopping, directions, talking about myself.'],
  ['more', 'B1', "I'm intermediate or higher", 'I want grammar practice and tools for my own material.'],
];
const WAYS = [
  ['course', 'With the built-in course', 'Short lessons with words, dialogues, grammar and quizzes. Nothing else needed.'],
  ['book', 'With my own textbook', 'Import a PDF to read it, do its exercises and practice from it inside the app.'],
  ['both', 'Both', 'The course, plus my own book.'],
];
const GOALS = [[10, 'Easy', '10 minutes a day'], [20, 'Steady', '20 minutes a day'], [30, 'Serious', '30 minutes a day'], [45, 'Intense', '45 minutes a day']];
const PACKS = [
  ['phrases', 'Everyday phrases', '55 cards: greetings, thanks, at the café'],
  ['verbs', 'Core verbs', '158 cards, each with its forms'],
  ['nouns-1', 'Most common nouns', '300 cards with der, die, das and plurals'],
  ['adjectives', 'Core adjectives', '88 cards'],
];

const W = { step: 0, level: 'new', way: 'course', goal: 20, packs: new Set(['phrases']), share: true };

export function startWelcome() {
  Object.assign(W, { step: 0, level: 'new', way: 'course', goal: 20, packs: new Set(['phrases']), share: true });
  $('#welcome').classList.remove('hidden');
  render();
}

const option = (group, value, title, text, on) =>
  `<button type="button" class="w-option ${on ? 'on' : ''}" data-w="${group}" data-value="${value}"><span class="w-radio">${on ? icon('check') : ''}</span><span><b>${esc(title)}</b><small>${esc(text)}</small></span></button>`;

function render(focusValue = null) {
  const steps = [
    () => `<div class="w-hero"><span class="flag big"><i></i><i></i><i></i></span><h1>Willkommen!</h1>
        <p>Deutsch lernen helps you learn German a little every day: a course from A1 to B1, flashcards, grammar explained and drilled, short texts to read, and your own textbook, in one place.</p>
        <p class="muted">Four quick questions set it up for you. It takes under a minute.</p>
        <div class="w-lang" role="group" aria-label="App language" data-no-i18n>${[['en', 'English'], ['tr', 'Türkçe']].map(([v, l]) =>
          `<button type="button" class="chip-btn ${lang === v ? 'on' : ''}" data-w-lang="${v}" aria-pressed="${lang === v}">${l}</button>`).join('')}</div></div>`,
    () => `<h2>How much German do you know?</h2><div class="w-options">${LEVELS.map(([v, , t, d]) => option('level', v, t, d, W.level === v)).join('')}</div>`,
    () => `<h2>How would you like to learn?</h2><div class="w-options">${WAYS.map(([v, t, d]) => option('way', v, t, d, W.way === v)).join('')}</div>`,
    () => `<h2>Pick a daily goal</h2><p class="muted">A small goal you keep beats a big one you skip. You can change it any time.</p>
        <div class="w-options two">${GOALS.map(([v, t, d]) => option('goal', v, t, d, W.goal === v)).join('')}</div>`,
    () => `<h2>Start with some flashcards?</h2><p class="muted">Pick any you like. New cards come in a few at a time, and there are more packs under Flashcards.</p>
        <div class="w-options">${PACKS.map(([v, t, d]) => option('pack', v, t, d, W.packs.has(v))).join('')}</div>
        <label class="check w-share"><input type="checkbox" id="w-share" ${W.share ? 'checked' : ''}> Help improve the app: share how much I study each week (numbers only, never my answers or notes). You can change this in Settings.</label>`,
  ];
  const last = W.step === steps.length - 1;
  $('#welcome').innerHTML = `<div class="w-card">
    <div class="w-dots">${steps.map((_, i) => `<i class="${i === W.step ? 'on' : i < W.step ? 'past' : ''}"></i>`).join('')}</div>
    <div class="w-body">${steps[W.step]()}</div>
    <div class="w-foot">
      ${W.step ? `<button type="button" class="ghost" data-w-act="back">${icon('left')}Back</button>` : `<button type="button" class="link-btn" data-w-act="skip">Skip setup</button>`}
      <span class="grow"></span>
      <button type="button" data-w-act="${last ? 'finish' : 'next'}">${W.step === 0 ? "Let's go" : last ? 'Start learning' : 'Next'}${icon('right')}</button>
    </div>${W.step ? `<p class="w-keys">${last ? 'Use ↑ ↓ to move, Space to tick a pack and Enter to start' : 'Use ↑ ↓ to choose and Enter to go on'}</p>` : ''}</div>`;
  // Keep the keyboard where it was: on the option just picked, else the chosen one, else the main button.
  const opt = focusValue != null && $(`#welcome [data-w][data-value="${focusValue}"]`);
  (opt || $('#welcome .w-option.on') || $('#welcome [data-w-act=next], #welcome [data-w-act=finish]'))?.focus();
}

// Keyboard: ↑/↓ move between the options (and pick one, like radio buttons), Enter on a picked answer goes on.
$('#welcome').addEventListener('keydown', e => {
  const opts = [...document.querySelectorAll('#welcome [data-w]')];
  const i = opts.indexOf(document.activeElement);
  if ((e.key === 'ArrowDown' || e.key === 'ArrowUp') && opts.length) {
    e.preventDefault();
    const n = opts[(i < 0 ? 0 : i + (e.key === 'ArrowDown' ? 1 : opts.length - 1)) % opts.length];
    if (n.dataset.w === 'pack') n.focus(); else n.click();
  } else if (e.key === 'Enter' && i >= 0) {  // Space still ticks a flashcard pack
    e.preventDefault();
    if (opts[i].dataset.w !== 'pack' && !opts[i].classList.contains('on')) opts[i].click();
    $('#welcome [data-w-act=next], #welcome [data-w-act=finish]')?.click();
  }
});

async function finish(skip) {
  const level = LEVELS.find(l => l[0] === W.level)[1];
  const body = skip ? {} : { level, daily_minutes: W.goal, use_course: W.way === 'book' ? '0' : '1', packs: [...W.packs],
    share_usage: document.getElementById('w-share')?.checked ?? W.share ? '1' : '0' };
  let r;
  try { r = await api('/welcome', { method: 'POST', body }); } catch (err) { return toast(err.message, 'error'); }
  S.settings = r.settings;
  $('#welcome').classList.add('hidden');
  $('#welcome').innerHTML = '';
  refreshNav();
  if (skip) return show('today');
  if (r.added) toast(`Added ${r.added} flashcards to get you started.`);
  if (W.way === 'book') return show('library');
  if (W.level === 'new' || W.level === 'basics') return openCourseLesson('hallo');
  show('course');
}

$('#welcome').addEventListener('click', async e => {
  // The app language can be picked right away; the page reloads in it and the welcome starts again.
  const l = e.target.closest('[data-w-lang]')?.dataset.wLang;
  if (l) {
    if (l === lang) return;
    try { S.settings = await api('/settings', { method: 'PUT', body: { ui_language: l } }); } catch (err) { return toast(err.message, 'error'); }
    return setLanguage(l);
  }
  const o = e.target.closest('[data-w]');
  if (o) {
    const v = o.dataset.value;
    if (o.dataset.w === 'pack') W.packs.has(v) ? W.packs.delete(v) : W.packs.add(v);
    else if (o.dataset.w === 'goal') W.goal = +v;
    else {
      W[o.dataset.w] = v;
      // sensible starter cards for the level: phrases for beginners, verbs and nouns for the rest
      if (o.dataset.w === 'level') W.packs = new Set(v === 'new' || v === 'basics' ? ['phrases'] : ['verbs', 'nouns-1']);
      if (o.dataset.w === 'level' && v === 'more') W.way = 'book';
    }
    return render(v);
  }
  const a = e.target.closest('[data-w-act]')?.dataset.wAct;
  if (a === 'next') { W.step++; render(); }
  else if (a === 'back') { W.step--; render(); }
  else if (a === 'skip') finish(true);
  else if (a === 'finish') finish(false);
});

document.addEventListener('change', e => { if (e.target.id === 'w-share') W.share = e.target.checked; });
