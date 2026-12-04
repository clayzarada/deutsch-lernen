// Pronunciation with the computer's own German voice: instant, free, offline, no setup.
//
// The window's Web Speech voices come first (Edge on Windows has Microsoft's natural online voices; a Mac has Anna and
// any Premium/Enhanced voices the learner downloaded). If the window has no German voice, or it fails, the server
// renders the clip with the operating system's voice instead (macOS `say`, Windows System.Speech): /api/voice/local.
// Only one thing speaks at a time; the button that started it shows a playing state and stops it when clicked again.

const synth = typeof window !== 'undefined' && window.speechSynthesis ? window.speechSynthesis : null;
const isGerman = v => /^de([-_]|$)/i.test(v.lang || '');
const NOVELTY = /^(eddy|flo|grandma|grandpa|reed|rocko|sandy|shelley)\b/i;
const MAC_GOOD = ['anna', 'petra', 'markus', 'yannick', 'helena', 'martin'];
export const RATES = { normal: 0.95, slow: 0.7 };

export function germanVoices() {
  if (!synth) return [];
  try { return synth.getVoices().filter(isGerman); } catch { return []; }
}

/** Higher is better. Microsoft natural (Edge online) > Premium > Enhanced > other Microsoft/Google > Anna & co. */
export function voiceScore(v) {
  const n = v.name || '';
  if (NOVELTY.test(n)) return 0;
  let s = 10;
  if (/microsoft/i.test(n) && /natural/i.test(n)) s = 100 + (/katja|conrad/i.test(n) ? 3 : /amala|killian|seraphina|florian/i.test(n) ? 2 : 0);
  else if (/premium/i.test(n)) s = 90;
  else if (/enhanced|erweitert|verbessert/i.test(n)) s = 80;
  else if (/microsoft/i.test(n)) s = 60;
  else if (/google/i.test(n)) s = 55;
  const base = n.split(' (')[0].trim().toLowerCase();
  if (MAC_GOOD.includes(base)) s += 6 - MAC_GOOD.indexOf(base);
  if (/^de[-_]de$/i.test(v.lang)) s += 1;
  return s;
}

export function sortedVoices() {
  return germanVoices().sort((a, b) => voiceScore(b) - voiceScore(a) || a.name.localeCompare(b.name));
}

/** The chosen voice if it's there, else the best German one, else null. */
export function bestVoice(name = '') {
  const vs = sortedVoices();
  return (name && vs.find(v => v.name === name)) || vs[0] || null;
}

let ready = null;
/** Resolves with the German voices once the list has loaded (it arrives asynchronously; may stay empty). */
export function voicesReady(wait = 1500) {
  if (!synth) return Promise.resolve([]);
  if (germanVoices().length) return Promise.resolve(germanVoices());
  if (!ready) {
    ready = new Promise(resolve => {
      const t0 = Date.now();
      const finish = () => { clearInterval(poll); synth.removeEventListener?.('voiceschanged', check); ready = null; resolve(germanVoices()); };
      const check = () => { if (germanVoices().length || Date.now() - t0 > wait) finish(); };
      const poll = setInterval(check, 150);
      synth.addEventListener?.('voiceschanged', check);
    });
  }
  return ready;
}
if (synth) { try { synth.getVoices(); } catch { /* starts the load */ } }

/** Short enough pieces that Chrome doesn't cut the voice off (it stops long utterances after ~15 seconds). */
export function splitText(text, max = 180) {
  const clean = String(text).replace(/…|\.\.\./g, ' ').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean ? [clean] : [];
  const out = [];
  for (const sent of clean.split(/(?<=[.!?;:])\s+/)) {
    if (sent.length <= max) { out.push(sent); continue; }
    let cur = '';
    for (const part of sent.split(/(?<=,)\s+|\s+(?=–|-\s)/)) {
      if (cur && (cur + ' ' + part).length > max) { out.push(cur); cur = part; } else cur = cur ? cur + ' ' + part : part;
    }
    while (cur.length > max) {  // one very long run without commas: cut at a space
      const i = cur.lastIndexOf(' ', max);
      out.push(cur.slice(0, i > 0 ? i : max)); cur = cur.slice(i > 0 ? i + 1 : max);
    }
    if (cur) out.push(cur);
  }
  return out;
}

// ---------- one playback at a time ----------
let cur = null;  // { id, btn, audio, keep, done }
let nextId = 0;
const held = new Set();  // utterances stay referenced until they end (Chrome drops the callbacks of collected ones)

function begin(btn) {
  stop();
  cur = { id: ++nextId, btn, audio: null, keep: null, done: null };
  btn?.classList.add('playing');
  btn?.setAttribute('aria-pressed', 'true');
  return cur;
}

function end(p) {
  if (!p || cur !== p) return;
  clearInterval(p.keep);
  p.btn?.classList.remove('playing');
  p.btn?.removeAttribute('aria-pressed');
  cur = null;
  p.done?.();
}

/** Stops whatever is speaking. */
export function stop() {
  const p = cur;
  if (!p) return;
  cur = null;
  clearInterval(p.keep);
  if (synth) { try { synth.cancel(); } catch { /* nothing to cancel */ } }
  if (p.audio) { p.audio.onended = null; p.audio.pause(); }
  p.btn?.classList.remove('playing');
  p.btn?.removeAttribute('aria-pressed');
  p.done?.();
}

export const isPlaying = btn => !!cur && (!btn || cur.btn === btn);

/** Plays an audio URL (a Gemini or server clip) as the current playback. Resolves when it ends or is stopped. */
export function playUrl(url, btn, p = begin(btn)) {
  return new Promise((resolve, reject) => {
    if (cur !== p) return resolve();
    p.done = resolve;
    p.audio = new Audio(url);
    p.audio.onended = () => end(p);
    p.audio.onerror = () => { end(p); reject(new Error('The audio could not be played.')); };
    p.audio.play().catch(err => { if (cur === p) { end(p); reject(err); } });
  });
}

async function serverClip(text, voice, slow) {
  const r = await fetch('/api/voice/local', {
    method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ text: String(text).slice(0, 600), voice, slow }),
  });
  if (!r.ok) {
    let msg = 'No German voice is available on this computer.';
    try { const j = await r.json(); if (typeof j.detail === 'string') msg = j.detail; } catch { /* not json */ }
    throw new Error(msg);
  }
  return URL.createObjectURL(await r.blob());
}

let serverInfo = null;
/** The German voices the server can render with the operating system (asked once, only when needed). */
export function serverVoices() {
  if (!serverInfo) serverInfo = fetch('/api/voice/local').then(r => r.ok ? r.json() : { voices: [] }).catch(() => ({ voices: [] }));
  return serverInfo.then(i => i.voices || []);
}

/** Speaks the pieces with a web voice. Resolves true when done or stopped, false if the voice failed to start. */
function speakWeb(p, pieces, voice, rate) {
  return new Promise(resolve => {
    let i = 0, started = false;
    const fail = () => { clearTimeout(watchdog); clearInterval(p.keep); p.done = null; resolve(false); };
    // If the voice never starts (a broken engine), give up on it and let the server's voice read instead.
    const watchdog = setTimeout(() => { if (!started && cur === p) { try { synth.cancel(); } catch { /* */ } fail(); } }, 6000);
    p.done = () => { clearTimeout(watchdog); resolve(true); };
    // Some engines pause by themselves (Chrome after ~15 s, or when the window is hidden): nudge them on.
    p.keep = setInterval(() => { if (cur === p && synth.paused) synth.resume(); }, 1000);
    const next = () => {
      if (cur !== p) return;
      if (i >= pieces.length) return end(p);
      const u = new SpeechSynthesisUtterance(pieces[i++]);
      u.voice = voice;
      u.lang = voice.lang || 'de-DE';
      u.rate = rate;
      u.onstart = () => { started = true; clearTimeout(watchdog); };
      u.onend = () => { held.delete(u); next(); };
      u.onerror = e => {
        held.delete(u);
        if (cur !== p || e.error === 'interrupted' || e.error === 'canceled') return;
        clearTimeout(watchdog);
        if (!started) fail(); else end(p);
      };
      held.add(u);
      synth.speak(u);
      if (synth.paused) synth.resume();
    };
    try { synth.cancel(); } catch { /* nothing queued */ }
    next();
  });
}

/**
 * Reads German text aloud with the computer's voice. opts: { voice: setting value ('' = best, a web voice name,
 * or 'system:<name>' for the operating system's voice), slow, btn }. Clicking the same button again stops it.
 * Resolves when finished; rejects only when no voice at all could speak it.
 */
export async function speakGerman(text, { voice = '', slow = false, btn = null } = {}) {
  if (btn && isPlaying(btn)) { stop(); return; }
  const pieces = splitText(text);
  if (!pieces.length) return;
  const p = begin(btn);
  const system = voice.startsWith('system:') ? voice.slice(7) : '';
  if (!system && synth) {
    await voicesReady();
    if (cur !== p) return;
    const v = bestVoice(voice);
    if (v) {
      if (await speakWeb(p, pieces, v, slow ? RATES.slow : RATES.normal)) return;
      if (cur !== p) return;
    }
  }
  try {
    const url = await serverClip(text, system, slow);
    if (cur !== p) return;
    await playUrl(url, btn, p);
  } catch (err) {
    end(p);
    throw err;
  }
}
