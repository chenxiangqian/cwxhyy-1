/**
 * 高端宠物洗护预约 — 全局脚本
 * 预留 submitAppointment 供 CloudBase / 第三方表单对接
 */

(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  function onReady(fn) {
    if (document.readyState === 'loading') {
      document.addEventListener('DOMContentLoaded', fn);
    } else {
      fn();
    }
  }

  /* 页面进入淡入 */
  function initPageEnter() {
    document.body.classList.add('is-loaded');
  }

  /* Section 滑动出现 */
  function initReveal() {
    if (prefersReducedMotion) {
      document.querySelectorAll('.section').forEach(function (el) {
        el.classList.add('is-visible');
      });
      return;
    }
    var sections = document.querySelectorAll('.section');
    if (!sections.length) return;
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    sections.forEach(function (s) {
      io.observe(s);
    });
  }

  /* 站内链接淡出跳转 */
  function initPageTransition() {
    if (prefersReducedMotion) return;
    document.addEventListener('click', function (e) {
      var a = e.target.closest('a[href]');
      if (!a || a.target === '_blank' || a.hasAttribute('download')) return;
      var href = a.getAttribute('href');
      if (!href || href.indexOf('http') === 0 || href.indexOf('mailto:') === 0 || href.indexOf('tel:') === 0) return;
      if (href.charAt(0) === '#') return;
      if (a.classList.contains('back-link')) return;
      var path = href.split('?')[0].split('#')[0];
      var ext = path.split('.').pop();
      if (ext && ext !== 'html' && ext.length <= 5) return;
      e.preventDefault();
      document.body.classList.add('page-exit');
      setTimeout(function () {
        window.location.href = href;
      }, 220);
    });
  }

  /* 导航抽屉 */
  function initNavDrawer() {
    var btn = document.querySelector('.nav-menu-btn');
    var drawer = document.querySelector('.nav-drawer');
    if (!btn || !drawer) return;
    btn.addEventListener('click', function () {
      drawer.classList.toggle('is-open');
      document.body.style.overflow = drawer.classList.contains('is-open') ? 'hidden' : '';
    });
    drawer.addEventListener('click', function (e) {
      if (e.target === drawer) {
        drawer.classList.remove('is-open');
        document.body.style.overflow = '';
      }
    });
    drawer.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', function () {
        drawer.classList.remove('is-open');
        document.body.style.overflow = '';
      });
    });
  }

  /* 图片占位：加载失败不显示破图 */
  function initMediaFallback() {
    document.querySelectorAll('img').forEach(function (img) {
      if (img.complete && img.naturalWidth === 0) handleImgError(img);
      else img.addEventListener('error', function () {
        handleImgError(img);
      });
    });
    document.querySelectorAll('video').forEach(function (video) {
      video.addEventListener('error', function () {
        var poster = video.getAttribute('poster');
        if (poster) {
          var wrap = video.parentElement;
          if (wrap && !wrap.querySelector('.media-placeholder')) {
            var ph = document.createElement('div');
            ph.className = 'media-placeholder';
            ph.setAttribute('data-label', '洗护视频');
            ph.style.cssText = 'position:absolute;inset:0;';
            wrap.style.position = 'relative';
            video.style.display = 'none';
            wrap.appendChild(ph);
            var pimg = new Image();
            pimg.src = poster;
            pimg.style.cssText = 'width:100%;height:100%;object-fit:cover;position:absolute;inset:0;';
            pimg.onerror = function () {
              pimg.style.display = 'none';
            };
            wrap.insertBefore(pimg, ph);
          }
        }
      });
    });
  }

  function handleImgError(img) {
    img.style.display = 'none';
    var ph = img.nextElementSibling;
    if (ph && ph.classList.contains('media-placeholder')) return;
    var wrap = img.parentElement;
    var label = img.getAttribute('alt') || img.getAttribute('data-label') || '图片';
    var div = document.createElement('div');
    div.className = 'media-placeholder';
    div.setAttribute('data-label', label);
    if (wrap) {
      var h = img.offsetHeight || 120;
      div.style.minHeight = h + 'px';
      wrap.insertBefore(div, img.nextSibling);
    }
  }

  /**
   * 轮播
   * @param {HTMLElement} root
   */
  function initCarousel(root) {
    if (!root) return;
    var track = root.querySelector('.carousel-track');
    var slides = root.querySelectorAll('.carousel-slide');
    var dotsWrap = root.querySelector('.carousel-dots');
    var prevBtn = root.querySelector('.carousel-prev');
    var nextBtn = root.querySelector('.carousel-next');
    var count = slides.length;
    if (!count) return;

    var index = 0;
    var autoplayMs = parseInt(root.getAttribute('data-autoplay'), 10) || 5000;
    var timer = null;
    var startX = 0;
    var currentX = 0;

    function goTo(i) {
      index = ((i % count) + count) % count;
      if (track) track.style.transform = 'translateX(-' + index * 100 + '%)';
      root.querySelectorAll('.carousel-dot').forEach(function (dot, d) {
        dot.classList.toggle('is-active', d === index);
      });
    }

    function next() {
      goTo(index + 1);
    }

    function prev() {
      goTo(index - 1);
    }

    if (dotsWrap) {
      for (var d = 0; d < count; d++) {
        var dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'carousel-dot' + (d === 0 ? ' is-active' : '');
        dot.setAttribute('aria-label', '第' + (d + 1) + '项');
        (function (di) {
          dot.addEventListener('click', function () {
            goTo(di);
            resetAutoplay();
          });
        })(d);
        dotsWrap.appendChild(dot);
      }
    }

    if (prevBtn) prevBtn.addEventListener('click', function () {
      prev();
      resetAutoplay();
    });
    if (nextBtn) nextBtn.addEventListener('click', function () {
      next();
      resetAutoplay();
    });

    function resetAutoplay() {
      if (prefersReducedMotion || !root.hasAttribute('data-autoplay')) return;
      clearInterval(timer);
      timer = setInterval(next, autoplayMs);
    }

    if (!prefersReducedMotion && root.hasAttribute('data-autoplay') && count > 1) {
      timer = setInterval(next, autoplayMs);
    }

    root.addEventListener(
      'touchstart',
      function (e) {
        startX = e.touches[0].clientX;
        currentX = startX;
      },
      { passive: true }
    );
    root.addEventListener(
      'touchmove',
      function (e) {
        currentX = e.touches[0].clientX;
      },
      { passive: true }
    );
    root.addEventListener(
      'touchend',
      function () {
        var diff = startX - currentX;
        if (Math.abs(diff) > 40) {
          if (diff > 0) next();
          else prev();
          resetAutoplay();
        }
      },
      { passive: true }
    );

    goTo(0);
  }

  function initAllCarousels() {
    document.querySelectorAll('[data-carousel]').forEach(initCarousel);
  }

  /**
   * 提交预约 — 后续可接 CloudBase
   * @param {Object} data
   * @returns {Promise}
   */
  window.submitAppointment = function (data) {
    return new Promise(function (resolve) {
      console.log('[submitAppointment]', data);
      setTimeout(function () {
        resolve({ ok: true });
      }, 300);
    });
  };

  function initBookingForm() {
    var form = document.getElementById('booking-form');
    var modal = document.getElementById('booking-modal');
    var modalClose = document.getElementById('modal-close');
    if (!form) return;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fd = new FormData(form);
      var payload = {
        petType: fd.get('petType'),
        service: fd.get('service'),
        date: fd.get('date'),
        phone: fd.get('phone'),
        note: fd.get('note') || ''
      };
      window.submitAppointment(payload).then(function () {
        if (modal) {
          modal.classList.add('is-open');
          document.body.style.overflow = 'hidden';
        }
        form.reset();
      });
    });

    if (modalClose && modal) {
      modalClose.addEventListener('click', function () {
        modal.classList.remove('is-open');
        document.body.style.overflow = '';
      });
      modal.addEventListener('click', function (e) {
        if (e.target === modal) {
          modal.classList.remove('is-open');
          document.body.style.overflow = '';
        }
      });
    }
  }

  onReady(function () {
    initPageEnter();
    initReveal();
    initPageTransition();
    initNavDrawer();
    initMediaFallback();
    initAllCarousels();
    initBookingForm();
  });
})();