(()=>{"use strict";
const KEY="sovarion-diplomacy-v1", $=id=>document.getElementById(id);
const treatyTypes=[
 ["peace","اتفاقية سلام","خفض التوتر وفتح مسار إعادة الإعمار",-.12],
 ["nonaggression","عدم اعتداء","تعهد متبادل بعدم التصعيد",-.08],
 ["defense","دفاع مشترك","تنسيق سياسي ودعم دفاعي مجرد",.08],
 ["trade","تجارة حرة","خفض حواجز التجارة وتحسين التبادل",.12],
 ["investment","استثمار","مشروعات مشتركة وتدفقات استثمارية",.10],
 ["energy","طاقة","تعاون في أمن الطاقة والبنية المدنية",.08],
 ["water","مياه وحدود","إدارة الموارد والتفاهمات الحدودية",-.04],
 ["science","بحث علمي","تبادل جامعي وتقني مدني",.07],
 ["culture","تعاون ثقافي","منح وتبادل ثقافي وسياحي",.05],
 ["migration","هجرة","تنسيق إنساني وإداري للهجرة",-.03],
 ["nonproliferation","منع الانتشار","التزامات رقابية ومنع انتشار",-.06],
 ["ceasefire","وقف إطلاق نار","وقف مؤقت للأعمال العدائية وفتح ممرات إنسانية",-.18]
];
const baseTypes=[["land","مركز بري","1.8"],["air","قاعدة جوية","2.8"],["naval","منشأة بحرية","2.5"],["command","مركز قيادة","1.2"],["training","مركز تدريب","1.0"],["logistics","مستودع لوجستي","1.4"],["maintenance","مركز صيانة","1.6"],["civil","مركز استجابة مدنية","0.8"]];
let s={turn:1,treaties:[],proposals:[],contracts:[],bases:[],war:{active:false,tension:18,cost:0,impact:0,phase:"سلام"},log:[]};
const el=(tag,cls,txt)=>{const n=document.createElement(tag);if(cls)n.className=cls;if(txt!==undefined)n.textContent=txt;return n};
function load(){try{const x=JSON.parse(localStorage.getItem(KEY));if(x)s={...s,...x}}catch(e){}}
function save(){try{localStorage.setItem(KEY,JSON.stringify(s))}catch(e){}}
function record(title,detail){s.log.unshift({title,detail,turn:s.turn});s.log=s.log.slice(0,24);save();if(window.SOVARION?.event)window.SOVARION.event(title,detail);render()}
function countries(){return window.SOVARION?.getCountries?.()||[]}
function countryName(c){return c?.translations?.ara?.common||c?.name?.common||c?.cca3||"دولة شريكة"}
function selectedCountry(){return window.SOVARION?.getSelected?.()||"DZA"}
function partnerOptions(select){select.replaceChildren();const cs=countries();cs.filter(c=>c.cca3!==selectedCountry()).forEach(c=>{const o=el("option","",countryName(c));o.value=c.cca3;select.append(o)});if(!select.options.length){["FRA","ESP","TUN","ITA","DEU"].forEach((x)=>{const o=el("option","",x);o.value=x;select.append(o)})}}
function initUI(){const host=$("diplomacyHub");if(!host)return;host.innerHTML=
'<div class="dip-head"><div><small>SOVARION · INTERNATIONAL RELATIONS</small><h2>الحرب والسلام والاتفاقيات الدولية</h2><p>قرارات دبلوماسية ذات آثار اقتصادية وسياسية وإنسانية مترابطة داخل المحاكاة.</p></div><span class="live">WORLD TREATIES</span></div>'+
'<div class="dip-metrics" id="dipMetrics"></div><div class="dip-grid">'+
'<article class="dip-panel"><h3>إنشاء اتفاقية دولية</h3><label>الدولة الشريكة<select id="dipPartner"></select></label><label>نوع الاتفاقية<select id="dipType"></select></label><label>المدة<select id="dipDuration"><option value="6">6 أشهر</option><option value="12" selected>سنة واحدة</option><option value="24">سنتان</option><option value="60">5 سنوات</option></select></label><label>التزامات التنفيذ<textarea id="dipTerms" rows="2" placeholder="اكتب بنوداً عامة وآلية مراجعة دورية…"></textarea></label><button id="dipPropose">إرسال مقترح الاتفاقية</button><div id="dipProposals" class="dip-list"></div></article>'+
'<article class="dip-panel"><h3>إدارة الأزمات والحرب والسلام</h3><p id="dipWarStatus" class="dip-status"></p><div class="dip-actions"><button id="dipDeescalate">محادثات خفض التصعيد</button><button id="dipMediate">طلب وساطة دولية</button><button id="dipCeasefire">اقتراح وقف إطلاق نار</button><button id="dipRebuild">برنامج إعادة إعمار</button><button id="dipDeclare" class="dip-danger">إعلان حالة نزاع افتراضية</button></div><p class="media-disclaimer">النزاع هنا حدث سياسي/اقتصادي مجرد، ولا توجد أوامر هجوم أو استهداف أو محاكاة أذى للمدنيين. الآثار الإنسانية تظهر كمؤشرات وتكاليف وحاجة للإغاثة.</p></article>'+
'<article class="dip-panel"><h3>القواعد والمنشآت الوطنية</h3><label>نوع المنشأة<select id="dipBaseType"></select></label><label>المنطقة المدنية داخل خريطة اللعبة<input id="dipBaseLocation" maxlength="60" placeholder="مثال: منطقة العاصمة (تمثيل افتراضي)"></label><button id="dipBuildBase">اعتماد مشروع إنشاء</button><div id="dipBases" class="dip-list"></div><p class="media-disclaimer">مواقع المنشآت تقديرية داخل اللعبة وليست مواقع قواعد حقيقية أو إحداثيات منشآت فعلية.</p></article>'+
'<article class="dip-panel"><h3>عقود الاستيراد والتصدير والشراكات</h3><label>الشريك التجاري<select id="dipTradePartner"></select></label><label>نوع العقد<select id="dipContractType"><option>توريد معدات افتراضية</option><option>صيانة وخدمات</option><option>تدريب أطقم</option><option>تصنيع مدني مشترك</option><option>ترخيص تقني مدني</option></select></label><label>قيمة العقد الافتراضية (مليار)<input id="dipContractValue" type="number" min="0.1" max="20" step="0.1" value="0.5"></label><label>مدة التسليم<select id="dipDelivery"><option value="2">دورتان</option><option value="4">4 دورات</option><option value="8">8 دورات</option></select></label><button id="dipContractCreate">تفاوض وإنشاء عقد</button><div id="dipContracts" class="dip-list"></div></article></div>'+
'<article class="dip-panel"><h3>سجل العلاقات والقرارات الدولية</h3><div id="dipLog" class="dip-list"></div></article>'+
'<p class="media-disclaimer">جميع الاتفاقيات وقبول الدول الأخرى ومحاكاة النزاع والعقود والمنشآت هنا تجريبية. لا تمثل التزامات قانونية حقيقية ولا تتصل بحكومات أو منظمات دولية.</p>';
const p=$("dipPartner"),tp=$("dipTradePartner");partnerOptions(p);partnerOptions(tp);
const t=$("dipType");treatyTypes.forEach(x=>{const o=el("option","",x[1]);o.value=x[0];t.append(o)});
const b=$("dipBaseType");baseTypes.forEach(x=>{const o=el("option","",x[1]+" · "+x[2]+"B");o.value=x[0];b.append(o)});
$("dipPropose").onclick=propose;$("dipBuildBase").onclick=buildBase;$("dipContractCreate").onclick=createContract;
$("dipDeescalate").onclick=()=>peaceAction("خفض التصعيد",-.12,1.0);
$("dipMediate").onclick=()=>peaceAction("وساطة دولية",-.18,.8);
$("dipCeasefire").onclick=()=>peaceAction("اقتراح وقف إطلاق النار",-.22,.7);
$("dipRebuild").onclick=rebuild;
$("dipDeclare").onclick=declareConflict;
}
function propose(){const partner=$("dipPartner").value,type=$("dipType").value,kind=treatyTypes.find(x=>x[0]===type),duration=Number($("dipDuration").value),terms=$("dipTerms").value.trim();if(!partner||!kind)return;const p={id:"T"+Date.now().toString(36),partner,type,name:kind[1],duration,remaining:duration,terms:terms||kind[2],status:"بانتظار رد الدولة الشريكة",turn:s.turn};s.proposals.unshift(p);record("إرسال مقترح اتفاقية",kind[1]+" مع "+partner+" · بانتظار قرار المحاكاة.");}
function respond(id,accept){const p=s.proposals.find(x=>x.id===id);if(!p)return;s.proposals=s.proposals.filter(x=>x.id!==id);if(accept){p.status="موقعة ونافذة";s.treaties.unshift(p);s.war.tension=Math.max(0,s.war.tension-7);record("توقيع اتفاقية دولية",p.name+" مع "+p.partner+" لمدة "+p.duration+" شهرًا.");}else record("رفض مقترح اتفاقية","رفضت الدولة الشريكة المقترح: "+p.name+".");}
function buildBase(){const type=$("dipBaseType").value,loc=$("dipBaseLocation").value.trim();if(!loc){alert("أدخل منطقة أو مدينة داخل خريطة اللعبة.");return}const spec=baseTypes.find(x=>x[0]===type),cost=Number(spec[2]);if(!window.SOVARION?.charge?.(cost)){alert("الخزينة لا تكفي لتمويل المنشأة.");return}s.bases.unshift({id:"B"+Date.now().toString(36),type,name:spec[1],location:loc,progress:0,status:"قيد الإنشاء",cost});record("اعتماد مشروع منشأة",spec[1]+" في "+loc+" · بدأ البناء الافتراضي.");}
function createContract(){const partner=$("dipTradePartner").value,type=$("dipContractType").value,value=Number($("dipContractValue").value),delivery=Number($("dipDelivery").value);if(!Number.isFinite(value)||value<=0||value>20){alert("أدخل قيمة صحيحة بين 0.1 و20 مليارًا.");return}if(!window.SOVARION?.charge?.(value*.15)){alert("الخزينة لا تكفي للدفعة المقدمة الافتراضية (15%).");return}s.contracts.unshift({id:"C"+Date.now().toString(36),partner,type,value,delivery,remaining:delivery,status:"دفعة مقدمة مدفوعة · قيد التنفيذ",paid:value*.15});record("إنشاء عقد دولي",type+" مع "+partner+" · قيمة افتراضية "+value.toFixed(2)+" مليار.");}
function peaceAction(name,delta,cost){if(!window.SOVARION?.charge?.(cost)){alert("الخزينة لا تكفي.");return}s.war.tension=Math.max(0,s.war.tension+delta*100);s.war.phase=s.war.tension<25?"تهدئة ومفاوضات":"قنوات اتصال مفتوحة";record(name,"انخفض مؤشر التوتر إلى "+Math.round(s.war.tension)+"/100 عبر مسار دبلوماسي.");}
function declareConflict(){if(s.war.active){alert("هناك حالة نزاع افتراضية قائمة بالفعل.");return}if(!confirm("تأكيد بدء حالة نزاع افتراضية؟ ستترتب عليها تكاليف اقتصادية وآثار إنسانية داخل اللعبة."))return;s.war.active=true;s.war.phase="نزاع افتراضي · تبعات إنسانية واقتصادية";s.war.tension=Math.min(100,s.war.tension+28);s.war.impact+=8;record("بدء حالة نزاع افتراضية","ارتفعت التكاليف ومؤشرات الضغط المدني والاقتصادي. لا توجد محاكاة هجمات أو استهداف.");}
function rebuild(){if(!s.war.active&&s.war.impact<=0){alert("لا توجد أضرار محاكاة تتطلب إعادة إعمار.");return}if(!window.SOVARION?.charge?.(1.2)){alert("الخزينة لا تكفي.");return}s.war.impact=Math.max(0,s.war.impact-18);s.war.cost=Math.max(0,s.war.cost-1);s.war.tension=Math.max(0,s.war.tension-5);if(s.war.impact===0){s.war.active=false;s.war.phase="تعافٍ وإعادة إعمار"}record("برنامج إعادة إعمار","تمويل الخدمات والبنية المدنية والرعاية الإنسانية.");}
function refreshCountries(){const a=$("dipPartner"),b=$("dipTradePartner");if(a)partnerOptions(a);if(b)partnerOptions(b)}
function tick(){s.turn++;s.bases.forEach(x=>{if(x.progress<100){x.progress=Math.min(100,x.progress+12);if(x.progress===100)x.status="منشأة مكتملة · إدارة تشغيلية"}});s.contracts.forEach(x=>{if(x.remaining>0){x.remaining--;if(x.remaining===0){x.status="تم التسليم الافتراضي";if(window.SOVARION?.credit)window.SOVARION.credit(x.value*.02)}}});s.treaties.forEach(x=>{x.remaining--;if(x.remaining<=0)x.status="انتهت المدة";});if(s.war.active){s.war.cost+=.35;s.war.impact=Math.min(100,s.war.impact+1.5);s.war.tension=Math.min(100,s.war.tension+1.2)}save();render();}
function render(){const metrics=$("dipMetrics");if(!metrics)return;metrics.replaceChildren();[["اتفاقيات نافذة",s.treaties.filter(x=>x.remaining>0).length],["منشآت وطنية",s.bases.length],["عقود جارية",s.contracts.filter(x=>x.remaining>0).length],["التوتر الدولي",Math.round(s.war.tension)+"/100"],["أثر إنساني/اقتصادي",Math.round(s.war.impact)+"/100"]].forEach(([k,v])=>{const d=el("div","",k);d.append(el("b","",String(v)));metrics.append(d)});
const props=$("dipProposals");if(props){props.replaceChildren();if(!s.proposals.length)props.append(el("p","dip-empty","لا توجد مقترحات تنتظر الرد."));s.proposals.forEach(p=>{const d=el("div","dip-row"),txt=el("div");txt.append(el("b","",p.name+" · "+p.partner),el("small","",p.terms+" · "+p.duration+" شهرًا · مقترح افتراضي"));const yes=el("button","","قبول"),no=el("button","","رفض");yes.onclick=()=>respond(p.id,true);no.onclick=()=>respond(p.id,false);d.append(txt,yes,no);props.append(d)})}
const bases=$("dipBases");if(bases){bases.replaceChildren();s.bases.forEach(x=>{const d=el("div","dip-row"),txt=el("div");txt.append(el("b","",x.name+" · "+x.location),el("small","",x.status+" · تقدم "+x.progress+"% · كلفة "+x.cost+"B"));const bar=el("div","dip-bar"),fill=el("i");fill.style.width=x.progress+"%";bar.append(fill);d.append(txt,bar);bases.append(d)})}
const contracts=$("dipContracts");if(contracts){contracts.replaceChildren();s.contracts.forEach(x=>{const d=el("div","dip-row");d.append(el("b","",x.type+" · "+x.partner),el("small","",x.status+" · "+x.value+"B · دورات متبقية "+x.remaining));contracts.append(d)})}
const log=$("dipLog");if(log){log.replaceChildren();if(!s.log.length)log.append(el("p","dip-empty","لا توجد أحداث مسجلة."));s.log.forEach(x=>{const d=el("div","dip-row");d.append(el("b","",x.title+" · الدورة "+x.turn),el("small","",x.detail));log.append(d)})}
const w=$("dipWarStatus");if(w)w.textContent="الحالة: "+s.war.phase+" · التوتر "+Math.round(s.war.tension)+"/100 · الكلفة التراكمية "+s.war.cost.toFixed(1)+"B · الأثر الإنساني/الاقتصادي "+Math.round(s.war.impact)+"/100";
}
function init(){load();initUI();render();window.SOVARION_DIPLOMACY={tick,render,refreshCountries,getState:()=>JSON.parse(JSON.stringify(s))};}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();