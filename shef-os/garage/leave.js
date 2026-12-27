// The way out of the garage. The page around this frame has a button that closes it, and Escape presses that button,
// also while the garage is still loading.
const leave = () => { try { parent.document.querySelector('#garage [data-close]').click(); } catch { history.back(); } };
addEventListener('keydown', e => { if (e.key === 'Escape') leave(); });
