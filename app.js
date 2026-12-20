/* =====================================================================
   SHC Connect — admin website (Facebook Page poster)
   ===================================================================== */
const cfg = window.SHC_CONFIG;
const sb = supabase.createClient(cfg.SUPABASE_URL, cfg.SUPABASE_ANON_KEY);

const $ = (s, el = document) => el.querySelector(s);
const $$ = (s, el = document) => [...el.querySelectorAll(s)];
const view = $("#view");
const DAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
const BUCKET = "post-images";
let settings = {};

/* ---------- icons (line style) ---------- */
const ICON_PATHS = {
  home: '<path d="M3 10.5 12 3l9 7.5"/><path d="M5 9.5V21h14V9.5"/><path d="M10 21v-6h4v6"/>',
  megaphone: '<path d="M3 11v2a1 1 0 0 0 1 1h3l6 4V6L7 10H4a1 1 0 0 0-1 1z"/><path d="M17 8.5a5 5 0 0 1 0 7"/><path d="M19.5 6a8.5 8.5 0 0 1 0 12"/>',
  stethoscope: '<path d="M5 3v5a5 5 0 0 0 10 0V3"/><path d="M10 13v2a5 5 0 0 0 10 0v-2"/><circle cx="20" cy="11" r="2"/>',
  settings: '<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.7 1.7 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.7 1.7 0 0 0-1.8-.3 1.7 1.7 0 0 0-1 1.5V21a2 2 0 0 1-4 0v-.1a1.7 1.7 0 0 0-1.1-1.5 1.7 1.7 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.7 1.7 0 0 0 .3-1.8 1.7 1.7 0 0 0-1.5-1H3a2 2 0 0 1 0-4h.1a1.7 1.7 0 0 0 1.5-1.1 1.7 1.7 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.7 1.7 0 0 0 1.8.3H9a1.7 1.7 0 0 0 1-1.5V3a2 2 0 0 1 4 0v.1a1.7 1.7 0 0 0 1 1.5 1.7 1.7 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.7 1.7 0 0 0-.3 1.8V9a1.7 1.7 0 0 0 1.5 1H21a2 2 0 0 1 0 4h-.1a1.7 1.7 0 0 0-1.5 1z"/>',
  logout: '<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><path d="m16 17 5-5-5-5"/><path d="M21 12H9"/>',
  plus: '<path d="M12 5v14M5 12h14"/>',
  image: '<rect x="3" y="3" width="18" height="18" rx="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.1-3.1a2 2 0 0 0-2.8 0L6 21"/>',
  download: '<path d="M12 3v12"/><path d="m7 10 5 5 5-5"/><path d="M5 21h14"/>',
  external: '<path d="M15 3h6v6"/><path d="M10 14 21 3"/><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"/>',
  x: '<path d="M18 6 6 18M6 6l12 12"/>',
  send: '<path d="m22 2-7 20-4-9-9-4z"/><path d="M22 2 11 13"/>',
  template: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
  alert: '<path d="M12 9v4M12 17h.01"/><path d="M10.3 3.9 1.8 18a2 2 0 0 0 1.7 3h17a2 2 0 0 0 1.7-3L13.7 3.9a2 2 0 0 0-3.4 0z"/>',
  hourglass: '<path d="M6 2h12M6 22h12"/><path d="M7 2v4a5 5 0 0 0 10 0V2"/><path d="M7 22v-4a5 5 0 0 1 10 0v4"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
};
const icon = (name) => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICON_PATHS[name] || ""}</svg>`;
const plainLabel = (t) => String(t).replace(/^[^\p{L}\p{N}]+/u, "");
const PAGES = {
  dashboard: ["Overview", "Today's doctors and the posts waiting to go out."],
  post: ["Announcements", "Write, design and schedule posts for the Facebook Page."],
  countdown: ["Countdown series", "A daily post counting down to a holiday, each with a health reminder."],
  schedules: ["Doctor schedules", "Weekly clinic hours and days when a doctor is not available."],
  settings: ["Settings", "Facebook Page connection, automatic posting and post wording."],
};

/* ---------- helpers ---------- */
function esc(s) {
  return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
}
function toast(msg, bad = false) {
  const t = document.createElement("div");
  t.className = "toast" + (bad ? " bad" : "");
  t.textContent = msg;
  $("#toasts").appendChild(t);
  setTimeout(() => t.remove(), bad ? 7000 : 3500);
}
async function busy(btn, fn) {
  const label = btn.textContent;
  btn.disabled = true;
  btn.textContent = "Please wait…";
  try { return await fn(); }
  catch (e) { toast(e.message || String(e), true); }
  finally { btn.disabled = false; btn.textContent = label; }
}
async function api(action, payload = {}) {
  const { data, error } = await sb.functions.invoke("fb-api", { body: { action, ...payload } });
  if (error) {
    let msg = error.message;
    try { const b = await error.context.json(); msg = b.error || msg; } catch { /* keep msg */ }
    throw new Error(msg);
  }
  if (data?.error) throw new Error(data.error);
  return data;
}
function check(res) {
  if (res.error) throw new Error(res.error.message);
  return res.data;
}
const imgUrl = (p) => sb.storage.from(BUCKET).getPublicUrl(p).data.publicUrl;
const phToday = () => new Date(Date.now() + 8 * 3600e3).toISOString().slice(0, 10);
function fmtTime(t) {
  const [h, m] = String(t).split(":").map(Number);
  return `${((h + 11) % 12) + 1}:${String(m || 0).padStart(2, "0")} ${h >= 12 ? "PM" : "AM"}`;
}
function fmtWhen(iso) {
  if (!iso) return "";
  return new Date(iso).toLocaleString("en-PH", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
}
function fmtDay(date) {
  return new Date(date + "T00:00:00").toLocaleDateString("en-PH", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
}
function fbLink(id) {
  return id ? `https://www.facebook.com/${encodeURIComponent(id)}` : "#";
}

/* Shrink big phone photos before upload (max 2048px, JPEG) */
function resizeImage(file, max = 2048) {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => {
      const scale = Math.min(1, max / Math.max(img.width, img.height));
      if (scale === 1 && file.size < 4e6 && (file.type === "image/jpeg" || file.type === "image/png")) return resolve(file);
      const c = document.createElement("canvas");
      c.width = Math.round(img.width * scale);
      c.height = Math.round(img.height * scale);
      const ctx = c.getContext("2d");
      ctx.fillStyle = "#fff";
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.drawImage(img, 0, 0, c.width, c.height);
      c.toBlob((b) => resolve(b || file), "image/jpeg", 0.86);
    };
    img.onerror = () => resolve(file);
    img.src = URL.createObjectURL(file);
  });
}

async function uploadBlob(blob) {
  const ext = blob.type === "image/png" ? "png" : "jpg";
  const path = `${phToday().slice(0, 7)}/${crypto.randomUUID()}.${ext}`;
  check(await sb.storage.from(BUCKET).upload(path, blob, { contentType: blob.type || "image/jpeg" }));
  return path;
}

/* ---------- auth ---------- */
async function init() {
  if (!cfg.SUPABASE_URL.startsWith("https://") || cfg.SUPABASE_URL.includes("YOUR-PROJECT")) {
    document.body.innerHTML = `<div class="login"><div class="login-card"><h2>Setup needed</h2>
      <p class="muted">Open <code>config.js</code> and enter your Supabase URL and anon key. See README step 6.</p></div></div>`;
    return;
  }
  const { data } = await sb.auth.getSession();
  data.session ? showApp() : showLogin();
  sb.auth.onAuthStateChange((event) => { if (event === "SIGNED_OUT") showLogin(); });
}
function showLogin() {
  $("#app").classList.add("hidden");
  $("#login").classList.remove("hidden");
}
async function showApp() {
  $("#login").classList.add("hidden");
  $("#app").classList.remove("hidden");
  await loadSettings();
  go("dashboard");
}
$("#login-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  $("#login-error").textContent = "";
  const { error } = await sb.auth.signInWithPassword({ email: $("#login-email").value.trim(), password: $("#login-pass").value });
  if (error) $("#login-error").textContent = error.message;
  else showApp();
});
$("#logout").addEventListener("click", () => sb.auth.signOut());

async function loadSettings() {
  settings = check(await sb.from("settings").select("*").eq("id", 1).single());
  $("#page-name").textContent = settings.page_name || "Facebook Page";
  const ok = !!settings.page_id;
  $("#conn").className = "conn " + (ok ? "ok" : "warn");
  $("#conn-text").textContent = ok ? "Page connected" : "Page ID not set";
}
$$("[data-icon]").forEach((el) => { el.outerHTML = icon(el.dataset.icon); });

/* ---------- navigation ---------- */
const views = { dashboard: renderDashboard, post: renderPost, countdown: renderCountdown, schedules: renderSchedules, settings: renderSettings };
$$("#nav button").forEach((b) => b.addEventListener("click", () => go(b.dataset.tab)));
async function go(tab) {
  $$("#nav button").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));
  $("#page-title").textContent = PAGES[tab][0];
  $("#page-sub").textContent = PAGES[tab][1];
  $("#page-actions").innerHTML = tab === "dashboard" || tab === "schedules"
    ? `<button class="btn primary" id="pa-new">${icon("plus")}New announcement</button>` : "";
  if ($("#pa-new")) $("#pa-new").onclick = () => go("post");
  view.innerHTML = `<div class="loading">Loading…</div>`;
  try { await views[tab](); }
  catch (e) { view.innerHTML = `<div class="card"><p class="error">${esc(e.message)}</p></div>`; }
  window.scrollTo(0, 0);
}

/* =====================================================================
   DASHBOARD
   ===================================================================== */
async function renderDashboard() {
  const today = phToday();
  const wd = new Date(today + "T00:00:00").getDay();
  const monthStart = today.slice(0, 8) + "01";
  const [scheduled, postedMonth, failed, upcoming, docs, slots, absToday] = await Promise.all([
    sb.from("posts").select("id", { count: "exact", head: true }).eq("status", "scheduled"),
    sb.from("posts").select("id", { count: "exact", head: true }).eq("status", "posted").gte("posted_at", monthStart),
    sb.from("posts").select("id", { count: "exact", head: true }).eq("status", "failed"),
    sb.from("posts").select("*").eq("status", "scheduled").order("scheduled_at").limit(5),
    sb.from("doctors").select("*").eq("active", true),
    sb.from("doctor_schedules").select("*").eq("weekday", wd).order("start_time"),
    sb.from("doctor_absences").select("*").eq("absence_date", today),
  ]);
  const docMap = new Map((docs.data || []).map((d) => [d.id, d]));
  const allOff = (absToday.data || []).some((a) => !a.doctor_id);
  const todayRows = (slots.data || []).filter((s) => docMap.has(s.doctor_id)).map((s) => {
    const d = docMap.get(s.doctor_id);
    const off = allOff || (absToday.data || []).some((a) => a.doctor_id === s.doctor_id);
    return `<div class="${off ? "absent" : ""}"><b>${esc(d.name)}</b> <span class="muted">${off ? "Not available" : `${fmtTime(s.start_time)} – ${fmtTime(s.end_time)}`}</span></div>`;
  }).join("");

  view.innerHTML = `
    <div class="stats">
      <div class="stat"><b>${scheduled.count ?? 0}</b><span>Scheduled posts</span></div>
      <div class="stat"><b>${postedMonth.count ?? 0}</b><span>Posted this month</span></div>
      <div class="stat ${failed.count ? "warn" : ""}"><b>${failed.count ?? 0}</b><span>Failed posts</span></div>
      <div class="stat"><b>${settings.schedule_autopost ? "On" : "Off"}</b><span>Weekly schedule post${settings.schedule_autopost ? `, ${DAYS[settings.schedule_post_day]} ${fmtTime(settings.schedule_post_time)}` : ""}</span></div>
    </div>
    <div class="grid2">
      <section class="card">
        <div class="card-head"><h2>Doctors today</h2><span class="muted">${fmtDay(today)}</span></div>
        <div class="today-list">${todayRows || `<div class="empty">No doctor scheduled today.</div>`}</div>
        <div class="row" style="margin-top:14px">
          <button class="btn" id="d-absent">Mark doctor not available</button>
        </div>
      </section>
      <section class="card">
        <div class="card-head"><h2>Scheduled posts</h2><button class="btn" id="d-new">View all posts</button></div>
        <div class="list">${(upcoming.data || []).map(postItem).join("") || `<div class="empty">No scheduled posts.</div>`}</div>
      </section>
    </div>`;
  $("#d-new").onclick = () => go("post");
  $("#d-absent").onclick = () => go("schedules");
  bindPostItems(renderDashboard);
}

/* =====================================================================
   ANNOUNCEMENTS
   ===================================================================== */
let composer = { id: null, existing: [], files: [] };

async function renderPost() {
  const templates = check(await sb.from("post_templates").select("*").order("sort").order("title"));
  view.innerHTML = `
    <div class="grid2">
      <section class="card stack">
        <div class="card-head"><h2 id="c-title">New announcement</h2>
          <select id="c-tpl" style="width:auto"><option value="">Start from a template…</option>
            ${templates.map((t) => `<option value="${t.id}">${esc(t.title)}</option>`).join("")}</select>
        </div>
        <textarea id="c-msg" rows="11" placeholder="Write your announcement here…"></textarea>
        <div class="row"><label class="file-btn">${icon("image")}Add photos<input type="file" id="c-files" accept="image/*" multiple /></label>
          <span class="muted" id="c-count">0 characters</span></div>
        <div class="previews" id="c-previews"></div>
        <div class="choice-row">
          <label><input type="radio" name="c-when" value="now" checked /> Post now</label>
          <label><input type="radio" name="c-when" value="schedule" /> Schedule</label>
          <label><input type="radio" name="c-when" value="draft" /> Save as draft</label>
        </div>
        <label id="c-at-wrap" class="hidden">Post on (Philippine time)<input type="datetime-local" id="c-at" /></label>
        <div class="row">
          <button class="btn primary" id="c-submit">Post to Facebook</button>
          <button class="btn ghost" id="c-cancel">Clear</button>
        </div>
      </section>
      <section class="card">
        <h2>Preview</h2>
        <div class="fb">
          <div class="fb-head"><span class="logo"><svg viewBox="0 0 32 32"><path d="M13 6h6v7h7v6h-7v7h-6v-7H6v-6h7z"/></svg></span><div><b>${esc(settings.page_name)}</b><small id="p-when">Just now</small></div></div>
          <div class="fb-text" id="p-text"><span class="muted">Your text will appear here.</span></div>
          <div class="fb-imgs" id="p-imgs"></div>
          <div class="fb-foot"><span>Like</span><span>Comment</span><span>Share</span></div>
        </div>
      </section>
    </div>
    <section class="card" id="maker">
      <div class="card-head"><h2>Image maker</h2><span class="muted">Makes a picture for your post in the Babak SHC style.</span></div>
      <div class="grid2">
        <div class="stack">
          <div class="row">
            <label style="flex:2;min-width:200px">Type of post<select id="a-type">
              ${Object.entries(IMG_PRESETS).map(([k, p]) => `<option value="${k}">${p.label}</option>`).join("")}</select></label>
            <label style="flex:1;min-width:140px">Color<select id="a-theme">
              ${Object.entries(SHCAdvisory.THEMES).map(([k, t]) => `<option value="${k}">${t.name}</option>`).join("")}</select></label>
          </div>
          <div class="row">
            <label style="flex:2;min-width:200px">Title<input id="a-title" /></label>
            <label style="flex:1;min-width:140px">Top icon<select id="a-topicon">${iconOptions(false)}</select></label>
          </div>
          <label>Opening line (optional)<input id="a-intro" placeholder="e.g. Please be informed that" /></label>

          <div class="stack" data-lay="announcement">
            <label>Main message (inside the colored box)<textarea id="a-main" rows="2" placeholder="e.g. FREE VACCINATION FOR INFANTS AND CHILDREN"></textarea></label>
            <div class="stack" style="gap:6px"><b style="font-size:13.5px">Details <span class="muted">(leave empty to hide)</span></b>
              ${[0, 1, 2, 3].map((i) => `<div class="det-row">
                <select data-det-icon="${i}">${iconOptions(true)}</select>
                <input data-det-label="${i}" placeholder="Label (e.g. Date)" />
                <input data-det-value="${i}" placeholder="Details" /></div>`).join("")}
            </div>
            <label>More text (optional)<textarea id="a-body" rows="2"></textarea></label>
            <div class="row"><label class="file-btn">${icon("image")}Add a photo<input type="file" id="a-photo" accept="image/*" /></label>
              <button class="btn small ghost hidden" id="a-photo-x">Remove photo</button></div>
          </div>

          <div class="stack" data-lay="notice">
            <div class="row">
              <label style="flex:1;min-width:150px">Date<input type="date" id="a-date" /></label>
              <label style="flex:2;min-width:220px">Date line<input id="a-dateline" /></label>
            </div>
            <label>Headline<input id="a-head" /></label>
            <div class="stack" style="gap:6px"><b style="font-size:13.5px">Services (up to 3)</b>
              ${[0, 1, 2].map((i) => `<div class="svc-row"><select data-svc-icon="${i}">${iconOptions(true)}</select>
                <input data-svc-label="${i}" placeholder="Service name (leave empty to hide)" /></div>`).join("")}
            </div>
            <label>Reason<textarea id="a-reason" rows="2"></textarea></label>
          </div>

          <div class="stack" data-lay="schedule">
            <div class="choice-row">
              <label><input type="radio" name="a-week" value="this" checked /> This week</label>
              <label><input type="radio" name="a-week" value="next" /> Next week</label>
            </div>
            <p class="muted">Uses the doctors, schedules and absences from the Doctor Schedules page.</p>
          </div>

          <label>Closing line 1<input id="a-c1" /></label>
          <label>Closing line 2<input id="a-c2" /></label>
          <p class="muted">The email, phone, address and name at the bottom come from Settings.</p>
        </div>
        <div class="stack maker-preview">
          <canvas id="a-canvas" class="adv-canvas"></canvas>
          <div class="row">
            <button class="btn primary" id="a-add">${icon("plus")}Add image to post</button>
            <button class="btn" id="a-dl">${icon("download")}Download PNG</button>
          </div>
        </div>
      </div>
    </section>
    <section class="card">
      <div class="card-head"><h2>Posts</h2>
        <select id="f-status" style="width:auto">
          <option value="">All</option><option value="scheduled">Scheduled</option><option value="draft">Drafts</option>
          <option value="posted">Posted</option><option value="failed">Failed</option></select>
      </div>
      <div class="list" id="post-list"></div>
    </section>
    <section class="card">
      <div class="card-head"><h2>Templates</h2><button class="btn" id="t-add">${icon("plus")}New template</button></div>
      <p class="muted">Ready-made announcements you post often. Pick one from "Use a template" above.</p>
      <div class="list" id="tpl-list"></div>
    </section>`;

  const msg = $("#c-msg");
  msg.oninput = updatePreview;
  $("#c-tpl").onchange = (e) => {
    const t = templates.find((x) => x.id === e.target.value);
    if (t && (!msg.value.trim() || confirm("Replace the current text with this template?"))) { msg.value = t.message; updatePreview(); }
    e.target.value = "";
  };
  $("#c-files").onchange = (e) => {
    const room = 10 - composer.existing.length - composer.files.length;
    const picked = [...e.target.files].slice(0, Math.max(0, room));
    if (e.target.files.length > picked.length) toast("Facebook allows up to 10 photos per post.", true);
    composer.files.push(...picked.map((f) => ({ file: f, url: URL.createObjectURL(f) })));
    e.target.value = "";
    updatePreview();
  };
  $$('input[name="c-when"]').forEach((r) => (r.onchange = updateWhen));
  $("#c-at").onchange = updateWhen;
  $("#c-cancel").onclick = () => { resetComposer(); updatePreview(); };
  $("#c-submit").onclick = (e) => busy(e.target, submitPost);
  $("#f-status").onchange = loadPostList;
  $("#t-add").onclick = () => editTemplate(null);

  resetComposer();
  updatePreview();
  setupAdvisoryMaker();
  await Promise.all([loadPostList(), loadTemplates()]);
}

/* ---------- Image maker ---------- */
const IMG_PRESETS = {
  announcement: {
    label: "Announcement", layout: "announcement", theme: "blue", title: "ANNOUNCEMENT", topIcon: "megaphone",
    intro: "Please be informed that", main: "",
    details: [["calendar", "Date", ""], ["clock", "Time", ""], ["pin", "Venue", "Babak Super Health Center"], ["info", "", ""]],
    body: "", c1: "Thank you for your cooperation!", c2: "",
  },
  advisory: {
    label: "Public advisory", layout: "announcement", theme: "blue", title: "PUBLIC ADVISORY", topIcon: "megaphone",
    intro: "Please be informed that", main: "",
    details: [["calendar", "Date", ""], ["info", "Details", ""], ["", "", ""], ["", "", ""]],
    body: "", c1: "We apologize for any inconvenience this may cause.", c2: "Thank you for your understanding and cooperation.",
  },
  reminder: {
    label: "Reminder", layout: "announcement", theme: "blue", title: "REMINDER", topIcon: "bell",
    intro: "A friendly reminder to everyone:", main: "",
    details: [["calendar", "Date", ""], ["clock", "Time", ""], ["clipboard", "Please bring", ""], ["", "", ""]],
    body: "", c1: "Thank you!", c2: "",
  },
  immunization: {
    label: "Immunization day", layout: "announcement", theme: "blue", title: "IMMUNIZATION DAY", topIcon: "syringe",
    intro: "Calling all parents and guardians!", main: "FREE VACCINATION FOR INFANTS AND CHILDREN",
    details: [["calendar", "Date", ""], ["clock", "Time", "8:00 AM – 12:00 NN"], ["pin", "Venue", "Babak Super Health Center"],
      ["clipboard", "Please bring", "Baby book / Immunization card"]],
    body: "Protect your child. Vaccines are safe, effective and FREE.", c1: "Vaccines save lives!", c2: "",
  },
  event: {
    label: "Activity / event", layout: "announcement", theme: "green", title: "ACTIVITY", topIcon: "calendar",
    intro: "You are invited to", main: "",
    details: [["calendar", "Date", ""], ["clock", "Time", ""], ["pin", "Venue", ""], ["people", "For", ""]],
    body: "", c1: "See you there!", c2: "",
  },
  closed: {
    label: "Closed / holiday", layout: "announcement", theme: "red", title: "NOTICE OF CLOSURE", topIcon: "megaphone",
    intro: "Please be informed that", main: "BABAK SUPER HEALTH CENTER WILL BE CLOSED",
    details: [["calendar", "Date", ""], ["info", "Reason", ""], ["calendar", "Back to regular service", ""], ["", "", ""]],
    body: "For emergencies, please go to the nearest hospital.",
    c1: "We apologize for any inconvenience this may cause.", c2: "Thank you for your understanding and cooperation.",
  },
  notice: {
    label: "Service not available", layout: "notice", theme: "blue", title: "PUBLIC ADVISORY", topIcon: "megaphone",
    intro: "Please be informed that", headline: "THERE WILL BE NO",
    services: [["doctor", "Medical Consultation (OPD)"], ["dog", "Animal Bite Treatment Center (ABTC)"], ["", ""]],
    reason: "This is due to the scheduled Doctors' and Nurses' Seminar.",
    c1: "We apologize for any inconvenience this may cause.", c2: "Thank you for your understanding and cooperation.",
  },
  schedule: {
    label: "Doctor's schedule", layout: "schedule", theme: "blue", title: "DOCTOR'S SCHEDULE", topIcon: "doctor",
    intro: "", c1: "Schedules may change without prior notice.", c2: "Please follow our page for updates.",
  },
};

function iconOptions(withNone) {
  return (withNone ? `<option value="">— no icon —</option>` : "") +
    SHCAdvisory.ICON_CHOICES.map(([v, t]) => `<option value="${v}">${plainLabel(t)}</option>`).join("");
}
function advisoryFooter() {
  return {
    email: settings.advisory_email ?? "",
    phone: settings.advisory_phone ?? "",
    address: settings.advisory_address ?? "",
    center: settings.advisory_center || settings.page_name || "",
    tagline: settings.advisory_tagline ?? "",
  };
}
function tomorrowPH() {
  return new Date(Date.now() + 8 * 3600e3 + 86400e3).toISOString().slice(0, 10);
}
function addDaysStr(s, n) {
  const d = new Date(s + "T00:00:00Z");
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
}
function weekStartPH(which) {
  const today = phToday();
  const wd = new Date(today + "T00:00:00Z").getUTCDay();
  const mon = addDaysStr(today, wd === 0 ? -6 : 1 - wd);
  return which === "next" ? addDaysStr(mon, 7) : mon;
}
const shortDate = (s) => new Date(s + "T00:00:00Z").toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" });

/** Doctor's schedule rows for the image (same rules as the text post) */
async function scheduleImageData(which) {
  const mon = weekStartPH(which), sun = addDaysStr(mon, 6);
  const [docs, slots, abs] = await Promise.all([
    sb.from("doctors").select("*").eq("active", true).order("sort").order("name"),
    sb.from("doctor_schedules").select("*").order("start_time"),
    sb.from("doctor_absences").select("*").gte("absence_date", mon).lte("absence_date", sun),
  ]).then((r) => r.map(check));
  const dm = new Map(docs.map((d) => [d.id, d]));
  const rows = [];
  for (let i = 0; i < 7; i++) {
    const date = addDaysStr(mon, i);
    const wd = new Date(date + "T00:00:00Z").getUTCDay();
    const daySlots = slots.filter((s) => s.weekday === wd && dm.has(s.doctor_id));
    if (!daySlots.length) continue;
    rows.push({
      day: DAYS[wd], date: shortDate(date),
      items: daySlots.map((s) => {
        const d = dm.get(s.doctor_id);
        const off = abs.find((a) => (!a.doctor_id || a.doctor_id === s.doctor_id) && a.absence_date === date);
        return off
          ? { text: `${d.name} — NOT AVAILABLE${off.reason ? ` (${off.reason})` : ""}`, off: true }
          : { text: `${d.name} — ${fmtTime(s.start_time)}–${fmtTime(s.end_time)}${d.specialty ? ` (${d.specialty})` : ""}` };
      }),
    });
  }
  const sameMonth = mon.slice(0, 7) === sun.slice(0, 7);
  const monName = (s) => new Date(s + "T00:00:00Z").toLocaleDateString("en-US", { month: "long", timeZone: "UTC" });
  const range = sameMonth
    ? `${monName(mon)} ${+mon.slice(8)} – ${+sun.slice(8)}, ${sun.slice(0, 4)}`
    : `${monName(mon)} ${+mon.slice(8)} – ${monName(sun)} ${+sun.slice(8)}, ${sun.slice(0, 4)}`;
  return { range, rows };
}
async function scheduleImage(which) {
  const p = IMG_PRESETS.schedule;
  const c = document.createElement("canvas");
  await SHCAdvisory.render(c, {
    layout: "schedule", theme: p.theme, title: p.title, topIcon: p.topIcon, intro: "",
    closing1: p.c1, closing2: p.c2, ...(await scheduleImageData(which)), ...advisoryFooter(),
  });
  return SHCAdvisory.toBlob(c);
}

let makerPhoto = null;
let schedCache = {};
function makerLayout() { return IMG_PRESETS[$("#a-type").value].layout; }

function applyPreset(key) {
  const p = IMG_PRESETS[key];
  $("#a-theme").value = p.theme;
  $("#a-title").value = p.title;
  $("#a-topicon").value = p.topIcon;
  $("#a-intro").value = p.intro || "";
  $("#a-c1").value = p.c1 || "";
  $("#a-c2").value = p.c2 || "";
  if (p.layout === "announcement") {
    $("#a-main").value = p.main || "";
    $("#a-body").value = p.body || "";
    p.details.forEach(([ic, lb, val], i) => {
      $(`[data-det-icon="${i}"]`).value = ic;
      $(`[data-det-label="${i}"]`).value = lb;
      $(`[data-det-value="${i}"]`).value = val;
    });
  } else if (p.layout === "notice") {
    $("#a-date").value = tomorrowPH();
    $("#a-dateline").value = SHCAdvisory.dateLine($("#a-date").value);
    $("#a-head").value = p.headline;
    $("#a-reason").value = p.reason;
    p.services.forEach(([ic, lb], i) => {
      $(`[data-svc-icon="${i}"]`).value = ic;
      $(`[data-svc-label="${i}"]`).value = lb;
    });
  }
  $$("[data-lay]").forEach((el) => el.classList.toggle("hidden", el.dataset.lay !== p.layout));
}

async function advisoryData() {
  const layout = makerLayout();
  const d = {
    layout,
    theme: $("#a-theme").value,
    title: $("#a-title").value,
    topIcon: $("#a-topicon").value,
    intro: $("#a-intro").value.trim(),
    closing1: $("#a-c1").value.trim(),
    closing2: $("#a-c2").value.trim(),
    ...advisoryFooter(),
  };
  if (layout === "announcement") {
    d.main = $("#a-main").value.trim();
    d.body = $("#a-body").value.trim();
    d.details = [0, 1, 2, 3].map((i) => ({
      icon: $(`[data-det-icon="${i}"]`).value,
      label: $(`[data-det-label="${i}"]`).value.trim(),
      value: $(`[data-det-value="${i}"]`).value.trim(),
    }));
    d.photo = makerPhoto;
  } else if (layout === "notice") {
    d.dateLine = $("#a-dateline").value;
    d.headline = $("#a-head").value;
    d.reason = $("#a-reason").value.trim();
    d.services = [0, 1, 2].map((i) => ({ icon: $(`[data-svc-icon="${i}"]`).value, label: $(`[data-svc-label="${i}"]`).value }));
  } else {
    const week = $('input[name="a-week"]:checked').value;
    if (!schedCache[week]) schedCache[week] = await scheduleImageData(week);
    Object.assign(d, schedCache[week]);
  }
  return d;
}

function setupAdvisoryMaker() {
  const canvas = $("#a-canvas");
  schedCache = {};
  let timer;
  const draw = () => {
    clearTimeout(timer);
    timer = setTimeout(async () => {
      try { await SHCAdvisory.render(canvas, await advisoryData()); } catch (e) { toast(e.message, true); }
    }, 150);
  };
  $("#a-type").onchange = () => { applyPreset($("#a-type").value); draw(); };
  $("#a-date").onchange = () => { $("#a-dateline").value = SHCAdvisory.dateLine($("#a-date").value); draw(); };
  $$("#maker input:not([type=file]), #maker textarea, #maker select:not(#a-type)").forEach((el) => {
    el.addEventListener("input", draw);
    el.addEventListener("change", draw);
  });
  $("#a-photo").onchange = (e) => {
    const f = e.target.files[0];
    if (!f) return;
    const img = new Image();
    img.onload = () => { makerPhoto = img; $("#a-photo-x").classList.remove("hidden"); draw(); };
    img.src = URL.createObjectURL(f);
    e.target.value = "";
  };
  $("#a-photo-x").onclick = () => { makerPhoto = null; $("#a-photo-x").classList.add("hidden"); draw(); };
  applyPreset("announcement");
  draw();

  $("#a-add").onclick = (e) => busy(e.target, async () => {
    if (composer.existing.length + composer.files.length >= 10) throw new Error("This post already has 10 photos.");
    const d = await advisoryData();
    await SHCAdvisory.render(canvas, d);
    const blob = await SHCAdvisory.toBlob(canvas);
    const file = new File([blob], "announcement.png", { type: "image/png" });
    composer.files.push({ file, url: URL.createObjectURL(file) });
    if (!$("#c-msg").value.trim()) {
      $("#c-msg").value = d.layout === "schedule"
        ? (await api("preview_schedule", { week: $('input[name="a-week"]:checked').value })).text
        : SHCAdvisory.caption(d);
    }
    updatePreview();
    window.scrollTo({ top: 0, behavior: "smooth" });
    toast("Image added to the post. Check the preview, then post it.");
  });
  $("#a-dl").onclick = (e) => busy(e.target, async () => {
    await SHCAdvisory.render(canvas, await advisoryData());
    const a = document.createElement("a");
    a.href = canvas.toDataURL("image/png");
    a.download = `${($("#a-title").value || "announcement").toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`;
    a.click();
  });
}

/** Advisory image contents for a "doctor not available" notice */
function absenceImageData(abs, doctorName) {
  const allDoctors = !abs.doctor_id;
  return {
    layout: "notice",
    theme: "blue",
    topIcon: "megaphone",
    title: "PUBLIC ADVISORY",
    intro: "Please be informed that",
    dateLine: SHCAdvisory.dateLine(abs.absence_date),
    headline: allDoctors ? "THERE WILL BE NO" : "THE FOLLOWING DOCTOR IS NOT AVAILABLE",
    services: [{ icon: "doctor", label: allDoctors ? "Medical Consultation (OPD)" : doctorName }],
    reason: abs.reason ? `This is due to ${abs.reason.replace(/[.\s]+$/, "")}.` : "",
    closing1: "We apologize for any inconvenience this may cause.",
    closing2: "Thank you for your understanding and cooperation.",
    ...advisoryFooter(),
  };
}

/** Posts a "doctor not available" notice, with the advisory image if wanted */
async function postAbsence(abs, doctorName, withImage) {
  const { text } = await api("preview_absence", { absence_id: abs.id });
  if (!confirm("Post this to Facebook?\n\n" + text + (withImage ? "\n\n(+ advisory image)" : ""))) return false;
  const paths = [];
  if (withImage) {
    const c = document.createElement("canvas");
    await SHCAdvisory.render(c, absenceImageData(abs, doctorName));
    paths.push(await uploadBlob(await SHCAdvisory.toBlob(c)));
  }
  const post = check(await sb.from("posts")
    .insert({ kind: "absence", message: text, image_paths: paths, status: "draft" }).select().single());
  const res = await api("publish_post", { id: post.id });
  check(await sb.from("doctor_absences")
    .update({ fb_post_id: res.post.fb_post_id, posted_at: new Date().toISOString() }).eq("id", abs.id));
  return true;
}

function resetComposer() {
  composer = { id: null, existing: [], files: [] };
  $("#c-msg").value = "";
  $("#c-title").textContent = "New announcement";
  $('input[name="c-when"][value="now"]').checked = true;
  $("#c-at").value = "";
  updateWhen();
}

function updateWhen() {
  const when = $('input[name="c-when"]:checked').value;
  $("#c-at-wrap").classList.toggle("hidden", when !== "schedule");
  $("#c-submit").textContent = { now: "Post to Facebook", schedule: "Schedule post", draft: "Save draft" }[when];
  $("#p-when").textContent = when === "schedule" && $("#c-at").value ? `Scheduled for ${fmtWhen($("#c-at").value)}` : "Just now";
}

function updatePreview() {
  const text = $("#c-msg").value;
  $("#c-count").textContent = `${text.length} characters`;
  $("#p-text").innerHTML = text.trim() ? esc(text) : `<span class="muted">Your text will appear here.</span>`;
  const all = [
    ...composer.existing.map((p, i) => ({ url: imgUrl(p), kind: "e", i })),
    ...composer.files.map((f, i) => ({ url: f.url, kind: "f", i })),
  ];
  $("#c-previews").innerHTML = all.map((a) =>
    `<div class="ph"><img src="${a.url}" alt="" /><button data-kind="${a.kind}" data-i="${a.i}" title="Remove photo" aria-label="Remove photo">${icon("x")}</button></div>`).join("");
  $$("#c-previews button").forEach((b) => (b.onclick = () => {
    if (b.dataset.kind === "e") composer.existing.splice(+b.dataset.i, 1);
    else composer.files.splice(+b.dataset.i, 1);
    updatePreview();
  }));
  const n = all.length;
  const show = all.slice(0, 4);
  $("#p-imgs").className = "fb-imgs " + (n === 0 ? "" : n <= 4 ? "n" + n : "nmany");
  $("#p-imgs").innerHTML = show.map((a, i) =>
    i === 3 && n > 4 ? `<div class="more"><img src="${a.url}" alt="" /><span>+${n - 4}</span></div>` : `<img src="${a.url}" alt="" />`).join("");
}

async function submitPost() {
  const message = $("#c-msg").value.trim();
  const when = $('input[name="c-when"]:checked').value;
  if (!message && !composer.existing.length && !composer.files.length) throw new Error("Write something or add a photo first.");
  let scheduledAt = null;
  if (when === "schedule") {
    const v = $("#c-at").value;
    if (!v) throw new Error("Choose the date and time to post.");
    const d = new Date(v);
    if (d.getTime() < Date.now() + 60e3) throw new Error("The scheduled time must be in the future.");
    scheduledAt = d.toISOString();
  }

  // Upload new photos
  const uploaded = [];
  for (const f of composer.files) {
    uploaded.push(await uploadBlob(await resizeImage(f.file)));
  }

  const row = {
    message,
    kind: "announcement",
    image_paths: [...composer.existing, ...uploaded],
    status: when === "schedule" ? "scheduled" : "draft",
    scheduled_at: scheduledAt,
    error: null,
  };
  const saved = composer.id
    ? check(await sb.from("posts").update(row).eq("id", composer.id).select().single())
    : check(await sb.from("posts").insert(row).select().single());

  if (when === "now") {
    await api("publish_post", { id: saved.id });
    toast("Posted to Facebook.");
  } else {
    toast(when === "schedule" ? `Scheduled for ${fmtWhen(scheduledAt)}.` : "Draft saved.");
  }
  resetComposer();
  updatePreview();
  await loadPostList();
}

function postItem(p) {
  const when = p.status === "posted" ? `Posted ${fmtWhen(p.posted_at)}`
    : p.status === "scheduled" ? `Goes out ${fmtWhen(p.scheduled_at)}` : `Created ${fmtWhen(p.created_at)}`;
  const kind = { schedule: "Doctor schedule", absence: "Doctor not available", announcement: "Announcement", countdown: "Countdown" }[p.kind] || p.kind;
  const canEdit = ["draft", "scheduled", "failed"].includes(p.status) && p.kind === "announcement";
  return `<div class="item" data-id="${p.id}">
    <div class="item-top"><span class="badge ${p.status}">${p.status}</span><span class="badge kind">${kind}</span><span class="when">${when}</span></div>
    ${p.message ? `<div class="text">${esc(p.message)}</div>` : ""}
    ${p.image_paths?.length ? `<div class="thumbs">${p.image_paths.map((x) => `<img src="${imgUrl(x)}" alt="" />`).join("")}</div>` : ""}
    ${p.error && p.status === "failed" ? `<div class="err">Facebook refused this post: ${esc(p.error)}</div>` : ""}
    <div class="row">
      ${p.status === "posted" ? `<a class="btn small" href="${fbLink(p.fb_post_id)}" target="_blank" rel="noopener">${icon("external")}View on Facebook</a>` : ""}
      ${p.status !== "posted" ? `<button class="btn small primary" data-act="publish">${p.status === "failed" ? "Try again" : "Post now"}</button>` : ""}
      ${canEdit ? `<button class="btn small" data-act="edit">Edit</button>` : ""}
      <button class="btn small danger" data-act="delete">Delete</button>
    </div>
  </div>`;
}

let postCache = [];
async function loadPostList() {
  let q = sb.from("posts").select("*").order("created_at", { ascending: false }).limit(40);
  const f = $("#f-status")?.value;
  if (f) q = q.eq("status", f);
  postCache = check(await q);
  $("#post-list").innerHTML = postCache.map(postItem).join("") || `<div class="empty">No posts yet.</div>`;
  bindPostItems(loadPostList);
}

function bindPostItems(refresh) {
  $$(".item[data-id] [data-act]").forEach((btn) => {
    const id = btn.closest(".item").dataset.id;
    btn.onclick = () => busy(btn, async () => {
      const act = btn.dataset.act;
      if (act === "publish") {
        if (!confirm("Post this to Facebook now?")) return;
        await api("publish_post", { id });
        toast("Posted to Facebook.");
      } else if (act === "delete") {
        const p = check(await sb.from("posts").select("*").eq("id", id).single());
        const note = p.status === "posted" ? "\n\nThis only removes it from SHC Connect. To remove it from Facebook, delete it on the Page." : "";
        if (!confirm("Delete this post?" + note)) return;
        if (p.status !== "posted" && p.image_paths?.length) await sb.storage.from(BUCKET).remove(p.image_paths);
        check(await sb.from("posts").delete().eq("id", id));
        toast("Post deleted.");
      } else if (act === "edit") {
        if (!$("#c-msg")) await go("post");
        const p = check(await sb.from("posts").select("*").eq("id", id).single());
        composer = { id: p.id, existing: [...(p.image_paths || [])], files: [] };
        $("#c-msg").value = p.message;
        $("#c-title").textContent = "Edit post";
        if (p.status === "scheduled" && p.scheduled_at) {
          $('input[name="c-when"][value="schedule"]').checked = true;
          const local = new Date(new Date(p.scheduled_at).getTime() - new Date().getTimezoneOffset() * 60e3);
          $("#c-at").value = local.toISOString().slice(0, 16);
        } else {
          $('input[name="c-when"][value="draft"]').checked = true;
        }
        updateWhen();
        updatePreview();
        window.scrollTo({ top: 0, behavior: "smooth" });
        return;
      }
      await refresh();
    });
  });
}

/* Templates */
async function loadTemplates() {
  const list = check(await sb.from("post_templates").select("*").order("sort").order("title"));
  $("#tpl-list").innerHTML = list.map((t) => `
    <div class="item"><div class="item-top"><b>${esc(t.title)}</b>
      <span class="when"><button class="btn small" data-tedit="${t.id}">Edit</button>
      <button class="btn small danger" data-tdel="${t.id}">Delete</button></span></div>
      <div class="text">${esc(t.message)}</div></div>`).join("") || `<div class="empty">No templates yet.</div>`;
  $$("[data-tedit]").forEach((b) => (b.onclick = () => editTemplate(list.find((t) => t.id === b.dataset.tedit))));
  $$("[data-tdel]").forEach((b) => (b.onclick = () => busy(b, async () => {
    if (!confirm("Delete this template?")) return;
    check(await sb.from("post_templates").delete().eq("id", b.dataset.tdel));
    await renderPost();
  })));
}

function editTemplate(t) {
  const box = document.createElement("div");
  box.className = "item";
  box.innerHTML = `<label>Template name<input id="te-title" value="${esc(t?.title)}" /></label>
    <label>Text<textarea id="te-msg" rows="7">${esc(t?.message)}</textarea></label>
    <div class="row"><button class="btn primary small" id="te-save">Save template</button>
    <button class="btn small" id="te-from">Copy from the announcement box</button>
    <button class="btn ghost small" id="te-cancel">Cancel</button></div>`;
  const list = $("#tpl-list");
  list.prepend(box);
  $("#te-title").focus();
  $("#te-from").onclick = () => ($("#te-msg").value = $("#c-msg").value);
  $("#te-cancel").onclick = () => box.remove();
  $("#te-save").onclick = (e) => busy(e.target, async () => {
    const row = { title: $("#te-title").value.trim(), message: $("#te-msg").value };
    if (!row.title) throw new Error("Give the template a name.");
    check(t ? await sb.from("post_templates").update(row).eq("id", t.id) : await sb.from("post_templates").insert(row));
    toast("Template saved.");
    await renderPost();
  });
}

/* =====================================================================
   DOCTOR SCHEDULES
   ===================================================================== */
async function renderSchedules() {
  const today = phToday();
  const [docs, slots, absences] = await Promise.all([
    sb.from("doctors").select("*").order("sort").order("name"),
    sb.from("doctor_schedules").select("*").order("weekday").order("start_time"),
    sb.from("doctor_absences").select("*, doctors(name)").gte("absence_date", today).order("absence_date"),
  ]).then((r) => r.map(check));

  const dayOpts = DAYS.map((d, i) => `<option value="${i}" ${i === 1 ? "selected" : ""}>${d}</option>`).join("");
  view.innerHTML = `
    <div class="grid2">
      <section class="card stack">
        <div class="card-head"><h2>Doctors & weekly schedule</h2></div>
        <div class="row">
          <input id="dn-name" placeholder="Doctor's name (e.g. Dr. Juan Dela Cruz)" style="flex:2;min-width:200px" />
          <input id="dn-spec" placeholder="Specialty (optional)" style="flex:1;min-width:140px" />
          <button class="btn primary" id="dn-add">${icon("plus")}Add doctor</button>
        </div>
        <div class="stack" id="doctors">
          ${docs.map((d) => doctorBlock(d, slots.filter((s) => s.doctor_id === d.id), dayOpts)).join("") || `<div class="empty">Add your first doctor above.</div>`}
        </div>
      </section>
      <div class="stack">
        <section class="card stack">
          <h2>Doctor not available</h2>
          <label>Doctor<select id="ab-doc"><option value="">All doctors (no doctor at all)</option>
            ${docs.filter((d) => d.active).map((d) => `<option value="${d.id}">${esc(d.name)}</option>`).join("")}</select></label>
          <div class="row">
            <label style="flex:1">Date<input type="date" id="ab-date" value="${today}" min="${today}" /></label>
            <label style="flex:2">Reason (optional)<input id="ab-reason" placeholder="e.g. Training, Leave, Meeting" /></label>
          </div>
          <label class="check"><input type="checkbox" id="ab-post" checked /> Post the announcement to Facebook now</label>
          <label class="check"><input type="checkbox" id="ab-img" checked /> Include the PUBLIC ADVISORY image</label>
          <div class="row"><button class="btn primary" id="ab-add">Save</button><button class="btn" id="ab-preview">${icon("image")}Preview image</button></div>
          <canvas id="ab-canvas" class="adv-canvas hidden"></canvas>
          <div class="list">
            ${absences.map((a) => `<div class="item" data-abs="${a.id}">
              <div class="item-top"><b>${fmtDay(a.absence_date)}</b> — ${esc(a.doctors?.name ?? "All doctors")}
                ${a.posted_at ? `<span class="badge posted">posted</span>` : ""}
                <span class="when">
                  ${a.fb_post_id ? `<a class="btn small" target="_blank" rel="noopener" href="${fbLink(a.fb_post_id)}">${icon("external")}View</a>` : `<button class="btn small primary" data-aact="post">Post</button>`}
                  <button class="btn small danger" data-aact="del">Delete</button></span></div>
              ${a.reason ? `<div class="muted">${esc(a.reason)}</div>` : ""}</div>`).join("") || `<div class="empty">No upcoming absences.</div>`}
          </div>
        </section>
        <section class="card stack">
          <h2>Post the weekly schedule</h2>
          <div class="choice-row">
            <label><input type="radio" name="wk" value="this" checked /> This week</label>
            <label><input type="radio" name="wk" value="next" /> Next week</label>
          </div>
          <textarea id="wk-text" rows="12" readonly placeholder="Click Preview to see the post."></textarea>
          <label class="check"><input type="checkbox" id="wk-img" checked /> Include the schedule picture</label>
          <div class="row">
            <button class="btn" id="wk-prev">Preview</button>
            <button class="btn primary" id="wk-post">Post to Facebook</button>
          </div>
          <canvas id="wk-canvas" class="adv-canvas hidden"></canvas>
          <p class="muted">Automatic weekly posting: <b>${settings.schedule_autopost ? `ON — every ${DAYS[settings.schedule_post_day]} at ${fmtTime(settings.schedule_post_time)}` : "OFF"}</b> (change in Settings).</p>
        </section>
      </div>
    </div>`;

  $("#dn-add").onclick = (e) => busy(e.target, async () => {
    const name = $("#dn-name").value.trim();
    if (!name) throw new Error("Enter the doctor's name.");
    check(await sb.from("doctors").insert({ name, specialty: $("#dn-spec").value.trim(), sort: docs.length }));
    toast("Doctor added.");
    await renderSchedules();
  });

  $$(".doctor").forEach((el) => {
    const id = el.dataset.doc;
    $("[data-save]", el).onclick = (e) => busy(e.target, async () => {
      check(await sb.from("doctors").update({
        name: $("[data-f=name]", el).value.trim(),
        specialty: $("[data-f=spec]", el).value.trim(),
        active: $("[data-f=active]", el).checked,
      }).eq("id", id));
      toast("Saved");
      await renderSchedules();
    });
    $("[data-del]", el).onclick = (e) => busy(e.target, async () => {
      if (!confirm("Delete this doctor and their whole schedule?")) return;
      check(await sb.from("doctors").delete().eq("id", id));
      await renderSchedules();
    });
    $("[data-addslot]", el).onclick = (e) => busy(e.target, async () => {
      const start = $("[data-s=start]", el).value, end = $("[data-s=end]", el).value;
      if (!start || !end || end <= start) throw new Error("Check the start and end time.");
      check(await sb.from("doctor_schedules").insert({
        doctor_id: id, weekday: +$("[data-s=day]", el).value, start_time: start, end_time: end, note: $("[data-s=note]", el).value.trim(),
      }));
      await renderSchedules();
    });
    $$("[data-delslot]", el).forEach((b) => (b.onclick = () => busy(b, async () => {
      check(await sb.from("doctor_schedules").delete().eq("id", b.dataset.delslot));
      await renderSchedules();
    })));
  });

  $("#ab-add").onclick = (e) => busy(e.target, async () => {
    const date = $("#ab-date").value;
    if (!date) throw new Error("Choose the date.");
    const row = check(await sb.from("doctor_absences").insert({
      doctor_id: $("#ab-doc").value || null, absence_date: date, reason: $("#ab-reason").value.trim(),
    }).select().single());
    if ($("#ab-post").checked) {
      const name = docs.find((d) => d.id === row.doctor_id)?.name ?? "";
      if (await postAbsence(row, name, $("#ab-img").checked)) toast("Announcement posted.");
      else toast("Saved. Not posted to Facebook.");
    } else toast("Saved");
    await renderSchedules();
  });

  $("#ab-preview").onclick = (e) => busy(e.target, async () => {
    const docId = $("#ab-doc").value || null;
    const abs = { doctor_id: docId, absence_date: $("#ab-date").value, reason: $("#ab-reason").value.trim() };
    const c = $("#ab-canvas");
    c.classList.remove("hidden");
    await SHCAdvisory.render(c, absenceImageData(abs, docs.find((d) => d.id === docId)?.name ?? ""));
  });

  $$("[data-abs]").forEach((el) => {
    const id = el.dataset.abs;
    $$("[data-aact]", el).forEach((b) => (b.onclick = () => busy(b, async () => {
      if (b.dataset.aact === "del") {
        if (!confirm("Delete this absence?")) return;
        check(await sb.from("doctor_absences").delete().eq("id", id));
      } else {
        const abs = absences.find((a) => a.id === id);
        if (!(await postAbsence(abs, abs.doctors?.name ?? "", true))) return;
        toast("Announcement posted.");
      }
      await renderSchedules();
    })));
  });

  const week = () => $('input[name="wk"]:checked').value;
  const showSchedImage = async () => {
    const c = $("#wk-canvas");
    if (!$("#wk-img").checked) { c.classList.add("hidden"); return null; }
    const blob = await scheduleImage(week());
    const img = new Image();
    img.src = URL.createObjectURL(blob);
    await img.decode();
    c.width = img.width; c.height = img.height;
    c.getContext("2d").drawImage(img, 0, 0);
    c.classList.remove("hidden");
    return blob;
  };
  $("#wk-prev").onclick = (e) => busy(e.target, async () => {
    $("#wk-text").value = (await api("preview_schedule", { week: week() })).text;
    await showSchedImage();
  });
  $("#wk-post").onclick = (e) => busy(e.target, async () => {
    const { text } = await api("preview_schedule", { week: week() });
    $("#wk-text").value = text;
    const blob = await showSchedImage();
    if (!confirm("Post this schedule to Facebook?" + (blob ? " (with picture)" : ""))) return;
    const paths = blob ? [await uploadBlob(blob)] : [];
    const post = check(await sb.from("posts")
      .insert({ kind: "schedule", message: text, image_paths: paths, status: "draft" }).select().single());
    await api("publish_post", { id: post.id });
    toast("Schedule posted.");
  });
}

function doctorBlock(d, slots, dayOpts) {
  return `<div class="doctor ${d.active ? "" : "off"}" data-doc="${d.id}">
    <div class="doctor-head">
      <input data-f="name" value="${esc(d.name)}" />
      <input data-f="spec" value="${esc(d.specialty)}" placeholder="Specialty" />
      <label class="check"><input type="checkbox" data-f="active" ${d.active ? "checked" : ""} /> Active</label>
      <button class="btn small" data-save>Save</button>
      <button class="btn small danger" data-del>Delete</button>
    </div>
    <div class="slots">
      ${slots.map((s) => `<div class="slot"><b>${DAYS[s.weekday]}</b> ${fmtTime(s.start_time)} – ${fmtTime(s.end_time)}
        ${s.note ? `<span class="muted">· ${esc(s.note)}</span>` : ""}
        <button class="btn small ghost danger" data-delslot="${s.id}" title="Remove this time" aria-label="Remove this time">${icon("x")}</button></div>`).join("") || `<span class="muted">No schedule yet.</span>`}
    </div>
    <div class="slot-add">
      <select data-s="day">${dayOpts}</select>
      <input type="time" data-s="start" value="08:00" />
      <input type="time" data-s="end" value="12:00" />
      <input data-s="note" placeholder="Note (optional)" />
      <button class="btn small" data-addslot>${icon("plus")}Add</button>
    </div>
  </div>`;
}

/* =====================================================================
   COUNTDOWN SERIES
   ===================================================================== */
const CD_EVENTS = {
  christmas: {
    name: "Christmas", month: 12, day: 25, theme: "xmas", topIcon: "tree", emoji: "🎄",
    title: "CHRISTMAS COUNTDOWN", dayTitle: "MERRY CHRISTMAS", greeting: "Merry Christmas!",
    closing: "Merry Christmas from all of us at the health center!",
  },
  newyear: {
    name: "New Year", month: 1, day: 1, theme: "newyear", topIcon: "firework", emoji: "🎆",
    title: "NEW YEAR COUNTDOWN", dayTitle: "HAPPY NEW YEAR", greeting: "Happy New Year!",
    closing: "A safe and healthy New Year to everyone!",
  },
  custom: {
    name: "", theme: "blue", topIcon: "calendar", emoji: "📢",
    title: "COUNTDOWN", dayTitle: "", greeting: "", closing: "From all of us at Babak Super Health Center.",
  },
};

/* Pre-written tips: [icon, label, title, [points]] by days to go (0 = the day itself) */
const CD_TIPS = {
  christmas: {
    6: ["heart", "Healthy holiday tip", "Stay active during the holiday rush", ["Take a 30-minute walk every day.", "Use the stairs and walk when you can.", "Get 7 to 8 hours of sleep."]],
    5: ["info", "Healthy holiday tip", "Wash your hands, protect your family", ["Wash hands with soap before cooking and eating.", "Cover your cough and sneeze.", "Stay home if you are sick."]],
    4: ["plate", "Healthy holiday tip", "Enjoy the Noche Buena, but eat in moderation", ["Go easy on salty, fatty and sweet food, especially if you have high blood pressure or diabetes.", "Fill half your plate with fruits and vegetables.", "Drink water instead of soft drinks and alcohol."]],
    3: ["plate", "Food safety", "Keep holiday leftovers safe", ["Refrigerate leftovers within 2 hours after eating.", "Reheat food until it is steaming hot.", "When in doubt, throw it out."]],
    2: ["shield", "Safe travel", "Going home for the holidays?", ["Get enough rest before a long trip.", "Never drink and drive.", "Always wear a helmet or seatbelt."]],
    1: ["pill", "Maintenance medicines", "Don't skip your maintenance medicines", ["Keep taking your medicines for blood pressure and diabetes, even on holidays.", "Make sure you have enough medicine for the holidays.", "Avoid too much salty food and alcohol."]],
    0: ["heart", "Season's greetings", "Merry Christmas from Babak Super Health Center", ["Rest well and enjoy time with your family.", "For emergencies, go to the nearest hospital right away.", "Thank you for trusting us this year."]],
  },
  newyear: {
    6: ["heart", "Healthy holiday tip", "Bounce back after Christmas", ["Go back to regular meals with more vegetables.", "Drink plenty of water.", "Take a 30-minute walk each day."]],
    5: ["shield", "Iwas Paputok", "Welcome the New Year with all ten fingers", ["Skip firecrackers. Celebrate with torotot, lights and music instead.", "Join your barangay's community fireworks display instead of lighting your own.", "Keep pets indoors and calm."]],
    4: ["shield", "Iwas Paputok", "Keep children safe from firecrackers", ["Never let children light or pick up firecrackers.", "Do not pick up unexploded firecrackers.", "Stay indoors at midnight to avoid stray bullets."]],
    3: ["info", "First aid", "If a firecracker injures someone", ["Go to the nearest health facility right away.", "Do not put toothpaste, oil or other home remedies on burns.", "Ask about an anti-tetanus shot for any firecracker wound."]],
    2: ["heart", "Healthy holiday tip", "Go easy on alcohol", ["Drink in moderation, or not at all.", "Never drink and drive.", "Alternate each drink with a glass of water."]],
    1: ["plate", "Media Noche", "Plan a healthier Media Noche", ["Round fruits are a tradition, and they are healthy too.", "Limit salty, fatty and sweet food.", "Wash hands before preparing and eating food."]],
    0: ["heart", "New Year wishes", "A healthy New Year to every family", ["Start the year with a check-up at your health center.", "For emergencies, go to the nearest hospital right away.", "Thank you for trusting us this year."]],
  },
};
const CD_GENERIC = [
  ["heart", "Healthy tip", "Move more every day", ["Take a 30-minute walk.", "Stretch after sitting for a long time.", "Play outdoors with your kids."]],
  ["plate", "Healthy tip", "Eat a balanced plate", ["Half fruits and vegetables.", "A quarter rice or root crops.", "A quarter fish, meat, eggs or beans."]],
  ["info", "Healthy tip", "Clean hands save lives", ["Wash with soap for 20 seconds.", "Wash before eating and after using the toilet.", "Teach children to wash their hands."]],
  ["heart", "Healthy tip", "Drink enough water", ["Drink 8 glasses of water a day.", "Choose water over soft drinks.", "Drink more when the weather is hot."]],
];

const pad2 = (n) => String(n).padStart(2, "0");
const daysBetween = (a, b) => Math.round((new Date(b + "T00:00:00Z") - new Date(a + "T00:00:00Z")) / 86400000);
let cd = null;

function cdEventDate(key, customDate) {
  if (key === "custom") return customDate || addDaysStr(phToday(), 7);
  const today = phToday(), y = +today.slice(0, 4), e = CD_EVENTS[key];
  let d = `${y}-${pad2(e.month)}-${pad2(e.day)}`;
  if (d < today) d = `${y + 1}-${pad2(e.month)}-${pad2(e.day)}`;
  return d;
}
function cdDefaultTip(key, daysToGo, idx) {
  const t = (CD_TIPS[key] || {})[daysToGo] || CD_GENERIC[idx % CD_GENERIC.length];
  return { tipIcon: t[0], tipLabel: t[1], tipTitle: t[2], tipPoints: [...t[3]] };
}
function cdEventInfo() {
  const e = { ...CD_EVENTS[cd.event] };
  if (cd.event === "custom") {
    e.name = cd.customName || "the event";
    e.dayTitle = (cd.customName || "Today").toUpperCase();
    e.greeting = cd.customName ? `${cd.customName} is today!` : "Today is the day!";
  }
  return e;
}
function cdImageData(date, data) {
  const e = cdEventInfo();
  const days = daysBetween(date, cd.eventDate);
  return {
    layout: "countdown", theme: e.theme, topIcon: e.topIcon,
    title: days > 0 ? e.title : e.dayTitle, days,
    until: `until ${e.name}`, eventDate: SHCAdvisory.longDate(cd.eventDate).replace(/^/, SHCAdvisory.weekday(cd.eventDate) + ", "),
    greeting: e.greeting, ...data, closing1: e.closing, closing2: "", ...advisoryFooter(),
  };
}
function cdCaption(date, data) {
  const e = cdEventInfo();
  const days = daysBetween(date, cd.eventDate);
  const head = days > 0 ? `${days} ${days === 1 ? "DAY" : "DAYS"} TO GO until ${e.name}!` : e.greeting;
  return [`${e.emoji} ${head}`, "", `${data.tipLabel}: ${data.tipTitle}`,
    ...data.tipPoints.filter(Boolean).map((p) => `• ${p}`), "", e.closing].join("\n");
}
const cdSeriesKey = () => `${cd.event}-${cd.eventDate}`;
function cdDates() {
  const out = [];
  const last = cd.greetingDay ? cd.eventDate : addDaysStr(cd.eventDate, -1);
  for (let d = cd.start; d <= last && out.length < 31; d = addDaysStr(d, 1)) out.push(d);
  return out;
}

async function renderCountdown() {
  const today = phToday();
  if (!cd) {
    const md = today.slice(5);
    const ev = md >= "12-26" || md <= "01-01" ? "newyear" : "christmas";
    cd = { event: ev, customName: "", customDate: "", time: "07:00", greetingDay: true, selected: null, editing: null };
    cdResetDates();
  }
  await cdLoad();
  const e = cdEventInfo();
  $("#page-actions").innerHTML = `<button class="btn" id="cd-cancel">Cancel unposted</button>
    <button class="btn primary" id="cd-schedule">${icon("send")}Schedule all</button>`;
  view.innerHTML = `
    <section class="card">
      <div class="row" style="gap:14px;align-items:flex-end">
        <label style="width:220px">Countdown to<select id="cd-event">
          <option value="christmas">Christmas</option><option value="newyear">New Year</option><option value="custom">Other event</option></select></label>
        <label style="width:200px" class="${cd.event === "custom" ? "" : "hidden"}">Event name<input id="cd-name" value="${esc(cd.customName)}" placeholder="e.g. Immunization Week" /></label>
        <label style="width:170px">Event date<input type="date" id="cd-date" value="${cd.eventDate}" ${cd.event === "custom" ? "" : "disabled"} /></label>
        <label style="width:170px">Start on<input type="date" id="cd-start" value="${cd.start}" max="${cd.eventDate}" /></label>
        <label style="width:150px">Post every day at<input type="time" id="cd-time" value="${cd.time}" /></label>
        <label class="check" style="margin-bottom:10px"><input type="checkbox" id="cd-greet" ${cd.greetingDay ? "checked" : ""} /> Post a greeting on the day itself</label>
      </div>
    </section>
    <div class="grid2" style="grid-template-columns:minmax(0,1.45fr) minmax(0,1fr)">
      <section class="card">
        <div class="card-head"><h2>Daily posts</h2><span class="muted">Tips are pre-written. Click a day to preview or edit it.</span></div>
        <div class="list" id="cd-list"></div>
      </section>
      <div class="stack maker-preview">
        <section class="card">
          <div class="card-head"><h2 id="cd-prev-title">Preview</h2><span id="cd-prev-badge"></span></div>
          <canvas id="cd-canvas" class="adv-canvas"></canvas>
          <p class="muted" id="cd-prev-when" style="margin:10px 0 0"></p>
        </section>
        <section class="card stack hidden" id="cd-editor"></section>
      </div>
    </div>`;
  $("#cd-event").value = cd.event;
  $("#cd-event").onchange = (ev) => { cd.event = ev.target.value; cd.touched = false; cd.selected = null; cd.editing = null; cdResetDates(); renderCountdown(); };
  $("#cd-name").oninput = (ev) => { cd.customName = ev.target.value; cdDraw(); };
  $("#cd-date").onchange = (ev) => { cd.customDate = ev.target.value; cd.touched = false; cdResetDates(); renderCountdown(); };
  $("#cd-start").onchange = (ev) => { cd.start = ev.target.value; cd.touched = true; renderCountdown(); };
  $("#cd-time").onchange = (ev) => { cd.time = ev.target.value || "07:00"; cdList(); cdDraw(); };
  $("#cd-greet").onchange = (ev) => { cd.greetingDay = ev.target.checked; renderCountdown(); };
  $("#cd-schedule").onclick = (ev) => busy(ev.target, cdScheduleAll);
  $("#cd-cancel").onclick = (ev) => busy(ev.target, cdCancel);
  cdList();
  cdDraw();
  cdEditor();
}

function cdResetDates() {
  cd.eventDate = cdEventDate(cd.event, cd.customDate);
  const today = phToday();
  const earliest = addDaysStr(cd.eventDate, -6);
  cd.start = earliest > today ? earliest : today;
  if (cd.start > cd.eventDate) cd.start = cd.eventDate;
}

/* Load saved days and their posts for this series */
async function cdLoad() {
  const rows = check(await sb.from("countdown_items").select("*").eq("series", cdSeriesKey()));
  const ids = rows.map((r) => r.post_id).filter(Boolean);
  const posts = ids.length ? check(await sb.from("posts").select("id,status,scheduled_at,posted_at,fb_post_id,image_paths").in("id", ids)) : [];
  const pm = new Map(posts.map((p) => [p.id, p]));
  cd.saved = new Map(rows.map((r) => [r.item_date, { ...r, post: pm.get(r.post_id) || null }]));
  // If this series was scheduled before, start from its first saved day and keep its time
  if (rows.length && !cd.touched) {
    const first = rows.map((r) => r.item_date).sort()[0];
    if (first < cd.start) cd.start = first;
    const anyPost = posts.find((p) => p.scheduled_at);
    if (anyPost) cd.time = new Date(new Date(anyPost.scheduled_at).getTime() + 8 * 3600e3).toISOString().slice(11, 16);
    cd.touched = true;
  }
  cd.items = cdDates().map((date, i) => {
    const s = cd.saved.get(date);
    return { date, data: s?.data?.tipTitle ? s.data : cdDefaultTip(cd.event, daysBetween(date, cd.eventDate), i), saved: s || null };
  });
  if (!cd.selected || !cd.items.some((it) => it.date === cd.selected)) cd.selected = cd.items[0]?.date || null;
}

function cdWhen(date) {
  return new Date(`${date}T${cd.time}:00+08:00`);
}
function cdList() {
  const box = $("#cd-list");
  if (!cd.items.length) { box.innerHTML = `<div class="empty">The start date is after the event. Choose an earlier start date.</div>`; return; }
  box.innerHTML = cd.items.map((it) => {
    const days = daysBetween(it.date, cd.eventDate);
    const st = it.saved?.post?.status;
    const label = days > 0 ? `${days} ${days === 1 ? "day" : "days"} to go` : "On the day";
    const d = new Date(it.date + "T00:00:00Z");
    return `<div class="item cd-row ${it.date === cd.selected ? "sel" : ""}" data-date="${it.date}">
      <b>${d.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" })}</b>
      <span>${d.toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}</span>
      <span class="badge kind">${label}</span>
      <span class="cd-title">${esc(it.data.tipTitle)}</span>
      ${st ? `<span class="badge ${st}">${st}</span>` : `<span class="badge">not scheduled</span>`}
      <button class="btn small" data-edit="${it.date}">Edit</button>
    </div>`;
  }).join("");
  $$(".cd-row").forEach((row) => (row.onclick = (ev) => {
    cd.selected = row.dataset.date;
    if (ev.target.dataset.edit) cd.editing = row.dataset.date;
    cdList(); cdDraw(); cdEditor();
  }));
}

async function cdDraw() {
  const it = cd.items.find((x) => x.date === cd.selected);
  const c = $("#cd-canvas");
  if (!it || !c) return;
  const d = new Date(it.date + "T00:00:00Z");
  $("#cd-prev-title").textContent = d.toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", timeZone: "UTC" });
  const st = it.saved?.post?.status;
  $("#cd-prev-badge").innerHTML = st ? `<span class="badge ${st}">${st}</span>` : "";
  $("#cd-prev-when").textContent = st === "posted"
    ? `Posted ${fmtWhen(it.saved.post.posted_at)}.`
    : `${st === "scheduled" ? "Goes out" : "Would go out"} ${fmtWhen(cdWhen(it.date).toISOString())}.`;
  await SHCAdvisory.render(c, cdImageData(it.date, it.data));
}

function cdEditor() {
  const box = $("#cd-editor");
  const it = cd.items.find((x) => x.date === cd.editing);
  if (!it) { box.classList.add("hidden"); return; }
  const posted = it.saved?.post?.status === "posted";
  box.classList.remove("hidden");
  box.innerHTML = `
    <div class="card-head" style="margin:0"><h2>Edit tip</h2><button class="btn small ghost" id="cde-close">Close</button></div>
    ${posted ? `<p class="help">This day is already posted. Changes here won't change the Facebook post.</p>` : ""}
    <div class="row">
      <label style="flex:1;min-width:140px">Icon<select id="cde-icon">${iconOptions(false)}</select></label>
      <label style="flex:2;min-width:180px">Label<input id="cde-label" value="${esc(it.data.tipLabel)}" /></label>
    </div>
    <label>Title<input id="cde-title" value="${esc(it.data.tipTitle)}" /></label>
    ${[0, 1, 2].map((i) => `<label>Point ${i + 1}<input data-cde-point="${i}" value="${esc(it.data.tipPoints[i] || "")}" /></label>`).join("")}
    <div class="row">
      <button class="btn primary" id="cde-save">Save tip</button>
      <button class="btn" id="cde-reset">Use the pre-written tip</button>
    </div>`;
  $("#cde-icon").value = it.data.tipIcon;
  const read = () => ({
    tipIcon: $("#cde-icon").value, tipLabel: $("#cde-label").value.trim(), tipTitle: $("#cde-title").value.trim(),
    tipPoints: [0, 1, 2].map((i) => $(`[data-cde-point="${i}"]`).value.trim()).filter(Boolean),
  });
  $$("#cd-editor input, #cd-editor select").forEach((el) => el.addEventListener("input", () => { it.data = read(); cdDraw(); }));
  $("#cde-close").onclick = () => { cd.editing = null; cdEditor(); };
  $("#cde-reset").onclick = () => {
    it.data = cdDefaultTip(cd.event, daysBetween(it.date, cd.eventDate), cd.items.indexOf(it));
    cdEditor(); cdDraw(); cdList();
  };
  $("#cde-save").onclick = (ev) => busy(ev.target, async () => {
    it.data = read();
    if (!it.data.tipTitle) throw new Error("Write a title for the tip.");
    if (it.saved?.post && ["scheduled", "draft", "failed"].includes(it.saved.post.status)) {
      await cdScheduleOne(it);
      toast("Tip saved and the scheduled post updated.");
    } else {
      check(await sb.from("countdown_items").upsert(
        { series: cdSeriesKey(), item_date: it.date, data: it.data, updated_at: new Date().toISOString() },
        { onConflict: "series,item_date" }));
      toast("Tip saved.");
    }
    await cdLoad(); cdList(); cdDraw();
  });
}

/* Makes the picture, uploads it and creates or updates the scheduled post */
async function cdScheduleOne(it) {
  const c = document.createElement("canvas");
  await SHCAdvisory.render(c, cdImageData(it.date, it.data));
  const path = await uploadBlob(await SHCAdvisory.toBlob(c));
  const row = {
    kind: "countdown", message: cdCaption(it.date, it.data), image_paths: [path],
    status: "scheduled", scheduled_at: cdWhen(it.date).toISOString(), error: null,
  };
  let postId = it.saved?.post_id;
  const old = it.saved?.post;
  if (postId && old && old.status !== "posted" && old.status !== "publishing") {
    check(await sb.from("posts").update(row).eq("id", postId));
    if (old.image_paths?.length) await sb.storage.from(BUCKET).remove(old.image_paths);
  } else {
    postId = check(await sb.from("posts").insert(row).select("id").single()).id;
  }
  check(await sb.from("countdown_items").upsert(
    { series: cdSeriesKey(), item_date: it.date, data: it.data, post_id: postId, updated_at: new Date().toISOString() },
    { onConflict: "series,item_date" }));
}

async function cdScheduleAll() {
  const todo = cd.items.filter((it) => !["posted", "publishing"].includes(it.saved?.post?.status));
  if (!todo.length) { toast("Every day in this countdown is already posted."); return; }
  const late = todo.filter((it) => cdWhen(it.date) < new Date());
  const msg = `Schedule ${todo.length} post${todo.length > 1 ? "s" : ""}, one each day at ${fmtTime(cd.time)}?` +
    (late.length ? `\n\n${late.length} of them ${late.length > 1 ? "are" : "is"} already past ${fmtTime(cd.time)} and will go out within 5 minutes.` : "");
  if (!confirm(msg)) return;
  const btn = $("#cd-schedule");
  for (let i = 0; i < todo.length; i++) {
    btn.textContent = `Scheduling ${i + 1} of ${todo.length}…`;
    await cdScheduleOne(todo[i]);
  }
  toast(`${todo.length} countdown post${todo.length > 1 ? "s" : ""} scheduled.`);
  await renderCountdown();
}

async function cdCancel() {
  const waiting = cd.items.filter((it) => it.saved?.post && ["scheduled", "draft", "failed"].includes(it.saved.post.status));
  if (!waiting.length) { toast("Nothing to cancel. No posts are waiting in this countdown."); return; }
  if (!confirm(`Cancel ${waiting.length} post${waiting.length > 1 ? "s" : ""} that ${waiting.length > 1 ? "haven't" : "hasn't"} gone out yet? Your edited tips are kept.`)) return;
  for (const it of waiting) {
    check(await sb.from("countdown_items").update({ post_id: null }).eq("series", cdSeriesKey()).eq("item_date", it.date));
    if (it.saved.post.image_paths?.length) await sb.storage.from(BUCKET).remove(it.saved.post.image_paths);
    check(await sb.from("posts").delete().eq("id", it.saved.post_id));
  }
  toast("Countdown posts cancelled.");
  await renderCountdown();
}

/* =====================================================================
   SETTINGS
   ===================================================================== */
async function renderSettings() {
  await loadSettings();
  const s = settings;
  const { data: auth } = await sb.auth.getUser();
  view.innerHTML = `
    <div class="grid2">
      <section class="card stack">
        <h2>Facebook Page</h2>
        <label>Page name (shown in SHC Connect)<input id="s-name" value="${esc(s.page_name)}" /></label>
        <label>Page ID<input id="s-page" value="${esc(s.page_id)}" placeholder="e.g. 102345678901234" /></label>
        <div class="help">Find it in the Graph API Explorer with <code>SHCBabak?fields=id,name</code>, or on Facebook under About, Page transparency. The Page token is kept safely in Supabase secrets, not here.</div>
        <div class="row"><button class="btn" id="s-test">Test connection</button><span id="s-test-out" class="muted"></span></div>
      </section>
      <section class="card stack">
        <h2>Automatic weekly schedule</h2>
        <label class="check"><input type="checkbox" id="s-auto" ${s.schedule_autopost ? "checked" : ""} /> Post the doctor's schedule automatically every week</label>
        <div class="row">
          <label style="flex:1">Day<select id="s-day">${DAYS.map((d, i) => `<option value="${i}" ${i === s.schedule_post_day ? "selected" : ""}>${d}</option>`).join("")}</select></label>
          <label style="flex:1">Time (Philippine time)<input type="time" id="s-time" value="${esc(s.schedule_post_time)}" /></label>
        </div>
        <div class="help">Posting on Friday, Saturday or Sunday shares <b>next week's</b> schedule. Monday to Thursday shares <b>this week's</b>.</div>
      </section>
    </div>
    <section class="card stack">
      <h2>Advisory image — bottom part</h2>
      <div class="row">
        <label style="flex:1;min-width:220px">Email<input id="s-aemail" value="${esc(s.advisory_email)}" /></label>
        <label style="flex:1;min-width:160px">Phone<input id="s-aphone" value="${esc(s.advisory_phone)}" /></label>
        <label style="flex:1;min-width:220px">Address<input id="s-aaddr" value="${esc(s.advisory_address)}" /></label>
      </div>
      <div class="row">
        <label style="flex:1;min-width:220px">Health center name<input id="s-acenter" value="${esc(s.advisory_center)}" /></label>
        <label style="flex:1;min-width:220px">Tagline<input id="s-atag" value="${esc(s.advisory_tagline)}" /></label>
      </div>
      ${s.advisory_email === undefined ? `<p class="error">Run the update SQL in Supabase first (see README "Advisory image update").</p>` : ""}
    </section>
    <section class="card stack">
      <h2>Post wording</h2>
      <label>Schedule post — top line<input id="s-head" value="${esc(s.schedule_header)}" /></label>
      <label>Schedule post — ending<textarea id="s-foot" rows="2">${esc(s.schedule_footer)}</textarea></label>
      <label>"Doctor not available" post<textarea id="s-abs" rows="6">${esc(s.absence_template)}</textarea></label>
      <div class="help">You can use <code>{date}</code>, <code>{doctor}</code> and <code>{reason}</code> in the "Doctor not available" post.</div>
      <div class="row"><button class="btn primary" id="s-save">Save settings</button></div>
    </section>
    <section class="card"><p class="muted">Signed in as <b>${esc(auth?.user?.email)}</b>. To add a staff account, open Supabase, then Authentication, Users, Add user.</p></section>`;

  $("#s-save").onclick = (e) => busy(e.target, async () => {
    check(await sb.from("settings").update({
      page_name: $("#s-name").value.trim(),
      page_id: $("#s-page").value.trim(),
      schedule_autopost: $("#s-auto").checked,
      schedule_post_day: +$("#s-day").value,
      schedule_post_time: $("#s-time").value || "18:00",
      schedule_header: $("#s-head").value,
      schedule_footer: $("#s-foot").value,
      absence_template: $("#s-abs").value,
      ...(s.advisory_email === undefined ? {} : {
        advisory_email: $("#s-aemail").value.trim(),
        advisory_phone: $("#s-aphone").value.trim(),
        advisory_address: $("#s-aaddr").value.trim(),
        advisory_center: $("#s-acenter").value.trim(),
        advisory_tagline: $("#s-atag").value.trim(),
      }),
      updated_at: new Date().toISOString(),
    }).eq("id", 1));
    await loadSettings();
    toast("Settings saved.");
  });
  $("#s-test").onclick = (e) => busy(e.target, async () => {
    $("#s-test-out").textContent = "";
    const { page } = await api("test_connection");
    $("#s-test-out").innerHTML = `Connected to <b>${esc(page.name)}</b>${page.followers_count != null ? `, ${Number(page.followers_count).toLocaleString()} followers` : ""}`;
  });
}

init();
