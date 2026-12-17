(function () {
  'use strict';

  function fmt(x) { return Math.floor(x / 60) + ':' + ('0' + (x % 60)).slice(-2); }

  function hidden(text, cls) {
    var s = document.createElement('span');
    s.className = 'qc-sr' + (cls ? ' ' + cls : '');
    s.textContent = text;
    return s;
  }

  function makeButton(cls, text, name) {
    var b = document.createElement('button');
    b.type = 'button';
    b.className = cls;
    var shown = document.createElement('span');
    shown.className = 'qc-btn-text';
    shown.textContent = text;
    b.appendChild(shown);
    b.appendChild(hidden(' (' + name + ')'));
    return b;
  }

  function say(b, text) { b.querySelector('.qc-btn-text').textContent = text; }

  function boxName(q, n) {
    var label = q.querySelector('.callout-label');
    var m = label && /Quick Check\s*(\d+)/.exec(label.textContent);
    return 'Quick Check ' + (m ? m[1] : n + 1);
  }

  function problem(q) {
    var list = q.querySelector('ul.choices'), sol = q.querySelector('.sol');
    if (!list) return 'no ul.choices';
    if (!sol) return 'no .sol answer box';
    if (list.querySelectorAll('li.correct').length !== 1) return 'needs exactly one li.correct';
    for (var i = 0; i < list.children.length; i++) {
      if (!reason(q, list.children[i])) return 'no reason for choice ' + letter(list.children[i]);
    }
    return '';
  }

  function letter(li) {                                   // "B." of a choice, or of a line in the answer box
    var b = li.querySelector('b');
    return b ? b.textContent.trim().slice(0, 2) : '';
  }

  function reason(q, li) {
    if (li.classList.contains('correct')) return q.querySelector('.sol > p');
    var why = q.querySelectorAll('.sol ul.why > li');
    for (var i = 0; i < why.length; i++) if (letter(why[i]) === letter(li)) return why[i];
    return null;
  }

  function setAnswer(q, on) {
    q.classList.toggle('revealed', on);
    var b = q.querySelector('.qc-controls .solbtn');
    b.setAttribute('aria-expanded', on ? 'true' : 'false');
    say(b, on ? 'Hide answer' : 'Show answer');
    var c = q.querySelectorAll('.qc-choice');
    for (var i = 0; i < c.length; i++) c[i].disabled = on;
    offerReset(q);
  }

  function offerReset(q) {
    q.querySelector('.qc-reset').hidden = !(q.classList.contains('revealed') || q.querySelector('.choices .hit, .choices .miss'));
  }

  function choose(q, li) {
    var right = li.classList.contains('correct'), fb = li.querySelector('.qc-feedback');
    if (!li.classList.contains('hit') && !li.classList.contains('miss')) tell(q, li, right, fb);      // once; after that it stays
    if (fb.scrollIntoView) fb.scrollIntoView({block: 'nearest'});      // a choice tapped at the bottom edge of a phone
  }

  function tell(q, li, right, fb) {
    li.classList.add(right ? 'hit' : 'miss');
    li.querySelector('.qc-choice').appendChild(hidden(right ? ', correct' : ', not correct', 'qc-tried'));
    var p = document.createElement('p'), head = document.createElement('strong'), from = reason(q, li);
    head.className = 'qc-verdict';
    head.textContent = right ? 'Correct! ' : 'Not correct. ';
    p.appendChild(head);
    var skip = from.querySelector('b');                   // "B. Unearned Revenue.": the choice right above says it
    for (var i = 0; i < from.childNodes.length; i++) {
      if (from.childNodes[i] !== skip) p.appendChild(from.childNodes[i].cloneNode(true));
    }
    fb.appendChild(p);
    offerReset(q);
  }

  function clear(q) {
    var tried = q.querySelectorAll('.qc-tried');
    for (var i = 0; i < tried.length; i++) tried[i].parentNode.removeChild(tried[i]);
    var lis = q.querySelectorAll('ul.choices > li');
    for (i = 0; i < lis.length; i++) {
      lis[i].classList.remove('hit', 'miss');
      lis[i].querySelector('.qc-feedback').textContent = '';
    }
    setAnswer(q, false);
  }

  function setup(q, n) {
    var bad = problem(q);
    if (bad) {
      if (window.console) console.error('Quick Check ' + (q.id || '#' + (n + 1)) + ': ' + bad + '; answer left visible');
      return;
    }
    var sol = q.querySelector('.sol');
    if (!sol.id) sol.id = (q.id || 'quick-check-' + (n + 1)) + '-answer';

    var name = boxName(q, n), stopTimer = function () {};
    var lis = q.querySelectorAll('ul.choices > li'), ask = q.querySelector('.qc-q');
    if (ask) {
      if (!ask.id) ask.id = (q.id || 'quick-check-' + (n + 1)) + '-question';
      q.querySelector('ul.choices').setAttribute('aria-labelledby', ask.id);
    }
    Array.prototype.forEach.call(lis, function (li) {     // each choice becomes a button, its words unchanged
      var c = document.createElement('button');
      c.type = 'button';
      c.className = 'qc-choice';
      while (li.firstChild) c.appendChild(li.firstChild);
      c.appendChild(hidden(' (' + name + ')'));
      li.appendChild(c);
      var fb = document.createElement('div');
      fb.className = 'qc-feedback';
      fb.setAttribute('role', 'status');
      li.appendChild(fb);
      c.addEventListener('click', function (e) {
        choose(q, li);
        if (li.classList.contains('correct')) stopTimer();
        if (e.detail) c.blur();                           // mouse click: a later Space scrolls the page
      });
    });
    var hint = document.createElement('span');
    hint.className = 'qc-hint';
    hint.textContent = 'Not graded \u00b7 click a choice';
    q.querySelector('.callout-label').appendChild(hint);

    var bar = document.createElement('div');
    bar.className = 'qc-controls';
    var b = makeButton('solbtn', 'Show answer', name);
    b.setAttribute('aria-expanded', 'false');
    b.setAttribute('aria-controls', sol.id);
    b.addEventListener('click', function (e) {
      setAnswer(q, !q.classList.contains('revealed'));
      if (e.detail) b.blur();                             // mouse click: a later Space scrolls the page
    });
    bar.appendChild(b);

    if (q.hasAttribute('data-min')) {
      var secs = Math.round(parseFloat(q.getAttribute('data-min')) * 60), left = secs, h = null;
      var t = makeButton('timer', 'Work time ' + fmt(secs), name);
      t.title = 'Start or reset a ' + fmt(secs) + ' countdown';
      var status = hidden('', 'qc-status');
      status.setAttribute('role', 'status');
      stopTimer = function () {
        clearInterval(h); h = null;
        status.textContent = '';
        say(t, 'Work time ' + fmt(secs));
        t.classList.remove('run', 'done');
      };
      t.addEventListener('click', function (e) {
        if (h) {                                          // running: a second click resets it
          stopTimer();
        } else {
          status.textContent = '';
          left = secs;
          t.classList.add('run'); t.classList.remove('done');
          say(t, fmt(left));
          h = setInterval(function () {
            left--;
            say(t, left > 0 ? fmt(left) : 'Time');
            if (left <= 0) {
              clearInterval(h); h = null;
              t.classList.remove('run'); t.classList.add('done');
              if (!q.classList.contains('revealed')) status.textContent = 'Time is up for ' + name;
            }
          }, 1000);
        }
        if (e.detail) t.blur();                           // mouse click: a later Space scrolls the page
      });
      bar.appendChild(t);
      bar.appendChild(status);
    }

    var r = makeButton('qc-reset', 'Reset', name);
    r.hidden = true;
    r.addEventListener('click', function (e) {
      clear(q);
      stopTimer();
      if (!e.detail) lis[0].querySelector('.qc-choice').focus();    // Reset is gone now: the keyboard goes on from the choices
    });
    bar.appendChild(r);

    sol.parentNode.insertBefore(bar, sol);
    q.classList.add('qc-ready');                          // shared.css hides the answer only from here on
  }

  function init() {
    var boxes = document.querySelectorAll('.quick-check');
    for (var i = 0; i < boxes.length; i++) setup(boxes[i], i);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
