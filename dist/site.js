const categories = document.querySelector('.category-nav');
const pages = document.querySelector('.menu-pages');
const links = Array.from(categories.querySelectorAll('a'));
const panels = links.map(link => document.getElementById(link.hash.slice(1)));

function indexForHash() {
  return links.findIndex(link => link.hash === window.location.hash);
}

function selectCategory(index) {
  links.forEach((link, i) => {
    const selected = i === index;
    link.setAttribute('aria-selected', String(selected));
    link.tabIndex = selected ? 0 : -1;
    panels[i].hidden = !selected;
    if (!selected) panels[i].querySelector('.original').open = false;
  });
}

function choose(index) {
  selectCategory(index);
  const hash = links[index].hash;
  if (window.location.hash !== hash) history.pushState(null, '', hash);
}

categories.setAttribute('role', 'tablist');
const narrow = window.matchMedia('(max-width: 700px)');
function updateOrientation() {
  categories.setAttribute('aria-orientation', narrow.matches ? 'horizontal' : 'vertical');
}
updateOrientation();
narrow.addEventListener('change', updateOrientation);

links.forEach((link, index) => {
  const panel = panels[index];
  link.setAttribute('role', 'tab');
  link.setAttribute('aria-controls', panel.id);
  panel.setAttribute('role', 'tabpanel');
  panel.setAttribute('aria-labelledby', link.id);
  panel.tabIndex = 0;
  link.addEventListener('click', event => {
    if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    choose(index);
  });
});
categories.addEventListener('keydown', event => {
  const index = links.indexOf(event.target);
  if (index < 0) return;
  const last = links.length - 1;
  const next = (index + 1) % links.length;
  const previous = (index + last) % links.length;
  const destinations = { ArrowDown: next, ArrowRight: next, ArrowUp: previous, ArrowLeft: previous, Home: 0, End: last };
  if (!Object.hasOwn(destinations, event.key)) return;
  event.preventDefault();
  const target = destinations[event.key];
  choose(target);
  links[target].focus({ preventScroll: true });
});
selectCategory(Math.max(0, indexForHash()));
pages.classList.add('enhanced');
window.addEventListener('hashchange', () => {
  const index = indexForHash();
  if (index >= 0) selectCategory(index);
});

for (const details of document.querySelectorAll('.original')) {
  const summary = details.querySelector('summary');
  const button = details.querySelector('.fold');
  button.hidden = false;
  function fold() {
    details.open = false;
    summary.focus();
  }
  button.addEventListener('click', fold);
  details.addEventListener('keydown', event => {
    if (event.key === 'Escape' && details.open) {
      event.preventDefault();
      fold();
    }
  });
}
