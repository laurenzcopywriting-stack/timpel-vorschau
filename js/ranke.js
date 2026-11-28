/* Eine Kletterrose rankt am rechten Seitenrand mit, während man liest.
   Gezeichnet aus Linien wie ein alter Pflanzenstich. Wie weit sie gewachsen ist,
   bestimmt allein das Scrollen: nach oben scrollen lässt sie wieder zurückgehen.
   Gegenläufig zur Seite: der Inhalt zieht nach oben, die Ranke wächst nach unten. */
(() => {
  const NS = 'http://www.w3.org/2000/svg';
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const breit = matchMedia('(min-width: 1200px)');
  let svg = null, stiel = null, teile = [], start = 0, hoehe = 0, tick = false;

  const el = (name, attrs) => { const e = document.createElementNS(NS, name); for (const k in attrs) e.setAttribute(k, attrs[k]); return e; };

  const f = (v) => v.toFixed(1);
  // Ein Fiederblättchen: zwei Bögen von der Basis zur Spitze, dazu die Mittelrippe
  const blaettchen = (x, y, winkel, l) => {
    const c = Math.cos(winkel), s = Math.sin(winkel), b = l * 0.42;
    const tx = x + c * l, ty = y + s * l;
    const mx = x + c * l * 0.5, my = y + s * l * 0.5;
    return `M${f(x)} ${f(y)} Q${f(mx - s * b)} ${f(my + c * b)} ${f(tx)} ${f(ty)} Q${f(mx + s * b)} ${f(my - c * b)} ${f(x)} ${f(y)} M${f(x)} ${f(y)} L${f(x + c * l * 0.85)} ${f(y + s * l * 0.85)}`;
  };
  // Ein Rosenblatt: Blattstiel mit Endblättchen und zwei Seitenblättchen
  const blatt = (x, y, seite, gross) => {
    const l = 20 * gross, w = seite > 0 ? 0.35 : Math.PI - 0.35;
    const ex = x + Math.cos(w) * l, ey = y + Math.sin(w) * l;
    let d = `M${f(x)} ${f(y)} L${f(ex)} ${f(ey)}`;
    d += ' ' + blaettchen(ex, ey, w, 13 * gross);
    const mx = x + Math.cos(w) * l * 0.55, my = y + Math.sin(w) * l * 0.55;
    d += ' ' + blaettchen(mx, my, w - 1.0, 10 * gross);
    d += ' ' + blaettchen(mx, my, w + 1.0, 10 * gross);
    return d;
  };
  // Eine offene Rose: fünf äußere Blütenblätter, ein Kelch innen, eine kleine Spirale in der Mitte
  const rose = (x, y, r) => {
    let d = '';
    for (let k = 0; k < 5; k++) {
      const a = -Math.PI / 2 + k * (Math.PI * 2 / 5) + 0.2;
      const a1 = a - 0.62, a2 = a + 0.62;
      const p1x = x + Math.cos(a1) * r * 0.55, p1y = y + Math.sin(a1) * r * 0.55;
      const p2x = x + Math.cos(a2) * r * 0.55, p2y = y + Math.sin(a2) * r * 0.55;
      const c1x = x + Math.cos(a - 0.38) * r * 1.35, c1y = y + Math.sin(a - 0.38) * r * 1.35;
      const c2x = x + Math.cos(a + 0.38) * r * 1.35, c2y = y + Math.sin(a + 0.38) * r * 1.35;
      d += ` M${f(p1x)} ${f(p1y)} C${f(c1x)} ${f(c1y)} ${f(c2x)} ${f(c2y)} ${f(p2x)} ${f(p2y)}`;
    }
    d += ` M${f(x - r * 0.5)} ${f(y + r * 0.1)} Q${f(x)} ${f(y - r * 0.75)} ${f(x + r * 0.5)} ${f(y + r * 0.1)} Q${f(x)} ${f(y + r * 0.45)} ${f(x - r * 0.5)} ${f(y + r * 0.1)}`;
    d += ` M${f(x)} ${f(y)}`;
    for (let i = 0; i < 16; i++) { const a = i * 0.7, rr = r * 0.05 + i * r * 0.018; d += ` L${f(x + Math.cos(a) * rr)} ${f(y + Math.sin(a) * rr * 0.8)}`; }
    return d;
  };
  // Eine Knospe: Tropfen mit zwei Kelchblättern
  const knospe = (x, y, r, seite) => {
    const tx = x + seite * r * 0.5, ty = y - r * 1.6;
    let d = `M${f(x)} ${f(y)} Q${f(x - r)} ${f(y - r * 0.6)} ${f(tx)} ${f(ty)} Q${f(x + r)} ${f(y - r * 0.6)} ${f(x)} ${f(y)}`;
    d += ` M${f(x)} ${f(y)} q${f(-r * 0.9)} ${f(-r * 0.3)} ${f(-r * 0.7)} ${f(-r * 1.1)} M${f(x)} ${f(y)} q${f(r * 0.9)} ${f(-r * 0.3)} ${f(r * 0.7)} ${f(-r * 1.1)}`;
    return d;
  };
  // Ein Stachel
  const stachel = (x, y, seite) => `M${f(x)} ${f(y - 3)} L${f(x + seite * 5)} ${f(y + 1)} L${f(x)} ${f(y + 2)}`;

  function bauen() {
    if (svg) svg.remove();
    teile = [];
    if (!breit.matches) { svg = null; return; }
    const kopf = document.querySelector('.site-head');
    const fuss = document.querySelector('.site-foot');
    start = kopf ? kopf.getBoundingClientRect().bottom + scrollY + 40 : 120;
    const ende = fuss ? fuss.getBoundingClientRect().top + scrollY - 60 : document.documentElement.scrollHeight - 200;
    hoehe = Math.max(400, ende - start);
    const rand = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--margin')) || 72;
    const w = Math.max(48, Math.min(rand, 88));
    svg = el('svg', { class: 'ranke', 'aria-hidden': 'true', focusable: 'false', width: w, height: hoehe, viewBox: `0 0 ${w} ${hoehe}` });
    svg.style.top = `${start}px`;
    svg.style.width = `${w}px`;

    // Der Stiel: sanfte Wellen nach unten
    const mitte = w * 0.5, ausschlag = w * 0.2, schritt = 90;
    const xBei = (y) => mitte + Math.sin(y / 260) * ausschlag + Math.sin(y / 97) * ausschlag * 0.25;
    let d = `M${xBei(0).toFixed(1)} 0`;
    for (let y = schritt; y <= hoehe; y += schritt) {
      const ym = y - schritt / 2;
      d += ` Q${xBei(ym).toFixed(1)} ${ym} ${xBei(y).toFixed(1)} ${y}`;
    }
    stiel = el('path', { d, class: 'ranke__stiel', pathLength: 1 });
    svg.append(stiel);

    // Blätter wechselständig, Stacheln dazwischen, alle 600 px eine Rose, dazwischen Knospen
    const teil = (y, d, klasse) => { const p = el('path', { d, class: klasse, pathLength: 1 }); svg.append(p); teile.push({ y, el: p }); };
    let seite = 1;
    for (let y = 80; y < hoehe - 30; y += 130) {
      teil(y, blatt(xBei(y), y, seite, 1 + ((y / 130) % 3) * 0.1), 'ranke__blatt');
      teil(y + 55, stachel(xBei(y + 55), y + 55, -seite), 'ranke__blatt');
      seite = -seite;
    }
    for (let y = 340, n = 0; y < hoehe - 60; y += 300, n++) {
      const s = n % 2 ? -1 : 1, x = xBei(y) + s * w * 0.2;
      // kurzer Blütenstiel vom Haupttrieb
      teil(y, `M${f(xBei(y + 24))} ${y + 24} Q${f(x)} ${y + 20} ${f(x)} ${y}`, 'ranke__blatt');
      if (n % 2) teil(y, knospe(x, y, Math.min(7, w * 0.1), s), 'ranke__rose');
      else teil(y, rose(x, y - 4, Math.min(15, w * 0.2)), 'ranke__rose');
    }
    document.body.append(svg);
    zeichnen();
  }

  function zeichnen() {
    tick = false;
    if (!svg) return;
    // Die Spitze wächst bis drei Viertel in den Bildschirm hinein
    const g = reduce ? hoehe : Math.min(hoehe, Math.max(0, scrollY + innerHeight * 0.75 - start));
    stiel.style.strokeDashoffset = (1 - g / hoehe).toFixed(4);
    for (const t of teile) {
      const k = Math.min(1, Math.max(0, (g - t.y) / 90)); // jedes Teil entfaltet sich auf 90 px
      t.el.style.strokeDashoffset = (1 - k).toFixed(3);
    }
  }

  const neu = () => { clearTimeout(neu.t); neu.t = setTimeout(bauen, 150); };
  addEventListener('scroll', () => { if (!tick) { tick = true; requestAnimationFrame(zeichnen); } }, { passive: true });
  addEventListener('resize', neu);
  breit.addEventListener('change', bauen);
  // Bilder laden nach und verschieben die Seitenhöhe: danach neu vermessen
  addEventListener('load', bauen);
  if (document.readyState !== 'loading') bauen(); else document.addEventListener('DOMContentLoaded', bauen);
})();
