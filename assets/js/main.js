(function () {
  'use strict';

  /* ---------- мобильное меню ---------- */
  var drawer = document.querySelector('[data-drawer]');
  var openBtn = document.querySelector('[data-open]');
  var closeBtn = document.querySelector('[data-close]');
  var lastFocus = null;

  function openDrawer() {
    if (!drawer) return;
    lastFocus = document.activeElement;
    drawer.setAttribute('data-open', 'true');
    document.body.style.overflow = 'hidden';
    var first = drawer.querySelector('a,button');
    if (first) first.focus();
    document.addEventListener('keydown', onKey);
  }
  function closeDrawer() {
    if (!drawer) return;
    drawer.setAttribute('data-open', 'false');
    document.body.style.overflow = '';
    document.removeEventListener('keydown', onKey);
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }
  function onKey(e) {
    if (e.key === 'Escape') { closeDrawer(); return; }
    if (e.key !== 'Tab' || !drawer) return;
    var f = drawer.querySelectorAll('a,button');
    if (!f.length) return;
    var first = f[0], last = f[f.length - 1];
    if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
    else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
  }
  if (openBtn) openBtn.addEventListener('click', openDrawer);
  if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
  if (drawer) drawer.addEventListener('click', function (e) { if (e.target === drawer) closeDrawer(); });

  /* ---------- конструктор заявки ---------- */
  var form = document.querySelector('[data-calc]');
  if (form) {
    var outSum = form.querySelector('[data-out-sum]');
    var outList = form.querySelector('[data-out-list]');
    var outTxt = form.querySelector('[data-out-txt]');
    var copyBtn = form.querySelector('[data-copy]');
    var copyHint = form.querySelector('[data-hint]');

    function picked(name) {
      var el = form.querySelector('input[name="' + name + '"]:checked');
      return el ? el.value : '';
    }
    function chosen(name) {
      return [].slice.call(form.querySelectorAll('input[name="' + name + '"]:checked')).map(function (i) { return i.value; });
    }

    function build() {
      var car = picked('car');
      var wash = chosen('wash');
      var paint = picked('paint');
      var when = picked('when');
      var lines = [];
      if (car) lines.push('Авто: ' + car);
      if (wash.length) lines.push('Что нужно: ' + wash.join(', '));
      if (paint) lines.push('Покраска: ' + paint);
      if (when) lines.push('Когда: ' + when);

      if (outSum) outSum.textContent = wash.length ? 'Запрос: ' + wash.join(', ').toLowerCase() : 'Выберите, что нужно';
      if (outList) {
        outList.innerHTML = lines.map(function (l) { return '<li>' + l + '</li>'; }).join('');
      }
      if (outTxt) {
        outTxt.textContent = 'Здравствуйте! Хочу записаться.\n' + lines.join('\n');
      }
    }

    form.addEventListener('change', build);
    form.addEventListener('submit', function (e) { e.preventDefault(); });

    if (copyBtn) {
      copyBtn.addEventListener('click', function () {
        var text = outTxt ? outTxt.textContent : '';
        function done() {
          if (copyHint) { copyHint.textContent = 'Скопировано — вставьте в Viber или Telegram'; }
          setTimeout(function () { if (copyHint) copyHint.textContent = ''; }, 3200);
        }
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, fallback);
        } else { fallback(); }
        function fallback() {
          var ta = document.createElement('textarea');
          ta.value = text; document.body.appendChild(ta); ta.select();
          try { document.execCommand('copy'); done(); } catch (err) {}
          document.body.removeChild(ta);
        }
      });
    }
    build();
  }

  /* ---------- появление блоков ---------- */
  var items = [].slice.call(document.querySelectorAll('.js-in'));
  if (items.length && 'IntersectionObserver' in window) {
    items.forEach(function (el) { el.style.opacity = '0'; el.style.transform = 'translateY(14px)'; el.style.transition = 'opacity .5s, transform .5s'; });
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (en.isIntersecting) {
          en.target.style.opacity = '1'; en.target.style.transform = 'none';
          io.unobserve(en.target);
        }
      });
    }, { rootMargin: '0px 0px -60px 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ---------- год в подвале ---------- */
  var y = document.getElementById('yr');
  if (y) y.textContent = new Date().getFullYear();
})();
