import { cabins } from '../content/cabins';
import { type Copy, copy, fillIn, formatPrice } from '../content/copy';
import { type Locale, LOCALES } from '../content/locale';
import { cabinMarkup } from '../illustration/cabin';
import { createRandom, forestPath, ridgePath } from '../illustration/forest';

const WIDTH = 1_600;
const HEIGHT = 900;

const escapeHtml = (text: string): string =>
  text.replace(/[&<>"']/g, (symbol) => `&#${symbol.charCodeAt(0)};`);

const CABIN_SIZES = {
  kedr: { half: 2.5, height: 5.2, length: 4.4, frames: 4 },
  yalyna: { half: 2.9, height: 6.2, length: 6, frames: 5 },
  buk: { half: 3.2, height: 6.4, length: 8, frames: 6 },
} as const;
const BUILD_SIZE = { half: 3.1, height: 7, length: 7.4, frames: 5 } as const;

function heroScene(): string {
  const layer = (speed: number, content: string): string => `<g class="layer" style="--speed:${speed}">${content}</g>`;
  const near = { width: WIDTH, baseline: 800, amplitude: 34, seed: 4.2 };
  const random = createRandom(77);
  const snow = Array.from({ length: 70 }, () =>
    `<circle cx="${Math.round(random() * WIDTH)}" cy="${Math.round(random() * HEIGHT)}" r="${(1.5 + random() * 3).toFixed(1)}"/>`).join('');
  return `<svg class="scene" viewBox="0 0 ${WIDTH} ${HEIGHT}" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
    <defs><linearGradient id="mist" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#fff" stop-opacity=".95"/></linearGradient></defs>
    ${layer(0.5, `<circle cx="1190" cy="215" r="74" fill="#fff6dc"/>`)}
    ${layer(0.42, `<path fill="#a5cfdc" d="${ridgePath({ width: WIDTH, baseline: 430, amplitude: 110, seed: 1.1 }, HEIGHT)}"/><rect y="400" width="${WIDTH}" height="260" fill="url(#mist)"/>`)}
    ${layer(0.3, `<path fill="#6fa9b4" d="${ridgePath({ width: WIDTH, baseline: 540, amplitude: 80, seed: 2.7 }, HEIGHT)}${forestPath({ width: WIDTH, baseline: 540, amplitude: 80, seed: 2.7, trees: 130, treeHeight: [18, 42] })}"/><rect y="500" width="${WIDTH}" height="230" fill="url(#mist)"/>`)}
    ${layer(0.16, `<path fill="#2f7377" d="${ridgePath({ width: WIDTH, baseline: 680, amplitude: 52, seed: 3.4 }, HEIGHT)}${forestPath({ width: WIDTH, baseline: 680, amplitude: 52, seed: 3.4, trees: 85, treeHeight: [50, 120] })}"/><rect y="640" width="${WIDTH}" height="190" fill="url(#mist)"/>`)}
    ${layer(0, `<path fill="#0f3f3d" d="${forestPath({ ...near, trees: 44, treeHeight: [130, 330], clearing: [0.5, 0.86] })}"/>
      <path fill="#fff" d="${ridgePath(near, HEIGHT)}"/>
      <svg x="890" y="520" width="480" height="300" viewBox="0 0 760 450">${cabinMarkup(CABIN_SIZES.yalyna)}</svg>
      <path fill="#fff" d="M840 ${HEIGHT}C880 790 1010 782 1120 788S1400 782 1470 ${HEIGHT}Z"/>`)}
    <g class="snow" fill="#fff">${snow}</g>
  </svg>`;
}

const buildSection = (t: Copy): string => `<section id="build" class="build">
  <div class="stage">
    <h2>${escapeHtml(t.buildTitle)}</h2>
    <svg viewBox="30 -50 560 500" aria-hidden="true"><ellipse cx="330" cy="425" rx="330" ry="22" fill="#0b302f"/>${cabinMarkup(BUILD_SIZE)}</svg>
    <ol>${t.buildSteps.map(([title, text], index) => `<li style="--step:${index}"><h3>${escapeHtml(title)}</h3><p>${escapeHtml(text)}</p></li>`).join('')}</ol>
  </div>
</section>`;

const cabinsSection = (t: Copy, locale: Locale): string => `<section id="cabins" class="cabins">
  <h2>${escapeHtml(t.cabinsTitle)}</h2>
  ${cabins.map((cabin) => `<article>
    <svg viewBox="30 10 600 430" aria-hidden="true">${cabinMarkup(CABIN_SIZES[cabin.id as keyof typeof CABIN_SIZES])}</svg>
    <div><h3>${escapeHtml(cabin.name)}</h3><p>${escapeHtml(cabin.description[locale])}</p>
    <p class="facts">${escapeHtml(t.sleeps)} ${cabin.sleeps}, ${escapeHtml(fillIn(t.perNight, { price: formatPrice(locale, cabin.weekdayPrice) }))}</p>
    <a class="button" href="#book" data-cabin="${cabin.id}">${escapeHtml(fillIn(t.choose, { name: cabin.name }))}</a></div>
  </article>`).join('')}
</section>`;

const bookSection = (t: Copy): string => `<section id="book" class="book">
  <h2>${escapeHtml(t.bookTitle)}</h2>
  <div class="fields" role="form" aria-label="${escapeHtml(t.navBook)}">
    <label>${escapeHtml(t.cabin)}<select id="cabin">${cabins.map(({ id, name }) => `<option value="${id}">${escapeHtml(name)}</option>`).join('')}</select></label>
    <label>${escapeHtml(t.arrival)}<input id="arrival" type="date" /></label>
    <label>${escapeHtml(t.departure)}<input id="departure" type="date" /></label>
    <label>${escapeHtml(t.guests)}<input id="guests" type="number" min="1" max="6" value="2" inputmode="numeric" /></label>
  </div>
  <div class="total"><output id="quote" aria-live="polite">${escapeHtml(t.errors.missingDates)}</output><button id="send" class="button" type="button" disabled>${escapeHtml(t.action)}</button></div>
</section>`;

/** Renders a whole page at build time, so it reads well without JavaScript. */
export function renderPage(locale: Locale): { head: string; body: string } {
  const t = copy[locale];
  const other = LOCALES.find((candidate) => candidate !== locale) ?? locale;
  const otherHref = locale === 'en' ? 'uk/index.html' : '../index.html';
  return {
    head: `<title>${escapeHtml(t.title)}</title>
  <meta name="description" content="${escapeHtml(t.description)}" />
  <meta name="robots" content="noindex" />
  <link vite-ignore rel="alternate" hreflang="${other}" href="${otherHref}" />`,
    body: `<p class="notice">${escapeHtml(t.notice)}</p>
  <header class="hero">
    ${heroScene()}
    <nav><a class="brand" href="#top">Smereka</a><a href="#cabins">${escapeHtml(t.navCabins)}</a><a href="#build">${escapeHtml(t.navBuild)}</a><a href="${otherHref}" lang="${other}" hreflang="${other}">${escapeHtml(t.otherLanguage)}</a></nav>
    <div class="pitch"><h1>${escapeHtml(t.heroTitle)}</h1><p>${escapeHtml(t.heroText)}</p><a class="button" href="#book">${escapeHtml(t.heroAction)}</a></div>
  </header>
  <main>${buildSection(t)}${cabinsSection(t, locale)}${bookSection(t)}</main>
  <footer><span class="brand">Smereka</span><p>${escapeHtml(t.footer)}</p></footer>`,
  };
}
