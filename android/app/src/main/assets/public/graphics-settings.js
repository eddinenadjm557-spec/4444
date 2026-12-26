(()=>{"use strict";
const KEY="sovarion-graphics-settings-v1";
const defaults={quality:"high",resolution:"auto",effects:"on",motion:"on"};
let state={...defaults};try{state={...state,...JSON.parse(localStorage.getItem(KEY)||"{}")}}catch(e){}
const $=id=>document.getElementById(id);
function apply(){document.body.classList.remove("graphics-low","graphics-medium","graphics-high","graphics-ultra","graphics-reduced-motion");document.body.classList.add("graphics-"+state.quality);if(state.motion==="off")document.body.classList.add("graphics-reduced-motion");document.documentElement.style.setProperty("--world-effects",state.effects==="on"?"1":".35");}
function init(){const header=document.querySelector("header");if(!header)return;
const trigger=document.createElement("button");trigger.className="graphics-trigger";trigger.type="button";trigger.textContent="إعدادات الرسوميات";trigger.setAttribute("aria-expanded","false");
const panel=document.createElement("section");panel.className="graphics-panel";panel.setAttribute("aria-label","إعدادات العرض والأداء");panel.innerHTML='<h3>العرض والأداء</h3><p>إعدادات تكيفية لواجهة اللعبة والخريطة الحالية. الدقة الفعلية تعتمد على الشاشة والمتصفح؛ لا تُنشئ هذه الخيارات خامات أو نماذج ثلاثية الأبعاد غير موجودة.</p><div class="graphics-grid"><label>مستوى الجودة<select id="gfxQuality"><option value="low">منخفض · أداء أعلى</option><option value="medium">متوسط · متوازن</option><option value="high">عالٍ · تفاصيل الواجهة</option><option value="ultra">Ultra · أعلى تأثيرات الواجهة</option></select></label><label>هدف الدقة<select id="gfxResolution"><option value="auto">تلقائي حسب الشاشة</option><option value="1080">Full HD · 1920×1080</option><option value="1440">QHD · 2560×1440</option><option value="2160">4K UHD · 3840×2160</option></select></label></div><label class="graphics-toggle"><input id="gfxEffects" type="checkbox"> المؤثرات البصرية للواجهة</label><label class="graphics-toggle"><input id="gfxMotion" type="checkbox"> الحركة والانتقالات</label><p id="gfxStatus"></p><button id="gfxClose" type="button">إغلاق</button>';
document.body.append(panel);header.append(trigger);
const q=$("gfxQuality"),r=$("gfxResolution"),e=$("gfxEffects"),m=$("gfxMotion"),status=$("gfxStatus");
q.value=state.quality;r.value=state.resolution;e.checked=state.effects==="on";m.checked=state.motion==="on";
function sync(){state={quality:q.value,resolution:r.value,effects:e.checked?"on":"off",motion:m.checked?"on":"off"};try{localStorage.setItem(KEY,JSON.stringify(state))}catch(err){}apply();const d=window.devicePixelRatio||1;status.textContent="شاشة الجهاز: "+screen.width+"×"+screen.height+" · كثافة البكسل: "+d.toFixed(2)+" · الهدف المختار: "+(state.resolution==="auto"?"تلقائي":state.resolution==="1080"?"Full HD":state.resolution==="1440"?"QHD":"4K UHD")+". هذا اختيار تفضيل وليس ضمانًا لدقة إخراج أصلية."}
trigger.addEventListener("click",()=>{panel.classList.toggle("open");trigger.setAttribute("aria-expanded",String(panel.classList.contains("open")))});
$("gfxClose").addEventListener("click",()=>panel.classList.remove("open"));
[q,r,e,m].forEach(x=>x.addEventListener("change",sync));sync();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();