// The interactive parts of a lesson: timelines, flow charts, diagrams, flash cards and the quiz. The first three follow
// tools/lesson-page/page.js, which the single-file lessons carry. The cards and the quiz also remember what a reader did.
// If page.js changes, build.js stops and says so: bring the change here. Loaded after site.js.
{
  const $$ = (s, e = document) => [...e.querySelectorAll(s)], el = (t, c, x) => { const e = document.createElement(t); if (c) e.className = c; if (x != null) e.textContent = x; return e; };
  const DATA = JSON.parse(document.getElementById('lesson-data').textContent), lesson = document.querySelector('.lesson'), id = lesson.dataset.lesson;
  // What this browser remembers about the lesson. A card or a question is known by its own words, so a changed one starts afresh.
  const key = s => { let h = 5381; for (const c of s) h = (h * 33 ^ c.codePointAt()) >>> 0; return h.toString(36); };
  const saved = () => { const s = progress.of(id); return { cards: {}, quiz: {}, ...s }; };
  const save = change => { const s = saved(); change(s); progress.set(id, s); };

  // Timelines: buttons and arrow keys
  const move = (t, d) => t.scrollBy({ left: d * (t.children[1] ? t.children[1].offsetLeft - t.children[0].offsetLeft : 300) });
  $$('[data-move]').forEach(b => { b.onclick = () => move(document.getElementById(b.dataset.for), +b.dataset.move); });
  $$('.tl').forEach(t => { t.onkeydown = e => { if (e.target === t && /^Arrow(Left|Right)$/.test(e.key)) { e.preventDefault(); move(t, e.key === 'ArrowRight' ? 1 : -1); } }; });

  // Flow charts: choosing an answer fades the other paths
  $$('.fork').forEach(f => { const all = [...f.children].map(d => d.children[0]); all.forEach(b => { b.onclick = () => {
    const on = b.getAttribute('aria-pressed') !== 'true'; all.forEach(x => { x.setAttribute('aria-pressed', on && x === b); x.parentNode.classList.toggle('off', on && x !== b); }); }; }); });

  // Diagrams
  $$('[data-diagram]').forEach(d => { const D = DATA[d.id], box = d.querySelector('.part');
    const show = i => { box.replaceChildren(el('h3', '', D[i][0]), el('p', '', D[i][1])); $$('[data-i]', d).forEach(b => b.setAttribute('aria-pressed', b.dataset.i == i)); };
    $$('[data-i]', d).forEach(b => { b.onclick = () => show(b.dataset.i); }); show(0); });

  // Flash cards. "I know it" is remembered, and those cards stay out of the pile until someone shuffles and restarts.
  $$('[data-cards]').forEach(w => {
    const C = DATA[w.id], q = s => w.querySelector(s), names = [...new Set(C.map(c => c[0]).filter(Boolean))], groups = names.length > 1 && names.length < 7 ? ['All', ...names] : [];
    let g = 'All', pile = [], total = 0, back = false;
    const mark = (c, known) => save(s => { s.cards[key(c[1])] = known; });
    const show = () => { const c = pile[0], k = q('.card');
      q('.decks').replaceChildren(...groups.map(n => { const b = el('button', '', n); b.setAttribute('aria-pressed', n === g); b.onclick = () => { g = n; deal(); $$('.decks button', w)[groups.indexOf(n)].focus(); }; return b; }));
      k.className = 'card' + (back ? ' back' : ''); k.replaceChildren();
      if (c && c[4] && !back) { const i = el('img'); i.src = c[4]; i.alt = c[5]; k.append(i); }
      k.append(el('span', '', c ? c[back ? 2 : 1] : 'You know all of these. Shuffle and restart to go again.'));
      const f = q('.from'); f.replaceChildren();
      if (c && back && c[3]) { const a = el('a', '', 'Source: ' + new URL(c[3]).hostname.replace(/^www\./, '')); a.href = c[3]; a.target = '_blank'; a.rel = 'noopener'; f.append(a); }
      q('.again').disabled = q('.know').disabled = !c;
      q('.prog').textContent = `${total - pile.length} of ${total} known. Press the card to turn it over. Cards you mark “Again” come back.`; };
    const deal = () => { const s = saved(), mine = C.filter(c => g === 'All' || c[0] === g); total = mine.length; pile = mine.filter(c => s.cards[key(c[1])] !== 1);
      for (let i = pile.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pile[i], pile[j]] = [pile[j], pile[i]]; }
      back = false; show(); };
    q('.card').onclick = () => { if (pile.length) { back = !back; show(); } };
    q('.know').onclick = () => { mark(pile.shift(), 1); back = false; show(); };
    q('.again').onclick = () => { const c = pile.shift(); mark(c, 0); pile.push(c); back = false; show(); };
    q('.shuf').onclick = () => { save(s => { for (const c of C) if (g === 'All' || c[0] === g) delete s.cards[key(c[1])]; }); deal(); };
    deal(); });

  // The quiz. Answers stay until someone starts it again. When the last question is answered, the lesson counts as done.
  const done = lesson.querySelector('[data-done]'), say = lesson.querySelector('[data-say]');
  const tell = () => { const on = !!saved().done; done.setAttribute('aria-pressed', on); done.textContent = on ? 'Done' : 'Mark this lesson as done'; say.textContent = on ? 'This lesson counts as completed. Press again to undo.' : 'Answering the whole quiz does this too.'; };
  done.onclick = () => { save(s => { if (s.done) delete s.done; else s.done = true; }); tell(); };
  $$('[data-quiz]').forEach(z => {
    const A = DATA[z.id], score = z.parentNode.querySelector('.score'), restart = z.parentNode.querySelector('[data-restart]'), first = score.textContent, fields = $$('fieldset', z);
    const ask = f => key(f.querySelector('legend').textContent), text = b => b.dataset.text ??= b.textContent;
    const draw = () => { const s = saved().quiz; let right = 0, n = 0;
      fields.forEach((f, i) => { const all = $$('button', f), mine = all.findIndex(b => key(text(b)) === s[ask(f)]), open = mine < 0; if (!open) { n++; if (mine === A[i]) right++; }
        all.forEach((b, j) => { b.disabled = !open; b.className = open ? '' : j === A[i] ? 'ok' : j === mine ? 'no' : ''; b.textContent = text(b) + (!open && j === A[i] ? ' (right answer)' : ''); });
        f.querySelector('.why').hidden = open; });
      score.textContent = n ? `${right} right out of ${n} answered.` : first; restart.hidden = !n; return n; };
    z.onclick = e => { const b = e.target.closest('button'); if (!b || b.disabled) return; const f = b.closest('fieldset'); save(s => { s.quiz[ask(f)] = key(text(b)); });
      if (draw() === fields.length) { save(s => { s.done = true; }); tell(); } };
    restart.onclick = () => { save(s => { s.quiz = {}; }); draw(); fields[0].querySelector('button').focus(); };
    draw(); });
  tell();

  // The list of parts folds on a small window, and closes after a choice there.
  const parts = document.querySelector('.parts');
  if (parts) { const small = matchMedia('(max-width:960px)'), fit = () => { parts.open = !small.matches; }; fit(); small.addEventListener('change', fit);
    parts.addEventListener('click', e => { if (small.matches && e.target.closest('a')) parts.open = false; }); }
}
