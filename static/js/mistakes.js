// Mistake Book: every wrong answer collected in one place, grouped by topic, with drills and flashcards,
// and a Re-check tab that asks each mistake's original question again on a short ladder until it's learned.
import { $, $$, S, api, esc, icon, busy, toast, emptyState, registerView, show, confirmDialog, refreshNav, isActive } from './core.js';
import { aiTag } from './aitag.js';

const SOURCE_LABEL = { practice: 'Practice set', page: 'Textbook page', speaking: 'Speaking', writing: 'Writing' };
const M = { status: 'open', topic: null, selected: new Set(), data: null, explain: {} };

registerView('mistakes', loadMistakes);

// Going over your mistakes is study time too.
setInterval(() => {
  if (S.view === 'mistakes' && isActive()) api('/activity', { method: 'POST', body: { kind: 'practice', seconds: 15 } }).catch(() => {});
}, 15000);

async function loadMistakes() {
  if (S.mistakeTopic !== undefined) { M.topic = S.mistakeTopic; S.mistakeTopic = undefined; M.status = 'open'; }
  if (S.mistakeTab) { M.status = S.mistakeTab; M.topic = null; S.mistakeTab = undefined; }
  $$('#mk-status button').forEach(b => b.classList.toggle('active', b.dataset.status === M.status));
  $('#mk-topics-panel').hidden = M.status === 'review';
  if (M.status === 'review') return loadReview();
  const params = new URLSearchParams({ status: M.status });
  if (M.topic !== null) params.set('topic', M.topic);
  // Which Grammar handbook topic explains each mistake (simple rules on its topic, skills and explanation).
  [M.data, M.explain] = await Promise.all([api('/mistakes?' + params),
    api('/grammar/mistakes?status=' + M.status).then(r => r.links).catch(() => ({}))]);
  // New mistakes are linked to declension skills in the background (one small Claude call per 40 mistakes).
  if (M.data.unlinked && S.settings?.has_key && !M.linking) {
    M.linking = true;
    api('/mistakes/link', { method: 'POST' }).then(r => { M.linking = false; if (r.linked && S.view === 'mistakes') loadMistakes(); })
      .catch(() => { M.linking = false; });
  }
  M.selected = new Set([...M.selected].filter(id => M.data.mistakes.some(m => m.id === id)));
  setDue(M.data.due_review);
  render();
}

// The Re-check tab's label carries how many are due today.
function setDue(n) {
  $('#mk-status [data-status="review"]').textContent = n ? `Re-check (${n} due)` : 'Re-check';
}

function render() {
  const { mistakes, topics, counts } = M.data;
  const total = topics.reduce((a, t) => a + t.n, 0);
  $('#mk-topics').innerHTML = topics.length
    ? [`<button class="topic-btn ${M.topic === null ? 'active' : ''}" data-topic="">All topics<b>${total}</b></button>`]
      .concat(topics.map(t => `<button class="topic-btn ${M.topic === t.topic ? 'active' : ''}" data-topic="${esc(t.topic)}" data-has="1">
        ${esc(t.topic || 'Other')}<b>${t.n}</b></button>`)).join('')
    : '<p class="muted small">Nothing here yet.</p>';

  const sel = M.selected.size;
  const selLinked = mistakes.some(m => M.selected.has(m.id) && m.skills?.length);
  const learned = M.status === 'learned';
  $('#mk-bar').innerHTML = mistakes.length ? `
    <label class="check"><input type="checkbox" id="mk-all" ${sel && sel === mistakes.length ? 'checked' : ''}> ${sel ? `${sel} selected` : 'Select all'}</label>
    <span class="grow muted small mk-counts">${learned ? `${counts.open || 0} to learn · ${counts.learned || 0} learned` : ''}</span>
    ${learned ? '' : `<button data-act="free" ${selLinked ? '' : 'disabled'} title="Free drills from the grammar trainers, no AI needed">${icon('rocket')}Free drill</button>
      <button class="ghost" data-act="drill" ${sel ? '' : 'disabled'}>${icon('sparkles')}AI drill</button>
      <button class="ghost" data-act="cards" ${sel ? '' : 'disabled'}>${icon('cards')}Make flashcards</button>`}
    <button class="ghost" data-act="${learned ? 'reopen' : 'learned'}" ${sel ? '' : 'disabled'}>${icon(learned ? 'undo' : 'check')}${learned ? 'Back to "to learn"' : 'Mark learned'}</button>
    <button class="icon-btn danger-hover" data-act="delete" title="Delete selected" ${sel ? '' : 'disabled'}>${icon('trash')}</button>` : '';

  const linked = mistakes.filter(m => m.skills?.length);
  const banner = !learned && linked.length ? `<div class="mk-free">${icon('rocket')}<div class="grow"><b>${linked.length} of these mistake${linked.length === 1 ? ' is' : 's are'} about cases, endings or verb forms.</b>
      <small>Drill them for free in the grammar trainers. Each one is marked learned once you get it right on ${M.data.learned_days} separate days.</small></div>
      <button data-free-all>Drill all ${linked.length}</button></div>` : '';
  $('#mk-list').innerHTML = mistakes.length ? banner + mistakes.map(m => `
    <label class="mk-item ${M.selected.has(m.id) ? 'selected' : ''}">
      <input type="checkbox" data-id="${m.id}" ${M.selected.has(m.id) ? 'checked' : ''}>
      <div class="grow">
        ${questionHtml(m)}
        <div class="mk-line"><span class="wrong">${esc(m.wrong)}</span>${icon('right')}<span class="right">${esc(m.correct)}</span></div>
        ${m.explanation ? `<p class="small">${aiTag()} ${esc(m.explanation)}</p>` : ''}
        ${M.explain[m.id] ? `<button type="button" class="link-btn mk-explain" data-explain="${esc(M.explain[m.id].id)}" title="${esc(M.explain[m.id].title)}">${icon('page')}<span>Explain this</span><small>${esc(M.explain[m.id].title)}</small></button>` : ''}
        <div class="mk-foot"><p class="muted small grow">${m.context ? esc(m.context) + ' · ' : ''}${SOURCE_LABEL[m.source] || esc(m.source)} · ${new Date(m.last_seen || m.created_at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}</p>
        ${learned ? '' : `<span class="mk-acts"><button type="button" class="link-btn" data-recheck="${m.id}" title="Answer its question again now, from memory">${icon('undo')}<span>Re-check now</span></button>
          ${m.card_id ? '' : `<button type="button" class="link-btn" data-mkcard="${m.id}" title="Make a flashcard of this mistake">${icon('cards')}<span>Make a card</span></button>`}</span>`}</div>
      </div>
      <div class="mk-tags">${m.topic ? `<span class="chip">${esc(m.topic)}</span>` : ''}
        ${m.times > 1 ? `<span class="st due">${m.times}× made</span>` : ''}
        ${m.card_id ? `<span class="st later">${icon('cards')}card</span>` : ''}
        ${m.review_step && !learned ? `<span class="st later" title="Right on ${m.review_step} of 3 separate days in Re-check">${m.review_step}/3 re-checks</span>` : ''}
        ${m.skills?.length && !learned ? `<span class="st new" title="Right on ${m.drill_days} of ${M.data.learned_days} days in the free drill">${icon('rocket')}${m.drill_days}/${M.data.learned_days} days</span>` : ''}
        ${m.learned_by === 'drill' && learned ? `<span class="st later">${icon('rocket')}learned in drills</span>` : ''}
        ${m.learned_by === 'review' && learned ? `<span class="st later">${icon('check')}learned in re-checks</span>` : ''}</div>
    </label>`).join('')
    : emptyState('mistake', learned ? 'Nothing marked as learned yet' : 'No mistakes to learn',
      learned ? '' : 'Mistakes from practice sets and checked textbook pages show up here automatically.');
}

// The original task: instruction (small, can be expanded) and the sentence with its gap.
function questionHtml(m) {
  if (!m.question) return '';
  const parts = m.question.split(/\n\n|\s+[–—]\s+/);
  const sentence = parts.length > 1 ? parts.slice(1).join('\n') : parts[0];
  const instruction = parts.length > 1 ? parts[0] : '';
  return `<div class="mk-question">${instruction ? `<span class="mk-instr" title="${esc(instruction)}">${esc(instruction)}</span>` : ''}
    <span class="mk-sentence">${esc(sentence).replace(/_{3,}/g, '<u>&nbsp;&nbsp;?&nbsp;&nbsp;</u>')}</span></div>`;
}

$('#mk-status').addEventListener('click', e => {
  const b = e.target.closest('[data-status]');
  if (!b) return;
  Object.assign(M, { status: b.dataset.status, topic: null, selected: new Set() });
  loadMistakes();
});

$('#mk-topics').addEventListener('click', e => {
  const b = e.target.closest('[data-topic]');
  if (!b) return;
  M.topic = b.dataset.has ? b.dataset.topic : null;
  M.selected = new Set();
  loadMistakes();
});

// Case and ending skills drill on the Declensions page, verb skills on the Verbs page (the bigger group goes first).
function freeDrill(ids) {
  return api('/mistakes/skills', { method: 'POST', body: { ids } }).then(r => {
    if (!r.keys.length) return toast('None of these can be drilled in the grammar trainers', 'error');
    const verbKeys = r.keys.filter(k => /^v[bp]:/.test(k)), declKeys = r.keys.filter(k => !/^v[bp]:/.test(k));
    const course = verbKeys.length > declKeys.length ? 'verbs' : 'decl';
    S[course + 'Keys'] = course === 'verbs' ? verbKeys : declKeys;
    S[course + 'Tab'] = 'free';
    show(course);
  });
}

$('#mk-list').addEventListener('click', e => {
  if (M.status === 'review') return reviewClick(e);
  const ex = e.target.closest('[data-explain]');
  if (ex) { e.preventDefault(); S.grammarTopic = ex.dataset.explain; return show('grammar'); }
  const rc = e.target.closest('[data-recheck]');
  if (rc) { e.preventDefault(); return recheckOne(M.data.mistakes.find(m => m.id === +rc.dataset.recheck)); }
  const mc = e.target.closest('[data-mkcard]');
  if (mc) {
    e.preventDefault();
    return busy(mc, 'Making...', async () => {
      const r = await api('/mistakes/cards', { method: 'POST', body: { ids: [+mc.dataset.mkcard] } });
      toast(r.added ? 'Flashcard made. It\'s in your review now.' : 'This one already has a flashcard');
      refreshNav();
      loadMistakes();
    });
  }
  if (e.target.closest('[data-free-all]')) { e.preventDefault(); freeDrill(M.data.mistakes.filter(m => m.skills?.length).map(m => m.id)); }
});

$('#mk-list').addEventListener('change', e => {
  const id = +e.target.dataset.id;
  if (!id) return;
  if (e.target.checked) M.selected.add(id); else M.selected.delete(id);
  render();
});

$('#mk-bar').addEventListener('change', e => {
  if (e.target.id !== 'mk-all') return;
  M.selected = e.target.checked ? new Set(M.data.mistakes.map(m => m.id)) : new Set();
  render();
});

$('#mk-bar').addEventListener('click', async e => {
  const b = e.target.closest('[data-act]');
  if (!b || b.disabled) return;
  const ids = [...M.selected];
  const act = b.dataset.act;
  if (act === 'free') return freeDrill(ids.filter(id => M.data.mistakes.find(m => m.id === id)?.skills?.length));
  if (act === 'drill') {
    return busy(b, 'Writing a drill...', async () => {
      const r = await api('/mistakes/drill', { method: 'POST', body: { ids, count: Math.min(20, Math.max(8, ids.length * 2)) } });
      S.currentSet = { id: r.set_id };
      show('practice');
    });
  }
  if (act === 'cards') {
    return busy(b, 'Making cards...', async () => {
      const r = await api('/mistakes/cards', { method: 'POST', body: { ids } });
      toast(r.added ? `Made ${r.added} flashcard${r.added === 1 ? '' : 's'}${r.skipped ? ` (${r.skipped} already had one)` : ''}. They're in your review now.` : 'These already have flashcards');
      refreshNav();
      loadMistakes();
    });
  }
  if (act === 'delete' && !await confirmDialog(`Delete ${ids.length} mistake${ids.length === 1 ? '' : 's'}?`, 'Use "Mark learned" instead if you just want them out of the way.', { ok: 'Delete', danger: true })) return;
  const body = act === 'delete' ? { ids, delete: true } : { ids, status: act === 'reopen' ? 'open' : 'learned' };
  await api('/mistakes', { method: 'PUT', body });
  if (act === 'learned') toast(`Nice! ${ids.length} mistake${ids.length === 1 ? '' : 's'} marked as learned`);
  M.selected = new Set();
  loadMistakes();
});

// ---------- Re-check: one due mistake at a time, typed from memory ----------
// Short answers are marked at once. A sentence that differs from the stored one shows the model answer with the
// differences marked, and you say whether yours was right too (1) or wrong (2). Enter checks, Enter goes on.
const R = { items: [], i: 0, phase: 'answer', res: null, done: 0, right: 0, learned: 0, learnedWeek: 0, steps: 3, busy: false, single: false };

// "Re-check now" on a mistake in the list: the same check as the Re-check tab, for just that one, due or not.
function recheckOne(m) {
  if (!m) return;
  const alts = (m.correct || '').split('|').map(a => a.trim()).filter(Boolean);
  const mode = alts.length && alts.every(a => a.split(/\s+/).length <= 3) ? 'short' : 'sentence';
  Object.assign(R, { items: [{ ...m, review_step: m.review_step || 0, mode }], i: 0, phase: 'answer', res: null, done: 0,
    right: 0, learned: 0, steps: 3, busy: false, single: true });
  M.status = 'review';
  $$('#mk-status button').forEach(b => b.classList.toggle('active', b.dataset.status === 'review'));
  $('#mk-topics-panel').hidden = true;
  $('#mk-bar').innerHTML = '';
  window.scrollTo({ top: 0 });
  renderReview();
}

function backToList() {
  Object.assign(M, { status: 'open' });
  R.single = false;
  loadMistakes();
}

async function loadReview() {
  const r = await api('/mistakes/review');
  Object.assign(R, { items: r.items, i: 0, phase: 'answer', res: null, done: 0, right: 0, learned: 0,
    learnedWeek: r.learned_week, steps: r.steps, busy: false, single: false });
  setDue(r.due);
  $('#mk-bar').innerHTML = '';
  renderReview();
}

const weekLine = () => `<span class="muted small">${R.learnedWeek} learned this week</span>`;
const dots = step => `<span class="rc-dots" title="Right on ${step} of ${R.steps} separate days">${
  Array.from({ length: R.steps }, (_, k) => `<i class="${k < step ? 'on' : ''}"></i>`).join('')}</span>`;

function promptHtml(m) {
  if (m.question) return questionHtml(m);
  return `<div class="mk-question"><span class="mk-instr">Correct this:</span><span class="mk-sentence" data-no-i18n lang="de">${esc(m.wrong)}</span></div>`;
}

function renderReview() {
  const m = R.items[R.i];
  if (!m && R.single) {
    $('#mk-list').innerHTML = `<div class="panel rc-done">${icon(R.right ? 'check' : 'undo')}<h2>${R.right ? 'Right this time' : 'Not yet'}</h2>
      <p class="muted">${R.learned ? 'Learned! It moved to your learned list.' : 'It stays in your Mistake Book and comes back in Re-check.'}</p>
      <p><button id="rc-back">${icon('undo')}<span>Back to the list</span></button></p></div>`;
    $('#rc-back').addEventListener('click', backToList);
    $('#rc-back').focus();
    return;
  }
  if (!m) {
    $('#mk-list').innerHTML = R.done
      ? `<div class="panel rc-done">${icon('check')}<h2>All re-checks done for today</h2>
          <p class="muted">${R.right} of ${R.done} right · ${R.learned} learned</p>${weekLine()}</div>`
      : emptyState('check', 'Nothing to re-check today', 'Each mistake comes back here a day after you make it, then again a few days later.')
        + `<p class="rc-week">${weekLine()}</p>`;
    return;
  }
  $('#mk-list').innerHTML = `<div class="panel rc-card">
    <div class="rc-head">${m.topic ? `<span class="chip">${esc(m.topic)}</span>` : ''}${dots(m.review_step)}
      <span class="grow"></span>${R.single ? '<button type="button" class="link-btn" id="rc-cancel">Back to the list</button>' : `<span class="muted small">${R.i + 1} / ${R.items.length}</span>${weekLine()}`}</div>
    ${promptHtml(m)}
    <input id="rc-input" type="text" autocomplete="off" spellcheck="false" lang="de"
      placeholder="${m.mode === 'short' ? 'Your answer' : 'Type the whole sentence'}">
    <div id="rc-result"></div>
    <p class="muted small rc-keys" id="rc-keys">Press Enter to check</p></div>`;
  $('#rc-cancel')?.addEventListener('click', backToList);
  $('#rc-input').focus();
}

function diffHtml(diff) {
  return `<span class="rc-diff" data-no-i18n lang="de">${diff.map(d => `<span class="${d.op}">${esc(d.w)}</span>`).join(' ')}</span>`;
}

function outcomeText(r) {
  if (r.outcome === 'learned') return 'Learned! It moves to your learned list.';
  if (r.outcome === 'early') return 'Right! It still comes back on its planned day, since spacing it out is what makes it stick.';
  if (r.outcome === 'same_day') return 'Already counted today. A right answer counts once a day.';
  if (r.outcome === 'reset') return 'It comes back tomorrow.';
  return r.next_in === 1 ? 'Next re-check tomorrow.' : `Next re-check in ${r.next_in} days.`;
}

function renderResult() {
  const r = R.res, m = R.items[R.i];
  const model = r.model ? `<p class="rc-model"><span class="muted small">Model answer:</span> <b data-no-i18n lang="de">${esc(r.model)}</b></p>` : '';
  const diff = m.mode === 'sentence' && r.diff?.some(d => d.op !== 'eq') ? `<p class="rc-model"><span class="muted small">Differences:</span> ${diffHtml(r.diff)}</p>` : '';
  let html, keys = 'Press Enter for the next one';
  if (R.phase === 'grade') {
    html = `<div class="rc-result unsure">${model}${diff}
      <div class="rc-grade"><button type="button" data-grade="1"><kbd>1</kbd><span>Mine was right too</span></button>
        <button type="button" class="ghost" data-grade="0"><kbd>2</kbd><span>I got it wrong</span></button></div></div>`;
    keys = 'Press 1 or 2';
  } else if (r.result === 'right') {
    html = `<div class="rc-result ok">${icon('check')}<div><b>Richtig!</b> <span>${outcomeText(r)}</span></div></div>`;
  } else {
    html = `<div class="rc-result bad">${icon('x')}<div><p><b>Not quite.</b> <span>${outcomeText(r)}</span></p>${model}${diff}
      ${m.wrong ? `<p class="muted small"><span>You first wrote:</span> <span data-no-i18n lang="de">${esc(m.wrong)}</span></p>` : ''}</div></div>`;
  }
  $('#rc-result').innerHTML = html;
  $('#rc-keys').textContent = keys;
  $('.rc-head .rc-dots').outerHTML = dots(r.step ?? m.review_step);
  // Focus returns to the (now read-only) box after a blur, so the umlaut bar closes instead of covering the result.
  const inp = $('#rc-input');
  inp.blur();
  setTimeout(() => inp.focus(), 0);
}

function settle(r) {
  R.res = { ...R.res, ...r };
  R.phase = 'result';
  R.done++;
  if (r.result === 'right') R.right++;
  if (r.outcome === 'learned') R.learned++;
  R.learnedWeek = r.learned_week;
  setDue(r.due);
}

async function reviewApi(path, body) {
  if (R.busy) return null;
  R.busy = true;
  try { return await api(path, { method: 'POST', body }); }
  catch (err) { toast(err.message, 'error'); return null; }
  finally { R.busy = false; }
}

async function submitReview() {
  const inp = $('#rc-input'), m = R.items[R.i];
  const answer = inp.value.trim();
  if (!answer) return;
  const r = await reviewApi(`/mistakes/${m.id}/check`, { answer });
  if (!r) return;
  inp.readOnly = true;
  if (r.result === 'unsure') { R.res = r; R.phase = 'grade'; } else settle(r);
  renderResult();
}

async function gradeReview(right) {
  const r = await reviewApi(`/mistakes/${R.items[R.i].id}/grade`, { right });
  if (!r) return;
  settle(r);
  renderResult();
}

function nextReview() {
  Object.assign(R, { i: R.i + 1, phase: 'answer', res: null });
  renderReview();
}

function reviewClick(e) {
  const g = e.target.closest('[data-grade]');
  if (g && R.phase === 'grade') gradeReview(g.dataset.grade === '1');
}

$('#mk-list').addEventListener('keydown', e => {
  if (e.target.id !== 'rc-input') return;
  if (R.phase === 'grade' && (e.key === '1' || e.key === '2')) { e.preventDefault(); gradeReview(e.key === '1'); return; }
  if (e.key === 'Escape' && R.single) { e.preventDefault(); backToList(); return; }
  if (e.key !== 'Enter') return;
  e.preventDefault();
  if (R.phase === 'answer') submitReview();
  else if (R.phase === 'result') nextReview();
});
