/* Folded works strip: a paper concertina in 3D.
   State lives on the fold lines (x, z). A panel simply spans two neighbouring
   lines, so the creases always meet, also half-way through an animation. */
(function () {
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    document.querySelectorAll('[data-works-fold]').forEach(function (box) {
        var row = box.querySelector('.fold-row'), cap = box.querySelector('.fold-caption');
        var P = [].slice.call(row.children), n = P.length, cur = n - 1, W = 0, openW = 0, timer, raf = 0;
        var x = [], z = [], tx = [], tz = [], unfolded = false, last = 0;
        box.classList.add('is-3d');

        function goal() {
            var closed = (W - openW) / (n - 1), depth = Math.min(95, closed * 1.05), i;
            for (i = 0; i <= n; i++) {
                if (unfolded) {
                    tx[i] = i <= cur ? i * closed : openW + (i - 1) * closed;
                    tz[i] = (i <= cur ? cur - i : i - cur - 1) % 2 ? -depth : 0;
                } else {                                // still a closed booklet
                    tx[i] = W / 2 + (i - n / 2) * W * .035;
                    tz[i] = i % 2 ? -depth * 1.5 : 0;
                }
            }
        }
        function place() {
            P.forEach(function (p, i) {
                var dx = x[i + 1] - x[i], dz = z[i + 1] - z[i], w = Math.hypot(dx, dz), a = Math.atan2(-dz, dx), s = Math.sin(a);
                p.style.width = w + .6 + 'px';
                p.style.transform = 'translate3d(' + x[i] + 'px,0,' + z[i] + 'px) rotateY(' + a + 'rad)';
                p.style.setProperty('--shade', (s > 0 ? s * .46 : -s * .12).toFixed(3));
                p.style.setProperty('--crease', Math.min(1, Math.abs(s) * 1.6).toFixed(3));
            });
        }
        function step(now) {
            var move = 0, i, k = 1 - Math.exp(-Math.min(64, last ? now - last : 16) / 125);
            last = now;
            for (i = 0; i <= n; i++) {
                x[i] += (tx[i] - x[i]) * k; z[i] += (tz[i] - z[i]) * k;
                move = Math.max(move, Math.abs(tx[i] - x[i]), Math.abs(tz[i] - z[i]));
            }
            if (move < .3) { x = tx.slice(); z = tz.slice(); }
            place();
            raf = move < .3 ? (last = 0) : requestAnimationFrame(step);
        }
        function run() { goal(); if (calm) { x = tx.slice(); z = tz.slice(); place(); } else if (!raf) raf = requestAnimationFrame(step); }
        function size() {
            W = row.clientWidth; openW = Math.round(W * (W < 600 ? .52 : .47));
            row.style.setProperty('--open-width', openW + 'px'); goal(); x = tx.slice(); z = tz.slice(); place();
        }
        function open(i) {
            cur = (i + n) % n;
            P.forEach(function (e, j) {
                var on = j === cur, v = e.querySelector('video');
                e.classList.toggle('is-open', on); e.setAttribute('aria-pressed', on);
                if (v) { if (on && !calm) v.play().catch(function () {}); else v.pause(); }
            });
            cap.querySelector('strong').textContent = P[cur].dataset.title;
            cap.querySelector('.l-en').textContent = P[cur].dataset.meta;
            cap.querySelector('.l-zh').textContent = P[cur].dataset.metaZh;
            run();
        }
        P.forEach(function (p, i) {
            p.addEventListener('pointerenter', function (e) { if (e.pointerType === 'mouse' && unfolded) { clearTimeout(timer); timer = setTimeout(function () { open(i); }, 160); } });
            p.addEventListener('pointerleave', function () { clearTimeout(timer); });
            p.addEventListener('click', function () {
                if (i !== cur) return open(i);
                var t = document.querySelector(p.dataset.target);
                if (t) t.scrollIntoView({ behavior: calm ? 'auto' : 'smooth', block: 'start' });
            });
            p.addEventListener('keydown', function (e) {
                var d = { ArrowRight: 1, ArrowLeft: -1 }[e.key];
                if (d) { e.preventDefault(); open(cur + d); P[cur].focus(); }
            });
        });
        box.querySelectorAll('[data-step]').forEach(function (b) { b.addEventListener('click', function () { open(cur + Number(b.dataset.step)); }); });
        window.addEventListener('resize', size);
        size();
        if (calm || !window.IntersectionObserver) { unfolded = true; open(cur); }
        else {
            var io = new IntersectionObserver(function (es) {
                if (!es[0].isIntersecting) return;
                io.disconnect(); setTimeout(function () { unfolded = true; open(cur); }, 350);
            }, { threshold: .7 });
            io.observe(row);
        }
    });
})();
