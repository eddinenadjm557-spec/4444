(() => {
"use strict";
const $=id=>document.getElementById(id),KEY="sovarion-statecraft-v1";
const structures=[
 ["رئاسة الدولة","القيادة الدستورية وتكليف الحكومة"],["مجلس الوزراء","تنسيق الوزارات والسياسات"],["البرلمان","التشريع والميزانية والرقابة"],["القضاء والمحكمة الدستورية","سيادة القانون والفصل في النزاعات"],["الانتخابات والهيئة المستقلة","نزاهة الاقتراع وتداول السلطة"],["الخارجية والبعثات","الدبلوماسية والمعاهدات"],["المالية والبنك المركزي","الميزانية والاستقرار النقدي"],["الدفاع والحماية المدنية","الدفاع الوطني وإدارة الطوارئ"],["الداخلية والشرطة المدنية","الأمن العام وفق القانون"],["التعليم والجامعات","التعليم والبحث والابتكار"],["الصحة والشؤون الاجتماعية","الصحة والحماية الاجتماعية"],["الطاقة والبيئة","الطاقة والمياه والمناخ"],["الصناعة والتجارة","الإنتاج والتنافسية والتصدير"],["الرقابة ومكافحة الفساد","الشفافية والتدقيق والمساءلة"],["الحكومات المحلية","البلديات والخدمات الإقليمية"]
];
const research=[
 ["مواد متقدمة","مختبرات ومواد صناعية واختبارات جودة",3],["ذكاء اصطناعي مدني","تعليم وصحة وإدارة وخدمات عامة",2],["روبوتات صناعية","أتمتة المصانع والسلامة المهنية",3],["فضاء واتصالات","أقمار مدنية ورصد الكوارث",4],["طاقة نووية مدنية","توليد الكهرباء والسلامة والرقابة والضمانات",5],["أمن سيبراني دفاعي","مرونة الشبكات وحماية البنية التحتية",3],["تقنيات طبية","أجهزة تشخيص وأدوية وصحة عامة",3],["تقنيات زراعية","مياه وري ومحاصيل ومخزون غذائي",2],["إنتاج دفاعي مجرد","جودة وصيانة ولوجستيات ومؤشرات جاهزية غير تشغيلية",4]
];
const lore=[
 ["وراء الجدار الجليدي","بعثة استكشاف قطبي في عالم خيالي؛ اكتشاف خرائط وآثار متخيلة","خيال / استكشاف"],
 ["حضارات كنوز المفقودة","أرشيف آثار وأساطير حضارات مجهولة في سيناريو بديل","خيال / آثار"],
 ["المجتمع السري والرموز","ملف تاريخي نقدي يميز الوثائق المثبتة من الأساطير ونظريات المؤامرة","تحقيق / مصادر"],
 ["المهدي المنتظر ونهاية الأزمنة","ملف ثقافي يقارن المعتقدات والتقاليد الدينية باحترام ودون تقرير نبوءات","تراث ديني / اختياري"],
 ["الدجال في المرويات","موسوعة مقارنة للمرويات والتفسيرات الدينية؛ محتوى ثقافي لا تنبؤ واقعي","تراث ديني / اختياري"],
 ["الحركات المسلحة في التاريخ","دراسة تاريخية محايدة للنزاعات وتأثيرها على المدنيين والقانون الإنساني","تاريخ / توثيق"]
];
const ideology={
 social:"أولوية الخدمات العامة والعدالة الاجتماعية؛ كلفة مالية أعلى محتملة.",
 liberal:"أولوية الحريات والمؤسسات والأسواق؛ يتطلب رقابة دستورية فعالة.",
 conservative:"أولوية الاستقرار والتقاليد والمؤسسات؛ التوازن مع الحقوق أساسي.",
 green:"أولوية المناخ والطاقة النظيفة؛ استثمارات انتقالية طويلة الأمد.",
 mixed:"مزيج بين الاستثمار العام والقطاع الخاص؛ مرونة في توزيع الموارد.",
 nonaligned:"استقلال القرار وتوازن العلاقات الخارجية؛ يتطلب دبلوماسية نشطة."
};
const faith={
 plural:"تعزيز المساواة وحرية العبادة وحماية الأقليات الدينية.",
 dialogue:"تمويل حوار الأديان والوساطة المجتمعية ومبادرات التعايش.",
 heritage:"صيانة المواقع الدينية والتراثية مع ضمان حرية المعتقد.",
 neutral:"حياد المؤسسات العامة والمساواة أمام القانون."
};
let s={ideology:"mixed",faith:"plural",intel:50,integrity:55,science:0,projects:{},logs:[]};
function load(){try{const x=JSON.parse(localStorage.getItem(KEY));if(x)s={...s,...x}}catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
function card(title,desc,tag){const c=document.createElement("article");c.className="leader-card";const h=document.createElement("h3");h.textContent=title;const p=document.createElement("p");p.textContent=desc;c.append(h,p);if(tag){const b=document.createElement("span");b.className="lore-tag";b.textContent=tag;c.append(b)}return c}
function log(title,desc){s.logs.unshift({title,desc});s.logs=s.logs.slice(8);save();renderLogs();if(window.SOVARION)window.SOVARION.event(title,desc)}
function render(){const m=$("statecraftMetrics");m.innerHTML="";[["قدرة التحليل",s.intel+"/100"],["نزاهة المؤسسات",s.integrity+"/100"],["نقاط البحث",s.science],["برامج مكتملة",research.filter((r,i)=>(s.projects[i]||0)>=100).length]].forEach(([k,v])=>{const d=document.createElement("div");d.textContent=k;const b=document.createElement("b");b.textContent=v;d.append(b);m.append(d)});
$("ideologySelect").value=s.ideology;$("faithPolicy").value=s.faith;$("ideologyEffect").textContent=ideology[s.ideology];$("faithEffect").textContent=faith[s.faith];
const ir=$("institutionStructures");ir.innerHTML="";structures.forEach(([n,d])=>{const c=card(n,d,"مؤسسة دولة");c.classList.add("institution-card");ir.append(c)});
const intel=$("intelligenceDesk");intel.innerHTML="";[["تحليل المخاطر","مؤشرات عامة للأزمات والتهديدات المؤسسية."],["الأمن المضاد","حماية المعلومات والموظفين من الاختراق والفساد."],["الإنذار المبكر","متابعة الكوارث والأزمات ومخاطر البنية التحتية."],["التدقيق المالي","كشف تضارب المصالح والهدر بوسائل قانونية."]].forEach(([n,d])=>intel.append(card(n,d,"مستوى "+s.intel+"/100")));
const rr=$("advancedResearch");rr.innerHTML="";research.forEach(([n,d,cost],i)=>{const p=s.projects[i]||0;const c=card(n,d,Math.round(p)+"% · "+(p>=100?"مكتمل":"تمويل "+cost+"B"));const bar=document.createElement("div");bar.className="system-meter";const f=document.createElement("span");f.style.width=p+"%";bar.append(f);c.append(bar);rr.append(c)});
const lr=$("loreArchive");lr.innerHTML="";lore.forEach(([n,d,t])=>lr.append(card(n,d,t)));renderLogs()}
function renderLogs(){const r=$("intelLog");if(!r)return;r.innerHTML="";if(!s.logs.length){r.textContent="لا توجد تقارير مسجلة.";return}s.logs.forEach(x=>{const d=document.createElement("div");d.className="arms-log-row";const b=document.createElement("b");b.textContent=x.title;const p=document.createElement("span");p.textContent=x.desc;d.append(b,p);r.append(d)})}
function boot(){if(!$("statecraft"))return;load();render();$("ideologySelect").addEventListener("change",e=>{s.ideology=e.target.value;const effects={social:{approval:1.2,stability:.3,budget:-.15},liberal:{approval:.7,stability:.5},conservative:{stability:.8,approval:.2},green:{gdp:.08,stability:.4,budget:-.1},mixed:{gdp:.12,stability:.2},nonaligned:{tension:-.5,stability:.3}};window.SOVARION?.applyEffects?.(effects[s.ideology]||{});log("تغيير التوجه السياسي",ideology[s.ideology]);render()});$("faithPolicy").addEventListener("change",e=>{s.faith=e.target.value;window.SOVARION?.applyEffects?.({stability:.25,approval:.35});log("تحديث سياسة التنوع الديني",faith[s.faith]);render()});$("fundIntel").addEventListener("click",()=>{if(!window.SOVARION?.charge(1.5)){alert("الخزينة لا تكفي.");return}s.intel=Math.min(100,s.intel+8);log("تعزيز التحليل والأمن المؤسسي","تمويل التدريب وحماية البيانات والتحليل الاستراتيجي.");render()});$("auditState").addEventListener("click",()=>{if(!window.SOVARION?.charge(.2)){alert("الخزينة لا تكفي لفتح التدقيق.");return}s.integrity=Math.min(100,s.integrity+5);window.SOVARION.applyEffects({stability:.8,approval:.3,gdp:.04});log("تدقيق مؤسسي","فتح مراجعة للمشتريات والشفافية وتضارب المصالح.");render()});$("fundAdvancedResearch").addEventListener("click",()=>{const i=research.findIndex((r,k)=>(s.projects[k]||0)<100);if(i<0){alert("اكتملت جميع البرامج.");return}const [name,,cost]=research[i];if(!window.SOVARION?.charge(cost)){alert("الخزينة لا تكفي لتمويل البرنامج.");return}s.projects[i]=Math.min(100,(s.projects[i]||0)+20);s.science+=2;window.SOVARION?.applyEffects?.({gdp:.1,approval:.05});if(s.projects[i]>=100)window.SOVARION?.applyEffects?.({gdp:.55,approval:.25});log("تمويل بحث علمي",name+" · تقدم "+s.projects[i]+"%.");render()});window.SOVARION_STATECRAFT={render,tick:()=>{s.science+=.1;save()},getState:()=>({...s})}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();