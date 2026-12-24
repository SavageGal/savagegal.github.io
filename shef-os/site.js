{
  // One-page preview: show the page that holds the element named in the address.
  const pages = [...document.querySelectorAll('[data-page]')];
  const show = () => {
    const el = document.getElementById(decodeURIComponent(location.hash.slice(1))) || pages[0];
    const page = el.closest('[data-page]') || pages[0];
    pages.forEach(p => { p.hidden = p !== page; if (p !== page) p.querySelectorAll('video').forEach(v => v.pause()); });
    el === page ? scrollTo(0, 0) : el.scrollIntoView();
  };
  if (pages.length) { addEventListener('hashchange', show); show(); }

  addEventListener('load', () => setTimeout(() => document.documentElement.classList.add('opened'), 300));

  // The contents list starts folded on small screens.
  if (matchMedia('(max-width:960px)').matches) document.querySelectorAll('aside details').forEach(d => { d.open = false; });

  // The 3D garage loads only when someone asks for it, and is removed when they leave.
  const room = document.getElementById('garage');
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
