/* =====================================================================
   SHC Connect — Announcement image generator
   One design (based on the Babak SHC "PUBLIC ADVISORY" style), three layouts:
     • announcement — headline box, details with icons, text, optional photo
     • notice       — "THERE WILL BE NO …" services with crossed-out icons
     • schedule     — weekly doctor's schedule table
   Canvas size 1536 × 1024.
   ===================================================================== */
(function () {
  const W = 1536, H = 1024;
  const FONT = "Montserrat, 'Arial Black', Arial, sans-serif";

  const THEMES = {
    blue:   { name: "Blue",         main: "#174a8b", ink: "#163d73", soft: "#5b7bb0", off: "#c0392b" },
    green:  { name: "Green",        main: "#0f7b5f", ink: "#0b5a46", soft: "#4f9a85", off: "#c0392b" },
    red:    { name: "Red (urgent)", main: "#b3261e", ink: "#8c1d17", soft: "#c4615b", off: "#8c1d17" },
    orange: { name: "Orange",       main: "#c25e00", ink: "#8f4500", soft: "#cf8a48", off: "#b3261e" },
    purple: { name: "Purple",       main: "#5b3a9e", ink: "#432a78", soft: "#8a72c0", off: "#c0392b" },
    xmas:    { name: "Christmas",  main: "#a51d2d", ink: "#7a1420", soft: "#c9606b", off: "#7a1420", accent: "#1e6b3a" },
    newyear: { name: "New Year",   main: "#0f2a4a", ink: "#0f2a4a", soft: "#5b7bb0", off: "#b3261e", accent: "#c9971f" },
    pink:   { name: "Pink",         main: "#c2185b", ink: "#8e1245", soft: "#d06a92", off: "#8e1245" },
  };

  /* ---------- icons: f = main color, b = detail color ---------- */
  const svg = (vb, body) => `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${body}</svg>`;
  const ICONS = {
    megaphone: (f, b) => svg("0 0 260 200", `
      <path d="M40 78 L118 78 L200 28 L200 172 L118 122 L40 122 Z" fill="${f}" stroke="${f}" stroke-width="14" stroke-linejoin="round"/>
      <rect x="18" y="80" width="30" height="40" rx="8" fill="${f}"/>
      <path d="M64 124 L80 186 L112 180 L100 126 Z" fill="${f}"/>
      <ellipse cx="204" cy="100" rx="14" ry="74" fill="${b}" stroke="${f}" stroke-width="12"/>
      <path d="M224 54 L250 30 M232 100 L258 100 M224 146 L250 170" stroke="${f}" stroke-width="12" stroke-linecap="round"/>`),
    doctor: (f, b) => svg("0 0 100 100", `
      <circle cx="50" cy="27" r="17" fill="${f}"/>
      <path d="M16 96 C16 68 30 52 50 52 C70 52 84 68 84 96 Z" fill="${f}"/>
      <path d="M38 55 C34 68 34 80 44 84" stroke="${b}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M62 55 C66 66 66 74 60 80" stroke="${b}" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <circle cx="59" cy="82" r="5" fill="none" stroke="${b}" stroke-width="3.5"/>
      <path d="M36 56 L50 70 L64 56" stroke="${b}" stroke-width="3" fill="none"/>`),
    dog: (f, b) => svg("0 0 100 100", `
      <path d="M20 98 C20 82 22 70 26 60 C28 50 28 42 32 32 L38 6 L48 26 C52 26 56 27 60 30 L68 38 L88 46 C92 47 95 50 95 53 C95 57 92 59 88 59 L74 61 C70 66 66 69 60 72 C57 80 56 90 57 98 Z" fill="${f}"/>
      <circle cx="58" cy="41" r="3.4" fill="${b}"/>
      <path d="M76 60 C79 64 84 64 88 61" stroke="${b}" stroke-width="2.2" fill="none"/>`),
    syringe: (f, b) => svg("0 0 100 100", `
      <g transform="rotate(45 50 50)">
        <rect x="40" y="22" width="20" height="46" rx="3" fill="${f}"/>
        <rect x="34" y="18" width="32" height="7" rx="2" fill="${f}"/>
        <rect x="46" y="4" width="8" height="16" fill="${f}"/>
        <rect x="36" y="2" width="28" height="6" rx="2" fill="${f}"/>
        <rect x="48" y="68" width="4" height="26" fill="${f}"/>
        <path d="M44 34 H52 M44 44 H52 M44 54 H52" stroke="${b}" stroke-width="3"/>
      </g>`),
    tooth: (f) => svg("0 0 100 100", `
      <path d="M30 14 C18 14 12 28 14 42 C16 56 24 60 26 76 C28 94 36 96 40 84 C43 74 44 64 50 64 C56 64 57 74 60 84 C64 96 72 94 74 76 C76 60 84 56 86 42 C88 28 82 14 70 14 C61 14 57 21 50 21 C43 21 39 14 30 14 Z" fill="${f}"/>`),
    lab: (f, b) => svg("0 0 100 100", `
      <path d="M38 8 H62 V16 H58 V40 L84 84 C88 91 83 96 76 96 H24 C17 96 12 91 16 84 L42 40 V16 H38 Z" fill="${f}"/>
      <path d="M30 70 H70" stroke="${b}" stroke-width="4"/>
      <circle cx="44" cy="82" r="4" fill="${b}"/><circle cx="58" cy="78" r="3" fill="${b}"/>`),
    baby: (f, b) => svg("0 0 100 100", `
      <circle cx="50" cy="34" r="24" fill="${f}"/>
      <path d="M22 96 C22 72 34 60 50 60 C66 60 78 72 78 96 Z" fill="${f}"/>
      <circle cx="42" cy="34" r="3" fill="${b}"/><circle cx="58" cy="34" r="3" fill="${b}"/>
      <path d="M43 44 Q50 50 57 44" stroke="${b}" stroke-width="3" fill="none" stroke-linecap="round"/>`),
    pill: (f, b) => svg("0 0 100 100", `
      <g transform="rotate(-40 50 50)">
        <rect x="18" y="34" width="64" height="32" rx="16" fill="${f}"/>
        <path d="M50 37 H66 A13 13 0 0 1 66 63 H50 Z" fill="${b}"/>
      </g>`),
    calendar: (f, b) => svg("0 0 100 100", `
      <rect x="12" y="20" width="76" height="70" rx="9" fill="${f}"/>
      <rect x="20" y="42" width="60" height="40" rx="3" fill="${b}"/>
      <rect x="26" y="8" width="9" height="22" rx="4" fill="${f}" stroke="${b}" stroke-width="3"/>
      <rect x="65" y="8" width="9" height="22" rx="4" fill="${f}" stroke="${b}" stroke-width="3"/>
      <g fill="${f}"><rect x="26" y="49" width="12" height="10" rx="2"/><rect x="44" y="49" width="12" height="10" rx="2"/>
      <rect x="62" y="49" width="12" height="10" rx="2"/><rect x="26" y="65" width="12" height="10" rx="2"/><rect x="44" y="65" width="12" height="10" rx="2"/></g>`),
    clock: (f, b) => svg("0 0 100 100", `
      <circle cx="50" cy="50" r="42" fill="${f}"/><circle cx="50" cy="50" r="32" fill="${b}"/>
      <path d="M50 28 V50 L65 60" stroke="${f}" stroke-width="7" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
    pin: (f, b) => svg("0 0 100 100", `
      <path d="M50 94 C50 94 20 60 20 40 C20 22 33 10 50 10 C67 10 80 22 80 40 C80 60 50 94 50 94 Z" fill="${f}"/>
      <circle cx="50" cy="40" r="12" fill="${b}"/>`),
    people: (f) => svg("0 0 100 100", `
      <circle cx="36" cy="32" r="14" fill="${f}"/>
      <path d="M10 86 C10 62 22 52 36 52 C50 52 62 62 62 86 Z" fill="${f}"/>
      <circle cx="68" cy="36" r="12" fill="${f}"/>
      <path d="M60 54 C62 53 65 52 68 52 C82 52 92 62 92 84 H66 C66 70 64 60 60 54 Z" fill="${f}"/>`),
    clipboard: (f, b) => svg("0 0 100 100", `
      <rect x="18" y="16" width="64" height="78" rx="8" fill="${f}"/>
      <rect x="35" y="7" width="30" height="17" rx="5" fill="${f}" stroke="${b}" stroke-width="4"/>
      <path d="M31 44 H69 M31 59 H69 M31 74 H55" stroke="${b}" stroke-width="6" stroke-linecap="round"/>`),
    info: (f, b) => svg("0 0 100 100", `
      <circle cx="50" cy="50" r="42" fill="${f}"/>
      <circle cx="50" cy="29" r="7" fill="${b}"/><rect x="43" y="42" width="14" height="36" rx="4" fill="${b}"/>`),
    heart: (f, b) => svg("0 0 100 100", `
      <path d="M50 90 C20 68 8 52 8 34 C8 20 19 10 32 10 C40 10 46 14 50 20 C54 14 60 10 68 10 C81 10 92 20 92 34 C92 52 80 68 50 90 Z" fill="${f}"/>
      <path d="M24 46 H39 L45 33 L54 60 L60 46 H76" stroke="${b}" stroke-width="5" fill="none" stroke-linejoin="round" stroke-linecap="round"/>`),
    tree: (f, b) => svg("0 0 100 100", `
      <path d="M50 8 L60 26 L54 26 L68 46 L60 46 L78 70 L22 70 L40 46 L32 46 L46 26 L40 26 Z" fill="${f}"/>
      <rect x="44" y="70" width="12" height="16" fill="${f}"/>
      <circle cx="44" cy="40" r="3" fill="${b}"/><circle cx="58" cy="54" r="3" fill="${b}"/><circle cx="42" cy="62" r="3" fill="${b}"/>`),
    firework: (f) => svg("0 0 100 100", `
      <g stroke="${f}" stroke-width="6" stroke-linecap="round">
      <path d="M50 10 V30 M50 70 V90 M10 50 H30 M70 50 H90 M22 22 L36 36 M64 64 L78 78 M78 22 L64 36 M36 64 L22 78"/></g>
      <circle cx="50" cy="50" r="8" fill="${f}"/>`),
    plate: (f, b) => svg("0 0 100 100", `
      <circle cx="50" cy="52" r="38" fill="${f}"/><circle cx="50" cy="52" r="26" fill="${b}"/>
      <path d="M50 30 A22 22 0 0 1 72 52 L50 52 Z" fill="${f}" opacity=".55"/>`),
    shield: (f, b) => svg("0 0 100 100", `
      <path d="M50 6 L86 20 V48 C86 72 70 88 50 96 C30 88 14 72 14 48 V20 Z" fill="${f}"/>
      <path d="M33 52 L45 64 L68 38" stroke="${b}" stroke-width="8" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`),
    bell: (f) => svg("0 0 100 100", `
      <path d="M50 8 C33 8 23 21 23 38 V58 L12 74 H88 L77 58 V38 C77 21 67 8 50 8 Z" fill="${f}"/>
      <circle cx="50" cy="84" r="10" fill="${f}"/>`),
    phone: (f) => svg("0 0 100 100", `
      <path d="M30 14 L42 34 L34 44 C40 56 46 62 58 68 L68 60 L88 72 L82 86 C80 90 74 92 70 90 C42 80 22 60 12 32 C10 28 12 22 16 20 Z" fill="${f}"/>`),
    email: (f) => svg("0 0 100 100", `
      <rect x="16" y="28" width="68" height="46" rx="6" fill="none" stroke="${f}" stroke-width="8"/>
      <path d="M18 32 L50 56 L82 32" stroke="${f}" stroke-width="8" fill="none" stroke-linejoin="round"/>`),
  };
  const ICON_CHOICES = [
    ["calendar", "📅 Date"], ["clock", "⏰ Time"], ["pin", "📍 Place"], ["people", "👥 People"],
    ["clipboard", "📋 Requirements"], ["info", "ℹ️ Info"], ["phone", "📞 Phone"],
    ["doctor", "🩺 Doctor"], ["syringe", "💉 Vaccine"], ["baby", "👶 Child / Maternal"], ["dog", "🐕 Animal bite"],
    ["tooth", "🦷 Dental"], ["lab", "🧪 Laboratory"], ["pill", "💊 Medicine"], ["heart", "❤️ Health"],
    ["bell", "🔔 Reminder"], ["megaphone", "📢 Megaphone"],
    ["plate", "🍽️ Healthy food"], ["shield", "🛡️ Safety"], ["tree", "🎄 Christmas tree"], ["firework", "🎆 Fireworks"],
  ];
  const EMOJI = { calendar: "📅", clock: "⏰", pin: "📍", people: "👥", clipboard: "📋", info: "ℹ️", phone: "📞",
    doctor: "🩺", syringe: "💉", baby: "👶", dog: "🐕", tooth: "🦷", lab: "🧪", pill: "💊", heart: "❤️", bell: "🔔", megaphone: "📢", plate: "🍽️", shield: "🛡️", tree: "🎄", firework: "🎆" };

  const cache = {};
  function loadIcon(name, f, b = "#fff") {
    if (!name || !ICONS[name]) return Promise.resolve(null);
    const key = `${name}|${f}|${b}`;
    if (!cache[key]) {
      cache[key] = new Promise((resolve) => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(ICONS[name](f, b));
      });
    }
    return cache[key];
  }

  /* ---------- drawing helpers ---------- */
  function rr(ctx, x, y, w, h, r) {
    r = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  const font = (weight, size, italic = false) => `${italic ? "italic " : ""}${weight} ${size}px ${FONT}`;
  function fit(ctx, text, maxW, size, weight, italic = false, min = 16) {
    let s = size;
    ctx.font = font(weight, s, italic);
    while (s > min && ctx.measureText(text).width > maxW) { s -= 2; ctx.font = font(weight, s, italic); }
    return s;
  }
  function wrap(ctx, text, maxW) {
    const out = [];
    for (const para of String(text).split("\n")) {
      const words = para.split(/\s+/).filter(Boolean);
      let line = "";
      for (const w of words) {
        const t = line ? line + " " + w : w;
        if (ctx.measureText(t).width > maxW && line) { out.push(line); line = w; } else line = t;
      }
      if (line) out.push(line);
    }
    return out;
  }
  function fitBlock(ctx, text, maxW, maxH, size, weight, maxLines, lh = 1.12, italic = false, min = 16) {
    let s = size, lines;
    for (;;) {
      ctx.font = font(weight, s, italic);
      lines = wrap(ctx, text, maxW);
      const tooWide = lines.some((l) => ctx.measureText(l).width > maxW);
      if ((lines.length <= maxLines && lines.length * s * lh <= maxH && !tooWide) || s <= min) break;
      s -= 2;
    }
    // Balance lines so one word doesn't sit alone on the last line
    if (lines.length > 1 && !String(text).includes("\n")) {
      let w = maxW;
      while (w > 100 && wrap(ctx, text, w - 10).length === lines.length) w -= 10;
      lines = wrap(ctx, text, w);
    }
    return { size: s, lines, lh: s * lh };
  }
  function centered(ctx, text, cx, y) { ctx.textAlign = "center"; ctx.fillText(text, cx, y); }
  function drawBlock(ctx, blk, weight, cx, top, italic = false) {
    ctx.font = font(weight, blk.size, italic);
    let ly = top + blk.size * 0.92;
    for (const l of blk.lines) { centered(ctx, l, cx, ly); ly += blk.lh; }
  }

  async function loadFonts() {
    try {
      await Promise.all(["600", "700", "800", "900"].map((w) => document.fonts.load(`${w} 40px Montserrat`))
        .concat(document.fonts.load("italic 700 40px Montserrat")));
    } catch { /* fallback fonts */ }
  }

  /* ---------- shared parts ---------- */
  async function drawHeader(ctx, d, T) {
    const name = d.topIcon || "megaphone";
    const ic = await loadIcon(name, T.main, "#fff");
    if (ic) {
      if (name === "megaphone") ctx.drawImage(ic, 30, 14, 280, 215);
      else ctx.drawImage(ic, 92, 10, 164, 164);
    }
    const title = (d.title || "ANNOUNCEMENT").toUpperCase();
    ctx.fillStyle = T.main;
    rr(ctx, 330, 20, 1012, 124, 36);
    ctx.fill();
    ctx.fillStyle = "#fff";
    fit(ctx, title, 940, 96, 900);
    centered(ctx, title, 836, 116);
    ctx.strokeStyle = T.main;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(330, 160); ctx.lineTo(1420, 160); ctx.stroke();
  }

  /** Draws closing lines + footer. Returns the lowest y that content may use. */
  async function drawFooter(ctx, d, T) {
    const closing = [d.closing1, d.closing2].map((s) => (s || "").trim()).filter(Boolean);
    ctx.fillStyle = T.main;
    closing.forEach((line, i) => {
      const y = 832 - (closing.length - 1 - i) * 48;
      fit(ctx, line, 1380, 40, 700, true);
      centered(ctx, line, 768, y);
    });
    const limit = closing.length === 2 ? 742 : closing.length === 1 ? 790 : 834;

    const fy = 848, fh = 68;
    ctx.fillStyle = T.main;
    ctx.fillRect(0, fy, W, fh);
    const [iE, iP, iA] = await Promise.all([loadIcon("email", T.main), loadIcon("phone", T.main), loadIcon("pin", T.main)]);
    const items = [[iE, d.email], [iP, d.phone], [iA, d.address]].filter((x) => x[1]);
    if (items.length) {
      const colW = W / items.length;
      items.forEach(([ic, text], i) => {
        const x0 = i * colW;
        if (i > 0) {
          ctx.strokeStyle = "#fff"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(x0, fy + 12); ctx.lineTo(x0, fy + fh - 12); ctx.stroke();
        }
        const s = fit(ctx, text, colW - 120, 30, 600);
        ctx.font = font(600, s);
        const tw = ctx.measureText(text).width;
        const start = x0 + (colW - (tw + 70)) / 2;
        ctx.fillStyle = "#fff";
        ctx.beginPath(); ctx.arc(start + 24, fy + fh / 2, 25, 0, Math.PI * 2); ctx.fill();
        if (ic) ctx.drawImage(ic, start + 6, fy + fh / 2 - 18, 36, 36);
        ctx.textAlign = "left";
        ctx.fillText(text, start + 70, fy + fh / 2 + s * 0.36);
      });
    }
    const center = (d.center || "").toUpperCase();
    if (center) {
      ctx.fillStyle = T.ink;
      const cs = fit(ctx, center, 1000, 44, 900);
      ctx.font = font(900, cs);
      const cw = ctx.measureText(center).width;
      centered(ctx, center, 768, 968);
      ctx.strokeStyle = T.main; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(48, 954); ctx.lineTo(768 - cw / 2 - 24, 954); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(768 + cw / 2 + 24, 954); ctx.lineTo(W - 48, 954); ctx.stroke();
    }
    if (d.tagline) {
      ctx.fillStyle = T.ink;
      fit(ctx, d.tagline, 900, 34, 700, true);
      centered(ctx, d.tagline, 768, 1008);
    }
    return limit;
  }

  /** Where content starts when there is no opening line (clears the top icon) */
  const startY = (d) => ((d.topIcon || "megaphone") === "megaphone" ? 236 : 186);

  /** Colored box with 1–3 lines of white text. Returns its bottom y. */
  function drawBanner(ctx, T, lines, top) {
    lines = lines.filter((l) => l && l.text);
    if (!lines.length) return top;
    let h = 26;
    const sized = lines.map((l) => {
      const s = fit(ctx, l.text, 1420, l.size, l.weight || 800);
      h += s * 1.12;
      return { ...l, s };
    });
    h += 8;
    ctx.fillStyle = T.main;
    rr(ctx, 20, top, 1496, h, 34);
    ctx.fill();
    ctx.fillStyle = "#fff";
    let y = top + 18;
    for (const l of sized) {
      ctx.font = font(l.weight || 800, l.s);
      y += l.s * 0.95;
      centered(ctx, l.text, 768, y);
      y += l.s * 0.17;
    }
    return top + h;
  }

  /* ---------- layout: NOTICE ("THERE WILL BE NO …") ---------- */
  async function drawNotice(ctx, d, T, limit) {
    ctx.fillStyle = T.ink;
    if (d.intro) { fit(ctx, d.intro, 1100, 50, 700); centered(ctx, d.intro, 768, 213); }
    let y = drawBanner(ctx, T, [
      { text: d.dateLine, size: 54, weight: 800 },
      { text: (d.headline || "").toUpperCase(), size: 66, weight: 900 },
    ], 228) + 16;

    const services = (d.services || []).filter((s) => s && s.label && s.label.trim()).slice(0, 3);
    const icons = await Promise.all(services.map((s) => loadIcon(s.icon, T.main, "#fff")));
    if (services.length) {
      const n = services.length, gap = 64, left = 30, right = 1506;
      const bw = (right - left - gap * (n - 1)) / n, bh = 220;
      services.forEach((s, i) => {
        const bx = left + i * (bw + gap);
        ctx.strokeStyle = T.main; ctx.lineWidth = 4;
        rr(ctx, bx, y, bw, bh, 26); ctx.stroke();
        if (i > 0) {
          ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(bx - gap / 2, y + 2); ctx.lineTo(bx - gap / 2, y + bh - 2); ctx.stroke();
        }
        const r = n === 3 ? 66 : 96;
        const cx = bx + 26 + r, cy = y + bh / 2;
        if (icons[i]) ctx.drawImage(icons[i], cx - r * 0.76, cy - r * 0.72, r * 1.52, r * 1.52);
        ctx.lineWidth = n === 3 ? 10 : 12;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
        const k = r * 0.707;
        ctx.strokeStyle = "#fff"; ctx.lineWidth = n === 3 ? 18 : 20;
        ctx.beginPath(); ctx.moveTo(cx - k, cy - k); ctx.lineTo(cx + k, cy + k); ctx.stroke();
        ctx.strokeStyle = T.main; ctx.lineWidth = n === 3 ? 10 : 12;
        ctx.beginPath(); ctx.moveTo(cx - k, cy - k); ctx.lineTo(cx + k, cy + k); ctx.stroke();
        const tx = cx + r + (n === 3 ? 10 : 18), tw = bx + bw - (n === 3 ? 14 : 22) - tx;
        ctx.fillStyle = T.ink;
        const blk = fitBlock(ctx, s.label.toUpperCase(), tw, bh - 30, n === 3 ? 46 : 60, 800, 4, 1.08);
        drawBlock(ctx, blk, 800, tx + tw / 2, cy - (blk.lines.length * blk.lh) / 2);
      });
      y += bh + 20;
    }
    if (d.reason) {
      ctx.fillStyle = T.ink;
      const blk = fitBlock(ctx, d.reason, 1320, limit - y, 54, 800, 3, 1.14);
      const free = limit - y - blk.lines.length * blk.lh;
      drawBlock(ctx, blk, 800, 768, y + Math.max(0, free / 2));
    }
  }

  /* ---------- layout: ANNOUNCEMENT (general) ---------- */
  async function drawAnnouncement(ctx, d, T, limit) {
    let y = startY(d);
    ctx.fillStyle = T.ink;
    if (d.intro) { fit(ctx, d.intro, 1100, 50, 700); centered(ctx, d.intro, 768, 213); y = 228; }

    if (d.main && d.main.trim()) {
      const blk = fitBlock(ctx, d.main.toUpperCase(), 1420, 200, 64, 900, 3, 1.1, false, 30);
      y = drawBanner(ctx, T, blk.lines.map((t) => ({ text: t, size: blk.size, weight: 900 })), y);
    }
    y += 18;

    const details = (d.details || []).filter((x) => x && (x.value || "").trim()).slice(0, 6);
    const photo = d.photo || null;
    const icons = await Promise.all(details.map((x) => loadIcon(x.icon, "#fff", T.main)));
    const bodyText = (d.body || "").trim();
    const area = limit - y;
    const cols = photo ? 1 : details.length >= 3 ? 2 : 1;
    const rows = Math.ceil(details.length / cols);

    // Shrink detail cards until everything fits
    let ch = 112, body = null, regionH = 0;
    for (;;) {
      const detH = rows ? rows * ch + (rows - 1) * 14 : 0;
      regionH = photo ? Math.max(detH, 300) : detH;
      const room = area - regionH - (regionH ? 18 : 0);
      body = bodyText ? fitBlock(ctx, bodyText, 1360, Math.max(room, 40), 46, 700, 4, 1.18, false, 22) : null;
      const bodyH = body ? body.lines.length * body.lh : 0;
      if (regionH + bodyH + (regionH && bodyH ? 18 : 0) <= area || ch <= 70) break;
      ch -= 6;
    }
    const detH = rows ? rows * ch + (rows - 1) * 14 : 0;
    const bodyH = body ? body.lines.length * body.lh : 0;
    if (photo) regionH = Math.max(detH, Math.min(area - bodyH - (bodyH ? 18 : 0), 400));
    const blocks = (regionH ? 1 : 0) + (bodyH ? 1 : 0);
    const gap = blocks ? Math.max(0, area - regionH - bodyH) / (blocks + 1) : 0;
    y += gap;

    if (regionH) {
      const regionTop = y;
      const detW = photo ? 820 : cols === 2 ? 738 : 1100;
      const detX0 = photo ? 30 : cols === 2 ? 20 : (W - 1100) / 2;
      const detTop = regionTop + (regionH - detH) / 2;
      details.forEach((x, i) => {
        const c = i % cols, r = Math.floor(i / cols);
        const bx = detX0 + c * (detW + 20), by = detTop + r * (ch + 14);
        ctx.strokeStyle = T.main; ctx.lineWidth = 3;
        rr(ctx, bx, by, detW, ch, 22); ctx.stroke();
        const rad = ch * 0.36, cx = bx + 18 + rad, cy = by + ch / 2;
        ctx.fillStyle = T.main;
        ctx.beginPath(); ctx.arc(cx, cy, rad, 0, Math.PI * 2); ctx.fill();
        if (icons[i]) ctx.drawImage(icons[i], cx - rad * 0.62, cy - rad * 0.62, rad * 1.24, rad * 1.24);
        const tx = cx + rad + 20, tw = bx + detW - 20 - tx;
        ctx.textAlign = "left";
        if (x.label) {
          ctx.fillStyle = T.soft;
          ctx.font = font(700, Math.round(ch * 0.2));
          ctx.fillText(x.label.toUpperCase(), tx, by + ch * 0.4);
          ctx.fillStyle = T.ink;
          const vs = fit(ctx, x.value, tw, Math.round(ch * 0.34), 800, false, 16);
          ctx.font = font(800, vs);
          ctx.fillText(x.value, tx, by + ch * 0.78);
        } else {
          ctx.fillStyle = T.ink;
          const blk = fitBlock(ctx, x.value, tw, ch - 16, Math.round(ch * 0.34), 800, 2, 1.1);
          ctx.font = font(800, blk.size);
          let ly = cy - (blk.lines.length * blk.lh) / 2 + blk.size * 0.9;
          for (const l of blk.lines) { ctx.fillText(l, tx, ly); ly += blk.lh; }
        }
      });
      if (photo) {
        const px = details.length ? 880 : 268, pw = details.length ? 626 : 1000;
        const ph = regionH, py = regionTop;
        ctx.save();
        rr(ctx, px, py, pw, ph, 24); ctx.clip();
        const sc = Math.max(pw / photo.width, ph / photo.height);
        const iw = photo.width * sc, ih = photo.height * sc;
        ctx.drawImage(photo, px + (pw - iw) / 2, py + (ph - ih) / 2, iw, ih);
        ctx.restore();
        ctx.strokeStyle = T.main; ctx.lineWidth = 5;
        rr(ctx, px, py, pw, ph, 24); ctx.stroke();
      }
      y = regionTop + regionH + gap;
    }
    if (body) {
      ctx.fillStyle = T.ink;
      drawBlock(ctx, body, 700, 768, y);
    }
  }

  /* ---------- layout: DOCTOR'S SCHEDULE ---------- */
  async function drawSchedule(ctx, d, T, limit) {
    let y = startY(d);
    ctx.fillStyle = T.ink;
    if (d.intro) { fit(ctx, d.intro, 1100, 50, 700); centered(ctx, d.intro, 768, 213); y = 228; }
    y = drawBanner(ctx, T, [{ text: (d.range || "").toUpperCase(), size: 58, weight: 900 }], y) + 18;

    const rows = (d.rows || []).filter((r) => r.items && r.items.length);
    if (!rows.length) {
      ctx.fillStyle = T.ink;
      fit(ctx, "No doctor scheduled this week.", 1300, 52, 800);
      centered(ctx, "No doctor scheduled this week.", 768, (y + limit) / 2);
      return;
    }
    const gap = 12;
    const rowH = Math.min(118, (limit - y - gap * (rows.length - 1)) / rows.length);
    const totalH = rows.length * rowH + gap * (rows.length - 1);
    y += Math.max(0, (limit - y - totalH) / 2);
    for (const r of rows) {
      ctx.fillStyle = T.main;
      rr(ctx, 30, y, 330, rowH, 20); ctx.fill();
      ctx.fillStyle = "#fff";
      const ds = fit(ctx, r.day.toUpperCase(), 300, Math.min(44, rowH * 0.42), 900);
      ctx.font = font(900, ds);
      const dateSize = Math.round(Math.min(28, rowH * 0.26));
      if (r.date) {
        centered(ctx, r.day.toUpperCase(), 195, y + rowH / 2 - 2);
        ctx.font = font(700, dateSize);
        centered(ctx, r.date, 195, y + rowH / 2 + dateSize + 4);
      } else {
        centered(ctx, r.day.toUpperCase(), 195, y + rowH / 2 + ds * 0.36);
      }
      ctx.strokeStyle = T.main; ctx.lineWidth = 3;
      rr(ctx, 380, y, 1126, rowH, 20); ctx.stroke();
      const n = r.items.length;
      let s = Math.min(36, (rowH - 16) / (n * 1.15));
      ctx.font = font(800, s);
      const widest = () => Math.max(...r.items.map((it) => ctx.measureText(it.text).width));
      while (s > 14 && widest() > 1080) { s -= 1; ctx.font = font(800, s); }
      let ly = y + rowH / 2 - (n * s * 1.15) / 2 + s * 0.92;
      ctx.textAlign = "left";
      for (const it of r.items) {
        ctx.fillStyle = it.off ? T.off : T.ink;
        ctx.fillText(it.text, 404, ly);
        ly += s * 1.15;
      }
      y += rowH + gap;
    }
  }

  /* ---------- layout: COUNTDOWN ---------- */
  async function drawCountdown(ctx, d, T, limit) {
    const top = 186, h = limit - top, x = 30, w = 560;
    const A = T.accent || T.soft;
    // decorative dots on the number block
    ctx.fillStyle = T.main;
    rr(ctx, x, top, w, h, 30); ctx.fill();
    ctx.save(); rr(ctx, x, top, w, h, 30); ctx.clip();
    ctx.fillStyle = "rgba(255,255,255,0.10)";
    for (let i = 0; i < 26; i++) { const cx = x + ((i * 97) % w), cy = top + ((i * 53) % h); ctx.beginPath(); ctx.arc(cx, cy, 4 + (i % 4) * 3, 0, 7); ctx.fill(); }
    ctx.fillStyle = A; ctx.fillRect(x, top + h - 18, w, 18);
    ctx.restore();
    ctx.fillStyle = "#fff";
    if (d.days > 0) {
      ctx.font = font(900, 300); centered(ctx, String(d.days), x + w / 2, top + 300);
      fit(ctx, d.days === 1 ? "DAY TO GO" : "DAYS TO GO", w - 60, 56, 900); centered(ctx, d.days === 1 ? "DAY TO GO" : "DAYS TO GO", x + w / 2, top + 380);
      fit(ctx, d.until, w - 60, 38, 700); centered(ctx, d.until, x + w / 2, top + 438);
      ctx.font = font(600, 28); centered(ctx, d.eventDate, x + w / 2, top + 490);
    } else {
      const blk = fitBlock(ctx, d.greeting.toUpperCase(), w - 70, h - 120, 92, 900, 3, 1.05);
      drawBlock(ctx, blk, 900, x + w / 2, top + (h - blk.lines.length * blk.lh) / 2 - 20);
      ctx.font = font(600, 28); centered(ctx, d.eventDate, x + w / 2, top + h - 50);
    }
    // tip side
    const tx = 630, tw = 1506 - tx;
    const ic = await loadIcon(d.tipIcon, "#fff", T.main);
    ctx.fillStyle = T.main; ctx.beginPath(); ctx.arc(tx + 46, top + 52, 46, 0, 7); ctx.fill();
    if (ic) ctx.drawImage(ic, tx + 16, top + 22, 60, 60);
    ctx.textAlign = "left";
    ctx.fillStyle = T.soft; ctx.font = font(800, 28); ctx.fillText(d.tipLabel.toUpperCase(), tx + 112, top + 44);
    ctx.fillStyle = T.ink;
    const tb = fitBlock(ctx, d.tipTitle, tw - 112, 130, 54, 900, 2, 1.08);
    ctx.font = font(900, tb.size);
    let ly = top + 44 + tb.size * 1.05; for (const l of tb.lines) { ctx.fillText(l, tx + 112, ly); ly += tb.lh; }
    ctx.strokeStyle = A; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(tx, ly - tb.size * 0.4 + 18); ctx.lineTo(tx + 180, ly - tb.size * 0.4 + 18); ctx.stroke();
    let y = ly + 30;
    let size = 36, blocks;
    for (;;) {
      blocks = d.tipPoints.map((t) => fitBlock(ctx, t, tw - 50, 400, size, 600, 4, 1.22, false, size));
      const total = blocks.reduce((a, b) => a + b.lines.length * b.lh + 14, 0);
      if (total <= limit - 12 - y || size <= 20) break;
      size -= 2;
    }
    blocks.forEach((pb) => {
      ctx.fillStyle = A; ctx.beginPath(); ctx.arc(tx + 12, y + pb.size * 0.55, 8, 0, 7); ctx.fill();
      ctx.fillStyle = "#26323d"; ctx.font = font(600, pb.size);
      let py = y + pb.size * 0.9; for (const l of pb.lines) { ctx.fillText(l, tx + 40, py); py += pb.lh; }
      y = py - pb.lh + pb.size * 0.35 + 22;
    });
  }

  /* ---------- main ---------- */
  async function render(canvas, d) {
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    await loadFonts();
    const T = THEMES[d.theme] || THEMES.blue;
    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, W, H);
    ctx.textBaseline = "alphabetic";
    await drawHeader(ctx, d, T);
    const limit = await drawFooter(ctx, d, T);
    const layout = d.layout || "announcement";
    if (layout === "notice") await drawNotice(ctx, d, T, limit);
    else if (layout === "schedule") await drawSchedule(ctx, d, T, limit);
    else if (layout === "countdown") await drawCountdown(ctx, d, T, limit);
    else await drawAnnouncement(ctx, d, T, limit);
    return canvas;
  }

  const longDate = (s) => new Date(s + "T00:00:00Z").toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
  const weekday = (s) => new Date(s + "T00:00:00Z").toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });

  /** "TOMORROW, November 26, 2026 (Thursday)," — relative to Philippine time */
  function dateLine(dateStr) {
    if (!dateStr) return "";
    const today = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
    const diff = Math.round((new Date(dateStr + "T00:00:00Z") - new Date(today + "T00:00:00Z")) / 86400000);
    const prefix = diff === 0 ? "TODAY, " : diff === 1 ? "TOMORROW, " : "ON ";
    return `${prefix}${longDate(dateStr)} (${weekday(dateStr)}),`;
  }

  /** Plain-text version of the image, for the Facebook caption */
  function caption(d) {
    const out = [`📢 ${(d.title || "ANNOUNCEMENT").toUpperCase()}`, ""];
    if (d.layout === "notice") {
      const svc = (d.services || []).filter((s) => s && s.label && s.label.trim());
      out.push(`${d.intro ? d.intro + " " : ""}${d.dateLine || ""} ${(d.headline || "").toUpperCase()}${svc.length ? ":" : ""}`.trim());
      svc.forEach((s) => out.push(`❌ ${s.label}`));
      if (d.reason) out.push("", d.reason);
    } else {
      if (d.intro) out.push(d.intro);
      if (d.main) out.push(d.main.toUpperCase());
      const det = (d.details || []).filter((x) => x && (x.value || "").trim());
      if (det.length) {
        out.push("");
        det.forEach((x) => out.push(`${EMOJI[x.icon] || "•"} ${x.label ? x.label + ": " : ""}${x.value}`));
      }
      if (d.body) out.push("", d.body);
    }
    const close = [d.closing1, d.closing2].filter(Boolean).join(" ");
    if (close) out.push("", close);
    const contact = [d.email && `📧 ${d.email}`, d.phone && `📞 ${d.phone}`, d.address && `📍 ${d.address}`].filter(Boolean);
    if (contact.length) out.push("", ...contact);
    return out.join("\n");
  }

  const toBlob = (canvas) => new Promise((resolve) => canvas.toBlob(resolve, "image/png"));

  window.SHCAdvisory = { render, dateLine, longDate, weekday, caption, toBlob, ICON_CHOICES, THEMES, W, H };
})();
