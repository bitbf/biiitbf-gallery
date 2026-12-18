/* Lightweight, editable version of BIIITBF. Source data lives in content.js. */
'use strict';

const site = window.portfolio;
const main = document.querySelector('#main');
const dock = document.querySelector('#dock');

function text(value) {
  const entities = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  return String(value ?? '').replace(/[&<>"']/g, c => entities[c]);
}

function image(file, alt = '', priority = false) {
  const src = 'assets/images/' + encodeURIComponent(file);
  const mode = priority ? 'fetchpriority="high"' : 'loading="lazy"';
  return `<img src="${src}" alt="${text(alt)}" decoding="async" ${mode}>`;
}

function external(url, label) {
  if (!/^https?:\/\/|^mailto:/i.test(url)) return text(label);
  return `<a href="${text(url)}" target="_blank" rel="noopener noreferrer">${text(label)}</a>`;
}

const paragraphs = words => words.map(s => `<p>${text(s)}</p>`).join('');
const projectRoute = item => '#/projects/' + encodeURIComponent(item.slug);

function hero(data, detail = false) {
  return `<header class="hero frame${detail ? ' detail-hero' : ''}">
    ${image(data.image, data.title, true)}
    <div class="headline">
      <h1>${text(data.title)}</h1>
      <p class="subtitle">${text(data.sub)}</p>
    </div>
    <p class="note">${text(data.note)}</p>
  </header>`;
}

function projectList(wide = false) {
  const cards = site.projects.map(item => `
    <a class="card" href="${projectRoute(item)}">
      <div class="art">${image(item.image)}</div>
      <div class="card-label">
        <span>${text(item.sub)}</span>
        <h2>${text(item.title)}</h2>
        <span class="more">Explore More <span aria-hidden="true">＋</span></span>
      </div>
    </a>`);
  return `<section class="cards${wide ? ' wide' : ''}" aria-label="系列作品">${cards.join('')}</section>`;
}

function aboutPanel(fullPage = false) {
  const data = fullPage ? site.aboutArt : site.homeAbout;
  return `<section class="frame about${fullPage ? ' bio' : ''}">
    ${image(data.image)}
    <div><span>${text(data.title)}</span><h2>about</h2></div>
    <div class="statement">${paragraphs(data.copy || [data.caption])}</div>
  </section>`;
}

// The five artwork slots follow the order of the original Framer collection.
function projectPage(data) {
  function plate(index, size) {
    const file = data.plates[index];
    if (!file) return '';
    const title = data.title + ' · ' + (index + 1);
    return `<a class="frame plate ${size}" href="assets/images/${encodeURIComponent(file)}"
        title="查看完整图片" target="_blank" rel="noopener">${image(file, title)}</a>`;
  }
  return `<article class="project">
    ${hero(data, true)}
    ${plate(0, 'landscape')}
    <section class="story">${paragraphs(data.intro)}</section>
    ${plate(1, 'tall')}
    <section class="story">${paragraphs(data.story)}</section>
    ${plate(2, 'landscape')}
    ${plate(3, 'panorama')}
    ${plate(4, 'landscape')}
    <section class="closing">${paragraphs(data.ending)}</section>
  </article>`;
}

function notFound() {
  const page = site.notFound;
  return `<header class="frame error-page">
    ${image(page.image, '', true)}
    <div><h1>${text(page.title)}</h1>${paragraphs(page.copy)}
      <a class="button" href="#/">Go Home</a>
    </div>
  </header>`;
}

function renderContact() {
  const data = site.reach;
  const info = [
    ['Email', data.email], ['Rednote', data.rednote], ['Location', data.location]
  ];
  document.querySelector('#reach').innerHTML = `<div class="frame contact">
    ${image(data.image)}
    <div class="contact-inner">
      <h2 id="reach-title">${text(data.title)}</h2>
      <p>${text(data.intro)}</p>
      <div class="glass">
        <h3>${text(data.label)}</h3>
        <dl>${info.map(([key, value]) => `
          <div><dt>${key}</dt><dd>${text(value)}</dd></div>`).join('')}
        </dl>
      </div>
    </div>
  </div>`;
}

const pages = [['/', 'Home'], ['/about', 'About'], ['/projects', 'Projects'], ['/contact-us', 'Contact']];
function navigation(footer = false) {
  return pages.map(([path, label]) => {
    const title = footer && label === 'Contact' ? 'Contact us' : label;
    const count = footer && label === 'Projects' ? `<sup>(${String(site.projects.length).padStart(2, '0')})</sup>` : '';
    return `<a href="#${path}">${title}${count}</a>`;
  }).join('');
}

function renderFooter() {
  const f = site.footer;
  document.querySelector('#footer').innerHTML = `
    <div class="footer-header">
      <div><span>${text(f.title)}</span><h2>${external(f.url, f.email)}</h2></div>
      <div><p>${text(f.note)}</p>
      <small>${text(f.credit)} ${external(f.authorLink, f.studio)}</small></div>
    </div>
    <nav aria-label="页尾导航">${navigation(true)}</nav>
    <div class="social">Social Media
      <div>${Object.entries(f.social).map(([name, url]) => external(url, name)).join('')}</div>
    </div>
    <div class="sign-off"><strong>${text(site.brand)}</strong><small>${text(f.copyright)}</small></div>`;
}

function toggleMenu(show) {
  dock.classList.toggle('expanded', show);
  const button = dock.querySelector('button');
  button.setAttribute('aria-expanded', String(show));
  button.textContent = show ? 'Close' : 'Menu';
}

function initNavigation() {
  dock.innerHTML = `
    <a class="portrait" href="#/" aria-label="返回首页">${image(site.portrait, '', true)}</a>
    <div class="tabs" id="tabs">${navigation()}</div>
    <button class="button" aria-controls="tabs" aria-expanded="false" type="button">Menu</button>`;
  dock.querySelector('button').addEventListener('click', () => toggleMenu(!dock.classList.contains('expanded')));
  document.addEventListener('click', event => {
    if (!event.target.closest('.dock button')) toggleMenu(false);
    const link = event.target.closest('a');
    if (link && link.hash === (location.hash || '#/') && !event.ctrlKey && !event.metaKey) {
      window.scrollTo({top: 0, behavior: 'instant'});
    }
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape' && dock.classList.contains('expanded')) {
      toggleMenu(false);
      dock.querySelector('button').focus();
    }
  });
}

function render() {
  const route = location.hash.slice(1) || '/';
  const item = site.projects.find(p => projectRoute(p) === location.hash);
  main.dataset.page = route === '/' ? 'home' : route.slice(1);
  const routes = {
    '/': () => hero(site.home) + projectList() + aboutPanel(),
    '/about': () => hero(site.about) + aboutPanel(true),
    '/projects': () => hero(site.gallery) + projectList(true),
    '/contact-us': () => hero(site.contact)
  };
  if (item) main.innerHTML = projectPage(item);
  else if (Object.hasOwn(routes, route)) main.innerHTML = routes[route]();
  else main.innerHTML = notFound();
  document.title = (route === '/' ? '' : main.querySelector('h1').textContent + ' · ') + site.brand;
  document.querySelectorAll('nav a').forEach(a => {
    if (a.hash === '#' + route) a.setAttribute('aria-current', 'page');
    else a.removeAttribute('aria-current');
  });
  toggleMenu(false);
  window.scrollTo(0, 0);
  window.mountCoverEffect(main.querySelector('.hero, .error-page'));
}

document.querySelector('.skip').addEventListener('click', event => {
  event.preventDefault();
  main.focus();
});
renderContact();
renderFooter();
initNavigation();
render();
window.addEventListener('hashchange', () => {
  render();
  main.focus({preventScroll: true});
});
