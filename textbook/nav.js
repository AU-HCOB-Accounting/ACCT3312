(function () {
  var chapters = [
    { file: 'ch12.html', num: '12', title: 'Current Liabilities and Contingencies' },
    { file: 'ch13.html', num: '13', title: 'Long-Term Liabilities' },
    { file: 'ch14.html', num: '14', title: 'Stockholders’ Equity' },
    { file: 'ch15.html', num: '15', title: 'Dilutive Securities and Earnings per Share' },
    { file: 'ch16.html', num: '16', title: 'Investments' },
    { file: 'ch18.html', num: '18', title: 'Accounting for Income Taxes' }
  ];

  var currentFile = location.pathname.split('/').pop() || 'index.html';

  function headingText(el) {
    var clone = el.cloneNode(true);
    clone.querySelectorAll('.vlinks, .vlink').forEach(function (n) { n.remove(); });
    return clone.textContent.trim();
  }

  function buildSidebar() {
    var sidebar = document.createElement('nav');
    sidebar.id = 'sidebar';
    sidebar.innerHTML = '<div id="sidebar-header">' +
      '<span class="sidebar-book-title">ACCT 3312</span>' +
      '<button id="sidebar-close" aria-label="Close navigation">&times;</button>' +
      '</div>' +
      '<ul id="sidebar-chapters"></ul>' +
      '<a id="sidebar-home" href="../index.html">' +
      '<svg viewBox="0 0 24 24" aria-hidden="true" focusable="false"><path d="M3 11.5 12 4l9 7.5"/><path d="M5.5 10v9.5h13V10"/></svg>' +
      'ACCT 3312 Home</a>';

    var ul = sidebar.querySelector('#sidebar-chapters');

    chapters.forEach(function (ch) {
      var isCurrent = currentFile === ch.file;
      var li = document.createElement('li');
      li.className = 'sidebar-chapter' + (isCurrent ? ' active' : '');

      var a = document.createElement('a');
      a.href = ch.file;
      a.className = 'sidebar-chapter-link';
      a.innerHTML = (ch.num ? '<span class="sidebar-ch-num">Ch ' + ch.num + '</span>' : '<span class="sidebar-ch-num">Intro</span>') +
        '<span class="sidebar-ch-title">' + ch.title + '</span>';

      li.appendChild(a);

      if (isCurrent) {
        var sections = document.querySelectorAll('h2.section-title');
        if (sections.length > 0) {
          var subUl = document.createElement('ul');
          subUl.className = 'sidebar-sections';
          sections.forEach(function (h2) {
            var label = headingText(h2);
            if (!h2.id) {
              h2.id = 'sec-' + label.toLowerCase()
                .replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '').substring(0, 40);
            }
            var subLi = document.createElement('li');
            var subA = document.createElement('a');
            subA.href = '#' + h2.id;
            subA.className = 'sidebar-section-link';
            subA.textContent = label;
            subA.addEventListener('click', function (e) {
              e.preventDefault();
              h2.scrollIntoView({ behavior: 'smooth', block: 'start' });
              history.replaceState(null, '', '#' + h2.id);
              if (window.innerWidth < 1100) setOpen(false);
            });
            subLi.appendChild(subA);
            subUl.appendChild(subLi);
          });
          li.appendChild(subUl);
        }
      }

      ul.appendChild(li);
    });

    document.body.insertBefore(sidebar, document.body.firstChild);

    var toggle = document.createElement('button');
    toggle.id = 'sidebar-toggle';
    toggle.setAttribute('aria-label', 'Navigation');
    toggle.setAttribute('aria-controls', 'sidebar');
    toggle.innerHTML = '<span></span><span></span><span></span>';
    document.body.appendChild(toggle);

    function setOpen(on) {
      sidebar.classList.toggle('open', on);
      toggle.setAttribute('aria-expanded', on ? 'true' : 'false');
    }
    setOpen(false);

    toggle.addEventListener('click', function () {
      setOpen(!sidebar.classList.contains('open'));
    });

    sidebar.querySelector('#sidebar-close').addEventListener('click', function () {
      setOpen(false);
      toggle.focus();
    });

    document.addEventListener('click', function (e) {
      if (window.innerWidth < 1100 && sidebar.classList.contains('open') &&
          !sidebar.contains(e.target) && !toggle.contains(e.target)) { // a tap can land on one of its three lines
        setOpen(false);
      }
    });

    highlightOnScroll(sidebar);
  }

  function highlightOnScroll(sidebar) {
    var sectionLinks = sidebar.querySelectorAll('.sidebar-section-link');
    if (sectionLinks.length === 0) return;

    var ticking = false;
    window.addEventListener('scroll', function () {
      if (!ticking) {
        requestAnimationFrame(function () {
          var scrollY = window.scrollY || window.pageYOffset;
          var current = null;
          var headings = document.querySelectorAll('h2.section-title');
          headings.forEach(function (h) {
            if (h.getBoundingClientRect().top <= 120) current = h.id;
          });
          sectionLinks.forEach(function (a) {
            a.classList.toggle('viewing', a.getAttribute('href') === '#' + current);
          });
          ticking = false;
        });
        ticking = true;
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', buildSidebar);
  } else {
    buildSidebar();
  }
})();
