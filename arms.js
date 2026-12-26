(() => {
"use strict";
const $=id=>document.getElementById(id);
const catalogue=[
 {id:"small-arms",name:"معدات وتسليح فردي",price:0.08,stock:120,unit:"حزمة"},
 {id:"armored",name:"مركبات مدرعة",price:1.8,stock:24,unit:"وحدة"},
 {id:"tanks",name:"دبابات ومركبات ثقيلة",price:3.2,stock:12,unit:"وحدة"},
 {id:"artillery",name:"أنظمة مدفعية",price:1.4,stock:18,unit:"وحدة"},
 {id:"aircraft",name:"طائرات عسكرية",price:8.5,stock:5,unit:"وحدة"},
 {id:"helicopters",name:"مروحيات",price:4.2,stock:8,unit:"وحدة"},
 {id:"drones",name:"أنظمة طائرات غير مأهولة",price:1.1,stock:16,unit:"حزمة"},
 {id:"naval",name:"سفن وقطع بحرية",price:7.2,stock:4,unit:"وحدة"},
 {id:"submarines",name:"قدرات بحرية استراتيجية",price:9.5,stock:2,unit:"وحدة"},
 {id:"air-defense",name:"دفاع جوي وصاروخي",price:5.5,stock:6,unit:"حزمة"},
 {id:"missile-systems",name:"أنظمة صاروخية استراتيجية",price:6.8,stock:3,unit:"حزمة"},
 {id:"electronic",name:"أنظمة اتصالات واستطلاع إلكتروني",price:1.6,stock:10,unit:"حزمة"},
 {id:"cyber",name:"أمن سيبراني دفاعي",price:0.65,stock:20,unit:"حزمة"},
 {id:"logistics",name:"نقل وإمداد وصيانة",price:0.45,stock:30,unit:"حزمة"},
 {id:"training",name:"تدريب وتأهيل",price:0.25,stock:40,unit:"حزمة"},
 {id:"medical",name:"معدات طبية وإنقاذ عسكري",price:0.18,stock:50,unit:"حزمة"},
 {id:"ifv",name:"مركبات قتال المشاة",price:2.1,stock:14,unit:"مركبة"},
 {id:"apc",name:"ناقلات جنود مدرعة",price:1.35,stock:20,unit:"مركبة"},
 {id:"recon",name:"مركبات استطلاع",price:0.72,stock:18,unit:"مركبة"},
 {id:"engineering",name:"مركبات هندسية وإزالة ألغام",price:0.95,stock:12,unit:"مركبة"},
 {id:"airlift",name:"طائرات نقل وتزود بالوقود",price:6.4,stock:4,unit:"طائرة"},
 {id:"early-warning",name:"طائرات إنذار مبكر واستطلاع",price:7.1,stock:3,unit:"طائرة"},
 {id:"trainer",name:"طائرات تدريب",price:1.9,stock:10,unit:"طائرة"},
 {id:"carrier",name:"حاملات طائرات وسفن قيادة",price:12,stock:2,unit:"سفينة"},
 {id:"destroyer",name:"مدمرات وفرقاطات",price:7.2,stock:5,unit:"سفينة"},
 {id:"landing",name:"سفن إنزال وإمداد",price:4.8,stock:5,unit:"سفينة"},
 {id:"mine-countermeasure",name:"كاسحات ألغام وإنقاذ بحري",price:2.2,stock:6,unit:"سفينة"},
 {id:"radar",name:"رادارات وإنذار مبكر",price:2.4,stock:12,unit:"منظومة"},
 {id:"satcom",name:"أقمار صناعية واتصالات آمنة",price:3.8,stock:6,unit:"منظومة"},
 {id:"missile-defense",name:"دفاع صاروخي استراتيجي",price:5.8,stock:4,unit:"منظومة"},
 {id:"fuel",name:"إمدادات وقود ولوجستيات",price:0.22,stock:80,unit:"حزمة"},
 {id:"maintenance",name:"عقود صيانة وقطع غيار",price:0.3,stock:60,unit:"حزمة"},
 {id:"personnel",name:"تدريب وتأهيل الأطقم",price:0.16,stock:50,unit:"حزمة"},
 {id:"comms",name:"اتصالات وقيادة وسيطرة",price:1.25,stock:14,unit:"منظومة"},
 {id:"cyber-defense",name:"حماية سيبرانية دفاعية",price:0.8,stock:24,unit:"حزمة"}
];
let state={inventory:{},log:[]};
function load(){try{const x=JSON.parse(localStorage.getItem("sovarion-arms"));if(x&&x.inventory)state=x}catch(e){}}
function save(){localStorage.setItem("sovarion-arms",JSON.stringify(state));window.dispatchEvent(new Event("sovarion:arsenal-updated"))}
function node(tag,cls,text){const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n}
function selected(){return catalogue.find(x=>x.id===$("armsType").value)||catalogue[0]}
function render(){
 const summary=$("armsSummary");summary.innerHTML="";
 const budget=window.SOVARION?window.SOVARION.getBudget():0;
 summary.append(node("div","","الخزينة المتاحة"),node("b","","$"+budget.toFixed(2)+"B"));
 const count=Object.values(state.inventory).reduce((a,b)=>a+b,0);
 summary.append(node("div","","إجمالي المخزون"),node("b","",String(count)));
 const select=$("armsType"),old=select.value;select.innerHTML="";
 catalogue.forEach(item=>{const o=node("option","",item.name);o.value=item.id;select.append(o)});
 if(catalogue.some(x=>x.id===old))select.value=old;
 const grid=$("armsCatalog");grid.innerHTML="";
 catalogue.forEach(item=>{
  const card=node("article","arms-item");card.append(node("b","",item.name));
  card.append(node("span","", "السعر الافتراضي: $"+item.price.toFixed(2)+"B / "+item.unit));
  card.append(node("small","","مخزون السوق الافتراضي: "+item.stock+" · مخزون الدولة: "+(state.inventory[item.id]||0)));
  grid.append(card);
 });
 const log=$("armsLog");log.innerHTML="";
 if(!state.log.length)log.append(node("p","","لا توجد صفقات بعد."));
 state.log.slice(0,12).forEach(entry=>{const row=node("div","arms-log-row");row.append(node("b","",entry.action+" · "+entry.name),node("span","",entry.quantity+" "+entry.unit+" · "+entry.date),node("small","",entry.note));log.append(row)});
}
function trade(){
 const item=selected(),quantity=Number($("armsQuantity").value),action=$("armsAction").value;
 if(!$("armsCompliance").checked){alert("يجب تأكيد الالتزام بقواعد المحاكاة والقيود القانونية أولاً.");return}
 if(!Number.isInteger(quantity)||quantity<1){alert("الكمية غير صحيحة.");return}
 const unitPrice=action==="buy"?item.price:item.price*.7;
 const total=unitPrice*quantity;
 if(action==="buy"){
  if(quantity>item.stock){alert("المخزون الافتراضي في السوق لا يكفي.");return}
  if(!window.SOVARION||!window.SOVARION.charge(total)){alert("الخزينة لا تكفي لهذه الصفقة.");return}
  item.stock-=quantity;state.inventory[item.id]=(state.inventory[item.id]||0)+quantity;
 }else{
  if((state.inventory[item.id]||0)<quantity){alert("لا تملك هذه الكمية في المخزون.");return}
  state.inventory[item.id]-=quantity;item.stock+=quantity;
  if(window.SOVARION)window.SOVARION.credit(total);
 }
 if(window.SOVARION?.applyEffects){const strategic=["aircraft","helicopters","naval","submarines","air-defense","radar","missile-defense","comms","cyber","cyber-defense"].includes(item.id);window.SOVARION.applyEffects(action==="buy"?{gdp:-total*.015,power:strategic?Math.min(1,quantity*.08):.025*quantity}:{gdp:total*.01,power:strategic?-Math.min(.8,quantity*.06):-.02*quantity})}const entry={action:action==="buy"?"شراء / استيراد":"بيع / تصدير",name:item.name,quantity,unit:item.unit,date:new Date().toLocaleDateString("ar"),note:"قيمة افتراضية داخل اللعبة: $"+total.toFixed(2)+"B"};
 state.log.unshift(entry);save();render();
 if(window.SOVARION)window.SOVARION.event("صفقة دفاعية افتراضية",entry.action+" "+quantity+" من فئة "+item.name+" ضمن سوق اللعبة.");
}
function init(){
 if(!$("armsMarket"))return;load();$("executeArmsTrade").addEventListener("click",trade);$("armsType").addEventListener("change",render);render();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();