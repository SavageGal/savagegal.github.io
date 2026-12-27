// What a reader has done in the lessons, kept in this browser only and never sent anywhere. Private windows may refuse to
// store it, or its storage may be full. Then `kept` holds it until the page is left.
const progress = {
  KEY: 'shef-os-progress-v1',
  all() { if (this.kept) return this.kept; try { return JSON.parse(localStorage.getItem(this.KEY)) || {}; } catch { return {}; } },
  put(all) { try { if (Object.keys(all).length) localStorage.setItem(this.KEY, JSON.stringify(all)); else localStorage.removeItem(this.KEY); this.kept = null; } catch { this.kept = all; } },
  of(lesson) { return this.all()[lesson] || {}; },
  set(lesson, state) { const all = this.all(); all[lesson] = state; this.put(all); },
  clear(lessons) { const all = this.all(); for (const l of lessons) delete all[l]; this.put(all); }
};
{
  addEventListener('load', () => setTimeout(() => document.documentElement.classList.add('opened'), 300));

  document.documentElement.classList.add('js');

  // The search: a button in the bar at the top, "/" or Ctrl+K (Command+K on a Mac). Its window and its index load at the first use.
  const look = document.createElement('button'), search = () => import('./search.js').then(m => m.open());
  look.type = 'button'; look.className = 'look'; look.setAttribute('aria-label', 'Search'); look.title = 'Search ( / )';
  look.innerHTML = '<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><circle cx="10.5" cy="10.5" r="6.5"/><path d="m15.5 15.5 5 5"/></svg><span>Search</span>';
  look.onclick = search; document.querySelector('.bar nav')?.append(look);
  document.addEventListener('keydown', e => {
    const slash = e.key === '/' && !e.ctrlKey && !e.metaKey && !e.altKey && !e.target.closest?.('input, select, textarea, [contenteditable]'), k = e.key.toLowerCase() === 'k' && (e.ctrlKey || e.metaKey) && !e.shiftKey && !e.altKey;
    if ((slash || k) && !document.querySelector('dialog[open]:not(#search)')) { e.preventDefault(); search(); } });

  // On a small window the list of what a page holds is a bar at the top. It starts folded, and folds again after a choice, a press
  // somewhere else, or Escape.
  const list = document.querySelector('.toc details'), small = matchMedia('(max-width:960px)');
  if (list) {
    const fit = () => { list.open = !small.matches; }, fold = () => { if (small.matches) list.open = false; };
    fit(); small.addEventListener('change', fit);
    document.addEventListener('click', e => { if (!list.contains(e.target) || e.target.closest('a')) fold(); });
    document.addEventListener('keydown', e => { if (e.key === 'Escape' && small.matches && list.open) { fold(); list.querySelector('summary').focus(); } });
  }

  // A number behind some words stands for their source. A press or a mouse on it shows the entry of the list at the end in place.
  let shown = null, wait;
  const hide = back => { clearTimeout(wait); if (!shown) return; const { a, box } = shown; shown = null; box.remove(); a.parentNode.classList.remove('shown'); a.removeAttribute('aria-expanded'); if (back) a.focus(); };
  const show = (a, fixed) => { clearTimeout(wait); if (shown?.a === a) { shown.fixed ||= fixed; return; } hide();
    const entry = document.getElementById(a.hash.slice(1)), box = document.createElement('span'), link = entry.querySelector('a').cloneNode(true), foot = document.createElement('small'), all = document.createElement('a');
    link.target = '_blank'; link.rel = 'noopener'; all.href = a.hash; all.textContent = 'See it in the list'; all.onclick = () => { const d = entry.closest('details'); if (d) d.open = true; hide(); };
    foot.append(entry.querySelector('small')?.textContent || new URL(link.href).host.replace(/^www\./, ''), all);
    box.className = 'source'; box.append(link, foot); a.after(box); a.parentNode.classList.add('shown'); a.setAttribute('aria-expanded', 'true'); shown = { a, box, fixed }; place(); };
  // It stands under its number, or above it near the lower edge, moves with the text and goes when the number leaves the window.
  const place = () => { const { a, box } = shown, at = a.getBoundingClientRect(), { offsetWidth: w, offsetHeight: h } = box, under = at.bottom + 8; if (at.bottom < 0 || at.top > innerHeight) return hide();
    box.style.left = `${Math.max(12, Math.min(at.left - 24, document.documentElement.clientWidth - w - 12))}px`; box.style.top = `${under + h > innerHeight - 8 ? at.top - h - 8 : under}px`; };
  document.addEventListener('click', e => { const a = e.target.closest('.ref'); if (a) { e.preventDefault(); shown?.a === a && shown.fixed ? hide() : show(a, true); } else if (!e.target.closest('.source')) hide(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hide(true); });
  addEventListener('scroll', () => shown && place(), { passive: true });
  if (matchMedia('(hover:hover)').matches) for (const a of document.querySelectorAll('.ref')) {
    a.addEventListener('mouseenter', () => { clearTimeout(wait); wait = setTimeout(() => show(a), 150); });
    a.parentNode.addEventListener('mouseleave', () => { clearTimeout(wait); if (shown && !shown.fixed) wait = setTimeout(() => hide(), 250); });
    a.parentNode.addEventListener('mouseenter', () => { if (shown?.a === a) clearTimeout(wait); });
  }

  // The 3D garage loads only when someone asks for it, and is removed when they leave. Only pages with a button for it have the frame.
  const room = document.getElementById('garage');
  if (room) {
    const enter = () => {
      const f = document.createElement('iframe'); f.src = 'garage/index.html'; f.title = 'The garage in 3D';
      room.append(f); room.showModal(); f.focus();
      // The browser's own back button also leads out of the garage, not off the site.
      history.pushState({ garage: true }, '');
    };
    addEventListener('popstate', () => { if (room.open) room.close(); });
    document.querySelectorAll('[data-garage]').forEach(b => b.addEventListener('click', enter));
    room.querySelector('[data-close]').addEventListener('click', () => room.close());
    room.addEventListener('close', () => { room.querySelector('iframe')?.remove(); if (history.state?.garage) history.back(); });
  }

  // The page of a topic shows how far the reader came: a line under the heading, and a note on each lesson.
  const sum = document.querySelector('[data-progress]');
  if (sum) {
    const cards = [...document.querySelectorAll('[data-lesson]')], line = sum.querySelector('span'), [reset, yes, no] = sum.querySelectorAll('button');
    const draw = () => {
      let done = 0, begun = 0;
      for (const c of cards) {
        const s = progress.of(c.dataset.lesson), known = Object.values(s.cards || {}).filter(x => x === 1).length, asked = Object.keys(s.quiz || {}).length, note = c.querySelector('[data-state]'), { cards: all, questions } = c.dataset;
        if (s.done) done++; if (s.done || known || asked) begun++;
        note.classList.toggle('done', !!s.done);
        note.textContent = s.done ? 'Completed' : known || asked ? `${Math.min(known, all)} of ${all} cards known, ${Math.min(asked, questions)} of ${questions} questions answered` : `${all} flash cards, ${questions} quiz questions`;
      }
      sum.hidden = !begun; line.textContent = `${done} of ${cards.length} lessons completed. Saved in this browser only.`;
      reset.hidden = false; yes.hidden = no.hidden = true;
    };
    const ask = on => { reset.hidden = on; yes.hidden = no.hidden = !on; (on ? no : reset).focus(); };
    reset.onclick = () => ask(true); no.onclick = () => ask(false);
    yes.onclick = () => { progress.clear(cards.map(c => c.dataset.lesson)); draw(); document.querySelector('.lessons a:not([tabindex])').focus(); };
    draw();
    // Coming back from a lesson with the browser's back button shows the page as it was, so it is brought up to date.
    addEventListener('pageshow', e => { if (e.persisted) draw(); });
  }
}
