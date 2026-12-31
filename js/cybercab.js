// Viren Khandal's site: a low-poly Cybercab, rasterised in software and drawn as pixel art.
// No dependencies. Drag to turn it; click it (or the button) to open the doors and trunk.
(function () {
'use strict';
var RAMP = '.:-=+*#%@';
var TOKENS = [['LL', 'M', ' serving'], ['GPU', ' performance', ' engineering'], ['RL', ' post', '-training'], ['inference', ' gate', 'ways'], ['GPU', ' infra', 'structure'], ['kernel', '-level work', ' with NVIDIA', ' and AMD']];
function streamText(t, still) {
  if (still) return TOKENS[0].join('');
  var k = Math.floor(t / 2800) % TOKENS.length, n = Math.floor((t % 2800) / 260) + 1;
  return TOKENS[k].slice(0, n).join('');
}

// Mesh building. x runs front (-) to back (+), y is up, z is across.
// Materials: G gold body, d gold wheel cover, g glass, w tyre, l white light, r red light, k black interior.
function Builder() {
  var T = [];
  var B = {
    T: T,
    tri: function (a, b, c, m) { T.push([a, b, c, m]); },
    quad: function (a, b, c, d, m) { T.push([a, b, c, m]); T.push([a, c, d, m]); },
    box: function (cx, cy, cz, sx, sy, sz, m) {
      var x0 = cx - sx / 2, x1 = cx + sx / 2, y0 = cy - sy / 2, y1 = cy + sy / 2, z0 = cz - sz / 2, z1 = cz + sz / 2;
      var v = [[x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]];
      [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [3, 2, 6, 7], [0, 3, 7, 4], [1, 2, 6, 5]].forEach(function (q) { B.quad(v[q[0]], v[q[1]], v[q[2]], v[q[3]], m); });
    },
    wheel: function (cx, r, zo, zi, hubR, hubMat) {
      [1, -1].forEach(function (s) {
        var n = 14, out = [], inn = [], hub = [];
        for (var k = 0; k < n; k++) {
          var a = k / n * Math.PI * 2, c = Math.cos(a), d = Math.sin(a);
          out.push([cx + c * r, r + d * r, s * zo]); inn.push([cx + c * r, r + d * r, s * zi]); hub.push([cx + c * hubR, r + d * hubR, s * (zo + .012)]);
        }
        for (k = 0; k < n; k++) {
          var j = (k + 1) % n;
          B.tri([cx, r, s * zo], out[k], out[j], 'w'); B.quad(out[k], out[j], inn[j], inn[k], 'w'); B.tri([cx, r, s * (zo + .012)], hub[k], hub[j], hubMat);
        }
      });
    },
    // car shell from a side profile P [[x, y]], half-widths HW, top strip materials
    shell: function (P, HW, lower, mats) {
      function v(i, s) { return [P[i][0], P[i][1], s * HW[i]]; }
      [1, -1].forEach(function (s) {
        var L = lower.map(function (i) { return v(i, s); });
        for (var i = 1; i < L.length - 1; i++) B.tri(L[0], L[i], L[i + 1], mats.side);
      });
      for (var i = 0; i < P.length - 1; i++) if (mats.top[i]) B.quad(v(i, 1), v(i + 1, 1), v(i + 1, -1), v(i, -1), mats.top[i]);
      return v;
    },
  };
  return B;
}

// Cybercab: 4.45 m long, 1.75 m wide, 1.41 m tall. Gold all over, glass canopy, no rear window, covered gold wheels.
// The two butterfly doors are separate panels hinged on the A-pillar line.
function cybercab() {
  var B = Builder();
  var P = [[-2.22, .2], [-2.22, .56], [-2.06, .7], [-1.22, .86], [-.12, 1.37], [.55, 1.41], [1.42, 1.22], [2.14, .93], [2.22, .64], [2.2, .2]];
  var HW = [.8, .82, .84, .875, .66, .66, .72, .8, .84, .82];
  var v = B.shell(P, HW, [0, 1], { side: 'G', top: ['G', 'l', 'G', 'g', 'g', 'G', 'G', 'G', 'G'] });
  B.box(2.19, .86, 0, .05, .045, 1.56, 'r');
  var XA = -.95, XB = .55, hinge = {};
  function belt(x, s) { var t = (x + 1.22) / 3.36; return [x, .86 + .07 * t, s * (.875 - .075 * t)]; }
  function low(x, y, s) { var b = belt(x, s), zb = .8 + .02 * (x + 2.22) / 4.42, k = (y - .2) / (b[1] - .2); return [x, y, s * (zb + (Math.abs(b[2]) - zb) * k)]; }
  B.T.forEach(function (t, i) { t[5] = 1 + (i >> 1); });
  B.T[12][4] = 'T'; B.T[13][4] = 'T';
  hinge.T = { p: v(6, 1), d: [0, 0, 1], sign: 1, max: 1.15 };
  if (swing(v(7, 1), hinge.T, .5)[1] < v(7, 1)[1]) hinge.T.sign = -1;
  // easter egg in the trunk: a GPU with two fans and a row of status LEDs
  B.box(1.8, .74, 0, .6, .1, 1.3, 'k');
  function fan(pts, m, d, g) { for (var i = 1; i < pts.length - 1; i++) B.T.push([pts[0], pts[i], pts[i + 1], m, d || 0, g || 0]); }
  [1, -1].forEach(function (s) {
    var u = (XA + 1.22) / 1.1, ap = [XA, .86 + .51 * u, s * (.875 - .215 * u)], S = belt(.8, s);
    fan([v(0, s), v(1, s), v(2, s), v(3, s), belt(XA, s), low(XA, .2, s)], 'G', 0, 20);
    fan([low(XB, .2, s), belt(XB, s), v(7, s), v(8, s), v(9, s)], 'G', 0, 20);
    fan([low(XA, .2, s), low(XA, .3, s), low(XB, .3, s), low(XB, .2, s)], 'G', 0, 20);
    fan([v(3, s), ap, belt(XA, s)], 'g');
    fan([belt(XB, s), v(5, s), S], 'g');
    fan([S, v(5, s), v(6, s), v(7, s)], 'G', 0, 21);
    fan([low(XA, .3, s), belt(XA, s), belt(XB, s), low(XB, .3, s)], 'G', s, 22);
    fan([belt(XA, s), ap, v(4, s), v(5, s), belt(XB, s)], 'g', s);
    var a = v(3, s), b = v(4, s), d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], n = Math.hypot(d[0], d[1], d[2]);
    d = [d[0] / n + .9, d[1] / n, d[2] / n]; n = Math.hypot(d[0], d[1], d[2]);
    hinge[s] = { p: b, d: [d[0] / n, d[1] / n, d[2] / n], sign: 1 };
    var t = swing(low(XB, .3, s), hinge[s], .8);
    if (Math.abs(t[2]) < Math.abs(low(XB, .3, s)[2])) hinge[s].sign = -1;
  });
  // cabin: dark tub, two seats, a screen
  B.box(-.15, .42, 0, 1.9, .3, 1.5, 'k');
  [1, -1].forEach(function (s) { B.box(.05, .66, s * .36, .5, .2, .5, 'k'); B.box(.36, .92, s * .36, .16, .62, .5, 'k'); });
  B.box(-.86, .86, 0, .06, .26, .5, 'l');
  B.wheel(-1.45, .36, .875, .62, .245, 'd'); B.wheel(1.42, .36, .875, .62, .245, 'd');
  return { name: 'cybercab', label: 'Cybercab', T: B.T, axis: 0, lo: -2.3, hi: 2.3, zoom: 1.22, yc: .8, hinge: hinge, swingMax: 1.3, glow: [2.5, 1.1] };
}
function swing(p, h, ang) {
  ang *= h.sign;
  var c = Math.cos(ang), s = Math.sin(ang), d = h.d, x = p[0] - h.p[0], y = p[1] - h.p[1], z = p[2] - h.p[2];
  var dot = d[0] * x + d[1] * y + d[2] * z;
  return [
    h.p[0] + x * c + (d[1] * z - d[2] * y) * s + d[0] * dot * (1 - c),
    h.p[1] + y * c + (d[2] * x - d[0] * z) * s + d[1] * dot * (1 - c),
    h.p[2] + z * c + (d[0] * y - d[1] * x) * s + d[2] * dot * (1 - c)];
}

var CAR = cybercab();
// material -> [layer, mode]. Layers: 0 floor, 1 black parts, 2 orange, 3 gold, 4 white, 5 red.
var MAT = { G: [3, 1], d: [3, 1], g: [1, 2], w: [1, 3], l: [4, 5], r: [5, 5], k: [1, 1] };

function renderScene(cols, rows, model, o) {
  var n = cols * rows, L = [], zb = new Float32Array(n), gb = new Int16Array(n), i, j;
  for (j = 0; j < 6; j++) { L.push(new Array(n)); for (i = 0; i < n; i++) L[j][i] = ' '; }
  for (i = 0; i < n; i++) zb[i] = 1e9;
  var cy = Math.cos(o.yaw), sy = Math.sin(o.yaw), cp = Math.cos(o.pitch), sp = Math.sin(o.pitch), D = 10, F = o.f * model.zoom;
  function xf(p) {
    var x = p[0] * cy + p[2] * sy, z = -p[0] * sy + p[2] * cy, y = p[1] - model.yc;
    var y2 = y * cp + z * sp, z2 = z * cp - y * sp + D;
    return [o.cx + x / z2 * F, o.cy - y2 / z2 * F, z2, x, y2, p[model.axis], p[1]];
  }
  var LX = -.38, LY = .58, LZ = -.72, span = model.hi - model.lo, sweep = model.lo + span * o.sweep, band = span * .016;
  var T = model.T;
  for (var t = 0; t < T.length; t++) {
    var tr = T[t], hk = tr[4] === 'T' ? (o.trunk || 0) : (o.door || 0), hg = tr[4] && hk ? model.hinge[tr[4]] : null, da = hg ? hk * (hg.max || model.swingMax) : 0;
    var a = xf(hg ? swing(tr[0], hg, da) : tr[0]), b = xf(hg ? swing(tr[1], hg, da) : tr[1]), c = xf(hg ? swing(tr[2], hg, da) : tr[2]), mat = MAT[tr[3]];
    var ux = b[3] - a[3], uy = b[4] - a[4], uz = b[2] - a[2], vx = c[3] - a[3], vy = c[4] - a[4], vz = c[2] - a[2];
    var nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx, nl = Math.hypot(nx, ny, nz) || 1;
    if (nz > 0) { nx = -nx; ny = -ny; nz = -nz; }
    var I = Math.min(1, .16 + .84 * Math.max(0, (nx * LX + ny * LY + nz * LZ) / nl));
    var x0 = Math.max(0, Math.floor(Math.min(a[0], b[0], c[0]))), x1 = Math.min(cols - 1, Math.ceil(Math.max(a[0], b[0], c[0])));
    var y0 = Math.max(0, Math.floor(Math.min(a[1], b[1], c[1]))), y1 = Math.min(rows - 1, Math.ceil(Math.max(a[1], b[1], c[1])));
    var den = (b[1] - c[1]) * (a[0] - c[0]) + (c[0] - b[0]) * (a[1] - c[1]);
    if (Math.abs(den) < 1e-9) continue;
    for (var y = y0; y <= y1; y++) for (var x = x0; x <= x1; x++) {
      var px = x + .5, py = y + .5;
      var w0 = ((b[1] - c[1]) * (px - c[0]) + (c[0] - b[0]) * (py - c[1])) / den;
      var w1 = ((c[1] - a[1]) * (px - c[0]) + (a[0] - c[0]) * (py - c[1])) / den, w2 = 1 - w0 - w1;
      if (w0 < -.001 || w1 < -.001 || w2 < -.001) continue;
      var z = w0 * a[2] + w1 * b[2] + w2 * c[2], k = y * cols + x;
      if (z >= zb[k]) continue;
      var co = w0 * a[5] + w1 * b[5] + w2 * c[5];
      if (co > o.reveal) continue;
      zb[k] = z; gb[k] = tr[5] || 0;
      for (j = 0; j < 6; j++) L[j][k] = ' ';
      var layer = mat[0], mode = mat[1], ch;
      var wy = w0 * a[6] + w1 * b[6] + w2 * c[6];
      if (mode === 1) {
        var hh = Math.max(0, Math.min(1, wy / 1.4)), sv = I * (.74 + .34 * hh), gid = tr[5] || 0;
        if (gid >= 20 && gid <= 22 && !(gid === 22 && o.door > .02)) {
          var bl = .86 + .07 * (co + 1.22) / 3.36;
          if (wy > bl - .06) sv += .24; else if (wy < .37) sv -= .26; else if (wy < .47) sv -= .1;
          if (Math.min(Math.hypot(co + 1.45, wy - .36), Math.hypot(co - 1.42, wy - .36)) < .47) sv = 0;
        }
        ch = RAMP[Math.floor(Math.max(0, Math.min(.999, sv)) * 9)];
      }
      else if (mode === 2) { ch = I > .55 ? '/' : ':'; var gp = (((co * .9 + wy * 1.5 + o.yaw * .35) % 1.3) + 1.3) % 1.3; if (gp < .09 || (gp > .16 && gp < .19)) ch = 'S'; }
      else if (mode === 3) ch = '#';
      else if (mode === 5) ch = '=';
      else ch = I > .8 ? '@' : I > .45 ? '#' : '+';
      if (mode === 1 && (Math.abs(co - sweep) < band || o.reveal - co < band * 1.5)) { layer = 4; ch = '@'; }
      L[layer][k] = ch;
    }
  }
  // panel seams: a dark pixel where two body panels meet
  for (i = 0; i < n - cols; i++) {
    if (L[3][i] === ' ') continue;
    if ((L[3][i + 1] !== ' ' && gb[i + 1] !== gb[i] && (i + 1) % cols) || (L[3][i + cols] !== ' ' && gb[i + cols] !== gb[i])) L[3][i] = '`';
  }
  // glow on the floor under the car
  if (model.glow) for (var ux = -model.glow[0]; ux <= model.glow[0]; ux += .012) for (var uz = -model.glow[1]; uz <= model.glow[1]; uz += .014) {
    var ex = Math.abs(ux) / model.glow[0], ez = Math.abs(uz) / model.glow[1], er = ex * ex + ez * ez;
    if (er > 1) continue;
    var qg = xf([ux, 0, uz]), gx = Math.floor(qg[0]), gy = Math.floor(qg[1]);
    if (gx < (o.fx || 0) || gx >= cols || gy < 0 || gy >= rows) continue;
    var gk = gy * cols + gx;
    if (zb[gk] > 1e8) L[3][gk] = er > .55 ? '.' : ':';
  }
  for (var g = -7; g <= 7; g++) for (var s = -7; s <= 7; s += .03) {
    for (var e = 0; e < 2; e++) {
      var gs = 1 / model.zoom, p = e ? [g * gs, 0, s * gs] : [s * gs, 0, g * gs];
      if (g * g + s * s > 49) continue;
      var q = xf(p), qx = Math.floor(q[0]), qy = Math.floor(q[1]);
      if (qx < (o.fx || 0) || qx >= cols || qy < 0 || qy >= rows) continue;
      var kk = qy * cols + qx;
      if (zb[kk] > 1e8) L[0][kk] = (Math.abs(s - Math.round(s)) < .05) ? '+' : '.';
    }
  }
  return L;
}

// ---- page controller -------------------------------------------------------
var PX = 3;                     // size of one drawn pixel, in CSS pixels
var stage = document.getElementById('stage');
var canvas = document.getElementById('car');
var doorBtn = document.getElementById('doors');
var streamEl = document.getElementById('stream');
var introEl = document.getElementById('intro');
if (!stage || !canvas || !canvas.getContext) return;
var trisEl = document.getElementById('tris');
if (trisEl) trisEl.textContent = CAR.T.length;
var ctx = canvas.getContext('2d'), img = null, W = 0, H = 0, view = null;
var reduce = window.matchMedia('(prefers-reduced-motion: reduce)');
var yaw = -.72, pitch = .22, vel = 0, doorK = 0, open = false, drag = null;
var start = performance.now(), last = 0, lastDraw = 0, visible = true, raf = 0;

var GOLD = [];
for (var gi = 0; gi < 9; gi++) {
  var gt = gi / 8, ga = gt < .75 ? [78, 56, 16] : [220, 184, 112], gb2 = gt < .75 ? [220, 184, 112] : [255, 238, 188], gu = gt < .75 ? gt / .75 : (gt - .75) / .25;
  GOLD.push([ga[0] + (gb2[0] - ga[0]) * gu, ga[1] + (gb2[1] - ga[1]) * gu, ga[2] + (gb2[2] - ga[2]) * gu]);
}

function layout() {
  var r = stage.getBoundingClientRect();
  var w = Math.max(1, Math.round(r.width / PX)), h = Math.max(1, Math.round(r.height / PX));
  if (w !== W || h !== H) { W = canvas.width = w; H = canvas.height = h; img = ctx.createImageData(W, H); }
  var wide = window.matchMedia('(min-width: 900px)').matches;
  if (wide && introEl) {
    // keep the car and the floor clear of the text column on the left
    var fx = Math.min(W * .6, Math.max(0, (introEl.getBoundingClientRect().right - r.left) / PX + 8));
    view = { fx: fx, cx: (fx + W) / 2 + (W - fx) * .04, cy: H * .54, f: Math.min(340, (W - fx) / .8) };
  } else {
    view = { fx: 0, cx: W / 2, cy: H * .56, f: Math.min(230, W * 1.39) };
  }
}

function draw(ms, still) {
  if (!img) return;
  var dark = !document.documentElement.classList.contains('light');
  var k = doorK, ease = k * k * (3 - 2 * k), span = CAR.hi - CAR.lo, grow = still ? 2 : Math.min(2, ms / 900);
  var L = renderScene(W, H, CAR, {
    yaw: yaw, pitch: pitch, door: ease, trunk: ease,
    cx: view.cx, cy: view.cy, f: view.f, fx: view.fx,
    sweep: still ? 9 : ((ms * .00028) % 1.6) - .2, reveal: grow >= 1.1 ? 1e9 : CAR.lo + span * grow
  });
  var d = img.data, floor = dark ? [38, 38, 38] : [214, 214, 214], cross = dark ? [84, 70, 40] : [170, 150, 100];
  for (var i = 0, n = W * H; i < n; i++) {
    var c = null, ch;
    if (L[5][i] !== ' ') c = [255, 69, 58];
    else if ((ch = L[4][i]) !== ' ') c = ch === '@' ? [255, 246, 220] : [255, 255, 255];
    else if ((ch = L[3][i]) !== ' ') c = ch === '`' ? [52, 36, 8] : GOLD[RAMP.indexOf(ch)];
    else if ((ch = L[1][i]) !== ' ') { if (ch === 'S') c = [156, 142, 112]; else if (ch === '/') c = [64, 56, 42]; else { var q = 22 + RAMP.indexOf(ch) * 7; c = [q, q, q]; } }
    else if ((ch = L[0][i]) !== ' ') c = ch === '+' ? cross : floor;
    var o = i * 4;
    if (c) { d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; } else d[o + 3] = 0;
  }
  ctx.putImageData(img, 0, 0);
}

function frame(now) {
  raf = 0;
  if (reduce.matches || !visible || document.hidden) return;
  raf = requestAnimationFrame(frame);
  if (now - lastDraw < 33) return;          // about 30 frames a second is plenty
  lastDraw = now;
  var ms = now - start, dt = Math.min(100, ms - last); last = ms;
  if (!drag) { vel += ((open ? 0 : .00022) - vel) * Math.min(1, dt * .003); yaw += vel * dt; }
  doorK += ((open ? 1 : 0) - doorK) * Math.min(1, dt * .006);
  if (streamEl) streamEl.textContent = streamText(ms, false);
  draw(ms, false);
}
function still() { if (streamEl) streamEl.textContent = streamText(0, true); doorK = open ? 1 : 0; draw(0, true); }
function kick() { if (reduce.matches) still(); else if (!raf) raf = requestAnimationFrame(frame); }

function toggleDoors() {
  open = !open;
  if (doorBtn) { doorBtn.setAttribute('aria-pressed', open ? 'true' : 'false'); doorBtn.textContent = open ? '[ close up ]' : '[ open up ]'; }
  kick();
}
if (doorBtn) doorBtn.addEventListener('click', toggleDoors);

stage.addEventListener('pointerdown', function (e) {
  drag = { x: e.clientX, y: e.clientY, moved: 0 };
  try { stage.setPointerCapture(e.pointerId); } catch (err) {}
});
stage.addEventListener('pointermove', function (e) {
  if (!drag) return;
  var dx = e.clientX - drag.x, dy = e.clientY - drag.y;
  drag.x = e.clientX; drag.y = e.clientY; drag.moved += Math.abs(dx) + Math.abs(dy);
  yaw += dx * .012; vel = dx * .012 / 40;
  pitch = Math.max(-.1, Math.min(.75, pitch + dy * .006));
  if (reduce.matches) still();
});
function release() { var d = drag; drag = null; if (d && d.moved < 6) toggleDoors(); }
stage.addEventListener('pointerup', release);
stage.addEventListener('pointercancel', function () { drag = null; });

window.addEventListener('resize', function () { layout(); kick(); });
document.addEventListener('visibilitychange', kick);
document.addEventListener('themechange', kick);
if (reduce.addEventListener) reduce.addEventListener('change', kick);
if ('IntersectionObserver' in window) new IntersectionObserver(function (en) { visible = en[0].isIntersecting; kick(); }).observe(stage);
if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { layout(); kick(); });

layout();
kick();
})();
