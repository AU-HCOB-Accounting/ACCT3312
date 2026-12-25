(function () {
  'use strict';

  var box = null, opener = null;

  function address(link) {
    var u = new URL(location.href), q = u.searchParams;
    ['video', 'at', 'vfrom'].forEach(function (k) { q.delete(k); });
    if (link) {
      q.set('video', link.getAttribute('data-video'));
      q.set('at', link.getAttribute('data-start'));
      if (link.closest('.video-list')) q.set('vfrom', 'list');
    }
    history.replaceState(history.state, '', u);
  }

  function close() {
    if (!box) return;
    box.remove();
    opener.setAttribute('aria-expanded', 'false');
    box = null;
    opener = null;
    address(null);
  }

  function open(link) {
    var title = link.getAttribute('data-video-title');
    close();
    opener = link;

    box = document.createElement('div');
    box.className = 'vplayer';
    box.setAttribute('role', 'region');
    box.setAttribute('aria-label', 'Video: ' + title);
    box.tabIndex = -1;

    var head = document.createElement('div');
    head.className = 'vplayer-head';
    var name = document.createElement('span');
    name.textContent = title;
    var shut = document.createElement('button');
    shut.type = 'button';
    shut.textContent = 'Close video';
    shut.addEventListener('click', function () {
      var back = opener;
      close();
      if (back) back.focus();
    });
    head.appendChild(name);
    head.appendChild(shut);

    var frame = document.createElement('iframe');
    frame.src = link.href;
    frame.title = 'Video: ' + title;
    frame.allow = 'fullscreen; autoplay';

    var foot = document.createElement('p');
    foot.className = 'vplayer-foot';
    foot.appendChild(document.createTextNode('If the video does not appear, '));
    var tab = document.createElement('a');
    tab.href = link.href;
    tab.target = '_blank';
    tab.rel = 'noopener';
    tab.textContent = 'open it in a new tab';
    foot.appendChild(tab);
    foot.appendChild(document.createTextNode('.'));

    box.appendChild(head);
    box.appendChild(frame);
    box.appendChild(foot);
    link.closest('h2, h3, .video-list').insertAdjacentElement('afterend', box);
    link.setAttribute('aria-expanded', 'true');
    address(link);
    box.focus({ preventScroll: true });
    box.scrollIntoView({ block: 'nearest', behavior: 'instant' });
  }

  document.addEventListener('click', function (e) {
    var link = e.target.closest('a[data-video]');
    if (!link || e.button !== 0 || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    if (link === opener) close(); else open(link);
  });

  Array.prototype.forEach.call(document.querySelectorAll('a[data-video]'), function (a) { a.setAttribute('aria-expanded', 'false'); });

  var ask = new URLSearchParams(location.search);
  if (ask.get('video')) {
    var all = Array.prototype.filter.call(document.querySelectorAll('a[data-video]'), function (a) {
      return a.getAttribute('data-video') === ask.get('video') && (!ask.get('at') || a.getAttribute('data-start') === ask.get('at'));
    });
    var want = all.filter(function (a) { return !!a.closest('.video-list') === (ask.get('vfrom') === 'list'); })[0] || all[0];
    if (want) {
      open(want);
      box.scrollIntoView({ block: box.offsetHeight > innerHeight ? 'start' : 'center', behavior: 'instant' });
    }
  }
})();
