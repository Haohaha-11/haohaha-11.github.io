(function () {
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelectorAll('[data-works-fold]').forEach(function (box) {
        var row = box.querySelector('.fold-row'), cap = box.querySelector('.fold-caption');
        var strips = [].slice.call(row.children), timer, touch = false;
        function size() { row.style.setProperty('--open-width', Math.round(row.clientWidth * .5) + 'px'); }
        function open(s) {
            strips.forEach(function (e) {
                var on = e === s, v = e.querySelector('video');
                e.classList.toggle('is-open', on); e.setAttribute('aria-pressed', on);
                if (v) { if (on && !calm) v.play().catch(function () {}); else v.pause(); }
            });
            cap.firstElementChild.textContent = s.dataset.title; cap.lastElementChild.textContent = s.dataset.meta;
        }
        strips.forEach(function (s, i) {
            s.addEventListener('pointerenter', function (e) { touch = e.pointerType !== 'mouse'; if (!touch) { clearTimeout(timer); timer = setTimeout(function () { open(s); }, 120); } });
            s.addEventListener('pointerleave', function () { clearTimeout(timer); });
            s.addEventListener('click', function () {
                if (!s.classList.contains('is-open')) return open(s);
                var t = document.querySelector(s.dataset.target);
                if (t) t.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
            });
            s.addEventListener('keydown', function (e) {
                var n = strips[i + ({ ArrowRight: 1, ArrowLeft: -1 }[e.key] || 0)];
                if (n && n !== s) { e.preventDefault(); n.focus(); open(n); }
            });
        });
        size(); window.addEventListener('resize', size); open(strips[strips.length - 1]);
    });
})();
