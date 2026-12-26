(() => {
"use strict";
const $=id=>document.getElementById(id),KEY="sovarion-command-center-v1";
const ministers=[
 ["رئيس الحكومة","تنسيق السياسات"],["وزير الخارجية","العلاقات الدولية"],["وزير المالية","الميزانية والاقتصاد"],["وزير الدفاع","الجاهزية والحماية"],["وزير الطاقة","الطاقة المدنية"],["وزير البحث العلمي","الجامعات والابتكار"],["وزير الداخلية","السلامة المدنية"],["وزير الصحة","الاستجابة الإنسانية"]
];
const briefings=[
 "سيدي الرئيس، توصي هيئة الأركان الافتراضية بتقييم المخاطر أولاً، وحماية المدنيين، والحفاظ على قنوات الاتصال الدبلوماسي.",
 "السيد الرئيس، تشير المؤشرات إلى أن العقوبات قد تؤثر في التجارة والعملة والاستثمار. نوصي بدراسة الأثر الإنساني والاقتصادي قبل اعتماد أي قرار.",
 "سيدي الرئيس، يمكن لاجتماع الوزراء تنسيق الميزانية والطاقة والبحث العلمي. الأولوية هي الاستقرار والخدمات والبنية التحتية.",
 "سيدي الرئيس، أي تصعيد إقليمي يرفع كلفة التأمين والتجارة. الوساطة ووقف إطلاق النار قد يحدان من الخسائر.",
 "سيدي الرئيس، الاستثمار في الطاقة النووية المدنية يجب أن يخضع للرقابة الدولية ومعايير السلامة والشفافية وعدم الانتشار."
];
const programs=[
 {name:"محطة طاقة نووية مدنية",desc:"برنامج كهرباء مدني خاضع للرقابة والسلامة والضمانات الدولية.",cost:4,progress:0},
 {name:"سلامة وإشراف نووي",desc:"تدريب المفتشين وإدارة النفايات والاستجابة للطوارئ.",cost:2,progress:0},
 {name:"علوم المواد المتقدمة",desc:"بحث جامعي مدني في المواد والسبائك والاختبارات غير العسكرية.",cost:2.5,progress:0},
 {name:"أنظمة فضائية واتصالات",desc:"أقمار اتصالات واستشعار مدني وإنذار بالكوارث.",cost:3,progress:0},
 {name:"حماية سيبرانية وطنية",desc:"مرونة الشبكات والاستجابة للحوادث وحماية الخدمات الحيوية.",cost:1.5,progress:0},
 {name:"إدارة الردع الاستراتيجي",desc:"مؤشر تجريدي للسياسة والحد من المخاطر؛ لا توجد مواصفات أسلحة.",cost:3,progress:0}
];
let state={brief:0,meetings:[],log:[],readiness:62,relief:0,escalation:32,programs:{}};
function load(){try{const s=JSON.parse(localStorage.getItem(KEY));if(s)state={...state,...s}}catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
function note(title,detail){state.log.unshift({title,detail,date:new Date().toLocaleDateString("ar")});state.log=state.log.slice(0,10);renderLog();save();if(window.SOVARION)window.SOVARION.event(title,detail)}
function renderMinisters(){const root=$("ministerList");root.innerHTML="";ministers.forEach(([name,role])=>{const d=document.createElement("div");d.className="minister-chip";d.textContent=name+" · "+role;root.append(d)})}
function renderPrograms(){const root=$("strategicPrograms");root.innerHTML="";programs.forEach((p,i)=>{p.progress=state.programs[i]||0;const c=document.createElement("article");c.className="leader-card";const h=document.createElement("h3");h.textContent=p.name;const d=document.createElement("p");d.textContent=p.desc;const b=document.createElement("b");b.textContent=Math.round(p.progress)+"% إنجاز";const bar=document.createElement("div");bar.className="system-meter";const fill=document.createElement("span");fill.style.width=p.progress+"%";bar.append(fill);const btn=document.createElement("button");btn.textContent=p.progress>=100?"اكتمل البرنامج":"تمويل مرحلة · $"+p.cost+"B";btn.disabled=p.progress>=100;btn.addEventListener("click",()=>{if(!window.SOVARION?.charge(p.cost)){alert("الخزينة لا تكفي لتمويل المرحلة.");return}state.programs[i]=Math.min(100,p.progress+20);note("تمويل برنامج استراتيجي",p.name+" — تقدم افتراضي جديد.");renderPrograms()});c.append(h,d,b,bar,btn);root.append(c)})}
function renderLog(){const root=$("diplomacyLog");root.innerHTML="";if(!state.log.length){root.textContent="لا توجد قرارات مسجلة بعد.";return}state.log.forEach(x=>{const d=document.createElement("div");d.className="arms-log-row";const b=document.createElement("b");b.textContent=x.title;const p=document.createElement("span");p.textContent=x.detail+" · "+x.date;d.append(b,p);root.append(d)})}
function speak(){const t=$("generalSpeech").textContent;if(!("speechSynthesis"in window)){alert("ميزة الصوت غير مدعومة في هذا المتصفح.");return}speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t);u.lang="ar-SA";u.rate=.94;speechSynthesis.speak(u);$("generalAvatar")?.classList.add("speaking")}
function renderFactions(){const root=$("factionOverview");root.innerHTML="";[["جماعات مسلحة غير حكومية","مؤشر خطر افتراضي · متابعة سياسية وأمنية"],["شبكات تهريب عابرة للحدود","مؤشر ضغط افتراضي · تعاون قضائي ومدني"],["مجتمعات محلية متأثرة بالأزمات","احتياجات حماية وخدمات وإغاثة"]].forEach(([name,desc])=>{const c=document.createElement("article");c.className="leader-card";const h=document.createElement("h3");h.textContent=name;const p=document.createElement("p");p.textContent=desc;c.append(h,p);root.append(c)})}
function render(){renderMinisters();renderPrograms();renderLog();renderFactions();$("forceStatus").textContent="الجاهزية الدفاعية: "+state.readiness+"/100 · المساعدات: "+state.relief+" · مستوى التصعيد: "+state.escalation+"/100";$("meetingSummary").textContent=state.meetings.length?state.meetings[0]:"لا يوجد اجتماع جارٍ."}
function boot(){if(!$("commandCenter"))return;load();render();$("briefingNext").addEventListener("click",()=>{state.brief=(state.brief+1)%briefings.length;$("generalSpeech").textContent=briefings[state.brief];save()});$("speakBriefing").addEventListener("click",speak);$("stopBriefing").addEventListener("click",()=>speechSynthesis?.cancel());
$("callMeeting").addEventListener("click",()=>{const agenda=$("meetingAgenda").selectedOptions[0].textContent;const item="اجتماع وزاري حول: "+agenda+" — توصيات أولية ومتابعة التنفيذ.";state.meetings.unshift(item);state.meetings=state.meetings.slice(0,6);window.SOVARION?.applyEffects?.({stability:.25,approval:.12});$("meetingSummary").textContent=item;note("انعقاد مجلس الوزراء",item)});
$("imposeSanctions").addEventListener("click",()=>{if(!window.SOVARION?.charge(1.2)){alert("الخزينة لا تكفي لتطبيق الحزمة.");return}window.SOVARION.applyEffects({tension:8,gdp:-.45,stability:-1.2});note("حزمة عقوبات افتراضية","تم تفعيل قيود تجارية ومالية داخل المحاكاة؛ التأثيرات رقمية وليست عقوبات حقيقية.")});
$("negotiateCeasefire").addEventListener("click",()=>{state.escalation=Math.max(0,state.escalation-8);window.SOVARION?.applyEffects?.({tension:-4,stability:1.2,approval:.6});note("مبادرة وقف إطلاق نار","خفض التصعيد الافتراضي مع فتح ممرات إنسانية.")});
$("launchTalks").addEventListener("click",()=>{if(!window.SOVARION?.charge(.35)){alert("الخزينة لا تكفي.");return}window.SOVARION.applyEffects({tension:-2,gdp:.08});note("مفاوضات دولية","بدأ مسار تفاوض متعدد الأطراف ضمن عالم اللعبة.")});
$("authorizeRelief").addEventListener("click",()=>{if(!window.SOVARION?.charge(.6)){alert("الخزينة لا تكفي للمساعدات.");return}state.relief++;window.SOVARION.applyEffects({approval:1.1,stability:.7});note("مساعدات إنسانية","إرسال قوافل إغاثة افتراضية ودعم الخدمات المدنية.")});
$("deployRelief").addEventListener("click",()=>{if(!window.SOVARION?.charge(.4)){alert("الخزينة لا تكفي.");return}state.relief++;window.SOVARION.applyEffects({approval:.7,stability:.5});note("تحرك وحدات الإغاثة","انتقال فرق طبية ولوجستية افتراضية لحماية المدنيين.")});
$("mobilizeDefense").addEventListener("click",()=>{if(!window.SOVARION?.charge(1)){alert("الخزينة لا تكفي.");return}state.readiness=Math.min(100,state.readiness+5);window.SOVARION.applyEffects({power:1.5,stability:.15});note("رفع الجاهزية الدفاعية","زيادة مؤشر الاستعداد والصيانة والتدريب المجرد.")});
$("deescalate").addEventListener("click",()=>{state.escalation=Math.max(0,state.escalation-5);window.SOVARION?.applyEffects?.({tension:-2.5,stability:.5});note("خفض التصعيد","اعتماد إجراءات تهدئة وحماية للمدنيين.")});
$("simulateCampaign").addEventListener("click",()=>{const cost=2.5;if(!window.SOVARION?.charge(cost)){alert("الخزينة لا تكفي لتغطية كلفة الحملة الافتراضية.");return}state.escalation=Math.min(100,state.escalation+12);state.readiness=Math.max(0,state.readiness-8);window.SOVARION.applyEffects({tension:8,stability:-3,approval:-1.5,gdp:-.8,power:-1});note("حملة عسكرية افتراضية","بدأ سيناريو صراع استراتيجي مجرد؛ ارتفعت كلفة الأزمة والمخاطر الإنسانية والضغوط الدبلوماسية. لا توجد أهداف أو تكتيكات أو تفاصيل عملياتية.");render()});
function tick(){state.escalation=Math.min(100,state.escalation+(state.escalation>55?.8:.15));state.readiness=Math.max(0,state.readiness-.3);window.SOVARION?.applyEffects?.({tension:state.escalation>55?.35:.05,power:-.04});save();render()}
window.SOVARION_COMMAND={render,save,tick,getState:()=>({...state})}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();