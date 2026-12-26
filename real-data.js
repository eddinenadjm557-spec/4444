(() => {
"use strict";
const root=()=>document.getElementById("realCountryData");
const indicators=[
 {id:"NY.GDP.MKTP.CD",label:"الناتج المحلي الإجمالي",unit:"USD",format:v=>"$"+(v/1e9).toFixed(1)+" مليار"},
 {id:"SP.POP.TOTL",label:"عدد السكان",unit:"persons",format:v=>(v/1e6).toFixed(1)+" مليون"},
 {id:"FP.CPI.TOTL.ZG",label:"التضخم السنوي",unit:"%",format:v=>v.toFixed(1)+"%"},
 {id:"SL.UEM.TOTL.ZS",label:"البطالة",unit:"%",format:v=>v.toFixed(1)+"%"},
 {id:"SP.DYN.LE00.IN",label:"متوسط العمر المتوقع",unit:"years",format:v=>v.toFixed(1)+" سنة"}
];
let activeCode="",requestId=0;
function node(tag,cls,value){const n=document.createElement(tag);if(cls)n.className=cls;if(value!==undefined)n.textContent=value;return n}
async function fetchIndicator(code,item){
 const url="https://api.worldbank.org/v2/country/"+encodeURIComponent(code)+"/indicator/"+encodeURIComponent(item.id)+"?format=json&per_page=12";
 const response=await fetch(url,{headers:{Accept:"application/json"}});
 if(!response.ok)throw new Error("World Bank request failed");
 const data=await response.json(),rows=Array.isArray(data?.[1])?data[1]:[];
 const row=rows.find(x=>x.value!==null&&Number.isFinite(Number(x.value)));
 return row?{value:Number(row.value),year:row.date,url}:null;
}
async function load(code){
 const host=root();if(!host||!code)return;
 activeCode=code;const request=++requestId;host.replaceChildren(node("p","real-data-loading","جارٍ جلب أحدث المؤشرات السنوية المتاحة من البنك الدولي…"));
 const results=await Promise.all(indicators.map(async item=>{try{return {item,data:await fetchIndicator(code,item)}}catch(e){return {item,data:null}}}));
 if(request!==requestId||activeCode!==code)return;
 host.replaceChildren();
 let available=0;
 results.forEach(({item,data})=>{
  const card=node("article","real-data-card");
  card.append(node("small","",item.label));
  card.append(node("strong","",data?item.format(data.value):"غير متاح"));
  card.append(node("span","",data?"سنة البيانات: "+data.year:"لا توجد قيمة حديثة متاحة"));
  if(data){available++;const a=node("a","","مصدر البنك الدولي");a.href=data.url;a.target="_blank";a.rel="noopener noreferrer";card.append(a)}
  host.append(card);
 });
 const note=node("p","real-data-note","بيانات مرجعية منشورة من البنك الدولي، وليست بيانات لحظية. آخر سنة متاحة تختلف حسب المؤشر والدولة. هذه المؤشرات منفصلة عن اقتصاد اللعبة الافتراضي.");
 host.append(note);
 if(!available)host.prepend(node("p","real-data-loading","تعذر الحصول على مؤشرات لهذه الدولة الآن. تحقق من الاتصال وحاول لاحقاً."));
}
window.SOVARION_REAL_DATA={load,getIndicators:()=>indicators.map(x=>({...x}))};
})();