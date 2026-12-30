const portraits = Array.from(document.querySelectorAll('.grid a'));
const viewer = document.querySelector('dialog');
const stage = viewer.querySelector('.stage');
const statusLine = viewer.querySelector('.controls span');
let current = 0;
let start = null;

function display() {
  const number = Number(location.hash.slice(1));
  if (!Number.isInteger(number) || number < 1 || number > portraits.length) {
    if (viewer.open) viewer.close();
    return;
  }
  current = number - 1;
  const link = portraits[current];
  const thumb = link.querySelector('img');
  const large = new Image();
  large.alt = thumb.alt;
  large.src = link.href;
  const preview = new Image();
  preview.alt = thumb.alt;
  preview.src = thumb.src;
  stage.replaceChildren(preview);
  large.decode().then(() => {
    if (preview.parentElement === stage) preview.replaceWith(large);
  }).catch(() => { /* Keep the smaller image on slow or unavailable connections. */ });
  statusLine.textContent = String(number).padStart(2,'0') + ' / ' + String(portraits.length).padStart(2,'0');
  if (!viewer.open) viewer.showModal();
}

function step(delta) {
  const n = (current + portraits.length + delta) % portraits.length;
  history.replaceState(history.state, '', '#' + (n + 1));
  display();
}

function closeViewer() {
  if (history.state?.fromGrid) {
    history.back();
  } else {
    history.replaceState(null, '', location.pathname + location.search);
    display();
  }
}

if (typeof viewer.showModal === 'function') {
  portraits.forEach((link, i) => link.addEventListener('click', event => {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0) return;
    event.preventDefault();
    history.pushState({fromGrid:true}, '', '#' + (i + 1));
    display();
  }));
  viewer.querySelector('.prev').addEventListener('click', () => step(-1));
  viewer.querySelector('.next').addEventListener('click', () => step(1));
  viewer.querySelector('.exit').addEventListener('click', closeViewer);
  viewer.addEventListener('cancel', event => {event.preventDefault(); closeViewer()});
  viewer.addEventListener('keydown', event => {
    if (event.key === 'ArrowRight') step(1);
    if (event.key === 'ArrowLeft') step(-1);
  });
  stage.addEventListener('click', event => {if (event.target === stage) closeViewer()});
  stage.addEventListener('touchstart', event => {
    start = event.touches.length === 1 ? event.touches[0] : null;
  }, {passive:true});
  stage.addEventListener('touchcancel', () => {start = null});
  stage.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 40 && Math.abs(dx) > 1.5 * Math.abs(dy)) step(dx > 0 ? -1 : 1);
  }, {passive:true});
  window.addEventListener('hashchange', display);
  display();
}
