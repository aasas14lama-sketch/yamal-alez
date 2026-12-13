// إعدادات الاتصال بقاعدة البيانات (Supabase)
// url: رابط المشروع ، key: المفتاح العام (publishable) فقط، وليس المفتاح السري
window.YAMAL = {
  url: "https://tdqnrjdlspzdudetuusq.supabase.co",
  key: "sb_publishable_R01jj7aXBPAtDSSlSjkqPQ_ZgCcMXrz",
  // يظهر لمن يفتح الموقع بلا رابط مدرسة، مثل: "للحصول على جدارية لمدرستك تواصل عبر واتساب: 05xxxxxxxx"
  contact: ""
};

window.yamalRpc = async function (fn, args) {
  const res = await fetch(window.YAMAL.url + "/rest/v1/rpc/" + fn, {
    method: "POST",
    headers: { apikey: window.YAMAL.key, "Content-Type": "application/json" },
    body: JSON.stringify(args || {})
  });
  if (!res.ok) throw new Error(fn + " " + res.status);
  const t = await res.text();
  return t ? JSON.parse(t) : null;
};

// بيانات المدرسة للعرض: أي خانة فارغة (أو «—») ترجع فارغة فلا تظهر. الوزارة محفوظة مع الإدارة (الوزارة|الإدارة)، والصفة مع الاسم (معلمة|الاسم)
window.yamalInfo = b => {
  const v = x => { x = String(x ?? "").trim(); return x === "—" ? "" : x; };
  const a = v(b.area), i = a.indexOf("|");
  const area = v(i < 0 ? a : a.slice(i + 1));
  const who = (x, def) => { x = v(x); const j = x.indexOf("|"); return j < 0 ? { name: x, role: def } : { name: v(x.slice(j + 1)), role: v(x.slice(0, j)) || def }; };
  const t = who(b.teacher, "معلم"), p = who(b.principal, "مدير");
  return { tRole: t.role, pRole: p.role, ministry: i < 0 ? "" : v(a.slice(0, i)), area: area && !/[إا]دار/.test(area) ? "إدارة التعليم: " + area : area, school: v(b.school), principal: p.name, teacher: t.name };
};