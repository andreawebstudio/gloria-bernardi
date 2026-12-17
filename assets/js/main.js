(() => {
  'use strict';

  // DA CONFIGURARE: URL che riceve le richieste (POST, FormData). Finché è vuoto
  // il modulo non invia nulla: dopo la compilazione lo dice e rimanda a Instagram.
  const FORM_ENDPOINT = '';

  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];

  /* Menu compatto */
  const header = document.getElementById('header');
  const burger = document.querySelector('.burger');
  const menu = document.getElementById('menu');
  const isOpen = () => menu.classList.contains('is-open');
  const setMenu = (open) => {
    burger.setAttribute('aria-expanded', String(open));
    burger.setAttribute('aria-label', open ? 'Chiudi il menu' : 'Apri il menu');
    menu.classList.toggle('is-open', open);
  };
  burger.addEventListener('click', () => setMenu(!isOpen()));
  menu.addEventListener('click', (e) => { if (e.target.closest('a')) setMenu(false); });
  document.addEventListener('click', (e) => { if (isOpen() && !header.contains(e.target)) setMenu(false); });
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && isOpen()) { setMenu(false); burger.focus(); }
  });
  header.addEventListener('focusout', (e) => {
    if (isOpen() && e.relatedTarget && !header.contains(e.relatedTarget)) setMenu(false);
  });

  /* Voce di menu attiva */
  const links = new Map($$('.nav__list a').map((a) => [a.hash.slice(1), a]));
  const spy = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (!en.isIntersecting) return;
      links.forEach((a, id) => {
        if (id === en.target.id) a.setAttribute('aria-current', 'true');
        else a.removeAttribute('aria-current');
      });
    });
  }, { rootMargin: '-45% 0px -54% 0px' });
  $$('main > section').forEach((s) => spy.observe(s));

  /* Comparsa delicata degli elementi sotto la prima schermata */
  const seen = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      if (en.isIntersecting) { en.target.classList.remove('is-waiting'); seen.unobserve(en.target); }
    });
  }, { rootMargin: '0px 0px -6% 0px' });
  $$('.reveal').forEach((el) => {
    if (el.getBoundingClientRect().top > innerHeight) { el.classList.add('is-waiting'); seen.observe(el); }
  });

  /* Effetti di Approccio e Come funziona */
  const live = new IntersectionObserver((entries) => {
    entries.forEach((en) => {
      const replay = en.target.classList.contains('live--replay');
      if (en.isIntersecting) en.target.classList.add('is-live');
      // Rientrando nella sezione la sequenza riparte, ma solo quando è del tutto uscita
      else if (replay && en.intersectionRatio === 0) en.target.classList.remove('is-live');
      if (en.isIntersecting && !replay) live.unobserve(en.target);
    });
  }, { rootMargin: '0px 0px -18% 0px' });
  $$('.live').forEach((el) => live.observe(el));

  const spark = document.createElement('li');
  spark.className = 'steps__spark';
  spark.setAttribute('aria-hidden', 'true');
  document.querySelector('.steps').append(spark);

  const glow = document.querySelector('.section--glow');
  if (matchMedia('(hover: hover) and (prefers-reduced-motion: no-preference)').matches) {
    glow.addEventListener('pointermove', (e) => {
      const r = glow.getBoundingClientRect();
      glow.style.setProperty('--x', (e.clientX - r.left) + 'px');
      glow.style.setProperty('--y', (e.clientY - r.top) + 'px');
      glow.classList.add('is-lit');
    });
    glow.addEventListener('pointerleave', () => glow.classList.remove('is-lit'));
  }

  /* FAQ: tutte chiuse, una risposta aperta alla volta */
  const questions = $$('.faq button');
  questions.forEach((q) => {
    q.setAttribute('aria-expanded', 'false');
    q.addEventListener('click', () => {
      const open = q.getAttribute('aria-expanded') === 'true';
      questions.forEach((o) => o.setAttribute('aria-expanded', String(o === q && !open)));
    });
  });

  /* Modulo */
  const form = document.getElementById('modulo');
  const status = document.getElementById('stato');
  const submit = form.querySelector('[type="submit"]');
  const fields = $$('[data-err]', form);

  const check = (f) => {
    const ok = f.validity.valid && (f.type === 'checkbox' || f.value.trim() !== '');
    if (ok) f.removeAttribute('aria-invalid');
    else f.setAttribute('aria-invalid', 'true');
    document.getElementById('e-' + f.id).textContent = ok ? '' : f.dataset.err;
    return ok;
  };
  fields.forEach((f) => f.addEventListener('input', () => { if (f.hasAttribute('aria-invalid')) check(f); }));

  const say = (text, withLink) => {
    status.textContent = text;
    if (!withLink) return;
    const a = document.createElement('a');
    a.href = 'https://www.instagram.com/gloriabernardi__/';
    a.target = '_blank';
    a.rel = 'noopener';
    a.textContent = 'Scrivimi su Instagram';
    status.append(' ', a, '.');
  };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    say('');
    const wrong = fields.filter((f) => !check(f));
    if (wrong.length) {
      say(wrong.length === 1 ? 'Controlla il campo segnalato.' : 'Controlla i campi segnalati.');
      wrong[0].focus();
      return;
    }
    if (!FORM_ENDPOINT) {
      say('La richiesta non è stata inviata: il modulo non è ancora attivo.', true);
      return;
    }
    submit.disabled = true;
    say('Invio in corso…');
    try {
      const r = await fetch(FORM_ENDPOINT, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(String(r.status));
      form.reset();
      say('Richiesta inviata. Grazie per avermi scritto.');
    } catch {
      say('Non è stato possibile inviare la richiesta. Riprova tra poco oppure contattami direttamente.', true);
    } finally {
      submit.disabled = false;
    }
  });
})();
