// What a reader has done in the lessons, kept in this browser only and never sent anywhere. Private windows may refuse to
// store it, and then the lessons work without a memory.
const progress = {
  KEY: 'shef-os-progress-v1',
  all() { try { return JSON.parse(localStorage.getItem(this.KEY)) || {}; } catch { return this.kept || {}; } },
  put(all) { this.kept = all; try { if (Object.keys(all).length) localStorage.setItem(this.KEY, JSON.stringify(all)); else localStorage.removeItem(this.KEY); } catch {} },
  of(lesson) { return this.all()[lesson] || {}; },
  set(lesson, state) { const all = this.all(); all[lesson] = state; this.put(all); },
  clear(lessons) { const all = this.all(); for (const l of lessons) delete all[l]; this.put(all); }
};
{
  addEventListener('load', () => setTimeout(() => document.documentElement.classList.add('opened'), 300));

  document.documentElement.classList.add('js');

  // The contents list starts folded on small screens.
  if (matchMedia('(max-width:960px)').matches) document.querySelectorAll('aside details').forEach(d => { d.open = false; });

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
