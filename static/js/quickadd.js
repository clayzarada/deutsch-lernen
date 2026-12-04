// Quick add: a flashcard from any page without leaving it. Ctrl+K (⌘K on a Mac) or "New card" in the sidebar.
// Selected text becomes the front. A single German word (or "der Tisch", "sich freuen") is looked up in the offline
// dictionary (app/quickadd.py) and fills in the card: "Tische" -> "der Tisch, -e" / "table". Typing a word into the
// empty front and pausing (or pressing Tab) looks it up too. Everything stays editable; nothing is saved until the
// learner says so. In the Reader the card goes with the open chapter, like the Reader's own card form.
import { $, S, api, esc, icon, toast, refreshNav, findChapter, show } from './core.js';
import { cardContext as readerContext } from './reader.js';
import { aiTag } from './aitag.js';

const MAC = /Mac|iPhone|iPad/.test(navigator.platform || navigator.userAgent || '');
export const QUICK_KEY = MAC ? '⌘K' : 'Ctrl+K';
const SAVE_KEY = MAC ? '⌘ Enter' : 'Ctrl+Enter';
const PAUSE_MS = 600;  // typing pause before a look-up

// fill: what the last look-up put in the fields (only fields still holding it get replaced by a new look-up);
// pending: a dictionary front for what was typed, used when the learner leaves the front field.
const Q = { dlg: null, returnTo: null, grabbed: null, ctx: {}, looked: '', fill: null, pending: null, timer: 0,
  token: 0, tags: [], dupOk: '' };

const field = id => $('#qa-' + id);
const editable = el => !!el?.closest?.('input, textarea, select, [contenteditable]');

function build() {
  const d = document.createElement('dialog');
  d.id = 'quick-card';
  d.className = 'modal qa-modal';
  d.setAttribute('aria-labelledby', 'qa-title');
  d.innerHTML = `<div class="qa-head"><h2 id="qa-title">${icon('cards')}<span>New flashcard</span></h2>
      <span class="qa-where hidden"></span>
      <button type="button" class="icon-btn qa-close" title="Close (Esc)">${icon('x')}</button></div>
    <label for="qa-front">Front (German)</label>
    <input id="qa-front" autocomplete="off" spellcheck="false" placeholder="A German word to look up, or der Tisch, -e">
    <p class="qa-note small hidden" aria-live="polite"></p>
    <div class="qa-dup hidden" role="alert"></div>
    <label for="qa-back">Back (meaning)</label>
    <textarea id="qa-back" rows="2" placeholder="e.g. table"></textarea>
    <label for="qa-extra">Extra (optional)</label>
    <textarea id="qa-extra" rows="2" placeholder="Example sentence, forms, notes"></textarea>
    <div class="qa-row"><select id="qa-type" aria-label="Card type"><option value="vocab">Vocab</option><option value="verb">Verb</option><option value="phrase">Phrase</option><option value="cloze">Cloze</option><option value="fix">Fix the mistake</option></select>
      <button type="button" class="ghost small qa-ai hidden" title="Ask the AI for the meaning, forms and an example">${icon('sparkles')}<span>AI fill</span></button>
      <span class="grow"></span>
      <button type="button" class="qa-save">${icon('plus')}<span>Add card</span></button></div>
    <p class="qa-hint muted tiny"><kbd>Enter</kbd><span>next field</span> · <kbd>${SAVE_KEY}</kbd><span>save</span> · <kbd>Esc</kbd><span>close</span></p>`;
  document.body.append(d);
  Q.dlg = d;

  const front = field('front');
  front.addEventListener('input', () => {
    clearTimeout(Q.timer);
    Q.pending = null;
    hideDup();
    const v = front.value.trim();
    if (!v) { setNote(''); return; }
    if (v !== Q.looked) Q.timer = setTimeout(() => lookup(v), PAUSE_MS);
  });
  front.addEventListener('blur', usePending);
  d.addEventListener('keydown', onKey);
  d.addEventListener('close', onClose);
  $('.qa-close', d).addEventListener('click', () => d.close());
  $('.qa-save', d).addEventListener('click', () => save());
  $('.qa-ai', d).addEventListener('click', aiFill);
  $('.qa-dup', d).addEventListener('click', e => {
    if (e.target.closest('[data-dup-add]')) { Q.dupOk = front.value.trim(); save(); }
    const open = e.target.closest('[data-dup-open]');
    if (open) openExisting(open.dataset.dupOpen);
  });
}

/** The text the learner has selected: in a text box, or anywhere on the page (Reader, reading room, feedback). */
function selectedText() {
  const a = document.activeElement;
  let t = '';
  if (a?.matches?.('textarea, input:not([type]), input[type=text], input[type=search]') && a.selectionEnd > a.selectionStart) {
    t = a.value.slice(a.selectionStart, a.selectionEnd);
  } else {
    t = String(window.getSelection?.() || '');
  }
  t = t.replace(/\s+/g, ' ').trim();
  return t.length > 300 ? '' : t;
}

export function openQuickAdd(text) {
  if (!Q.dlg) build();
  const front = field('front');
  if (Q.dlg.open) { front.focus(); front.select(); return; }
  text = text ?? selectedText();
  Q.returnTo = Q.grabbed?.focus ?? document.activeElement;
  Q.grabbed = null;
  if (Q.returnTo === document.body) Q.returnTo = null;
  Q.ctx = S.view === 'reader' ? readerContext() : {};
  Q.fill = Q.pending = null;
  Q.looked = Q.dupOk = '';
  Q.tags = [];
  clearTimeout(Q.timer);
  for (const id of ['front', 'back', 'extra']) field(id).value = '';
  field('type').value = 'vocab';
  setNote('');
  hideDup();
  const where = $('.qa-where', Q.dlg), ch = Q.ctx.chapter_id && findChapter(Q.ctx.chapter_id);
  where.classList.toggle('hidden', !ch);
  where.innerHTML = ch ? `${icon('book')}<span data-no-i18n>${esc(ch.chapter.title)}</span>` : '';
  where.title = ch ? `Saved with ${ch.book.title}: ${ch.chapter.title}` : '';
  $('.qa-ai', Q.dlg).classList.toggle('hidden', !S.settings?.has_key);
  front.value = text;
  Q.dlg.showModal();
  front.focus();
  front.setSelectionRange(text.length, text.length);
  if (text) lookup(text, { prefill: true });
}

function onClose() {
  clearTimeout(Q.timer);
  Q.token++;
  const back = Q.returnTo;
  Q.returnTo = null;
  if (back?.isConnected && typeof back.focus === 'function') back.focus({ preventScroll: true });
}

function onKey(e) {
  // Keys typed here are for the dialog only: the page underneath must not grade a card, turn a page or answer a
  // quiz. (The umlaut keys and Ctrl/Cmd+K listen in the capture phase, so they still work.)
  e.stopPropagation();
  if (e.key !== 'Enter' || e.isComposing || e.altKey) {
    if (e.key === 'Tab' && !e.shiftKey && e.target.id === 'qa-front') { flushLookup(); usePending(); }
    return;
  }
  const id = e.target.id;
  if (e.ctrlKey || e.metaKey) { e.preventDefault(); save(); return; }
  if (e.shiftKey || e.target.closest('button')) return;  // Shift+Enter: a new line in the text boxes
  if (id === 'qa-front') { e.preventDefault(); flushLookup(); usePending(); field('back').focus(); }
  else if (id === 'qa-back') { e.preventDefault(); field('extra').focus(); }
  else if (id === 'qa-extra' || id === 'qa-type') { e.preventDefault(); save(); }
}

// ---------- dictionary look-up ----------
function flushLookup() {
  const v = field('front').value.trim();
  if (Q.timer && v && v !== Q.looked) { clearTimeout(Q.timer); lookup(v); }
  Q.timer = 0;
}

async function lookup(text, { prefill = false } = {}) {
  Q.timer = 0;
  Q.looked = text;
  const token = ++Q.token;
  let r;
  try { r = await api('/cards/quickfill?text=' + encodeURIComponent(text)); } catch { return; }
  const front = field('front');
  if (token !== Q.token || !Q.dlg.open || front.value.trim() !== text) return;  // the learner moved on
  showDup(r.duplicates);
  if (!r.fill) {
    // A suggestion for an earlier word must not stay behind on this one.
    for (const k of ['back', 'extra']) if (Q.fill && field(k).value === Q.fill[k]) field(k).value = '';
    Q.fill = null;
    Q.tags = [];
    const oneWord = !/\s/.test(text) && text.length < 40;
    setNote(oneWord && r.available ? `<span>${S.settings?.has_key
      ? 'Not in the offline dictionary: write the meaning yourself, or press AI fill.'
      : 'Not in the offline dictionary: write the meaning yourself.'}</span>` : '');
    return;
  }
  const f = r.fill, old = Q.fill || {};
  // Only fields that are empty or still hold the last suggestion: never overwrite what the learner wrote.
  for (const k of ['back', 'extra']) {
    const el = field(k);
    if (!el.value.trim() || el.value === old[k]) el.value = f[k];
  }
  if (!old.type || field('type').value === old.type || field('type').value === 'vocab') field('type').value = f.type;
  Q.fill = f;
  Q.tags = ['dictionary', r.source.pos];
  const src = r.source;
  const parts = [`${icon('check')}<span>Filled in from the built-in dictionary.</span>`];
  if (src.form) parts.push(`<span>“${esc(src.form)}” is a form of ${esc(src.word)}.</span>`);
  if (src.compound) parts.push('<span>A compound: gender and plural come from its last part.</span>');
  if (prefill || front.value.trim() === f.front || document.activeElement !== front) {
    front.value = f.front;
    Q.looked = f.front;
  } else {
    Q.pending = { from: text, to: f.front };
    parts.push(`<span>Press Tab or Enter to use “${esc(f.front)}” as the front.</span>`);
  }
  setNote(parts.join(' '), 'found');
}

/** Typed "Tisch", the dictionary says "der Tisch, -e": use that once the learner leaves the front field. */
function usePending() {
  const front = field('front'), p = Q.pending;
  if (!p || front.value.trim() !== p.from) return;
  front.value = p.to;
  Q.looked = p.to;
  Q.pending = null;
  const note = $('.qa-note', Q.dlg);
  note.lastElementChild?.remove();
}

function setNote(html, cls = '') {
  const n = $('.qa-note', Q.dlg);
  n.innerHTML = html;
  n.className = `qa-note small ${cls} ${html ? '' : 'hidden'}`;
}

// ---------- duplicates ----------
function showDup(list) {
  const box = $('.qa-dup', Q.dlg);
  if (!list?.length) { hideDup(); return; }
  const c = list[0];
  box.innerHTML = `<span class="grow"><b>You already have a card for this word:</b>
      <span class="qa-dup-card" data-no-i18n>${esc(c.front)} → ${esc(c.back)}</span></span>
    <button type="button" class="ghost small" data-dup-open="${esc(c.front)}">Open it</button>
    <button type="button" class="ghost small" data-dup-add>Add anyway</button>`;
  box.classList.remove('hidden');
}

function hideDup() { const b = $('.qa-dup', Q.dlg); b.classList.add('hidden'); b.innerHTML = ''; }

function openExisting(front) {
  Q.returnTo = null;
  Q.dlg.close();
  S.cardTab = 'browse';
  S.cardScope = '';
  S.cardFilter = null;
  const search = $('#cb-search');
  if (search) search.value = front;
  show('cards');
}

// ---------- AI fill (only offered when AI is on; never runs by itself) ----------
async function aiFill(e) {
  const btn = e.currentTarget, word = field('front').value.trim();
  if (!word) { field('front').focus(); toast('Write a word or phrase first', 'error'); return; }
  const old = btn.innerHTML;
  btn.disabled = true;
  btn.innerHTML = '<span class="spin"></span><span>Asking the AI...</span>';
  try {
    const r = await api('/lookup', { method: 'POST', body: { word, sentence: '' } });
    if (!Q.dlg.open) return;
    const head = [r.article, r.lemma].filter(Boolean).join(' ') + (r.plural ? `, ${r.plural}` : '');
    field('front').value = head || word;
    field('back').value = r.meaning || '';
    field('extra').value = [r.forms, r.example && [r.example, r.example_translation].filter(Boolean).join('\n')].filter(Boolean).join('\n');
    field('type').value = /verb/i.test(r.part_of_speech || '') ? 'verb' : 'vocab';
    Q.looked = field('front').value;
    Q.pending = Q.fill = null;
    Q.tags = ['ai'];  // labeled AI-written, like every AI card
    setNote(`${aiTag()}<span>Check it before you save: AI can make mistakes.</span>`, 'ai');
    field('back').focus();
  } catch (err) { toast(err.message, 'error'); }
  finally { if (btn.isConnected) { btn.disabled = false; btn.innerHTML = old; } }
}

// ---------- saving ----------
async function save() {
  usePending();
  const front = field('front').value.trim(), back = field('back').value.trim();
  if (!front || !back) {
    toast('Fill in the front and back first', 'error');
    field(front ? 'back' : 'front').focus();
    return;
  }
  try {
    if (Q.dupOk !== front) {
      const { duplicates } = await api('/cards/duplicates?front=' + encodeURIComponent(front));
      if (duplicates.length) {
        showDup(duplicates);
        $('[data-dup-add]', Q.dlg).focus();
        return;
      }
    }
    await api('/cards', { method: 'POST', body: {
      front, back, extra: field('extra').value.trim(), type: field('type').value, tags: Q.tags, ...Q.ctx } });
  } catch (err) { toast(err.message, 'error'); return; }
  Q.dlg.close();
  toast('Card added');
  refreshNav();
  document.dispatchEvent(new CustomEvent('cardadded'));
}

// ---------- ways in: Ctrl/Cmd+K anywhere, and the sidebar button ----------
document.addEventListener('keydown', e => {
  if (!(e.ctrlKey || e.metaKey) || e.altKey || e.shiftKey || e.isComposing) return;
  if (e.key?.toLowerCase() !== 'k' && e.code !== 'KeyK') return;
  // On a Mac, Ctrl+K in a text box deletes to the end of the line: leave that alone (⌘K still works there).
  if (MAC && e.ctrlKey && !e.metaKey && editable(e.target)) return;
  if (document.querySelector('dialog[open]:not(#quick-card)')) return;  // another dialog is waiting for an answer
  e.preventDefault();
  Q.grabbed = null;
  openQuickAdd();
}, true);

const navBtn = document.getElementById('nav-quick-card');
if (navBtn) {
  navBtn.title = `New flashcard (${QUICK_KEY})`;
  navBtn.setAttribute('aria-label', 'New flashcard');
  navBtn.querySelector('kbd').textContent = QUICK_KEY;
  // Remember the selection and focus before the click takes them away.
  navBtn.addEventListener('pointerdown', () => { Q.grabbed = { text: selectedText(), focus: document.activeElement }; });
  navBtn.addEventListener('click', e => {
    e.preventDefault();
    openQuickAdd(Q.grabbed?.text ?? selectedText());
  });
}
