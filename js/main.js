(function () {
  /* 1. Dynamic header theme + active nav link + video intro visibility */
  var header = document.getElementById('pf-header');
  var videoIntro = document.getElementById('video-intro');
  var introVideoEl = document.getElementById('pf-intro-video');
  var sections = [].slice.call(document.querySelectorAll('section[data-theme]'));
  var navLinks = [].slice.call(document.querySelectorAll('.pf-nav-links a[href^="#"]'));
  var themes = ['ui-orange', 'ui-green', 'ui-pink', 'ui-blue', 'ui-dark'];

  if (introVideoEl && videoIntro) {
    if (introVideoEl.readyState >= 2) {
      videoIntro.classList.add('has-video');
    } else {
      introVideoEl.addEventListener('loadeddata', function () {
        videoIntro.classList.add('has-video');
      });
    }
  }

  function updateHeaderState() {
    var scrollTop = window.scrollY;
    var y = scrollTop + 90;

    if (videoIntro) {
      var introLimit = videoIntro.offsetTop + videoIntro.offsetHeight - 140;
      header.classList.toggle('is-hidden-on-intro', scrollTop < introLimit);
    }

    header.classList.toggle('is-scrolled', scrollTop > 12);

    var active = sections[0];
    for (var i = 0; i < sections.length; i++) {
      if (sections[i].offsetTop <= y) active = sections[i];
    }
    if (!active) return;

    var nextTheme = active.getAttribute('data-theme');
    themes.forEach(function (t) { header.classList.toggle(t, t === nextTheme); });

    var activeId = '#' + active.id;
    navLinks.forEach(function (link) {
      link.classList.toggle('is-active', link.getAttribute('href') === activeId);
    });
  }

  window.addEventListener('scroll', updateHeaderState, { passive: true });
  updateHeaderState();

  /* 2. Accessible Mobile Drawer */
  var drawer = document.getElementById('pf-drawer');
  var openMenu = document.getElementById('pf-open-menu');
  var closeMenu = document.getElementById('pf-close-menu');

  function setDrawer(open) {
    drawer.classList.toggle('is-open', open);
    drawer.setAttribute('aria-hidden', open ? 'false' : 'true');
    openMenu.setAttribute('aria-expanded', open ? 'true' : 'false');
    document.body.classList.toggle('is-locked', open);
    if (open) {
      closeMenu.focus();
    } else if (document.activeElement && drawer.contains(document.activeElement)) {
      openMenu.focus();
    }
  }

  openMenu.addEventListener('click', function () { setDrawer(true); });
  closeMenu.addEventListener('click', function () { setDrawer(false); });
  drawer.querySelectorAll('a').forEach(function (a) {
    a.addEventListener('click', function () { setDrawer(false); });
  });

  /* 3. Accessible Modal for Echo Mind */
  var backdrop = document.getElementById('pf-modal-backdrop');
  var openModal = document.getElementById('pf-open-modal');
  var closeModal = document.getElementById('pf-close-modal');
  var closeModal2 = document.getElementById('pf-close-modal-2');

  function setModal(open) {
    backdrop.classList.toggle('is-open', open);
    backdrop.setAttribute('aria-hidden', open ? 'false' : 'true');
    document.body.classList.toggle('is-locked', open);
    if (open) {
      closeModal.focus();
    } else if (document.activeElement && backdrop.contains(document.activeElement)) {
      openModal.focus();
    }
  }

  openModal.addEventListener('click', function () { setModal(true); });
  closeModal.addEventListener('click', function () { setModal(false); });
  closeModal2.addEventListener('click', function () { setModal(false); });
  backdrop.addEventListener('click', function (e) {
    if (e.target === backdrop) setModal(false);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      if (backdrop.classList.contains('is-open')) setModal(false);
      if (drawer.classList.contains('is-open')) setDrawer(false);
    }
  });

  /* 4. Copy email helper with reliable fallback */
  var copyBtn = document.getElementById('pf-copy-email');
  copyBtn.addEventListener('click', function () {
    var email = copyBtn.getAttribute('data-email');
    function showCopied() {
      copyBtn.textContent = 'Copiado!';
      setTimeout(function () { copyBtn.textContent = 'Copiar'; }, 2000);
    }

    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(email).then(showCopied).catch(fallbackCopy);
    } else {
      fallbackCopy();
    }

    function fallbackCopy() {
      var temp = document.createElement('textarea');
      temp.value = email;
      temp.setAttribute('readonly', '');
      temp.style.position = 'absolute';
      temp.style.left = '-9999px';
      document.body.appendChild(temp);
      temp.select();
      try {
        document.execCommand('copy');
        showCopied();
      } catch (err) {
        copyBtn.textContent = 'Erro';
      }
      document.body.removeChild(temp);
    }
  });

  /* 5. Scroll reveal */
  var reveals = [].slice.call(document.querySelectorAll('.pf-reveal'));
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    reveals.forEach(function (el) { io.observe(el); });
  } else {
    reveals.forEach(function (el) { el.classList.add('is-visible'); });
  }

  /* 6. Lightweight rotating geometric ring in Hero canvas */
  var canvas = document.getElementById('pf-hero-canvas');
  var reduceMotion = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (canvas && canvas.getContext && !reduceMotion) {
    var ctx = canvas.getContext('2d');
    var w = 0, h = 0, t = 0;

    function resize() {
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = Math.max(1, Math.floor(w * dpr));
      canvas.height = Math.max(1, Math.floor(h * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function draw() {
      ctx.clearRect(0, 0, w, h);
      var cx = w * 0.74;
      var cy = h * 0.44;
      var r = Math.min(w, h) * 0.34;
      var count = 9;
      for (var i = 0; i < count; i++) {
        var angle = t + (i / count) * Math.PI * 2;
        var x = cx + Math.cos(angle) * r;
        var y = cy + Math.sin(angle) * (r * 0.56);
        var scale = 0.75 + 0.25 * Math.sin(angle);
        var cw = 84 * scale;
        var ch = 114 * scale;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(Math.sin(angle) * 0.24);
        ctx.strokeStyle = 'rgba(0, 0, 0, 0.22)';
        ctx.lineWidth = 1.5;
        ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
        ctx.fillRect(-cw / 2, -ch / 2, cw, ch);
        ctx.strokeRect(-cw / 2, -ch / 2, cw, ch);
        ctx.restore();
      }
      t += 0.004;
      requestAnimationFrame(draw);
    }

    resize();
    window.addEventListener('resize', resize, { passive: true });
    requestAnimationFrame(draw);
  }
})();
