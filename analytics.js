/* Movabit – statystyki strony (Google Analytics 4) tylko za zgodą.
   Bez zgody nic nie wczytujemy z Google (podstawowy tryb zgody, nie „advanced”).
   Zgoda w localStorage 'mvb-consent' = 'granted' | 'denied'. Ponowny wybór: window.movabitCookies().
   Do GA trafia adres bez części po „#” (zaproszenia i plany mają tam pseudonim i kod drużyny). */
(function () {
  var GA_ID = 'G-5QNLPGFXBQ';
  var KEY = 'mvb-consent';
  var w = window, d = document;

  function get() { try { return w.localStorage.getItem(KEY); } catch (e) { return null; } }
  function set(v) { try { w.localStorage.setItem(KEY, v); } catch (e) {} }

  function lang() {
    try {
      var q = new URLSearchParams(location.search).get('lang');
      if (q) return q.indexOf('pl') === 0 ? 'pl' : 'en';
      if (location.pathname.indexOf('/pl/') === 0) return 'pl';
      var s = w.localStorage.getItem('ff-lang');
      if (s) return s.indexOf('pl') === 0 ? 'pl' : 'en';
    } catch (e) {}
    return (navigator.language || 'en').toLowerCase().indexOf('pl') === 0 ? 'pl' : 'en';
  }

  var loaded = false;
  function load() {
    if (loaded) return;
    loaded = true;
    w.dataLayer = w.dataLayer || [];
    w.gtag = function () { w.dataLayer.push(arguments); };
    w.gtag('consent', 'default', {
      analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'
    });
    w.gtag('js', new Date());
    w.gtag('config', GA_ID, {
      page_location: location.origin + location.pathname + location.search,
      allow_google_signals: false,
      allow_ad_personalization_signals: false
    });
    var s = d.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtag/js?id=' + GA_ID;
    d.head.appendChild(s);
  }

  // Kliknięcie w Google Play = zdarzenie „play_click” (konwersja strony)
  d.addEventListener('click', function (e) {
    var a = e.target && e.target.closest ? e.target.closest('a[href*="play.google.com"]') : null;
    if (!a || !loaded) return;
    var sec = a.closest('section[id], div[id]');
    w.gtag('event', 'play_click', { link_location: sec ? sec.id : 'page', transport_type: 'beacon' });
  }, true);

  var T = {
    pl: { text: 'Za Twoją zgodą liczymy odwiedziny strony w Google Analytics, żeby wiedzieć, skąd przychodzą ludzie. Bez reklam i bez śledzenia w aplikacji.',
          more: 'Szczegóły', yes: 'Zgadzam się', no: 'Nie, dziękuję', label: 'Zgoda na statystyki' },
    en: { text: 'With your consent we count visits in Google Analytics to learn where people come from. No ads and no tracking in the app.',
          more: 'Details', yes: 'Accept', no: 'No, thanks', label: 'Statistics consent' }
  };

  function banner() {
    if (d.getElementById('mvb-consent')) return;
    var t = T[lang()];
    var css = d.createElement('style');
    css.textContent =
      '#mvb-consent{position:fixed;left:12px;right:12px;bottom:max(12px,env(safe-area-inset-bottom));z-index:90;max-width:560px;margin:0 auto;' +
      'background:#2D2D36;border:1px solid #3A3A45;border-radius:20px;padding:16px 18px;box-shadow:0 12px 40px rgba(0,0,0,.45);' +
      'font-family:"Plus Jakarta Sans",system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;color:#BABABA;font-size:14px;line-height:1.5}' +
      '#mvb-consent p{margin:0 0 12px}#mvb-consent a{color:#D5FF5F}' +
      '#mvb-consent .b{display:flex;gap:10px}#mvb-consent button{flex:1;min-height:44px;border-radius:999px;font:600 15px/1 inherit;font-family:inherit;cursor:pointer}' +
      '#mvb-consent .y{background:#D5FF5F;color:#1E1E25;border:0}#mvb-consent .n{background:transparent;color:#F3F3F3;border:1px solid #5A5A66}' +
      '#mvb-consent button:focus-visible{outline:2px solid #D5FF5F;outline-offset:2px}';
    d.head.appendChild(css);
    var box = d.createElement('div');
    box.id = 'mvb-consent';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-label', t.label);
    var priv = location.pathname.indexOf('/pl/') === 0 ? '/prywatnosc.html' : 'prywatnosc.html';
    box.innerHTML = '<p>' + t.text + ' <a href="' + priv + '#strona">' + t.more + '</a></p>' +
      '<div class="b"><button type="button" class="n">' + t.no + '</button><button type="button" class="y">' + t.yes + '</button></div>';
    box.querySelector('.y').onclick = function () { set('granted'); box.remove(); load(); };
    box.querySelector('.n').onclick = function () { set('denied'); box.remove(); };
    d.body.appendChild(box);
  }

  // Usuwa ciasteczka GA (_ga, _ga_<id>) – przy cofnięciu zgody i przy każdym wejściu bez zgody (resztki)
  function wipe() {
    d.cookie.split(';').forEach(function (c) {
      var n = c.split('=')[0].trim();
      if (n.indexOf('_ga') === 0) {
        d.cookie = n + '=; Max-Age=0; path=/; domain=.' + location.hostname;
        d.cookie = n + '=; Max-Age=0; path=/';
      }
    });
  }

  // Ponowny wybór (link w polityce prywatności). Cofnięcie zgody: GA wyłączony, ciasteczka usunięte, przeładowanie.
  w.movabitCookies = function () {
    w['ga-disable-' + GA_ID] = true;
    try { w.localStorage.removeItem(KEY); } catch (e) {}
    wipe();
    if (loaded) location.reload(); else banner();
  };

  if (navigator.webdriver) return; // prerender w Actions (Chrome bez okna) – bez banera i bez GA
  var c = get();
  if (c === 'granted') load();
  else wipe();
  if (c !== 'granted' && c !== 'denied') {
    if (d.body) banner(); else d.addEventListener('DOMContentLoaded', banner);
  }
})();
