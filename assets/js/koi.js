/* Pixel koi swimming through the sky, behind the page.
   Each koi is drawn as a smooth shape on a tiny canvas (1 px = 1 tile), then
   repainted as square tiles. Move the pointer near one and it darts away;
   click the open sky to drop food. Pauses in background tabs and respects
   prefers-reduced-motion. */
(function () {
    var canvas = document.getElementById('koi');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var low = document.createElement('canvas'), lx = low.getContext('2d', { willReadFrequently: true });
    var water = document.createElement('canvas'), wx = water.getContext('2d');
    var CELL = 7, W, H, dpr, cols, rows, fish = [], food = [], mouse = { x: -999, y: -999 };
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var paused = still || (function () { try { return localStorage.getItem('koi') === 'off'; } catch (e) { return false; } })();

    // body, patches [along the body 0..1, sideways -1..1, radius], fins
    var O = '#dd6b35', K = '#24201e', C = '#f4d9c4', B = '#5f8fb8', D = '#3f6d96';
    var KINDS = [
        { body: O, fin: '#eb9767', back: '#b84e20', spots: [[.2, .2, .1, K], [.47, -.5, .13, K], [.74, .35, .1, K]] },
        { body: K, fin: '#5b514c', back: '#0f0d0c', spots: [[.08, 0, .1, O], [.36, .3, .16, O], [.64, -.3, .13, O], [.9, .1, .08, O]] },
        { body: B, fin: '#e48a5a', back: D, spots: [[.05, 0, .09, C], [.4, .95, .13, O], [.4, -.95, .13, O], [.72, .9, .1, O], [.72, -.9, .1, O]] },
        { body: C, fin: '#efc3a4', back: '#e2b797', spots: [[.12, 0, .13, O], [.42, .15, .19, O], [.76, -.1, .13, O]] }
    ];
    var N = 16, T = 6;

    function rnd(a, b) { return a + Math.random() * (b - a); }
    // aim for the open sky beside the content most of the time
    function target(f) {
        var box = document.querySelector('.container .bg-white, .container');
        var r = box ? box.getBoundingClientRect() : { left: W * .15, right: W * .85 };
        var side = f.x < W / 2 ? 1 : 0, open = r.left > 70;
        if (Math.random() < .45) side = 1 - side;
        f.tx = open && Math.random() < .8 ? (side ? rnd(r.right + 10, W + 30) : rnd(-30, r.left - 10)) : rnd(0, W);
        f.ty = rnd(H * .12, H * .94);
    }
    function make(kind, len, x, y) {
        var f = { k: KINDS[kind], L: len, x: x, y: y, a: rnd(0, 6.28), ph: rnd(0, 6), v: 30, boost: 0, p: [] };
        for (var i = 0; i < N + T; i++) f.p.push([x - i * 8 * Math.cos(f.a), y - i * 8 * Math.sin(f.a)]);
        target(f);
        return f;
    }
    function resize() {
        W = window.innerWidth; H = window.innerHeight; dpr = Math.min(window.devicePixelRatio || 1, 2);
        canvas.width = W * dpr; canvas.height = H * dpr;
        cols = Math.ceil(W / CELL); rows = Math.ceil(H / CELL);
        low.width = cols; low.height = rows; water.width = W; water.height = H;
        if (!fish.length) {
            var s = W < 768 ? .62 : 1;
            fish = [make(0, 250 * s, W * .07, H * .36), make(1, 215 * s, W * .93, H * .3), make(2, 290 * s, W * .92, H * .74)];
            if (W >= 768) fish.push(make(3, 170, W * .06, H * .8), make(0, 135, W * .5, H * .95));
            for (var i = 0; i < 160; i++) fish.forEach(function (f) { move(f, .05); });
        }
        ripples(performance.now() / 1000);
    }

    function move(f, dt) {
        var gx = f.tx, gy = f.ty, i;
        if (food.length) {
            var best = food[0], bd = 1e9;
            food.forEach(function (o) { var d = Math.hypot(o.x - f.x, o.y - f.y); if (d < bd) { bd = d; best = o; } });
            if (bd < 620) { gx = best.x; gy = best.y; f.boost = Math.max(f.boost, .7); if (bd < 16) best.eaten = true; }
        } else if (Math.hypot(gx - f.x, gy - f.y) < 60) target(f);
        var want = Math.atan2(gy - f.y, gx - f.x), md = Math.hypot(mouse.x - f.x, mouse.y - f.y);
        if (md < 110 && !food.length) { want = Math.atan2(f.y - mouse.y, f.x - mouse.x); f.boost = 2.2; }
        var da = Math.atan2(Math.sin(want - f.a), Math.cos(want - f.a)), turn = .75 + f.boost;
        f.a += Math.max(-turn, Math.min(turn, da * 1.2)) * dt;
        f.boost *= Math.pow(.35, dt);
        var v = (24 + f.L * .06) * (1 + f.boost * 1.5);
        f.ph += dt * (2.5 + f.boost * 3.2);
        var h = f.a + Math.sin(f.ph) * .16;
        f.x += Math.cos(h) * v * dt; f.y += Math.sin(h) * v * dt;
        f.p[0][0] = f.x; f.p[0][1] = f.y;
        var seg = f.L * .8 / (N - 1);
        for (i = 1; i < N + T; i++) {
            var a = f.p[i - 1], b = f.p[i], d = Math.hypot(a[0] - b[0], a[1] - b[1]) || 1;
            b[0] = a[0] + (b[0] - a[0]) / d * seg; b[1] = a[1] + (b[1] - a[1]) / d * seg;
        }
    }

    function draw(f) {
        var n = N + T, s = [], i, u;
        for (i = 0; i < n; i++) {                       // spine plus the swimming wave
            var q = f.p[Math.max(0, i - 1)], r = f.p[Math.min(n - 1, i + 1)];
            var tx = q[0] - r[0], ty = q[1] - r[1], d = Math.hypot(tx, ty) || 1;
            u = i / (N - 1); tx /= d; ty /= d;
            var off = f.L * .055 * Math.pow(u, 1.5) * Math.sin(f.ph - u * 4.2);
            s.push({ x: f.p[i][0] - ty * off, y: f.p[i][1] + tx * off, tx: tx, ty: ty });
        }
        var half = function (u) { return f.L * .108 * Math.pow(Math.sin(Math.PI * (u * .85 + .1)), .8); };
        var at = function (u) { return s[Math.round(u * (N - 1))]; };
        var leaf = function (p, ang, len, wid) {
            var a = Math.atan2(p.ty, p.tx) + ang, side = ang > 0 ? 1 : -1, w = half(.3) * .7;
            lx.save(); lx.translate(p.x - p.ty * w * side, p.y + p.tx * w * side); lx.rotate(a);
            lx.beginPath(); lx.moveTo(0, -wid * .3); lx.quadraticCurveTo(len * .6, -wid, len, 0); lx.quadraticCurveTo(len * .6, wid * .9, 0, wid * .3);
            lx.fill(); lx.restore();
        };
        var flap = Math.sin(f.ph * .8) * .25;
        lx.globalAlpha = .8; lx.fillStyle = f.k.fin;
        leaf(at(.27), 2.05 + flap, f.L * .19, f.L * .06); leaf(at(.27), -2.05 + flap, f.L * .19, f.L * .06);
        leaf(at(.62), 2.5 - flap, f.L * .11, f.L * .035); leaf(at(.62), -2.5 - flap, f.L * .11, f.L * .035);
        lx.beginPath();                                 // forked tail
        var b = s[N - 2], e = s[n - 1], m = s[n - 4], sp = f.L * .105;
        lx.moveTo(b.x, b.y);
        lx.quadraticCurveTo(m.x - m.ty * sp * .5, m.y + m.tx * sp * .5, e.x - e.ty * sp, e.y + e.tx * sp);
        lx.lineTo(m.x, m.y);
        lx.lineTo(e.x + e.ty * sp, e.y - e.tx * sp);
        lx.quadraticCurveTo(m.x + m.ty * sp * .5, m.y - m.tx * sp * .5, b.x, b.y);
        lx.fill();
        lx.globalAlpha = 1;
        lx.save(); lx.beginPath();                      // body
        var hd = s[0];
        lx.moveTo(hd.x + hd.tx * f.L * .035, hd.y + hd.ty * f.L * .035);
        for (i = 0; i < N; i++) { u = half(i / (N - 1)); lx.lineTo(s[i].x - s[i].ty * u, s[i].y + s[i].tx * u); }
        for (i = N - 1; i >= 0; i--) { u = half(i / (N - 1)); lx.lineTo(s[i].x + s[i].ty * u, s[i].y - s[i].tx * u); }
        lx.closePath(); lx.fillStyle = f.k.body; lx.fill(); lx.clip();
        f.k.spots.forEach(function (o) {
            var p = at(o[0]), w = half(o[0]) * o[1];
            lx.fillStyle = o[3]; lx.beginPath(); lx.ellipse(p.x - p.ty * w, p.y + p.tx * w, f.L * o[2] * .75, f.L * o[2] * .5, Math.atan2(p.ty, p.tx), 0, 7); lx.fill();
        });
        lx.globalAlpha = .5; lx.strokeStyle = f.k.back; lx.lineWidth = f.L * .03; lx.beginPath();
        for (i = 4; i < N - 2; i++) lx.lineTo(s[i].x, s[i].y);
        lx.stroke(); lx.restore();
    }

    // drifting dashes, like light on water
    function hash(x, y) { var n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); }
    function noise(x, y) {
        var xi = Math.floor(x), yi = Math.floor(y), a = x - xi, b = y - yi;
        a = a * a * (3 - 2 * a); b = b * b * (3 - 2 * b);
        return (hash(xi, yi) * (1 - a) + hash(xi + 1, yi) * a) * (1 - b) + (hash(xi, yi + 1) * (1 - a) + hash(xi + 1, yi + 1) * a) * b;
    }
    function ripples(t) {
        wx.clearRect(0, 0, W, H);
        for (var y = 74; y < H; y += 10) {
            var g = y / H;
            wx.fillStyle = 'rgb(' + Math.round(62 + 122 * g) + ',' + Math.round(112 - 28 * g) + ',' + Math.round(158 - 112 * g) + ')';
            for (var x = (y / 10 % 2) * 7; x < W; x += 14) {
                var v = noise(x * .0075 - t * .05, y * .013 + t * .025);
                if (v > .6) { wx.globalAlpha = Math.min(.62, (v - .6) * 2.6); wx.fillRect(x, y, 7, 1.6); }
            }
        }
        wx.globalAlpha = 1;
    }

    function paint(t) {
        lx.setTransform(1, 0, 0, 1, 0, 0); lx.clearRect(0, 0, cols, rows); lx.setTransform(1 / CELL, 0, 0, 1 / CELL, 0, 0);
        fish.forEach(draw);
        var px = lx.getImageData(0, 0, cols, rows).data, tick = Math.floor(t * 2.2);
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0); ctx.clearRect(0, 0, W, H);
        ctx.drawImage(water, 0, 0);
        for (var r = 0, i = 0; r < rows; r++) for (var c = 0; c < cols; c++, i += 4) {
            var a = px[i + 3] / 255;
            if (a < .14) continue;
            var h = hash(c + tick * 13, r), dim = h > .95 ? .72 : 1, z = (CELL - 1.1) * (.5 + .5 * a), o = (CELL - z) / 2;
            ctx.globalAlpha = Math.min(1, .3 + a * .7) * (h < .05 ? .7 : 1);
            ctx.fillStyle = 'rgb(' + (px[i] * dim | 0) + ',' + (px[i + 1] * dim | 0) + ',' + (px[i + 2] * dim | 0) + ')';
            ctx.fillRect(c * CELL + o, r * CELL + o, z, z);
        }
        ctx.globalAlpha = 1; ctx.fillStyle = '#c4552a';
        food.forEach(function (o) {
            ctx.fillRect(o.x - 3, o.y - 3, 6, 6);
            var k = Math.min(1, (t - o.t) / 1.2); if (k >= 1) return;
            ctx.globalAlpha = 1 - k;
            for (var q = 0; q < 20; q++) ctx.fillRect(o.x + Math.cos(q * .314) * k * 60 - 2, o.y + Math.sin(q * .314) * k * 60 - 2, 4, 4);
            ctx.globalAlpha = 1;
        });
    }

    var last = 0, lastWater = 0, raf = 0;
    function loop(ms) {
        raf = requestAnimationFrame(loop);
        if (ms - last < 31) return;                     // about 30 fps is plenty
        var dt = Math.min(.06, (ms - last) / 1000), t = ms / 1000; last = ms;
        fish.forEach(function (f) { move(f, dt); });
        food = food.filter(function (o) { return !o.eaten && t - o.t < 14; });
        if (t - lastWater > .12) { ripples(t); lastWater = t; }
        paint(t);
    }
    function sync() {
        cancelAnimationFrame(raf); raf = 0;
        if (!paused && !document.hidden) raf = requestAnimationFrame(loop);
        var b = document.getElementById('koi-toggle');
        if (b) { b.querySelector('.l-en').textContent = paused ? 'Let the fish swim' : 'Pause the fish'; b.querySelector('.l-zh').textContent = paused ? '让鱼游起来' : '让鱼停下'; b.setAttribute('aria-pressed', paused); }
    }
    window.addEventListener('resize', function () { resize(); paint(performance.now() / 1000); });
    window.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { mouse.x = e.clientX; mouse.y = e.clientY; } });
    document.addEventListener('pointerleave', function () { mouse.x = mouse.y = -999; });
    document.addEventListener('click', function (e) {
        if (e.target.closest('.bg-white, nav, footer, a, button, blockquote') || paused) return;
        food.push({ x: e.clientX, y: e.clientY, t: performance.now() / 1000 }); if (food.length > 5) food.shift();
        fish.forEach(function (f) { f.boost = Math.max(f.boost, .5); });
    });
    document.addEventListener('visibilitychange', sync);
    var btn = document.getElementById('koi-toggle');
    if (btn) btn.addEventListener('click', function () {
        paused = !paused; try { localStorage.setItem('koi', paused ? 'off' : 'on'); } catch (e) {}
        sync();
    });
    resize(); paint(performance.now() / 1000); sync();
})();
