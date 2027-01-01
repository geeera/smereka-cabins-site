import './style.css';
import { quote, toDateField } from './booking/quote';
import { cabins } from './content/cabins';
import { copy, countNights, formatPrice } from './content/copy';
import type { Locale } from './content/locale';

const locale: Locale = document.documentElement.lang === 'uk' ? 'uk' : 'en';
const t = copy[locale];

function requireElement<T extends HTMLElement>(id: string, type: new () => T): T {
  const element = document.getElementById(id);
  if (!(element instanceof type)) throw new Error(`Missing element #${id}`);
  return element;
}

/** Publishes the scroll progress as a CSS variable. The animation itself lives in the stylesheet. */
function animateOnScroll(): void {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const build = requireElement('build', HTMLElement);
  let isScheduled = false;

  function update(): void {
    isScheduled = false;
    const { top, height } = build.getBoundingClientRect();
    const progress = Math.min(1, Math.max(0, -top / (height - innerHeight)));
    build.style.setProperty('--progress', progress.toFixed(4));
    document.documentElement.style.setProperty('--scroll', String(Math.min(scrollY, innerHeight * 1.2)));
  }
  function schedule(): void {
    if (isScheduled) return;
    isScheduled = true;
    requestAnimationFrame(update);
  }

  document.documentElement.classList.add('animated');
  addEventListener('scroll', schedule, { passive: true });
  addEventListener('resize', schedule);
  update();
}

function setUpBooking(): void {
  const cabinField = requireElement('cabin', HTMLSelectElement);
  const arrival = requireElement('arrival', HTMLInputElement);
  const departure = requireElement('departure', HTMLInputElement);
  const guests = requireElement('guests', HTMLInputElement);
  const output = requireElement('quote', HTMLOutputElement);
  const send = requireElement('send', HTMLButtonElement);

  function update(): void {
    const cabin = cabins.find(({ id }) => id === cabinField.value) ?? cabins[0];
    guests.max = String(cabin.sleeps);
    const today = toDateField(new Date());
    arrival.min = today;
    departure.min = arrival.value || today;
    const result = quote({ cabin, arrival: arrival.value, departure: departure.value, guests: guests.valueAsNumber }, today);
    send.disabled = !result.isValid;
    output.textContent = result.isValid
      ? `${countNights(locale, result.nights)}, ₴${formatPrice(locale, result.total)}`
      : t.errors[result.error];
  }

  for (const field of [cabinField, arrival, departure, guests]) field.addEventListener('input', update);
  for (const link of document.querySelectorAll<HTMLAnchorElement>('[data-cabin]')) {
    link.addEventListener('click', () => {
      cabinField.value = link.dataset['cabin'] ?? cabins[0].id;
      update();
    });
  }
  send.addEventListener('click', () => {
    output.textContent = t.done;
    send.disabled = true;
  });

  const inTwoWeeks = new Date();
  inTwoWeeks.setDate(inTwoWeeks.getDate() + 14);
  arrival.value = toDateField(inTwoWeeks);
  inTwoWeeks.setDate(inTwoWeeks.getDate() + 3);
  departure.value = toDateField(inTwoWeeks);
  update();
}

animateOnScroll();
setUpBooking();
