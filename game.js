(() => {
"use strict";
const S={year:2026,month:1,turn:1,budget:82.4,gdp:268,stability:74,approval:68,power:62,tension:32,selected:"DZA",events:4};
const soundQueue=[];
const names={DZA:"الجزائر",MAR:"المغرب",TUN:"تونس",LBY:"ليبيا",FRA:"فرنسا",ESP:"إسبانيا",ITA:"إيطاليا",DEU:"ألمانيا",GBR:"المملكة المتحدة",USA:"الولايات المتحدة",CAN:"كندا",BRA:"البرازيل",CHN:"الصين",IND:"الهند",RUS:"روسيا",JPN:"اليابان",TUR:"تركيا",EGY:"مصر",SAU:"السعودية",AUS:"أستراليا"};
const capitals={DZA:"الجزائر",MAR:"الرباط",TUN:"تونس",LBY:"طرابلس",FRA:"باريس",ESP:"مدريد",ITA:"روما",DEU:"برلين",GBR:"لندن",USA:"واشنطن",CAN:"أوتاوا",BRA:"برازيليا",CHN:"بكين",IND:"نيودلهي",RUS:"موسكو",JPN:"طوكيو",TUR:"أنقرة",EGY:"القاهرة",SAU:"الرياض",AUS:"كانبيرا"};
const flags={DZA:"🇩🇿",MAR:"🇲🇦",TUN:"🇹🇳",LBY:"🇱🇾",FRA:"🇫🇷",ESP:"🇪🇸",ITA:"🇮🇹",DEU:"🇩🇪",GBR:"🇬🇧",USA:"🇺🇸",CAN:"🇨🇦",BRA:"🇧🇷",CHN:"🇨🇳",IND:"🇮🇳",RUS:"🇷🇺",JPN:"🇯🇵",TUR:"🇹🇷",EGY:"🇪🇬",SAU:"🇸🇦",AUS:"🇦🇺"};
const months=["يناير","فبراير","مارس","أبريل","مايو","يونيو","يوليو","أغسطس","سبتمبر","أكتوبر","نوفمبر","ديسمبر"];
const $=id=>document.getElementById(id), clamp=(n)=>Math.max(0,Math.min(100,n));
const SAVE_KEY="sovarion-save-v2";
function toast(t){const e=$("toast");if(!e)return;e.textContent=t;e.classList.add("show");setTimeout(()=>e.classList.remove("show"),2200)}
function update(){ $("clock").textContent=months[S.month-1]+" "+S.year+" · الدور "+String(S.turn).padStart(2,"0");$("budget").textContent="$"+S.budget.toFixed(1)+"B";$("gdp").textContent="$"+S.gdp.toFixed(1)+"B";$("stability").textContent=S.stability+"/100";$("approval").textContent=S.approval+"%";$("power").textContent=S.power+"/100";$("tension").textContent=S.tension+"/100";$("events").textContent=String(S.events).padStart(2,"0");}
function news(title,desc){const a=document.createElement("article"),small=document.createElement("small"),b=document.createElement("b"),p=document.createElement("p");small.textContent="العالم · "+months[S.month-1];b.textContent=title;p.textContent=desc;a.append(small,b,p);$("news").prepend(a);while($("news").children.length>6)$("news").lastChild.remove();S.events++}
const moduleDiagnostics=[];
function tickModule(module){if(typeof module?.tick!=="function")return;try{module.tick()}catch(error){const entry={module:module.name||"unknown",message:String(error?.stack||error),turn:S.turn};moduleDiagnostics.push(entry);console.error("SOVARION module tick failed:",error)}}
function advance(){const diagnosticsBefore=moduleDiagnostics.length;[window.SOVARION_MINISTRIES,window.SOVARION_DIPLOMACY,window.SOVARION_ARSENAL,window.SOVARION_LIVING_WORLD,window.SOVARION_WORLD,window.SOVARION_STATECRAFT,window.SOVARION_RESOURCES,window.SOVARION_SYSTEMS,window.SOVARION_COMMAND,window.SOVARION_THEATER].forEach(tickModule);S.month++;if(S.month>12){S.month=1;S.year++}S.turn++;S.budget=Math.max(0,S.budget+1.1-Math.random()*1.4);S.gdp=Math.max(0,S.gdp*(1.002+Math.random()*.004));S.stability=clamp(S.stability+(Math.random()>.5?1:-1));S.approval=clamp(S.approval+(Math.random()>.55?1:-1));S.tension=clamp(S.tension+(Math.random()>.6?1:-1));const e=[["نشاط تجاري متزايد","تطورات إيجابية في حركة التجارة والاستثمار."],["محادثات إقليمية","حكومات المنطقة تدرس فرص التعاون الاقتصادي."],["تقرير الخدمات العامة","توصيات لتحسين الصحة والتعليم والنقل."],["تقلبات أسواق الطاقة","تغيرات الأسعار العالمية تؤثر في توقعات الميزانية."],["فرص في الصناعة","فرص استثمارية جديدة ضمن محاكاة الاقتصاد الوطني."]][Math.floor(Math.random()*5)];news(e[0],e[1]);update();save(false);if(moduleDiagnostics.length>diagnosticsBefore){toast("اكتمل الشهر مع وجود أخطاء في بعض الأنظمة؛ راجع سجل التشخيص.");}else{toast("تم الانتقال إلى الشهر التالي وحفظ الحملة تلقائياً.");}}
const CAMPAIGN_KEY="sovarion-campaign-v3";
function save(showMessage=true){
 try{
  const modules={};
  for(let i=0;i<localStorage.length;i++){const key=localStorage.key(i);if(key&&key.startsWith("sovarion-")&&key!==CAMPAIGN_KEY)modules[key]=localStorage.getItem(key)}
  const payload={version:3,savedAt:new Date().toISOString(),state:{...S},modules};
  localStorage.setItem(SAVE_KEY,JSON.stringify({version:2,...S}));
  localStorage.setItem(CAMPAIGN_KEY,JSON.stringify(payload));
  if(showMessage)toast("تم حفظ الحملة وأنظمة الدولة على هذا الجهاز.");
  return true;
 }catch(error){console.error("SOVARION save failed:",error);toast("تعذر حفظ الحملة: مساحة التخزين غير متاحة.");return false}
}
function applyCoreState(x){
 if(!x||typeof x!=="object")return false;
 const numeric=["year","month","turn","budget","gdp","stability","approval","power","tension","events"];
 for(const key of numeric){if(Number.isFinite(Number(x[key]))&&Number(x[key])>=0)S[key]=Number(x[key])}
 S.year=Math.max(2026,Math.floor(S.year));S.month=Math.max(1,Math.min(12,Math.floor(S.month)));S.turn=Math.max(1,Math.floor(S.turn));S.budget=Math.max(0,S.budget);S.gdp=Math.max(0,S.gdp);
 for(const key of ["stability","approval","power","tension"])S[key]=clamp(S[key]);
 S.events=Math.floor(S.events);if(typeof x.selected==="string"&&/^[A-Z]{3}$/.test(x.selected))S.selected=x.selected;
 return true;
}
function load(){
 try{
  const campaignRaw=localStorage.getItem(CAMPAIGN_KEY);
  if(campaignRaw){
   const campaign=JSON.parse(campaignRaw);
   if(campaign&&campaign.version===3&&campaign.state&&typeof campaign.state==="object"){
    applyCoreState(campaign.state);
    if(campaign.modules&&typeof campaign.modules==="object"){
     for(const [key,value] of Object.entries(campaign.modules)){if(key.startsWith("sovarion-")&&key!==CAMPAIGN_KEY&&typeof value==="string")localStorage.setItem(key,value)}
    }
    return true;
   }
  }
  const raw=localStorage.getItem(SAVE_KEY)||localStorage.getItem("sovarion-save");
  if(raw){const x=JSON.parse(raw);return applyCoreState(x)}
 }catch(error){console.warn("Ignoring invalid SOVARION campaign save:",error)}
 return false;
}
const actions={
politics:[["إصلاح النظام الانتخابي","تحديث قواعد الانتخابات والشفافية وتكافؤ الفرص.",()=>{S.budget-=.8;S.stability=clamp(S.stability+2);S.approval=clamp(S.approval+2);news("إصلاح انتخابي","اعتمدت الحكومة حزمة إصلاحات انتخابية ضمن المحاكاة.")}],["حوار برلماني شامل","تعزيز الرقابة البرلمانية والحوار بين الكتل.",()=>{S.budget-=.4;S.stability=clamp(S.stability+2);news("جلسة حوار برلماني","بدأت جلسات تشاور بين الكتل السياسية.")}],["تحديث الإدارة المحلية","توسيع صلاحيات البلديات وتحسين الخدمات.",()=>{S.budget-=1.1;S.approval=clamp(S.approval+2);news("إدارة محلية","أطلقت الحكومة برنامجاً تجريبياً لدعم البلديات.")}],["تعزيز استقلال القضاء","دعم الشفافية والإجراءات المؤسسية وسيادة القانون.",()=>{S.budget-=.7;S.stability=clamp(S.stability+3);news("إصلاح مؤسسي","بدأت مراجعة إجراءات الحوكمة وسيادة القانون.")}]],
government:[["إصلاح الإدارة","رفع كفاءة المؤسسات والحد من الهدر.",()=>{S.budget-=1;S.stability=clamp(S.stability+3);news("إصلاح إداري","بدأ برنامج تحسين الخدمات الحكومية.")}],["مكافحة الفساد","تعزيز الرقابة والشفافية.",()=>{S.budget-=.5;S.stability=clamp(S.stability+2);news("تعزيز الرقابة","تحديث آليات المساءلة المؤسسية.")}]],
economy:[["تنويع الاقتصاد","استثمار في الصناعة والزراعة والخدمات.",()=>{S.budget-=2;S.gdp+=3;news("خطة تنويع اقتصادي","تمويل قطاعات إنتاجية جديدة.")}],["تطوير البنية التحتية","تحسين النقل والطاقة والاتصال.",()=>{S.budget-=2.5;S.gdp+=2;news("مشروعات البنية التحتية","بدأ تنفيذ حزمة مشروعات ضمن المحاكاة.")}]],
diplomacy:[["مبادرة شراكة إقليمية","فتح قناة حوار وتعاون.",()=>{S.budget-=.3;S.tension=clamp(S.tension-3);news("مبادرة دبلوماسية","إطلاق مسار حوار إقليمي.")}],["اتفاق تعاون تجاري","تسهيل التبادل التجاري.",()=>{S.budget-=.5;S.gdp+=1.2;news("مفاوضات تجارية","بدء محادثات لتسهيل التجارة.")}]],
defense:[["تحديث الجاهزية","تحسين التدريب والصيانة واللوجستيات.",()=>{S.budget-=1.5;S.power=clamp(S.power+2);news("تحديث الجاهزية","تحسينات إدارية ولوجستية.")}],["دعم الدفاع المدني","رفع الاستجابة للكوارث والطوارئ.",()=>{S.budget-=.8;S.stability=clamp(S.stability+2);news("تعزيز الحماية المدنية","دعم قدرات الاستجابة للطوارئ.")}]],
research:[["صندوق الابتكار","تمويل الجامعات والشركات الناشئة.",()=>{S.budget-=1;S.gdp+=.8;news("صندوق الابتكار","تمويل برامج بحثية وتقنية.")}],["التعليم التقني","توسيع التدريب والمهارات الرقمية.",()=>{S.budget-=.9;S.approval=clamp(S.approval+2);news("توسيع التعليم التقني","برامج جديدة لتأهيل الكفاءات.")}]],
society:[["دعم الصحة العامة","رفع جودة الرعاية الصحية.",()=>{S.budget-=1.3;S.approval=clamp(S.approval+3);S.stability=clamp(S.stability+1);news("برنامج الصحة العامة","زيادة مخصصات الرعاية الصحية.")}],["تحسين التعليم","تطوير المدارس والتكوين.",()=>{S.budget-=1.2;S.approval=clamp(S.approval+2);news("خطة تطوير التعليم","استثمارات جديدة في جودة التعليم.")}]]
};
const actionCosts={politics:[.8,.4,1.1,.7],government:[1,.5],economy:[2,2.5],diplomacy:[.3,.5],defense:[1.5,.8],research:[1,.9],society:[1.3,1.2]};
function showTab(tab){const panel=$("panel"),title={government:"الحكومة والوزارات",politics:"النظام السياسي والانتخابات",economy:"الاقتصاد والمالية",diplomacy:"الدبلوماسية والتحالفات",defense:"الدفاع والقوات",research:"البحث والتكنولوجيا",society:"المجتمع والخدمات"}[tab];if(!title)return;panel.innerHTML="<h2>"+title+"</h2><p>اتخذ قرارات استراتيجية. لكل قرار تكلفة وتأثير على مؤشرات الدولة.</p>";const grid=document.createElement("div");grid.className="cards";(actions[tab]||[]).forEach((item,index)=>{const cost=actionCosts[tab]?.[index]??0,card=document.createElement("article"),h=document.createElement("h3"),p=document.createElement("p"),b=document.createElement("button");h.textContent=item[0];p.textContent=item[1];b.textContent="اعتماد القرار · "+cost.toFixed(1)+"B";b.onclick=()=>{if(S.budget+1e-9<cost){toast("الخزينة لا تكفي. تحتاج إلى "+cost.toFixed(1)+" مليار.");return}item[2]();update();save();toast("تم اعتماد القرار وحفظ التقدم.");};card.append(h,p,b);grid.append(card)});panel.append(grid);}
let countryRecords=[];
function renderCountryProfile(country){
  const root=$("countryProfile");
  if(!root)return;
  root.innerHTML="";
  const heading=document.createElement("div");heading.className="profile-heading";
  const flag=document.createElement("span");flag.className="profile-flag";flag.textContent=country.flag||"🏳️";
  const title=document.createElement("div");
  const h=document.createElement("h3");h.textContent=country.translations?.ara?.common||country.name.common;
  const sub=document.createElement("small");sub.textContent=country.name.official||country.name.common;
  title.append(h,sub);heading.append(flag,title);root.append(heading);
  const facts=[
    ["التصنيف",country.independent===true?"دولة مستقلة حسب بيانات المصدر":country.independent===false?"إقليم أو كيان غير مستقل حسب بيانات المصدر":"التصنيف غير متاح"],
    ["رمز ISO-3",country.cca3||"—"],
    ["العاصمة",(country.capital||[]).join("، ")||"غير محددة"],
    ["القارة / المنطقة",[country.region,country.subregion].filter(Boolean).join(" · ")||"غير محددة"],
    ["العملة",Object.values(country.currencies||{}).map(x=>x.name+(x.symbol?" ("+x.symbol+")":"")).join("، ")||"غير متاحة"],
    ["اللغات",Object.values(country.languages||{}).join("، ")||"غير متاحة"],
    ["السكان",country.population?Number(country.population).toLocaleString("ar")+" نسمة (قيمة قاعدة البيانات؛ السنة غير مرفقة)":"غير متاح"],
    ["المساحة",country.area?Number(country.area).toLocaleString("ar")+" كم²":"غير متاحة"],
    ["الدول المجاورة",(country.borders||[]).join("، ")||"غير متاحة"],
    ["المناطق الزمنية",(country.timezones||[]).join("، ")||"غير متاحة"],
    ["الدولة حبيسة",country.landlocked===true?"نعم":country.landlocked===false?"لا":"غير معروف"],
    ["الرمز الهاتفي",(country.idd?.root||"")+(country.idd?.suffixes||[]).slice(0,3).join("، ")||"غير متاح"]
  ];
  const grid=document.createElement("div");grid.className="profile-grid";
  facts.forEach(([label,value])=>{const item=document.createElement("div");item.className="profile-fact";const k=document.createElement("small");k.textContent=label;const v=document.createElement("b");v.textContent=value;item.append(k,v);grid.append(item)});
  root.append(grid);
  const note=document.createElement("p");note.className="profile-note";note.textContent="البيانات أعلاه وصفية من قاعدة بيانات الدول المحمّلة. مؤشرات الميزانية والاقتصاد والقوة والاستقرار في المحاكاة قيم لعب تمثيلية وليست قياسات رسمية مباشرة.";
  root.append(note);
}
function chooseCountry(country){
  if(!country)return;
  S.selected=country.cca3||country.cca2||"";
  window.SOVARION_REAL_DATA?.load?.(country.cca3);
  window.SOVARION_FORCE_COMMAND?.setCountry?.(country);
  window.SOVARION_RESOURCES?.setCountry?.(country);
  const arabic=country.translations&&country.translations.ara&&country.translations.ara.common;
  const name=arabic||country.name.common;
  $("selected").textContent=(country.flag||"🏳️")+" "+name;
  const capital=(country.capital&&country.capital[0])||"غير محددة";
  const region=country.region||"";
  $("capital").textContent="العاصمة: "+capital+" · "+region;
  renderCountryProfile(country);
  toast("تم تحديد "+name);
  if(window.countryPathSelection)window.countryPathSelection(country.cca3);
}
function map(){
 if(!window.d3||!window.topojson){$("map").textContent="الخريطة تحتاج اتصالاً بالإنترنت.";return}
 const geoUrl="https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json";
 const dataUrl="https://cdn.jsdelivr.net/gh/mledoze/countries@master/countries.json";
 Promise.all([d3.json(geoUrl),d3.json(dataUrl)]).then(([world,countries])=>{
  countryRecords=countries.filter(c=>c.cca3&&c.ccn3&&c.name&&c.name.common).sort((a,b)=>(a.translations?.ara?.common||a.name.common).localeCompare(b.translations?.ara?.common||b.name.common,"ar"));
  window.SOVARION_WORLD?.refreshCountries?.();window.SOVARION_SYSTEMS?.render?.();window.SOVARION_DIPLOMACY?.refreshCountries?.();
  const byNumeric=new Map(countryRecords.map(c=>[String(c.ccn3).padStart(3,"0"),c]));
  const features=topojson.feature(world,world.objects.countries).features;
  let commandTargetMode=false;
  const w=1000,h=510,svg=d3.select("#map").html("").append("svg").attr("viewBox","0 0 "+w+" "+h).attr("role","img").attr("aria-label","خريطة دول العالم");
  const projection=d3.geoNaturalEarth1().fitExtent([[15,15],[w-15,h-15]],{type:"Sphere"}),path=d3.geoPath(projection),g=svg.append("g");
  const paths=g.selectAll("path").data(features).join("path").attr("d",path).attr("class",d=>String(d.id).padStart(3,"0")==="012"?"country home":"country").attr("data-iso",d=>byNumeric.get(String(d.id).padStart(3,"0"))?.cca3||"").attr("aria-label",d=>byNumeric.get(String(d.id).padStart(3,"0"))?.name.common||"منطقة جغرافية").on("click",(ev,d)=>{if(commandTargetMode)return;const item=byNumeric.get(String(d.id).padStart(3,"0"));if(item)chooseCountry(item);else toast("هذه المنطقة لا تملك رمز دولة في قاعدة البيانات.");});
  const armyLayer=g.append("g").attr("class","army-layer").attr("aria-label","جيوش الدول وأعلامها");
  const armyRecords=features.map(feature=>{const country=byNumeric.get(String(feature.id).padStart(3,"0"));if(!country)return null;const center=d3.geoCentroid(feature);let seed=0;for(const ch of country.cca3)seed=(seed*31+ch.charCodeAt(0))>>>0;const strength=25+(seed%71);return {feature,country,center,strength};}).filter(Boolean);
  const armyMarkers=armyLayer.selectAll("g.army-marker-map").data(armyRecords).join("g").attr("class","army-marker-map").attr("transform",d=>{const p=projection(d.center);return "translate("+p[0]+","+p[1]+")"}).attr("role","button").attr("tabindex",0).attr("aria-label",d=>(d.country.translations?.ara?.common||d.country.name.common)+" · جيش افتراضي · "+d.strength+"/100").on("click",(ev,d)=>{ev.stopPropagation();chooseCountry(d.country)}).on("keydown",(ev,d)=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();chooseCountry(d.country)}});
  armyMarkers.append("circle").attr("r",9).attr("class","army-marker-halo");
  armyMarkers.append("text").attr("class","army-flag").attr("text-anchor","middle").attr("dominant-baseline","central").text(d=>d.country.flag||"🏳️");
  armyMarkers.append("text").attr("class","army-mini-symbol").attr("x",7).attr("y",8).text("✚");
  armyMarkers.append("title").text(d=>(d.country.translations?.ara?.common||d.country.name.common)+" · مؤشر قوة الجيش في اللعبة "+d.strength+"/100 · ليس رقماً عسكرياً حقيقياً");
  const commandLayer=g.append("g").attr("class","command-unit-layer").attr("aria-label","وحدات اللاعب المتحركة في المحاكاة");
  const commandRoutes=g.append("g").attr("class","command-route-layer").attr("aria-label","مسارات حركة افتراضية");
  window.SOVARION_MAP_COMMAND={
    render(units,onSelect){
      const rows=Array.isArray(units)?units:[];
      const moving=rows.filter(d=>Number.isFinite(d.destX)&&Number.isFinite(d.destY));
      commandRoutes.selectAll("path.command-route").data(moving,d=>d.id).join("path")
        .attr("class","command-route").attr("d",d=>{const a=projection([(d.originX??d.x)/100*360-180,80-(d.originY??d.y)/100*160]);const b=projection([d.destX/100*360-180,80-d.destY/100*160]);return "M"+a[0]+","+a[1]+" L"+b[0]+","+b[1];});
      const marks=commandLayer.selectAll("g.command-unit-marker").data(rows,d=>d.id).join(
        enter=>{const m=enter.append("g").attr("class","command-unit-marker").attr("role","button").attr("tabindex",0);m.append("circle").attr("r",8).attr("class","command-unit-halo");m.append("text").attr("class","command-unit-flag").attr("text-anchor","middle").attr("dominant-baseline","central");m.append("title");return m;},
        update=>update,
        exit=>exit.remove()
      );
      marks.attr("transform",d=>{const lon=(Number(d.x)||50)/100*360-180;const lat=80-(Number(d.y)||50)*1.6;const p=projection([lon,lat]);return "translate("+p[0]+","+p[1]+")";})
        .attr("aria-label",d=>(d.name||"وحدة محاكاة")+" · "+(d.flag||""))
        .on("click",(ev,d)=>{ev.stopPropagation();if(typeof onSelect==="function")onSelect(d.id);})
        .on("keydown",(ev,d)=>{if(ev.key==="Enter"||ev.key===" "){ev.preventDefault();if(typeof onSelect==="function")onSelect(d.id);}});
      marks.select("text.command-unit-flag").text(d=>(d.flag||"🏳️")+" "+(d.icon||"✚"));
      marks.select("title").text(d=>(d.name||"وحدة محاكاة")+" · "+(Number.isFinite(d.destX)?"في طريقها إلى نقطة افتراضية":"تمركز محاكاة"));
    }
  };
  window.SOVARION_FORCE_COMMAND?.syncMap?.();
  const armyToggle=document.createElement("label");armyToggle.className="army-map-toggle";armyToggle.innerHTML='<input type="checkbox" checked> <span>إظهار جيوش الدول وأعلامها</span>';
  const commandToggle=document.createElement("label");commandToggle.className="army-map-toggle";commandToggle.innerHTML='<input type="checkbox" checked> <span>إظهار وحدات اللاعب ومساراتها</span>';const commandTargetButton=document.createElement("button");commandTargetButton.type="button";commandTargetButton.className="army-map-target";commandTargetButton.textContent="تحديد وجهة الجيش";commandTargetButton.addEventListener("click",()=>{commandTargetMode=!commandTargetMode;commandTargetButton.classList.toggle("active",commandTargetMode);commandTargetButton.textContent=commandTargetMode?"انقر على الخريطة لتحديد الوجهة":"تحديد وجهة الجيش";});directoryPlaceholder();
  function directoryPlaceholder(){const host=document.getElementById("armyMapControls")||document.createElement("div");host.id="armyMapControls";host.className="army-map-controls";host.append(armyToggle,commandToggle,commandTargetButton);$("map").insertAdjacentElement("afterend",host);}
  const cameraDock=document.createElement("div");cameraDock.className="map-camera-dock";cameraDock.setAttribute("aria-label","أدوات تحكم الكاميرا");
  [["＋","تكبير الخريطة",()=>window.SOVARION_MAP_CAMERA?.zoomIn()],["－","تصغير الخريطة",()=>window.SOVARION_MAP_CAMERA?.zoomOut()],["⌂","إعادة ضبط المنظور",()=>window.SOVARION_MAP_CAMERA?.reset()]].forEach(([label,title,fn])=>{const b=document.createElement("button");b.type="button";b.textContent=label;b.title=title;b.setAttribute("aria-label",title);b.addEventListener("click",fn);cameraDock.append(b)});
  const mapHint=document.createElement("span");mapHint.textContent="اسحب للتحريك · عجلة الفأرة للتكبير · + / − / 0 من لوحة المفاتيح";cameraDock.append(mapHint);$("map").insertAdjacentElement("afterend",cameraDock);
  const quick=document.createElement("nav");quick.className="world-quick-nav";quick.setAttribute("aria-label","الوصول السريع لأنظمة اللعبة");
  [["#fleetCommand","قيادة القوات"],["#armsMarket","الترسانة"],["#diplomacyHub","الدبلوماسية"],["#livingWorld","العالم الحي"],["#worldSystems","الاقتصاد والأبحاث"],["#commandCenter","مركز القيادة"]].forEach(([href,label])=>{const a=document.createElement("a");a.href=href;a.textContent=label;quick.append(a)});
  $("map").insertAdjacentElement("afterend",quick);

  armyToggle.querySelector("input").addEventListener("change",e=>armyLayer.attr("display",e.target.checked?null:"none"));
  commandToggle.querySelector("input").addEventListener("change",e=>{commandLayer.attr("display",e.target.checked?null:"none");commandRoutes.attr("display",e.target.checked?null:"none")});
  const armyDirectory=document.createElement("div");armyDirectory.id="armyDirectory";armyDirectory.className="army-directory";armyDirectory.innerHTML='<div class="army-directory-head"><b>قائمة جيوش الدول على الخريطة</b><small>'+armyRecords.length+' جيوش افتراضية · المؤشرات للعبة فقط</small></div><div class="army-directory-list"></div>';
  const armyList=armyDirectory.querySelector(".army-directory-list");armyRecords.sort((a,b)=>(a.country.translations?.ara?.common||a.country.name.common).localeCompare(b.country.translations?.ara?.common||b.country.name.common,"ar")).forEach(d=>{const item=document.createElement("button");item.type="button";item.className="army-directory-item";item.title="إظهار الدولة على الخريطة";const flag=document.createElement("span");flag.className="army-directory-flag";flag.textContent=d.country.flag||"🏳️";const name=document.createElement("span");name.textContent=d.country.translations?.ara?.common||d.country.name.common;const value=document.createElement("small");value.textContent="قوة "+d.strength+"/100";item.append(flag,name,value);item.addEventListener("click",()=>{chooseCountry(d.country);const point=projection(d.center);svg.transition().duration(650).call(zoom.transform,d3.zoomIdentity.translate(w/2-point[0]*2,h/2-point[1]*2).scale(2))});armyList.append(item)});
  $("map").insertAdjacentElement("afterend",armyDirectory);
  const zoom=d3.zoom().scaleExtent([1,8]).on("zoom",e=>{g.attr("transform",e.transform);armyMarkers.selectAll(".army-flag").attr("font-size",Math.max(8,10/e.transform.k));armyMarkers.selectAll(".army-mini-symbol").attr("opacity",e.transform.k>1.4?1:0);});svg.call(zoom);
  window.SOVARION_MAP_CAMERA={zoomIn:()=>svg.transition().duration(220).call(zoom.scaleBy,1.35),zoomOut:()=>svg.transition().duration(220).call(zoom.scaleBy,1/1.35),reset:()=>svg.transition().duration(320).call(zoom.transform,d3.zoomIdentity),getScale:()=>d3.zoomTransform(svg.node()).k,setCamera:(scale=1,x=0,y=0)=>{const k=Math.max(1,Math.min(8,Number(scale)||1));svg.transition().duration(180).call(zoom.transform,d3.zoomIdentity.translate(Number(x)||0,Number(y)||0).scale(k));return true;},focusCountry:code=>{const row=armyRecords.find(x=>x.country.cca3===code);if(!row)return false;const p=projection(row.center);svg.transition().duration(420).call(zoom.transform,d3.zoomIdentity.translate(w/2-p[0]*1.8,h/2-p[1]*1.8).scale(1.8));return true;}};
  const mapKeys=ev=>{if(/INPUT|TEXTAREA|SELECT/.test(document.activeElement?.tagName||""))return;if(ev.key==="+"||ev.key==="="){ev.preventDefault();window.SOVARION_MAP_CAMERA.zoomIn()}else if(ev.key==="-"){ev.preventDefault();window.SOVARION_MAP_CAMERA.zoomOut()}else if(ev.key==="0"){window.SOVARION_MAP_CAMERA.reset()}};
  document.addEventListener("keydown",mapKeys);
  $("reset").onclick=()=>svg.transition().call(zoom.transform,d3.zoomIdentity);
  svg.on("click.commandTarget",ev=>{if(!commandTargetMode)return;const p=d3.pointer(ev,svg.node());const local=d3.zoomTransform(svg.node()).invert(p);const ll=projection.invert(local);if(!ll)return;commandTargetMode=false;commandTargetButton.classList.remove("active");commandTargetButton.textContent="تحديد وجهة الجيش";window.SOVARION_FORCE_COMMAND?.moveTo?.((ll[0]+180)/360*100,(80-ll[1])/1.6);});
  let directory=document.getElementById("countryDirectory");
  if(!directory){directory=document.createElement("div");directory.id="countryDirectory";directory.style.cssText="display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px 4px;border-bottom:1px solid #26394b";$("map").insertAdjacentElement("afterend",directory);}
  directory.innerHTML="";
  const search=document.createElement("input");search.type="search";search.placeholder="ابحث عن دولة بالاسم أو الرمز ISO…";search.style.cssText="min-width:220px;flex:1;background:#142638;border:1px solid #405368;color:#e5edf4;padding:10px;border-radius:6px;font:inherit";
  const select=document.createElement("select");select.style.cssText="min-width:210px;flex:1;background:#142638;border:1px solid #405368;color:#e5edf4;padding:10px;border-radius:6px;font:inherit";
  const count=document.createElement("span");count.style.cssText="font-size:10px;color:#8da0b2";count.textContent=countryRecords.length+" سجل دولة/إقليم حسب ISO";
  function fill(query=""){const q=query.trim().toLocaleLowerCase();const filtered=countryRecords.filter(x=>{const ar=x.translations?.ara?.common||"",en=x.name.common.toLowerCase(),iso=x.cca3.toLowerCase();return !q||ar.toLowerCase().includes(q)||en.includes(q)||iso.includes(q)});select.innerHTML="";filtered.forEach(x=>{const o=document.createElement("option");o.value=x.cca3;o.textContent=(x.flag||"🏳️")+" "+(x.translations?.ara?.common||x.name.common)+" ("+x.cca3+")";select.append(o)});count.textContent=filtered.length+" من "+countryRecords.length+" دولة/إقليم";if(!filtered.length){const o=document.createElement("option");o.textContent="لا توجد نتائج";select.append(o)}}
  fill();search.addEventListener("input",()=>fill(search.value));select.addEventListener("change",()=>{const item=countryRecords.find(x=>x.cca3===select.value);if(item){const node=paths.filter(d=>byNumeric.get(String(d.id).padStart(3,"0"))?.cca3===item.cca3).node();if(node){d3.select(node).dispatch("click")}else{chooseCountry(item)}}});
  const region=document.createElement("select");region.setAttribute("aria-label","تصفية الخريطة حسب الإقليم");region.style.cssText=select.style.cssText;region.innerHTML='<option value="all">الخريطة العالمية · كل المناطق</option><option value="Africa">أفريقيا</option><option value="Asia">آسيا</option><option value="Europe">أوروبا</option><option value="Americas">الأمريكتان</option><option value="Oceania">أوقيانوسيا</option><option value="Antarctic">القارة القطبية</option>';region.addEventListener("change",()=>{const v=region.value;paths.attr("opacity",d=>{const c=byNumeric.get(String(d.id).padStart(3,"0"));return v==="all"||!c||c.region===v?1:.08}).attr("pointer-events",d=>{const c=byNumeric.get(String(d.id).padStart(3,"0"));return v==="all"||!c||c.region===v?"auto":"none"});});directory.append(region);directory.append(search,select,count);
  const algeria=countryRecords.find(x=>x.cca3==="DZA");if(algeria)chooseCountry(algeria);
 }).catch(error=>{console.error("SOVARION world map load failed:",error);const host=$("map");host.replaceChildren();const message=document.createElement("p");message.textContent="تعذر تحميل خريطة العالم أو قاعدة بيانات الدول. تحقق من الاتصال ثم أعد المحاولة.";const retry=document.createElement("button");retry.type="button";retry.textContent="إعادة تحميل الخريطة";retry.addEventListener("click",()=>{host.replaceChildren(message);map()});host.append(message,retry);});
}
window.SOVARION={
 getBudget:()=>S.budget,
 getSelected:()=>S.selected,
 getState:()=>({...S}),
 getSnapshot:()=>({version:3,state:{...S},selectedCountry:S.selected,countryCount:countryRecords.length,savedCampaignAvailable:!!localStorage.getItem(CAMPAIGN_KEY)}),
 getCountries:()=>countryRecords.slice(),
 getDiagnostics:()=>moduleDiagnostics.map(x=>({...x})),
 applyEffects:(effects={})=>{const numeric=["budget","gdp","stability","approval","power","tension"];for(const key of numeric){const delta=Number(effects[key]||0);if(!Number.isFinite(delta))continue;S[key]=key==="budget"||key==="gdp"?Math.max(0,S[key]+delta):clamp(S[key]+delta)}update();return {...S}},
 save,
 load:()=>{const restored=load();update();return {restored,...S}},
 consumeSounds:()=>soundQueue.splice(0,soundQueue.length),
 charge:(amount)=>{if(!Number.isFinite(amount)||amount<0||S.budget+1e-9<amount)return false;S.budget=Math.max(0,S.budget-amount);update();return true},
 credit:(amount)=>{if(!Number.isFinite(amount)||amount<0)return false;S.budget+=amount;update();return true},
 event:(title,description)=>{news(title,description);update()}
};
document.querySelectorAll("[data-tab]").forEach(b=>b.addEventListener("click",()=>showTab(b.dataset.tab)));$("next").onclick=advance;$("save").onclick=save;load();update();map();
})();