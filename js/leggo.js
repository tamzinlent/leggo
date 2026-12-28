/* Where you at? A game about losing your friends on a night out */
(() => {
  'use strict';
  const T = THREE,
    root = document.getElementById('gm'),
    slow = matchMedia('(prefers-reduced-motion:reduce)').matches,
    small = Math.min(innerWidth, innerHeight) < 620;
  const el = (t, c, h) => {
      const e = document.createElement(t);
      if (c) e.className = c;
      if (h != null) e.innerHTML = h;
      return e;
    },
    esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';'),
    cl = (v, a, b) => (v < a ? a : v > b ? b : v),
    mix = (a, b, k) => a + (b - a) * k,
    rnd = (a = 1, b = 0) => b + Math.random() * (a - b),
    pick = (a) => a[(Math.random() * a.length) | 0],
    shuf = (a) => {
      a = a.slice();
      for (let i = a.length; i > 1;) {
        const j = (Math.random() * i--) | 0;
        [a[i], a[j]] = [a[j], a[i]];
      }
      return a;
    },
    rgb = (h) => [1, 3, 5].map((i) => parseInt(h.substr(i, 2), 16) / 255);

  /* ---------- what people can look like ---------- */
  const SKH = [
      '#f7d7c0',
      '#eebf9a',
      '#d9a071',
      '#c08552',
      '#9c6238',
      '#7a4727',
      '#57301b',
      '#3d2114',
    ],
    HCH = ['#1b1413', '#4a2a1a', '#8f3b1c', '#d9a441', '#b9b4ae', '#ff7fb8', '#2f2bff', '#2f9e6b'],
    /* nobody in here is a human colour */
    SK = ['#4fe3b2', '#a98bff', '#ff5468', '#4fa6ff', '#ffd640', '#ff66bd', '#9be53f', '#1fbccb'],
    HC = ['#fff3d6', '#2a1a55', '#ff2f7d', '#ffe14a', '#2f2bff', '#0fb98c', '#ff8a2a', '#c9f2ff'],
    CC = ['#f0231c', '#ff9fcb', '#ffd92e', '#2f2bff', '#201c1f', '#fbf7f2', '#1f8a5b', '#a6b4c4'];
  const HR = [
      'taz',
      'bea',
      'kit',
      'zo',
      'ned',
      'ivy',
      'sam',
      'lou',
      'max',
      'ada',
      'jo',
      'raj',
      'ash',
    ],
    TP = ['T-shirt', 'Vest', 'Jumper', 'Puffer', 'Dress', 'Sequins'],
    BT = ['Jeans', 'Flares', 'Shorts', 'Skirt'],
    AC = [
      'Nothing',
      'Sunglasses',
      'Bucket hat',
      'Cap',
      'Ear defenders',
      'Balloon',
      'Fairy wings',
      'Tote bag',
    ],
    DN = ['Two-step', 'Jumping', 'Arms up', 'Nodding'],
    WH = ['On foot', 'Wheelchair'];
  const F = [
      'sk',
      'hr',
      'hc',
      'tp',
      'tc',
      'bt',
      'bc',
      'ac',
      'cc',
      'dn',
      'wh',
      'to',
      'hw',
      'gw',
      'hd',
      'bk',
    ],
    HW = ['', 'oxford', 'penn', 'cowboy', 'bucket', 'phones', 'crown'],
    GW = ['', 'shades', 'stars', 'round'],
    HD = ['', 'balloon', 'rose', 'sword', 'book', 'plate'],
    BK = ['', 'wings'],
    MX = [
      SK.length,
      HR.length,
      HC.length,
      TP.length,
      CC.length,
      BT.length,
      CC.length,
      AC.length,
      CC.length,
      DN.length,
      WH.length,
      6,
      HW.length,
      GW.length,
      HD.length,
      BK.length,
    ];
  /* a random creature */
  const HM = [
      [2, 1, 0],
      [0, 3, 1],
      [0, 3, 1],
      [0, 6, 3],
      [1, 2, 7],
      [7, 4, 1],
      [1, 3, 4],
      [3, 2, 0],
    ],
    rspec = (n = '', o = {}) => {
      const sk = o.sk ?? rnd(8) | 0,
        r = {
          n,
          sk,
          hr: rnd(13) | 0,
          hc: pick(HM[sk]),
          tp: pick([0, 1, 2, 3, 4, 4, 5, 5]),
          tc: rnd(8) | 0,
          bt: rnd(4) | 0,
          bc: pick([3, 4, 4, 5, 7, 0, 6]),
          ac: pick([0, 0, 1, 2, 3, 4, 5, 6, 7]),
          cc: rnd(8) | 0,
          dn: rnd(4) | 0,
          wh: 0,
          to: rnd(6) | 0,
          hw: 0,
          gw: 0,
          hd: 0,
          bk: 0,
        };
      for (const k in o) if (o[k] !== undefined) r[k] = o[k];
      return r;
    },
    look = (s) =>
      Object.assign(s, {
        hw: rnd() < 0.8 ? 1 + (rnd(HW.length - 1) | 0) : 0,
        gw: rnd() < 0.5 ? 1 + (rnd(GW.length - 1) | 0) : 0,
        hd: rnd() < 0.5 ? 1 + (rnd(HD.length - 1) | 0) : 0,
        bk: rnd() < 0.25 ? 1 : 0,
      }),
    tones = () => shuf([0, 1, 2, 3, 4, 5, 6, 7]);
  /* the sheet of cut-out people, and the paint for the walls and floors */
  const pic1 = (u, rep) => {
      const t = new T.Texture(new Image());
      t.colorSpace = T.NoColorSpace;
      t.generateMipmaps = true;
      t.minFilter = T.LinearMipmapLinearFilter;
      t.anisotropy = 4;
      if (rep) t.wrapS = t.wrapT = T.MirroredRepeatWrapping;
      t.ok = new Promise((y) => {
        t.image.onload = t.image.onerror = () => {
          t.needsUpdate = true;
          y();
        };
      });
      t.image.src = u;
      return t;
    },
    FIG = pic1('assets/figs.webp'),
    PNT = pic1('assets/br-3.jpg', 1),
    PN2 = pic1('assets/film.jpg', 1);
  const enc = (s) => F.map((k) => s[k].toString(36)).join('') + '~' + encodeURIComponent(s.n),
    dec = (q) => {
      try {
        const i = q.indexOf('~');
        if (i !== F.length) return null;
        const s = {
          n: decodeURIComponent(q.slice(i + 1))
            .replace(/[^\p{L}\p{N} .'’-]/gu, '')
            .trim()
            .slice(0, 14),
        };
        F.forEach((k, j) => {
          const v = parseInt(q[j], 36);
          s[k] = v >= 0 && v < MX[j] ? v : 0;
        });
        return s.n ? s : null;
      } catch (e) {
        return null;
      }
    };
  const store = {
    get(k) {
      try {
        return JSON.parse(localStorage.getItem('wya-' + k));
      } catch (e) {
        return null;
      }
    },
    set(k, v) {
      try {
        localStorage.setItem('wya-' + k, JSON.stringify(v));
      } catch (e) {}
    },
  };

  /* ---------- people, built from simple shapes ----------
   slots: 0 skin 1 hair 2 top 3 bottoms 4 shoes 5 extra 6 ink 7 white 8 purple
   limbs: 0 body 1 left arm 2 right arm 3 left leg 4 right leg 5 head 6 chair 7 balloon */
  const M = (x = 0, y = 0, z = 0, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0) =>
    new T.Matrix4().compose(
      new T.Vector3(x, y, z),
      new T.Quaternion().setFromEuler(new T.Euler(rx, ry, rz)),
      new T.Vector3(sx, sy, sz),
    );
  const cache = {},
    sph = (a = 12, b = 9) =>
      cache['s' + a + b] || (cache['s' + a + b] = new T.SphereGeometry(1, a, b)),
    cyl = (t, b, n = 10) => new T.CylinderGeometry(t, b, 1, n, 1),
    box = () => cache.b || (cache.b = new T.BoxGeometry(1, 1, 1)),
    cap = (r, l, n = 8) => new T.CapsuleGeometry(r, l, 3, n),
    tor = (r, t, a = 6, b = 18) => new T.TorusGeometry(r, t, a, b);
  /* heads: colour in slot 0, markings in slot 1 */
  const cone = (r, h, n = 7) =>
    cache['c' + r + h + n] || (cache['c' + r + h + n] = new T.ConeGeometry(r, h, n));
  function creature(s, hi, a, q, S) {
    const H = s.hr,
      e = sph(9, 7),
      sun = s.ac === 1,
      hat = s.ac === 2 || s.ac === 3,
      B = (sl, x, y, z, sx, sy, sz, ...r) => a(hi ? S() : e, sl, 5, M(x, y, z, sx, sy, sz, ...r));
    a(
      sph(q[0] + 4, q[1] + 2),
      0,
      5,
      M(
        0,
        H === 7 ? 1.46 : 1.42,
        0,
        H === 6 ? 0.3 : H === 7 ? 0.235 : 0.262,
        H === 7 ? 0.31 : H === 6 ? 0.24 : 0.268,
        0.25,
      ),
    );
    const eye = (x, y, r, z) => {
        if (sun) return;
        a(hi ? S() : e, 7, 5, M(x, y, z, r, r * 1.12, r * 0.62));
        a(
          e,
          6,
          5,
          M(x * 0.93, y + (s.sad ? -0.006 : 0.004), z + r * 0.44, r * 0.56, r * 0.64, r * 0.32),
        );
        if (hi) a(e, 7, 5, M(x * 0.93 + r * 0.2, y + r * 0.3, z + r * 0.72, r * 0.17));
      },
      lid = (x, y, r, z) => {
        if (hi && s.sad && !sun)
          a(
            new T.SphereGeometry(1, 14, 8, 0, 6.284, 0, 1.15),
            0,
            5,
            M(x, y + 0.006, z - 0.004, r * 1.1, r * 1.2, r * 0.8, 0.35, 0, x > 0 ? -0.35 : 0.35),
          );
      };
    if (H === 5) {
      eye(0, 1.47, 0.128, 0.17);
      lid(0, 1.47, 0.128, 0.17);
    } else if (H === 7) {
      for (const [x, y] of [
        [-0.115, 1.45],
        [0, 1.585],
        [0.115, 1.45],
      ]) {
        eye(x, y, 0.07, x ? 0.215 : 0.215);
        lid(x, y, 0.07, 0.215);
      }
    } else
      for (const i of [-1, 1]) {
        eye(i * 0.103, 1.47, 0.08, 0.188);
        lid(i * 0.103, 1.47, 0.08, 0.188);
      }
    const mz = H === 0 ? 0.283 : H === 8 ? 0.292 : 0.246,
      my = H === 0 || H === 8 ? 1.325 : 1.335;
    if (hi) {
      a(
        new T.TorusGeometry(0.046, 0.0105, 6, 14, Math.PI),
        6,
        5,
        s.sad
          ? M(0, my - 0.03, mz - 0.012, 1, 0.7, 1, 0.25)
          : M(0, my + 0.018, mz - 0.006, 1.15, 0.9, 1, -0.2, 0, Math.PI),
      );
      if (!s.sad && (H === 3 || H === 4 || H === 8))
        for (const i of [-1, 1])
          a(cone(0.012, 0.03, 5), 7, 5, M(i * 0.03, my - 0.012, mz + 0.004, 1, 1, 1, Math.PI));
      for (const i of [-1, 1]) a(e, 1, 5, M(i * 0.175, 1.37, 0.165, 0.042, 0.03, 0.02, 0, i * 0.7));
    } else a(box(), 6, 5, M(0, my, mz - 0.01, 0.08, 0.014, 0.012));
    if (H === 0) {
      for (const i of [-1, 1]) {
        B(0, i * 0.19, 1.65, -0.01, 0.098, 0.098, 0.055);
        B(1, i * 0.19, 1.648, 0.032, 0.058, 0.058, 0.03);
      }
      B(1, 0, 1.36, 0.2, 0.125, 0.092, 0.095);
      B(6, 0, 1.408, 0.288, 0.036, 0.026, 0.02);
      B(0, 0, 0.72, -0.24, 0.075, 0.075, 0.075);
    }
    if (H === 1) {
      for (const i of [-1, 1]) {
        a(
          cap(0.062, 0.3),
          0,
          5,
          M(i * 0.12, 1.84, -0.03, 1, 1, 0.6, -0.12, 0, i * (hi ? -0.2 : -0.16)),
        );
        a(
          cap(0.03, 0.24),
          1,
          5,
          M(i * 0.122, 1.84, 0.006, 1, 1, 0.5, -0.12, 0, i * (hi ? -0.2 : -0.16)),
        );
      }
      B(1, 0, 1.395, 0.252, 0.026, 0.02, 0.02);
    }
    if (H === 2) {
      for (const i of [-1, 1]) {
        a(cyl(0.011, 0.015, 5), 6, 5, M(i * 0.12, 1.78, 0.02, 1, 0.3, 1, 0.15, 0, i * -0.42));
        B(1, i * 0.185, 1.92, 0.04, 0.058, 0.058, 0.058);
      }
      if (s.ac !== 6)
        for (const i of [-1, 1])
          a(e, 1, 0, M(i * 0.2, 0.98, -0.235, 0.17, 0.25, 0.014, 0.1, i * 0.35, i * 0.5));
    }
    if (H === 3) {
      for (const i of [-1, 1]) {
        a(cone(0.055, 0.2), 1, 5, M(i * 0.15, 1.72, 0.03, 1, 1, 1, 0.1, 0, i * -0.38));
        a(cone(0.06, 0.2, 6), 0, 5, M(i * 0.33, 1.47, -0.02, 1, 1, 0.55, 0, 0, i * -1.75));
      }
      for (let k = 0; k < 4; k++)
        a(e, 0, 0, M(0.04 * k * k * 0.6, 0.62 + k * k * 0.045, -0.2 - k * 0.085, 0.034));
      a(cone(0.055, 0.11, 5), 1, 0, M(0.27, 1.06, -0.47, 1, 1, 0.6, 0, 0, -0.35));
    }
    if (H === 4) {
      const n = hi ? 54 : 18;
      for (let i = 0; i < n; i++) {
        const u = (i + 0.5) / n,
          ph = Math.acos(1 - 2 * u),
          th = i * 2.39996,
          x = Math.sin(ph) * Math.cos(th),
          y = Math.cos(ph),
          z = Math.sin(ph) * Math.sin(th);
        if ((z > 0.52 && y < 0.66) || y < -0.72) continue;
        a(
          cone(hi ? 0.062 : 0.095, hi ? 0.15 : 0.17, 5),
          i % 4 ? 0 : 1,
          5,
          new T.Matrix4().compose(
            new T.Vector3(x * 0.29, 1.42 + y * 0.295, z * 0.27),
            new T.Quaternion().setFromUnitVectors(new T.Vector3(0, 1, 0), new T.Vector3(x, y, z)),
            new T.Vector3(1, 1, 1),
          ),
        );
      }
    }
    if (H === 5 && !hat) a(cone(0.06, 0.24), 1, 5, M(0, 1.75, 0.06, 1, 1, 1, 0.22));
    if (H === 5) for (const i of [-1, 1]) B(0, i * 0.255, 1.42, 0, 0.05, 0.07, 0.04);
    if (H === 6)
      for (const i of [-1, 1])
        for (let k = 0; k < 3; k++) {
          const r = [0.85, 1.45, 2.05][k];
          a(
            cap(0.026, 0.15),
            1,
            5,
            M(i * (0.31 + 0.02 * (k === 1)), 1.52 - k * 0.095, -0.03, 1, 1, 1, 0, 0, i * -r),
          );
          if (hi)
            for (let j = 0; j < 3; j++)
              a(
                e,
                1,
                5,
                M(
                  i * (0.33 + Math.sin(r) * (j * 0.05)),
                  1.52 - k * 0.095 + Math.cos(r) * (j * 0.05) + 0.03,
                  -0.03,
                  0.02,
                  0.034,
                  0.02,
                ),
              );
        }
    if (H === 7) {
      a(cyl(0.01, 0.013, 5), 0, 5, M(0, 1.83, 0, 1, 0.16, 1));
      B(1, 0, 1.94, 0, 0.055, 0.055, 0.055);
    }
    if (H === 8) {
      for (let k = 0; k < 5; k++) {
        const t = 0.25 + k * 0.45;
        a(
          cone(0.055 - 0.004 * k, 0.13, 5),
          1,
          5,
          M(0, 1.42 + Math.cos(t) * 0.3, -Math.sin(t) * 0.28, 0.55, 1, 1, -t),
        );
      }
      B(0, 0, 1.355, 0.19, 0.14, 0.085, 0.12);
      for (const i of [-1, 1]) B(6, i * 0.04, 1.4, 0.292, 0.012, 0.012, 0.01);
      a(cone(0.12, 0.5, 8), 0, 0, M(0, 0.6, -0.36, 1, 1, 0.8, -2.0));
    }
    if (s.mask) a(cyl(0.268, 0.268, q[0] + 2), 6, 5, M(0, 1.47, 0.004, 1, 0.115, 0.96));
  }
  function body() {
    if (!body.p) {
      const p = [],
        q = [],
        x = [],
        n = 8;
      for (let i = 0; i <= n; i++)
        for (const u of [0, 1]) {
          p.push((u - 0.5) * 0.94, (i / n) * 1.92 - 0.157, 0);
          q.push(u, i / n);
        }
      for (let i = 0; i < n; i++) {
        const a = i * 2;
        x.push(a, a + 1, a + 3, a, a + 3, a + 2);
      }
      body.p = [new Float32Array(p), new Float32Array(q), x];
    }
    const G = new T.InstancedBufferGeometry();
    G.setAttribute('position', new T.BufferAttribute(body.p[0], 3));
    G.setAttribute('aPart', new T.BufferAttribute(body.p[1], 2));
    G.setIndex(body.p[2]);
    return G;
  }
  function oldbody(s, hi) {
    const P = [],
      a = (g, slot, limb, m) => P.push([g, slot, limb, m]),
      q = hi ? [18, 14] : [11, 8],
      S = () => sph(q[0], q[1]);
    const chair = s.wh,
      dress = s.tp === 4,
      puff = s.tp === 3,
      seq = s.tp === 5,
      TS = seq ? 9 : 2,
      vest = s.tp === 1 || dress || seq,
      sleeve = s.tp === 0 ? 1 : vest ? 0 : 2;
    // legs hang from the hips at y .56
    for (const [i, L] of [
      [-1, 3],
      [1, 4],
    ]) {
      const x = i * 0.115,
        bare = dress || s.bt === 2 || s.bt === 3,
        sl = dress ? 0 : 3;
      if (s.bt === 1 && !dress) a(cyl(0.085, 0.17), 3, L, M(x, 0.31, 0, 1, 0.5, 1));
      else a(cap(bare ? 0.066 : 0.092, 0.36), bare ? 0 : sl, L, M(x, 0.32, 0));
      if (s.bt === 2 && !dress) a(cyl(0.11, 0.125), 3, L, M(x, 0.45, 0, 1, 0.24, 1));
      a(S(), 4, L, M(x, 0.06, 0.05, 0.095, 0.066, 0.155));
    }
    // body
    if (dress) {
      a(cyl(0.17, 0.34, q[0]), 2, 0, M(0, 0.6, 0, 1, 0.46, 0.86));
      a(cap(0.18, 0.2, q[0]), 2, 0, M(0, 0.92, 0, 1, 1, 0.8));
    } else {
      a(cap(puff ? 0.255 : 0.2, 0.24, q[0]), TS, 0, M(0, 0.88, 0, 1, 1, 0.82));
      a(S(), 3, 0, M(0, 0.62, 0, 0.205, 0.13, 0.17));
      if (s.bt === 3) a(cyl(0.18, 0.31, q[0]), 3, 0, M(0, 0.52, 0, 1, 0.25, 0.9));
      if (puff)
        for (const y of [0.74, 0.9, 1.05])
          a(tor(0.225, 0.05, 5, q[0]), 2, 0, M(0, y, 0, 1, 0.82, 1, Math.PI / 2));
    }
    a(cyl(0.075, 0.085, 8), 0, 0, M(0, 1.16, 0, 1, 0.12, 1));
    // arms hang from the shoulders at y 1.06
    for (const [i, L] of [
      [-1, 1],
      [1, 2],
    ]) {
      const x = i * (puff ? 0.29 : 0.25),
        w = puff ? 0.095 : 0.062;
      a(cap(sleeve === 2 ? w : 0.052, 0.34), sleeve === 2 ? 2 : 0, L, M(x, 0.85, 0));
      if (sleeve === 1) a(cap(0.074, 0.07), 2, L, M(x, 0.99, 0));
      a(S(), 0, L, M(x, 0.63, 0, 0.066));
    }
    if (!s.x) creature(s, hi, a, q, S);
    else {
      // head, r .25, sits at y 1.42
      a(sph(q[0] + 4, q[1] + 2), 0, 5, M(0, 1.42, 0, 0.25, 0.265, 0.245));
      for (const i of [-1, 1]) {
        a(S(), 0, 5, M(i * 0.245, 1.4, 0, 0.045, 0.06, 0.035));
        a(S(), 6, 5, M(i * 0.088, 1.43, 0.226, 0.03, 0.038, 0.018));
        if (hi) {
          a(S(), 7, 5, M(i * 0.088 + 0.009, 1.442, 0.243, 0.009, 0.01, 0.005));
          a(
            box(),
            1,
            5,
            M(i * 0.092, 1.508, 0.22, 0.07, 0.014, 0.02, -0.25, i * 0.3, i * (s.sad ? 0.3 : -0.12)),
          );
        }
      }
      a(S(), 0, 5, M(0, 1.385, 0.245, 0.024, 0.022, 0.03));
      if (hi)
        a(
          new T.TorusGeometry(0.043, 0.0095, 6, 12, Math.PI),
          6,
          5,
          s.sad
            ? M(0, 1.302, 0.224, 1, 0.7, 1, 0.25)
            : M(0, 1.342, 0.229, 1.1, 0.85, 1, -0.2, 0, Math.PI),
        );
      else a(box(), 6, 5, M(0, 1.327, 0.226, 0.07, 0.013, 0.012, 0.2));
      // hair
      const hat = s.ac === 2 || s.ac === 3,
        H = s.hr,
        dome = (k = 1, y = 1.45, z = -0.018) =>
          a(
            new T.SphereGeometry(1, q[0] + 2, q[1], 0, 6.284, 0, 1.62),
            1,
            5,
            M(0, y, z, 0.272 * k, 0.265 * k, 0.272 * k, -0.3),
          );
      if (H === 0) {
        dome();
        a(S(), 1, 5, M(0.06, 1.63, 0.13, 0.15, 0.07, 0.12, 0.3));
      }
      if (H === 1) {
        dome();
        a(cap(0.2, 0.3, q[0]), 1, 5, M(0, 1.24, -0.12, 1.12, 1, 0.58));
        for (const i of [-1, 1]) a(cap(0.06, 0.3), 1, 5, M(i * 0.215, 1.27, 0.03));
      }
      if (H === 2) {
        dome(1.04);
        a(cyl(0.27, 0.3, q[0]), 1, 5, M(0, 1.33, -0.055, 1, 0.26, 0.88));
        a(box(), 1, 5, M(0, 1.585, 0.185, 0.3, 0.085, 0.09, -0.35));
      }
      if (H === 3) {
        dome();
        if (!hat) a(S(), 1, 5, M(0, 1.76, -0.06, 0.125));
      }
      if (H === 4) a(sph(q[0] + 2, q[1]), 1, 5, M(0, 1.55, -0.07, 0.36, 0.32, 0.33));
      if (H === 5) {
        dome();
        const n = hi ? 17 : 9;
        for (let i = 0; i < n; i++) {
          const u = (i / n) * 6.283 * 3.1,
            v = 0.25 + (i / n) * 1.15;
          a(
            sph(8, 6),
            1,
            5,
            M(
              Math.sin(u) * Math.sin(v) * 0.26,
              1.47 + Math.cos(v) * 0.23,
              Math.cos(u) * Math.sin(v) * 0.25 - 0.05,
              0.092,
            ),
          );
        }
      }
      if (H === 6) {
        dome();
        for (const i of [-1, 1])
          for (let k = 0; k < 4; k++)
            a(
              sph(8, 6),
              1,
              5,
              M(i * (0.25 + k * 0.008), 1.3 - k * 0.088, -0.02 + k * 0.018, 0.062 - k * 0.005),
            );
      }
      if (H === 8) {
        a(sph(q[0] + 2, q[1]), 1, 5, M(0, 1.445, -0.045, 0.29, 0.295, 0.275));
        a(cyl(0.2, 0.27, q[0]), 1, 5, M(0, 1.17, 0, 1, 0.17, 0.86));
        a(S(), 0, 5, M(0, 1.415, 0.075, 0.2, 0.222, 0.19));
        for (const i of [-1, 1]) a(S(), 6, 5, M(i * 0.085, 1.43, 0.258, 0.026, 0.033, 0.014));
      }
    }
    // extras
    const A = s.ac;
    if (A === 1) {
      if (!s.x && s.hr === 5) a(cyl(0.16, 0.16, 18), 6, 5, M(0, 1.46, 0.3, 1, 0.03, 0.92, 1.5708));
      else
        for (const i of [-1, 1])
          a(
            cyl(0.075, 0.075, 14),
            6,
            5,
            M(i * 0.105, 1.46, s.x ? 0.25 : 0.285, s.x ? 1 : 1.35, 0.02, s.x ? 0.78 : 1.15, 1.5708),
          );
      a(box(), 6, 5, M(0, 1.475, s.x ? 0.255 : 0.285, 0.12, 0.018, 0.018));
    }
    if (A === 2) {
      a(cyl(0.235, 0.285, q[0]), 5, 5, M(0, 1.63, -0.015, 1, 0.17, 1));
      a(cyl(0.285, 0.4, q[0]), 5, 5, M(0, 1.53, -0.01, 1, 0.075, 1));
    }
    if (A === 3) {
      a(
        new T.SphereGeometry(1, q[0] + 2, q[1], 0, 6.284, 0, 1.55),
        5,
        5,
        M(0, 1.5, -0.015, 0.285, 0.255, 0.285),
      );
      a(cyl(0.19, 0.19, 12), 5, 5, M(0, 1.515, 0.27, 1, 0.025, 0.85, 0.12));
    }
    if (A === 4) {
      a(tor(0.285, 0.024, 5, 18), 5, 5, M(0, 1.44, -0.01));
      for (const i of [-1, 1])
        a(cyl(0.085, 0.085, 12), 5, 5, M(i * 0.275, 1.4, 0, 1, 0.08, 1, 0, 0, 1.5708));
    }
    if (A === 5) {
      a(cyl(0.006, 0.006, 4), 7, 7, M(0.31, 1.65, 0, 1, 1.25, 1));
      a(sph(16, 12), 8, 7, M(0.31, 2.5, 0, 0.3, 0.35, 0.3));
    }
    if (A === 6)
      for (const i of [-1, 1]) {
        a(S(), 5, 0, M(i * 0.27, 1.13, -0.24, 0.25, 0.17, 0.02, 0, i * 0.45, i * 0.5));
        a(S(), 5, 0, M(i * 0.22, 0.86, -0.24, 0.17, 0.13, 0.02, 0, i * 0.45, i * -0.45));
      }
    if (A === 7) {
      a(box(), 5, 0, M(0.33, 0.66, -0.03, 0.09, 0.3, 0.3));
      a(cyl(0.012, 0.012, 4), 5, 0, M(0.13, 0.97, 0.1, 1, 0.62, 1, 0, 0, 0.68));
    }
    if (chair) {
      for (const i of [-1, 1]) {
        a(tor(0.3, 0.026, 6, hi ? 22 : 14), 6, 6, M(i * 0.31, 0.31, -0.04, 1, 1, 1, 0, 1.5708));
        a(tor(0.24, 0.008, 4, 14), 7, 6, M(i * 0.335, 0.31, -0.04, 1, 1, 1, 0, 1.5708));
        a(cyl(0.045, 0.045, 8), 6, 6, M(i * 0.2, 0.05, 0.4, 1, 0.05, 1, 0, 0, 1.5708));
      }
      a(box(), 5, 6, M(0, 0.42, 0.02, 0.5, 0.07, 0.46));
      a(box(), 5, 6, M(0, 0.72, -0.23, 0.48, 0.5, 0.05, -0.1));
      a(box(), 6, 6, M(0, 0.12, 0.38, 0.34, 0.03, 0.16));
    }
    if (s.x) s.x(a, { T, M, sph, cyl, box, cap, tor });
    return merge(P);
  }
  function merge(P) {
    let nv = 0,
      ni = 0;
    for (const [g] of P) {
      nv += g.attributes.position.count;
      ni += g.index.count;
    }
    const p = new Float32Array(nv * 3),
      n = new Float32Array(nv * 3),
      q = new Float32Array(nv * 2),
      ix = new (nv > 65535 ? Uint32Array : Uint16Array)(ni),
      v = new T.Vector3(),
      nm = new T.Matrix3();
    let o = 0,
      k = 0;
    for (const [g, s, l, m] of P) {
      const A = g.attributes.position,
        B = g.attributes.normal,
        flip = m.determinant() < 0;
      nm.getNormalMatrix(m);
      for (let i = 0; i < A.count; i++) {
        v.fromBufferAttribute(A, i)
          .applyMatrix4(m)
          .toArray(p, (o + i) * 3);
        v.fromBufferAttribute(B, i)
          .applyMatrix3(nm)
          .normalize()
          .toArray(n, (o + i) * 3);
        q[(o + i) * 2] = s;
        q[(o + i) * 2 + 1] = l;
      }
      for (let i = 0; i < g.index.count; i++) ix[k++] = g.index.array[i] + o;
      o += A.count;
    }
    const G = new T.InstancedBufferGeometry();
    G.setAttribute('position', new T.BufferAttribute(p, 3));
    G.setAttribute('normal', new T.BufferAttribute(n, 3));
    G.setAttribute('aPart', new T.BufferAttribute(q, 2));
    G.setIndex(new T.BufferAttribute(ix, 1));
    return G;
  }
  const IA = [
    ['iPos', 4],
    ['iAnim', 4],
    ['cSkin', 3],
    ['cHair', 3],
    ['cTop', 3],
    ['cBot', 3],
    ['cAcc', 3],
  ];
  const inst = (G, n) => {
    for (const [k, s] of IA) {
      const a = new T.InstancedBufferAttribute(new Float32Array(n * s), s);
      a.setUsage(T.DynamicDrawUsage);
      G.setAttribute(k, a);
    }
    G.instanceCount = n;
    return G;
  };
  /* [left, top, scale in the sheet], head x, brim y, head width, eyes x, eyes y, hand x, hand y */
  const AN = [
    [41.3, 22.3, 0.842, 97, 30, 96, 97, 62, 18, 30],
    [69.3, 5.3, 0.84, 82, 42, 112, 83, 84, 165, 48],
    [47.3, 20.3, 0.841, 85, 32, 84, 83, 64, 172, 92],
    [64.3, 28.3, 0.841, 88, 32, 92, 90, 54, 18, 28],
    [68.3, 15.3, 0.839, 65, 40, 92, 64, 72, 150, 102],
    [29.3, 23.3, 0.84, 110, 34, 96, 108, 60, 170, 28],
    [40.3, 28.3, 0.839, 110, 30, 80, 108, 54, 47, 24],
    [37.3, 5.3, 0.84, 85, 48, 84, 83, 81, 160, 48],
    [55.3, 21.3, 0.839, 100, 32, 80, 102, 62, 172, 96],
    [51.3, 6.3, 0.84, 80, 46, 82, 80, 78, 150, 24],
    [67.3, 23.3, 0.841, 82, 34, 92, 80, 58, 160, 30],
    [30.3, 15.3, 0.84, 98, 34, 98, 100, 70, 18, 100],
    [49.3, 122.3, 0.842, 98, 34, 100, 95, 58, 180, 92],
  ];
  const WI = {},
    wim = (n) => {
      if (!n) return null;
      if (!WI[n]) {
        const m = new Image();
        m.onload = () => {
          for (const [k, v] of SL) drawS(v, k.split(',').map(Number));
        };
        m.src =
          (/balloon|rose|sword|book|plate/.test(n) ? 'assets/x-' : 'assets/wear-') + n + '.webp';
        WI[n] = m;
      }
      const m = WI[n];
      return m.complete && m.naturalWidth ? m : null;
    };
  const SL = new Map();
  let sn = 0,
    FX = null;
  const Z = 0.8,
    sheet = () => {
      if (FX) return FX;
      const c = document.createElement('canvas');
      c.width = 1024;
      c.height = 3072;
      const x = c.getContext('2d');
      x.drawImage(FIG.image, 0, 0);
      FIG.image = c;
      FIG.dispose();
      FIG.needsUpdate = true;
      return (FX = x);
    };
  const drawS = (n, a) => {
    const x = sheet(),
      X = (n % 4) * 256,
      Y = 2048 + (n >> 2) * 512,
      [h, w, g, d, b] = a,
      q = AN[h],
      z = q[2] * Z,
      ox = X + 128 + (q[0] - 128) * Z,
      oy = Y + 512 + (q[1] - 512) * Z,
      P = (u, v) => [ox + u * z, oy + v * z],
      I = (n, w, u, v, ax, ay, r = 0) => {
        const m = wim(n);
        if (!m) return;
        const W = w * z,
          H = (W * m.naturalHeight) / m.naturalWidth,
          [px, py] = P(u, v);
        x.save();
        x.translate(px, py);
        x.rotate(r);
        x.drawImage(m, -W * ax, -H * ay, W, H);
        x.restore();
      };
    x.save();
    x.beginPath();
    x.rect(X + 1, Y + 1, 254, 510);
    x.clip();
    x.clearRect(X, Y, 256, 512);
    if (b) I('wings', 236, q[3], 170, 0.5, 0.5);
    x.drawImage(
      x.canvas,
      (h % 4) * 256,
      (h >> 2) * 512,
      256,
      512,
      X + 128 - 128 * Z,
      Y + 512 - 512 * Z,
      256 * Z,
      512 * Z,
    );
    if (g) I(GW[g], g === 2 ? 90 : 80, q[6], q[7], 0.5, 0.5);
    const H = HW[w],
      k = q[5];
    if (w === 1 || w === 2) I(H, k * 1.95, q[3], q[4] + 9, 0.5, 1, -0.04);
    else if (w === 3) I(H, k * 1.9, q[3], q[4] + 16, 0.5, 1, -0.06);
    else if (w === 4) I(H, k * 1.6, q[3], q[4] + 16, 0.5, 1);
    else if (w === 5) I(H, k * 1.34, q[3], q[7] + 8, 0.5, 0.83);
    else if (w === 6) I(H, k * 1.22, q[3], q[4] + 2, 0.5, 0.62);
    if (d)
      I(
        HD[d],
        [0, 96, 58, 150, 74, 78][d],
        q[8],
        q[9],
        0.5,
        [0, 1.12, 0.72, 0.5, 0.6, 0.5][d],
        d === 3 ? -1.1 : 0,
      );
    x.restore();
    FIG.needsUpdate = true;
  };
  const dress = (s) => {
    if (!(s.hw || s.gw || s.hd || s.bk)) return -1;
    const a = [s.wh ? 12 : s.hr % 13, s.hw | 0, s.gw | 0, s.hd | 0, s.bk | 0],
      k = a.join();
    if (SL.has(k)) return SL.get(k);
    const n = sn++ % 8;
    for (const [q, v] of SL) if (v === n) SL.delete(q);
    SL.set(k, n);
    a.slice(1).forEach((v, i) => v && wim([HW, GW, HD, BK][i][v]));
    drawS(n, a);
    return n;
  };
  const paint = (G, i, s, n = -1) => {
    G.attributes.cSkin.array.set(
      [n >= 0 ? 16 + n : s.wh ? 12 : s.hr % 13, s.mask || n >= 0 ? 1 : 0, s.sad ? 1 : 0],
      i * 3,
    );
    return;
    const c = (k, h) => G.attributes[k].array.set(rgb(h), i * 3);
    c('cSkin', (s.x ? SKH : SK)[s.sk]);
    c('cHair', (s.x ? HCH : HC)[s.hc]);
    c('cTop', CC[s.tc]);
    c('cBot', CC[s.bc]);
    c('cAcc', CC[s.cc]);
  };

  /* ---------- light, shared by everything ---------- */
  const NS = 6,
    NP = 6,
    U = {
      uT: { value: 0 },
      uB: { value: 0 },
      uP: { value: Array.from({ length: NP }, () => new T.Vector3(999, 999, 0)) },
      uS: { value: Array.from({ length: NS }, () => new T.Vector4(0, 0, 1, 0)) },
      uSC: { value: Array.from({ length: NS }, () => new T.Vector3()) },
      uAmb: { value: new T.Vector3(0.5, 0.45, 0.6) },
      uKey: { value: new T.Vector3(0.4, 0.35, 0.4) },
      uFog: { value: new T.Vector3() },
      uRim: { value: new T.Vector3(0.5, 0.2, 0.4) },
      uFR: { value: new T.Vector2(30, 80) },
      uUp: { value: 0 },
    };
  const LIT = `uniform vec4 uS[${NS}];uniform vec3 uSC[${NS}];uniform vec3 uAmb,uKey;
vec3 spots(vec2 p){vec3 l=vec3(0.);for(int i=0;i<${NS};i++){float d=distance(p,uS[i].xy)/uS[i].z;l+=uSC[i]*uS[i].w*smoothstep(1.,.3,d);}return l*1.25/(1.+.62*max(l.r,max(l.g,l.b)));}`;
  const PV = `attribute vec2 aPart;attribute vec4 iPos,iAnim;attribute vec3 cSkin;uniform float uT,uB,uPush;uniform vec3 uP[${NP}];varying vec2 vU;varying vec3 vL;varying float vD,vB;${LIT}
void main(){float ph=iAnim.x,m=floor(iAnim.y+.5),en=iAnim.z,dn=floor(iAnim.w),t=uT+ph*20.,b=(uB+ph*.12)*3.14159,s1=sin(b),h1=abs(s1),s2=sin(b*.5);
float roll=0.,hop=0.,bend=0.,sq=1.,flat_=0.,k=position.y/1.76,turn=1.;
if(m<.5){roll=.02*sin(t*.9);bend=.03*sin(t*.7);}
else if(m<1.5){if(dn<.5){roll=.09*s2*en;bend=.07*s1*en;hop=.05*h1*en;}else if(dn<1.5){hop=.2*h1*en;sq=1.-.05*(1.-h1)*en;}else if(dn<2.5){bend=.13*s2*en;hop=.05*h1*en;roll=-.05*s2*en;}else{sq=1.-.045*h1*en;roll=.03*s2;}}
else if(m<2.5){float w=uT*9.+ph*6.;roll=.13*sin(w)*en;hop=.09*abs(sin(w))*en;}
else if(m<3.5){sq=.66;roll=.02*sin(t);}
else if(m<4.5){roll=.13*sin(t*1.1);bend=.1*sin(t*.8);}
else if(m<5.5){roll=.02*sin(t*.8);bend=.025*sin(t*1.3);}
else if(m<6.5){float w=sin(uT*11.);hop=.1*abs(sin(uT*7.));roll=.08*w;}
else if(m<7.5){roll=-.1;bend=-.06;}
else if(m<8.5){roll=.1+.03*sin(t);bend=.08;}
else if(m<9.5||m>10.5){flat_=1.;roll=m>10.5?.03*sin(uT*22.):0.;}
else{roll=.05*sin(ph*40.);hop=ph>.6?.12:0.;}
float side=cSkin.y>.5?1.:(sin(iPos.z)*.8+fract(ph*13.)-.5>0.?1.:-1.);
vec2 q=vec2(position.x+bend*k*k,position.y*sq);float c=cos(roll),s=sin(roll);q=vec2(q.x*c-q.y*s,q.x*s+q.y*c);q.y+=hop;q*=iPos.w;
vec2 o=iPos.xy;if(uPush>.5)for(int i=0;i<${NP};i++){vec2 d=o-uP[i].xy;float l=length(d),r=uP[i].z;if(l<r)o+=d/max(l,.01)*(r-l)*.92;}
vec3 R=normalize(vec3(viewMatrix[0][0],0.,viewMatrix[2][0])),Up=normalize(mix(vec3(0.,1.,0.),vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]),.62));
vec3 p=flat_>.5?vec3(o.x,.09,o.y)+vec3(1.,0.,0.)*(q.y-.9)+vec3(0.,.05,-1.)*q.x*.9:vec3(o.x,0.,o.y)+R*q.x+Up*q.y;
float f=floor(cSkin.x+.5);vec2 cell=vec2(mod(f,4.),floor(f/4.));float ux=side>0.?aPart.x:1.-aPart.x;
vU=vec2((cell.x*256.+3.+ux*250.)/1024.,1.-(cell.y*512.+1.+(1.-aPart.y)*510.)/3072.);
vL=spots(o);vB=.82+.18*k;vec4 w=viewMatrix*vec4(p,1.);vD=-w.z;gl_Position=projectionMatrix*w;}`;
  const PF = `precision highp float;varying vec2 vU;varying vec3 vL;varying float vD,vB;uniform sampler2D uFig;uniform vec3 uAmb,uKey,uFog,uRim;uniform vec2 uFR;
void main(){vec4 x=texture2D(uFig,vU);if(x.a<.5)discard;vec3 c=x.rgb*(vec3(.5)+(uAmb+uKey)*.36+vL*.62)*vB;gl_FragColor=vec4(mix(c,uFog,smoothstep(uFR.x,uFR.y,vD)),1.);}`;
  const pmat = (push) =>
      new T.ShaderMaterial({
        uniforms: { ...U, uPush: { value: push }, uFig: { value: FIG } },
        vertexShader: PV,
        fragmentShader: PF,
        side: T.DoubleSide,
      }),
    MC = pmat(1),
    MP = pmat(0);
  const SV = `attribute vec4 iPos,iAnim;uniform float uPush;uniform vec3 uP[${NP}];varying vec2 vU;void main(){vec2 o=iPos.xy;if(uPush>.5)for(int i=0;i<${NP};i++){vec2 d=o-uP[i].xy;float l=length(d),r=uP[i].z;if(l<r)o+=d/max(l,.01)*(r-l)*.92;}vU=position.xy;gl_Position=projectionMatrix*viewMatrix*vec4(position.x*.44+o.x,.012,position.y*.4+o.y+.02,1.);}`,
    SF = `varying vec2 vU;void main(){gl_FragColor=vec4(.03,.01,.05,.5*smoothstep(1.,.15,length(vU)));}`;
  const smat = (push) =>
      new T.ShaderMaterial({
        uniforms: { ...U, uPush: { value: push } },
        vertexShader: SV,
        fragmentShader: SF,
        transparent: true,
        depthWrite: false,
      }),
    SC = smat(1),
    SP = smat(0);
  const quad = (G) => {
    const g = new T.InstancedBufferGeometry();
    g.setAttribute(
      'position',
      new T.BufferAttribute(new Float32Array([-1, -1, 0, 1, -1, 0, 1, 1, 0, -1, 1, 0]), 3),
    );
    g.setIndex([0, 2, 1, 0, 3, 2]);
    g.setAttribute('iPos', G.attributes.iPos);
    g.setAttribute('iAnim', G.attributes.iAnim);
    g.instanceCount = G.instanceCount;
    return g;
  };

  class Person {
    constructor(s, par) {
      this.s = s;
      this.x = this.z = this.r = 0;
      this.mode = 0;
      this.en = 1;
      this.k = 1;
      this.ph = Math.random();
      this.g = inst(body(s, true), 1);
      this.sl = dress(s);
      this.kk = this.sl >= 0 ? 1 / Z : 1;
      paint(this.g, 0, s, this.sl);
      this.m = new T.Mesh(this.g, MP);
      this.sh = new T.Mesh(quad(this.g), SP);
      this.m.frustumCulled = this.sh.frustumCulled = false;
      this.sh.renderOrder = 1;
      if (par) par.add(this.sh, this.m);
      this.par = par;
      this.up();
    }
    up() {
      const a = this.g.attributes;
      a.iPos.array.set([this.x, this.z, this.r, this.k * this.kk]);
      a.iAnim.array.set([this.ph, this.mode, this.en, this.s.dn + (this.s.wh ? 0.5 : 0)]);
      a.iPos.needsUpdate = a.iAnim.needsUpdate = true;
    }
    out() {
      this.par && this.par.remove(this.sh, this.m);
      this.g.dispose();
      this.sh.geometry.dispose();
    }
    face(x, z, k = 1) {
      const a = Math.atan2(x - this.x, z - this.z);
      let d = (a - this.r) % 6.2832;
      if (d > 3.1416) d -= 6.2832;
      if (d < -3.1416) d += 6.2832;
      this.r += d * k;
    }
  }
  /* ---------- the places ---------- */
  const V = [
    {
      id: 'club',
      n: 'The basement',
      d: 'Small, sweaty, one staircase',
      w: 24,
      h: 22,
      crowd: 270,
      mins: 2.4,
      fz: 1.6,
      mv: [],
      need: 3,
      amb: [0.36, 0.22, 0.42],
      key: [0.32, 0.2, 0.34],
      rim: [1, 0.12, 0.42],
      fog: '#1d0720',
      floor: '#331336',
      lamps: ['#ff2a55', '#ff3dc8', '#ffb52e', '#7a3bff'],
      bpm: 124,
    },
    {
      id: 'hall',
      n: 'The warehouse',
      d: 'Four bars that all look the same',
      w: 34,
      h: 29,
      crowd: 540,
      mins: 3.1,
      fz: 4,
      mv: [0, 0, 20],
      need: 4,
      amb: [0.26, 0.3, 0.46],
      key: [0.26, 0.28, 0.36],
      rim: [0.12, 0.5, 0.72],
      fog: '#0a0f2b',
      floor: '#1a2142',
      lamps: ['#18e3c0', '#ff3d9a', '#5a6bff', '#2fb8ff', '#ff8a2a'],
      bpm: 128,
    },
    {
      id: 'fest',
      n: 'The beach',
      d: 'Sunset, sand in everything, one phone mast',
      w: 42,
      h: 34,
      crowd: 780,
      mins: 3.7,
      fz: 5.6,
      mv: [0, 16, 34],
      need: 5,
      amb: [0.56, 0.38, 0.5],
      key: [0.62, 0.4, 0.28],
      rim: [1, 0.45, 0.25],
      fog: '#c9547a',
      floor: '#d99a6a',
      lamps: ['#ff5a3c', '#ff9fcb', '#ffd92e', '#ff7ad0', '#ffb52e'],
      bpm: 120,
    },
  ];
  const LAB = {
    bar: 'Bar',
    water: 'Free water',
    loos: 'Toilets',
    medic: 'Medics',
    cloak: 'Lockers',
    out: 'Taxi',
    yard: 'Outside',
  };
  const FMAT = new T.ShaderMaterial({
    uniforms: {
      ...U,
      uC: { value: new T.Vector3() },
      uG: { value: 0 },
      uH: { value: new T.Vector2() },
      uX: { value: PNT },
    },
    vertexShader: `varying vec2 vP;varying float vD;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xz;vec4 q=viewMatrix*w;vD=-q.z;gl_Position=projectionMatrix*q;}`,
    fragmentShader: `precision highp float;varying vec2 vP;varying float vD;uniform vec3 uC,uFog;uniform vec2 uFR,uH;uniform float uG;uniform sampler2D uX;${LIT}
float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float g=ns(vP*.9)*.62+ns(vP*2.6+3.)*.38;vec3 pt=texture2D(uX,vP*.038).rgb;vec3 c=mix(uC,pt,.72)*(.8+.35*g);if(uG<.5){vec2 k=abs(fract(vP/2.)-.5);c*=1.-.22*smoothstep(.47,.5,max(k.x,k.y));}else c=mix(c,uC*.72,smoothstep(.5,.62,ns(vec2(vP.x*.5+ns(vP*.4)*2.,vP.y*2.2)))*.5);
vec2 e=smoothstep(uH+1.2,uH-.2,abs(vP));c*=mix(.4,1.,e.x*e.y);c*=.75+uAmb;c+=spots(vP)*(.17+uC*1.15)*(.7+.6*g);gl_FragColor=vec4(mix(c,uFog,smoothstep(uFR.x,uFR.y,vD)),1.);}`,
  });
  const solid = (c, e = 0) => {
      const m = new T.ShaderMaterial({
        uniforms: { ...U, uC: { value: new T.Vector3(...rgb(c)) }, uE: { value: e } },
        vertexShader: `varying vec3 vN,vP;varying float vD;void main(){vN=normalize(mat3(modelMatrix)*normal);vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;vec4 q=viewMatrix*w;vD=-q.z;gl_Position=projectionMatrix*q;}`,
        fragmentShader: `precision highp float;varying vec3 vN,vP;varying float vD;uniform vec3 uC,uFog;uniform vec2 uFR;uniform float uE;${LIT}
void main(){vec3 n=normalize(vN);float k=clamp(dot(n,normalize(vec3(-.35,.8,.55)))*.5+.5,0.,1.);vec3 l=spots(vP.xz)*(.4+.6*clamp(n.y,0.,1.))*exp(-max(vP.y-1.,0.)*.35);vec3 c=mix(uC*(uAmb+uKey*k+l*.95),uC,uE);gl_FragColor=vec4(mix(c,uFog,smoothstep(uFR.x,uFR.y,vD)*(1.-uE*.6)),1.);}`,
      });
      return m;
    },
    MS = {},
    mat = (c, e = 0) => MS[c + e] || (MS[c + e] = solid(c, e));
  const sign = (t, bg, fg, w = 2.6, ic) => {
    const c = document.createElement('canvas');
    c.width = 512;
    c.height = Math.round(512 * 0.32);
    const x = c.getContext('2d');
    x.fillStyle = bg;
    x.beginPath();
    x.roundRect(4, 4, 504, c.height - 8, 38);
    x.fill();
    x.fillStyle = fg;
    x.textAlign = 'center';
    x.textBaseline = 'middle';
    let f = 96;
    do x.font = `700 ${(f -= 4)}px "Hanken Grotesk",sans-serif`;
    while (x.measureText(t).width > (ic ? 360 : 440));
    x.fillText(t, ic ? 296 : 256, c.height / 2 + 5);
    if (ic) {
      x.fillRect(52, c.height / 2 - 13, 84, 26);
      x.fillRect(81, c.height / 2 - 42, 26, 84);
    }
    const q = new T.CanvasTexture(c);
    q.colorSpace = T.SRGBColorSpace;
    q.anisotropy = 4;
    const m = new T.Mesh(
      new T.PlaneGeometry(w, w * 0.32),
      new T.MeshBasicMaterial({ map: q, transparent: true, fog: false, toneMapped: false }),
    );
    return m;
  };
  function World(v, seed) {
    const g = new T.Group(),
      W = v.w / 2,
      H = v.h / 2,
      flip = Math.random() < 0.5 ? -1 : 1,
      blocks = [],
      st = {},
      mesh = (geo, m, x, y, z, sx = 1, sy = sx, sz = sx, ry = 0) => {
        const o = new T.Mesh(geo, m);
        o.position.set(x, y, z);
        o.scale.set(sx, sy, sz);
        o.rotation.y = ry;
        g.add(o);
        return o;
      },
      B = box(),
      bx = (c, x, y, z, sx, sy, sz, e = 0, ry = 0) => mesh(B, mat(c, e), x, y, z, sx, sy, sz, ry),
      fest = v.id === 'fest';
    FMAT.uniforms.uC.value.set(...rgb(v.floor));
    FMAT.uniforms.uG.value = fest ? 1 : 0;
    FMAT.uniforms.uH.value.set(W + 0.6, H + 0.6);
    const fl = mesh(new T.PlaneGeometry(v.w * 4, v.h * 4), FMAT, 0, 0, 0);
    fl.rotation.x = -Math.PI / 2;
    // walls or a fence
    if (!fest) {
      const wc = v.id === 'club' ? '#4a1626' : '#2a3352',
        hh = v.id === 'club' ? 4.2 : 6.4;
      bx(wc, 0, hh / 2, -H - 1, v.w + 4, hh, 0.4);
      for (const i of [-1, 1]) bx(wc, i * (W + 1.4), hh / 2, 0, 0.4, hh, v.h + 2);
      for (let i = -3; i < 4; i++) bx('#17121f', (i * v.w) / 7, hh / 2, -H - 0.76, 0.28, hh, 0.2);
      const nc = v.id === 'club' ? ['#ff2a55', '#ff9fcb'] : ['#18e3c0', '#5a6bff'];
      for (const i of [-1, 1]) {
        bx(nc[0], i * (W + 1.15), hh * 0.72, 0, 0.05, 0.09, v.h * 0.96, 1);
        bx(nc[1], i * (W + 1.15), hh * 0.72 - 0.3, 0, 0.05, 0.05, v.h * 0.96, 1);
        for (let k = -2; k < 3; k++)
          bx(nc[(k + 2) % 2], i * (W + 1.14), hh * 0.34, k * v.h * 0.19, 0.05, hh * 0.42, 0.07, 1);
      }
      bx(nc[1], 0, hh * 0.93, -H - 0.7, v.w * 0.9, 0.08, 0.05, 1);
    } else {
      const sky = new T.Mesh(
        new T.SphereGeometry(150, 32, 20),
        new T.ShaderMaterial({
          side: T.BackSide,
          depthWrite: false,
          uniforms: { uT: U.uT },
          vertexShader:
            'varying vec3 vP;void main(){vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
          fragmentShader: `precision highp float;varying vec3 vP;uniform float uT;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec3 d=normalize(vP);float y=d.y;vec3 c=mix(vec3(1.,.72,.3),vec3(1.,.36,.44),smoothstep(-.01,.12,y));c=mix(c,vec3(.72,.24,.66),smoothstep(.08,.3,y));c=mix(c,vec3(.2,.13,.5),smoothstep(.24,.72,y));vec2 q=vec2(atan(d.x,-d.z),y);float s=length((q-vec2(.42,.1))*vec2(1.,1.05));c=mix(c,vec3(1.,.93,.62),smoothstep(.092,.086,s));c+=vec3(1.,.5,.25)*.55*exp(-s*5.5);float cl=ns(vec2(q.x*7.+uT*.01,y*46.))*ns(vec2(q.x*3.,y*18.+3.));c=mix(c,vec3(1.,.55,.5),smoothstep(.3,.6,cl)*.55*smoothstep(.02,.12,y)*smoothstep(.55,.2,y));gl_FragColor=vec4(c,1.);}`,
        }),
      );
      sky.renderOrder = -5;
      g.add(sky);
      const sea = new T.Mesh(
        new T.PlaneGeometry(320, 130),
        new T.ShaderMaterial({
          uniforms: { uT: U.uT },
          vertexShader:
            'varying vec3 vP;void main(){vec4 w=modelMatrix*vec4(position,1.);vP=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}',
          fragmentShader: `precision highp float;varying vec3 vP;uniform float uT;float h(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5);}float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){float z=-vP.z;vec3 c=mix(vec3(.62,.3,.6),vec3(1.,.55,.42),smoothstep(20.,130.,z));float w=ns(vec2(vP.x*.5,z*1.6-uT*.9))*ns(vec2(vP.x*1.3+uT*.4,z*3.));float a=abs(vP.x/z-.44);c+=vec3(1.,.72,.36)*smoothstep(.34,.6,w)*(.25+1.5*exp(-a*7.));c=mix(vec3(1.,.92,.88),c,smoothstep(0.,1.6,z-${(v.h / 2 + 5).toFixed(1)}+1.*sin(vP.x*.5+uT*.6)+.5*sin(vP.x*1.3)));gl_FragColor=vec4(c,1.);}`,
        }),
      );
      sea.rotation.x = -Math.PI / 2;
      sea.position.set(0, 0.03, -H - 5 - 65);
      g.add(sea);
      const palm = (x, z, h, l) => {
        let px = x;
        for (let k = 0; k < 7; k++) {
          mesh(
            cyl(0.13 - 0.008 * k, 0.17 - 0.008 * k, 8),
            mat(k % 2 ? '#9a6a48' : '#7f5236'),
            px,
            (h / 7) * (k + 0.5),
            z,
            1,
            (h / 7) * 1.06,
            1,
          ).rotation.z = -l * k * 0.05;
          px += l * k * 0.06;
        }
        for (let k = 0; k < 9; k++) {
          const a = (k / 9) * 6.283 + x;
          for (let q = 0; q < 3; q++) {
            const o = mesh(
              sph(8, 6),
              mat(['#1f7a58', '#2f9e6b', '#17614a'][(k + q) % 3]),
              px + Math.cos(a) * (0.42 + q * 0.66 - q * q * 0.05),
              h + 0.16 + q * 0.06 - q * q * 0.17,
              z + Math.sin(a) * (0.42 + q * 0.66 - q * q * 0.05),
              0.52 - 0.03 * q,
              0.05,
              0.24 - 0.05 * q,
            );
            o.rotation.set(0, -a, 0.1 - q * 0.36, 'YXZ');
          }
        }
        for (const i of [-1, 1])
          mesh(sph(8, 6), mat('#6b3f26'), px + i * 0.14, h - 0.08, z + 0.12, 0.13);
      };
      for (const i of [-1, 1])
        for (let k = 0; k < 5; k++)
          palm(
            i * (W + 1.6 + (k % 2) * 1.5),
            -H + 2 + k * v.h * 0.24,
            5.2 + ((k * 7 + i) % 4) * 0.7,
            -i * (0.8 + (k % 3) * 0.3),
          );
      for (const x of [-W * 0.72, -W * 0.5, W * 0.52, W * 0.78])
        palm(x, -H - 2.2, 6.4 + (Math.abs(x) % 1.7), x > 0 ? -0.8 : 0.8);
      for (let i = -13; i <= 13; i++)
        if (Math.abs(i) > 5)
          mesh(
            sph(8, 6),
            mat(i % 2 ? '#ffd98a' : '#ff9fcb', 1),
            (i * W) / 13,
            2.9 - 0.35 * Math.abs(Math.sin(i * 1.2)),
            -H + 0.2,
            0.1,
          );
    }
    // the stage
    const sw = v.w * 0.36,
      sz = -H + 1.6;
    bx('#17121f', 0, 0.55, sz, sw, 1.1, 3);
    bx('#f0231c', 0, 1.13, sz + 1.48, sw, 0.08, 0.08, 1);
    const scr = new T.Mesh(
      new T.PlaneGeometry(sw * 0.94, sw * 0.4),
      new T.ShaderMaterial({
        uniforms: { uT: U.uT, uB: U.uB, uA: { value: 2.35 }, uX: { value: PN2 } },
        vertexShader:
          'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `precision highp float;varying vec2 vU;uniform float uT,uB,uA;uniform sampler2D uX;
void main(){vec2 p=(vU-.5)*vec2(uA,1.)*2.;float a=atan(p.y,p.x)+uT*.09,r=length(p),n=8.;a=abs(mod(a,6.28318/n)-3.14159/n);vec2 q=vec2(cos(a),sin(a))*r*(.42+.05*sin(uB*1.5708))+vec2(.35+.1*sin(uT*.13),.45+.1*cos(uT*.17));vec3 c=texture2D(uX,q).rgb;c=mix(c,c.gbr,.5+.5*sin(uT*.31));c=pow(c,vec3(.85))*1.25;gl_FragColor=vec4(c,1.);}`,
      }),
    );
    scr.position.set(0, 1.5 + sw * 0.2, sz - 1.3);
    g.add(scr);
    for (const i of [-1, 1]) {
      bx('#0e0b12', i * (sw / 2 + 1), 1.5, sz + 0.4, 1.5, 3, 1.5);
      for (let k = 0; k < 2; k++)
        mesh(
          cyl(0.5, 0.5, 16),
          mat('#332b3c'),
          i * (sw / 2 + 1),
          0.8 + k * 1.35,
          sz + 1.17,
          1,
          0.06,
          1,
        ).rotation.x = Math.PI / 2;
    }
    bx('#0e0b12', 0, 1.5, sz + 0.35, 2.3, 0.85, 0.8);
    bx('#ffd92e', 0, 1.55, sz + 0.77, 1.9, 0.4, 0.04, 1);
    blocks.push([0, sz, sw / 2 + 1.9, 1.9]);
    const dj = new Person({ ...rspec('', { hr: 6 }), dn: 3 }, g);
    dj.x = 0;
    dj.z = sz - 0.35;
    dj.mode = 1;
    dj.up();
    dj.m.position.y = 1.1;
    dj.sh.visible = false;
    // everything round the edge
    const S = (k, x, z, ry, col, fg) => {
        const p = (st[k] = st[k] || []);
        const a = { k, x, z, ry, sx: x + Math.sin(ry) * 1.9, sz: z + Math.cos(ry) * 1.9 };
        p.push(a);
        const q = sign(LAB[k], col, fg, k === 'bar' ? 2 : 2.7, k === 'medic');
        const S0 = Math.abs(ry) > 3;
        S0
          ? q.position.set(x, 0.95, z + 1.15)
          : q.position.set(x + Math.sin(ry) * 0.3, k === 'bar' ? 3.15 : 3.3, z);
        q.rotation.set(-0.6, S0 ? 0 : Math.sign(ry) * 0.42, 0, 'YXZ');
        q.renderOrder = 6;
        g.add(q);
        a.sign = q;
        return a;
      },
      wx = W - 0.9;
    const bar = (x, z, ry) => {
      const a = S('bar', x, z, ry, '#ffd9a3', '#141212'),
        c = Math.cos(ry),
        s = Math.sin(ry),
        L = 3.8;
      bx('#5b2331', x + s * 0.7, 0.55, z + c * 0.7, L, 1.1, 0.7, 0, ry);
      bx('#ffd9a3', x + s * 0.7, 1.13, z + c * 0.7, L + 0.1, 0.07, 0.8, 0.6, ry);
      bx('#2b1420', x - s * 0.6, 1.2, z - c * 0.6, L, 2.4, 0.3, 0, ry);
      for (let i = 0; i < 9; i++)
        for (let j = 0; j < 2; j++) {
          const u = (i - 4) * 0.4;
          mesh(
            cyl(0.06, 0.075, 7),
            mat(pick(['#8fc7a4', '#ffd92e', '#ff9fcb', '#a9c6dc', '#f0231c']), 0.35),
            x - s * 0.38 + c * u,
            1.35 + j * 0.62,
            z - c * 0.38 - s * u,
            1,
            0.36,
            1,
          );
        }
      const b = new Person({ ...rspec('', { hr: other() }) }, g);
      b.x = x + c * rnd(1, -1);
      b.z = z - s * 0.4;
      b.r = ry;
      b.up();
      blocks.push([
        x + s * 0.2,
        z + c * 0.2,
        (Math.abs(c) * L) / 2 + Math.abs(s) * 1.1,
        (Math.abs(s) * L) / 2 + Math.abs(c) * 1.1,
      ]);
    };
    bar(-wx, -H * 0.12, Math.PI / 2);
    bar(wx, -H * 0.12, -Math.PI / 2);
    if (v.id !== 'club') {
      bar(-wx, H * 0.62, Math.PI / 2);
      bar(wx, H * 0.62, -Math.PI / 2);
    }
    const X = (k) => flip * k * W;
    {
      const z = H - 0.4,
        x = X(-0.68);
      S('loos', x, z, Math.PI, '#ffffff', '#141212');
      for (let i = -2; i < 3; i++) {
        bx(i % 2 ? '#3fa7d6' : '#ff8fc0', x + i * 1.15, 0.85, z, 1.05, 1.7, 1);
        bx('#fbf7f2', x + i * 1.15, 1.74, z, 1.12, 0.12, 1.08);
        bx(i % 2 ? '#2b86b4' : '#e0679e', x + i * 1.15, 0.85, z + 0.51, 0.7, 1.3, 0.03);
        bx('#fbf7f2', x + i * 1.15, 1.3, z + 0.53, 0.34, 0.05, 0.02, 0.4);
        bx('#fbf7f2', x + i * 1.15, 1.2, z + 0.53, 0.34, 0.05, 0.02, 0.4);
        bx(i % 2 ? '#2b86b4' : '#e0679e', x + i * 1.15, 0.84, z - 0.51, 0.74, 1.4, 0.04);
        bx(i % 2 ? '#3bd68c' : '#f0231c', x + i * 1.15 + 0.2, 1.1, z - 0.55, 0.12, 0.07, 0.03, 1);
      }
      blocks.push([x, z, 3.1, 0.8]);
    }
    {
      const z = H - 0.6,
        x = X(0.7);
      S('medic', x, z, Math.PI, '#17915a', '#ffffff');
      bx('#f4f1ec', x, 0.75, z + 0.2, 3.2, 1.5, 1.4);
      {
        const c = new T.ConeGeometry(1.42, 1, 4);
        c.rotateY(Math.PI / 4);
        mesh(c, mat('#ffffff'), x, 1.85, z + 0.2, 1.9, 0.75, 1);
      }
      bx('#17915a', x, 1.05, z - 0.53, 0.26, 0.9, 0.05, 1);
      bx('#17915a', x, 1.05, z - 0.53, 0.9, 0.26, 0.05, 1);
      const m = new Person({ ...rspec('', { hr: other() }) }, g);
      m.x = x + 1.9;
      m.z = z - 0.5;
      m.r = Math.PI;
      m.up();
      blocks.push([x, z + 0.1, 1.7, 0.9]);
    }
    {
      const z = H - 0.5,
        x = X(-0.12);
      S('out', x, z, Math.PI, '#f0231c', '#ffffff');
      const t = x + flip * 3;
      bx('#2c2734', t, 0.52, z + 0.3, 2.9, 0.52, 1.3);
      bx('#3a3444', t - 0.05, 1.02, z + 0.3, 1.75, 0.52, 1.18);
      bx('#4a4356', t - 0.05, 1.3, z + 0.3, 1.6, 0.05, 1.08);
      bx('#ffb52e', t - 0.05, 1.44, z + 0.3, 0.62, 0.2, 0.26, 1);
      for (const q of [-0.3, 0.9]) {
        bx('#a9d8ff', t - 0.5, 1.04, z + q, 0.62, 0.32, 0.03, 0.55);
        bx('#a9d8ff', t + 0.38, 1.04, z + q, 0.7, 0.32, 0.03, 0.55);
      }
      for (const q of [-0.36, 0.97]) {
        bx('#ffd92e', t, 0.62, z + q, 2.7, 0.07, 0.02, 0.8);
        for (const i of [-1, 1]) {
          const w = mesh(
            cyl(0.29, 0.29, 18),
            mat('#17141c'),
            t + i * 0.88,
            0.29,
            z + q,
            1,
            0.14,
            1,
          );
          w.rotation.x = Math.PI / 2;
          mesh(
            cyl(0.14, 0.14, 14),
            mat('#d8d4e0', 0.3),
            t + i * 0.88,
            0.29,
            z + q + (q > 0 ? 0.08 : -0.08),
            1,
            0.03,
            1,
          ).rotation.x = Math.PI / 2;
        }
      }
      for (const q of [-0.1, 0.7]) {
        bx('#fff3c4', t - 1.46, 0.6, z + q, 0.04, 0.16, 0.26, 1);
        bx('#ff3a2a', t + 1.46, 0.6, z + q, 0.04, 0.14, 0.22, 1);
      }
      blocks.push([t, z + 0.3, 1.5, 0.8]);
      for (const i of [-1.35, 1.35]) bx('#f0231c', x + i, 0.7, z + 0.7, 0.16, 1.4, 0.16, 0.5);
    }
    {
      const x = X(0.34),
        z = H - 0.4;
      S('water', x, z, Math.PI, '#2f6bff', '#ffffff');
      bx('#2f6bff', x, 0.5, z, 1.9, 1, 0.6);
      bx('#dfeaff', x, 1.03, z, 2, 0.07, 0.7);
      for (const i of [-0.6, 0, 0.6])
        mesh(cyl(0.02, 0.02, 6), mat('#dfeaff'), x + i, 1.25, z, 1, 0.4, 1);
      blocks.push([x, z, 1.1, 0.55]);
    }
    {
      const x = X(-0.86) * 1.02,
        z = -H * 0.62;
      const ry = flip > 0 ? Math.PI / 2 : -Math.PI / 2;
      S('cloak', x, z, ry, '#ff9fcb', '#141212');
      for (let i = -3; i < 3; i++)
        for (let j = 0; j < 3; j++)
          bx(
            (i + j) % 2 ? '#ff9fcb' : '#d9568f',
            x,
            0.4 + j * 0.62,
            z + i * 0.52 + 0.26,
            0.6,
            0.56,
            0.48,
          );
      blocks.push([x, z, 0.6, 1.8]);
    }
    {
      const x = X(0.84),
        z = -H * 0.6,
        ry = flip > 0 ? -Math.PI / 2 : Math.PI / 2;
      S('yard', x, z, ry, '#fbf7f2', '#141212');
      for (const i of [-1, 1]) bx('#7a4a2a', x + flip * -0.2, 0.42, z + i * 1.1, 0.5, 0.09, 1.7);
      for (let i = 0; i < 9; i++)
        mesh(
          sph(8, 6),
          mat('#ffd98a', 1),
          x - flip * (i * 0.34),
          2.5 - Math.sin((i / 8) * 3.14) * 0.45,
          z - 1.9,
          0.07,
        );
      for (let i = 0; i < 9; i++)
        mesh(
          sph(8, 6),
          mat('#ffd98a', 1),
          x - flip * (i * 0.34),
          2.5 - Math.sin((i / 8) * 3.14) * 0.45,
          z + 1.9,
          0.07,
        );
      for (const q of [-1.9, 1.9])
        for (const u of [0, 2.72])
          mesh(cyl(0.03, 0.03, 6), mat('#3b2f52'), x - flip * u, 1.25, z + q, 1, 2.5, 1);
      blocks.push([x - flip * 0.2, z - 1.1, 0.35, 0.95], [x - flip * 0.2, z + 1.1, 0.35, 0.95]);
    }
    // beams of light
    const beams = [],
      BM = (c) =>
        new T.ShaderMaterial({
          uniforms: { uC: { value: new T.Vector3(...rgb(c)) }, uA: { value: 0.2 } },
          vertexShader:
            'varying float vY;varying vec3 vN,vW;void main(){vY=uv.y;vec4 q=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vW=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',
          fragmentShader:
            'varying float vY;varying vec3 vN,vW;uniform vec3 uC;uniform float uA;void main(){float e=abs(dot(normalize(vN),vW));gl_FragColor=vec4(uC*uA*pow(vY,1.25)*smoothstep(0.,.8,e),1.);}',
          transparent: true,
          blending: T.AdditiveBlending,
          depthWrite: false,
          side: T.DoubleSide,
        });
    v.lamps.forEach((c, i) => {
      const r = fest ? 4.4 : 3.2,
        b = new T.Mesh(new T.CylinderGeometry(0.12, r, 1, 26, 1, true), BM(c));
      b.renderOrder = 5;
      g.add(b);
      beams.push({
        b,
        c: rgb(c),
        r,
        hx: (i / (v.lamps.length - 1) - 0.5) * v.w * 0.62,
        hy: fest ? 11 : 7.4,
        hz: -H * 0.55,
        p: i * 1.9,
        x: 0,
        z: 0,
      });
    });
    const near = (x, z, r = 0) => {
        for (const [a, b, w, h] of blocks)
          if (Math.abs(x - a) < w + r && Math.abs(z - b) < h + r) return true;
        return false;
      },
      inside = (x, z, m = 0.5) => Math.abs(x) < W - m && Math.abs(z) < H - m;
    return { v, g, W, H, flip, st, blocks, beams, dj, near, inside, sz, sw };
  }
  /* the crowd: packed at the front, thinner at the back, with gaps where people need them */
  const REST = () => {
      const u = [meS, ...(frS || [])].filter(Boolean).map((q) => q.hr),
        r = shuf([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((k) => !u.includes(k)));
      return r.length ? r : [0];
    },
    other = () => pick(REST());
  function Crowd(w, keep, k = 1) {
    const { v, W, H } = w,
      RS = REST(),
      n = Math.round(v.crowd * k * 0.62),
      VN = 14,
      V0 = Array.from({ length: VN }, (_, i) => ({
        ...rspec('', { hr: RS[i % RS.length] }),
        tp: [4, 5, 0, 1, 2, 4, 5, 3, 2, 0, 5, 4, 1, 0][i],
        ac: i < 5 ? 0 : [1, 2, 3, 0, 6, 7, 0, 5, 1][i - 5],
        wh: 0,
      })),
      B = V0.map(() => []),
      P = [];
    const dens = (x, z) => {
      const f = (z + H) / (2 * H),
        c = 1 - Math.abs(x) / W;
      return cl(1.22 - f * 1.15, 0.1, 1) * cl(0.35 + c * 1.5, 0, 1);
    };
    let guard = 0;
    const cell = new Map(),
      key = (a, b) => a * 999 + b;
    while (P.length < n && guard++ < n * 60) {
      const x = rnd(W - 0.6, -W + 0.6),
        z = rnd(H - 1.4, w.sz + 2.2);
      if (Math.random() > dens(x, z) || w.near(x, z, 0.45)) continue;
      let ok = true;
      for (const q of keep)
        if ((x - q[0]) ** 2 + (z - q[1]) ** 2 < q[2] ** 2) {
          ok = false;
          break;
        }
      if (!ok) continue;
      const cx = Math.floor(x / 0.6),
        cz = Math.floor(z / 0.6);
      for (let a = -1; a < 2 && ok; a++)
        for (let b = -1; b < 2; b++) {
          const q = cell.get(key(cx + a, cz + b));
          if (q && (q.x - x) ** 2 + (q.z - z) ** 2 < 0.3) {
            ok = false;
            break;
          }
        }
      if (!ok) continue;
      const p = { x, z };
      cell.set(key(cx, cz), p);
      P.push(p);
      B[P.length % 53 === 0 ? 13 : (Math.random() * 13) | 0].push(p);
    }
    const g = new T.Group(),
      grid = new Map();
    B.forEach((b, i) => {
      if (!b.length) return;
      const G = inst(body(V0[i], false), b.length),
        s = V0[i];
      b.forEach((p, j) => {
        const front = p.z < -H * 0.05,
          fx = -p.x * 0.35,
          ang = Math.atan2(fx, w.sz - p.z) + rnd(0.5, -0.5),
          chat = !front && Math.random() < 0.55;
        p.r = chat ? rnd(6.28) : ang;
        p.s = rspec('', { hr: s.hr, tp: s.tp, bt: s.bt, ac: s.ac, wh: s.wh });
        p.m = chat ? pick([0, 0, 5, 1]) : 1;
        p.dn = front ? pick([0, 1, 2, 2, 0, 3]) : pick([0, 3, 3, 0]);
        p.G = G;
        p.i = j;
        G.attributes.iPos.array.set([p.x, p.z, p.r, rnd(1.09, 0.9)], j * 4);
        G.attributes.iAnim.array.set(
          [Math.random(), p.m, (slow ? 0.35 : 1) * rnd(1.15, 0.65), p.dn + (s.wh ? 0.5 : 0)],
          j * 4,
        );
        paint(G, j, p.s);
        const k = Math.floor(p.x / 1.2) * 999 + Math.floor(p.z / 1.2);
        (grid.get(k) || grid.set(k, []).get(k)).push(p);
      });
      const m = new T.Mesh(G, MC),
        h = new T.Mesh(quad(G), SC);
      m.frustumCulled = h.frustumCulled = false;
      h.renderOrder = 1;
      g.add(h, m);
    });
    const around = (x, z) => {
      const a = Math.floor(x / 1.2),
        b = Math.floor(z / 1.2),
        o = [];
      for (let i = -1; i < 2; i++)
        for (let j = -1; j < 2; j++) {
          const c = grid.get((a + i) * 999 + b + j);
          if (c) o.push(...c);
        }
      return o;
    };
    return {
      g,
      P,
      around,
      count: (x, z, r = 1.15) => {
        let c = 0;
        for (const p of around(x, z)) if ((p.x - x) ** 2 + (p.z - z) ** 2 < r * r) c++;
        return c;
      },
    };
  }
  /* ---------- the soundtrack: famous old tunes, out of copyright, played here as club tracks ----------
   name, who wrote it, when, chords (one or two a bar), then the tune in sixteenths */
  const TUNES = [
    [
      'Für Elise',
      'Beethoven',
      '1810',
      'Am Am E Am Am Am',
      'E5:2 D#5:2 E5:2 D#5:2 E5:2 B4:2 D5:2 C5:2 A4:6 C4:2 E4:2 A4:2 B4:4 E4:2 G#4:2 B4:2 C5:6 -:2 E4:2 E5:2 D#5:2 E5:2 D#5:2 E5:2 B4:2 D5:2 C5:2 A4:6 C4:2 E4:2 A4:2 B4:4 E4:2 C5:2 B4:2 A4:8 -:2',
    ],
    [
      'Ode to Joy',
      'Beethoven',
      '1824',
      'C C C G C C C C',
      'E5:4 E5:4 F5:4 G5:4 G5:4 F5:4 E5:4 D5:4 C5:4 C5:4 D5:4 E5:4 E5:6 D5:2 D5:8 E5:4 E5:4 F5:4 G5:4 G5:4 F5:4 E5:4 D5:4 C5:4 C5:4 D5:4 E5:4 D5:6 C5:2 C5:8',
    ],
    [
      'The Fifth Symphony',
      'Beethoven',
      '1808',
      'Cm G Cm Cm G G',
      '-:2 G4:2 G4:2 G4:2 D#4:8 -:2 F4:2 F4:2 F4:2 D4:8 -:2 G4:2 G4:2 G4:2 D#4:2 G#4:2 G#4:2 G#4:2 G4:2 D#5:2 D#5:2 D#5:2 C5:8 -:2 G4:2 G4:2 G4:2 D4:2 G#4:2 G#4:2 G#4:2 G4:2 F5:2 F5:2 F5:2 D5:8',
    ],
    [
      'Swan Lake',
      'Tchaikovsky',
      '1877',
      'Am Am F Am Am Am F Am',
      'E5:8 A4:2 B4:2 C5:2 D5:2 E5:6 C5:2 E5:6 C5:2 E5:6 A4:2 C5:2 A4:2 F4:2 C5:2 A4:10 D5:2 C5:2 B4:2 E5:8 A4:2 B4:2 C5:2 D5:2 E5:6 C5:2 E5:6 C5:2 E5:6 A4:2 C5:2 A4:2 F4:2 C5:2 A4:16',
    ],
    [
      'In the Hall of the Mountain King',
      'Grieg',
      '1875',
      'Am D# Am C Am D# Am Am',
      'A4:2 B4:2 C5:2 D5:2 E5:2 C5:2 E5:4 D#5:2 B4:2 D#5:4 D5:2 A#4:2 D5:4 A4:2 B4:2 C5:2 D5:2 E5:2 C5:2 E5:2 A5:2 G5:2 E5:2 C5:2 E5:2 G5:8 A4:2 B4:2 C5:2 D5:2 E5:2 C5:2 E5:4 D#5:2 B4:2 D#5:4 D5:2 A#4:2 D5:4 A4:2 B4:2 C5:2 D5:2 E5:2 C5:2 E5:2 A5:2 G5:2 E5:2 C5:2 E5:2 A5:8',
    ],
    [
      'Spring, from The Four Seasons',
      'Vivaldi',
      '1725',
      'C C G C C G',
      'E5:2 E5:2 E5:2 D5:1 C5:1 G5:6 G5:1 F5:1 E5:2 E5:2 E5:2 D5:1 C5:1 G5:6 G5:1 F5:1 E5:2 F5:1 G5:1 F5:2 E5:2 D5:6 C5:2 E5:2 E5:2 E5:2 D5:1 C5:1 G5:6 G5:1 F5:1 E5:2 E5:2 E5:2 D5:1 C5:1 G5:6 G5:1 F5:1 E5:2 F5:1 G5:1 F5:2 E5:2 D5:6 C5:2',
    ],
    [
      'Eine kleine Nachtmusik',
      'Mozart',
      '1787',
      'G G D D',
      'G4:4 -:2 D4:2 G4:4 -:2 D4:2 G4:2 D4:2 G4:2 B4:2 D5:4 -:4 C5:4 -:2 A4:2 C5:4 -:2 A4:2 C5:2 A4:2 F#4:2 A4:2 D4:4 -:4',
    ],
    [
      'Toccata and Fugue in D minor',
      'Bach',
      'early 1700s',
      'Dm Dm Dm Dm',
      'A5:1 G5:1 A5:8 -:2 G5:1 F5:1 E5:1 D5:1 C#5:2 D5:10 -:4 A4:1 G4:1 A4:8 -:2 E4:2 F4:2 C#4:2 D4:10 -:4',
    ],
    [
      'The Can-can',
      'Offenbach',
      '1858',
      'C C G C',
      'C5:8 D5:2 F5:2 E5:2 D5:2 G5:4 G5:4 G5:2 A5:2 E5:2 F5:2 D5:4 D5:4 D5:2 F5:2 E5:2 D5:2 C5:2 C6:2 B5:2 A5:2 G5:2 F5:2 E5:2 D5:2',
    ],
    [
      'Dance of the Sugar Plum Fairy',
      'Tchaikovsky',
      '1892',
      'Em Em C Em',
      'G5:2 E5:2 G5:4 F#5:4 D#5:4 E5:4 D5:2 D5:2 D5:4 C#5:2 C#5:2 C#5:4 C5:2 C5:2 C5:4 B4:2 E5:2 C5:2 E5:2 B4:4 -:8',
    ],
    [
      'The William Tell Overture',
      'Rossini',
      '1829',
      'C G C C',
      'G4:1 G4:1 G4:2 G4:1 G4:1 G4:2 G4:1 G4:1 C5:2 D5:2 E5:2 G4:1 G4:1 G4:2 G4:1 G4:1 C5:2 E5:1 E5:1 D5:2 B4:2 G4:2 G4:1 G4:1 G4:2 G4:1 G4:1 G4:2 G4:1 G4:1 C5:2 D5:2 E5:2 C5:1 E5:1 G5:5 F5:1 E5:1 D5:1 C5:2 E5:2 C5:2',
    ],
    [
      'Canon in D',
      'Pachelbel',
      'about 1690',
      'D A Bm F#m G D G A D A Bm F#m G D G A',
      'F#5:8 E5:8 D5:8 C#5:8 B4:8 A4:8 B4:8 C#5:8 D5:4 F#5:4 E5:4 A5:4 D5:4 F#5:4 C#5:4 A5:4 B4:4 G5:4 A4:4 F#5:4 B4:4 G5:4 C#5:4 A5:4',
    ],
    [
      'Gymnopédie No. 1',
      'Satie',
      '1888',
      'G D G D',
      '-:4 F#5:4 A5:4 G5:4 F#5:4 C#5:4 B4:4 C#5:4 D5:4 A4:12 F#4:16',
    ],
  ];
  const NOTE = {
      C: 0,
      'C#': 1,
      D: 2,
      'D#': 3,
      E: 4,
      F: 5,
      'F#': 6,
      G: 7,
      'G#': 8,
      A: 9,
      'A#': 10,
      B: 11,
    },
    hz = (k, o) => 440 * 2 ** ((NOTE[k] - 9) / 12 + o - 4);
  const TK = TUNES.map((t) => {
    const ev = [];
    let s = 0;
    for (const q of t[4].split(' ')) {
      const [a, b] = q.split(':');
      if (a !== '-') ev[s] = [hz(a.slice(0, -1), +a.slice(-1)), +b];
      s += +b;
    }
    const bars = s / 16,
      c = t[3].split(' '),
      per = c.length > bars ? 8 : 16,
      ch = c.map((q) => {
        const m = q.endsWith('m'),
          r = m ? q.slice(0, -1) : q,
          f = (k) => hz(r, 3) * 2 ** (k / 12);
        return { r: hz(r, 1) * (NOTE[r] < 4 ? 2 : 1), t: [0, m ? 3 : 4, 7].map(f) };
      });
    return { ev, len: s, bars, ch, per };
  });
  const Snd = (() => {
    let c,
      out,
      lp,
      duck,
      dly,
      on = true,
      t0 = 0,
      nt = 0,
      st = 0,
      bpm = 124,
      tm = 0,
      cur = 0,
      want = -1,
      ts = 0,
      nb;
    const wire = () => {
      const A = window.AudioContext || window.webkitAudioContext;
      if (!A) return;
      c = new A();
      const cp = c.createDynamicsCompressor();
      cp.threshold.value = -14;
      cp.ratio.value = 5;
      out = c.createGain();
      lp = c.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 5000;
      duck = c.createGain();
      dly = c.createDelay(1);
      const fb = c.createGain(),
        w = c.createGain();
      fb.gain.value = 0.34;
      w.gain.value = 0.3;
      dly.connect(fb);
      fb.connect(dly);
      dly.connect(w);
      w.connect(lp);
      duck.connect(lp);
      lp.connect(out);
      out.connect(cp);
      cp.connect(c.destination);
      nb = c.createBuffer(1, c.sampleRate * 0.5, c.sampleRate);
      const d = nb.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    };
    const start = (b) => {
      bpm = b;
      if (!c) wire();
      if (!c) return;
      dly.delayTime.value = 45 / bpm;
      out.gain.value = on ? 0.62 : 0;
      c.resume && c.resume();
      nt = c.currentTime + 0.08;
      st = 0;
      ts = 0;
      t0 = nt;
      if (want >= 0) {
        cur = want;
        want = -1;
      }
      clearInterval(tm);
      tm = setInterval(sched, 55);
    };
    const env = (g, t, a, d, at = 0.006) => {
        g.gain.setValueAtTime(0.0001, t);
        g.gain.exponentialRampToValueAtTime(a, t + at);
        g.gain.exponentialRampToValueAtTime(0.0001, t + d);
      },
      osc = (f, t, a, d, ty, to, det = 0, at) => {
        const o = c.createOscillator(),
          g = c.createGain();
        o.type = ty;
        o.frequency.value = f;
        o.detune.value = det;
        env(g, t, a, d, at);
        o.connect(g);
        g.connect(to);
        o.start(t);
        o.stop(t + d + 0.02);
      },
      noise = (t, a, d, f, ty = 'highpass', q = 0.7, to = lp) => {
        const s = c.createBufferSource(),
          g = c.createGain(),
          h = c.createBiquadFilter();
        h.type = ty;
        h.frequency.value = f;
        h.Q.value = q;
        s.buffer = nb;
        env(g, t, a, d, 0.002);
        s.connect(h);
        h.connect(g);
        g.connect(to);
        s.start(t, Math.random() * 0.2);
        s.stop(t + d + 0.02);
      },
      kick = (t) => {
        const o = c.createOscillator(),
          g = c.createGain();
        o.frequency.setValueAtTime(165, t);
        o.frequency.exponentialRampToValueAtTime(46, t + 0.085);
        env(g, t, 0.95, 0.26, 0.003);
        o.connect(g);
        g.connect(lp);
        o.start(t);
        o.stop(t + 0.3);
        noise(t, 0.12, 0.02, 3000);
        duck.gain.setValueAtTime(0.3, t);
        duck.gain.linearRampToValueAtTime(1, t + 0.26);
      },
      lead = (f, t, d, soft) => {
        const F = c.createBiquadFilter(),
          L = Math.max(0.16, d * 0.98);
        F.type = 'lowpass';
        F.Q.value = 3;
        F.frequency.setValueAtTime(soft ? 1500 : 4600, t);
        F.frequency.exponentialRampToValueAtTime(soft ? 900 : 1500, t + Math.min(0.4, L));
        F.connect(duck);
        F.connect(dly);
        if (soft) {
          osc(f, t, 0.24, L + 0.25, 'triangle', F);
          osc(f * 2, t, 0.09, L + 0.15, 'sine', F);
        } else {
          osc(f, t, 0.12, L, 'sawtooth', F, -9);
          osc(f, t, 0.12, L, 'sawtooth', F, 9);
          osc(f / 2, t, 0.09, L, 'square', F);
          osc(f * 2, t, 0.05, L * 0.7, 'triangle', F);
        }
      };
    const step1 = () => {
        if (want >= 0 && st % 16 === 0) {
          cur = want;
          want = -1;
          ts = 0;
        }
        const k = TK[cur],
          s = st % 16,
          S16 = 15 / bpm,
          ps = Math.floor(ts / k.len),
          p = ts % k.len,
          bar = p >> 4,
          last = bar === k.bars - 1,
          brk = ps % 3 === 2 && p < k.len / 2,
          roll = ps % 3 === 2 && !brk && p < k.len / 2 + 16;
        if (!brk && s % 4 === 0 && !(last && s === 12 && ps % 2)) kick(nt);
        if (!brk && (s === 4 || s === 12)) {
          noise(nt, 0.34, 0.13, 1700, 'bandpass', 0.9);
          noise(nt + 0.012, 0.2, 0.1, 2100, 'bandpass', 0.9);
        }
        if (s % 4 === 2) noise(nt, brk ? 0.05 : 0.17, 0.09, 8000);
        noise(nt, s % 2 ? 0.05 : 0.03, 0.03, 9500);
        if (roll) noise(nt, 0.05 + 0.012 * s, 0.05, 2400, 'bandpass', 1);
        const h = k.ch[Math.floor(p / k.per) % k.ch.length];
        if (!brk && s % 4 !== 0 && (s % 2 === 0 || s === 7 || s === 15))
          osc(h.r * (s === 14 ? 2 : 1), nt, s % 4 === 2 ? 0.36 : 0.2, 0.17, 'sawtooth', bassF());
        if (p % k.per === 0)
          for (const f of h.t)
            for (const q of [-7, 7])
              osc(f, nt, brk ? 0.05 : 0.032, S16 * k.per * 0.98, 'sawtooth', padF(), q, 0.05);
        if (!brk && (s === 3 || s === 6 || s === 11))
          for (const f of h.t) osc(f * 2, nt, 0.022, 0.13, 'square', duck);
        const e = k.ev[p];
        if (e) lead(e[0], nt, e[1] * S16, brk);
        nt += S16;
        st++;
        ts++;
      },
      bassF = () => {
        if (bassF.c !== c) {
          bassF.c = c;
          bassF.f = c.createBiquadFilter();
          bassF.f.type = 'lowpass';
          bassF.f.frequency.value = 520;
          bassF.f.Q.value = 6;
          bassF.f.connect(duck);
        }
        return bassF.f;
      },
      padF = () => {
        if (padF.c !== c) {
          padF.c = c;
          padF.f = c.createBiquadFilter();
          padF.f.type = 'lowpass';
          padF.f.frequency.value = 1400;
          padF.f.connect(duck);
        }
        return padF.f;
      };
    const sched = () => {
      if (!c || document.hidden) return;
      if (nt < c.currentTime) {
        nt = c.currentTime + 0.05;
        t0 = nt - (st * 15) / bpm;
      }
      while (nt < c.currentTime + 0.2) step1();
    };
    return {
      start,
      stop() {
        clearInterval(tm);
        if (c) out.gain.value = 0;
      },
      tune(i, now) {
        if (now || !c) {
          cur = i;
          ts = 0;
          want = -1;
        } else want = i;
      },
      get cur() {
        return cur;
      },
      get want() {
        return want;
      },
      beat() {
        return c && c.state === 'running' ? ((c.currentTime - t0) * bpm) / 60 : null;
      },
      get on() {
        return on;
      },
      toggle() {
        on = !on;
        if (c) out.gain.value = on ? 0.62 : 0;
        return on;
      },
      far(k) {
        if (c)
          lp.frequency.setTargetAtTime(mix(9000, 1300, cl(k, 0, 1) ** 0.6), c.currentTime, 0.25);
      },
      blip(f = [660, 880], a = 0.22) {
        if (!c || !on) return;
        f.forEach((q, i) => {
          const o = c.createOscillator(),
            g = c.createGain(),
            t = c.currentTime + i * 0.075;
          o.type = 'triangle';
          o.frequency.value = q;
          env(g, t, a, 0.16);
          o.connect(g);
          g.connect(out);
          o.start(t);
          o.stop(t + 0.2);
        });
      },
      /* for checking a tune without playing it: the same parts, drawn into a buffer */
      async sample(i, secs = 16, b = 124) {
        const keep = [c, out, lp, duck, dly, on, t0, nt, st, bpm, cur, ts, want],
          O = new OfflineAudioContext(1, 44100 * secs, 44100),
          A = window.AudioContext;
        window.AudioContext = function () {
          return O;
        };
        wire();
        window.AudioContext = A;
        c = O;
        bpm = b;
        dly.delayTime.value = 45 / b;
        out.gain.value = 0.62;
        cur = i;
        want = -1;
        nt = 0.02;
        st = ts = 0;
        while (nt < secs - 0.3) step1();
        const r = await O.startRendering();
        [c, out, lp, duck, dly, on, t0, nt, st, bpm, cur, ts, want] = keep;
        return r.getChannelData(0);
      },
    };
  })();

  /* ---------- words ---------- */
  const TALK = [
      'Is this still the same song?',
      'I’ve been holding this coat for two hours',
      'I love you and I’ve never met you',
      'I came with nine people',
      'I moved to Hackney for this',
      'I’ve got two phones and they’re both dead',
      'Nice totem',
      'It’s not a gilet, it’s a lifestyle',
      'My flatmate’s DJing in a launderette later',
      'We should all move to Clapham. I’m joking',
      'Does anyone have a hair tie?',
      'I told them I’d be left of the stage',
      'It’s my birthday in four hours',
      'This isn’t my drink',
      'I thought this was the queue for the loo',
      'I’ve lost a shoe but I’ve found a hat',
      'I work in insurance',
      'Are the chips still open?',
      'I’m leaving after this one',
      'My ex is the DJ’s cousin',
      'Can you see my phone? It’s in my hand',
      'I only came for one',
      'Whose foot was that?',
      'I’ve got a seminar at nine',
      'Who are we looking for?',
      'I know every word to this and there are no words',
      'Mind my balloon',
      'I’ve been to the bar four times and it was four different bars',
      'I’m going to write a novel about this',
      'No signal here either',
    ],
    PUSH = ['oi', 'sorry', 'mind my drink', 'excuse me', 'ow', 'are you lost?', 'you again'],
    CALL = ['OVER HERE', 'I’M HERE', 'FINALLY', 'IT’S ME', 'LOOK UP'];
  const PLACE = {
    stL: ['left of the stage!', 'left. my left'],
    stR: ['right of the stage!', 'the right side, next to a speaker'],
    front: ['right at the front', 'so close to the front'],
    mid: ['in the middle!!', 'by a tall person'],
    bar: ['by the bar', 'at the bar, the one with the lights'],
    loos: ['queueing for the loo', 'by the toilets'],
    water: ['getting some water', 'at the water place'],
    yard: ['sitting down, too hot', 'on a bench'],
    cloak: ['charging my phone', 'by the pink lockers'],
    medic: ['near a white tent thing', 'by the medics (I’m fine)'],
  };
  /* what to do in real life. Every line here comes from the page it links to */
  const AID = {
    fit: [
      'Someone’s having a seizure',
      'Only move them if they’re in danger. Cushion their head, loosen anything tight round their neck and note the time it started. Don’t put anything in their mouth. When it stops, roll them onto their side and stay with them. Call 999 if it’s their first seizure, if it lasts more than five minutes, if they’re badly hurt or struggling to breathe, or if they don’t come round fully.',
      'NHS',
      'https://www.nhs.uk/symptoms/what-to-do-if-someone-has-a-seizure-fit/',
    ],
    wake: [
      'You can’t wake someone up',
      'Never leave them to sleep it off. If they’re breathing, put them on their side in the recovery position, call 999 and stay with them.',
      'NHS',
      'https://www.nhs.uk/conditions/alcohol-poisoning/',
      'If they’re not breathing normally, call 999, push hard and fast on the middle of their chest, 100 to 120 times a minute, and send someone for a defibrillator.',
      'St John Ambulance',
      'https://sja.org.uk/first-aid-advice/cpr/',
    ],
    drunk: [
      'Someone’s dangerously drunk',
      'Stay with them, because they could choke or stop breathing. Sit them up if they’re awake, or put them on their side if they’ve passed out. Call 999 if you think it’s alcohol poisoning, or if they’ve had a fit, passed out or stopped breathing.',
      'NHS',
      'https://www.nhs.uk/conditions/alcohol-poisoning/',
    ],
    spike: [
      'A drink’s been spiked',
      'Stay with them and tell the staff. They may be seriously unwell, so get medical help by calling 999 or 111. Some drugs leave the body in less than 12 hours, so testing quickly matters if they want to report it to the police.',
      'GOV.UK',
      'https://www.gov.uk/guidance/spiking-advice-and-support',
    ],
    heat: [
      'Someone’s overheating',
      'Move them somewhere cool, take off any extra layers, get them drinking water and cool their skin. Stay with them. Call 999 if they’re still unwell after 30 minutes of that.',
      'NHS',
      'https://www.nhs.uk/conditions/heat-exhaustion-and-heatstroke/',
    ],
    pest: [
      'Someone’s being harassed',
      'There are five ways to step in: distract, delegate, document, delay and direct. Pretending to be their friend is a distraction, and getting the staff is delegating. Being direct with the harasser is the risky one, so only do it if it’s safe.',
      'Right To Be',
      'https://righttobe.org/guides/bystander-intervention-training/',
    ],
  };
  /* people who might need someone. g: where it takes you, p: brownies */
  const HELP = [
    {
      m: 11,
      big: 1,
      tip: 'fit',
      at: ['mid', 'bar', 'loos'],
      who: 'On the floor, shaking, and people are just filming',
      say: 'They can’t answer you.',
      a: [
        [
          'Cushion their head, clear a space and time it',
          {
            p: 5,
            t: 'It stops after two minutes. You roll them onto their side and keep talking to them until the medics arrive.',
          },
        ],
        [
          'Put something between their teeth',
          {
            p: 0,
            t: 'Never do that. Somebody else moves in, cushions their head and checks the time.',
          },
        ],
        [
          'Give them some water',
          {
            p: 0,
            t: 'Nothing to eat or drink until they’ve fully come round. The medics take over.',
          },
        ],
      ],
    },
    {
      m: 11,
      big: 1,
      tip: 'wake',
      at: ['loos', 'yard', 'cloak'],
      who: 'Lying in the corner, and nobody can wake them',
      say: 'They don’t answer, even when you shout.',
      a: [
        [
          'Check they’re breathing, put them on their side and call 999',
          {
            p: 5,
            t: 'They’re breathing. You stay right there and tell the ambulance crew what you know.',
          },
        ],
        [
          'Let them sleep it off',
          {
            p: 0,
            t: 'It’s the most dangerous thing you could do. Luckily a medic comes past and doesn’t agree with you.',
          },
        ],
        [
          'Fetch a coffee',
          {
            p: 0,
            t: 'Coffee doesn’t sober anyone up, and they can’t swallow it safely. The medics take over.',
          },
        ],
      ],
    },
    {
      m: 4,
      big: 1,
      tip: 'spike',
      at: ['bar', 'mid'],
      who: 'Far too drunk for somebody who’s had one drink',
      say: 'I’ve only had one. I feel really strange.',
      a: [
        [
          'Stay with them and tell the staff',
          {
            p: 4,
            t: 'The staff fetch the medics and keep the glass. You don’t leave until their friends are there.',
          },
        ],
        [
          'Put them in a cab on their own',
          {
            p: 0,
            t: 'They shouldn’t be alone. The driver spots it and brings them back to the door.',
          },
        ],
        [
          'Get them another drink to perk them up',
          { p: 0, t: 'No more alcohol. The bar staff see what’s happening and call the medics.' },
        ],
      ],
    },
    {
      m: 3,
      at: ['loos', 'yard', 'cloak'],
      who: 'Sitting on the floor with their head down',
      say: 'I’m fine. I’m just having a little sit.',
      a: [
        [
          'Fetch them some water',
          {
            go: 'water',
            back: 1,
            p: 3,
            t: 'You bring the water back and sit with them until their friends turn up.',
          },
        ],
        [
          'Take them to the medics',
          {
            go: 'medic',
            p: 3,
            t: 'The medics have got them, and somebody’s found their other shoe.',
          },
        ],
        ['Leave them to it', { p: 0, t: 'You walk off. They’re still on the floor.' }],
      ],
    },
    {
      m: 5,
      at: ['mid', 'bar', 'out'],
      who: 'Looking at a phone with nothing on it',
      say: 'My phone’s on 1% and I can’t find anyone I came with.',
      a: [
        [
          'Lend them your phone',
          {
            bat: 14,
            p: 2,
            t: 'They ring their friend, who’s been standing behind them the whole time.',
          },
        ],
        [
          'Walk them to the lockers to charge it',
          {
            go: 'cloak',
            p: 3,
            t: 'It’s charging, and there are 46 messages asking where they are.',
          },
        ],
        ['Suggest shouting', { p: 1, t: 'You both shout. Nobody hears, but it’s quite good fun.' }],
      ],
    },
    {
      m: 7,
      pair: 1,
      big: 1,
      tip: 'pest',
      at: ['bar', 'front', 'stR'],
      who: 'They keep stepping back, and he keeps stepping forward',
      say: 'Um. I’m just waiting for someone.',
      a: [
        [
          '“Oh my god, HI, there you are!”',
          { p: 3, t: 'They work it out straight away. He goes to bother a wall.' },
        ],
        [
          'Tell the bar staff',
          {
            p: 3,
            t: 'The staff step in. In lots of UK bars you can also ask for Angela, and they’ll know you need help.',
          },
        ],
        [
          'Square up to him',
          {
            p: 0,
            t: 'Now you’re both being spoken to by security, and the person who needed help is still standing there.',
          },
        ],
      ],
    },
    {
      m: 4,
      big: 1,
      tip: 'drunk',
      at: ['bar', 'mid', 'loos'],
      who: 'Swaying, and it isn’t to the music',
      say: 'Whass your name? You’ve got such a nice … face.',
      a: [
        [
          'Take them to the medics and stay',
          {
            go: 'medic',
            p: 4,
            t: 'You stay until the medics have them. Never leave someone that drunk on their own.',
          },
        ],
        [
          'Find them somewhere to sit and get water',
          {
            go: 'water',
            back: 1,
            p: 2,
            t: 'Small sips, and somebody sober sitting next to them. Get a medic if they’re hard to wake or can’t stop being sick.',
          },
        ],
        ['Put them in a taxi alone', { p: 0, t: 'The driver says no, and the driver’s right.' }],
      ],
    },
    {
      m: 0,
      at: ['loos', 'yard'],
      who: 'Crying in a really great outfit',
      say: 'My ex is here. In MY jacket.',
      a: [
        [
          'Tell them they look amazing',
          { p: 2, t: 'You mean it, which helps. They ask if you want to be friends.' },
        ],
        [
          'Walk them outside for some air',
          {
            go: 'yard',
            p: 3,
            t: 'Ten minutes on a bench and they’ve decided to write a poem about it.',
          },
        ],
        ['“Is it a nice jacket?”', { p: 1, t: 'It is. They laugh, then cry, then laugh.' }],
      ],
    },
    {
      m: 4,
      hot: 1,
      big: 1,
      tip: 'heat',
      at: ['front', 'stL'],
      who: 'Gone very hot and very quiet, right at the front',
      say: 'I feel a bit … is it warm?',
      a: [
        [
          'Get them out and over to the medics',
          {
            go: 'medic',
            p: 4,
            t: 'Good spot. They’re cooling down, and the medics say it was the right call.',
          },
        ],
        ['Buy them a vodka', { p: 0, t: 'A medic swaps it for water and gives you a look.' }],
        [
          'Fan them with a flyer',
          {
            p: 1,
            t: 'It’s sweet, but they need to get out of the crush. Somebody fetches a medic.',
          },
        ],
      ],
    },
    {
      m: 0,
      at: ['yard', 'cloak'],
      who: 'About to set off on their own',
      say: 'I’ll just walk. It’s only an hour.',
      a: [
        [
          'Wait with them for a cab',
          { p: 3, t: 'You wait, you check the number plate, and they text you when they’re home.' },
        ],
        [
          'Ask them to text you when they’re in',
          { p: 2, t: 'They text at 3.40am. It just says “IN”.' },
        ],
        [
          '“Get some steps in!”',
          { p: 0, t: 'They do get some steps in, on a main road, in the dark.' },
        ],
      ],
    },
    {
      m: 0,
      wh: 1,
      at: ['mid', 'bar'],
      who: 'Trying to get through, and nobody’s moving',
      say: 'I’ve said excuse me about forty times.',
      a: [
        [
          'Clear a path to the water',
          {
            go: 'water',
            p: 3,
            t: 'You go in front saying “coming through” in your best teacher voice.',
          },
        ],
        [
          'Ask what they need',
          { p: 2, t: 'They want the person with the massive rucksack to turn round. You sort it.' },
        ],
        ['Push them without asking', { p: 0, t: 'Don’t. Ask first, always.' }],
      ],
    },
    {
      m: 9,
      fine: 1,
      at: ['mid', 'yard'],
      who: 'Lying on the floor with their arms out',
      say: 'I’m not struggling. I’m an installation.',
      a: [
        [
          'Check they’re really all right',
          { p: 2, t: 'They are. They’d like you to know it’s called Untitled (Floor).' },
        ],
        ['Lie down next to them', { p: 1, t: 'Nice ceiling.' }],
        ['Step over them', { p: 0, t: 'They call after you that you’re part of the work now.' }],
      ],
    },
    {
      m: 5,
      fine: 1,
      at: ['cloak', 'yard', 'mid'],
      who: 'Staring at a phone, not moving',
      say: 'I’m typing “where are you” to someone who’s typing “where are you” to me.',
      a: [
        [
          'Tell them to pick a landmark',
          { p: 2, t: 'They pick the medics’ tent. It’s the only thing here that won’t move.' },
        ],
        [
          'Hold their drink while they type',
          { p: 1, t: 'It’s a small thing, but they remember it.' },
        ],
        [
          '“Have you tried ringing?”',
          { p: 1, t: 'There’s no signal. You both look at the phone.' },
        ],
      ],
    },
  ];
  const bro =
    '<svg class="bro" viewBox="0 0 24 24" aria-hidden="true"><path fill="#3d1f10" d="M2 9.5 12 15v7L2 16.500z"/><path fill="#5a2f1a" d="M22 9.500 12 15v7l10-5.500z"/><path fill="#8a5330" d="M12 4 22 9.500 12 15 2 9.500z"/><path fill="#c98f5e" d="m8 8 2-.9 1.300.7-2 .9zM13 10.400l2.200-1 1.300.7-2.100 1z"/></svg>';
  /* ---------- the renderer ---------- */
  const cv = el('canvas', 'gc');
  cv.setAttribute(
    'aria-label',
    'The night out, seen from above. Use the arrow keys or drag to walk',
  );
  cv.setAttribute('role', 'img');
  cv.tabIndex = 0;
  const ui = el('div', 'gu');
  root.append(cv, ui);
  let R3;
  try {
    R3 = new T.WebGLRenderer({
      canvas: cv,
      antialias: !small,
      powerPreference: 'high-performance',
    });
  } catch (e) {
    ui.append(
      el(
        'div',
        'gp',
        `<h2>Leggo</h2><p>This needs 3D graphics, and this browser has them switched off.</p>`,
      ),
    );
    self.GAMEX = { close() {} };
    return;
  }
  const scene = new T.Scene(),
    cam = new T.PerspectiveCamera(32, 1, 0.4, 400),
    beam = new T.Vector3();
  let dpr = Math.min(devicePixelRatio || 1, small ? 1.6 : 1.75),
    vw = 1,
    vh = 1;
  const size = () => {
    vw = root.clientWidth || innerWidth;
    vh = root.clientHeight || innerHeight;
    R3.setPixelRatio(dpr);
    R3.setSize(vw, vh, false);
    cam.aspect = vw / vh;
    cam.updateProjectionMatrix();
  };
  addEventListener('resize', size);
  const tone = (v, k = 1) => {
    U.uRim.value.set(...v.rim).multiplyScalar(k);
    U.uAmb.value.set(...v.amb).multiplyScalar(k);
    U.uKey.value.set(...v.key).multiplyScalar(k);
    const f = rgb(v.fog);
    U.uFog.value.set(...f);
    R3.setClearColor(new T.Color().setRGB(...f, T.LinearSRGBColorSpace).convertSRGBToLinear());
  };
  const lightsOff = () => {
    U.uS.value.forEach((s) => (s.w = 0));
    U.uP.value.forEach((p) => p.set(999, 999, 0));
  };
  /* a photo of one person, or a few */
  const stu = new T.Scene();
  function shoot(list, w, h, o = {}) {
    const keep = [
      U.uAmb.value.clone(),
      U.uKey.value.clone(),
      U.uFog.value.clone(),
      U.uFR.value.clone(),
      U.uS.value.map((s) => s.w),
      U.uT.value,
      U.uB.value,
    ];
    U.uAmb.value.set(0.5, 0.47, 0.5);
    U.uKey.value.set(0.62, 0.58, 0.54);
    const kr = U.uRim.value.clone();
    U.uRim.value.set(0.3, 0.22, 0.26);
    U.uFR.value.set(900, 999);
    U.uS.value.forEach((s) => (s.w = 0));
    if (o.t != null) {
      U.uT.value = o.t;
      U.uB.value = o.t * 2;
    }
    const P = list.map((q) => {
        const p = new Person(q.s, stu);
        Object.assign(p, q);
        p.sh.visible = !!o.floor;
        p.up();
        return p;
      }),
      c = new T.PerspectiveCamera(o.fov || 20, w / h, 0.1, 60);
    c.position.set(...(o.from || [0.25, 1.62, 3.1]));
    c.lookAt(...(o.at || [0, 1.4, 0]));
    const old = R3.getRenderTarget(),
      pr = R3.getPixelRatio(),
      cc = new T.Color(),
      ca = R3.getClearAlpha();
    R3.getClearColor(cc);
    R3.setPixelRatio(1);
    R3.setSize(w, h, false);
    R3.setClearColor(new T.Color(o.bg || '#ff9fcb'), 1);
    R3.render(stu, c);
    const k = document.createElement('canvas');
    k.width = w;
    k.height = h;
    k.getContext('2d').drawImage(cv, 0, 0, w, h);
    P.forEach((p) => p.out());
    R3.setClearColor(cc, ca);
    R3.setPixelRatio(pr);
    R3.setSize(vw, vh, false);
    U.uRim.value.copy(kr);
    U.uAmb.value.copy(keep[0]);
    U.uKey.value.copy(keep[1]);
    U.uFog.value.copy(keep[2]);
    U.uFR.value.copy(keep[3]);
    U.uS.value.forEach((s, i) => (s.w = keep[4][i]));
    U.uT.value = keep[5];
    U.uB.value = keep[6];
    return k;
  }
  const FB = ['#ffd92e', '#ff9fcb', '#a9c6dc', '#8fc7a4'],
    mug = (s, i = 0, n = 132) =>
      shoot([{ s, mode: 0, ph: 0.5, r: 0.18 }], n, n, {
        bg: FB[i % 4],
        t: 1,
        from: [0.12, 1.62, 2.75],
        at: [0, 1.47, 0],
      });

  /* ---------- state ---------- */
  let S = null,
    world = null,
    crowd = null,
    mode = 'off',
    raf = 0,
    last = 0,
    me = null,
    friends = [],
    helps = [],
    fol = [],
    venue = V[0],
    zoom = 1,
    pin = 0,
    view = { x: 0, z: 0, k: 1, p: 0 };
  let meS = dec('') || store.get('me4'),
    frS = store.get('fr4'),
    guest = null;
  const okS = (s) =>
    s &&
    typeof s === 'object' &&
    F.every((k, i) => Number.isInteger(s[k]) && s[k] >= 0 && s[k] < MX[i]) &&
    typeof s.n === 'string';
  if (!okS(meS)) meS = null;
  if (!Array.isArray(frS) || frS.length !== 3 || !frS.every(okS)) frS = null;
  const FN = [
      'Big Coat',
      'Lost Property',
      'Plus One',
      'Night Bus',
      'Two Phones',
      'Jazz Hands',
      'Sparkle Knees',
      'Glitter Elbow',
      'Captain Faff',
      'Lady Wobbles',
      'Dr Bop',
      'Sir Sequin',
      'Disco Nan',
      'Left Sock',
      'Baroness Bop',
      'Crumpet',
      'Last Orders',
      'Spare Key',
    ],
    best = () => store.get('st3') || [0, 0, 0],
    mates = () => {
      if (!frS) {
        const n = shuf(FN.filter((x) => !meS || x !== meS.n)),
          t = tones();
        const g = shuf(
          [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].filter((k) => !meS || k !== meS.hr),
        );
        frS = [0, 1, 2].map((i) => look(rspec(n[i], { sk: t[i], hr: g[i] })));
      }
      if (guest) frS = [guest, ...frS.filter((f) => f.n !== guest.n)].slice(0, 3);
      return frS;
    },
    keys = {},
    joy = { on: 0, x: 0, y: 0, sx: 0, sy: 0, t: 0 },
    go = { on: 0, x: 0, z: 0 };
  const btn = (t, c, f) => {
      const b = el('button', c, t);
      b.type = 'button';
      b.onclick = f;
      return b;
    },
    show = (...n) => {
      ui.replaceChildren(...n);
    };
  let cast = [];
  const wipe = () => {
    cast.forEach((p) => p.out());
    cast = [];
    if (world) {
      scene.remove(world.g);
      world.g.traverse((o) => {
        if (o.geometry && !Object.values(cache).includes(o.geometry)) o.geometry.dispose();
      });
    }
    if (crowd) scene.remove(crowd.g);
    [me, ...friends, ...helps.flatMap((h) => [h.o, h.o2])].forEach((p) => p && p.out && p.out());
    world = crowd = me = null;
    friends = [];
    helps = [];
    fol = [];
    xwipe();
  };
  const spot = (k, n = 0) => {
    const w = world,
      { W, H, flip } = w,
      j = () => rnd(0.9, -0.9),
      q = w.st[k] && w.st[k][(Math.random() * w.st[k].length) | 0];
    if (q)
      return [
        q.sx + Math.sin(q.ry) * rnd(1.1, 0.1) + Math.cos(q.ry) * rnd(1.9, -1.9),
        q.sz + Math.cos(q.ry) * rnd(1.1, 0.1) - Math.sin(q.ry) * rnd(1.9, -1.9),
      ];
    const m = {
      stL: [-w.sw / 2 - 1.6, -H * 0.5],
      stR: [w.sw / 2 + 1.6, -H * 0.5],
      front: [rnd(w.sw / 2, -w.sw / 2), w.sz + 3.1],
      mid: [rnd(3, -3), -H * 0.1],
    }[k] || [0, 0];
    return [cl(m[0] + j(), -W + 0.9, W - 0.9), cl(m[1] + j(), w.sz + 2.4, H - 1.2)];
  };
  const free = (k, r = 0.5) => {
    let p;
    for (let i = 0; i < 40; i++) {
      p = spot(k);
      if (world.inside(p[0], p[1], 0.7) && !world.near(p[0], p[1], r)) return p;
    }
    return p;
  };

  /* ---------- the start ---------- */
  function backdrop(v, keep = []) {
    wipe();
    venue = v;
    tone(v, 1);
    scene.add((world = World(v)).g);
    scene.add((crowd = Crowd(world, keep, small ? 0.75 : 1)).g);
  }
  function title() {
    mode = 'title';
    S = null;
    const v = V[2],
      zc = v.h * 0.12;
    if (!meS) meS = look(rspec(pick(FN)));
    mates();
    backdrop(v, [
      [0, zc, 2.3],
      [0, zc + 3, 2.6],
      [0, zc + 6, 3],
    ]);
    lightsOff();
    const port = innerWidth < innerHeight,
      xs = port ? [0, -0.72, 0.74, -0.1] : [0, -0.95, 0.95, 1.9];
    cast = [meS, ...frS].map((s, i) => {
      const p = new Person(s, scene);
      p.x = xs[i];
      p.z = zc + [1, 0.35, 0.3, -0.5][i];
      p.r = [0.05, 0.3, -0.3, -0.2][i];
      p.mode = 1;
      p.ph = 0.13 * i;
      p.up();
      return p;
    });
    title.z = zc;
    setTot(meS.to || 0);
    tot.visible = true;
    tot.rotation.z = -0.06;
    tot.scale.setScalar(0.78);
    tot.position.set(cast[0].x + 0.5, -0.12, cast[0].z + 0.12);
    const d = el('div', 'gt');
    d.append(
      el('h2', '', 'Leggo'),
      el(
        'p',
        '',
        'You’ve lost all three of your friends, and somebody’s after your phone. Get everyone into a taxi before the lights come up at 3am.',
      ),
    );
    const a = el('div', 'ga');
    if (guest)
      d.querySelector('p').textContent =
        `${guest.n} is already inside and has lost everyone. Go and find them before the lights come up at 3am.`;
    a.append(
      btn('Play', 'gb y big', () => {
        store.set('me4', meS);
        who();
      }),
      btn('Dress up', 'gb w', () =>
        make(null, (s) => {
          meS = s;
          store.set('me4', meS);
          title();
        }),
      ),
    );
    d.append(a);
    show(el('div', 'gsh'), d, x0());
  }
  const x0 = () => {
    const b = btn('', 'gx', close);
    b.setAttribute('aria-label', 'Close the game');
    b.innerHTML =
      '<svg viewBox="0 0 24 24"><path d="M5 5l14 14M19 5 5 19" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>';
    return b;
  };
  let doll = null,
    ds = null,
    done = null,
    spin = 0.25;
  function make(s, cb) {
    mode = 'make';
    ds = { ...(s || meS || { ...rspec(''), wh: 0 }) };
    done =
      cb ||
      (() => {
        meS = ds;
        store.set('me4', meS);
        who();
      });
    lightsOff();
    cast.forEach((p) => p.out());
    cast = [];
    const p = el('div', 'gm2'),
      nm = el('input', 'gn');
    nm.maxLength = 14;
    nm.placeholder = 'Name';
    nm.value = ds.n || '';
    nm.autocomplete = 'off';
    nm.setAttribute('aria-label', nm.placeholder);
    nm.oninput = () => (ds.n = nm.value.trim());
    const box = el('div', 'gopt'),
      draw = () => {
        if (doll) doll.out();
        doll = new Person(ds, scene);
        doll.r = spin;
        doll.mode = 1;
        doll.up();
      };
    const sw = (t, k, L) => {
        const g = el('div', 'gr', `<b>${t}</b>`),
          r = el('div', 'gs');
        L.forEach((c, i) => {
          const b = btn('', 'gsw', () => {
            ds[k] = i;
            [...r.children].forEach((e, j) => e.setAttribute('aria-pressed', j === i));
            draw();
            Snd.blip([520], 0.08);
          });
          b.style.background = c;
          b.setAttribute('aria-label', `${t} ${i + 1}`);
          b.setAttribute('aria-pressed', ds[k] === i);
          r.append(b);
        });
        g.append(r);
        return g;
      },
      ch = (t, k, L) => {
        const g = el('div', 'gr', `<b>${t}</b>`),
          r = el('div', 'gs');
        L.forEach((c, i) => {
          const b = btn(c, 'gch', () => {
            ds[k] = i;
            [...r.children].forEach((e, j) => e.setAttribute('aria-pressed', j === i));
            draw();
            Snd.blip([520], 0.08);
          });
          b.setAttribute('aria-pressed', ds[k] === i);
          r.append(b);
        });
        g.append(r);
        return g;
      };
    const all = () => {
      const g = el('div', 'gr', '<b>Who</b>'),
        r = el('div', 'gs gfs');
      HR.forEach((n, i) => {
        const b = btn('', 'gfp', () => {
          ds.hr = i;
          [...r.children].forEach((e, j) => e.setAttribute('aria-pressed', j === i));
          draw();
          Snd.blip([520], 0.08);
        });
        const m = new Image();
        m.src = 'assets/d-' + n + '.webp';
        m.alt = '';
        b.append(m);
        b.setAttribute(
          'aria-label',
          'Person ' + (i + 1) + (n === 'ash' ? ', in a wheelchair' : ''),
        );
        b.setAttribute('aria-pressed', ds.hr === i);
        r.append(b);
      });
      g.append(r);
      const pk = (t, k, L) => {
        const g = el('div', 'gr', `<b>${t}</b>`),
          r = el('div', 'gs gfs');
        L.forEach((n, i) => {
          const b = btn(n ? '' : 'None', 'gfp gwp', () => {
            ds[k] = i;
            [...r.children].forEach((e, j) => e.setAttribute('aria-pressed', j === i));
            draw();
            Snd.blip([520], 0.08);
          });
          if (n) {
            const m = new Image();
            m.src = (k === 'hd' ? 'assets/x-' : 'assets/wear-') + n + '.webp';
            m.alt = '';
            b.append(m);
            b.setAttribute(
              'aria-label',
              {
                oxford: 'Oxford graduation hat',
                penn: 'Penn graduation hat',
                cowboy: 'Cowboy hat',
                bucket: 'Bucket hat',
                phones: 'Headphones',
                crown: 'Flower crown',
                shades: 'Heart sunglasses',
                stars: 'Star sunglasses',
                round: 'Round sunglasses',
                balloon: 'Balloon',
                rose: 'Poppy',
                sword: 'Sword',
                book: 'Book',
                plate: 'Plate',
                wings: 'Wings',
              }[n],
            );
          }
          b.setAttribute('aria-pressed', (ds[k] | 0) === i);
          r.append(b);
        });
        g.append(r);
        return g;
      };
      box.replaceChildren(
        g,
        pk('On your head', 'hw', HW),
        pk('Glasses', 'gw', GW),
        pk('In your hand', 'hd', HD),
        pk('On your back', 'bk', BK),
        ch('Dancing', 'dn', DN),
      );
    };
    all();
    const top = el('div', 'gmt');
    top.append(
      nm,
      btn('Surprise me', 'gb p s', () => {
        const n = ds.n;
        ds = look(rspec(n));
        all();
        draw();
        Snd.blip([440, 660, 880], 0.1);
      }),
    );
    const ok = btn(s ? 'That’s them' : 'That’s me', 'gb y ok', () => {
      if (!ds.n) {
        nm.focus();
        nm.classList.remove('no');
        void nm.offsetWidth;
        nm.classList.add('no');
        return;
      }
      if (doll) {
        doll.out();
        doll = null;
      }
      done(ds);
    });
    p.append(top, box, ok);
    show(p, x0());
    draw();
  }
  function who() {
    mode = 'who';
    Snd.tune(nextTune(), 1);
    Snd.start(122);
    Snd.far(0.55);
    mates();
    cast.forEach((p) => p.out());
    cast = [];
    const d = el('div', 'gw');
    d.append(el('h2', '', 'You’ve lost all three'));
    const r = el('div', 'gf');
    frS.forEach((f, i) => {
      const c = el('div', 'gfc'),
        b = btn('', '', () =>
          make(f, (s) => {
            frS[i] = { ...s };
            if (guest && i === 0) guest = null;
            store.set('fr4', frS);
            who();
          }),
        );
      b.append(mug({ ...f, sad: 1 }, i));
      b.setAttribute('aria-label', `Change ${f.n}`);
      const n = el('input', 'gn');
      n.maxLength = 14;
      n.value = f.n;
      n.autocomplete = 'off';
      n.setAttribute('aria-label', `Friend ${i + 1}’s name`);
      n.oninput = () => {
        f.n = n.value.trim() || f.n;
      };
      n.onchange = () => {
        n.value = f.n;
        store.set('fr4', frS);
      };
      c.append(b, n);
      r.append(c);
    });
    const h = el('div', 'ghr');
    h.append(
      el('p', 'gh', 'Type your real friends’ names in, or tap a face to change it.'),
      btn('New friends', 'gb p s', () => {
        frS = null;
        guest = null;
        who();
      }),
    );
    d.append(r, h, totRow());
    const v = el('div', 'gv'),
      bs = best();
    V.forEach((q, i) => {
      const b = btn(
        `<i>${i + 1}</i><b>${q.n}</b><span>${q.d}</span><em aria-label="${bs[i]} of 3 stars">${star(bs[i] & 1) + star(bs[i] & 2) + star(bs[i] & 4)}</em>`,
        'v' + i,
        () => {
          store.set('fr4', frS);
          begin(q);
        },
      );
      v.append(b);
    });
    {
      const s = PB(),
        b = btn(
          `<b>The photograph</b><span>One huge crowd, nobody moving. Spot all three, and yourself.</span><em class=tx2>${s ? `Best ${s}s` : 'Find them'}</em>`,
          'v3',
          () => {
            store.set('fr4', frS);
            pic();
          },
        );
      v.append(b);
    }
    d.append(
      v,
      el(
        'p',
        'gh',
        'Three stars a night: get everyone home, look after two people who need it, and finish three side quests.',
      ),
      el(
        'p',
        'gh',
        'The first aid in here comes from the NHS, GOV.UK and St John Ambulance, and the bystander advice from Right To Be. It isn’t a substitute for a course. In a real emergency in the UK, ring 999.',
      ),
    );
    show(d, x0());
  }
  const star = (on) =>
    `<svg viewBox="-100 -100 200 200" class="${on ? 'on' : ''}"><path d="M0-92 25-34 88-28 40 13 55 75 0 42-55 75-40 13-88-28-25-34Z"/></svg>`;

  /* ---------- a night out ---------- */
  let H = {};
  function begin(v) {
    backdrop(v);
    Snd.start(v.bpm);
    const w = world;
    const hot = shuf([
      'stL',
      'stR',
      'front',
      'mid',
      'bar',
      'loos',
      'yard',
      'cloak',
      'water',
      'medic',
    ]).filter((k) => v.id !== 'club' || k !== 'mid');
    S = {
      v,
      t: 0,
      len: v.mins * 60,
      brown: 0,
      uses: 3,
      msgs: [],
      out: [],
      found: 0,
      task: null,
      dance: 0,
      app: 0,
      up: 0,
      helped: 0,
      asked: 0,
      seenUp: 0,
      next: 3,
      tip: 0,
      bub: [],
      ring: 0,
      over: false,
      last: 0,
      intro: slow ? 1.6 : 3,
      gl: [],
      gn: 0,
      gk: 0,
      gt: -9,
      sk8: [],
      fast: 0,
      hold: 0,
      combo: 0,
      danced: 0,
      goal: -1,
      map: 0,
    };
    const a = w.st.out[0];
    me = new Person(meS, scene);
    me.x = a.sx;
    me.z = a.sz - 1.2;
    me.r = Math.PI;
    me.trail = [];
    view.x = me.x;
    view.z = me.z;
    friends = frS.map((s, i) => {
      const p = new Person(s, scene),
        k = hot[i];
      Object.assign(p, { i, at: k, mode: pick([1, 5]), lost: true, moved: v.mv[i] || 1e9 });
      for (let j = 0; j < 20; j++) {
        [p.x, p.z] = free(k, 0.4);
        if (Math.hypot(p.x - me.x, p.z - me.z) > 7) break;
      }
      p.r = rnd(6.28);
      p.up();
      return p;
    });
    const big = shuf(HELP.filter((h) => h.big)).sort(
        (a, b) => (seen[a.tip] || 0) - (seen[b.tip] || 0),
      ),
      nb = Math.ceil(v.need / 2),
      L = shuf([...big.slice(0, nb), ...shuf(HELP.filter((h) => !h.big)).slice(0, v.need - nb)]),
      used = {},
      tn = tones();
    helps = L.map((h, n) => {
      const at = pick(h.at.filter((k) => !used[k])) || pick(h.at);
      used[at] = 1;
      const s = {
        ...rspec('', { sk: tn[n], hr: other(), ac: 0 }),
        sad: h.fine ? 0 : 1,
        wh: h.wh ? 1 : 0,
      };
      const o = new Person(s, scene);
      let p;
      for (let i = 0; i < 30; i++) {
        p = free(at, 0.7);
        if (
          [...friends, ...helps.map((q) => q.o)].every(
            (q) => q && Math.hypot(q.x - p[0], q.z - p[1]) > 1.9,
          ) &&
          Math.hypot(me.x - p[0], me.z - p[1]) > 7
        )
          break;
      }
      [o.x, o.z] = p;
      o.r = rnd(1.2, -1.2);
      o.mode = h.m;
      const q = { h, o, x: o.x, z: o.z, st: 0, b: rnd(6) };
      /* the one being a pest always looks like the person he's bothering, so it never says anything about anybody */
      if (h.pair) {
        const k = new Person({ ...s, tp: 0, tc: 7, bt: 0, bc: 7, ac: 0, sad: 0, wh: 0 }, scene);
        k.x = o.x + 0.78;
        k.z = o.z + 0.1;
        k.mode = 8;
        k.face(o.x, o.z);
        o.face(k.x, k.z);
        k.up();
        q.o2 = k;
      }
      o.up();
      return q;
    });
    xbegin(v);
    scene.remove(crowd.g);
    crowd = Crowd(
      w,
      [
        [me.x, me.z, 1.6],
        ...xkeep(),
        ...friends.map((f) => [f.x, f.z, 0.7]),
        ...helps.map((h) => [
          h.o.x + (h.o2 ? 0.4 : 0),
          h.o.z,
          h.o2 ? 1.5 : h.h.m === 3 || h.h.m === 9 || h.h.m === 11 ? 1.35 : 1,
        ]),
      ],
      small ? 0.78 : 1,
    );
    scene.add(crowd.g);
    /* glitter: a trail towards each friend's part of the room, and some scattered about */
    const put = (x, z) => {
      if (
        w.inside(x, z, 0.9) &&
        !w.near(x, z, 0.4) &&
        z > w.sz + 2.3 &&
        S.gl.every((g) => Math.hypot(g.x - x, g.z - z) > 0.8)
      )
        S.gl.push({ x, z, on: 1 });
    };
    friends.forEach((f, i) => {
      const L = Math.hypot(f.x - me.x, f.z - me.z),
        n = Math.floor(L / 1.35),
        b = rnd(2.4, -2.4);
      for (let k = 2; k < n - 1; k++) {
        const u = k / n,
          c = Math.sin(u * Math.PI) * b;
        put(
          me.x + (f.x - me.x) * u + ((f.z - me.z) / L) * c,
          me.z + (f.z - me.z) * u - ((f.x - me.x) / L) * c,
        );
      }
    });
    for (let i = 0; i < 14; i++) put(rnd(w.W, -w.W), rnd(w.H, -w.H));
    S.gl = S.gl.slice(0, GN);
    for (let i = 0; i < 2; i++) {
      const p = free(i ? 'mid' : 'bar', 0.6);
      S.sk8.push({ x: p[0] + rnd(2, -2), z: cl(p[1] + rnd(3), w.sz + 3, w.H - 2), on: 1 });
    }
    S.sk8 = S.sk8.filter((k) => w.inside(k.x, k.z, 1) && !w.near(k.x, k.z, 0.5));
    hud();
    xstart();
    const q0 = pick(PLACE[friends[0].at]);
    text(friends[0], q0, 0.2);
    friends.slice(1).forEach((f, i) => text(f, pick(PLACE[f.at]), 9 + i * 9));
    zoom = 1;
    mode = 'play';
    view.k = slow ? 1 : 7;
    view.p = 1;
    cv.focus({ preventScroll: true });
  }
  const text = (f, q, after = 0) => S.out.push({ f, q, at: S.t + after });
  const clock = () => {
    const m = Math.min(60, Math.floor((S.t / S.len) * 60));
    return m > 59 ? '03:00' : `02:${String(m).padStart(2, '0')}`;
  };
  function hud() {
    const top = el('div', 'ht'),
      fr = el('div', 'hf');
    H = {
      clk: el('b', 'hc', '02:00'),
      br: el('b', 'hb', bro + '<i>0</i>'),
      msg: el('div', 'hm'),
      task: el('div', 'hk'),
      act: btn('', 'gb y act', () => act && act()),
      app: btn('<span>Where You At</span><i></i>', 'happ', useApp),
      up: btn('Totem', 'hr2', climb),
      dn: btn('Dance', 'hr2 hdn', tap),
      dlg: el('div', 'hd'),
      arrow: el('div', 'har'),
      bb: el('div', 'hbb'),
      coach: el('div', 'hco'),
      faces: [],
      map: el('canvas', 'hmap'),
      obj: btn('<span></span><b></b><small></small>', 'hob', () => {
        const L = friends.filter((f) => f.lost && f.zone);
        if (L.length > 1) {
          S.goal = L[(L.findIndex((f) => f.i === S.goal) + 1) % L.length].i;
        }
        cv.focus({ preventScroll: true });
      }),
      cmb: el('div', 'hcm'),
      sp: el('div', 'hsp'),
    };
    friends.forEach((f, i) => {
      const b = btn('', 'hff', () => {
        if (f.lost && f.zone) S.goal = i;
        cv.focus({ preventScroll: true });
      });
      b.append(mug(f.s, i, 96), el('span', '', esc(f.s.n)));
      b.setAttribute('aria-label', `Look for ${f.s.n}`);
      fr.append(b);
      H.faces.push(b);
    });
    const ic = (on) =>
        `<svg viewBox="0 0 24 24"><path fill="currentColor" d="M3 9v6h4l5 4V5L7 9z"/><path d="${on ? 'M15.500 8.500a5 5 0 0 1 0 7M18 6a8.500 8.500 0 0 1 0 12' : 'm16 9 5 6m0-6-5 6'}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>`,
      snd = btn(ic(Snd.on), 'hs', () => {
        const o = Snd.toggle();
        snd.innerHTML = ic(o);
        snd.setAttribute('aria-pressed', o);
      });
    snd.setAttribute('aria-label', 'Sound');
    snd.setAttribute('aria-pressed', Snd.on);
    const rt = el('div', 'hrt');
    rt.append(H.br, H.clk);
    top.append(fr, rt);
    const bot = el('div', 'hbt'),
      low = el('div', 'hlow');
    low.append(H.map, H.obj);
    bot.append(H.app, H.up, H.dn);
    H.act.hidden = H.task.hidden = H.dlg.hidden = H.arrow.hidden = H.cmb.hidden = true;
    H.dlg.setAttribute('role', 'dialog');
    H.msg.setAttribute('aria-live', 'polite');
    H.map.setAttribute('role', 'img');
    H.map.setAttribute(
      'aria-label',
      'A map of the place, with your friends’ last known spots on it',
    );
    const n = friends.map((f) => esc(f.s.n)),
      c = el(
        'div',
        'gmi',
        `<i></i><div><small>Night ${V.indexOf(S.v) + 1}</small><b>${S.v.n}</b><p>Find ${n[0]}, ${n[1]} and ${n[2]}. Taxi’s at 3am.</p></div><i></i>`,
      );
    ui.classList.add('cin');
    setTimeout(
      () => {
        c.classList.add('off');
        ui.classList.remove('cin');
      },
      slow ? 1400 : 2700,
    );
    setTimeout(() => c.remove(), 3600);
    show(
      el('div', 'gvg'),
      H.sp,
      H.bb,
      H.arrow,
      top,
      snd,
      H.msg,
      H.task,
      low,
      H.cmb,
      H.coach,
      bot,
      H.act,
      H.dlg,
      x0(),
      c,
    );
    H.coach.classList.add('off');
    setTimeout(
      () =>
        S &&
        !S.t2 &&
        note(
          matchMedia('(hover:hover)').matches
            ? 'Use the arrow keys, or drag. Follow the light to your friend.'
            : 'Drag anywhere to run. Follow the light to your friend.',
        ),
      3300,
    );
    const g = () => {
      const w = world,
        k = 112 / w.W / 2;
      H.map.width = Math.round(112 * 2);
      H.map.height = Math.round(k * w.H * 2 * 2);
      H.map.style.width = '112px';
      H.map.style.height = H.map.height / 2 + 'px';
    };
    g();
  }
  let act = null;
  const setAct = (t, f) => {
    if (!t) {
      if (act) {
        act = null;
        H.act.hidden = true;
      }
      return;
    }
    if (H.act.textContent !== t || H.act.hidden) {
      H.act.textContent = t;
      H.act.hidden = false;
    }
    act = f;
  };
  const pay = (n, x, y) => {
    if (!n) return;
    S.brown += n;
    H.br.querySelector('i').textContent = S.brown;
    Snd.blip([523, 659, 784, 1047].slice(0, n + 1), 0.2);
    const r = H.br.getBoundingClientRect(),
      o = root.getBoundingClientRect();
    if (!slow)
      for (let i = 0; i < n; i++) {
        const b = el('div', 'bfl', bro);
        ui.append(b);
        b.animate(
          [
            { transform: `translate(${x}px,${y}px) scale(.3)`, opacity: 0 },
            {
              transform: `translate(${x + (i - (n - 1) / 2) * 46}px,${y - 60 - (i % 2) * 20}px) scale(1.5) rotate(${i * 9 - 14}deg)`,
              opacity: 1,
              offset: 0.35,
              easing: 'ease-in',
            },
            {
              transform: `translate(${r.left - o.left + 8}px,${r.top - o.top + 4}px) scale(.8)`,
              opacity: 1,
            },
          ],
          { duration: 950 + i * 130, easing: 'cubic-bezier(.2,1.2,.4,1)' },
        ).onfinish = () => b.remove();
      }
    H.br.classList.remove('pop');
    void H.br.offsetWidth;
    H.br.classList.add('pop');
  };
  const scr = (x, y, z) => {
    const v = new T.Vector3(x, y, z).project(cam);
    return [
      ((v.x + 1) / 2) * vw,
      ((1 - v.y) / 2) * vh,
      v.z < 1 && Math.abs(v.x) < 1.05 && Math.abs(v.y) < 1.05,
    ];
  };
  const bub = (q, x, z, y = 1.95, c = '', life = 2.4) => {
      if (S.bub.length > 5) S.bub.shift().e.remove();
      const e = el('span', 'bub ' + c);
      e.textContent = q;
      H.bb.append(e);
      const b = { e, x, z, y, t: life };
      S.bub.push(b);
      place(b);
      return b;
    },
    place = (b) => {
      const p = scr(b.x, b.y, b.z);
      b.e.style.transform = `translate(${cl(p[0], 50, vw - 50).toFixed(1)}px,${p[1].toFixed(1)}px) translate(-50%,-100%)`;
      b.e.style.visibility = p[2] ? '' : 'hidden';
    };
  function push(f, q) {
    const m = el('div', 'tm', `<b></b><span></span><small></small>`);
    m.children[0].textContent = f.s.n;
    m.children[1].textContent = q;
    m.children[2].textContent = pick([
      'sent 9 mins ago',
      'sent 14 mins ago',
      'delivered late',
      'sent 22 mins ago',
      'just now, probably',
    ]);
    H.msg.append(m);
    if (f.lost) {
      const a = rnd(6.28),
        r = rnd(S.v.fz, S.v.fz * 0.35);
      f.zone = [f.x + Math.sin(a) * r, f.z + Math.cos(a) * r];
      f.say = q;
      if (S.goal < 0 || !friends[S.goal].lost) S.goal = f.i;
      const F = H.faces[f.i];
      F.classList.add('on');
    }
    while (H.msg.children.length > (small ? 1 : 3)) H.msg.firstChild.remove();
    Snd.blip([740, 990], 0.13);
    setTimeout(
      () => {
        m.classList.add('old');
        setTimeout(() => m.remove(), 700);
      },
      small ? 5200 : 9000,
    );
  }
  function useApp() {
    if (!S || S.over) return;
    const L = friends.filter((f) => f.lost);
    if (!L.length) return;
    if (!S.uses) {
      note('Your battery’s dead. Charge it at the pink lockers.');
      return;
    }
    S.uses--;
    S.app = 9;
    S.target = L.sort(
      (a, b) => Math.hypot(a.x - me.x, a.z - me.z) - Math.hypot(b.x - me.x, b.z - me.z),
    )[0];
    S.goal = S.target.i;
    S.target.zone = [S.target.x, S.target.z];
    Snd.blip([880, 1175, 1568], 0.16);
    note(`Got ${S.target.s.n}. Follow the dots, no signal needed.`);
  }
  /* dance on the beat and the people round you join in */
  function tap() {
    if (!S || S.over || S.talk || S.intro > 0) return;
    const p = U.uB.value % 1,
      e = Math.min(p, 1 - p);
    S.hold = 0.62;
    go.on = 0;
    H.dn.classList.remove('hit');
    void H.dn.offsetWidth;
    if (slow || e < 0.27 || S.combo === 0) {
      S.combo++;
      S.ct = 1.6;
      H.dn.classList.add('hit');
      Snd.blip([PEN[(S.combo - 1) % PEN.length]], 0.16);
      pop(me.x, me.z, 5 + S.combo, 1.2);
      const r = 1.1 + S.combo * 0.42,
        t = new Set();
      for (let i = -2; i < 3; i++)
        for (let j = -2; j < 3; j++)
          for (const q of crowd.around(me.x + i * 1.2, me.z + j * 1.2))
            if (!t.has(q) && Math.hypot(q.x - me.x, q.z - me.z) < r) {
              t.add(q);
              const A = q.G.attributes.iAnim;
              A.array[q.i * 4 + 1] = 1;
              A.array[q.i * 4] = 0.25;
              A.array[q.i * 4 + 3] = 2 + (q.s.wh ? 0.5 : 0);
              A.needsUpdate = true;
            }
      if (S.combo >= 8 && S.danced < 2) {
        S.danced++;
        S.combo = 0;
        const s = scr(me.x, 1.8, me.z);
        pay(3, s[0], s[1]);
        pop(me.x, me.z, 70, 2, 7);
        note('The whole floor’s doing your move.');
      }
    } else {
      S.combo = 0;
      note('Off the beat. Tap when the button jumps.');
    }
    H.cmb.hidden = S.combo < 2;
    H.cmb.textContent = S.combo + ' in a row';
  }
  const PEN = [523.3, 587.3, 659.3, 784, 880, 1046.5, 1174.7, 1318.5, 1568, 1760];
  const note = (q) => {
    H.coach.textContent = q;
    H.coach.classList.remove('off');
    clearTimeout(note.t);
    note.t = setTimeout(() => H.coach && H.coach.classList.add('off'), 4600);
  };
  function climb() {
    if (!S || S.over || S.th || S.first || S.talk) return;
    if (S.up > 0) {
      S.up = 0.01;
      return;
    }
    S.up = 6;
    if (S.tc > 0) {
      note('Give your arm a rest for a second.');
      S.up = 0;
      return;
    }
    S.tc = 13;
    const L = friends.filter((f) => f.lost && !f.walk && Math.hypot(f.x - me.x, f.z - me.z) < 14),
      t = TO[meS.to || 0].toLowerCase();
    Snd.blip([392, 523, 659, 1047], 0.16);
    L.forEach((f, i) => {
      f.run = 2.7;
      const a = Math.atan2(f.x - me.x, f.z - me.z);
      f.walk = [me.x + Math.sin(a) * 2.3, me.z + Math.cos(a) * 2.3];
      f.zone = [f.x, f.z];
      setTimeout(() => S && bub(`I can see the ${t}!`, f.x, f.z, 2.1, 'y', 2.4), 300 + i * 400);
    });
    note(
      L.length
        ? `${L.map((f) => f.s.n).join(' and ')} can see your ${t}. Stay there!`
        : `Nobody can see your ${t} from here. Try nearer the middle.`,
    );
  }
  /* talk to somebody */
  function chat(h) {
    const { o } = h;
    S.talk = h;
    S.asked++;
    me.face(o.x, o.z);
    const d = H.dlg;
    d.replaceChildren();
    const im = shoot(
        [
          {
            s: o.s,
            mode: h.h.m === 9 || h.h.m === 3 || h.h.m === 11 ? 0 : h.h.m,
            ph: 0.5,
            r: 0.12,
          },
        ],
        220,
        220,
        { bg: '#a9c6dc', t: 2, from: [0.12, 1.55, 3.1], at: [0, 1.36, 0] },
      ),
      t = el('div', 'hdt');
    t.append(el('b', '', esc(h.h.who)), el('p', '', esc(h.h.say)));
    const hh = el('div', 'hdh');
    hh.append(im, t);
    const a = el('div', 'hda');
    h.h.a.forEach(([q, r]) => a.append(btn(esc(q), '', () => choose(h, r))));
    d.append(hh, a);
    d.hidden = false;
    H.act.hidden = true;
    act = null;
    a.firstChild.focus({ preventScroll: true });
  }
  function choose(h, r) {
    if (r.bat) S.uses = Math.max(0, S.uses - 1);
    if (r.go && !S.task) {
      H.dlg.hidden = true;
      S.talk = null;
      S.task = { h, r, k: r.go, back: r.back, ph: 0 };
      h.st = 1;
      if (!r.back) {
        fol.push(h.o);
        h.o.mode = 2;
        h.fol = true;
        if (h.o2) (h.o2.out(), (h.o2 = null));
      }
      task();
      return;
    }
    finish(h, r);
  }
  function finish(h, r) {
    h.st = 2;
    if (r.p > 0) S.helped++;
    const d = H.dlg;
    d.replaceChildren(el('p', 'hdr', esc(r.t)));
    const n = el('div', 'hdp', r.p ? `+${r.p} ${bro}` : 'No brownies');
    if (h.h.tip) {
      seen[h.h.tip] = (seen[h.h.tip] || 0) + 1;
      store.set('aid', seen);
      S.aid = S.aid || [];
      S.aid.includes(h.h.tip) || S.aid.push(h.h.tip);
      d.append(el('div', 'hdl', aid(h.h.tip)));
    }
    d.append(
      n,
      btn('Back to the night', 'gb y', () => {
        d.hidden = true;
        S.talk = null;
        cv.focus({ preventScroll: true });
      }),
    );
    d.hidden = false;
    d.lastChild.focus({ preventScroll: true });
    const p = scr(h.o.x, 1.6, h.o.z);
    pay(r.p, cl(p[0], 60, vw - 60), cl(p[1], 120, vh * 0.6));
    if (r.p) {
      h.o.mode = h.h.m === 9 ? 9 : 6;
      h.o.up();
      if (h.o2) {
        h.o2.r += 2.6;
        h.o2.mode = 2;
        h.o2.go = 1;
      }
      h.gone = 5;
    }
  }
  const near1 = (k) =>
      world.st[k].reduce((a, b) =>
        Math.hypot(a.sx - me.x, a.sz - me.z) < Math.hypot(b.sx - me.x, b.sz - me.z) ? a : b,
      ),
    NAME = {
      water: 'the free water',
      medic: 'the medics',
      cloak: 'the lockers',
      yard: 'the benches outside',
    };
  function task() {
    const t = S.task;
    if (!t) {
      H.task.hidden = true;
      return;
    }
    H.task.hidden = false;
    H.task.textContent = t.back
      ? t.ph
        ? 'Take the water back to them'
        : 'Get some water from the blue sign'
      : `Take them to ${NAME[t.k]}`;
  }
  function leave() {
    const L = friends.filter((f) => f.lost);
    if (!L.length) return end(true);
    const d = H.dlg;
    S.talk = 1;
    d.replaceChildren(
      el('p', 'hdr', `You’d be leaving without ${esc(L.map((f) => f.s.n).join(' and '))}.`),
    );
    const a = el('div', 'hda');
    a.append(
      btn('Stay and look', '', () => {
        d.hidden = true;
        S.talk = null;
        S.no = S.t + 9;
        cv.focus({ preventScroll: true });
      }),
      btn('Get in the taxi anyway', '', () => {
        d.hidden = true;
        S.talk = null;
        end(false);
      }),
    );
    d.append(a);
    d.hidden = false;
  }

  /* ---------- glitter, skates, confetti and the light over a friend ---------- */
  const GN = 64,
    glit = (() => {
      const m = new T.InstancedMesh(
        new T.OctahedronGeometry(0.17, 0),
        new T.MeshBasicMaterial({ color: '#ffe14a' }),
        GN,
      );
      m.frustumCulled = false;
      m.visible = false;
      scene.add(m);
      return m;
    })(),
    CF = 240,
    conf = (() => {
      const m = new T.InstancedMesh(
          new T.PlaneGeometry(0.13, 0.2),
          new T.MeshBasicMaterial({ side: T.DoubleSide }),
          CF,
        ),
        c = new T.Color();
      for (let i = 0; i < CF; i++)
        m.setColorAt(
          i,
          c.set(['#f0231c', '#ffd92e', '#ff9fcb', '#fff', '#2f2bff', '#ff2ad0'][i % 6]),
        );
      m.frustumCulled = false;
      m.count = 0;
      scene.add(m);
      return m;
    })(),
    bits = [];
  function pop(x, z, n, y = 1.5, up = 4.5) {
    if (slow) n = Math.min(n, 8);
    for (let i = 0; i < n; i++) {
      if (bits.length >= CF) bits.shift();
      const a = rnd(6.283),
        r = rnd(up * 0.5, 0.4);
      bits.push({
        x,
        y,
        z,
        vx: Math.cos(a) * r,
        vz: Math.sin(a) * r,
        vy: rnd(up, up * 0.45),
        a: rnd(6),
        s: rnd(9, -9),
        t: rnd(2.2, 1.1),
      });
    }
  }
  const _m = new T.Matrix4(),
    _q = new T.Quaternion(),
    _e = new T.Euler(),
    _p = new T.Vector3(),
    _s = new T.Vector3();
  function bitsUp(dt) {
    for (let i = bits.length; i--;) {
      const b = bits[i];
      b.t -= dt;
      if (b.t <= 0) {
        bits.splice(i, 1);
        continue;
      }
      b.vy -= 9 * dt;
      b.vx *= 1 - 1.5 * dt;
      b.vz *= 1 - 1.5 * dt;
      if (b.vy < -2.2) b.vy = -2.2;
      b.x += b.vx * dt;
      b.y = Math.max(0.04, b.y + b.vy * dt);
      b.z += b.vz * dt;
      b.a += b.s * dt;
    }
    conf.count = bits.length;
    bits.forEach((b, i) => {
      _e.set(b.a, b.a * 0.7, b.a * 1.3);
      const k = Math.min(1, b.t * 3);
      conf.setMatrixAt(i, _m.compose(_p.set(b.x, b.y, b.z), _q.setFromEuler(_e), _s.set(k, k, k)));
    });
    conf.instanceMatrix.needsUpdate = true;
  }
  const beac = (() => {
    const g = new T.CylinderGeometry(0.75, 0.75, 1, 28, 1, true),
      m = new T.Mesh(
        g,
        new T.ShaderMaterial({
          uniforms: { uC: { value: new T.Vector3(1, 1, 0) }, uT: U.uT },
          vertexShader:
            'varying vec2 vU;varying vec3 vN,vW;void main(){vU=uv;vec4 q=modelViewMatrix*vec4(position,1.);vN=normalize(normalMatrix*normal);vW=normalize(-q.xyz);gl_Position=projectionMatrix*q;}',
          fragmentShader:
            'varying vec2 vU;varying vec3 vN,vW;uniform vec3 uC;uniform float uT;void main(){float e=abs(dot(normalize(vN),vW)),a=pow(1.-vU.y,1.6)*(.42+.2*sin(vU.y*26.-uT*7.));gl_FragColor=vec4(uC*a*(.35+.65*e),1.);}',
          transparent: true,
          blending: T.AdditiveBlending,
          depthWrite: false,
          depthTest: false,
          side: T.DoubleSide,
        }),
      );
    m.renderOrder = 6;
    m.visible = false;
    m.frustumCulled = false;
    scene.add(m);
    return m;
  })();
  const skate = () => {
    const g = new T.Group(),
      r = new T.Mesh(
        new T.TorusGeometry(0.52, 0.07, 8, 28),
        new T.MeshBasicMaterial({ color: '#ff2ad0' }),
      ),
      q = sign('Skates', '#ff2ad0', '#ffffff', 1.5);
    r.position.y = 0.7;
    q.position.y = 1.65;
    g.add(r, q);
    g.r = r;
    g.q = q;
    g.visible = false;
    scene.add(g);
    return g;
  };
  let skM = null;
  function goal() {
    const z = xgoal();
    if (z) return z.none ? null : z;
    if (S.task) {
      const t = S.task;
      if (t.ph) return { x: t.h.o.x, z: t.h.o.z, c: '#ffffff', k: 'task' };
      const s = near1(t.k);
      return { x: s.sx, z: s.sz, c: '#ffffff', k: 'task' };
    }
    const f = friends[S.goal];
    if (f && f.lost && f.zone) {
      const d = Math.hypot(f.x - me.x, f.z - me.z);
      return d < (S.v.fz < 2 ? 5.4 : 4) || S.app > 0
        ? { x: f.x, z: f.z, c: FB[f.i % 4], k: 'friend', f }
        : { x: f.zone[0], z: f.zone[1], c: FB[f.i % 4], k: 'friend', f };
    }
    if (!friends.some((f) => f.lost)) {
      const s = world.st.out[0];
      return { x: s.sx, z: s.sz, c: '#ff4a3a', k: 'out' };
    }
    return null;
  }
  const KEYC = {
    bar: '#ffd9a3',
    water: '#4f8bff',
    loos: '#ffffff',
    medic: '#35d08a',
    cloak: '#ff9fcb',
    yard: '#c9b9a4',
    out: '#f0231c',
  };
  function radar() {
    const c = H.map,
      x = c.getContext('2d'),
      w = world,
      W = c.width,
      h = c.height,
      k = W / (w.W * 2),
      X = (a) => (a + w.W) * k,
      Y = (a) => (a + w.H) * k,
      t = S.t;
    x.clearRect(0, 0, W, h);
    x.fillStyle = '#140a1ce6';
    x.beginPath();
    x.roundRect(0, 0, W, h, 26);
    x.fill();
    x.save();
    x.clip();
    x.fillStyle = '#ff2a8a';
    x.fillRect(X(-w.sw / 2), 0, w.sw * k, 10);
    for (const q in KEYC)
      for (const s of w.st[q] || []) {
        x.fillStyle = KEYC[q];
        const a = X(cl(s.x, -w.W + 1, w.W - 1)),
          b = Y(cl(s.z, -w.H + 1, w.H - 1));
        if (q === 'medic') {
          x.fillRect(a - 10, b - 4, 20, 8);
          x.fillRect(a - 4, b - 10, 8, 20);
        } else if (q === 'out') {
          x.beginPath();
          x.roundRect(a - 13, b - 9, 26, 16, 5);
          x.fill();
          x.fillStyle = '#fff';
          x.font = '700 0px x';
        } else {
          x.beginPath();
          x.arc(a, b, 5.5, 0, 7);
          x.fill();
        }
      }
    for (const g of S.gl)
      if (g.on) {
        x.fillStyle = '#ffe14a88';
        x.fillRect(X(g.x) - 1.5, Y(g.z) - 1.5, 3, 3);
      }
    for (const s of S.sk8)
      if (s.on) {
        x.strokeStyle = '#ff2ad0';
        x.lineWidth = 3;
        x.beginPath();
        x.arc(X(s.x), Y(s.z), 6, 0, 7);
        x.stroke();
      }
    for (const q of quests)
      if (q.st === 0) {
        const a = X(q.o.x),
          b = Y(q.o.z);
        x.fillStyle = '#ffe14a';
        x.beginPath();
        x.arc(a, b, 9, 0, 7);
        x.fill();
        x.fillStyle = '#141212';
        x.font = '800 15px "Hanken Grotesk",sans-serif';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.fillText('?', a, b + 1);
      }
    for (const q of helps)
      if (q.st === 0) {
        const a = X(q.o.x),
          b = Y(q.o.z);
        x.fillStyle = '#fff';
        x.beginPath();
        x.arc(a, b, 9, 0, 7);
        x.fill();
        x.fillStyle = '#141212';
        x.font = '800 15px "Hanken Grotesk",sans-serif';
        x.textAlign = 'center';
        x.textBaseline = 'middle';
        x.fillText('!', a, b + 1);
      }
    friends.forEach((f, i) => {
      if (!f.lost || !f.zone) return;
      const on = i === S.goal,
        p = on ? (t * 1.2) % 1 : 0.4,
        a = X(f.zone[0]),
        b = Y(f.zone[1]);
      x.fillStyle = FB[i % 4] + (on ? '66' : '33');
      x.beginPath();
      x.arc(a, b, (2.4 + S.v.fz * 0.7) * k, 0, 7);
      x.fill();
      x.strokeStyle = FB[i % 4];
      x.lineWidth = on ? 5 : 2.5;
      x.beginPath();
      x.arc(a, b, (2.4 + S.v.fz * 0.7) * k * (on ? 0.35 + p * 0.65 : 1), 0, 7);
      x.stroke();
    });
    x.save();
    x.translate(X(me.x), Y(me.z));
    x.rotate(Math.PI - me.r);
    x.fillStyle = '#fff';
    x.strokeStyle = '#f0231c';
    x.lineWidth = 5;
    x.lineJoin = 'round';
    x.beginPath();
    x.moveTo(0, -13);
    x.lineTo(9, 10);
    x.lineTo(0, 5);
    x.lineTo(-9, 10);
    x.closePath();
    x.stroke();
    x.fill();
    x.restore();
    x.restore();
  }

  /* ---------- every frame ---------- */
  const tmp = new T.Vector3(),
    dots = (() => {
      const m = new T.InstancedMesh(
        new T.CircleGeometry(0.13, 12),
        new T.MeshBasicMaterial({ color: '#ffd92e', depthTest: false, transparent: true }),
        60,
      );
      m.renderOrder = 8;
      m.frustumCulled = false;
      m.visible = false;
      scene.add(m);
      return m;
    })(),
    halo = (c, r1, r2) => {
      const m = new T.Mesh(
        new T.RingGeometry(r1, r2, 40),
        new T.MeshBasicMaterial({
          color: c,
          transparent: true,
          depthTest: false,
          depthWrite: false,
        }),
      );
      m.rotation.x = -Math.PI / 2;
      m.renderOrder = 7;
      m.visible = false;
      scene.add(m);
      return m;
    },
    mine = (() => {
      const m = halo('#ffffff', 0.44, 0.52);
      m.material.depthTest = true;
      m.renderOrder = 2;
      return m;
    })(),
    ring = halo('#ffd92e', 0.62, 0.86),
    flag = (() => {
      const g = new T.Shape();
      for (let i = 0; i <= 20; i++) {
        const a = (i / 20) * 6.283,
          r = i % 2 ? 0.2 : 0.27;
        g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r);
      }
      const m = new T.Mesh(
        new T.ShapeGeometry(g),
        new T.MeshBasicMaterial({ color: '#f0231c', depthTest: false, transparent: true }),
      );
      m.renderOrder = 9;
      m.visible = false;
      scene.add(m);
      return m;
    })();
  function lamps(t, k = 1) {
    if (!world) return;
    const tt = slow ? 3 : t;
    world.beams.forEach((b, i) => {
      b.x = Math.sin(tt * 0.31 + b.p * 1.7) * world.W * 0.62;
      b.z = -world.H * 0.12 + Math.cos(tt * 0.23 + b.p * 2.3) * world.H * 0.52;
      const A = tmp.set(b.hx, b.hy, b.hz).clone(),
        B = new T.Vector3(b.x, 0, b.z),
        L = A.distanceTo(B);
      b.b.position.copy(A).add(B).multiplyScalar(0.5);
      b.b.scale.set(1, L, 1);
      b.b.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), A.sub(B).normalize());
      b.b.material.uniforms.uA.value = 0.17 * k;
      const s = U.uS.value[i];
      s.set(b.x, b.z, b.r * 1.5, k * (world.v.id === 'fest' ? 0.42 : 0.9));
      U.uSC.value[i].set(...b.c);
    });
  }
  function camera(x, z, dist, pitch) {
    const a = vw / vh,
      wide = a < 1 ? mix(2.05, 1, cl((a - 0.45) / 0.55, 0, 1)) : 1,
      d = dist * wide,
      shift = a < 1 ? -0.4 : 0;
    cam.position.set(x, Math.sin(pitch) * d + 0.8, z + Math.cos(pitch) * d);
    cam.lookAt(x, 0.8, z + shift);
    U.uFR.value.set(d * 1.12, d * 2.5 + 16);
  }
  function follow(p, i, dt) {
    const tr = me.trail,
      n = Math.round((i + 1) * 5.2);
    let q = tr[tr.length - 1 - n];
    if (!q) q = tr[0] || [me.x, me.z];
    const dx = q[0] - p.x,
      dz = q[1] - p.z,
      l = Math.hypot(dx, dz);
    if (l > 0.12) {
      const s = Math.min(l, dt * (5.6 + Math.max(0, l - 1) * 2.6));
      p.x += (dx / l) * s;
      p.z += (dz / l) * s;
      p.face(q[0], q[1], 1 - Math.exp(-dt * 9));
      p.mode = 2;
      p.en = cl(l, 0.5, 1);
    } else {
      p.mode = S.hold > 0 || p.happy > 0 ? 1 : 0;
      p.face(me.x, me.z, 1 - Math.exp(-dt * 3));
    }
    p.up();
  }
  function step(dt) {
    U.uT.value += dt;
    const bpm = (S ? S.v : venue).bpm;
    U.uB.value += ((dt * bpm) / 60) * (slow ? 0.5 : 1);
    const t = U.uT.value;
    if (world && world.dj) {
    }
    bitsUp(dt);
    if (mode === 'pic') return;
    if (mode === 'title') {
      lamps(t);
      const k = slow ? 0.1 : Math.sin(t * 0.16),
        pt = vw < vh,
        z = title.z;
      cam.position.set(k * (pt ? 0.9 : 2.2), pt ? 1.3 : 1.15, z + (pt ? 10.4 : 7.6));
      cam.lookAt(k * 0.2 + (pt ? 0 : -1.7), pt ? 0.02 : 1.25, z);
      U.uFR.value.set(24, 64);
      return;
    }
    if (mode === 'who') {
      lamps(t);
      const k = slow ? 0 : Math.sin(t * 0.05);
      camera(k * world.W * 0.34, world.H * 0.05, 34, 0.62);
      return;
    }
    if (mode === 'make') {
      lightsOff();
      lamps(t, 0.0);
      if (!doll) return;
      doll.x = 0;
      doll.z = 0;
      if (!make.drag) spin += dt * (slow ? 0 : 0.35);
      doll.r = spin;
      doll.up();
      return;
    }
    if (mode !== 'play' || !S) return;
    const bn = slow ? null : Snd.beat();
    if (bn != null && bn > 0) U.uB.value = bn;
    if (S.intro > 0) S.intro -= dt;
    if (!S.talk && !S.over) {
      if (S.intro <= 0 && !S.first && !(S.th && S.th.first)) S.t += dt;
      if (S.hold > 0) S.hold -= dt;
      if (S.fast > 0) S.fast -= dt;
      if (S.combo && (S.ct -= dt) < 0) {
        S.combo = 0;
        H.cmb.hidden = true;
      }
      // walk
      let ix = (keys.ArrowRight || keys.d ? 1 : 0) - (keys.ArrowLeft || keys.a ? 1 : 0),
        iz = (keys.ArrowDown || keys.s ? 1 : 0) - (keys.ArrowUp || keys.w ? 1 : 0);
      if (joy.on && joy.t) {
        ix = joy.x;
        iz = joy.y;
      }
      if (ix || iz) go.on = 0;
      else if (go.on) {
        const dx = go.x - me.x,
          dz = go.z - me.z,
          l = Math.hypot(dx, dz);
        if (l < 0.2) go.on = 0;
        else {
          ix = dx / l;
          iz = dz / l;
        }
      }
      const l = Math.hypot(ix, iz);
      if (l > 0.08 && S.intro < 1.4) {
        S.t2 = 1;
        if (S.hold > 0) S.hold = 0;
        const m = Math.min(1, l),
          pack = crowd.count(me.x, me.z),
          sp =
            mix(5.7, 4.1, cl(pack / 9, 0, 1)) * m * (S.up > 0 ? 0.55 : 1) * (S.fast > 0 ? 1.7 : 1);
        let nx = me.x + (ix / l) * sp * dt,
          nz = me.z + (iz / l) * sp * dt;
        const w = world;
        if (!w.near(nx, me.z, 0.32)) me.x = cl(nx, -w.W + 0.4, w.W - 0.4);
        if (!w.near(me.x, nz, 0.32)) me.z = cl(nz, w.sz + 1.9, w.H - 0.5);
        me.face(me.x + ix, me.z + iz, 1 - Math.exp(-dt * 12));
        me.mode = 2;
        me.en = m;
        const e = me.trail[me.trail.length - 1];
        if (!e || Math.hypot(e[0] - me.x, e[1] - me.z) > 0.16) {
          me.trail.push([me.x, me.z]);
          if (me.trail.length > 90) me.trail.shift();
        }
        if (S.fast > 0 && !slow && Math.random() < dt * 26) pop(me.x, me.z, 1, 0.2, 2);
        if (pack > 5 && Math.random() < dt * 0.35) {
          const p = pick(crowd.around(me.x, me.z));
          p && bub(pick(PUSH), p.x, p.z, 1.95, 'sm', 1.5);
        }
      } else {
        me.mode = S.hold > 0 ? 1 : 0;
        me.en = 1;
      }
      if (S.hold > 0) S.dance += dt;
      for (const g of S.gl)
        if (g.on && Math.hypot(g.x - me.x, g.z - me.z) < (S.fast > 0 ? 1.3 : 0.95)) {
          g.on = 0;
          S.gn++;
          S.gk = S.t - S.gt < 1.5 ? S.gk + 1 : 0;
          S.gt = S.t;
          Snd.blip([PEN[Math.min(S.gk, PEN.length - 1)] * 2], 0.1);
          pop(g.x, g.z, 4, 0.8, 2.6);
          H.br.style.setProperty('--g', (S.gn % 10) / 10);
          if (S.gn % 10 === 0) {
            const p = scr(me.x, 1.8, me.z);
            pay(1, p[0], p[1]);
          } else if (S.gn === 1) note('Ten bits of glitter make a brownie.');
        }
      for (const s of S.sk8)
        if (s.on && Math.hypot(s.x - me.x, s.z - me.z) < 1.2) {
          s.on = 0;
          S.fast = 8;
          Snd.blip([392, 523, 659, 784], 0.16);
          note('Rollerskates! Mind out!');
          pop(me.x, me.z, 26, 1, 5);
        }
      me.up();
      fol.forEach((p, i) => {
        follow(p, i, dt);
        if (p.happy > 0) p.happy -= dt;
      });
      // texts
      for (let i = S.out.length; i--;)
        if (S.out[i].at <= S.t) {
          const m = S.out.splice(i, 1)[0];
          if (m.f.lost) push(m.f, m.q);
        }
      // friends
      for (const f of friends) {
        if (!f.lost) continue;
        const d = Math.hypot(f.x - me.x, f.z - me.z);
        f.moved -= dt;
        if (
          f.zone &&
          f.i === S.goal &&
          d > 4 &&
          Math.hypot(f.zone[0] - me.x, f.zone[1] - me.z) < 2.6
        ) {
          f.zt = (f.zt || 0) + dt;
          if (f.zt > 3) {
            f.zt = 0;
            const a = f.x - me.x,
              b = f.z - me.z,
              q =
                Math.abs(a) > Math.abs(b)
                  ? a > 0
                    ? 'I can see you! right a bit'
                    : 'I can see you! left a bit'
                  : b < 0
                    ? 'I can see you! nearer the front'
                    : 'I can see you! nearer the back',
              z = [mix(f.zone[0], f.x, 0.75), mix(f.zone[1], f.z, 0.75)];
            push(f, q);
            f.zone = z;
          }
        }
        if (f.walk) {
          const dx = f.walk[0] - f.x,
            dz = f.walk[1] - f.z,
            q = Math.hypot(dx, dz);
          if (q < 0.2) {
            f.walk = null;
            f.run = 0;
            f.mode = pick([1, 5]);
            f.up();
          } else {
            f.x += (dx / q) * dt * (f.run || 1.5);
            f.z += (dz / q) * dt * (f.run || 1.5);
            f.face(f.walk[0], f.walk[1], 0.2);
            f.mode = 2;
            f.en = 1;
            f.up();
          }
        } else if (f.moved < 0 && d > 9) {
          f.at = pick(Object.keys(PLACE).filter((k) => k !== f.at));
          f.walk = free(f.at, 0.4);
          f.moved = 1e9;
          text(f, pick(['moved! ', 'ok now ', 'actually ', '']) + pick(PLACE[f.at]), rnd(5, 3));
        }
        if (d < 5.2 && !f.walk) {
          if (f.mode !== 6) {
            f.mode = 6;
            f.up();
          }
          f.face(me.x, me.z, 0.15);
          f.up();
          if ((f.c = (f.c || 0) - dt) < 0) {
            f.c = 2.1;
            bub(pick(CALL), f.x, f.z, 2.05, 'y', 1.7);
          }
        } else if (f.mode === 6 && d > 6.5) {
          f.mode = 1;
          f.up();
        }
        if (d < 1.6) {
          f.lost = false;
          f.zone = null;
          pop(f.x, f.z, 46, 1.8, 6.5);
          Snd.blip([523, 659, 784, 1047, 1319], 0.2);
          {
            const L = friends.filter((q) => q.lost && q.zone);
            S.goal = L.length ? L[0].i : -1;
            if (!L.length && S.out.length) S.out[0].at = Math.min(S.out[0].at, S.t + 0.5);
          }
          f.happy = 3;
          S.found++;
          S.ring = 1.4;
          S.rx = f.x;
          S.rz = f.z;
          fol.push(f);
          H.faces[f.i].classList.add('got');
          const p = scr(f.x, 1.7, f.z);
          pay(2, p[0], p[1]);
          bub(
            pick([
              'FINALLY',
              'I’ve been RIGHT HERE',
              'where have you BEEN',
              'my hero',
              'I got you a drink. I drank it',
            ]),
            f.x,
            f.z,
            2.1,
            'y',
            2.8,
          );
          if (S.target === f) S.app = 0;
          note(
            S.found < 3
              ? `${f.s.n}! ${3 - S.found} to go.`
              : 'That’s everyone! Get them to the taxi.',
          );
        }
      }
      xstep(dt);
      // anyone struggling
      let tgt = null;
      for (const h of helps) {
        if (h.st === 0) {
          const d = Math.hypot(h.o.x - me.x, h.o.z - me.z);
          if (d < 1.9 && (!tgt || d < tgt.d)) tgt = { h, d };
          h.b -= dt;
          if (h.b < 0 && d < 11) {
            h.b = rnd(9, 5);
            bub(
              h.h.m === 9 ? '~' : h.h.hot ? '…is it hot' : '…',
              h.o.x + (h.o2 ? 0.3 : 0),
              h.o.z,
              h.h.m === 3 || h.h.m === 9 || h.h.m === 11 ? 1.35 : 1.95,
              'sm',
              1.9,
            );
          }
        } else if (h.gone > 0) {
          h.gone -= dt;
          if (h.o2 && h.o2.go) {
            h.o2.x += Math.sin(h.o2.r) * dt * 1.6;
            h.o2.z += Math.cos(h.o2.r) * dt * 1.6;
            h.o2.up();
          }
          if (h.gone <= 0) {
            if (h.o2) {
              h.o2.out();
              h.o2 = null;
            }
            if (h.o.mode !== 9) {
              h.o.mode = 1;
              h.o.up();
            }
          }
        }
      }
      const T0 = S.task;
      let sat = false;
      if (T0) {
        const s = T0.ph ? { sx: T0.h.o.x, sz: T0.h.o.z } : near1(T0.k),
          d = Math.hypot(s.sx - me.x, s.sz - me.z),
          p = scr(s.sx, 1.2, s.sz);
        if (d < (T0.ph ? 1.7 : 2.1)) {
          if (T0.back && !T0.ph) {
            T0.ph = 1;
            task();
            Snd.blip([400, 520], 0.15);
            note('Got it. Now take it back to them.');
          } else {
            const h = T0.h;
            S.task = null;
            task();
            const i = fol.indexOf(h.o);
            if (i >= 0) fol.splice(i, 1);
            h.o.mode = 0;
            finish(h, T0.r);
          }
        }
      }
      const out = world.st.out[0],
        dO = Math.hypot(out.sx - me.x, out.sz - me.z),
        lk = near1('cloak'),
        dL = Math.hypot(lk.sx - me.x, lk.sz - me.z);
      if (dL < 2.2 && S.uses < 3) {
        sat = true;
        S.ch = (S.ch || 0) + dt;
        if (S.ch > 1.6) {
          S.ch = 0;
          S.uses++;
          Snd.blip([660, 880], 0.14);
        }
      } else S.ch = 0;
      if (dO > 5) S.away = 1;
      const xa = xact();
      if (xa) setAct(...xa);
      else if (tgt && !S.task && !(dO < 1.9 && S.away && dO < tgt.d && !(S.no > S.t)))
        setAct(tgt.h.o2 ? 'Go over' : 'Check on them', () => chat(tgt.h));
      else if (dO < 1.9 && S.away && !(S.no > S.t))
        setAct(
          friends.some((f) => f.lost) ? 'Leave without them?' : 'Everyone in the taxi!',
          leave,
        );
      else setAct(null);
      // tidy up
      if (S.app > 0) S.app -= dt;
      if (S.up > 0) S.up -= dt;
      if (S.ring > 0) S.ring -= dt;
      const ck = clock();
      if (ck !== S.last) {
        S.last = ck;
        H.clk.textContent = ck;
      }
      const bt = S.uses + (sat ? 'c' : '');
      if (bt !== S.bt) {
        S.bt = bt;
        H.app.lastChild.innerHTML =
          [1, 2, 3].map((i) => `<u class="${i <= S.uses ? 'on' : ''}"></u>`).join('') +
          (sat ? ' Charging' : '');
        H.app.classList.toggle('low', !S.uses);
      }
      H.app.classList.toggle('dead', !friends.some((f) => f.lost));
      if (!S.late && S.len - S.t < 25) {
        S.late = 1;
        H.clk.classList.add('hur');
        note(S.found < 3 ? '25 seconds till the lights come up!' : '25 seconds! Get to the taxi!');
        Snd.blip([440, 440, 440], 0.2);
      }
      if (S.t >= S.len) end(false, true);
    }
    for (let i = S.bub.length; i--;) {
      const b = S.bub[i];
      b.t -= dt;
      if (b.t <= 0) {
        b.e.remove();
        S.bub.splice(i, 1);
      } else place(b);
    }
    // who the crowd steps aside for
    const P = U.uP.value;
    P[0].set(me.x, me.z, S.fast > 0 ? 2.1 : me.mode === 2 ? 1.55 : 1.15);
    for (let i = 1; i < NP; i++) {
      const p =
        (i === 1 && ((S.th && S.th.p) || S.rob)) ||
        fol[i - 1] ||
        friends.filter((f) => f.lost && f.walk)[i - 1 - fol.length];
      p ? P[i].set(p.x, p.z, 0.72) : P[i].set(999, 999, 0);
    }
    lamps(t);
    const base = vw < vh ? 10.2 : 12.2,
      tk = (S.up > 0 ? 2.55 : 1) * zoom;
    view.k += (tk - view.k) * (1 - Math.exp(-dt * (view.p ? 1.7 : 3.4)));
    if (view.p && Math.abs(view.k - tk) < 0.15) view.p = 0;
    view.x += (me.x - view.x) * (1 - Math.exp(-dt * 6));
    view.z += (me.z - view.z) * (1 - Math.exp(-dt * 6));
    camera(view.x, view.z, base * view.k, mix(0.7, 1.02, cl((view.k - 1) * 0.8, 0, 1)));
    xdraw(t);
    mine.visible = !S.over;
    flag.visible = false;
    mine.position.set(me.x, 0.03, me.z);
    flag.position.set(me.x, 2.35 + 0.09 * Math.sin(t * 3), me.z);
    flag.quaternion.copy(cam.quaternion);
    flag.rotateZ(t * 0.8);
    {
      const G = S.over ? null : goal();
      beac.visible = !!G;
      if (G) {
        beac.position.set(G.x, 4.5, G.z);
        beac.scale.set(1, 9, 1);
        beac.material.uniforms.uC.value.set(...rgb(G.c));
        const d = Math.hypot(G.x - me.x, G.z - me.z),
          p = scr(G.x, 1.2, G.z),
          off = p[0] < 24 || p[0] > vw - 24 || p[1] < 96 || p[1] > vh - 190;
        H.arrow.hidden = !off || S.intro > 0;
        if (off) {
          const a = Math.atan2(G.z - me.z, G.x - me.x),
            r = Math.min(vw, vh) * 0.34;
          H.arrow.style.color = G.c;
          H.arrow.style.transform = `translate(${(vw / 2 + Math.cos(a) * r).toFixed(1)}px,${(vh * 0.47 + Math.sin(a) * r * 0.86).toFixed(1)}px) rotate(${a}rad)`;
        }
        const n = Math.max(1, Math.round(d * 1.6)),
          o =
            G.k === 'quest'
              ? [...G.o, n + ' steps']
              : G.k === 'friend'
                ? [G.f.s.n, G.f.say, n + ' steps']
                : G.k === 'out'
                  ? ['Taxi', 'Get everyone in', n + ' steps']
                  : [
                      S.task.back
                        ? S.task.ph
                          ? 'Back to them'
                          : 'Free water'
                        : `${NAME[S.task.k][0].toUpperCase() + NAME[S.task.k].slice(1)}`,
                      S.task.back && !S.task.ph ? 'It’s the blue sign' : 'Go slowly',
                      n + ' steps',
                    ],
          key = o.join();
        if (key !== S.ok) {
          S.ok = key;
          const [a, b, c] = H.obj.children;
          a.textContent = o[0];
          b.textContent = o[1];
          c.textContent = o[2];
          H.obj.style.setProperty('--c', G.c);
        }
      } else H.arrow.hidden = true;
      H.obj.hidden = !G;
    }
    glit.visible = !S.over;
    for (let i = 0; i < GN; i++) {
      const g = S.gl[i],
        k = g && g.on ? 1 : 0;
      _e.set(0, t * 2.6 + i, 0);
      glit.setMatrixAt(
        i,
        _m.compose(
          _p.set(g ? g.x : 0, 0.75 + 0.12 * Math.sin(t * 3 + i), g ? g.z : 0),
          _q.setFromEuler(_e),
          _s.set(k * 0.8, k * 1.35, k * 0.8),
        ),
      );
    }
    glit.instanceMatrix.needsUpdate = true;
    if (!skM) skM = [skate(), skate()];
    skM.forEach((m, i) => {
      const s = S.sk8[i];
      m.visible = !!(s && s.on) && !S.over;
      if (m.visible) {
        m.position.set(s.x, 0, s.z);
        m.r.rotation.y = t * 3;
        m.q.quaternion.copy(cam.quaternion);
      }
    });
    if ((S.map -= dt) < 0) {
      S.map = 0.09;
      radar();
    }
    if (!slow) {
      const b = U.uB.value % 1;
      H.dn.style.setProperty('--b', (1 - b).toFixed(2));
      H.sp.style.opacity = S.fast > 0 ? 1 : 0;
    }
    const g = S.target;
    if (S.app > 0 && g && g.lost) {
      dots.visible = ring.visible = true;
      const dx = g.x - me.x,
        dz = g.z - me.z,
        L = Math.hypot(dx, dz),
        n = Math.min(58, Math.floor(L / 0.62)),
        m = new T.Matrix4(),
        q = new T.Quaternion().setFromAxisAngle(new T.Vector3(1, 0, 0), -Math.PI / 2);
      for (let i = 0; i < 60; i++) {
        const k = ((i + ((t * 1.7) % 1)) * 0.62) / L,
          s = i < n ? 1 : 0;
        m.compose(new T.Vector3(me.x + dx * k, 0.06, me.z + dz * k), q, new T.Vector3(s, s, s));
        dots.setMatrixAt(i, m);
      }
      dots.instanceMatrix.needsUpdate = true;
      ring.position.set(g.x, 0.08, g.z);
      const s = 1 + 0.18 * Math.sin(t * 6);
      ring.scale.set(s, s, s);
      ring.material.opacity = 1;
    } else if (S.ring > 0) {
      dots.visible = false;
      ring.visible = true;
      ring.position.set(S.rx, 0.08, S.rz);
      const s = 1 + (1.4 - S.ring) * 2;
      ring.scale.set(s, s, s);
      ring.material.opacity = S.ring / 1.4;
    } else dots.visible = ring.visible = false;
  }
  function draw() {
    if (mode === 'pic') return;
    if (mode === 'make') {
      const top = vh * (vw < vh ? 0.4 : 1),
        L = vw < vh ? 0 : vw * 0.45;
      R3.setScissorTest(false);
      R3.setClearColor('#ff9fcb');
      R3.clear();
      const c = draw.c || (draw.c = new T.PerspectiveCamera(24, 1, 0.1, 40)),
        w = vw < vh ? vw : vw * 0.45,
        h = vw < vh ? vh * 0.42 : vh;
      c.aspect = w / h;
      c.updateProjectionMatrix();
      const z = vw < vh ? 5.1 : 6.4;
      c.position.set(0, 1.45, z);
      c.lookAt(0, 1, 0);
      R3.setViewport(0, vh - h, w, h);
      const a = U.uAmb.value.clone(),
        k = U.uKey.value.clone(),
        fr = U.uFR.value.clone(),
        vis = [world && world.g, crowd && crowd.g].filter(Boolean);
      U.uAmb.value.set(0.5, 0.47, 0.5);
      U.uKey.value.set(0.62, 0.58, 0.54);
      U.uFR.value.set(900, 999);
      vis.forEach((o) => (o.visible = false));
      R3.render(scene, c);
      vis.forEach((o) => (o.visible = true));
      U.uAmb.value.copy(a);
      U.uKey.value.copy(k);
      U.uFR.value.copy(fr);
      R3.setViewport(0, 0, vw, vh);
      tone(venue);
      return;
    }
    R3.render(scene, cam);
  }
  let slowN = 0;
  function loop(n) {
    if (mode === 'off') return;
    raf = requestAnimationFrame(loop);
    const dt = Math.min(0.05, (n - last) / 1000 || 0.016);
    if (n - last > 34 && last) slowN++;
    else slowN = Math.max(0, slowN - 0.5);
    last = n;
    if (slowN > 40 && dpr > 1) {
      dpr = Math.max(1, dpr - 0.3);
      size();
      slowN = 0;
    }
    step(dt);
    draw();
  }

  /* ---------- lights up ---------- */
  const seen = store.get('aid') || {},
    aid = (k) => {
      const a = AID[k];
      return `<b>In real life</b><p>${a[1]} <a href="${a[3]}" target="_blank" rel="noopener">${a[2]}</a></p>${a[4] ? `<p>${a[4]} <a href="${a[6]}" target="_blank" rel="noopener">${a[5]}</a></p>` : ''}`;
    };
  const stars = () =>
    (S.found === 3 && S.all ? 1 : 0) | (S.helped >= 2 ? 2 : 0) | (S.qn >= 3 ? 4 : 0);
  function rank() {
    const f = S.found,
      b = S.brown - f * 2;
    if (f === 3 && b >= 9)
      return [
        'The one who gets everyone home',
        'Everybody found, and strangers looked after on the way. You’re who people want to go out with.',
      ];
    if (f === 3 && S.dance > 25)
      return ['Main character', 'You found everyone and still danced. Nobody knows how.'];
    if (f === 3)
      return [
        'The group chat admin',
        'Everyone’s home, because you counted heads every ten minutes.',
      ];
    if (b >= 9)
      return [
        'Everyone’s mum',
        'You looked after half the venue. Your own friends are still in there.',
      ];
    if (S.dance > 25)
      return ['Here for the music', 'You didn’t find everyone, but you did have a lovely time.'];
    if (f)
      return [
        'Last seen near the bar',
        `${f === 1 ? 'One friend' : 'Two friends'} found. The rest got a cab together an hour ago.`,
      ];
    return ['Also lost', 'It turns out your friends were looking for you the whole time.'];
  }
  function end(all, late) {
    if (!S || S.over) return;
    S.over = true;
    S.all = all;
    S.late2 = late;
    if (all) S.brown += 3;
    {
      const i = V.indexOf(venue),
        b = best();
      b[i] |= stars();
      store.set('st3', b);
    }
    for (let i = 0; all && i < 4; i++)
      setTimeout(() => {
        pop(me.x + rnd(4, -4), me.z + rnd(3, -3), 50, 3, 7);
        Snd.blip(
          [523, 659, 784, 1047].map((f) => f * (1 + i * 0.122)),
          0.16,
        );
      }, i * 260);
    const T1 = el('div', 'gdn', all ? 'Everyone’s home' : 'Lights up');
    ui.append(T1);
    Snd.far(0.9);
    tone(venue, 1.75);
    H.dlg.hidden = true;
    setAct(null);
    me.mode = 6;
    me.up();
    fol.forEach((p) => {
      p.mode = 6;
      p.up();
    });
    store.set('n', (store.get('n') || 0) + 1);
    setTimeout(() => S && card(), slow ? 600 : 2100);
  }
  function photo() {
    const f = friends.filter((p) => !p.lost).map((p) => p.s),
      L = [meS, ...f],
      n = L.length,
      W = 1080,
      H1 = 880,
      xs = { 1: [0], 2: [-0.42, 0.42], 3: [0, -0.82, 0.82], 4: [-0.36, 0.42, -1.12, 1.18] }[n],
      P = L.map((s, i) => ({
        s,
        mode: 10,
        ph: [0.1, 0.55, 0.8, 0.4][i],
        x: xs[i],
        z: i > 1 ? -0.3 : 0,
        r: -xs[i] * 0.22,
        k: 1,
      }));
    const c = document.createElement('canvas');
    c.width = W;
    c.height = 1350;
    const x = c.getContext('2d');
    const b = ['#f0231c', '#2f2bff', '#ff9fcb'][V.indexOf(venue)];
    x.fillStyle = '#fffdfa';
    x.fillRect(0, 0, W, 1350);
    x.drawImage(
      shoot(P, W - 80, H1 - 40, {
        bg: b,
        t: 1.3,
        floor: true,
        fov: 26,
        from: [0, 1.75, n > 2 ? 6.6 : 5.2],
        at: [0, n > 2 ? 1.12 : 1.16, 0],
      }),
      40,
      40,
    );
    const g = x.createRadialGradient(W / 2, 380, 120, W / 2, 460, 720);
    g.addColorStop(0, '#fff3');
    g.addColorStop(1, '#1a001455');
    x.fillStyle = g;
    x.fillRect(40, 40, W - 80, H1 - 40);
    const [t] = rank();
    x.fillStyle = '#141212';
    x.textBaseline = 'alphabetic';
    let fs = 104;
    const sf = 'Newsreader,Georgia,serif';
    do x.font = `500 ${(fs -= 4)}px ${sf}`;
    while (x.measureText(t).width > W - 100);
    x.fillText(t, 46, H1 + 36 + fs * 0.86);
    x.font = '600 34px "Hanken Grotesk",sans-serif';
    const names = [...f.map((s) => s.n)],
      lost = friends.filter((p) => p.lost).map((p) => p.s.n);
    const line = names.length
      ? `${meS.n} with ${names.length > 1 ? names.slice(0, -1).join(', ') + ' and ' + names[names.length - 1] : names[0]}`
      : `${meS.n}, on their own`;
    {
      let z = 34;
      while (x.measureText(line).width > W - 100 && z > 20)
        x.font = `600 ${--z}px "Hanken Grotesk",sans-serif`;
    }
    x.fillText(line, 50, H1 + 190);
    x.fillStyle = '#6b6462';
    x.font = '500 30px "Hanken Grotesk",sans-serif';
    x.fillText(
      `${venue.n}, ${clock()}${lost.length ? `. Still missing: ${lost.join(', ')}` : ''}`,
      50,
      H1 + 238,
    );
    const n2 = Math.min(S.brown, 24),
      k = n2 > 12 ? 54 : 70;
    for (let i = 0; i < n2; i++) {
      const px = 50 + (i % Math.floor((W - 110) / (k + 8))) * (k + 8),
        py = H1 + 278 + Math.floor(i / Math.floor((W - 110) / (k + 8))) * (k + 6),
        r = (((i * 37) % 9) - 4) / 60;
      x.save();
      x.translate(px + k / 2, py + k / 2);
      x.rotate(r);
      x.fillStyle = '#4a2414';
      x.beginPath();
      x.roundRect(-k / 2, -k / 2 + 5, k, k - 6, 11);
      x.fill();
      x.fillStyle = '#8a5330';
      x.beginPath();
      x.roundRect(-k / 2, -k / 2, k, k - 9, 11);
      x.fill();
      x.strokeStyle = '#c98f5e';
      x.lineWidth = 3;
      x.lineCap = 'round';
      x.beginPath();
      x.moveTo(-k * 0.28, -k * 0.1);
      x.lineTo(-k * 0.05, -k * 0.22);
      x.lineTo(k * 0.1, -k * 0.08);
      x.moveTo(k * 0.06, k * 0.12);
      x.lineTo(k * 0.28, k * 0.02);
      x.stroke();
      x.restore();
    }
    x.fillStyle = '#f0231c';
    x.font = '700 32px "Hanken Grotesk",sans-serif';
    x.textAlign = 'right';
    x.fillText('bytamzin.com', W - 46, 1318);
    x.textAlign = 'left';
    return c;
  }
  function card() {
    mode = 'end';
    const [t, q] = rank(),
      c = photo(),
      d = el('div', 'gz'),
      im = el('img');
    im.alt = `A photo from the night. ${t}`;
    im.src = c.toDataURL('image/jpeg', 0.9);
    const r = el('div', 'gzr');
    const st = stars(),
      sr = el('div', 'gst', star(st & 1) + star(st & 2) + star(st & 4));
    sr.setAttribute('role', 'img');
    sr.setAttribute('aria-label', `${[1, 2, 4].filter((k) => st & k).length} of 3 stars`);
    const ix = V.indexOf(venue);
    r.append(
      sr,
      el('h2', '', esc(t)),
      el(
        'p',
        '',
        `${esc(q)} ${S.brown} brownie point${S.brown === 1 ? '' : 's'}, ${S.found} of 3 friends found, ${S.helped} ${S.helped === 1 ? 'person' : 'people'} looked after, ${S.qn} side quest${S.qn === 1 ? '' : 's'} done and ${S.tn} song${S.tn === 1 ? '' : 's'} named.`,
      ),
    );
    const a = el('div', 'ga');
    const save = btn('Share the photo', 'gb w', async () => {
      const bl = await new Promise((r) => c.toBlob(r, 'image/jpeg', 0.92)),
        f = new File([bl], 'get-everyone-home.jpg', { type: 'image/jpeg' });
      try {
        if (navigator.canShare && navigator.canShare({ files: [f] })) {
          await navigator.share({ files: [f], text: t });
          return;
        }
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
      const u = URL.createObjectURL(bl),
        k = el('a');
      k.href = u;
      k.download = 'get-everyone-home.jpg';
      k.click();
      setTimeout(() => URL.revokeObjectURL(u), 4000);
      save.textContent = 'Or press and hold the photo';
    });
    const inv = btn('Get lost in a friend’s game', 'gb p', async () => {
      const u = 'https://bytamzin.com/#game=' + enc(meS),
        m = `I’m lost on a night out. Come and find me: ${u}`;
      try {
        if (navigator.share) {
          await navigator.share({ text: m });
          return;
        }
      } catch (e) {
        if (e && e.name === 'AbortError') return;
      }
      try {
        await navigator.clipboard.writeText(m);
        inv.textContent = 'Link copied';
      } catch (e) {
        inv.replaceWith(Object.assign(el('input', 'gn'), { value: u, readOnly: true }));
      }
    });
    const nx = S.found === 3 && S.all && ix < 2;
    a.append(
      btn(nx ? `Next: ${V[ix + 1].n.toLowerCase()}` : 'Go again', 'gb y', () => {
        Snd.blip();
        begin(V[nx ? ix + 1 : ix]);
      }),
      save,
      inv,
      btn('All three nights', 'gb w', () => {
        Snd.blip();
        backdropLater();
      }),
    );
    if (S.aid && S.aid.length)
      r.append(
        el(
          'div',
          'gai',
          `<b>What you know now</b>${S.aid.map((k) => `<a href="${AID[k][3]}" target="_blank" rel="noopener">${AID[k][0]}<small>${AID[k][2]}</small></a>`).join('')}`,
        ),
      );
    r.append(
      a,
      el(
        'p',
        'gh',
        'The link carries your avatar and first name, so whoever opens it has to find you.',
      ),
    );
    d.append(im, r);
    show(d, x0());
    Snd.far(1);
  }
  const hide = () => {
    mine.visible = flag.visible = dots.visible = ring.visible = beac.visible = glit.visible = false;
    if (tot) tot.visible = false;
    xm.forEach((m) => m && (m.visible = false));
    skM && skM.forEach((m) => (m.visible = false));
    bits.length = 0;
  };
  const backdropLater = () => {
    hide();
    backdrop(V[2]);
    lightsOff();
    who();
  };

  /* ---------- hands and keys ---------- */
  const pt = new Map();
  cv.addEventListener('pointerdown', (e) => {
    pt.set(e.pointerId, [e.clientX, e.clientY]);
    cv.setPointerCapture(e.pointerId);
    if (mode === 'make') {
      make.drag = 1;
      make.x = e.clientX;
      return;
    }
    if (mode !== 'play' || !S) return;
    if (pt.size === 2) {
      const [a, b] = [...pt.values()];
      pin = Math.hypot(a[0] - b[0], a[1] - b[1]) / 1;
      joy.on = 0;
      pt.z = zoom;
      return;
    }
    joy.on = 1;
    joy.t = 0;
    joy.x = joy.y = 0;
    joy.sx = e.clientX;
    joy.sy = e.clientY;
    joy.at = performance.now();
  });
  cv.addEventListener('pointermove', (e) => {
    if (!pt.has(e.pointerId)) return;
    pt.set(e.pointerId, [e.clientX, e.clientY]);
    if (mode === 'make') {
      spin += (e.clientX - make.x) * 0.012;
      make.x = e.clientX;
      return;
    }
    if (pt.size === 2) {
      const [a, b] = [...pt.values()];
      zoom = cl((pt.z * pin) / Math.max(40, Math.hypot(a[0] - b[0], a[1] - b[1])), 0.7, 2.2);
      return;
    }
    if (!joy.on) return;
    const dx = e.clientX - joy.sx,
      dy = e.clientY - joy.sy,
      l = Math.hypot(dx, dy);
    if (l > 9) joy.t = 1;
    const m = 58;
    if (l > m) {
      joy.sx += (dx / l) * (l - m);
      joy.sy += (dy / l) * (l - m);
    }
    joy.x = cl(dx / m, -1, 1);
    joy.y = cl(dy / m, -1, 1);
  });
  const lift = (e) => {
    const was = pt.delete(e.pointerId);
    make.drag = 0;
    if (mode === 'play' && S && joy.on && !joy.t && was && !S.talk) {
      const r = cv.getBoundingClientRect(),
        v = new T.Vector3(
          ((e.clientX - r.left) / vw) * 2 - 1,
          1 - ((e.clientY - r.top) / vh) * 2,
          0.5,
        )
          .unproject(cam)
          .sub(cam.position)
          .normalize(),
        hit = (y) => {
          const k = (y - cam.position.y) / v.y;
          return [cam.position.x + v.x * k, cam.position.z + v.z * k];
        },
        a = hit(1),
        g = hit(0);
      let b = null,
        bd = 0.36;
      for (const p of crowd.around(a[0], a[1])) {
        const d = (p.x - a[0]) ** 2 + (p.z - a[1]) ** 2;
        if (d < bd) {
          bd = d;
          b = p;
        }
      }
      const h = helps.find((h) => h.st === 0 && Math.hypot(h.o.x - a[0], h.o.z - a[1]) < 0.9);
      if (h && Math.hypot(h.o.x - me.x, h.o.z - me.z) < 2.4 && !S.task) chat(h);
      else if (b && !h && Math.hypot(b.x - me.x, b.z - me.z) < 9)
        bub(pick(TALK), b.x, b.z, 2, '', 3.2);
      go.on = 1;
      go.x = g[0];
      go.z = g[1];
    }
    joy.on = joy.t = 0;
    joy.x = joy.y = 0;
  };
  cv.addEventListener('pointerup', lift);
  cv.addEventListener('pointercancel', lift);
  cv.addEventListener(
    'wheel',
    (e) => {
      if (mode !== 'play') return;
      e.preventDefault();
      zoom = cl(zoom * Math.exp(e.deltaY * 0.0012), 0.7, 2.2);
    },
    { passive: false },
  );
  const kd = (e) => {
      if (mode === 'off' || /^(INPUT|TEXTAREA)$/.test(e.target.tagName)) return;
      const k = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (k === 'Escape') {
        close();
        return;
      }
      if (mode !== 'play') return;
      if (/^Arrow|^[wasd]$/.test(k)) {
        keys[k] = 1;
        e.preventDefault();
      }
      if ((k === 'Enter' || k === ' ') && e.target === cv) {
        e.preventDefault();
        act ? act() : tap();
      }
      if (k === 't' && S) climb();
      if (k === 'q' && S && S.qz && !S.talk) quiz();
    },
    ku = (e) => {
      delete keys[e.key.length === 1 ? e.key.toLowerCase() : e.key];
    };
  addEventListener('keydown', kd);
  addEventListener('keyup', ku);
  addEventListener('blur', () => {
    for (const k in keys) delete keys[k];
  });
  document.addEventListener('visibilitychange', () => {
    last = performance.now();
  });
  function close() {
    ui.classList.remove('cin');
    Snd.stop();
    cast.forEach((p) => p.out());
    cast = [];
    mode = 'off';
    cancelAnimationFrame(raf);
    if (doll) {
      doll.out();
      doll = null;
    }
    hide();
    S = null;
    ui.replaceChildren();
    self.GAMEX.onclose && self.GAMEX.onclose();
  }

  /* ---------- the photograph: one still crowd, seen from high up, to search with your fingers ---------- */
  const PB = () => store.get('pic') || 0;
  function pic() {
    mode = 'pic';
    Snd.stop();
    hide();
    wipe();
    mates();
    S = null;
    lightsOff();
    const d = el('div', 'gpl', `<b>Getting everyone to stand still…</b>`);
    show(d, x0());
    requestAnimationFrame(() => setTimeout(shootPic, 60));
  }
  function shootPic() {
    if (mode !== 'pic') return;
    const PW = small ? 3072 : 4096,
      PH = small ? 2304 : 3072,
      TL = 1024,
      sc = new T.Scene(),
      fov = 11,
      dist = 150,
      pit = 0.66,
      c = new T.PerspectiveCamera(fov, PW / PH, 20, 400);
    c.position.set(0, Math.sin(pit) * dist, Math.cos(pit) * dist);
    c.lookAt(0, 0.6, 0);
    c.updateMatrixWorld();
    c.updateProjectionMatrix();
    /* what the camera can see of the floor */
    const ray = (x, y) => {
        const v = new T.Vector3(x, y, 0.5).unproject(c).sub(c.position).normalize(),
          k = (0.9 - c.position.y) / v.y;
        return [c.position.x + v.x * k, c.position.z + v.z * k];
      },
      far = ray(1, 1),
      nea = ray(1, -1),
      X = Math.max(far[0], nea[0]) + 1,
      Z0 = ray(0, 1)[1] - 1.4,
      Z1 = ray(0, -1)[1] + 2.6;
    const P = [],
      cell = new Map(),
      key = (a, b) => a * 999 + b,
      st = 0.86,
      put = (x, z, r = 0.5) => {
        const a = Math.floor(x / st),
          b = Math.floor(z / st);
        for (let i = -1; i < 2; i++)
          for (let j = -1; j < 2; j++)
            for (const q of cell.get(key(a + i, b + j)) || [])
              if ((q.x - x) ** 2 + (q.z - z) ** 2 < r * r) return null;
        const p = { x, z },
          k = key(a, b);
        (cell.get(k) || cell.set(k, []).get(k)).push(p);
        P.push(p);
        return p;
      };
    /* the people to find go in first, spread over the picture and never at the very edge */
    const cells = shuf([0, 1, 2, 3, 4, 5, 6, 7, 8]).slice(0, 4),
      who4 = [...frS, meS].map((s, i) => {
        const q = cells[i],
          u = ((q % 3) - 1) * 0.62 + rnd(0.16, -0.16),
          v = (((q / 3) | 0) - 1) * 0.6 + rnd(0.16, -0.16),
          g = ray(u, v),
          p = put(g[0], g[1], 0.1);
        p.who = i;
        return p;
      });
    const n = small ? 3000 : 4200;
    let guard = 0;
    const wave = (x, z) =>
      0.5 + 0.5 * Math.sin(x * 0.42 + Math.sin(z * 0.3) * 1.7) * Math.cos(z * 0.36 - x * 0.12);
    while (P.length < n && guard++ < n * 50) {
      const x = rnd(X, -X),
        z = rnd(Z1, Z0),
        w = wave(x, z);
      if (Math.random() < 0.3 + 0.7 * w) put(x, z, mix(0.52, 0.4, w));
    }
    const DK = [
        '#0f0e13',
        '#15131a',
        '#1d1b24',
        '#24222c',
        '#0f0e13',
        '#ece6dc',
        '#d9d2c8',
        '#f6f2ea',
        '#4d5562',
        '#38404c',
        '#6e2a26',
        '#77694f',
        '#23364a',
      ],
      PO = ['#f0231c', '#ffd92e', '#2f2bff', '#ff9fcb', '#1f8a5b'];
    const VN = 14,
      RS = REST(),
      V0 = Array.from({ length: VN }, (_, i) => ({
        ...rspec('', { hr: RS[i % RS.length] }),
        tp: [4, 1, 0, 1, 5, 0, 1, 1, 0, 0, 1, 4, 1, 0][i],
        ac: i < 5 ? 0 : [1, 0, 3, 0, 0, 7, 0, 0, 1][i - 5],
        wh: 0,
      })),
      B = V0.map(() => []);
    for (const p of P)
      if (p.who == null) B[Math.random() < 0.018 ? 13 : (Math.random() * 13) | 0].push(p);
    const up = U.uP.value.map((v) => v.clone());
    U.uP.value.forEach((v) => v.set(999, 999, 0));
    B.forEach((b, i) => {
      if (!b.length) return;
      const G = inst(body(V0[i], false), b.length),
        s = V0[i];
      b.forEach((p, j) => {
        G.attributes.iPos.array.set(
          [p.x, p.z, Math.PI + rnd(0.9, -0.9) * (Math.random() < 0.2 ? 3 : 1), rnd(1.1, 0.9)],
          j * 4,
        );
        G.attributes.iAnim.array.set(
          [Math.random(), 1, 1.25, pick([1, 2, 2, 2, 0, 3]) + (s.wh ? 0.5 : 0)],
          j * 4,
        );
        {
          const q = rspec('', { hr: s.hr, tp: s.tp, bt: s.bt, ac: s.ac, wh: s.wh }),
            A = G.attributes;
          paint(G, j, q);
          A.cTop.array.set(rgb(Math.random() < 0.13 ? pick(PO) : pick(DK)), j * 3);
          A.cBot.array.set(
            rgb(pick(['#0f0e13', '#17151c', '#2a3446', '#39455c', '#1d1b24', '#cfc8bd'])),
            j * 3,
          );
          A.cAcc.array.set(rgb(Math.random() < 0.25 ? pick(PO) : pick(DK)), j * 3);
        }
      });
      const m = new T.Mesh(G, MC),
        h = new T.Mesh(quad(G), SC);
      m.frustumCulled = h.frustumCulled = false;
      h.renderOrder = 1;
      sc.add(h, m);
    });
    const W4 = who4.map((p, i) => {
      const s = [...frS, meS][i],
        q = new Person(s, sc);
      q.x = p.x;
      q.z = p.z;
      q.r = rnd(0.5, -0.5);
      q.mode = 6;
      q.ph = 0.2;
      q.up();
      const h = new T.Vector3(p.x, 1.35 * q.k, p.z).project(c);
      return { s, x: (h.x + 1) / 2, y: (1 - h.y) / 2 };
    });
    const fc = FMAT.uniforms.uC.value.clone();
    FMAT.uniforms.uC.value.set(0.16, 0.1, 0.14);
    FMAT.uniforms.uG.value = 0;
    FMAT.uniforms.uH.value.set(200, 200);
    const fl = new T.Mesh(new T.PlaneGeometry(200, 200), FMAT);
    fl.rotation.x = -Math.PI / 2;
    sc.add(fl);
    const keep = [
      U.uAmb.value.clone(),
      U.uKey.value.clone(),
      U.uRim.value.clone(),
      U.uFog.value.clone(),
      U.uFR.value.clone(),
      U.uT.value,
      U.uB.value,
    ];
    U.uAmb.value.set(0.34, 0.31, 0.36);
    U.uKey.value.set(0.4, 0.36, 0.33);
    U.uRim.value.set(0.75, 0.5, 0.3);
    U.uFog.value.set(0.1, 0.05, 0.1);
    U.uFR.value.set(400, 500);
    U.uT.value = 3.2;
    U.uB.value = 0.42;
    [
      ['#ffc46b', -0.6, 0.45, 15],
      ['#4fd6c8', 0.5, 0.55, 14],
      ['#ffb04a', 0.12, -0.12, 15],
      ['#bfe9dc', 0.72, -0.5, 13],
      ['#ff9a4a', -0.55, -0.55, 14],
      ['#ffe0a3', -0.05, 0.85, 12],
    ].forEach(([h, u, v, r], i) => {
      const g = ray(u, v);
      U.uS.value[i].set(g[0], g[1], r, 0.92);
      U.uSC.value[i].set(...rgb(h));
    });
    const out = document.createElement('canvas');
    out.width = PW;
    out.height = PH;
    const x = out.getContext('2d'),
      pr = R3.getPixelRatio(),
      fr = c.clone();
    R3.setPixelRatio(1);
    R3.setSize(TL, TL, false);
    R3.setClearColor('#120810', 1);
    const old = cv.style.visibility;
    for (let a = 0; a < PW; a += TL)
      for (let b = 0; b < PH; b += TL) {
        fr.setViewOffset(PW, PH, a, b, TL, TL);
        fr.updateProjectionMatrix();
        R3.render(sc, fr);
        x.drawImage(cv, 0, 0, TL, TL, a, b, TL, TL);
      }
    const g = x.createRadialGradient(PW / 2, PH * 0.48, PH * 0.3, PW / 2, PH / 2, PW * 0.66);
    g.addColorStop(0, '#0000');
    g.addColorStop(1, '#0c0310b0');
    x.fillStyle = g;
    x.fillRect(0, 0, PW, PH);
    R3.setPixelRatio(pr);
    R3.setSize(vw, vh, false);
    U.uAmb.value.copy(keep[0]);
    U.uKey.value.copy(keep[1]);
    U.uRim.value.copy(keep[2]);
    U.uFog.value.copy(keep[3]);
    U.uFR.value.copy(keep[4]);
    U.uT.value = keep[5];
    U.uB.value = keep[6];
    FMAT.uniforms.uC.value.copy(fc);
    U.uP.value.forEach((v, i) => v.copy(up[i]));
    sc.traverse(
      (o) =>
        o.geometry &&
        o.geometry !== undefined &&
        !Object.values(cache).includes(o.geometry) &&
        o.geometry.dispose(),
    );
    viewPic(out, W4);
  }
  function viewPic(img, W4) {
    if (mode !== 'pic') return;
    const box = el('div', 'gpv'),
      lay = el('div', 'gpi');
    lay.append(img);
    box.append(lay);
    const top = el('div', 'ht'),
      fr = el('div', 'hf'),
      clk = el('b', 'hc', '0:00'),
      rt = el('div', 'hrt');
    W4.forEach((w, i) => {
      const b = el('div', 'hff on');
      b.append(mug(w.s, i, 96), el('span', '', i === 3 ? 'You' : esc(w.s.n)));
      fr.append(b);
      w.b = b;
    });
    rt.append(clk);
    top.append(fr, rt);
    const tip = el(
      'div',
      'hco',
      matchMedia('(hover:hover)').matches
        ? 'Scroll to zoom, drag to move, and click them when you spot them.'
        : 'Pinch to zoom, drag to move, and tap them when you spot them.',
    );
    show(box, top, tip, x0());
    setTimeout(() => tip.classList.add('off'), 4200);
    const iw = img.width,
      ih = img.height,
      fit = Math.max(root.clientWidth / iw, root.clientHeight / ih),
      mx = Math.max(1.15, fit * 3);
    let k = fit * (vw < vh ? 1.05 : 1.02),
      X = (root.clientWidth - iw * k) / 2,
      Y = (root.clientHeight - ih * k) / 2,
      t0 = performance.now(),
      n = 0,
      done = false,
      miss = 0;
    const set = () => {
        const w = root.clientWidth,
          h = root.clientHeight;
        k = cl(k, fit, mx);
        X = cl(X, w - iw * k, 0);
        Y = cl(Y, h - ih * k, 0);
        lay.style.transform = `translate(${X}px,${Y}px) scale(${k})`;
      },
      zoomAt = (a, b, q) => {
        const o = k;
        k = cl(k * q, fit, mx);
        X = a - ((a - X) * k) / o;
        Y = b - ((b - Y) * k) / o;
        set();
      };
    set();
    const tm = setInterval(() => {
      if (mode !== 'pic' || !box.isConnected) {
        clearInterval(tm);
        return;
      }
      if (!done) {
        const s = ((performance.now() - t0) / 1000) | 0;
        clk.textContent = `${(s / 60) | 0}:${String(s % 60).padStart(2, '0')}`;
      }
    }, 250);
    const pts = new Map();
    let mv = 0,
      pd = 0,
      vx = 0,
      vy = 0;
    box.addEventListener('pointerdown', (e) => {
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      try {
        box.setPointerCapture(e.pointerId);
      } catch (_) {}
      if (pts.size === 1) {
        mv = 0;
        vx = vy = 0;
      }
      if (pts.size === 2) {
        const [a, b] = [...pts.values()];
        pd = Math.hypot(a[0] - b[0], a[1] - b[1]);
        mv = 99;
      }
    });
    box.addEventListener('pointermove', (e) => {
      const o = pts.get(e.pointerId);
      if (!o) return;
      const dx = e.clientX - o[0],
        dy = e.clientY - o[1];
      pts.set(e.pointerId, [e.clientX, e.clientY]);
      if (pts.size === 1) {
        mv += Math.abs(dx) + Math.abs(dy);
        X += dx;
        Y += dy;
        vx = dx;
        vy = dy;
        set();
      } else if (pts.size === 2) {
        const [a, b] = [...pts.values()],
          d = Math.hypot(a[0] - b[0], a[1] - b[1]),
          r = root.getBoundingClientRect();
        X += dx / 2;
        Y += dy / 2;
        zoomAt((a[0] + b[0]) / 2 - r.left, (a[1] + b[1]) / 2 - r.top, d / Math.max(20, pd));
        pd = d;
      }
    });
    const glide = () => {
        if (Math.abs(vx) + Math.abs(vy) < 0.4 || pts.size || slow) return;
        X += vx;
        Y += vy;
        vx *= 0.93;
        vy *= 0.93;
        set();
        requestAnimationFrame(glide);
      },
      upp = (e) => {
        const was = pts.delete(e.pointerId);
        if (!was) return;
        if (mv < 9 && e.type === 'pointerup') hit(e);
        else if (!pts.size) glide();
      };
    box.addEventListener('pointerup', upp);
    box.addEventListener('pointercancel', upp);
    box.addEventListener(
      'wheel',
      (e) => {
        e.preventDefault();
        const r = root.getBoundingClientRect();
        zoomAt(e.clientX - r.left, e.clientY - r.top, Math.exp(-e.deltaY * 0.0016));
      },
      { passive: false },
    );
    const ring = (x, y, c) => {
      const q = el('div', 'gpr ' + c);
      q.style.left = x * iw + 'px';
      q.style.top = y * ih + 'px';
      lay.append(q);
      return q;
    };
    function hit(e) {
      if (done) return;
      const r = root.getBoundingClientRect(),
        a = (e.clientX - r.left - X) / k,
        b = (e.clientY - r.top - Y) / k,
        R = Math.max(iw * 0.0125, 26 / k);
      let w = null,
        bd = R;
      for (const q of W4)
        if (!q.ok) {
          const d = Math.hypot(q.x * iw - a, q.y * ih - b);
          if (d < bd) {
            bd = d;
            w = q;
          }
        }
      if (w) {
        w.ok = 1;
        n++;
        w.b.classList.add('got');
        ring(w.x, w.y, 'ok');
        Snd.blip(PEN.slice(n - 1, n + 3), 0.2);
        if (n === 4) win();
      } else {
        miss++;
        const q = ring(a / iw, b / ih, 'no');
        setTimeout(() => q.remove(), 700);
        Snd.blip([200], 0.1);
        if (miss % 8 === 0) {
          const f = W4.find((q) => !q.ok);
          if (f) {
            const o = ring(f.x + rnd(0.03, -0.03), f.y + rnd(0.03, -0.03), 'hint');
            setTimeout(() => o.remove(), 2600);
            tip.textContent = `${f.s === meS ? 'You’re' : f.s.n + ' is'} somewhere in here.`;
            tip.classList.remove('off');
            setTimeout(() => tip.classList.add('off'), 2600);
          }
        }
      }
    }
    function win() {
      done = true;
      const s = Math.round((performance.now() - t0) / 1000),
        b = PB(),
        nb = !b || s < b;
      if (nb) store.set('pic', s);
      setTimeout(
        () => {
          k = fit;
          set();
          const c = el(
              'div',
              'gpw',
              `<b>Found everyone</b><p>${s} second${s === 1 ? '' : 's'}${nb ? ', your best yet' : `. Your best is ${b}`}.</p>`,
            ),
            a = el('div', 'ga');
          a.append(
            btn('Another crowd', 'gb y', () => pic()),
            btn('Save the photograph', 'gb w', async () => {
              const q = document.createElement('canvas');
              q.width = 2400;
              q.height = 1800;
              q.getContext('2d').drawImage(img, 0, 0, 2400, 1800);
              const bl = await new Promise((r) => q.toBlob(r, 'image/jpeg', 0.9)),
                f = new File([bl], 'the-photograph.jpg', { type: 'image/jpeg' });
              try {
                if (navigator.canShare && navigator.canShare({ files: [f] })) {
                  await navigator.share({ files: [f] });
                  return;
                }
              } catch (e) {
                if (e && e.name === 'AbortError') return;
              }
              const u = URL.createObjectURL(bl),
                z = el('a');
              z.href = u;
              z.download = 'the-photograph.jpg';
              z.click();
              setTimeout(() => URL.revokeObjectURL(u), 4000);
            }),
            btn('All the nights', 'gb p', () => backdropLater()),
          );
          c.append(a);
          ui.append(c);
        },
        slow ? 200 : 900,
      );
    }
    pic.t = {
      W4,
      img,
      get k() {
        return k;
      },
      hit,
      win,
    };
  }

  /* ---------- the totem: a thing on a stick, so your friends can find you ---------- */
  const TO = ['Fig', 'Eye', 'Flamingo', 'Mushroom', 'Moon', 'Disco ball'],
    BL = () => sph(20, 14),
    gp = (L) => {
      const g = new T.Group();
      for (const [geo, c, e, x, y, z, sx = 1, sy = sx, sz = sx, rx = 0, ry = 0, rz = 0] of L) {
        const m = new T.Mesh(geo, typeof c === 'string' ? mat(c, e) : c);
        m.position.set(x, y, z);
        m.scale.set(sx, sy, sz);
        m.rotation.set(rx, ry, rz);
        g.add(m);
      }
      return g;
    };
  const moonG = () => {
      const s = new T.Shape();
      s.absarc(0, 0, 0.5, 0.9, 5.38, false);
      s.absarc(0.26, 0, 0.4, 4.75, 1.53, true);
      const g = new T.ExtrudeGeometry(s, {
        depth: 0.14,
        bevelEnabled: true,
        bevelSize: 0.03,
        bevelThickness: 0.03,
        curveSegments: 20,
      });
      g.translate(0.1, 0, -0.07);
      return g;
    },
    discoG = () => {
      const g = new T.SphereGeometry(0.46, 16, 11).toNonIndexed();
      g.computeVertexNormals();
      const n = g.attributes.position.count,
        c = new Float32Array(n * 3),
        P = ['#ffffff', '#cfe6ff', '#ffb8dc', '#ffe9a0', '#9fb4d6', '#7f8fc2'];
      for (let i = 0; i < n; i += 6) {
        const k = rgb(pick(P));
        for (let j = 0; j < 6; j++) c.set(k, (i + j) * 3);
      }
      g.setAttribute('color', new T.BufferAttribute(c, 3));
      return g;
    };
  const TOPS = [
    () =>
      gp([
        [BL(), '#7a2f7c', 0.25, 0, -0.02, 0, 0.43, 0.44, 0.43],
        [cyl(0.07, 0.3, 14), '#7a2f7c', 0.25, 0, 0.42, 0, 1, 0.34, 1],
        [cyl(0.045, 0.05, 8), '#8fce5a', 0.3, 0, 0.66, 0, 1, 0.2, 1],
        ...[0, 1, 2, 3].map((i) => [
          BL(),
          '#b867b4',
          0.3,
          0,
          -0.02,
          0,
          0.02,
          0.446,
          0.441,
          0,
          i * 0.785 + 0.3,
          0,
        ]),
        [BL(), '#8fce5a', 0.35, 0.17, 0.66, 0.03, 0.2, 0.035, 0.1, 0, 0, 0.5],
      ]),
    () =>
      gp([
        [BL(), '#ffffff', 0.5, 0, 0, 0, 0.52, 0.4, 0.34],
        [BL(), '#2f2bff', 0.6, 0, 0, 0.2, 0.23, 0.23, 0.17],
        [BL(), '#141212', 0.2, 0, 0, 0.32, 0.12, 0.12, 0.08],
        [BL(), '#ffffff', 1, 0.07, 0.08, 0.385, 0.045],
        ...[-3, -2, -1, 0, 1, 2, 3].map((i) => [
          cyl(0.012, 0.022, 5),
          '#141212',
          0.1,
          i * 0.145,
          0.4 + 0.09 * Math.cos(i * 0.42),
          0.02,
          1,
          0.24,
          1,
          0,
          0,
          -i * 0.16,
        ]),
      ]),
    () =>
      gp([
        [BL(), '#ff5fae', 0.35, -0.04, -0.1, 0, 0.44, 0.27, 0.27],
        [BL(), '#ff86c6', 0.35, -0.22, -0.02, 0.0, 0.34, 0.17, 0.3, 0, 0, 0.35],
        ...[...Array(13)].map((_, k) => {
          const u = k / 12;
          return [
            BL(),
            '#ff5fae',
            0.35,
            0.27 + 0.17 * Math.sin(u * 3.1) - 0.05 * u,
            -0.03 + u * 0.55,
            0,
            0.088 - 0.02 * u,
          ];
        }),
        [BL(), '#ff5fae', 0.35, 0.24, 0.53, 0, 0.125, 0.11, 0.1],
        [cyl(0.012, 0.055, 8), '#ffffff', 0.4, 0.4, 0.5, 0, 1, 0.14, 1, 0, 0, -1.75],
        [cyl(0.004, 0.04, 8), '#141212', 0.1, 0.5, 0.455, 0, 1, 0.11, 1, 0, 0, -2.25],
        [BL(), '#141212', 0, 0.27, 0.56, 0.088, 0.024],
      ]),
    () =>
      gp([
        [
          new T.SphereGeometry(1, 24, 12, 0, 6.284, 0, 1.62),
          '#f0231c',
          0.35,
          0,
          0.02,
          0,
          0.56,
          0.5,
          0.56,
        ],
        [cyl(0.17, 0.22, 16), '#fff3dc', 0.35, 0, -0.2, 0, 1, 0.5, 1],
        ...[
          [0, 0.5, 0.12, 0.11],
          [0.32, 0.3, 0.3, 0.1],
          [-0.3, 0.28, 0.34, 0.12],
          [-0.4, 0.32, -0.1, 0.08],
          [0.02, 0.22, 0.5, 0.09],
          [0.46, 0.16, 0.14, 0.07],
        ].map(([x, y, z, r]) => [BL(), '#ffffff', 0.6, x, y, z, r, r * 0.8, r]),
      ]),
    () => gp([[moonG(), '#ffe14a', 0.7, 0, 0, 0]]),
    () => {
      const g = gp([
        [discoG(), new T.MeshBasicMaterial({ vertexColors: true }), 0, 0, 0, 0],
        [cyl(0.06, 0.06, 10), '#d8d4e0', 0.5, 0, 0.48, 0, 1, 0.1, 1],
      ]);
      g.spin = 1;
      return g;
    },
  ];
  let tot = null,
    totI = -1;
  const setTot = (i) => {
      if (totI !== i) {
        if (tot) scene.remove(tot);
        const g = gp([
            [cyl(0.035, 0.035, 8), '#fff6ee', 0.5, 0, 1.25, 0, 1, 2.5, 1],
            ...[0, 1, 2].map((k) => [
              box(),
              ['#ff2ad0', '#ffe14a', '#18e3c0'][k],
              0.7,
              0.13 + 0.03 * k,
              2.2 - k * 0.07,
              0,
              0.26,
              0.05,
              0.02,
              0,
              0,
              -0.5 - k * 0.25,
            ]),
          ]),
          h = TOPS[i]();
        h.position.y = 2.86;
        g.add(h);
        g.h = h;
        g.visible = false;
        scene.add((tot = g));
        totI = i;
      }
      return tot;
    },
    shotG = (i, n, bg) => {
      const g = TOPS[i](),
        keep = [
          U.uAmb.value.clone(),
          U.uKey.value.clone(),
          U.uFR.value.clone(),
          U.uS.value.map((s) => s.w),
        ];
      U.uAmb.value.set(0.5, 0.47, 0.5);
      U.uKey.value.set(0.62, 0.58, 0.54);
      U.uFR.value.set(900, 999);
      U.uS.value.forEach((s) => (s.w = 0));
      stu.add(g);
      const c = new T.PerspectiveCamera(22, 1, 0.1, 40);
      c.position.set(0.5, 0.3, 3.8);
      c.lookAt(0, 0.1, 0);
      const pr = R3.getPixelRatio(),
        cc = new T.Color(),
        ca = R3.getClearAlpha();
      R3.getClearColor(cc);
      R3.setPixelRatio(1);
      R3.setSize(n, n, false);
      R3.setClearColor(new T.Color(bg), 1);
      R3.render(stu, c);
      const k = document.createElement('canvas');
      k.width = k.height = n;
      k.getContext('2d').drawImage(cv, 0, 0, n, n);
      stu.remove(g);
      R3.setClearColor(cc, ca);
      R3.setPixelRatio(pr);
      R3.setSize(vw, vh, false);
      U.uAmb.value.copy(keep[0]);
      U.uKey.value.copy(keep[1]);
      U.uFR.value.copy(keep[2]);
      U.uS.value.forEach((s, i) => (s.w = keep[3][i]));
      return k;
    };
  function totRow() {
    const w = el('div', 'gto');
    w.append(el('p', 'gh', 'Pick a totem to carry, so your friends can see you coming.'));
    const r = el('div', 'gtr');
    TO.forEach((t, i) => {
      const b = btn('', '', () => {
        meS.to = i;
        store.set('me4', meS);
        [...r.children].forEach((e, j) => e.setAttribute('aria-pressed', j === i));
        Snd.blip([523, 784], 0.12);
      });
      b.append(
        shotG(i, 128, ['#ffd92e', '#ff9fcb', '#8fe0ff', '#a6f0c4', '#b9a2ff', '#ff9d6b'][i]),
        el('span', '', t),
      );
      b.setAttribute('aria-pressed', meS.to === i);
      r.append(b);
    });
    w.append(r);
    return w;
  }

  /* ---------- things people have lost, dropped or need fetching ---------- */
  const IT = {
    shoe: () =>
      gp([
        [BL(), '#ffc93a', 0.4, 0, 0.1, 0.06, 0.17, 0.11, 0.32],
        [cyl(0.045, 0.06, 8), '#ffc93a', 0.4, 0, 0.03, -0.22, 1, 0.26, 1],
        [BL(), '#ffc93a', 0.4, 0, 0.2, -0.2, 0.12, 0.1, 0.1],
      ]),
    ring: () => {
      const g = gp([
        [new T.TorusGeometry(0.2, 0.035, 10, 28), '#ffd95a', 0.5, 0, 0.22, 0],
        [
          new T.OctahedronGeometry(0.13),
          new T.MeshBasicMaterial({ color: '#dff6ff' }),
          0,
          0,
          0.52,
          0,
        ],
      ]);
      return g;
    },
    chips: () =>
      gp([
        [cyl(0.2, 0.13, 4), '#f0231c', 0.4, 0, 0.16, 0, 1, 0.34, 1],
        ...[...Array(11)].map((_, i) => [
          box(),
          '#ffd25a',
          0.4,
          Math.sin(i * 2.4) * 0.1,
          0.4 + (i % 3) * 0.05,
          Math.cos(i * 2.4) * 0.1,
          0.045,
          0.34,
          0.045,
          Math.cos(i) * 0.25,
          0,
          Math.sin(i * 1.7) * 0.3,
        ]),
      ]),
    drink: () =>
      gp([
        [cyl(0.15, 0.11, 16), '#ff7ac8', 0.5, 0, 0.22, 0, 1, 0.4, 1],
        [cyl(0.016, 0.016, 6), '#ffffff', 0.7, 0.05, 0.5, 0, 1, 0.42, 1, 0, 0, -0.2],
        [BL(), '#8fce5a', 0.5, -0.13, 0.44, 0, 0.08, 0.08, 0.03],
      ]),
    flamingo: () => {
      const g = gp([
        [
          new T.TorusGeometry(0.4, 0.16, 12, 26),
          '#ff6fb8',
          0.4,
          0,
          0.2,
          0,
          1,
          1,
          1.1,
          1.5708,
          0,
          0,
        ],
        ...[...Array(13)].map((_, k) => {
          const u = k / 12;
          return [
            BL(),
            '#ff6fb8',
            0.4,
            0.4 + 0.15 * Math.sin(u * 3.1) - 0.12 * u,
            0.22 + u * 0.66,
            0,
            0.095 - 0.02 * u,
          ];
        }),
        [BL(), '#ff6fb8', 0.4, 0.27, 0.9, 0, 0.15, 0.13, 0.12],
        [cyl(0.01, 0.06, 8), '#141212', 0.2, 0.46, 0.86, 0, 1, 0.2, 1, 0, 0, -1.8],
      ]);
      g.scale.setScalar(1.35);
      return g;
    },
  };

  /* ---------- side quests ---------- */
  const QU = [
    {
      k: 'star',
      big: 1,
      who: 'Somebody with a clipboard, sweating',
      say: 'I’m looking for the headliner. She’s meant to be on stage in ten minutes.',
      yes: 'I’ll find her',
      no: 'Good luck with that',
      t: 'The headliner',
      p: 5,
      done: 'She’s on. She says this one’s for you.',
      late: 'They’ve put the support act back on.',
    },
    {
      k: 'fetch',
      it: 'ring',
      who: 'On their hands and knees',
      say: 'I was about to propose and I’ve dropped the ring.',
      yes: 'I’ll look for it',
      no: 'Oh god',
      t: 'The ring',
      p: 4,
      done: 'They said yes! You’re invited.',
      at: ['mid', 'front', 'bar'],
    },
    {
      k: 'fetch',
      it: 'shoe',
      who: 'Hopping',
      say: 'I’ve lost a shoe. It’s gold, and it’s somewhere.',
      yes: 'I’ll find it',
      no: 'Have you tried two?',
      t: 'The gold shoe',
      p: 3,
      done: 'It’s on the wrong foot and they love it.',
      at: ['yard', 'loos', 'mid', 'front'],
    },
    {
      k: 'chips',
      it: 'chips',
      who: 'Guarding a really good spot',
      say: 'I can’t move or I’ll lose my spot. Can you get me some chips?',
      yes: 'Go on then',
      no: 'I’d eat them',
      t: 'Chips',
      p: 3,
      late: 'The chips went cold. They ate them anyway.',
      done: 'Still hot. They cried a bit.',
    },
    {
      k: 'take',
      it: 'drink',
      who: 'Holding two drinks',
      say: 'Can you take this to my mate? They’ve got a balloon.',
      yes: 'Give it here',
      no: 'I’m not a waiter',
      t: 'The drink',
      p: 3,
      done: 'You only spilled about half.',
    },
    {
      k: 'conga',
      who: 'Bent over, arms out, nobody behind them',
      say: 'It’s not a conga if it’s just me. I need six people.',
      yes: 'Let’s get six',
      no: 'I can’t be seen with you',
      t: 'The conga',
      p: 5,
      done: 'It’s a conga. It cannot be stopped.',
    },
    {
      k: 'dance',
      who: 'Looking you up and down',
      say: 'Dance-off. Six moves in a row, on the beat.',
      yes: 'You’re on',
      no: 'My knees',
      t: 'The dance-off',
      p: 4,
      done: 'They bow. They actually bow.',
    },
    {
      k: 'bird',
      it: 'flamingo',
      who: 'Pointing at the sky',
      say: 'My inflatable flamingo’s got away and it’s bouncing off everybody’s heads.',
      yes: 'I’ll catch it',
      no: 'Let it live',
      t: 'The flamingo',
      p: 4,
      done: 'The flamingo’s home.',
    },
    {
      k: 'thief',
      who: 'Patting all their pockets',
      say: 'He’s back, that man with the stripy face, and he’s got MY phone now.',
      yes: 'Not again',
      no: 'I’ve only just got mine back',
      t: 'Him again',
      p: 4,
      done: 'Two phones, one night.',
    },
    {
      k: 'tune',
      who: 'Shazamming, with no signal',
      say: 'If I don’t find out what this song is I’m going to be up all night.',
      yes: 'I know this one',
      no: 'No idea',
      t: 'The song',
      p: 1,
      done: 'They can sleep now.',
      sad: 'You hum it together. Still nothing.',
    },
  ];
  let quests = [],
    extra = [],
    xm = [];
  const mkT = (t, bg, fg) => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const x = c.getContext('2d');
      x.fillStyle = bg;
      x.strokeStyle = '#141212';
      x.lineWidth = 7;
      x.beginPath();
      for (let i = 0; i <= 24; i++) {
        const a = (i / 24) * 6.283,
          r = i % 2 ? 48 : 57;
        x[i ? 'lineTo' : 'moveTo'](64 + Math.cos(a) * r, 64 + Math.sin(a) * r);
      }
      x.closePath();
      x.fill();
      x.stroke();
      x.fillStyle = fg;
      x.font = '800 78px "Hanken Grotesk",sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText(t, 64, 70);
      const q = new T.CanvasTexture(c);
      q.colorSpace = T.SRGBColorSpace;
      return new T.SpriteMaterial({
        map: q,
        depthTest: false,
        transparent: true,
        fog: false,
        toneMapped: false,
      });
    },
    mkP = () => {
      const c = document.createElement('canvas');
      c.width = c.height = 128;
      const x = c.getContext('2d');
      x.translate(64, 64);
      x.rotate(0.22);
      x.fillStyle = '#fff';
      x.beginPath();
      x.roundRect(-34, -56, 68, 112, 17);
      x.fill();
      x.fillStyle = '#141212';
      x.beginPath();
      x.roundRect(-28, -50, 56, 100, 12);
      x.fill();
      x.fillStyle = '#ffd92e';
      x.beginPath();
      x.roundRect(-22, -38, 44, 74, 5);
      x.fill();
      x.fillStyle = '#f0231c';
      x.font = '800 50px "Hanken Grotesk",sans-serif';
      x.textAlign = 'center';
      x.textBaseline = 'middle';
      x.fillText('!', 0, 2);
      const q = new T.CanvasTexture(c);
      q.colorSpace = T.SRGBColorSpace;
      return new T.SpriteMaterial({
        map: q,
        depthTest: false,
        transparent: true,
        fog: false,
        toneMapped: false,
      });
    },
    MKM = {};
  const mark = (i, k, x, y, z, s = 0.66) => {
    const m =
      MKM[k] ||
      (MKM[k] =
        k === '?'
          ? mkT('?', '#ffe14a', '#141212')
          : k === '!'
            ? mkT('!', '#ffffff', '#f0231c')
            : k === 'p'
              ? mkP()
              : mkT('♥', '#ff2ad0', '#ffffff'));
    let q = xm[i];
    if (!q) {
      q = xm[i] = new T.Sprite(m);
      q.renderOrder = 9;
      scene.add(q);
    }
    q.material = m;
    q.visible = true;
    q.position.set(x, y, z);
    q.scale.setScalar(s);
  };
  const later = (t, f) => S.lt.push({ t, f }),
    addP = (s, x, z, o = {}) => {
      const p = new Person(s, scene);
      p.x = x;
      p.z = z;
      Object.assign(p, o);
      p.up();
      extra.push(p);
      return p;
    },
    dropP = (p) => {
      const i = extra.indexOf(p);
      if (i >= 0) extra.splice(i, 1);
      const j = fol.indexOf(p);
      if (j >= 0) fol.splice(j, 1);
      p.out();
    },
    farFrom = (k, d = 6) => {
      let p;
      for (let i = 0; i < 24; i++) {
        p = free(pick(k), 0.5);
        if (Math.hypot(p[0] - me.x, p[1] - me.z) > d) break;
      }
      return p;
    };
  function xwipe() {
    extra.forEach((p) => p.out());
    extra = [];
    quests.forEach((q) => {
      q.o.out();
      q.item && scene.remove(q.item);
    });
    quests = [];
    xm.forEach((m) => (m.visible = false));
    if (tot) tot.visible = false;
  }
  function xbegin(v) {
    const n = { club: 3, hall: 4, fest: 5 }[v.id],
      club = v.id === 'club',
      L = [
        ...(club
          ? shuf(QU.filter((q) => !['star', 'thief', 'bird'].includes(q.k)))
          : [QU[0], ...shuf(QU.slice(1))]),
      ].slice(0, n);
    Object.assign(S, {
      lt: [],
      q: null,
      qn: 0,
      nq: n,
      tn: 0,
      th: null,
      mt: 14,
      qz: 0,
      tc: 0,
      first: club ? 1 : 0,
      tl: [],
    });
    quests = shuf(L).map((d, i) => {
      let p;
      for (let j = 0; j < 40; j++) {
        p = free(pick(['mid', 'bar', 'front', 'loos', 'yard', 'cloak', 'water']), 0.6);
        if (
          [...friends, ...helps.map((h) => h.o), ...quests.map((q) => q.o)].every(
            (q) => Math.hypot(q.x - p[0], q.z - p[1]) > 2.2,
          ) &&
          Math.hypot(me.x - p[0], me.z - p[1]) > 5
        )
          break;
      }
      const o = new Person(rspec('', { hr: other(), ac: 0, wh: 0 }), scene);
      o.x = p[0];
      o.z = p[1];
      o.r = Math.atan2(me.x - p[0], me.z - p[1]) * 0.4;
      o.mode = { fetch: 4, dance: 1, star: 5, tune: 5, conga: 8, chips: 0 }[d.k] ?? 6;
      o.up();
      const q = { d, o, st: 0 };
      quests.push(q);
      return q;
    });
  }
  const xkeep = () => quests.map((q) => [q.o.x, q.o.z, 1]);
  function xstart() {
    Snd.tune(nextTune(), 1);
    setTot(meS.to || 0);
    if (S.first) {
      S.t2 = 1;
      ui.classList.add('nph');
      const a = rnd(6.283);
      S.rob = addP(
        rspec('', {
          hr: pick(
            [4, 8, 2]
              .filter((k) => ![meS, ...frS].some((q) => q.hr === k))
              .concat([4])
              .slice(0, 2),
          ),
          ac: 0,
          wh: 0,
          mask: 1,
        }),
        cl(me.x + Math.sin(a) * 5, -world.W + 1, world.W - 1),
        me.z - 4.4,
        { mode: 2 },
      );
    }
    H.quiz = btn(
      '<i>♪</i><span>What’s this song?</span>',
      'hqz',
      () => S && S.qz && !S.talk && !S.over && quiz(),
    );
    H.quiz.hidden = true;
    H.qc = el('div', 'hqc');
    ui.append(H.quiz, H.qc);
    qcount();
  }
  const qcount = () => {
      H.qc.textContent = `Side quests ${S.qn}/${S.nq}`;
    },
    tuneL = [],
    nextTune = () => {
      if (!tuneL.length) tuneL.push(...shuf(TUNES.map((_, i) => i)));
      return tuneL.pop();
    };

  /* the man who takes your phone. He gets tired, trips over, and never gets far enough away to lose */
  function grab(p, first, cb) {
    S.th = { p, first, cb, t: 0, len: first ? 15 : 12, trip: 0, n: first ? 5.4 : 4, w: null };
    Snd.blip([988, 740, 554, 415, 277], 0.2);
    bub(pick(['YOINK', 'mine now', 'thanks love']), p.x, p.z, 2.1, 'y', 1.8);
    if (first)
      note(
        matchMedia('(hover:hover)').matches
          ? 'He’s got your phone! Get after him with the arrow keys.'
          : 'He’s got your phone! Drag anywhere to run after him.',
      );
    pop(me.x, me.z, 14, 1.4, 4);
  }
  function runTo(p, x, z, sp, dt) {
    const w = world,
      a = Math.atan2(x - p.x, z - p.z);
    for (const o of [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3, 3.1]) {
      const nx = p.x + Math.sin(a + o) * sp * dt,
        nz = p.z + Math.cos(a + o) * sp * dt,
        lx = p.x + Math.sin(a + o) * 0.5,
        lz = p.z + Math.cos(a + o) * 0.5;
      if (!w.near(lx, lz, 0.3) && Math.abs(lx) < w.W - 0.5 && lz < w.H - 0.6 && lz > w.sz + 2) {
        p.x = nx;
        p.z = nz;
        p.face(p.x + Math.sin(a + o), p.z + Math.cos(a + o), 1 - Math.exp(-dt * 11));
        return true;
      }
    }
    return false;
  }
  function chase(dt) {
    const h = S.th,
      p = h.p,
      d = Math.hypot(p.x - me.x, p.z - me.z);
    h.t += dt;
    if (h.trip > 0) {
      h.trip -= dt;
      p.mode = 4;
      p.up();
    } else {
      if ((h.n -= dt) < 0) {
        h.n = rnd(4, 2.4) * mix(1, 0.5, cl(h.t / h.len, 0, 1));
        h.trip = mix(0.55, 1.2, cl(h.t / h.len, 0, 1));
        bub(pick(['oof', 'ow', 'sorry', 'whose FOOT is that']), p.x, p.z, 2, 'sm', 1.2);
      }
      if (!h.w || Math.hypot(h.w[0] - p.x, h.w[1] - p.z) < 1.2 || (h.wt -= dt) < 0) {
        let b = -1e9;
        h.wt = 3.5;
        for (let i = 0; i < 16; i++) {
          const x = rnd(world.W - 1.4, -world.W + 1.4),
            z = rnd(world.H - 2, world.sz + 2.8);
          if (world.near(x, z, 0.6)) continue;
          const ax = x - p.x,
            az = z - p.z,
            bx = me.x - p.x,
            bz = me.z - p.z,
            s =
              (-(ax * bx + az * bz) / (Math.hypot(ax, az) * Math.hypot(bx, bz) + 0.1)) * 8 +
              Math.min(9, Math.hypot(ax, az)) +
              rnd(3);
          if (s > b) {
            b = s;
            h.w = [x, z];
          }
        }
      }
      const sp =
        (h.t < 1.1 ? 8.4 : mix(6.5, 2.9, cl(h.t / h.len, 0, 1))) *
        (d > 9.5 ? 0.5 : d > 6.5 ? 0.8 : 1);
      p.mode = 2;
      p.en = 1;
      if (!runTo(p, h.w[0], h.w[1], sp, dt)) h.w = null;
      p.up();
      if (!slow && Math.random() < dt * 7) pop(p.x, p.z, 1, 0.3, 1.6);
    }
    if ((d < (S.fast > 0 ? 1.6 : 1.25) && h.t > 1.2) || h.t > h.len + 12) {
      S.th = null;
      p.mode = 3;
      p.up();
      pop(p.x, p.z, 40, 1.6, 6);
      Snd.blip([523, 659, 784, 1047], 0.2);
      bub(pick(['FINE', 'ok ok ok', 'I was minding it for you']), p.x, p.z, 1.7, 'y', 2.6);
      const s = scr(p.x, 1.6, p.z);
      if (h.first) {
        pay(3, s[0], s[1]);
        ui.classList.remove('nph');
        note('Got it back! Now follow the light to your friends.');
      } else h.cb();
      later(4.5, () => {
        p.mode = 1;
        p.up();
      });
    }
  }

  /* taking a quest on, and finishing it */
  function offer(q) {
    S.talk = q;
    me.face(q.o.x, q.o.z);
    q.o.face(me.x, me.z);
    q.o.up();
    const d = H.dlg,
      im = shoot([{ s: q.o.s, mode: q.d.k === 'fetch' ? 4 : 0, ph: 0.5, r: 0.12 }], 220, 220, {
        bg: '#ffe14a',
        t: 2,
        from: [0.12, 1.55, 3.1],
        at: [0, 1.4, 0],
      }),
      t = el('div', 'hdt'),
      hh = el('div', 'hdh'),
      a = el('div', 'hda');
    t.append(el('b', '', esc(q.d.who)), el('p', '', esc(q.d.say)));
    hh.append(im, t);
    const bye = () => {
      d.hidden = true;
      S.talk = null;
      cv.focus({ preventScroll: true });
    };
    a.append(
      btn(esc(q.d.yes), '', () => {
        bye();
        take(q);
      }),
      btn(esc(q.d.no), '', () => {
        bye();
        q.no = S.t + 6;
      }),
    );
    d.replaceChildren(hh, a);
    d.hidden = false;
    H.act.hidden = true;
    act = null;
    a.firstChild.focus({ preventScroll: true });
  }
  function take(q) {
    const k = q.d.k;
    S.q = q;
    q.st = 1;
    q.has = 0;
    Snd.blip([587, 784, 1175], 0.18);
    const item = (x, z) => {
      q.item = IT[q.d.it]();
      q.ix = x;
      q.iz = z;
      scene.add(q.item);
    };
    if (k === 'fetch') {
      const p = farFrom(q.d.at);
      item(...p);
    } else if (k === 'chips') {
      const s = near1('bar');
      q.at = [s.sx, s.sz];
      q.left = 42;
    } else if (k === 'take') {
      const p = farFrom(['stL', 'stR', 'front', 'yard', 'loos', 'mid'], 7);
      q.to = addP(rspec('', { hr: other(), wh: 0 }), p[0], p[1], { mode: 1 });
      item(me.x, me.z);
      q.has = 1;
    } else if (k === 'star') {
      const p = farFrom(['loos', 'yard', 'bar', 'cloak'], 7);
      q.to = addP(rspec('', { hr: other(), wh: 0 }), p[0], p[1], { mode: 5 });
      q.left = 70;
    } else if (k === 'conga') {
      q.c = [];
      for (let i = 0; i < 6; i++) {
        let p;
        for (let j = 0; j < 20; j++) {
          p = free(pick(['mid', 'front', 'bar', 'stL', 'stR', 'yard']), 0.5);
          const d = Math.hypot(p[0] - me.x, p[1] - me.z);
          if (d > 2.5 && d < 13 && q.c.every((c) => Math.hypot(c.x - p[0], c.z - p[1]) > 2)) break;
        }
        const s = rspec('', { hr: other(), wh: 0 });
        s.dn = 2;
        q.c.push(addP(s, p[0], p[1], { mode: 1 }));
      }
    } else if (k === 'dance') {
      S.combo = 0;
      note('Tap Dance every time the button jumps.');
    } else if (k === 'bird') {
      item(...farFrom(['mid', 'front', 'bar', 'stL', 'stR'], 8));
      q.v = 0;
    } else if (k === 'thief') {
      const p = farFrom(['mid', 'bar', 'front'], 5);
      grab(
        addP(
          rspec('', {
            hr: pick(
              [4, 8, 2]
                .filter((k) => ![meS, ...frS].some((q) => q.hr === k))
                .concat([4])
                .slice(0, 2),
            ),
            ac: 0,
            wh: 0,
            mask: 1,
          }),
          p[0],
          p[1],
          { mode: 2 },
        ),
        false,
        () => fin(q),
      );
    } else if (k === 'tune') quiz((ok) => fin(q, ok ? null : q.d.sad));
  }
  function fin(q, bad) {
    S.q = null;
    q.st = 2;
    if (q.item) {
      scene.remove(q.item);
      q.item = null;
    }
    q.o.mode = bad ? 0 : 6;
    q.o.up();
    later(6, () => {
      q.o.mode = 1;
      q.o.up();
    });
    if (bad) {
      note(bad);
      Snd.blip([392, 330], 0.16);
      return;
    }
    S.qn++;
    qcount();
    H.qc.classList.remove('pop');
    void H.qc.offsetWidth;
    H.qc.classList.add('pop');
    const s = scr(me.x, 1.8, me.z);
    pay(q.d.p, cl(s[0], 60, vw - 60), cl(s[1], 120, vh * 0.6));
    pop(me.x, me.z, 46, 1.8, 6.5);
    note(q.d.done);
  }
  const secs = (q) => `${Math.ceil(q.left)} seconds`;
  function xgoal() {
    if (S.first || (S.th && S.th.first) || S.th) {
      const p = S.th ? S.th.p : S.rob;
      return p && S.th
        ? {
            x: p.x,
            z: p.z,
            c: '#ff3b2f',
            k: 'quest',
            o: ['Oi!', S.th.first ? 'He’s got your phone' : 'He’s got their phone'],
          }
        : { x: 0, z: 0, none: 1 };
    }
    const q = S.q;
    if (!q) return null;
    const k = q.d.k,
      G = (x, z, a) => ({ x, z, c: '#ffe14a', k: 'quest', o: [q.d.t, a] }),
      back = () => G(q.o.x, q.o.z, 'Take it back to them'),
      t = q.to;
    if (k === 'fetch') return q.has ? back() : G(q.ix, q.iz, 'Somewhere round here');
    if (k === 'chips')
      return q.has
        ? G(q.o.x, q.o.z, `Cold in ${secs(q)}`)
        : G(q.at[0], q.at[1], 'Get them from the bar');
    if (k === 'take') return G(t.x, t.z, 'Their mate’s got a balloon');
    if (k === 'star')
      return q.has
        ? G(0, world.sz + 2.4, `On stage in ${secs(q)}`)
        : G(t.x, t.z, `On stage in ${secs(q)}`);
    if (k === 'conga') {
      const L = q.c.filter((c) => !c.on);
      if (!L.length) return null;
      const c = L.reduce((a, b) =>
        Math.hypot(a.x - me.x, a.z - me.z) < Math.hypot(b.x - me.x, b.z - me.z) ? a : b,
      );
      return G(c.x, c.z, `${6 - L.length} of 6 in line`);
    }
    if (k === 'dance') return G(q.o.x, q.o.z, `${Math.min(6, S.combo)} of 6 in a row`);
    if (k === 'bird') return G(q.ix, q.iz, 'Catch it when it lands');
    return null;
  }
  function xact() {
    if (S.th || S.first) return ['', null];
    if (S.q || S.task) return S.q ? ['', null] : null;
    let b = null,
      bd = 1.9;
    for (const q of quests) {
      if (q.st || q.no > S.t) continue;
      const d = Math.hypot(q.o.x - me.x, q.o.z - me.z);
      if (d < bd) {
        bd = d;
        b = q;
      }
    }
    if (!b) return null;
    for (const h of helps)
      if (h.st === 0 && Math.hypot(h.o.x - me.x, h.o.z - me.z) < bd) return null;
    return ['What’s up?', () => offer(b)];
  }
  function xstep(dt) {
    for (let i = S.lt.length; i--;) if ((S.lt[i].t -= dt) <= 0) S.lt.splice(i, 1)[0].f();
    if (S.tc > 0) S.tc -= dt;
    if (S.first && S.rob) {
      const p = S.rob;
      p.face(me.x, me.z);
      const d = Math.hypot(p.x - me.x, p.z - me.z);
      if (S.intro < 1.7 && d > 0.8) {
        const s = Math.min(d, dt * Math.max(3.4, (d - 0.7) / Math.max(0.08, S.intro)));
        p.x += ((me.x - p.x) / d) * s;
        p.z += ((me.z - p.z) / d) * s;
      }
      p.up();
      if (S.intro <= 0) {
        S.first = 0;
        S.rob = null;
        grab(p, true);
      }
      return;
    }
    if (S.th) chase(dt);
    if (!S.th || !S.th.first) {
      S.mt -= dt;
      if (S.mt < 0) {
        if (S.qz) {
          S.qz = 0;
          H.quiz.hidden = true;
          Snd.tune(nextTune());
          S.mt = 13;
        } else if ((Snd.on && Snd.beat() != null) || self.GAMETEST) {
          S.qz = 1;
          S.mt = 24;
          H.quiz.hidden = false;
          Snd.blip([1047, 1319], 0.1);
        } else S.mt = 6;
      }
    }
    const q = S.q;
    if (!q || S.th) return;
    const k = q.d.k,
      D = (x, z) => Math.hypot(x - me.x, z - me.z);
    if (q.left != null && (q.left -= dt) <= 0) {
      if (q.to && k === 'star') dropP(q.to);
      fin(q, q.d.late);
      return;
    }
    if (k === 'fetch' || k === 'chips') {
      if (!q.has) {
        if (k === 'chips') {
          if (D(...q.at) < 2) {
            q.has = 1;
            q.item = IT.chips();
            scene.add(q.item);
            Snd.blip([784, 988], 0.15);
            q.left = Math.min(q.left, 26);
            note('Quick, before they go cold!');
          }
        } else if (D(q.ix, q.iz) < 1.25) {
          q.has = 1;
          Snd.blip([784, 988, 1319], 0.15);
          pop(q.ix, q.iz, 16, 0.6, 4);
          note('Got it! Now take it back.');
        }
      } else if (D(q.o.x, q.o.z) < 1.7) fin(q);
    } else if (k === 'take') {
      if (D(q.to.x, q.to.z) < 1.7) {
        q.to.mode = 6;
        q.to.up();
        fin(q);
      }
    } else if (k === 'star') {
      const t = q.to;
      if (!q.has) {
        if (D(t.x, t.z) < 1.6) {
          q.has = 1;
          fol.unshift(t);
          Snd.blip([784, 988, 1319], 0.15);
          bub('Is it ten already?', t.x, t.z, 2.1, 'y', 2.4);
          note('That’s her! Get her to the stage.');
        }
      } else if (
        D(0, world.sz + 2.4) < 2.6 ||
        (Math.abs(me.x) < world.sw / 2 && me.z < world.sz + 2.9)
      ) {
        const i = fol.indexOf(t);
        if (i >= 0) fol.splice(i, 1);
        t.x = 1.7;
        t.z = world.sz + 0.3;
        t.r = 0;
        t.s.dn = 2;
        t.mode = 1;
        t.up();
        t.m.position.y = 1.1;
        t.sh.visible = false;
        pop(1.7, world.sz + 1, 80, 2.6, 8);
        fin(q);
      }
    } else if (k === 'conga') {
      for (const c of q.c)
        if (!c.on && D(c.x, c.z) < 1.35) {
          c.on = 1;
          fol.push(c);
          Snd.blip([PEN[q.c.filter((e) => e.on).length]], 0.18);
          pop(c.x, c.z, 12, 1.6, 4);
          bub(pick(['conga!', 'I’m in', 'hands on hips', 'wait for me']), c.x, c.z, 2, '', 1.4);
        }
      if (q.c.every((c) => c.on)) {
        fin(q);
        later(9, () =>
          q.c.forEach((c) => {
            const i = fol.indexOf(c);
            if (i >= 0) fol.splice(i, 1);
            c.mode = 1;
            c.up();
          }),
        );
      }
    } else if (k === 'dance') {
      q.o.mode = 1;
      q.o.face(me.x, me.z, 0.1);
      q.o.up();
      if (S.combo >= 6) fin(q);
    } else if (k === 'bird') {
      const d = D(q.ix, q.iz);
      if (!q.w || Math.hypot(q.w[0] - q.ix, q.w[1] - q.iz) < 0.6)
        q.w = farFrom(['mid', 'front', 'bar', 'stL', 'stR', 'yard'], 4);
      const a = Math.atan2(q.w[0] - q.ix, q.w[1] - q.iz);
      q.v += dt * 4.2;
      q.ix += Math.sin(a) * dt * 3.1;
      q.iz += Math.cos(a) * dt * 3.1;
      q.y = 1.7 + Math.abs(Math.sin(q.v)) * 1.5;
      if (d < 1.35) fin(q);
    }
  }
  function xdraw(t) {
    if (!tot) return;
    tot.visible = !S.over && S.intro < 2.6;
    tot.scale.setScalar(1);
    const c = Math.cos(me.r),
      s = Math.sin(me.r),
      up = S.up > 0 ? 1 : 0,
      walk = me.mode === 2;
    tot.k = (tot.k || 0) + (up - (tot.k || 0)) * 0.16;
    tot.position.set(
      me.x + c * 0.36 + s * 0.14,
      0.42 + tot.k * 0.95 + (walk ? 0.05 * Math.abs(Math.sin(t * 9)) : 0),
      me.z - s * 0.36 + c * 0.14,
    );
    tot.rotation.z =
      (walk ? 0.09 * Math.sin(t * 9) : 0.05 * Math.sin(t * 2)) + tot.k * 0.22 * Math.sin(t * 7);
    tot.h.rotation.y = tot.h.spin ? t * 1.4 : 0.35 * Math.sin(t * 1.2);
    tot.h.scale.setScalar(
      1 + 0.12 * tot.k + (slow ? 0 : 0.05 * Math.max(0, 1 - (U.uB.value % 1) * 3)),
    );
    let n = 0;
    if (S.th && !S.over)
      mark(n++, 'p', S.th.p.x, 2.55 + 0.16 * Math.abs(Math.sin(t * 6)), S.th.p.z, 1.05);
    if (!S.over && !(S.th && S.th.first) && !S.first && S.intro <= 0) {
      const b = (i) => 2.42 + 0.1 * Math.sin(t * 3 + i);
      for (const q of quests) if (q.st === 0 && !S.q) mark(n++, '?', q.o.x, b(n), q.o.z);
      for (const h of helps)
        if (h.st === 0)
          mark(
            n++,
            '!',
            h.o.x + (h.o2 ? 0.4 : 0),
            b(n) - (h.h.m === 3 || h.h.m === 11 || h.h.m === 9 ? 0.8 : 0),
            h.o.z,
          );
      if (S.q && S.q.c) for (const p of S.q.c) if (!p.on) mark(n++, 'h', p.x, b(n), p.z, 0.58);
    }
    for (; n < xm.length; n++) if (xm[n]) xm[n].visible = false;
    const q = S.q;
    if (q && q.item) {
      const m = q.item;
      m.visible = true;
      if (q.d.k === 'bird') {
        m.position.set(q.ix, q.y || 2, q.iz);
        m.rotation.y = t * 1.6;
        m.rotation.z = 0.2 * Math.sin(q.v * 2);
      } else if (q.has) {
        m.position.set(me.x - c * 0.36 + s * 0.24, 1.06, me.z + s * 0.36 + c * 0.24);
        m.rotation.y = t;
      } else {
        m.position.set(q.ix, 0.35 + 0.12 * Math.sin(t * 3), q.iz);
        m.rotation.y = t * 1.8;
        m.scale.setScalar(1.7);
      }
      if (q.has) m.scale.setScalar(1);
    }
    Snd.far(
      S.talk && S.talk.tq
        ? 0
        : cl(Math.hypot(me.x, me.z - world.sz) / (world.H * 1.7) - 0.15, 0, 1),
    );
  }

  /* ---------- what's this song? ---------- */
  function quiz(cb) {
    const t = TUNES[Snd.cur],
      d = H.dlg;
    S.talk = { tq: 1 };
    S.qz = 0;
    H.quiz.hidden = true;
    H.act.hidden = true;
    act = null;
    let pts = 0;
    const four = (k) =>
        shuf([
          t[k],
          ...shuf([...new Set(TUNES.map((q) => q[k]))].filter((v) => v !== t[k])).slice(0, 3),
        ]),
      ask = (h, k, next) => {
        const a = el('div', 'hda two');
        four(k).forEach((o) => {
          const b = btn(esc(o), '', () => {
            if (a.done) return;
            a.done = 1;
            const ok = o === t[k];
            b.classList.add(ok ? 'ok' : 'no');
            [...a.children].forEach((e) => e.textContent === t[k] && e.classList.add('ok'));
            Snd.blip(ok ? [784, 1047, 1319] : [262, 196], 0.2);
            if (ok) pts += 2;
            setTimeout(() => S && next(ok), ok ? 620 : 1150);
          });
          a.append(b);
        });
        d.replaceChildren(el('p', 'hdr', h), a);
        d.hidden = false;
        a.firstChild.focus({ preventScroll: true });
      };
    let g1 = false;
    ask('What’s this song?', 0, (ok) => {
      g1 = ok;
      ask('And who wrote it?', 1, (ok2) => {
        if (ok) S.tn++;
        S.tl.push(t);
        d.replaceChildren(
          el(
            'p',
            'hdr',
            ok && ok2
              ? 'You’re good at this.'
              : ok || ok2
                ? 'Half right, which counts.'
                : 'It’s one of those you know when you hear it.',
          ),
          el('p', 'hds', `<b>${esc(t[0])}</b>${esc(t[1])}, ${t[2]}`),
          el('div', 'hdp', pts ? `+${pts} ${bro}` : 'No brownies'),
          btn('Back to the night', 'gb y', () => {
            d.hidden = true;
            S.talk = null;
            cv.focus({ preventScroll: true });
            if (pts) {
              pay(pts, vw / 2, vh * 0.55);
              if (!slow) pop(me.x, me.z, 20, 1.6, 5);
            }
            Snd.tune(nextTune());
            S.mt = 20;
            cb && cb(g1);
          }),
        );
        d.lastChild.focus({ preventScroll: true });
      });
    });
  }

  let rdy = false;
  Promise.all([FIG.ok, PNT.ok, PN2.ok]).then(() => {
    sheet();
    rdy = true;
  });
  self.GAMEX = {
    open(code) {
      if (!rdy) {
        Promise.all([FIG.ok, PNT.ok, PN2.ok]).then(() => {
          sheet();
          rdy = true;
          self.GAMEX.open(code);
        });
        return;
      }
      guest = code ? dec(code) : null;
      size();
      mode = 'title';
      last = 0;
      cancelAnimationFrame(raf);
      title();
      if (!self.GAMETEST) raf = requestAnimationFrame(loop);
    },
    close,
    _: {
      get S() {
        return S;
      },
      get me() {
        return me;
      },
      get friends() {
        return friends;
      },
      get helps() {
        return helps;
      },
      get world() {
        return world;
      },
      get crowd() {
        return crowd;
      },
      step,
      draw,
      begin,
      make,
      who,
      title,
      chat,
      end,
      card,
      useApp,
      tap,
      pop,
      goal,
      radar,
      bits,
      pic,
      quiz,
      take,
      offer,
      TUNES,
      Snd,
      QU,
      TO,
      shotG,
      get quests() {
        return quests;
      },
      get extra() {
        return extra;
      },
      shoot,
      mug,
      Person,
      climb,
      finish,
      V,
      rspec,
      enc,
      dec,
      set meS(s) {
        meS = s;
      },
      get mode() {
        return mode;
      },
      view,
      U,
      R3,
      size,
    },
  };
})();
