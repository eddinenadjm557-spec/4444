(() => {
"use strict";
const $=id=>document.getElementById(id);
const topicTerms={politics:"politics OR government OR policy",election:"election OR elections OR voting OR campaign",diplomacy:"diplomacy OR summit OR treaty OR foreign minister",parliament:"parliament OR legislature OR congress",economy:"economic policy OR budget OR central bank OR trade policy",climate:"climate policy OR energy policy OR renewable energy",conflict:"international crisis OR conflict OR ceasefire OR peace talks",humanrights:"human rights OR civil liberties OR humanitarian"};
let articles=[];
function status(message){const el=$("mediaStatus");if(el)el.textContent=message}
function safeDate(value){
 if(!value)return "التاريخ غير متاح";
 const m=String(value).match(/^(\d{4})(\d{2})(\d{2})T?(\d{2})?(\d{2})?(\d{2})?/);
 if(!m)return value;
 const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3],+(m[4]||0),+(m[5]||0),+(m[6]||0)));
 return new Intl.DateTimeFormat("ar",{dateStyle:"medium",timeStyle:"short",timeZone:"UTC"}).format(d)+" UTC";
}
function create(tag,cls,text){const el=document.createElement(tag);if(cls)el.className=cls;if(text!==undefined)el.textContent=text;return el}
function speak(text){
 if(!("speechSynthesis" in window)){status("ميزة قراءة النص غير مدعومة في هذا المتصفح.");return}
 window.speechSynthesis.cancel();
 const utterance=new SpeechSynthesisUtterance(text);
 const language=$("speechLanguage").value||"ar-SA";utterance.lang=language;
 const voices=window.speechSynthesis.getVoices();const prefix=language.toLowerCase().split("-")[0];
 const voice=voices.find(v=>v.lang.toLowerCase()===language.toLowerCase())||voices.find(v=>v.lang.toLowerCase().startsWith(prefix));
 if(voice)utterance.voice=voice;utterance.rate=0.96;utterance.pitch=1;
 utterance.onstart=()=>status("تتم قراءة الخبر بصوت الجهاز: "+(voice?voice.name:language));
 utterance.onerror=()=>status("تعذر تشغيل الصوت. تحقق من أصوات اللغة في إعدادات جهازك.");
 window.speechSynthesis.speak(utterance);
}
function render(items){
 const feed=$("mediaFeed");feed.innerHTML="";
 if(!items.length){feed.append(create("article","media-placeholder","لم نعثر على مقالات مطابقة. جرّب موضوعاً أو دولة أخرى."));return}
 items.forEach(item=>{
  const card=create("article","media-card");
  if(item.socialimage&&/^https?:\/\//i.test(item.socialimage)){
   const img=document.createElement("img");img.src=item.socialimage;img.alt="صورة مرفقة بالمقال: "+(item.title||"خبر");img.loading="lazy";img.referrerPolicy="no-referrer";img.onerror=()=>img.remove();card.append(img);
  }
  const meta=create("small","media-meta",(item.domain||"مصدر خارجي")+" · "+safeDate(item.seendate));
  const title=create("h3","",item.title||"عنوان غير متاح");const lang=create("span","media-language",item.language||"لغة غير محددة");
  const actions=create("div","media-actions");
  const read=create("button","media-read","استمع إلى العنوان");read.type="button";read.addEventListener("click",()=>speak(item.title||""));
  const article=document.createElement("a");article.href=item.url;article.target="_blank";article.rel="noopener noreferrer";article.textContent="فتح المقال الأصلي";
  const video=document.createElement("a");video.href="https://www.youtube.com/results?search_query="+encodeURIComponent((item.title||"world news")+" news report");video.target="_blank";video.rel="noopener noreferrer";video.textContent="فيديوهات مرتبطة على YouTube";
  actions.append(read,article,video);card.append(meta,title,lang,actions);feed.append(card);
 });
}
async function load(){
 const topic=$("mediaTopic").value;const query=$("mediaQuery").value.trim();const terms=topicTerms[topic]||topicTerms.politics;
 const q=query?"("+terms+') AND "'+query.replace(/["\\]/g," ").slice(0,80)+'"':"("+terms+")";
 const url="https://api.gdeltproject.org/api/v2/doc/doc?query="+encodeURIComponent(q)+"&mode=ArtList&format=json&maxrecords=18&sort=DateDesc";
 const button=$("loadMedia");button.disabled=true;status("جارٍ الاتصال بفهرس الأخبار العالمي…");
 try{
  const response=await fetch(url,{headers:{Accept:"application/json"}});if(!response.ok)throw new Error("HTTP "+response.status);
  const data=await response.json();articles=Array.isArray(data.articles)?data.articles:[];render(articles);
  status(articles.length+" مقالاً متاحاً من مصادر إخبارية خارجية. راجع كل مقال ومصدره قبل اعتباره حقيقة مؤكدة.");
 }catch(error){render([]);status("تعذر جلب الأخبار حالياً. قد يكون مصدر الأخبار غير متاح أو الاتصال محجوباً؛ حاول لاحقاً.");}
 finally{button.disabled=false}
}
function refreshVoiceLanguages(){
 const select=$("speechLanguage");if(!select||!("speechSynthesis" in window))return;
 const current=select.value;const defaults=Array.from(select.options).map(o=>o.value);
 const voices=window.speechSynthesis.getVoices();const known=new Set(defaults);
 voices.forEach(v=>{if(v.lang&&!known.has(v.lang)){const option=document.createElement("option");option.value=v.lang;option.textContent=v.lang+" · "+v.name;select.append(option);known.add(v.lang)}});
 if(current)select.value=current;
}
function init(){
 if(!$("worldMedia"))return;
 $("loadMedia").addEventListener("click",load);
 $("mediaQuery").addEventListener("keydown",e=>{if(e.key==="Enter")load()});
 $("stopSpeech").addEventListener("click",()=>{if("speechSynthesis" in window)window.speechSynthesis.cancel();status("تم إيقاف القراءة الصوتية.")});
 if("speechSynthesis" in window){refreshVoiceLanguages();window.speechSynthesis.onvoiceschanged=refreshVoiceLanguages;}
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",init);else init();
})();