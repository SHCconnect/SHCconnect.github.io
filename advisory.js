/* =====================================================================
   SHC Connect — Advisory image generator
   Draws the "PUBLIC ADVISORY" layout on a 1536 × 1024 canvas.
   ===================================================================== */
(function () {
  const W = 1536, H = 1024;
  const BLUE = "#174a8b";
  const INK = "#163d73";
  const FONT = "Montserrat, 'Arial Black', Arial, sans-serif";

  /* ---------- icons (SVG, drawn in blue) ---------- */
  const svg = (vb, body) =>
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="${vb}">${body}</svg>`;
  const ICONS = {
    doctor: svg("0 0 100 100", `
      <circle cx="50" cy="27" r="17" fill="${BLUE}"/>
      <path d="M16 96 C16 68 30 52 50 52 C70 52 84 68 84 96 Z" fill="${BLUE}"/>
      <path d="M38 55 C34 68 34 80 44 84" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <path d="M62 55 C66 66 66 74 60 80" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>
      <circle cx="59" cy="82" r="5" fill="none" stroke="#fff" stroke-width="3.5"/>
      <path d="M36 56 L50 70 L64 56" stroke="#fff" stroke-width="3" fill="none"/>`),
    dog: svg("0 0 100 100", `
      <path d="M20 98 C20 82 22 70 26 60 C28 50 28 42 32 32 L38 6 L48 26 C52 26 56 27 60 30 L68 38 L88 46 C92 47 95 50 95 53 C95 57 92 59 88 59 L74 61 C70 66 66 69 60 72 C57 80 56 90 57 98 Z" fill="${BLUE}"/>
      <circle cx="58" cy="41" r="3.4" fill="#fff"/>
      <path d="M76 60 C79 64 84 64 88 61" stroke="#fff" stroke-width="2.2" fill="none"/>`),
    syringe: svg("0 0 100 100", `
      <g transform="rotate(45 50 50)">
        <rect x="40" y="22" width="20" height="46" rx="3" fill="${BLUE}"/>
        <rect x="34" y="18" width="32" height="7" rx="2" fill="${BLUE}"/>
        <rect x="46" y="4" width="8" height="16" fill="${BLUE}"/>
        <rect x="36" y="2" width="28" height="6" rx="2" fill="${BLUE}"/>
        <rect x="48" y="68" width="4" height="26" fill="${BLUE}"/>
        <path d="M44 34 H52 M44 44 H52 M44 54 H52" stroke="#fff" stroke-width="3"/>
      </g>`),
    tooth: svg("0 0 100 100", `
      <path d="M30 14 C18 14 12 28 14 42 C16 56 24 60 26 76 C28 94 36 96 40 84 C43 74 44 64 50 64 C56 64 57 74 60 84 C64 96 72 94 74 76 C76 60 84 56 86 42 C88 28 82 14 70 14 C61 14 57 21 50 21 C43 21 39 14 30 14 Z" fill="${BLUE}"/>`),
    lab: svg("0 0 100 100", `
      <path d="M38 8 H62 V16 H58 V40 L84 84 C88 91 83 96 76 96 H24 C17 96 12 91 16 84 L42 40 V16 H38 Z" fill="${BLUE}"/>
      <path d="M30 70 H70" stroke="#fff" stroke-width="4"/>
      <circle cx="44" cy="82" r="4" fill="#fff"/><circle cx="58" cy="78" r="3" fill="#fff"/>`),
    baby: svg("0 0 100 100", `
      <circle cx="50" cy="34" r="24" fill="${BLUE}"/>
      <path d="M22 96 C22 72 34 60 50 60 C66 60 78 72 78 96 Z" fill="${BLUE}"/>
      <circle cx="42" cy="34" r="3" fill="#fff"/><circle cx="58" cy="34" r="3" fill="#fff"/>
      <path d="M43 44 Q50 50 57 44" stroke="#fff" stroke-width="3" fill="none" stroke-linecap="round"/>
      <path d="M46 10 Q52 4 56 12" stroke="${BLUE}" stroke-width="4" fill="none"/>`),
    pill: svg("0 0 100 100", `
      <g transform="rotate(-40 50 50)">
        <rect x="18" y="34" width="64" height="32" rx="16" fill="${BLUE}"/>
        <rect x="50" y="34" width="32" height="32" rx="0" fill="#fff" stroke="${BLUE}" stroke-width="6"/>
        <path d="M66 34 A16 16 0 0 1 66 66" fill="#fff"/>
        <rect x="18" y="34" width="64" height="32" rx="16" fill="none" stroke="${BLUE}" stroke-width="6"/>
      </g>`),
    megaphone: svg("0 0 260 200", `
      <path d="M40 78 L118 78 L200 28 L200 172 L118 122 L40 122 Z" fill="${BLUE}" stroke="${BLUE}" stroke-width="14" stroke-linejoin="round"/>
      <rect x="18" y="80" width="30" height="40" rx="8" fill="${BLUE}"/>
      <path d="M64 124 L80 186 L112 180 L100 126 Z" fill="${BLUE}"/>
      <ellipse cx="204" cy="100" rx="14" ry="74" fill="#fff" stroke="${BLUE}" stroke-width="12"/>
      <path d="M224 54 L250 30 M232 100 L258 100 M224 146 L250 170" stroke="${BLUE}" stroke-width="12" stroke-linecap="round"/>`),
    email: svg("0 0 100 100", `
      <rect x="16" y="28" width="68" height="46" rx="6" fill="none" stroke="${BLUE}" stroke-width="8"/>
      <path d="M18 32 L50 56 L82 32" stroke="${BLUE}" stroke-width="8" fill="none" stroke-linejoin="round"/>`),
    phone: svg("0 0 100 100", `
      <path d="M30 14 L42 34 L34 44 C40 56 46 62 58 68 L68 60 L88 72 L82 86 C80 90 74 92 70 90 C42 80 22 60 12 32 C10 28 12 22 16 20 Z" fill="${BLUE}"/>`),
    pin: svg("0 0 100 100", `
      <path d="M50 94 C50 94 20 60 20 40 C20 22 33 10 50 10 C67 10 80 22 80 40 C80 60 50 94 50 94 Z" fill="${BLUE}"/>
      <circle cx="50" cy="40" r="12" fill="#fff"/>`),
  };
  const ICON_CHOICES = [
    ["doctor", "🩺 Doctor"], ["dog", "🐕 Animal bite"], ["syringe", "💉 Vaccine"],
    ["tooth", "🦷 Dental"], ["lab", "🧪 Laboratory"], ["baby", "👶 Child / Maternal"], ["pill", "💊 Medicine"],
  ];

  const cache = {};
  function loadIcon(name) {
    if (!ICONS[name]) return Promise.resolve(null);
    if (cache[name]) return cache[name];
    cache[name] = new Promise((resolve) => {
      const img = new Image();
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(ICONS[name]);
    });
    return cache[name];
  }

  /* ---------- drawing helpers ---------- */
  function rr(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  const font = (weight, size, italic = false) => `${italic ? "italic " : ""}${weight} ${size}px ${FONT}`;

  /** Largest font size (≤ size) at which the text fits maxW on one line. */
  function fit(ctx, text, maxW, size, weight, italic = false, min = 16) {
    let s = size;
    ctx.font = font(weight, s, italic);
    while (s > min && ctx.measureText(text).width > maxW) {
      s -= 2;
      ctx.font = font(weight, s, italic);
    }
    return s;
  }
  function wrap(ctx, text, maxW) {
    const words = String(text).split(/\s+/).filter(Boolean);
    const lines = [];
    let line = "";
    for (const w of words) {
      const t = line ? line + " " + w : w;
      if (ctx.measureText(t).width > maxW && line) { lines.push(line); line = w; }
      else line = t;
    }
    if (line) lines.push(line);
    return lines;
  }
  /** Wrap into at most maxLines lines within maxW, shrinking the font if needed. */
  function fitBlock(ctx, text, maxW, maxH, size, weight, maxLines, lh = 1.12, italic = false) {
    let s = size, lines;
    for (;;) {
      ctx.font = font(weight, s, italic);
      lines = wrap(ctx, text, maxW);
      const tooWide = lines.some((l) => ctx.measureText(l).width > maxW);
      if ((lines.length <= maxLines && lines.length * s * lh <= maxH && !tooWide) || s <= 16) break;
      s -= 2;
    }
    // Balance the lines (avoid one lonely word on the last line)
    if (lines.length > 1) {
      let w = maxW;
      while (w > 100 && wrap(ctx, text, w - 10).length === lines.length) w -= 10;
      lines = wrap(ctx, text, w);
    }
    return { size: s, lines, lh: s * lh };
  }
  function centered(ctx, text, cx, y) {
    ctx.textAlign = "center";
    ctx.fillText(text, cx, y);
  }

  /* ---------- the layout ---------- */
  async function render(canvas, d) {
    canvas.width = W;
    canvas.height = H;
    const ctx = canvas.getContext("2d");
    try {
      await Promise.all([
        document.fonts.load(`900 40px Montserrat`), document.fonts.load(`600 40px Montserrat`), document.fonts.load(`800 40px Montserrat`),
        document.fonts.load(`700 40px Montserrat`), document.fonts.load(`italic 700 40px Montserrat`),
      ]);
    } catch { /* fall back to Arial */ }
    const services = (d.services || []).filter((s) => s && s.label && s.label.trim()).slice(0, 3);
    const icons = await Promise.all(
      [...services.map((s) => s.icon), "megaphone", "email", "phone", "pin"].map(loadIcon));
    const [mega, iEmail, iPhone, iPin] = icons.slice(services.length);

    ctx.fillStyle = "#fff";
    ctx.fillRect(0, 0, W, H);
    ctx.textBaseline = "alphabetic";

    // Megaphone
    if (mega) ctx.drawImage(mega, 30, 14, 280, 215);

    // Title pill
    ctx.fillStyle = BLUE;
    rr(ctx, 330, 20, 1012, 124, 36);
    ctx.fill();
    ctx.fillStyle = "#fff";
    fit(ctx, (d.title || "PUBLIC ADVISORY").toUpperCase(), 940, 96, 900);
    centered(ctx, (d.title || "PUBLIC ADVISORY").toUpperCase(), 836, 116);

    // Rule
    ctx.strokeStyle = BLUE;
    ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(330, 160); ctx.lineTo(1420, 160); ctx.stroke();

    // Intro
    ctx.fillStyle = INK;
    fit(ctx, d.intro || "", 1100, 50, 700);
    centered(ctx, d.intro || "", 768, 213);

    // Date + headline box
    ctx.fillStyle = BLUE;
    rr(ctx, 20, 228, 1496, 134, 34);
    ctx.fill();
    ctx.fillStyle = "#fff";
    fit(ctx, d.dateLine || "", 1420, 54, 800);
    centered(ctx, d.dateLine || "", 768, 286);
    fit(ctx, (d.headline || "").toUpperCase(), 1420, 66, 900);
    centered(ctx, (d.headline || "").toUpperCase(), 768, 348);

    // Service boxes
    let y = 378;
    if (services.length) {
      const n = services.length;
      const gap = 64, left = 30, right = 1506;
      const bw = (right - left - gap * (n - 1)) / n;
      const bh = 220;
      services.forEach((s, i) => {
        const bx = left + i * (bw + gap);
        ctx.strokeStyle = BLUE;
        ctx.lineWidth = 4;
        rr(ctx, bx, y, bw, bh, 26);
        ctx.stroke();
        if (i > 0) {
          ctx.lineWidth = 5;
          ctx.beginPath(); ctx.moveTo(bx - gap / 2, y + 2); ctx.lineTo(bx - gap / 2, y + bh - 2); ctx.stroke();
        }
        // "No" symbol with icon
        const r = n === 3 ? 66 : 96;
        const cx = bx + 26 + r, cy = y + bh / 2;
        const ic = icons[i];
        if (ic) ctx.drawImage(ic, cx - r * 0.76, cy - r * 0.72, r * 1.52, r * 1.52);
        ctx.lineWidth = n === 3 ? 10 : 12;
        ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.stroke();
        const k = r * 0.707;
        ctx.strokeStyle = "#fff"; ctx.lineWidth = n === 3 ? 18 : 20;
        ctx.beginPath(); ctx.moveTo(cx - k, cy - k); ctx.lineTo(cx + k, cy + k); ctx.stroke();
        ctx.strokeStyle = BLUE; ctx.lineWidth = n === 3 ? 10 : 12;
        ctx.beginPath(); ctx.moveTo(cx - k, cy - k); ctx.lineTo(cx + k, cy + k); ctx.stroke();
        // Label
        const tx = cx + r + (n === 3 ? 10 : 18), tw = bx + bw - (n === 3 ? 14 : 22) - tx;
        ctx.fillStyle = INK;
        const blk = fitBlock(ctx, s.label.toUpperCase(), tw, bh - 30, n === 3 ? 46 : 60, 800, 4, 1.08);
        ctx.font = font(800, blk.size);
        const total = blk.lines.length * blk.lh;
        let ly = cy - total / 2 + blk.lh * 0.8;
        for (const l of blk.lines) { centered(ctx, l, tx + tw / 2, ly); ly += blk.lh; }
      });
      y += bh + 28;
    } else {
      y += 20;
    }

    // Reason
    const bottomLimit = 740;
    if (d.reason) {
      ctx.fillStyle = INK;
      const blk = fitBlock(ctx, d.reason, 1320, bottomLimit - y, 54, 800, 3, 1.14);
      ctx.font = font(800, blk.size);
      const free = bottomLimit - y - blk.lines.length * blk.lh;
      let ly = y + Math.max(0, free / 2) + blk.size;
      for (const l of blk.lines) { centered(ctx, l, 768, ly); ly += blk.lh; }
    }

    // Closing lines (italic)
    ctx.fillStyle = BLUE;
    if (d.closing1) { fit(ctx, d.closing1, 1360, 40, 700, true); centered(ctx, d.closing1, 768, 784); }
    if (d.closing2) { fit(ctx, d.closing2, 1360, 40, 700, true); centered(ctx, d.closing2, 768, 832); }

    // Footer bar
    const fy = 848, fh = 68;
    ctx.fillStyle = BLUE;
    ctx.fillRect(0, fy, W, fh);
    const items = [[iEmail, d.email], [iPhone, d.phone], [iPin, d.address]].filter((x) => x[1]);
    if (items.length) {
      const colW = W / items.length;
      items.forEach(([ic, text], i) => {
        const x0 = i * colW;
        if (i > 0) {
          ctx.strokeStyle = "#fff"; ctx.lineWidth = 2;
          ctx.beginPath(); ctx.moveTo(x0, fy + 12); ctx.lineTo(x0, fy + fh - 12); ctx.stroke();
        }
        ctx.font = font(600, 30);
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

    // Center name with side rules
    const center = (d.center || "").toUpperCase();
    ctx.fillStyle = INK;
    const cs = fit(ctx, center, 1000, 44, 900);
    ctx.font = font(900, cs);
    const cw = ctx.measureText(center).width;
    centered(ctx, center, 768, 968);
    ctx.strokeStyle = BLUE; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(48, 954); ctx.lineTo(768 - cw / 2 - 24, 954); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(768 + cw / 2 + 24, 954); ctx.lineTo(W - 48, 954); ctx.stroke();

    // Tagline
    if (d.tagline) {
      ctx.fillStyle = INK;
      fit(ctx, d.tagline, 900, 34, 700, true);
      centered(ctx, d.tagline, 768, 1008);
    }
    return canvas;
  }

  /** "TOMORROW, November 26, 2026 (Thursday)," — relative to Philippine time */
  function dateLine(dateStr) {
    if (!dateStr) return "";
    const today = new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
    const t = new Date(today + "T00:00:00Z");
    const dd = new Date(dateStr + "T00:00:00Z");
    const diff = Math.round((dd - t) / 86400000);
    const prefix = diff === 0 ? "TODAY, " : diff === 1 ? "TOMORROW, " : "ON ";
    const md = dd.toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric", timeZone: "UTC" });
    const wd = dd.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" });
    return `${prefix}${md} (${wd}),`;
  }

  /** Plain-text version for the Facebook caption */
  function caption(d) {
    const svc = (d.services || []).filter((s) => s && s.label && s.label.trim());
    const out = [`📢 ${(d.title || "PUBLIC ADVISORY").toUpperCase()}`, ""];
    out.push(`${d.intro ? d.intro + " " : ""}${d.dateLine || ""} ${(d.headline || "").toUpperCase()}${svc.length ? ":" : ""}`.trim());
    svc.forEach((s) => out.push(`❌ ${s.label}`));
    if (d.reason) out.push("", d.reason);
    const close = [d.closing1, d.closing2].filter(Boolean).join(" ");
    if (close) out.push("", close);
    const contact = [d.email && `📧 ${d.email}`, d.phone && `📞 ${d.phone}`, d.address && `📍 ${d.address}`].filter(Boolean);
    if (contact.length) out.push("", ...contact);
    return out.join("\n");
  }

  function toBlob(canvas) {
    return new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
  }

  window.SHCAdvisory = { render, dateLine, caption, toBlob, ICON_CHOICES, W, H };
})();
