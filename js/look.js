/* The look of the site: colours, heading font and each page's photo. Saved in data/site.json as "look" and
   chosen in the admin's Look tab; used by the website (js/app.js) and by the admin, so both agree.
     look = { theme: 'oxblood', colors: { ink, ox, glow }, font: 'outfit',
              pages: { About: { photo, focus: '50% 25%', layout: 'behind', bright: 42, title, kicker }, … } } */
(function () {
  'use strict';
  // dark colour sets only: the site sets white text over photos everywhere
  var THEMES = {
    oxblood: { name: 'Oxblood', ink: '#130303', ox: '#470606', glow: '#e8b8a8' },
    night:   { name: 'Night',   ink: '#0b0b0f', ox: '#24242e', glow: '#cfc8ee' },
    sea:     { name: 'Deep sea', ink: '#050e13', ox: '#0f3644', glow: '#9fd6dc' },
    moss:    { name: 'Moss',    ink: '#0b100c', ox: '#22382a', glow: '#cddfb4' },
    umber:   { name: 'Umber',   ink: '#120c07', ox: '#4b2f17', glow: '#f2cc94' },
    stone:   { name: 'Stone',   ink: '#0f0f0f', ox: '#2e2e2e', glow: '#ffffff' }
  };
  var FONTS = {
    outfit:    { name: 'Outfit', css: '"Outfit", "Helvetica Neue", Arial, sans-serif' },
    jost:      { name: 'Jost', css: '"Jost", "Helvetica Neue", Arial, sans-serif' },
    raleway:   { name: 'Raleway', css: '"Raleway", "Helvetica Neue", Arial, sans-serif' },
    josefin:   { name: 'Josefin Sans', css: '"Josefin Sans", "Helvetica Neue", Arial, sans-serif' },
    cormorant: { name: 'Cormorant Garamond', css: '"Cormorant Garamond", Georgia, serif' },
    vollkorn:  { name: 'Vollkorn', css: '"Vollkorn", Georgia, serif' }
  };
  // what each page can look like; Contact keeps its own layout (photo on the right half) and only changes its photo
  var LAYOUTS = {
    behind: 'Behind the text, darkened',
    top: 'Big at the top, fading into the page',
    beside: 'Beside the text (right half)',
    faint: 'Faint, behind the whole page',
    none: 'No photo'
  };
  var BRIGHT = { behind: 42, top: 100, beside: 100, faint: 20, contact: 100 };   // starting brightness for each layout

  function rgb(hex) {
    var m = String(hex || '').replace('#', '').match(/^([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i);
    return m ? [parseInt(m[1], 16), parseInt(m[2], 16), parseInt(m[3], 16)] : null;
  }
  function hex(c) { return '#' + c.map(function (v) { return ('0' + Math.round(Math.max(0, Math.min(255, v))).toString(16)).slice(-2); }).join(''); }
  function mix(a, b, t) { return [0, 1, 2].map(function (i) { return a[i] + (b[i] - a[i]) * t; }); }
  function lum(c) { return (0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2]) / 255; }
  // white text has to stay readable: a background or frame that is too light is darkened until it is
  function darkEnough(c, max) { var k = 1; while (lum(c) > max && k > 0.05) { k -= 0.05; c = c.map(function (v) { return v * 0.95; }); } return c; }

  // the full set of colours from a look (the theme, then any colour she picked herself)
  function colors(look) {
    look = look || {};
    var t = THEMES[look.theme] || THEMES.oxblood, own = look.colors || {};
    var ink = darkEnough(rgb(own.ink) || rgb(t.ink), 0.09);
    var ox = darkEnough(rgb(own.ox) || rgb(t.ox), 0.22);
    var glow = rgb(own.glow) || rgb(t.glow);
    return {
      ink: hex(ink), ox: hex(ox), glow: hex(glow),
      deep: hex(mix(ink, ox, 0.35)), panel: hex(mix(ink, ox, 0.55)), dark: hex(ink.map(function (v) { return v * 0.55; })),
      inkRgb: ink.map(Math.round).join(','), oxRgb: ox.map(Math.round).join(','), darkRgb: ink.map(function (v) { return Math.round(v * 0.55); }).join(',')
    };
  }
  function applyTheme(root, look) {
    var c = colors(look), s = root.style, f = FONTS[(look || {}).font];
    s.setProperty('--ink', c.ink); s.setProperty('--ink-rgb', c.inkRgb);
    s.setProperty('--ox', c.ox); s.setProperty('--ox-rgb', c.oxRgb);
    s.setProperty('--ox-deep', c.deep); s.setProperty('--panel', c.panel);
    s.setProperty('--dark', c.dark); s.setProperty('--dark-rgb', c.darkRgb);
    s.setProperty('--glow', c.glow);
    if (f) s.setProperty('--display', f.css); else s.removeProperty('--display');
  }

  // one page's photo and words, applied to a page that is already on screen
  function applyPage(doc, p) {
    if (!p) return;
    var body = doc.body, main = doc.querySelector('.app-main'), bar = doc.querySelector('.topbar');
    var contact = body.getAttribute('data-view') === 'contact';
    var layout = contact ? 'contact' : (LAYOUTS[p.layout] ? p.layout : 'none');
    var show = p.photo && layout !== 'none';
    var bright = Math.max(0, Math.min(100, p.bright == null ? BRIGHT[layout] : +p.bright));
    doc.querySelectorAll('.app-bg, .page-hero').forEach(function (el) { if (!contact || !show) el.remove(); });
    body.classList.toggle('overlay', layout === 'behind' && show);
    body.classList.toggle('split', layout === 'beside' && show);
    if (main) main.classList.toggle('after-hero', (layout === 'top' || contact) && show);
    if (bar) bar.classList.toggle('on-photo', show && layout !== 'faint');
    if (show) {
      var el = doc.querySelector(layout === 'faint' ? '.app-bg' : '.page-hero');
      if (!el) {
        el = doc.createElement('div');
        el.className = layout === 'faint' ? 'app-bg' : 'page-hero';
        el.setAttribute('aria-hidden', 'true');
        if (layout === 'faint') body.insertBefore(el, body.firstChild); else body.insertBefore(el, main);
      }
      el.style.backgroundImage = "url('" + String(p.photo).replace(/'/g, '%27') + "')";
      if (p.focus) el.style.backgroundPosition = p.focus; else el.style.removeProperty('background-position');
      el.style.opacity = layout === 'faint' ? bright / 100 : '';
      el.style.filter = layout === 'top' || layout === 'beside' || layout === 'contact' ? (bright < 100 ? 'brightness(' + bright / 100 + ')' : '') : '';
      body.style.setProperty('--veil', layout === 'behind' ? (1 - bright / 100).toFixed(2) : '');
    }
    // how much the photo moves while scrolling (About-style pages): 0 = still, 100 = as fast as the text
    if (p.parallax != null && p.parallax !== '') body.setAttribute('data-plx', Math.max(0, Math.min(100, +p.parallax))); else body.removeAttribute('data-plx');
    pageVideo(doc, p);
    var t = doc.querySelector('.page-title'), k = doc.querySelector('.app-main > .kicker');
    if (t && p.title) t.textContent = p.title;
    if (k && p.kicker != null) k.textContent = p.kicker;
    if (p.title) doc.title = p.title + ' — Gyða Valtýsdóttir';
  }

  // A YouTube video playing silently behind a page (p.video, looping p.video_start…p.video_end seconds).
  // The video's own still picture shows at once; the player loads only after the page itself, and fades in once it plays.
  // With reduced motion, or a phone saving data, only the still picture shows.
  function ytId(v) {
    var m = String(v || '').match(/(?:youtu\.be\/|v=|embed\/|shorts\/)([\w-]{11})/) || String(v || '').match(/^([\w-]{11})$/);
    return m ? m[1] : '';
  }
  function pageVideo(doc, p) {
    var id = ytId(p.video), box = doc.querySelector('.page-video'), w = doc.defaultView;
    if (!id) { if (box) box.remove(); doc.body.classList.remove('has-video'); return; }
    var s = Math.max(0, parseInt(p.video_start, 10) || 0), e = parseInt(p.video_end, 10) || 0;
    var key = id + ':' + s + ':' + e;
    if (!box) {
      box = doc.createElement('div');
      box.className = 'page-video';
      box.setAttribute('aria-hidden', 'true');
      doc.body.insertBefore(box, doc.body.firstChild);
    }
    var bright = Math.max(0, Math.min(100, p.bright == null ? 35 : +p.bright));
    box.style.setProperty('--vb', bright / 100);
    doc.body.classList.add('has-video');
    var bar = doc.querySelector('.topbar');
    if (bar) bar.classList.add('on-photo');
    if (box.getAttribute('data-key') === key) return;
    box.setAttribute('data-key', key);
    box.innerHTML = '<img src="https://i.ytimg.com/vi/' + id + '/maxresdefault.jpg" alt="">';
    var still = w.matchMedia('(prefers-reduced-motion: reduce)').matches || (w.navigator.connection && w.navigator.connection.saveData);
    if (still) return;
    function start() {
      if (box.getAttribute('data-key') !== key || box.querySelector('iframe')) return;
      var f = doc.createElement('iframe');
      f.title = 'Background video';
      f.tabIndex = -1;
      f.allow = 'autoplay; encrypted-media';
      f.src = 'https://www.youtube-nocookie.com/embed/' + id + '?autoplay=1&mute=1&controls=0&playsinline=1&rel=0&modestbranding=1&disablekb=1&iv_load_policy=3&fs=0' +
        '&enablejsapi=1&start=' + s + (e > s ? '&end=' + e : '') + '&loop=1&playlist=' + id + '&origin=' + encodeURIComponent(w.location.origin);
      box.appendChild(f);
      // the player reports its time; at the end of the chosen part it goes back to its start (no YouTube script needed)
      var talk = function (m) { try { f.contentWindow.postMessage(JSON.stringify(m), '*'); } catch (x) { /* not ready */ } };
      var hello = w.setInterval(function () { talk({ event: 'listening', id: 1 }); }, 400);
      w.addEventListener('message', function (ev) {
        if (ev.source !== f.contentWindow) return;
        var d; try { d = JSON.parse(ev.data); } catch (x) { return; }
        w.clearInterval(hello);
        var info = d.info || {};
        if (info.playerState === 1) box.classList.add('playing');
        if (e > s && info.currentTime >= e - 0.4) talk({ event: 'command', func: 'seekTo', args: [s, true] });
        if (info.playerState === 0) talk({ event: 'command', func: 'seekTo', args: [s, true] });
      });
    }
    if (doc.readyState === 'complete') w.setTimeout(start, 600); else w.addEventListener('load', function () { w.setTimeout(start, 600); });
  }

  window.GYDA_LOOK = {
    THEMES: THEMES, FONTS: FONTS, LAYOUTS: LAYOUTS, BRIGHT: BRIGHT,
    colors: colors, applyTheme: applyTheme, applyPage: applyPage, rgb: rgb, hex: hex, lum: lum, ytId: ytId
  };
})();
