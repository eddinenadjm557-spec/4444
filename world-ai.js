(() => {
"use strict";
const $=id=>document.getElementById(id);
const storeKey="sovarion-world-ai-v1";
const names={DZA:"الجزائر",MAR:"المغرب",TUN:"تونس",LBY:"ليبيا",EGY:"مصر",MRT:"موريتانيا",FRA:"فرنسا",ESP:"إسبانيا",PRT:"البرتغال",ITA:"إيطاليا",DEU:"ألمانيا",GBR:"المملكة المتحدة",USA:"الولايات المتحدة",CAN:"كندا",BRA:"البرازيل",ARG:"الأرجنتين",CHN:"الصين",IND:"الهند",RUS:"روسيا",JPN:"اليابان",KOR:"كوريا الجنوبية",TUR:"تركيا",SAU:"السعودية",ARE:"الإمارات",QAT:"قطر",IRN:"إيران",PAK:"باكستان",IDN:"إندونيسيا",AUS:"أستراليا",ZAF:"جنوب أفريقيا",NGA:"نيجيريا",ETH:"إثيوبيا",KEN:"كينيا",UKR:"أوكرانيا",POL:"بولندا",SWE:"السويد",NOR:"النرويج",NLD:"هولندا",BEL:"بلجيكا",GRC:"اليونان",MEX:"المكسيك"};
const $safe=(v)=>String(v??"").replace(/[<>]/g,"");
let states={},events=[],turn=0,countries=[];
const clamp=n=>Math.max(0,Math.min(100,n));
function random(min,max){return min+Math.random()*(max-min)}
function seed(c){
 const code=c.cca3;
 if(states[code])return states[code];
 const base={code,name:c.translations?.ara?.common||names[code]||c.name.common,flag:c.flag||"🏳️",capital:c.capital?.[0]||"غير محددة",government:["ائتلاف برلماني","حكومة رئاسية","حكومة وحدة وطنية","ائتلاف إصلاحي"][Math.abs(code.charCodeAt(0)+code.charCodeAt(2))%4],party:["حزب التنمية","التحالف الوطني","حركة الإصلاح","الجبهة المدنية"][Math.abs(code.charCodeAt(1))%4],opposition:random(15,65),stability:Math.round(random(45,82)),approval:Math.round(random(38,76)),economy:Math.round(random(35,85)),treasury:Math.round(random(20,90)),military:Math.round(random(25,85)),readiness:Math.round(random(45,88)),relations:{},alliances:[],sanctions:[],policy:"تنمية الاقتصاد والخدمات",lastAction:"تشكيل الحكومة",trend:0};
 states[code]=base;return base;
}
function relation(a,b){if(a===b)return 100;const x=states[a],y=states[b];if(!x||!y)return 0;if(x.relations[b]===undefined){const v=Math.round(random(-35,55));x.relations[b]=v;y.relations[a]=v;}return x.relations[b]}
function pushEvent(title,desc){events.unshift({turn,title,desc});events=events.slice(0,18)}
function initCountries(){countries=window.SOVARION?.getCountries?.()||[];countries.forEach(seed);if(countries.length){const focus=countries.find(c=>c.cca3==="DZA");if(focus)seed(focus);}}
function tick(){
 if(!countries.length)initCountries();const focusCode=window.SOVARION?.getSelected?.()||"DZA",beforeFocus=states[focusCode]?{...states[focusCode]}:null;turn++;
 const active=countries.filter(c=>c.independent!==false);
 for(const c of active){
  const s=seed(c),stress=(100-s.stability)/100;
  s.economy=clamp(s.economy+random(-1.2,1.5)+(s.approval>60?.25:-.2));
  s.treasury=clamp(s.treasury+random(-1.5,1.1)+(s.economy-50)*.025);
  s.approval=clamp(s.approval+random(-1.6,1.2)+(s.economy-50)*.025-(s.opposition>65?.25:0));
  s.stability=clamp(s.stability+random(-1.1,.8)+(s.approval-50)*.018);
  s.readiness=clamp(s.readiness+random(-.8,.7)+(s.treasury-50)*.012);
  s.opposition=clamp(s.opposition+random(-1.2,1.4)+(50-s.approval)*.018);
  s.trend=Math.round((s.economy+s.approval+s.stability)/3);
  const roll=Math.random();
  if(roll<.035){s.policy="حزمة تحفيز اقتصادي";s.treasury=clamp(s.treasury-1.5);s.economy=clamp(s.economy+1.2);s.lastAction="اعتماد حزمة اقتصادية";if(Math.random()<.18)pushEvent("برنامج اقتصادي جديد في "+s.name,"قررت الحكومة توجيه موارد إضافية إلى الاستثمار والخدمات.");}
  else if(roll<.06&&s.stability<48){s.policy="حوار وطني وتهدئة سياسية";s.approval=clamp(s.approval+1.5);s.stability=clamp(s.stability+1);s.lastAction="بدء حوار وطني";pushEvent("حوار سياسي في "+s.name,"بدأت القوى السياسية محادثات لخفض التوتر الداخلي.");}
  else if(roll<.085){s.policy="تحديث الخدمات والبنية التحتية";s.treasury=clamp(s.treasury-.8);s.approval=clamp(s.approval+.8);s.lastAction="استثمار في الخدمات";}
 }
 // علاقات دبلوماسية متبادلة: تحسين الروابط مع شركاء مختارين وخفضها عند التوتر.
 for(let i=0;i<Math.min(active.length,70);i++){
  const a=active[Math.floor(random(0,active.length))],b=active[Math.floor(random(0,active.length))];
  if(!a||!b||a.cca3===b.cca3)continue;
  const ra=seed(a),rb=seed(b),v=relation(a.cca3,b.cca3);
  const delta=random(-2.2,2.5)+(ra.economy>65&&rb.economy>65?.35:0);
  const next=Math.max(-100,Math.min(100,Math.round(v+delta)));ra.relations[b.cca3]=next;rb.relations[a.cca3]=next;
  if(next>72&&!ra.alliances.includes(b.cca3)&&Math.random()<.025){ra.alliances.push(b.cca3);rb.alliances.push(a.cca3);pushEvent("تقارب وتحالف دبلوماسي",ra.name+" و"+rb.name+" تعلنان إطار تعاون افتراضياً داخل المحاكاة.");}
  if(next< -55&&!ra.sanctions.includes(b.cca3)&&Math.random()<.025){ra.sanctions.push(b.cca3);pushEvent("توتر وعقوبات متبادلة",ra.name+" تفرض قيوداً تجارية افتراضية على "+rb.name+" ضمن اللعبة.");}
 }
 if(!events.length)pushEvent("دورة دولية جديدة","بدأت الحكومات تحديث سياساتها وميزانياتها وعلاقاتها.");
 const focus=states[focusCode];if(focus&&beforeFocus)window.SOVARION?.applyEffects?.({gdp:(focus.economy-beforeFocus.economy)*.035,approval:(focus.approval-beforeFocus.approval)*.025,stability:(focus.stability-beforeFocus.stability)*.025,power:(focus.readiness-beforeFocus.readiness)*.015});
 render();save();
}
function selectedState(){const code=window.SOVARION?.getSelected?.()||"DZA";return states[code]||states.DZA||Object.values(states)[0]}
function render(){
 const focus=selectedState(),vals=Object.values(states),avg=k=>vals.length?Math.round(vals.reduce((a,s)=>a+s[k],0)/vals.length):0;
 $("worldAIStatus").textContent="الدول التي تمت تهيئتها: "+vals.length+" · دور المحاكاة: "+turn+" · الدولة المختارة: "+(focus?.name||"—");
 $("worldAIMetrics").innerHTML="<div>متوسط الاستقرار</div><b>"+avg("stability")+"/100</b><div>متوسط الاقتصاد</div><b>"+avg("economy")+"/100</b><div>عدد التحالفات</div><b>"+vals.reduce((n,s)=>n+s.alliances.length,0)/2+"</b><div>العقوبات</div><b>"+vals.reduce((n,s)=>n+s.sanctions.length,0)+"</b>";
 const q=($("worldAISearch").value||"").trim().toLowerCase(),filter=$("worldAIFilter").value;
 const rows=vals.filter(s=>(!q||s.name.toLowerCase().includes(q)||s.code.toLowerCase().includes(q))&&(filter==="all"||(filter==="allies"&&s.alliances.length)||(filter==="rivals"&&Object.values(s.relations).some(v=>v< -35))||(filter==="unstable"&&s.stability<45))).sort((a,b)=>b.trend-a.trend).slice(0,30);
 const grid=$("worldAIGird");grid.innerHTML="";
 rows.forEach(s=>{const card=document.createElement("article");card.className="leader-card";const h=document.createElement("div");h.className="leader-country-head";const flag=document.createElement("span");flag.className="leader-flag";flag.textContent=s.flag;const title=document.createElement("div");const name=document.createElement("h3");name.textContent=s.name;const sub=document.createElement("small");sub.className="leader-muted";sub.textContent=s.code+" · العاصمة: "+s.capital;title.append(name,sub);h.append(flag,title);card.append(h);const info=document.createElement("div");info.className="profile-grid";[["الحكومة",s.government],["الحزب الحاكم",s.party],["الاستقرار",Math.round(s.stability)+"/100"],["رضا الشعب",Math.round(s.approval)+"%"],["الاقتصاد",Math.round(s.economy)+"/100"],["الخزينة",Math.round(s.treasury)+"/100"],["الجاهزية",Math.round(s.readiness)+"/100"],["المعارضة",Math.round(s.opposition)+"/100"]].forEach(([k,v])=>{const f=document.createElement("div");f.className="profile-fact";const a=document.createElement("small");a.textContent=k;const b=document.createElement("b");b.textContent=v;f.append(a,b);info.append(f)});card.append(info);const foot=document.createElement("p");foot.className="profile-note";foot.textContent="آخر قرار: "+s.lastAction+" · السياسة الحالية: "+s.policy+" · تحالفات المحاكاة: "+s.alliances.length;card.append(foot);grid.append(card)});
 const log=$("worldAIEvents");log.innerHTML="";events.slice(0,10).forEach(e=>{const row=document.createElement("div");row.className="arms-log-row";const b=document.createElement("b");b.textContent="الدور "+e.turn+" · "+e.title;const p=document.createElement("small");p.textContent=e.desc;row.append(b,p);log.append(row)});
}
function save(){try{localStorage.setItem(storeKey,JSON.stringify({states,events,turn}))}catch(e){}}
function restore(){try{const x=JSON.parse(localStorage.getItem(storeKey));if(x){states=x.states||{};events=x.events||[];turn=x.turn||0}}catch(e){}}
function boot(){if(!$("worldAI"))return;restore();initCountries();$("worldAISearch").addEventListener("input",render);$("worldAIFilter").addEventListener("change",render);$("worldAINext").addEventListener("click",()=>{tick();save()});window.SOVARION_WORLD={tick,render,save,getState:code=>states[code]||null,refreshCountries:()=>{initCountries();render()}};render();setInterval(save,30000);}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",boot);else boot();
})();