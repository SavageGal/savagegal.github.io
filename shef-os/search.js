// The search window. site.js loads this file when someone opens the search for the first time. The index is made by Pagefind while
// the site is built, and the browser asks only for the parts of it that a word needs. Nothing that is typed leaves the browser.
const box = document.createElement('dialog'); box.id = 'search'; box.setAttribute('aria-label', 'Search the research');
box.innerHTML = `<form><label for="search-words">Search the research</label><input id="search-words" type="search" autocomplete="off" spellcheck="false" enterkeyhint="search">
<button type="button" class="shut">Close</button>
<p class="picks"><select aria-label="Topic" data-filter="topic"><option value="">All topics</option></select><select aria-label="Kind of page" data-filter="kind"><option value="">All kinds</option></select></p></form>
<p class="told" role="status"></p><ol></ol><button type="button" class="btn more" hidden>Show more</button>`;
document.body.append(box);
const q = s => box.querySelector(s), words = q('input'), picks = [...box.querySelectorAll('select')], told = q('.told'), list = q('ol'), more = q('.more'), HINT = 'Put words in quotation marks to find them side by side, such as "surface code".';
const KEEP = 'shef-os-search', keep = v => { try { if (v === undefined) return JSON.parse(sessionStorage.getItem(KEEP)) || {}; sessionStorage.setItem(KEEP, JSON.stringify(v)); } catch { return {}; } };

let find, hits = [], shown = 0, turn = 0;
const found = () => `${hits.length} page${hits.length > 1 ? 's' : ''} found`;
const ready = async () => { if (find) return find;
  const pf = await import('./pagefind/pagefind.js'); await pf.init();
  const kinds = await pf.filters();
  for (const s of picks) for (const [name, n] of Object.entries(kinds[s.dataset.filter] || {})) if (n) s.append(new Option(name, name));
  const old = keep(); if (!words.value && old.words) { words.value = old.words; words.select(); } for (const s of picks) if (old[s.dataset.filter]) s.value = old[s.dataset.filter];
  return find = pf; };

const make = (tag, text, cls) => { const e = document.createElement(tag); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
// Pagefind marks the words it found and leaves everything else as text.
const said = html => { const p = make('p'); p.innerHTML = html; return p; };
const next = async () => { const mine = turn, part = await Promise.all(hits.slice(shown, shown + 8).map(h => h.data())); if (mine !== turn) return;
  for (const d of part) {
    const li = make('li'), h = make('h3'), a = make('a', d.meta.title), deep = d.sub_results.filter(s => s.anchor).sort((x, y) => y.weighted_locations.reduce((n, l) => n + l.balanced_score, 0) - x.weighted_locations.reduce((n, l) => n + l.balanced_score, 0));
    a.href = d.url; h.append(a); li.append(h, make('small', [d.filters.topic, d.filters.kind].flat().filter(Boolean).join(', ')), said((deep[0] || d).excerpt));
    if (deep.length) { const p = make('p', '', 'deep'); for (const s of deep.slice(0, 3)) { const b = make('a', s.title); b.href = s.url; p.append(b); } li.append(p); }
    list.append(li); }
  shown += part.length; more.hidden = shown >= hits.length; };
const go = async () => { const mine = ++turn, text = words.value.trim(), filters = Object.fromEntries(picks.filter(s => s.value).map(s => [s.dataset.filter, s.value]));
  try { const pf = await ready(); if (mine !== turn) return; keep({ words: text, ...filters });
    if (!text) { list.replaceChildren(); more.hidden = true; told.textContent = HINT; return; }
    const r = await pf.debouncedSearch(text, { filters }, 180); if (!r || mine !== turn) return;
    // Pages with the words side by side come first: "Mark I" would otherwise find every page with "mark" and a word that starts with i.
    const side = /\s/.test(text) && !text.includes('"') ? (await pf.search(`"${text}"`, { filters })).results : []; if (mine !== turn) return;
    hits = [...side, ...r.results.filter(h => !side.some(s => s.id === h.id))]; shown = 0; list.replaceChildren(); more.hidden = true;
    told.textContent = hits.length ? found() : `Nothing found for ${text}. ${Object.keys(filters).length ? 'Try all topics and all kinds of pages.' : 'Try fewer or other words.'}`;
    await next();
  } catch (e) { console.error(e); told.textContent = 'The search did not load. Check the connection, then type again.'; } };

words.addEventListener('input', go); for (const s of picks) s.addEventListener('change', go);
// The button rests until its results are there: a second press would ask for the same ones again.
more.onclick = async () => { const n = shown, mine = turn; more.disabled = true;
  try { await next(); if (mine === turn) { told.textContent = found(); list.children[n]?.querySelector('a').focus(); } }
  catch (e) { console.error(e); if (mine === turn) told.textContent = 'The next results did not load. Check the connection, then press "Show more" again.'; }
  finally { more.disabled = false; } };
q('form').onsubmit = e => { e.preventDefault(); list.querySelector('a')?.focus(); };
q('.shut').onclick = () => box.close();
box.addEventListener('click', e => { if (e.target === box || e.target.closest('ol a')) box.close(); });
export const open = async () => { if (box.open) { words.focus(); words.select(); return; } box.showModal(); words.focus(); told.textContent ||= HINT; if (!find) { await ready().catch(() => {}); go(); } };
