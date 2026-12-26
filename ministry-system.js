(()=>{"use strict";
const $=id=>document.getElementById(id),KEY="sovarion-ministries-v1";
const defs=[
["finance","الاقتصاد والمالية","الإيرادات والضرائب والميزانية والدين","تنمية مالية"],
["defense","الدفاع","الجاهزية والصيانة والإمداد الدفاعي","جاهزية"],
["interior","الداخلية","الإدارة المحلية والسلامة العامة والاستجابة","سلامة"],
["foreign","الخارجية","السفارات والمعاهدات والعلاقات الدولية","علاقات"],
["health","الصحة","المستشفيات والوقاية والخدمات الصحية","صحة"],
["education","التعليم","المدارس والجامعات والمهارات","تعليم"],
["energy","الطاقة","الكهرباء والغاز والطاقة المتجددة","طاقة"],
["industry","الصناعة","المصانع وسلاسل القيمة والإنتاج","إنتاج"],
["agriculture","الزراعة والغذاء","المحاصيل والمياه والأمن الغذائي","غذاء"],
["transport","النقل والبنية التحتية","الطرق والموانئ والسكك واللوجستيات","بنية"],
["media","الإعلام والاتصال","التواصل العام والشفافية ومكافحة التضليل","ثقة"],
["research","البحث العلمي والتكنولوجيا","الابتكار والجامعات والتحول الرقمي","ابتكار"],
["environment","البيئة والمياه","المياه والتلوث والتنوع البيولوجي","بيئة"],
["justice","العدل","سيادة القانون والعدالة وكفاءة القضاء","عدالة"],
["labor","العمل والشؤون الاجتماعية","التشغيل والحماية الاجتماعية والمهارات","تشغيل"],
["crisis","الأمن والاستجابة للأزمات","الإنذار المبكر والطوارئ واستمرارية الخدمات","استعداد"]
];
let state={turn:1,ministries:{},projects:[],log:[]};
const clamp=n=>Math.max(0,Math.min(100,n));
function init(){defs.forEach(([id])=>{if(!state.ministries[id])state.ministries[id]={budget:3,performance:55,staff:50,projects:0}})}
function load(){try{const x=JSON.parse(localStorage.getItem(KEY));if(x)state={...state,...x}}catch(e){}init()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(state))}catch(e){}}
function esc(s){return String(s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]))}
function record(title,detail){state.log.unshift({turn:state.turn,title,detail});state.log=state.log.slice(0,10);save();window.SOVARION?.event?.(title,detail)}
function render(){
 const grid=$("ministryGrid");if(!grid)return;grid.replaceChildren();
 defs.forEach(([id,name,desc,metric])=>{
  const s=state.ministries[id],card=document.createElement("article");card.className="leader-card ministry-card";
  const h=document.createElement("h3");h.textContent=name;
  const p=document.createElement("p");p.textContent=desc;
  const k=document.createElement("div");k.className="ministry-kpis";
  [[metric,s.performance.toFixed(0)+"/100"],["الميزانية الشهرية","$"+s.budget.toFixed(1)+"B"],["الموظفون",""+s.staff+"/100"],["المشاريع",""+s.projects]].forEach(([a,b])=>{const d=document.createElement("div"),small=document.createElement("small"),strong=document.createElement("b");small.textContent=a;strong.textContent=b;d.append(small,strong);k.append(d)});
  const bar=document.createElement("div");bar.className="system-meter";const fill=document.createElement("span");fill.style.width=s.performance+"%";bar.append(fill);
  const actions=document.createElement("div");actions.className="ministry-actions";
  const fund=document.createElement("button");fund.textContent="تمويل إضافي · $0.5B";fund.addEventListener("click",()=>fundMinistry(id));
  const project=document.createElement("button");project.textContent="إطلاق مشروع · $1B";project.addEventListener("click",()=>launchProject(id));
  actions.append(fund,project);card.append(h,p,k,bar,actions);grid.append(card);
 });
 const avg=Math.round(defs.reduce((n,d)=>n+state.ministries[d[0]].performance,0)/defs.length);
 $("ministrySummary").textContent="16 وزارة · متوسط الأداء "+avg+"/100 · دورة "+state.turn;
 const log=$("ministryLog");log.replaceChildren();state.log.slice(0,6).forEach(x=>{const row=document.createElement("div");row.className="arms-log-row";const b=document.createElement("b"),p=document.createElement("span");b.textContent=x.title;p.textContent="الدورة "+x.turn+" · "+x.detail;row.append(b,p);log.append(row)});
}
function fundMinistry(id){if(!window.SOVARION?.charge?.(.5)){alert("الخزينة لا تكفي لهذا التمويل.");return}const s=state.ministries[id];s.budget+=.5;s.performance=clamp(s.performance+2);s.staff=clamp(s.staff+1);const impact={finance:{gdp:.18,stability:.1},defense:{power:.35},interior:{stability:.35},foreign:{tension:-.3},health:{approval:.35,stability:.2},education:{approval:.25,gdp:.08},energy:{gdp:.12},industry:{gdp:.2},agriculture:{gdp:.1,approval:.15},transport:{gdp:.15},media:{approval:.3},research:{gdp:.12},environment:{stability:.2},justice:{stability:.35},labor:{approval:.25},crisis:{stability:.3}};window.SOVARION?.applyEffects?.(impact[id]||{});record("تمويل وزارة",defs.find(x=>x[0]===id)[1]+" حصلت على تمويل إضافي بقيمة 0.5 مليار دولار.");render()}
function launchProject(id){if(!window.SOVARION?.charge?.(1)){alert("الخزينة لا تكفي لإطلاق المشروع.");return}const s=state.ministries[id];s.projects++;s.performance=clamp(s.performance+4);const impact={finance:{gdp:.3},defense:{power:.5},interior:{stability:.5},foreign:{tension:-.5},health:{approval:.5,stability:.2},education:{approval:.3,gdp:.12},energy:{gdp:.25},industry:{gdp:.35},agriculture:{gdp:.2,approval:.2},transport:{gdp:.3},media:{approval:.35},research:{gdp:.25},environment:{stability:.3},justice:{stability:.5},labor:{approval:.4},crisis:{stability:.45}};window.SOVARION?.applyEffects?.(impact[id]||{});record("إطلاق مشروع حكومي", "بدأ مشروع جديد في "+defs.find(x=>x[0]===id)[1]+"؛ تظهر آثاره تدريجياً مع تقدم الأشهر.");render()}
function tick(){state.turn++;defs.forEach(([id])=>{const s=state.ministries[id];s.performance=clamp(s.performance+(s.budget>=3?0.35:-0.45)+(Math.random()-.48)*.7);if(s.projects>0&&Math.random()<.12){s.performance=clamp(s.performance+.7);s.projects=Math.max(0,s.projects-1)}});const avg=defs.reduce((n,d)=>n+state.ministries[d[0]].performance,0)/defs.length;const delta=(avg-55)/100;window.SOVARION?.applyEffects?.({gdp:delta*.08,stability:delta*.06,approval:delta*.04});save();render()}
function boot(){if(!$("ministryGrid"))return;load();render();window.SOVARION_MINISTRIES={tick,render,getState:()=>JSON.parse(JSON.stringify(state))}}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();