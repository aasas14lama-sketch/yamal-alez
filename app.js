// جدارية يا مال العز
// رابط الطلاب:  /#b=رمز الجدارية
// رابط المعلم:  /#b=رمز الجدارية&t=رمز المعلم  (يُحفظ في جهاز المعلم ثم يُزال من شريط العنوان)
{
const SUGG = ["شكرًا لكم يا حماة الوطن، أنتم العزّ والفخر، حفظكم الله.","ننام آمنين لأنكم ساهرون على حدودنا، جزاكم الله خيرًا.","يا مال العز.. أنتم الدرع الحصين لوطننا الغالي.","دعواتنا لكم في كل صلاة أن يحفظكم الله ويردّكم سالمين.","أنتم قدوتنا في الشجاعة والتضحية وحب الوطن."];
// وضع تجريبي (#demo): بيانات مثال بلا قاعدة بيانات، للعرض والتسويق
const DEMO = /(^|[#&])demo\b/.test(location.hash);
const demoPosts = ["شكرًا لكم يا حماة الوطن، أنتم العزّ والفخر.","ننام آمنين لأنكم ساهرون على حدودنا.","يا مال العز.. أنتم الدرع الحصين لوطننا الغالي.","دعواتنا لكم أن يحفظكم الله ويردّكم سالمين.","أنتم قدوتنا في الشجاعة والتضحية.","فخورون بكم يا أبطال الوطن."]
  .map((m, i) => ({ id: i + 1, name: ["سارة","محمد","ريم","عبدالله","لمى","فهد"][i], message: m, created_at: new Date().toISOString() })).reverse();
const rpc = DEMO ? async (fn, a) => {
  if (fn === "get_board") return [{ teacher: "معلمة|أ. اسم المعلمة", school: "اسم المدرسة", area: "وزارة التعليم|إدارة التعليم بالمنطقة", principal: "مديرة|أ. اسم المديرة" }];
  if (fn === "get_posts") return demoPosts.map(p => ({ ...p, total: demoPosts.length }));
  if (fn === "get_posts_after") return [];
  if (fn === "get_total") return demoPosts.length;
  if (fn === "add_post") { demoPosts.unshift({ id: Date.now(), name: a.p_name, message: a.p_message, created_at: new Date().toISOString() }); return true; }
  return false;
} : window.yamalRpc;
const $ = id => document.getElementById(id);
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const ar = n => String(n).replace(/\d/g, d => "٠١٢٣٤٥٦٧٨٩"[d]);
const clean = (s, n) => (s || "").replace(/[\u0000-\u001f]/g, " ").trim().slice(0, n);
const hex = (s, n) => (s || "").toLowerCase().replace(/[^a-f0-9]/g, "").slice(0, n);

let h; try { h = new URLSearchParams(location.hash.slice(1)); } catch (e) { h = new URLSearchParams(); }
const CODE = DEMO ? "demo" : hex(h.get("b"), 32);
const TKEY = "yamal-t-" + CODE;
let token = hex(h.get("t"), 64);
if (CODE && token) {
  try { localStorage.setItem(TKEY, token); } catch (e) {}
  try { history.replaceState(null, "", location.pathname + location.search + "#b=" + CODE); } catch (e) {}
} else if (CODE) {
  try { token = localStorage.getItem(TKEY) || ""; } catch (e) {}
}
const studentLink = location.origin + location.pathname + "#b=" + CODE;
if (new URLSearchParams(location.search).has("tv")) document.body.classList.add("tv");

let known = new Set(), first = true, total = 0, posts = [];

function render() {
  $("count").textContent = ar(total);
  const add = `<button type="button" class="add" id="addCard"><span class="plus">+</span>أضف كلمة</button>`;
  const cards = posts.map((p, i) => {
    const isNew = !first && !known.has(p.id);
    return `<article class="card${isNew ? " new" : ""}"><span class="n">${ar(total - i)}</span>` +
      `<button type="button" class="del" data-id="${Number(p.id)}" aria-label="حذف الكلمة">×</button>` +
      `<p>${esc(p.message)}</p>${p.name ? `<div class="who">${esc(p.name)}</div>` : ""}</article>`;
  }).join("");
  $("grid").innerHTML = add + (posts.length ? cards : `<p class="empty">لا توجد كلمات بعد.. كن أول من يكتب لأبطالنا</p>`);
  posts.forEach(p => known.add(p.id));
  first = false;
}

// تحميل كامل (عند الفتح، وبعد الحذف، وكل دقيقتين)
let lastId = 0, lastFull = 0, ticks = 0, incremental = true;
const maxId = list => list.reduce((m, p) => Math.max(m, Number(p.id) || 0), 0);
async function load() {
  try {
    posts = (await rpc("get_posts", { p_code: CODE })) || [];
    total = posts.length ? Number(posts[0].total) : 0;
    lastId = maxId(posts); lastFull = Date.now();
    render();
  } catch (e) {
    if (first) { $("grid").innerHTML = `<p class="empty">تعذّر تحميل الكلمات الآن، ستُعاد المحاولة تلقائياً.</p>`; }
  }
}

// تحديث خفيف: يجلب الكلمات الجديدة فقط، ويتوقف حين تكون الصفحة مخفية (يوفّر الخطة المجانية)
async function tick() {
  if (document.hidden) return;
  ticks++;
  if (!incremental || Date.now() - lastFull > 120000) { await load(); return; }
  try {
    const fresh = (await rpc("get_posts_after", { p_code: CODE, p_after: lastId })) || [];
    if (fresh.length) {
      posts = fresh.concat(posts).slice(0, 300);
      total = Number(fresh[0].total);
      lastId = Math.max(lastId, maxId(fresh));
      if (total !== posts.length && posts.length < 300) { await load(); return; }   // حُذفت كلمات في جهاز آخر
      render();
    } else if (ticks % 4 === 0) {
      const t = Number(await rpc("get_total", { p_code: CODE }));
      if (t !== total) await load();
    }
  } catch (e) { incremental = false; await load(); }   // إن لم تكن الدالة الجديدة موجودة نعود للتحميل الكامل
}

/* ---------- نوافذ ---------- */
function openOv(id) { $(id).classList.add("on"); setTimeout(() => { const f = $(id).querySelector("textarea,button.dark"); if (f) f.focus(); }, 30); }
function closeOv() { document.querySelectorAll(".ov.on").forEach(o => o.classList.remove("on")); }
document.querySelectorAll("[data-close]").forEach(b => b.addEventListener("click", closeOv));
document.querySelectorAll(".ov").forEach(o => o.addEventListener("click", e => { if (e.target === o) closeOv(); }));
document.addEventListener("keydown", e => { if (e.key === "Escape") closeOv(); });

/* ---------- إضافة كلمة ---------- */
function openAdd() { $("aMsg").textContent = ""; openOv("ovAdd"); }
async function send(e) {
  e.preventDefault();
  const message = clean($("mText").value, 250), name = clean($("mName").value, 40);
  if (!message) { $("aMsg").className = "msg err"; $("aMsg").textContent = "اكتب كلمتك أولاً."; $("mText").focus(); return; }
  $("send").disabled = true;
  $("aMsg").className = "msg"; $("aMsg").textContent = "جارٍ الإرسال…";
  try {
    if (!(await rpc("add_post", { p_code: CODE, p_name: name, p_message: message }))) throw 0;
    $("mText").value = "";
    try { localStorage.setItem("yamal-name", name); } catch (_) {}
    closeOv();
    await load();
    window.scrollTo({ top: $("grid").offsetTop - 20, behavior: "smooth" });
  } catch (_) {
    $("aMsg").className = "msg err"; $("aMsg").textContent = "لم تُرسل الكلمة، تأكد من الإنترنت وحاول مرة أخرى.";
  }
  $("send").disabled = false;
}

/* ---------- البداية ---------- */
function landing(title, text) {
  $("landing").hidden = false; $("board").hidden = true; $("fab").hidden = true;
  if (title) $("lTitle").textContent = title;
  if (text) $("lText").textContent = text;
  if (window.YAMAL.contact) { $("lContact").hidden = false; $("lContact").textContent = window.YAMAL.contact; }
}

async function start() {
  if (!CODE) { landing(); return; }
  let b;
  try { b = ((await rpc("get_board", { p_code: CODE })) || [])[0]; }
  catch (e) { landing("تعذّر فتح الجدارية", "تأكد من اتصالك بالإنترنت ثم أعد تحميل الصفحة."); return; }
  if (!b) { landing("الرابط غير صحيح", "هذا الرابط لا يخص أي جدارية فعّالة. تأكد من نسخه كاملاً، أو تواصل مع معلمك."); return; }

  if (window.yamalInfo(b).game) { location.replace("puzzle.html#b=" + CODE); return; }   // رابط لعبة لا جدارية

  $("board").hidden = false; $("fab").hidden = false;
  const inf = window.yamalInfo(b);
  document.title = "جدارية يا مال العز" + (inf.school ? " — " + inf.school : "");
  // يمين: الوزارة وتحتها الإدارة · يسار: المعلم وتحته المدير · في الوسط آخراً: المدرسة
  const col = (cls, list) => { list = list.filter(x => x[1]); return list.length ? `<div class="${cls}">${list.map(x => `<span>${x[0]}<b>${esc(x[1])}</b></span>`).join("")}</div>` : ""; };
  const R = col("r", [["", inf.ministry], ["", inf.area]]), L = col("l", [[yamalTitle(inf.tRole) + ": ", inf.teacher], [inf.pRole + " المدرسة: ", inf.principal]]);
  $("info").innerHTML = (R || L ? (R || "<div></div>") + (L || "<div></div>") : "") + col("c", [["", inf.school]]);

  $("chips").innerHTML = SUGG.map((s, i) => `<button type="button" class="chip" data-i="${i}">${esc(s.slice(0, 26))}…</button>`).join("");
  $("chips").addEventListener("click", e => { const c = e.target.closest(".chip"); if (c) { $("mText").value = SUGG[c.dataset.i]; $("mText").focus(); } });
  try { $("mName").value = localStorage.getItem("yamal-name") || ""; } catch (_) {}
  $("fAdd").addEventListener("submit", send);
  $("fab").addEventListener("click", openAdd);

  $("grid").addEventListener("click", async e => {
    if (e.target.closest(".add")) { openAdd(); return; }
    const d = e.target.closest(".del"); if (!d || !token) return;
    if (d.dataset.sure !== "1") {   // ضغطتان للحذف حتى لا يُحذف شيء بالخطأ
      d.dataset.sure = "1"; d.textContent = "؟"; d.title = "اضغط مرة أخرى للحذف";
      setTimeout(() => { if (d.isConnected) { d.dataset.sure = ""; d.textContent = "×"; } }, 3000);
      return;
    }
    const card = d.closest(".card"); card.style.opacity = ".4";
    try {
      if (!(await rpc("delete_post", { p_code: CODE, p_token: token, p_id: Number(d.dataset.id) }))) throw 0;
      await load();
    } catch (_) { card.style.opacity = ""; }
  });

  load();
  // شاشة المعلم والعرض تتحدث كل ٨ ثوانٍ، وجوالات الطلاب كل ١٥ ثانية
  setInterval(tick, (token || document.body.classList.contains("tv")) ? 8000 : 15000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) tick(); });

  // هل هذا جهاز المعلم؟
  if (token) {
    try {
      if (await rpc("is_teacher", { p_code: CODE, p_token: token })) {
        document.body.classList.add("teacher"); $("tbar").hidden = false;
      } else { try { localStorage.removeItem(TKEY); } catch (_) {} token = ""; }
    } catch (_) {}
  }
  $("sLink").textContent = studentLink;
  $("bannerBtn").href = "banner.html#b=" + CODE;
  let qrDone = false;
  $("shareBtn").addEventListener("click", () => {
    if (!qrDone) {
      try { new QRCode($("qr"), { text: studentLink, width: 260, height: 260, colorDark: "#072f20", correctLevel: QRCode.CorrectLevel.M }); }
      catch (_) { $("qr").textContent = "تعذّر إنشاء الرمز، انسخ الرابط بالأسفل."; }
      qrDone = true;
    }
    openOv("ovShare");
  });
  $("copyS").addEventListener("click", async () => {
    try { await navigator.clipboard.writeText(studentLink); $("copyS").textContent = "نُسخ ✓"; }
    catch (_) { $("copyS").textContent = "انسخه يدوياً من الأعلى"; }
    setTimeout(() => $("copyS").textContent = "نسخ رابط الطلاب", 2500);
  });
  $("tvBtn").addEventListener("click", async () => {
    document.body.classList.add("tv");
    try { await document.documentElement.requestFullscreen(); } catch (_) {}
  });
  document.addEventListener("fullscreenchange", () => { if (!document.fullscreenElement) document.body.classList.remove("tv"); });
}
/* ---------- شاشة الافتتاح والأغنية ---------- */
const song = $("song");
let hasSong = !song.error;   // قد يفشل تحميل الملف قبل وصول هذا السطر
song.addEventListener("error", () => { hasSong = false; $("playBtn").hidden = true; $("musicBtn").hidden = true; });
function setMusicBtn() {
  const on = !song.paused;
  $("musicBtn").classList.toggle("off", !on);
  $("musicBtn").setAttribute("aria-label", on ? "إيقاف الأغنية" : "تشغيل الأغنية");
}
async function playSong() {
  if (!hasSong) return false;
  try { await song.play(); $("playBtn").hidden = true; setMusicBtn(); return true; }
  catch (_) { return false; }
}
song.addEventListener("play", setMusicBtn);
song.addEventListener("pause", setMusicBtn);

if (CODE && !document.body.classList.contains("tv")) {
  $("intro").hidden = false;
  document.body.classList.add("intro-on");
  song.volume = 1;
  // المتصفح قد يمنع التشغيل التلقائي: عندها يظهر زر «تشغيل الأغنية»
  playSong().then(ok => { if (!ok && hasSong) $("playBtn").hidden = false; });
} else if (CODE) {
  $("homeBtn").hidden = false;   // فُتحت مباشرة في وضع العرض: زر الرجوع ظاهر
}
$("playBtn").addEventListener("click", playSong);
$("enterBtn").addEventListener("click", () => {
    $("intro").classList.add("out");
    document.body.classList.remove("intro-on");
    setTimeout(() => { $("intro").hidden = true; }, 650);
    if (hasSong) {
      if (song.paused) playSong();        // ضغطة الدخول تسمح بالتشغيل
      song.volume = 0.35;                 // تستمر الأغنية بهدوء داخل الجدارية
      $("musicBtn").hidden = false;
    }
    $("homeBtn").hidden = false;
  });

// الرجوع إلى صفحة البداية (البوستر والأنشودة): من الزر العلوي ومن شريط المعلم
async function goHome() {
  try { if (document.fullscreenElement) await document.exitFullscreen(); } catch (_) {}
  document.body.classList.remove("tv");
  $("homeBtn").hidden = true;
  $("intro").hidden = false;
  document.body.classList.add("intro-on");
  requestAnimationFrame(() => $("intro").classList.remove("out"));
  window.scrollTo(0, 0);
  if (hasSong) { song.volume = 1; if (song.paused) playSong(); }
}
$("homeBtn").addEventListener("click", goHome);
$("homeBtn2").addEventListener("click", goHome);

// الخروج من وضع العرض على الشاشة (حتى لو لم يعمل ملء الشاشة)
$("tvExit").addEventListener("click", async () => {
  try { if (document.fullscreenElement) await document.exitFullscreen(); } catch (_) {}
  document.body.classList.remove("tv");
});
$("musicBtn").addEventListener("click", () => { if (song.paused) playSong(); else song.pause(); });

start();
}
