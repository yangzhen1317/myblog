(function () {
  var MOBILE_BREAKPOINT = 1024;
  var MOBILE_REVEAL_SCROLL = 100;

  function isMobileViewport() {
    return window.innerWidth < MOBILE_BREAKPOINT;
  }

  function decodeHashId(href) {
    var raw = (href || '').slice(1);
    if (!raw) return '';
    try {
      return decodeURIComponent(raw);
    } catch (e) {
      return raw;
    }
  }

  function buildCollapsibleTree(ul, depth, onBranchLinkClick) {
    if (!ul || ul.tagName !== 'UL') return;
    Array.from(ul.children).forEach(function (li) {
      if (li.tagName !== 'LI') return;
      var childUl = Array.from(li.children).find(function (el) { return el.tagName === 'UL'; });
      var anchors = Array.from(li.children).filter(function (el) { return el.tagName === 'A'; });
      var anchor = anchors[0];
      if (!anchor) return;

      if (anchors.length > 1) {
        anchor.textContent = anchors.map(function (a) { return a.textContent; }).join('');
        anchors.slice(1).forEach(function (a) { a.remove(); });
      }
      anchor.classList.add('blog-toc-link');
      anchor.dataset.depth = String(depth);

      if (childUl && childUl.children.length > 0) {
        var details = document.createElement('details');
        details.className = 'blog-toc-group';
        details.open = depth === 0;

        var summary = document.createElement('summary');
        summary.className = 'blog-toc-summary';

        var arrow = document.createElement('span');
        arrow.className = 'blog-toc-chevron';
        arrow.setAttribute('aria-hidden', 'true');

        var linkClone = anchor.cloneNode(true);
        linkClone.addEventListener('click', function (e) {
          onBranchLinkClick(e, linkClone);
        });

        summary.appendChild(arrow);
        summary.appendChild(linkClone);
        details.appendChild(summary);
        buildCollapsibleTree(childUl, depth + 1, onBranchLinkClick);
        details.appendChild(childUl);

        li.innerHTML = '';
        li.className = 'blog-toc-item blog-toc-item--branch';
        li.appendChild(details);
      } else {
        li.className = 'blog-toc-item blog-toc-item--leaf';
      }
    });
  }

  function initTocDrawer() {
    var portal = document.getElementById('blog-toc-portal');
    var trigger = document.getElementById('blog-toc-trigger');
    var overlay = document.getElementById('blog-toc-overlay');
    var drawer = document.getElementById('blog-toc-drawer');
    var body = document.getElementById('blog-toc-body');
    var closeBtn = document.getElementById('blog-toc-close');
    var expandBtn = document.getElementById('blog-toc-expand');
    var collapseBtn = document.getElementById('blog-toc-collapse');
    var progBar = document.getElementById('blog-toc-progress-bar');
    var progText = document.getElementById('blog-toc-progress-text');
    if (!portal || !trigger || !drawer || !body) return;

    if (portal.parentElement !== document.body) {
      document.body.appendChild(portal);
    }

    var isOpen = false;
    var activeId = '';

    function scrollToHeading(href) {
      var targetId = decodeHashId(href);
      var targetEl = targetId ? document.getElementById(targetId) : null;
      if (targetEl) {
        targetEl.scrollIntoView({ behavior: 'smooth', block: 'start' });
        if (history.replaceState) history.replaceState(null, '', href);
      }
    }

    function setOpen(next) {
      isOpen = next;
      drawer.classList.toggle('is-open', isOpen);
      trigger.classList.toggle('is-active', isOpen);
      trigger.setAttribute('aria-expanded', String(isOpen));
      drawer.setAttribute('aria-hidden', String(!isOpen));

      var mobile = isMobileViewport();
      if (overlay) {
        overlay.classList.toggle('is-open', isOpen && mobile);
        overlay.setAttribute('aria-hidden', String(!(isOpen && mobile)));
      }
      document.body.style.overflow = isOpen && mobile ? 'hidden' : '';
      updateTriggerVisibility();
      if (isOpen) scrollActiveIntoView();
    }

    function updateTriggerVisibility() {
      var scrollTop = window.scrollY || document.documentElement.scrollTop || 0;
      var visible = !isMobileViewport() || isOpen || scrollTop >= MOBILE_REVEAL_SCROLL;
      trigger.classList.toggle('is-visible', visible);
    }

    var rootUl = body.querySelector('nav ul, ul');
    if (rootUl) {
      buildCollapsibleTree(rootUl, 0, function (e, linkEl) {
        e.preventDefault();
        e.stopPropagation();
        scrollToHeading(linkEl.getAttribute('href') || '');
        if (isMobileViewport()) setTimeout(function () { setOpen(false); }, 80);
      });
    }

    var tocLinks = Array.from(body.querySelectorAll('a.blog-toc-link[href^="#"]'));
    if (tocLinks.length < 2) {
      portal.remove();
      return;
    }

    var headings = [];
    tocLinks.forEach(function (link) {
      var id = decodeHashId(link.getAttribute('href') || '');
      var target = id ? document.getElementById(id) : null;
      if (target) headings.push({ id: id, el: target, link: link });
    });

    trigger.addEventListener('click', function () { setOpen(!isOpen); });
    if (closeBtn) closeBtn.addEventListener('click', function () { setOpen(false); });
    if (overlay) overlay.addEventListener('click', function () { setOpen(false); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && isOpen) setOpen(false);
    });

    if (expandBtn) {
      expandBtn.addEventListener('click', function () {
        body.querySelectorAll('details.blog-toc-group').forEach(function (d) { d.open = true; });
      });
    }
    if (collapseBtn) {
      collapseBtn.addEventListener('click', function () {
        body.querySelectorAll('details.blog-toc-group').forEach(function (d) { d.open = false; });
      });
    }

    body.addEventListener('click', function (e) {
      var a = e.target.closest('a.blog-toc-link');
      if (a && isMobileViewport()) {
        setTimeout(function () { setOpen(false); }, 80);
      }
    });

    function scrollActiveIntoView() {
      var activeLink = body.querySelector('a.blog-toc-link.is-active');
      if (!activeLink) return;
      var bodyRect = body.getBoundingClientRect();
      var linkRect = activeLink.getBoundingClientRect();
      if (linkRect.top < bodyRect.top + 24 || linkRect.bottom > bodyRect.bottom - 24) {
        activeLink.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
      }
    }

    function updateActiveAndProgress() {
      var doc = document.documentElement;
      var scrollTop = window.scrollY || doc.scrollTop || 0;
      var maxScroll = Math.max(1, doc.scrollHeight - window.innerHeight);
      var pct = Math.min(100, Math.max(0, Math.round((scrollTop / maxScroll) * 100)));
      if (progBar) progBar.style.width = pct + '%';
      if (progText) progText.textContent = pct + '%';

      updateTriggerVisibility();

      if (!headings.length) return;
      var offset = 120;
      var current = headings[0];
      for (var i = 0; i < headings.length; i++) {
        if (headings[i].el.getBoundingClientRect().top <= offset) {
          current = headings[i];
        } else {
          break;
        }
      }
      if (current && current.id !== activeId) {
        activeId = current.id;
        tocLinks.forEach(function (l) { l.classList.remove('is-active'); });
        current.link.classList.add('is-active');
        var p = current.link.parentElement;
        while (p && p !== body) {
          if (p.tagName === 'DETAILS') p.open = true;
          p = p.parentElement;
        }
        if (isOpen) scrollActiveIntoView();
      }
    }

    var rafPending = false;
    function onScroll() {
      if (rafPending) return;
      rafPending = true;
      requestAnimationFrame(function () {
        rafPending = false;
        updateActiveAndProgress();
      });
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', function () {
      if (isOpen && !isMobileViewport()) {
        document.body.style.overflow = '';
        if (overlay) overlay.classList.remove('is-open');
      }
      updateTriggerVisibility();
    }, { passive: true });

    updateActiveAndProgress();
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initTocDrawer);
  } else {
    initTocDrawer();
  }
})();
