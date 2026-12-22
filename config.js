// إعدادات الاتصال بقاعدة البيانات (Supabase)
// url: رابط المشروع ، key: المفتاح العام (publishable) فقط، وليس المفتاح السري
window.YAMAL = {
  url: "https://tdqnrjdlspzdudetuusq.supabase.co",
  key: "sb_publishable_R01jj7aXBPAtDSSlSjkqPQ_ZgCcMXrz",
  // يظهر لمن يفتح الموقع بلا رابط مدرسة، مثل: "للحصول على جدارية لمدرستك تواصل عبر واتساب: 05xxxxxxxx"
  contact: "",
  // رقم واتساب البائع بالصيغة الدولية بلا + (مثل 9665xxxxxxxx). فارغ = يختار المشتري المحادثة بنفسه
  whatsapp: "966507243370"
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
  const s = v(b.area).split("|");   // الوزارة|الإدارة|g (علامة g تعني أن المنتج لعبة «ركّب الصورة» وحدها، لا جدارية)
  const area = v(s.length < 2 ? s[0] : s[1]);
  const who = (x, def) => { x = v(x); const j = x.indexOf("|"); return j < 0 ? { name: x, role: def } : { name: v(x.slice(j + 1)), role: v(x.slice(0, j)) || def }; };
  const t = who(b.teacher, "معلم"), p = who(b.principal, "مدير");
  return { tRole: t.role, pRole: p.role, game: s[2] === "g", ministry: s.length < 2 ? "" : v(s[0]), area: area && !/[إا]دار/.test(area) ? "إدارة التعليم: " + area : area, school: v(b.school), principal: p.name, teacher: t.name };
};

// لقب صاحب الجدارية للعرض: «المعلمة» أو «رائدة النشاط»
window.yamalTitle = r => (r = String(r || "معلم")).startsWith("رائد") ? r.replace("نشاط", "النشاط") : "ال" + r;
window.YAMAL_TROLES = ["معلم", "معلمة", "رائد نشاط", "رائدة نشاط"];

// مقاسات البنر: [الشكل، العنوان، [المعرّف، العرض مم، الارتفاع مم، الاسم، المقاس]]
window.YAMAL_SIZES = [
  ["rollup", "بنر واقف (للمدخل والمسرح)", [["r60", 600, 1600, "١. واقف صغير", "٠٫٦٠ × ١٫٦٠ متر"], ["r85", 850, 2000, "٢. بطول الإنسان، المقاس الشائع", "٠٫٨٥ × ٢ متر"], ["r100", 1000, 2000, "٣. بطول الإنسان وأعرض", "١ × ٢ متر"], ["r150", 1500, 3000, "٤. كبير يُعلّق على الجدار", "١٫٥ × ٣ متر"]]],
  ["wide", "بنر أفقي (للسور والساحة والإذاعة)", [["w150", 1500, 500, "٥. أفقي صغير", "١٫٥ × ٠٫٥٠ متر"], ["w200", 2000, 1000, "٦. أفقي متوسط", "٢ × ١ متر"], ["w300", 3000, 1000, "٧. أفقي كبير، المقاس الشائع", "٣ × ١ متر"], ["w450", 4500, 1500, "٨. أفقي كبير جداً", "٤٫٥ × ١٫٥ متر"]]],
  ["a3", "بوستر ورقي (للفصول والممرات)", [["a4", 210, 297, "٩. ورقة A4", "٢١ × ٢٩٫٧ سم"], ["a3", 297, 420, "١٠. بوستر A3", "٢٩٫٧ × ٤٢ سم"], ["a2", 420, 594, "١١. بوستر A2", "٤٢ × ٥٩٫٤ سم"], ["a1", 594, 841, "١٢. بوستر A1", "٥٩٫٤ × ٨٤٫١ سم"]]]
];
