(() => {
"use strict";
const $=id=>document.getElementById(id);
const DATA_URL="https://govpedia.org/data/govpedia.json";
let records=[],current=[];
const institutions=[
 ["الأمم المتحدة","UN","https://www.un.org/","منظمة دولية"],
 ["الاتحاد الأفريقي","AU","https://au.int/","منظمة إقليمية أفريقية"],
 ["الاتحاد الأوروبي","EU","https://european-union.europa.eu/","اتحاد سياسي واقتصادي"],
 ["جامعة الدول العربية","LAS","https://www.lasportal.org/","منظمة إقليمية عربية"],
 ["حلف شمال الأطلسي","NATO","https://www.nato.int/","تحالف دفاعي"],
 ["منظمة التعاون الإسلامي","OIC","https://www.oic-oci.org/","منظمة تعاون دولي"],
 ["منظمة التجارة العالمية","WTO","https://www.wto.org/","منظمة التجارة الدولية"],
 ["الاتحاد الدولي للبرلمانات","IPU","https://www.ipu.org/","مرجع البرلمانات والانتخابات"]
];
function el(tag,cls,txt){const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n}
function arr(v){return Array.isArray(v)?v:(v?[v]:[])}
function field(o,keys){for(const k of keys){if(o&&o[k]!==undefined&&o[k]!==null&&o[k]!=="")return o[k]}return null}
function countryCode(c){
 const raw=String(field(c,["iso3","iso","cca3","code","countryCode","id"])||"").toUpperCase();
 const match=raw.match(/([A-Z]{3})$/);return match?match[1]:"";
}
function titleOf(p){return field(p,["title","role","office","position"])||"منصب عام"}
function nameOf(p){return field(p,["name","person","holder","official"])||"الاسم غير متاح"}
function addLink(parent,url,label){
 if(!url||!/^https?:\/\//i.test(url))return;
 const a=el("a","",label);a.href=url;a.target="_blank";a.rel="noopener noreferrer";parent.append(a);
}
function sourceDate(c){
 const dates=[c.lastChecked,c.checked,c.updated,c.updatedAt,c.asOf].filter(Boolean);
 const sourceDates=arr(c.sources).map(s=>s.checked||s.date).filter(Boolean);
 return dates[0]||sourceDates.sort().slice(-1)[0]||"غير محدد في السجل";
}
function normalize(data){
 const values=Array.isArray(data)?data:(data.countries||data.records||data.items||Object.values(data).filter(x=>x&&typeof x==="object"));
 return values.filter(c=>c&&typeof c==="object"&&(c.name||c.country||c.iso3||String(c.id||"").startsWith("gp:country/")));
}
async function findPortrait(person,button,card){
 const personName=nameOf(person);
 button.disabled=true;button.textContent="جارٍ البحث…";
 try{
  const api="https://en.wikipedia.org/w/api.php?action=query&generator=search&gsrsearch="+encodeURIComponent('"'+personName+'"')+"&gsrlimit=1&prop=pageimages&piprop=thumbnail&pithumbsize=320&format=json&origin=*";
  const response=await fetch(api);if(!response.ok)throw new Error("portrait search unavailable");
  const data=await response.json();const pages=Object.values(data.query?.pages||{});const page=pages.find(p=>p.thumbnail?.source);
  if(!page)throw new Error("no portrait");
  let img=card.querySelector("img");
  if(!img){img=document.createElement("img");img.alt="صورة مرجعية محتملة لـ "+personName;img.loading="lazy";card.prepend(img)}
  img.src=page.thumbnail.source;img.referrerPolicy="no-referrer";
  const source=el("small","leader-muted","الصورة من ويكيبيديا: "+page.title+" — تحقق من مطابقتها قبل الاعتماد.");
  card.append(source);
  button.textContent="تم العثور على صورة";
 }catch(e){button.textContent="لم تتوفر صورة موثقة";}
}
function personCard(person,countrySources){
 const card=el("div","leader-person");
 const imgUrl=field(person,["image","imageUrl","photo","portrait","thumbnail"]);
 if(imgUrl&&/^https?:\/\//i.test(imgUrl)){const img=document.createElement("img");img.src=imgUrl;img.alt="صورة "+nameOf(person);img.loading="lazy";img.referrerPolicy="no-referrer";img.onerror=()=>img.remove();card.append(img)}
 const details=el("div","leader-person-info");
 details.append(el("small","",titleOf(person)),el("b","",nameOf(person)));
 const portraitButton=el("button","portrait-lookup","البحث عن صورة");portraitButton.type="button";portraitButton.addEventListener("click",()=>findPortrait(person,portraitButton,card));details.append(portraitButton);
 const party=field(person,["party","politicalParty","affiliation"]);if(party)details.append(el("span","leader-party","الحزب: "+(typeof party==="string"?party:(party.name||"غير محدد"))));
 const start=field(person,["start","startDate","since","appointed"]);if(start)details.append(el("span","leader-date","بداية المنصب: "+start));
 const status=field(person,["status","verificationStatus"]);if(status)details.append(el("span","leader-status", "حالة التحقق: "+status));
 card.append(details);
 const refs=arr(person.sources).map(x=>typeof x==="string"?countrySources.find(s=>s.id===x):x).filter(Boolean);
 refs.forEach(s=>addLink(card,s.url||s.sourceUrl,s.publisher||s.title||"المصدر"));
 return card;
}
function renderCountry(c){
 const card=el("article","leader-card");
 const name=field(c,["name","country","countryName"])||"دولة غير معروفة";
 const iso=countryCode(c);
 const region=field(c,["region","continent","area"])||"";
 const system=field(c,["system","governmentSystem","governmentType","politicalSystem","government"])||"نوع الحكم غير موثق في هذا السجل";
 const check=sourceDate(c);
 const head=el("div","leader-country-head");
 const flag=field(c,["flag","flagEmoji"]);head.append(el("span","leader-flag",flag||"🌐"));
 const info=el("div","");info.append(el("h3","",name),el("small","leader-muted",[iso,region].filter(Boolean).join(" · ")));head.append(info);card.append(head);
 card.append(el("div","leader-system",String(system)));
 const leaders=el("div","leader-people");
 const state=arr(field(c,["headOfState","head_of_state","president","monarch"]));
 const gov=arr(field(c,["headOfGovernment","head_of_government","primeMinister"]));
 if(state.length){state.slice(0,2).forEach(p=>leaders.append(personCard(p,arr(c.sources))))}
 if(gov.length){gov.slice(0,2).forEach(p=>leaders.append(personCard(p,arr(c.sources))))}
 if(!state.length&&!gov.length)leaders.append(el("p","leader-muted","لا توجد أسماء قادة في السجل المتاح."));
 card.append(leaders);
 const parliament=field(c,["parliament","legislature","nationalParliament"]);
 if(parliament){
  const p=el("div","leader-elections");p.append(el("b","","البرلمان"));
  if(typeof parliament==="string")p.append(el("p","",parliament));
  else{
   ["name","type","chambers","seats","members","lastElection","nextElection"].forEach(k=>{if(parliament[k]!==undefined&&parliament[k]!==null)p.append(el("p","",k+": "+(Array.isArray(parliament[k])?parliament[k].join("، "):String(parliament[k]))))});
   addLink(p,parliament.url||parliament.website,"الموقع الرسمي للبرلمان");
  }
  card.append(p);
 }
 const cabinet=arr(c.cabinet||c.ministers);
 const meta=el("div","leader-meta");
 meta.append(el("span","", "أعضاء الحكومة: "+(cabinet.length||"غير متاح")));
 meta.append(el("span","","آخر تحقق: "+check));
 const coverage=field(c,["coverage","completeness","recordStatus"]);if(coverage)meta.append(el("span","","اكتمال السجل: "+coverage));
 card.append(meta);
 if(cabinet.length){
  const details=document.createElement("details");details.className="cabinet-details";
  const summary=el("summary","","عرض الوزراء والوزارات ("+cabinet.length+")");details.append(summary);
  const list=el("div","cabinet-list");
  cabinet.forEach(m=>{const row=el("div","cabinet-row");row.append(el("b","",nameOf(m)),el("span","",titleOf(m)));const party=field(m,["party","affiliation"]);if(party)row.append(el("small","",String(party)));list.append(row)});
  details.append(list);card.append(details);
 }
 const elections=arr(c.elections||c.upcomingElections||c.electionEvents);
 if(elections.length){const box=el("div","leader-elections");box.append(el("b","","الانتخابات"));elections.slice(0,4).forEach(e=>box.append(el("p","",(field(e,["type","name"])||"انتخابات")+" · "+(field(e,["date","when","scheduled"])||"موعد غير محدد"))));card.append(box)}
 const sources=arr(c.sources);
 const footer=el("div","leader-sources");sources.slice(0,4).forEach(s=>addLink(footer,s.url||s.sourceUrl,s.publisher||s.id||"مصدر"));addLink(footer,"https://govpedia.org/countries/","صفحة الدولة في Govpedia");addLink(footer,"https://www.cia.gov/resources/world-leaders/","دليل CIA");addLink(footer,"https://www.un.org/dgacm/en/node/4316","قائمة الأمم المتحدة");
 card.append(footer);return card;
}
function render(){
 const q=($("leaderSearch").value||"").trim().toLowerCase(),region=$("leaderRegion").value;
 current=records.filter(c=>{
  const name=String(field(c,["name","country","countryName"])||"").toLowerCase();
  const code=countryCode(c).toLowerCase();
  const people=[...arr(c.headOfState),...arr(c.headOfGovernment),...arr(c.cabinet)].map(nameOf).join(" ").toLowerCase();
  const r=String(field(c,["region","continent","area"])||"");
  return (!q||name.includes(q)||code.includes(q)||people.includes(q))&&(!region||r.toLowerCase().includes(region.toLowerCase()));
 });
 const grid=$("leaderGrid");grid.innerHTML="";
 if(!current.length){grid.append(el("div","media-placeholder","لا توجد نتائج مطابقة."));return}
 current.forEach(c=>grid.append(renderCountry(c)));
 $("leaderStatus").textContent="تم تحميل "+records.length+" سجلاً حكومياً؛ المعروض "+current.length+". تاريخ آخر تحقق يختلف حسب الدولة.";
}
function showInstitutions(){
 const grid=$("institutionGrid");grid.innerHTML="";
 institutions.forEach(i=>{const card=el("article","institution-card");card.append(el("b","",i[0]),el("small","",i[1]+" · "+i[3]));addLink(card,i[2],"الموقع الرسمي");grid.append(card)});
}
async function load(){
 $("leaderStatus").textContent="جارٍ تحميل السجل الدولي للقادة والحكومات…";
 try{
  const res=await fetch(DATA_URL,{headers:{Accept:"application/json"}});
  if(!res.ok)throw new Error("HTTP "+res.status);
  const data=await res.json();records=normalize(data);
  if(!records.length)throw new Error("Unrecognized data format");
  render();
 }catch(err){
  $("leaderStatus").textContent="تعذر تحميل ملف البيانات الآن. افتح المصادر الرسمية أدناه؛ قد يكون الاتصال أو مصدر البيانات غير متاح.";
  $("leaderGrid").innerHTML="";
  const fallback=el("article","media-placeholder","مصادر تحقق بديلة: دليل قادة وحكومات CIA (تحديث أسبوعي)، سجل الأمم المتحدة، وبيانات البرلمانات IPU.");
  addLink(fallback,"https://www.cia.gov/resources/world-leaders/","CIA World Leaders");addLink(fallback,"https://www.un.org/dgacm/en/node/4316","UN Protocol List");addLink(fallback,"https://data.ipu.org/","IPU Parline");
  $("leaderGrid").append(fallback);
 }
}
function init(){
 showInstitutions();
 $("leaderSearch").addEventListener("input",render);
 $("leaderRegion").addEventListener("change",render);
 $("refreshLeaders").addEventListener("click",load);
 load();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();