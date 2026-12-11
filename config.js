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
