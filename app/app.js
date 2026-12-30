(function(){
'use strict';
var SRC = window.SJ_SOURCES;
var $ = function(s){return document.querySelector(s);};
var view = $('#view');
var A = window.Android || null;
var LITE = true;
var MM = window.SJ_MEDIA||{};
function mbIcon(r){return /\.mp3$/i.test(r)?'🎧':/\.mp4$/i.test(r)?'🎬':'📊';}
function mediaBox(f,name){
  var e=MM[f]; if(!e) return '<div class="file" style="opacity:.6">📎 <span>'+esc(name)+'<br><small>Available in the Telegram group</small></span></div>';
  var web=!(A&&A.hasMedia), have=web||A.hasMedia(e.rel), mb=(e.size/1048576).toFixed(1)+' MB', id='mb_'+e.rel.replace(/[^A-Za-z0-9]/g,'_');
  var h='<div class="file" id="'+id+'" style="flex-wrap:wrap">'+mbIcon(e.rel)+' <span style="flex:1">'+esc(name)+'<br><small class="muted">'+mb+'</small></span>';
  if(have){
    var u=web?(window.SJ_MEDIA_BASE+e.rel.split('/').map(encodeURIComponent).join('/')):'https://appassets.androidplatform.net/media/'+encodeURI(e.rel);
    if(/\.mp3$/i.test(e.rel)) h+='<audio controls preload="none" src="'+u+'" style="width:100%"></audio>';
    else if(/\.mp4$/i.test(e.rel)) h+='<video controls preload="metadata" src="'+u+'" style="width:100%;border-radius:8px"></video>';
    else h+=web?'<a class="chip" href="'+u+'" target="_blank" rel="noopener" style="text-decoration:none">⬇ Download</a>':'<button class="chip" data-mopen="'+esc(e.rel)+'">Open</button>';
    if(!web) h+='<button class="chip" data-mdel="'+esc(f)+'">Remove</button>';
  } else h+='<button class="chip on" data-mdl="'+esc(f)+'">⬇ Download</button>';
  return h+'</div>';
}
window.SJ_dl=function(rel,pct,state){
  var id='mb_'+rel.replace(/[^A-Za-z0-9]/g,'_'), el=document.getElementById(id); if(!el) return;
  var f=Object.keys(MM).filter(function(k){return MM[k].rel===rel;})[0], name=f.replace(/^(?:\w+\/)?(?:video_)?files\/\d+_/,'');
  if(state==='done'){ el.outerHTML=mediaBox(f,name); toast('Downloaded'); }
  else if(state==='fail'){ el.outerHTML=mediaBox(f,name); toast('Download failed — check internet'); }
  else { var b=el.querySelector('[data-mdl]'); if(b){b.textContent=pct+'%';b.disabled=true;} }
}; // pictures and PDFs are bundled; audio, video and PowerPoints are not

// ---------- storage ----------
function ld(k,d){try{var v=localStorage.getItem('sj.'+k);return v==null?d:JSON.parse(v);}catch(e){return d;}}
function sv(k,v){try{localStorage.setItem('sj.'+k,JSON.stringify(v));}catch(e){}}

var lang = ld('lang','en');
var theme = ld('theme','saffron'); var lastLight = ld('lastLight', theme==='dark'?'saffron':theme);
var fs = ld('fs',17);
function applyLook(){document.body.className = theme==='light'?'':theme; if(theme!=='dark'){lastLight=theme;sv('lastLight',theme);} document.documentElement.style.setProperty('--fs',fs+'px');}
applyLook();

// ---------- helpers ----------
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c];});}
function plain(h){var d=document.createElement('div');d.innerHTML=(h||'').replace(/<br\s*\/?>/g,'\n');return d.textContent;}
function fold(s){return s.normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase()
  .replace(/[\u2018\u2019\u02bc]/g,"'").replace(/[\u201c\u201d]/g,'"');}
function toast(t){var e=$('#toast');e.textContent=t;e.classList.remove('hidden');clearTimeout(toast.t);toast.t=setTimeout(function(){e.classList.add('hidden');},1800);}
var CREDIT='\n\n— Soulful Japa by Sri Madhu Pandit Dasa · © ISKCON Bangalore';
function share(text){
  if(A&&A.share){A.share(text);return;}
  if(navigator.share){navigator.share({text:text}).catch(function(){});return;}
  copy(text);
}
function copy(text){
  if(A&&A.copy){A.copy(text);toast('Copied');return;}
  if(navigator.clipboard){navigator.clipboard.writeText(text).then(function(){toast('Copied');});}
}
function openExternal(u){if(A&&A.openUrl)A.openUrl(u);else window.open(u,'_blank');}

// ---------- data ----------
var trCache={};
function trBook(){
  var T=(window.SJ_TR||{})[lang], E=window.SJ_EN_MODULES; if(!T||!E) return null;
  if(trCache[lang]) return trCache[lang];
  var msgs={}, chapters=[];
  E.chapters.forEach(function(c){ var done=c.msgs.filter(function(id){return T[id]!=null;});
    if(!done.length) return;
    var TT=((window.SJ_TRT||{})[lang])||{};chapters.push({id:c.id,no:c.no,title:(c.no?TT[c.no]:TT['t:'+c.title])||c.title,group:(TT._g&&TT._g[c.group])||c.group,msgs:c.msgs.slice(),tr:1,mw:TT._m});
    c.msgs.forEach(function(id){var o=E.msgs[id]; msgs[id]={d:o.d,p:o.p,f:o.f,h:T[id]!=null?T[id]:o.h,en:o.h,tr:T[id]!=null};});});
  trCache[lang]={chapters:chapters,msgs:msgs,quotes:[],krishna:[],cue:[],bold:[]}; return trCache[lang];
}
function mod(b){return b==='tk'?(lang==='en'?window.SJ_EN_TOOLKIT:null):b==='tr'?trBook():(SRC[lang]&&SRC[lang].modules);}
var cache={};
function D(b){
  b=b||'m'; var m=mod(b); if(!m) return null; var key=lang+b;
  if(cache[key]) return cache[key];
  var c={m:m,chById:{},msgToCh:{},ids:[]};
  m.chapters.forEach(function(ch,i){ch.i=i;c.chById[ch.id]=ch;ch.msgs.forEach(function(id){c.msgToCh[id]=ch;c.ids.push(+id);});});
  c.ids.sort(function(a,b){return a-b;});
  cache[key]=c; return c;
}
function chapterFor(mid,b){
  var d=D(b); if(!d) return null; mid=+mid; if(d.msgToCh[mid]) return {ch:d.msgToCh[mid],mid:mid};
  for(var i=0;i<d.ids.length;i++){ if(d.ids[i]>=mid) return {ch:d.msgToCh[d.ids[i]],mid:d.ids[i]}; }
  return null;
}
function MW(){return {ta:'பாடம்',te:'మాడ్యూల్',hi:'मॉड्यूल',kn:'ಮಾಡ್ಯೂಲ್',ml:'മൊഡ്യൂൾ'}[lang]||'Module';}
function chLabel(ch){return (ch.no?(MW()+' '+ch.no+' · '):'')+ch.title;}

// ---------- navigation ----------
var stack=[]; var cur=null;
function go(r,opts){
  if(cur){cur.scroll=window.scrollY;stack.push(cur);}
  cur=r; render(r,opts||{});
}
function back(){
  closeMenus();
  if(!$('#sheet').classList.contains('hidden')){$('#sheet').classList.add('hidden');return true;}
  if(!stack.length) return false;
  var prev=stack.pop(); cur=prev; render(prev,{restore:prev.scroll}); return true;
}
window.SJ={back:back};

var UI={"hi": {"Light mode": "लाइट मोड", "Dark mode": "डार्क मोड", "Text size & theme": "अक्षर आकार और थीम", "Search": "खोजें", "Module index": "मॉड्यूल सूची", "Bookmarks & notes": "बुकमार्क और नोट्स", "Statistics": "आँकड़े", "Share app": "ऐप साझा करें", "About & credits": "परिचय और आभार", "Modules": "मॉड्यूल", "Q & A": "प्रश्नोत्तर", "Golden Commandments": "स्वर्णिम आज्ञाएँ", "Diamond Commandments": "हीरक आज्ञाएँ", "Tool-Kit & Cue Cards": "टूल-किट और क्यू कार्ड", "What Kṛṣṇa Says": "कृष्ण क्या कहते हैं", "Quotes": "उद्धरण", "Japa Counter": "जप काउंटर", "Bookmarks": "बुकमार्क", "Golden Quotes of Śrīla Prabhupāda": "श्रील प्रभुपाद के स्वर्णिम उद्धरण", "Diamond Quotes of Śrīla Prabhupāda": "श्रील प्रभुपाद के हीरक उद्धरण", "Soulful Japa! Tool-Kit · 16 malas": "सोलफुल जप! टूल-किट · 16 मालाएँ", "Bhagavad-gītā As It Is": "भगवद्गीता यथारूप", "Highlighted passages": "चिह्नित अंश", "The numbers": "संख्याएँ", "16 rounds": "16 मालाएँ", "Highlights & notes": "हाइलाइट और नोट्स", "Read": "पढ़ें", "CONTINUE READING": "पढ़ना जारी रखें", "THOUGHT OF THE DAY": "आज का विचार", "Read in context": "संदर्भ में पढ़ें", "Share": "साझा करें", "About": "परिचय", "Reading settings": "पढ़ने की सेटिंग", "Coming soon": "जल्द आ रहा है", "Awaiting export": "निर्यात की प्रतीक्षा", "Translated from English — under review.": "अंग्रेज़ी से अनूदित — समीक्षाधीन।", "Show English too": "अंग्रेज़ी भी दिखाएँ", "Hide English": "अंग्रेज़ी छिपाएँ", "Native script": "मूल लिपि", "English letters": "अंग्रेज़ी अक्षर", "Translated from the English modules (under review)": "अंग्रेज़ी मॉड्यूलों से अनूदित (समीक्षाधीन)", "chapters": "अध्याय", "translated": "अनूदित", "questions answered": "प्रश्नों के उत्तर", "translated from English": "अंग्रेज़ी से अनूदित"}, "kn": {"Light mode": "ಲೈಟ್ ಮೋಡ್", "Dark mode": "ಡಾರ್ಕ್ ಮೋಡ್", "Text size & theme": "ಅಕ್ಷರ ಗಾತ್ರ ಮತ್ತು ಥೀಮ್", "Search": "ಹುಡುಕಿ", "Module index": "ಮಾಡ್ಯೂಲ್ ಸೂಚಿ", "Bookmarks & notes": "ಬುಕ್‌ಮಾರ್ಕ್ ಮತ್ತು ಟಿಪ್ಪಣಿಗಳು", "Statistics": "ಅಂಕಿಅಂಶಗಳು", "Share app": "ಆ್ಯಪ್ ಹಂಚಿಕೊಳ್ಳಿ", "About & credits": "ಪರಿಚಯ ಮತ್ತು ಕೃತಜ್ಞತೆ", "Modules": "ಮಾಡ್ಯೂಲ್‌ಗಳು", "Q & A": "ಪ್ರಶ್ನೋತ್ತರ", "Golden Commandments": "ಸುವರ್ಣ ಆಜ್ಞೆಗಳು", "Diamond Commandments": "ವಜ್ರ ಆಜ್ಞೆಗಳು", "Tool-Kit & Cue Cards": "ಟೂಲ್-ಕಿಟ್ ಮತ್ತು ಕ್ಯೂ ಕಾರ್ಡ್‌ಗಳು", "What Kṛṣṇa Says": "ಕೃಷ್ಣ ಏನು ಹೇಳುತ್ತಾನೆ", "Quotes": "ಉಲ್ಲೇಖಗಳು", "Japa Counter": "ಜಪ ಎಣಿಕೆ", "Bookmarks": "ಬುಕ್‌ಮಾರ್ಕ್‌ಗಳು", "Golden Quotes of Śrīla Prabhupāda": "ಶ್ರೀಲ ಪ್ರಭುಪಾದರ ಸುವರ್ಣ ಉಲ್ಲೇಖಗಳು", "Diamond Quotes of Śrīla Prabhupāda": "ಶ್ರೀಲ ಪ್ರಭುಪಾದರ ವಜ್ರ ಉಲ್ಲೇಖಗಳು", "Soulful Japa! Tool-Kit · 16 malas": "ಸೋಲ್‌ಫುಲ್ ಜಪ! ಟೂಲ್-ಕಿಟ್ · 16 ಮಾಲೆಗಳು", "Bhagavad-gītā As It Is": "ಭಗವದ್ಗೀತಾ ಯಥಾರೂಪ", "Highlighted passages": "ಗುರುತಿಸಿದ ಭಾಗಗಳು", "The numbers": "ಸಂಖ್ಯೆಗಳು", "16 rounds": "16 ಸುತ್ತುಗಳು", "Highlights & notes": "ಹೈಲೈಟ್ ಮತ್ತು ಟಿಪ್ಪಣಿಗಳು", "Read": "ಓದಿ", "CONTINUE READING": "ಓದುವುದನ್ನು ಮುಂದುವರಿಸಿ", "THOUGHT OF THE DAY": "ಇಂದಿನ ಚಿಂತನೆ", "Read in context": "ಸಂದರ್ಭದಲ್ಲಿ ಓದಿ", "Share": "ಹಂಚಿಕೊಳ್ಳಿ", "About": "ಪರಿಚಯ", "Reading settings": "ಓದುವ ಸೆಟ್ಟಿಂಗ್‌ಗಳು", "Coming soon": "ಶೀಘ್ರದಲ್ಲೇ", "Awaiting export": "ರಫ್ತಿಗಾಗಿ ಕಾಯುತ್ತಿದೆ", "Translated from English — under review.": "ಇಂಗ್ಲಿಷ್‌ನಿಂದ ಅನುವಾದಿಸಲಾಗಿದೆ — ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ.", "Show English too": "ಇಂಗ್ಲಿಷ್ ಕೂಡ ತೋರಿಸಿ", "Hide English": "ಇಂಗ್ಲಿಷ್ ಮರೆಮಾಡಿ", "Native script": "ಮೂಲ ಲಿಪಿ", "English letters": "ಇಂಗ್ಲಿಷ್ ಅಕ್ಷರಗಳು", "Translated from the English modules (under review)": "ಇಂಗ್ಲಿಷ್ ಮಾಡ್ಯೂಲ್‌ಗಳಿಂದ ಅನುವಾದಿತ (ಪರಿಶೀಲನೆಯಲ್ಲಿದೆ)", "chapters": "ಅಧ್ಯಾಯಗಳು", "translated": "ಅನುವಾದಿತ", "questions answered": "ಪ್ರಶ್ನೆಗಳಿಗೆ ಉತ್ತರ", "translated from English": "ಇಂಗ್ಲಿಷ್‌ನಿಂದ ಅನುವಾದಿತ"}, "ta": {"Light mode": "லைட் மோட்", "Dark mode": "டார்க் மோட்", "Text size & theme": "எழுத்து அளவு & தீம்", "Search": "தேடு", "Module index": "தொகுதி அட்டவணை", "Bookmarks & notes": "புத்தகக்குறிகள் & குறிப்புகள்", "Statistics": "புள்ளிவிவரங்கள்", "Share app": "செயலியைப் பகிர்", "About & credits": "அறிமுகம் & நன்றி", "Modules": "தொகுதிகள்", "Q & A": "கேள்வி-பதில்", "Golden Commandments": "பொன் கட்டளைகள்", "Diamond Commandments": "வைரக் கட்டளைகள்", "Tool-Kit & Cue Cards": "டூல்-கிட் & க்யூ கார்டுகள்", "What Kṛṣṇa Says": "கிருஷ்ணர் என்ன சொல்கிறார்", "Quotes": "மேற்கோள்கள்", "Japa Counter": "ஜப எண்ணி", "Bookmarks": "புத்தகக்குறிகள்", "Golden Quotes of Śrīla Prabhupāda": "ஸ்ரீல பிரபுபாதரின் பொன் மேற்கோள்கள்", "Diamond Quotes of Śrīla Prabhupāda": "ஸ்ரீல பிரபுபாதரின் வைர மேற்கோள்கள்", "Soulful Japa! Tool-Kit · 16 malas": "சோல்ஃபுல் ஜபம்! டூல்-கிட் · 16 மாலைகள்", "Bhagavad-gītā As It Is": "பகவத் கீதை உண்மையுருவில்", "Highlighted passages": "குறிக்கப்பட்ட பகுதிகள்", "The numbers": "எண்கள்", "16 rounds": "16 சுற்றுகள்", "Highlights & notes": "குறிப்புகள் & ஹைலைட்", "Read": "படி", "CONTINUE READING": "தொடர்ந்து படி", "THOUGHT OF THE DAY": "இன்றைய சிந்தனை", "Read in context": "சூழலில் படி", "Share": "பகிர்", "About": "அறிமுகம்", "Reading settings": "படிப்பு அமைப்புகள்", "Coming soon": "விரைவில்", "Awaiting export": "ஏற்றுமதிக்குக் காத்திருக்கிறது", "Translated from English — under review.": "ஆங்கிலத்திலிருந்து மொழிபெயர்க்கப்பட்டது — பரிசீலனையில்.", "Show English too": "ஆங்கிலமும் காட்டு", "Hide English": "ஆங்கிலத்தை மறை", "Native script": "தாய் எழுத்து", "English letters": "ஆங்கில எழுத்துகள்", "Translated from the English modules (under review)": "ஆங்கிலத் தொகுதிகளிலிருந்து மொழிபெயர்ப்பு (பரிசீலனையில்)", "chapters": "அத்தியாயங்கள்", "translated": "மொழிபெயர்க்கப்பட்டவை", "questions answered": "கேள்விகளுக்குப் பதில்", "translated from English": "ஆங்கிலத்திலிருந்து மொழிபெயர்க்கப்பட்டவை"}, "te": {"Light mode": "లైట్ మోడ్", "Dark mode": "డార్క్ మోడ్", "Text size & theme": "అక్షర పరిమాణం & థీమ్", "Search": "వెతకండి", "Module index": "మాడ్యూల్ సూచిక", "Bookmarks & notes": "బుక్‌మార్క్‌లు & గమనికలు", "Statistics": "గణాంకాలు", "Share app": "యాప్ పంచుకోండి", "About & credits": "పరిచయం & కృతజ్ఞతలు", "Modules": "మాడ్యూళ్లు", "Q & A": "ప్రశ్నోత్తరాలు", "Golden Commandments": "బంగారు ఆజ్ఞలు", "Diamond Commandments": "వజ్ర ఆజ్ఞలు", "Tool-Kit & Cue Cards": "టూల్-కిట్ & క్యూ కార్డులు", "What Kṛṣṇa Says": "కృష్ణుడు ఏమి చెబుతాడు", "Quotes": "ఉల్లేఖనాలు", "Japa Counter": "జప కౌంటర్", "Bookmarks": "బుక్‌మార్క్‌లు", "Golden Quotes of Śrīla Prabhupāda": "శ్రీల ప్రభుపాదుల బంగారు ఉల్లేఖనాలు", "Diamond Quotes of Śrīla Prabhupāda": "శ్రీల ప్రభుపాదుల వజ్ర ఉల్లేఖనాలు", "Soulful Japa! Tool-Kit · 16 malas": "సోల్‌ఫుల్ జపం! టూల్-కిట్ · 16 మాలలు", "Bhagavad-gītā As It Is": "భగవద్గీత యథాతథం", "Highlighted passages": "గుర్తించిన భాగాలు", "The numbers": "సంఖ్యలు", "16 rounds": "16 మాలలు", "Highlights & notes": "హైలైట్‌లు & గమనికలు", "Read": "చదవండి", "CONTINUE READING": "చదవడం కొనసాగించండి", "THOUGHT OF THE DAY": "నేటి ఆలోచన", "Read in context": "సందర్భంలో చదవండి", "Share": "పంచుకోండి", "About": "పరిచయం", "Reading settings": "చదివే సెట్టింగ్‌లు", "Coming soon": "త్వరలో", "Awaiting export": "ఎగుమతి కోసం వేచి ఉంది", "Translated from English — under review.": "ఆంగ్లం నుండి అనువదించబడింది — సమీక్షలో ఉంది.", "Show English too": "ఆంగ్లం కూడా చూపించు", "Hide English": "ఆంగ్లం దాచు", "Native script": "స్థానిక లిపి", "English letters": "ఆంగ్ల అక్షరాలు", "Translated from the English modules (under review)": "ఆంగ్ల మాడ్యూళ్ల నుండి అనువాదం (సమీక్షలో)", "chapters": "అధ్యాయాలు", "translated": "అనువదించబడినవి", "questions answered": "ప్రశ్నలకు సమాధానాలు", "translated from English": "ఆంగ్లం నుండి అనువదించబడినవి"}, "ml": {"Light mode": "ലൈറ്റ് മോഡ്", "Dark mode": "ഡാർക്ക് മോഡ്", "Text size & theme": "അക്ഷര വലുപ്പവും തീമും", "Search": "തിരയുക", "Module index": "മൊഡ്യൂൾ സൂചിക", "Bookmarks & notes": "ബുക്ക്മാർക്കുകളും കുറിപ്പുകളും", "Statistics": "സ്ഥിതിവിവരക്കണക്കുകൾ", "Share app": "ആപ്പ് പങ്കിടുക", "About & credits": "ആമുഖവും കൃതജ്ഞതയും", "Modules": "മൊഡ്യൂളുകൾ", "Q & A": "ചോദ്യോത്തരങ്ങൾ", "Golden Commandments": "സുവർണ്ണ കൽപ്പനകൾ", "Diamond Commandments": "വജ്ര കൽപ്പനകൾ", "Tool-Kit & Cue Cards": "ടൂൾ-കിറ്റും ക്യൂ കാർഡുകളും", "What Kṛṣṇa Says": "കൃഷ്ണൻ എന്തു പറയുന്നു", "Quotes": "ഉദ്ധരണികൾ", "Japa Counter": "ജപ കൗണ്ടർ", "Bookmarks": "ബുക്ക്മാർക്കുകൾ", "Golden Quotes of Śrīla Prabhupāda": "ശ്രീല പ്രഭുപാദരുടെ സുവർണ്ണ ഉദ്ധരണികൾ", "Diamond Quotes of Śrīla Prabhupāda": "ശ്രീല പ്രഭുപാദരുടെ വജ്ര ഉദ്ധരണികൾ", "Soulful Japa! Tool-Kit · 16 malas": "സോൾഫുൾ ജപം! ടൂൾ-കിറ്റ് · 16 മാലകൾ", "Bhagavad-gītā As It Is": "ഭഗവദ്ഗീത യഥാരൂപം", "Highlighted passages": "അടയാളപ്പെടുത്തിയ ഭാഗങ്ങൾ", "The numbers": "സംഖ്യകൾ", "16 rounds": "16 മാലകൾ", "Highlights & notes": "ഹൈലൈറ്റുകളും കുറിപ്പുകളും", "Read": "വായിക്കുക", "CONTINUE READING": "വായന തുടരുക", "THOUGHT OF THE DAY": "ഇന്നത്തെ ചിന്ത", "Read in context": "സന്ദർഭത്തിൽ വായിക്കുക", "Share": "പങ്കിടുക", "About": "ആമുഖം", "Reading settings": "വായനാ ക്രമീകരണങ്ങൾ", "Coming soon": "ഉടൻ വരുന്നു", "Awaiting export": "എക്സ്പോർട്ടിനായി കാത്തിരിക്കുന്നു", "Translated from English — under review.": "ഇംഗ്ലീഷിൽ നിന്ന് വിവർത്തനം ചെയ്തത് — പരിശോധനയിൽ.", "Show English too": "ഇംഗ്ലീഷും കാണിക്കുക", "Hide English": "ഇംഗ്ലീഷ് മറയ്ക്കുക", "Native script": "മാതൃ ലിപി", "English letters": "ഇംഗ്ലീഷ് അക്ഷരങ്ങൾ", "Translated from the English modules (under review)": "ഇംഗ്ലീഷ് മൊഡ്യൂളുകളിൽ നിന്ന് വിവർത്തനം (പരിശോധനയിൽ)", "chapters": "അധ്യായങ്ങൾ", "translated": "വിവർത്തനം ചെയ്തവ", "questions answered": "ചോദ്യങ്ങൾക്ക് ഉത്തരം", "translated from English": "ഇംഗ്ലീഷിൽ നിന്ന് വിവർത്തനം ചെയ്തവ"}};
function U(t){var m=UI[lang];return (m&&m[t])||t;}
function setTitle(t){t=U(t);$('#title').textContent=t;}
function render(r,o){
  closeMenus(); $('#returnPill').classList.add('hidden');
  $('#progressFill').style.width='0';
  $('#btnBack').style.visibility = r.v==='home'?'hidden':'visible';
  $('#bar').classList.toggle('hero', r.v==='home');
  $('#btnRead').style.display = (r.v==='ch'||r.v==='qitem')?'':'none';
  ttsHint(r.v==='ch'||r.v==='qitem');
  if(TT.on && !TT.autoNav) ttsStop();
  var f=V[r.v]||V.home; f(r.a||{},o);
  if(o.restore!=null){requestAnimationFrame(function(){window.scrollTo(0,o.restore);});}
  else if(!o.keepScroll && !(r.a&&r.a.mid)) window.scrollTo(0,0);
  // show return pill when we arrived here by jumping from a reading position
  if(stack.length && stack[stack.length-1].v==='ch' && r.v==='ch' && r.a && r.a.jump){$('#returnPill').classList.remove('hidden');}
}


// ---------- Tamil / Telugu in English letters ----------
var LAT=(function(){
  var V={'அ':'a','ஆ':'ā','இ':'i','ஈ':'ī','உ':'u','ஊ':'ū','எ':'e','ஏ':'ē','ஐ':'ai','ஒ':'o','ஓ':'ō','ஔ':'au',
   'అ':'a','ఆ':'ā','ఇ':'i','ఈ':'ī','ఉ':'u','ఊ':'ū','ఋ':'ṛ','ఎ':'e','ఏ':'ē','ఐ':'ai','ఒ':'o','ఓ':'ō','ఔ':'au',
   'അ':'a','ആ':'ā','ഇ':'i','ഈ':'ī','ഉ':'u','ഊ':'ū','ഋ':'ṛ','എ':'e','ഏ':'ē','ഐ':'ai','ഒ':'o','ഓ':'ō','ഔ':'au','ൻ':'n','ർ':'r','ൽ':'l','ൾ':'ḷ','ൺ':'ṇ','ൿ':'k'};
  var C={'க':'k','ங':'ṅ','ச':'c','ஞ':'ñ','ட':'ṭ','ண':'ṇ','த':'t','ந':'n','ப':'p','ம':'m','ய':'y','ர':'r','ல':'l','வ':'v','ழ':'ḻ','ள':'ḷ','ற':'ṟ','ன':'ṉ','ஜ':'j','ஷ':'ṣ','ஸ':'s','ஹ':'h','ஶ':'ś',
   'క':'k','ఖ':'kh','గ':'g','ఘ':'gh','ఙ':'ṅ','చ':'c','ఛ':'ch','జ':'j','ఝ':'jh','ఞ':'ñ','ట':'ṭ','ఠ':'ṭh','డ':'ḍ','ఢ':'ḍh','ణ':'ṇ','త':'t','థ':'th','ద':'d','ధ':'dh','న':'n','ప':'p','ఫ':'ph','బ':'b','భ':'bh','మ':'m','య':'y','ర':'r','ఱ':'ṟ','ల':'l','ళ':'ḷ','వ':'v','శ':'ś','ష':'ṣ','స':'s','హ':'h',
   'ക':'k','ഖ':'kh','ഗ':'g','ഘ':'gh','ങ':'ṅ','ച':'c','ഛ':'ch','ജ':'j','ഝ':'jh','ഞ':'ñ','ട':'ṭ','ഠ':'ṭh','ഡ':'ḍ','ഢ':'ḍh','ണ':'ṇ','ത':'t','ഥ':'th','ദ':'d','ധ':'dh','ന':'n','പ':'p','ഫ':'ph','ബ':'b','ഭ':'bh','മ':'m','യ':'y','ര':'r','റ':'ṟ','ല':'l','ള':'ḷ','ഴ':'ḻ','വ':'v','ശ':'ś','ഷ':'ṣ','സ':'s','ഹ':'h'};
  var M={'ா':'ā','ி':'i','ீ':'ī','ு':'u','ூ':'ū','ெ':'e','ே':'ē','ை':'ai','ொ':'o','ோ':'ō','ௌ':'au',
   'ా':'ā','ి':'i','ీ':'ī','ు':'u','ూ':'ū','ృ':'ṛ','ె':'e','ే':'ē','ై':'ai','ొ':'o','ో':'ō','ౌ':'au',
   'ാ':'ā','ി':'i','ീ':'ī','ു':'u','ൂ':'ū','ൃ':'ṛ','െ':'e','േ':'ē','ൈ':'ai','ൊ':'o','ോ':'ō','ൌ':'au','ൗ':'au'};
  var VIR={'்':1,'్':1,'്':1}, OTHER={'ஃ':'ḵ','ం':'ṁ','ః':'ḥ','ఁ':'m̐','ം':'ṁ','ഃ':'ḥ'};
  return function(t){var o='';for(var i=0;i<t.length;i++){var ch=t[i];
    if(C[ch]){var nx=t[i+1]; if(VIR[nx]){o+=C[ch];i++;} else if(M[nx]){o+=C[ch]+M[nx];i++;} else o+=C[ch]+'a';}
    else if(V[ch]) o+=V[ch]; else if(OTHER[ch]) o+=OTHER[ch]; else if(M[ch]||VIR[ch]){} else o+=ch;}
    return o;};
})();
function latinize(el){var w=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null),n;while((n=w.nextNode()))n.nodeValue=LAT(n.nodeValue);}

// ---------- read aloud ----------

var HINT_TX={en:'Tap 🔊 to listen to this',kn:'ಕೇಳಲು 🔊 ಒತ್ತಿ',hi:'सुनने के लिए 🔊 दबाएँ',ta:'கேட்க 🔊 அழுத்தவும்',te:'వినడానికి 🔊 నొక్కండి',ml:'കേൾക്കാൻ 🔊 അമർത്തുക'};
function ttsUsed(){ sv('ttsUsed',true); var b=$('#btnRead'); b.classList.remove('pulse'); var h=document.getElementById('ttshint'); if(h) h.remove(); }
function ttsHint(show){
  var b=$('#btnRead'), h=document.getElementById('ttshint');
  if(!show||ld('ttsUsed',false)){ b.classList.remove('pulse'); if(h) h.remove(); return; }
  b.classList.add('pulse');
  if(!h){ h=document.createElement('div'); h.id='ttshint'; document.body.appendChild(h);
    h.onclick=function(){ b.click(); }; }
  h.textContent=HINT_TX[lang]||HINT_TX.en;
  var r=b.getBoundingClientRect(); h.style.top=(r.bottom+10)+'px'; h.style.right=Math.max(8,innerWidth-r.right-6)+'px';
  clearTimeout(ttsHint.t); h.classList.remove('gone'); ttsHint.t=setTimeout(function(){h.classList.add('gone');},7000);
}
var TT={on:false,q:[],i:0,rate:ld('ttsRate',1),uid:0};
function ttsLang(){return {kn:'kn-IN',hi:'hi-IN',ta:'ta-IN',te:'te-IN',ml:'ml-IN'}[lang]||'en-IN';}
function chunks(t){
  var out=[]; t.replace(/\s+\n/g,'\n').split(/\n+/).forEach(function(p){p=p.trim(); if(!p) return;
    while(p.length>900){var cut=p.lastIndexOf('. ',900); if(cut<200) cut=p.lastIndexOf(' ',900); if(cut<1) cut=900; out.push(p.slice(0,cut+1)); p=p.slice(cut+1).trim();}
    if(p) out.push(p);});
  return out;
}
function ttsBuild(){
  var q=[]; document.querySelectorAll('#view .msg').forEach(function(el){
    var tx=el.querySelector('.txt'); if(!tx) return;
    chunks(tx.innerText).forEach(function(c){q.push({el:el,t:c});});});
  return q;
}
function ttsBar(){
  var b=document.getElementById('ttsbar');
  if(!TT.on){ if(b) b.remove(); return; }
  if(!b){b=document.createElement('div');b.id='ttsbar';document.body.appendChild(b);}
  b.innerHTML='<button data-tts="prev">⏮</button><button data-tts="pause">'+(TT.paused?'▶️':'⏸')+'</button><button data-tts="next">⏭</button>'+
    '<button data-tts="rate">'+TT.rate+'×</button><span>'+(TT.i+1)+' / '+TT.q.length+'</span><button data-tts="stop">✕</button>';
}
function ttsSay(){
  document.querySelectorAll('.msg.reading').forEach(function(e){e.classList.remove('reading');});
  if(!TT.on) return;
  if(TT.i>=TT.q.length){ // move on to the next module
    if(cur&&cur.v==='ch'){var bb=cur.a.b||'m',d=D(bb),ch=d.chById[cur.a.id],nx=d.m.chapters[ch.i+1];
      if(nx){TT.autoNav=true; go({v:'ch',a:{id:nx.id,b:bb}}); TT.autoNav=false; TT.q=ttsBuild(); TT.i=0; if(TT.q.length){ttsSay();return;}}}
    ttsStop(); toast('Finished reading'); return;
  }
  var it=TT.q[TT.i]; it.el.classList.add('reading');
  var r=it.el.getBoundingClientRect(); if(r.top<70||r.top>innerHeight*0.6) {it.el.scrollIntoView({block:'start'}); window.scrollBy(0,-66);}
  ttsBar(); var id=++TT.uid;
  if(A&&A.ttsSpeak){A.ttsSpeak(it.t,ttsLang(),TT.rate,String(id));}
  else if(window.speechSynthesis){
    var u=new SpeechSynthesisUtterance(it.t); u.lang=ttsLang(); u.rate=TT.rate;
    var vs=speechSynthesis.getVoices().filter(function(v){return v.lang&&v.lang.replace('_','-').indexOf(ttsLang().slice(0,2))===0;});
    var pick=vs.filter(function(v){return /IN/.test(v.lang);})[0]||vs[0]; if(pick) u.voice=pick;
    u.onend=function(){window.SJ_ttsDone(String(id));}; speechSynthesis.speak(u);
  } else {toast('Read aloud is not supported on this device'); ttsStop();}
}
window.SJ_ttsDone=function(id){ if(!TT.on||TT.paused||+id!==TT.uid) return; TT.i++; ttsSay(); };
function ttsHalt(){TT.uid++; if(A&&A.ttsStop)A.ttsStop(); else if(window.speechSynthesis)speechSynthesis.cancel();}
function ttsStop(){TT.on=false;TT.paused=false;ttsHalt();ttsBar();document.querySelectorAll('.msg.reading').forEach(function(e){e.classList.remove('reading');});}
function ttsStart(fromEl){
  ttsHalt(); TT.q=ttsBuild(); if(!TT.q.length){toast('Nothing to read here');return;}
  TT.i=0; if(fromEl){for(var k=0;k<TT.q.length;k++){if(TT.q[k].el===fromEl){TT.i=k;break;}}}
  TT.on=true; TT.paused=false; ttsSay();
}
function ttsCmd(c){
  if(c==='stop') return ttsStop();
  if(c==='pause'){ if(TT.paused){TT.paused=false;ttsSay();} else {TT.paused=true;ttsHalt();ttsBar();} return; }
  if(c==='next'){ttsHalt();TT.paused=false;TT.i=Math.min(TT.q.length,TT.i+1);ttsSay();return;}
  if(c==='prev'){ttsHalt();TT.paused=false;TT.i=Math.max(0,TT.i-1);ttsSay();return;}
  if(c==='rate'){var rs=[0.8,1,1.2,1.5];TT.rate=rs[(rs.indexOf(TT.rate)+1)%rs.length];sv('ttsRate',TT.rate);ttsHalt();TT.paused=false;ttsSay();}
}

// ---------- views ----------
var V={};

V.home=function(){
  setTitle('SOULFUL JAPA');
  var d=D(); var h='';
  h+='<div class="logo"><div class="s">SOULFUL</div><div class="j">JAPA</div></div>';
  h+='<div class="center muted">Soulful Japa · Modules and Q&amp;A from Telegram groups</div>';
  h+='<div class="card center" style="padding:10px 12px"><div style="font-size:12px" class="muted">WITH GRATITUDE TO</div><b>His Grace Sri Madhu Pandit Dasa</b>'+
     '<div class="muted" style="font-size:12px;line-height:1.5;margin-top:4px">Chairman and Mentor, Global Hare Krishna Movement<br>President, ISKCON Bangalore<br>Chairman, The Akshaya Patra Foundation<br>Chairman, Vrindavan Chandrodaya Mandir</div></div>';
  h+='<div class="card spl"><img src="prabhupada.jpg" alt="" onerror="this.style.display=\'none\'"><div><div class="muted" style="font-size:12px">ALL GLORIES TO</div><b>His Divine Grace A. C. Bhaktivedanta Swami Śrīla Prabhupāda</b><div class="muted" style="font-size:12px;margin-top:4px">Founder-Ācārya of the International Society for Krishna Consciousness</div></div></div>';
  h+='<p class="center muted" style="margin:6px 0 0">© ISKCON Bangalore</p>';
  h+='<div class="tabs">';
  Object.keys(SRC).forEach(function(k){h+='<button class="tab'+(k===lang?' on':'')+'" data-lang="'+k+'">'+SRC[k].label+'</button>';});
  h+='</div>';
  var last=ld('last.'+lang,null);
  if(d&&last&&d.chById[last.ch]){
    var ch=d.chById[last.ch];
    h+='<div class="card" data-go="cont"><div class="muted">'+U('CONTINUE READING')+'</div><b>'+esc(chLabel(ch))+'</b><div class="pbar"><i style="width:'+(last.pct||0)+'%"></i></div></div>';
  }
  var pool=d?d.m.bold.filter(function(b){return !/^(week|day|read|round|practice|subcue|sub cue|main cue)/i.test(b.t.trim())&&b.t.length<700;}):[];
  if(pool.length){
    var day=Math.floor(Date.now()/864e5); var q=pool[day % pool.length];
    h+='<div class="card"><div class="muted">'+U('THOUGHT OF THE DAY')+'</div><div class="tod">'+esc(q.t)+'</div>'+
      '<div class="qa"><button class="chip" data-open="'+q.m+'">'+U('Read in context')+'</button><button class="chip" data-share="'+encodeURIComponent(q.t)+'">'+U('Share')+'</button></div></div>';
  }
  h+='<h2>'+U('Read')+'</h2><div class="tiles">';
  var trb=D('tr'); var tiles=[['modules','📖','Modules',d?d.m.chapters.length+' '+U('chapters')+(trb?' + '+trb.m.chapters.length+' '+U('translated'):''):trb?trb.m.chapters.length+' '+U('translated from English'):U('Coming soon')],
    ['qa','❓','Q & A',QA()?QA().items.filter(function(i){return i.qn;}).length+' '+U('questions answered'):U('Awaiting export')],
    ['golden','🌟','Golden Commandments','Golden Quotes of Śrīla Prabhupāda'],
    ['diamond','💎','Diamond Commandments','Diamond Quotes of Śrīla Prabhupāda'],
    ['cue','🧰','Tool-Kit &amp; Cue Cards','Soulful Japa! Tool-Kit · 16 malas'],
    ['krishna','🪈','What Kṛṣṇa Says','Bhagavad-gītā As It Is'],
    ['quotes','❝','Quotes','Highlighted passages'],
    ['stats','📊','Statistics','The numbers'],
    ['japa','📿','Japa Counter','16 rounds'],
    ['bookmarks','🔖','Bookmarks','Highlights & notes']];
  tiles.forEach(function(t){h+='<div class="tile" data-go="'+t[0]+'"><div class="ic">'+t[1]+'</div><b>'+U(t[2].replace(/&amp;/g,'&'))+'</b><span>'+U(t[3])+'</span></div>';});
  h+='</div>';
  view.innerHTML=h;
};

function needData(){
  if(D()) return false;
  view.innerHTML='<div class="card center"><p><b>'+SRC[lang].label+'</b> content will appear here once its Telegram export is added to the app.</p></div>';
  return true;
}

V.modules=function(){
  setTitle('Modules'); var T=D('tr');
  if(!D()&&!T){needData();return;}
  var d=D()||T, read=ld('read.'+lang,{}), h='', g=null, bk=D()?'m':'tr';
  h+='<div class="search"><input id="flt" placeholder="Filter modules by number or title"></div>';
  h+='<div id="mlist">';
  d.m.chapters.forEach(function(ch){
    if(ch.group!==g){g=ch.group;h+='<h2>'+esc(g||'')+'</h2>';}
    var p=read[ch.id]||0;
    h+='<div class="row" data-b="'+bk+'" data-ch="'+ch.id+'" data-f="'+esc(fold((ch.no||'')+' '+ch.title))+'"><div class="n">'+esc(ch.no||'•')+'</div><div class="t">'+esc(ch.title)+
      '<div class="sub">'+ch.msgs.length+' post'+(ch.msgs.length>1?'s':'')+(p?' · '+p+'% read':'')+'</div>'+(p?'<div class="pbar"><i style="width:'+p+'%"></i></div>':'')+'</div></div>';
  });
  if(bk==='m'&&T){ h+='<h2>'+U('Translated from the English modules (under review)')+'</h2>';
    T.m.chapters.forEach(function(ch){ h+='<div class="row" data-b="tr" data-ch="'+ch.id+'" data-f="'+esc(fold((ch.no||'')+' '+ch.title))+'"><div class="n">'+esc(ch.no||'•')+'</div><div class="t">'+esc(ch.title)+'<div class="sub">Translated from English</div></div></div>';}); }
  if(bk==='tr') h='<div class="card muted">These modules are translated from the English originals and are under review. More modules are added regularly. Scripture verses and their translations are kept as published in English.</div>'+h;
  h+='</div>';
  view.innerHTML=h;
  $('#flt').addEventListener('input',function(){var q=fold(this.value.trim());
    view.querySelectorAll('#mlist .row').forEach(function(r){r.style.display=!q||r.dataset.f.indexOf(q)>=0?'':'none';});
    view.querySelectorAll('#mlist h2').forEach(function(h){h.style.display=q?'none':'';});});
};

function msgHTML(id,m,term,ns){
  ns=ns||''; var bm=ld('bm.'+lang+ns,[]), hl=ld('hl.'+lang+ns,[]), notes=ld('notes.'+lang+ns,{});
  var cls='msg'+(bm.indexOf(+id)>=0?' bm':'')+(hl.indexOf(+id)>=0?' hlt':'');
  var h='<div class="'+cls+'" id="m'+id+'" data-id="'+id+'"><div class="meta"><span>'+esc(m.d||'')+'</span><button class="more" data-more="'+id+'" data-ns="'+ns+'">⋯</button></div>';
  (m.p||[]).forEach(function(p){h+='<img loading="lazy" src="'+esc(p)+'" data-img="'+esc(p)+'">';});
  (m.f||[]).forEach(function(f){
    var name=f.replace(/^(?:\w+\/)?(?:video_)?files\/\d+_/,'');
    if(/\.pdf$|\.png$|\.jpe?g$/i.test(f)){ h+='<div class="file" data-file="'+esc(f)+'">📄 <span>'+esc(name)+'</span></div>'; return; }
    h+=mediaBox(f,name);
  });
  var body=m.h||'';
  if(term) body=markHTML(body,term);
  if(body) h+='<div class="txt">'+body+'</div>';
  if(notes[id]) h+='<div class="note">📝 '+esc(notes[id])+'</div>';
  return h+'</div>';
}
// highlight search terms inside HTML text nodes (diacritic-insensitive)
function markHTML(html,terms){
  var d=document.createElement('div'); d.innerHTML=html;
  var walker=document.createTreeWalker(d,NodeFilter.SHOW_TEXT,null);
  var nodes=[]; while(walker.nextNode()) nodes.push(walker.currentNode);
  nodes.forEach(function(n){
    var t=n.nodeValue, f=foldMap(t), ranges=[];
    terms.forEach(function(q){var i=0;while(q&&(i=f.s.indexOf(q,i))>=0){ranges.push([f.map[i],f.map[i+q.length-1]+1]);i+=q.length;}});
    if(!ranges.length) return;
    ranges.sort(function(a,b){return a[0]-b[0];});
    var frag=document.createDocumentFragment(), pos=0;
    ranges.forEach(function(r){ if(r[0]<pos) return; frag.appendChild(document.createTextNode(t.slice(pos,r[0])));
      var mk=document.createElement('mark'); mk.textContent=t.slice(r[0],r[1]); frag.appendChild(mk); pos=r[1];});
    frag.appendChild(document.createTextNode(t.slice(pos)));
    n.parentNode.replaceChild(frag,n);
  });
  return d.innerHTML;
}
function foldMap(t){var s='',map=[];for(var i=0;i<t.length;i++){var f=fold(t[i]);for(var j=0;j<f.length;j++){s+=f[j];map.push(i);}}return {s:s,map:map};}

var saveT=null;
V.ch=function(a,o){
  var b=a.b||'m'; if(b==='m'&&needData()) return;
  var d=D(b), ch=d.chById[a.id]; if(!ch){V.modules();return;}
  setTitle(b==='tk'?ch.title:(ch.no?(MW()+' '+ch.no):ch.title));
  var h='<div class="reader" data-b="'+b+'"><h2 style="text-transform:none;letter-spacing:0;color:var(--gold);font-size:13px">'+esc(ch.group||'')+'</h2>';
  h+='<div style="font-family:SJ Sans,sans-serif;font-size:21px;font-weight:800;margin:0 2px 8px">'+esc(b==='tk'?ch.title:chLabel(ch))+'</div>';
  if(b==='tr') h+='<div class="card" style="font-family:SJ Sans,sans-serif;font-size:13px">🌐 '+U('Translated from English — under review.')+' <button class="chip" data-showen="1">'+(ld('showEn',false)?U('Hide English'):U('Show English too'))+'</button>'+((lang==='ta'||lang==='te'||lang==='ml')?' <button class="chip" data-latin="1">'+(ld('latin.'+lang,false)?U('Native script'):U('English letters'))+'</button>':'')+'</div>';
  ch.msgs.forEach(function(id){var mm=d.m.msgs[id]; h+=msgHTML(id,mm,a.term,b==='tk'?'tk':b==='tr'?'tr':''); if(b==='tr'&&mm.tr&&ld('showEn',false)) h+='<div class="msg" style="opacity:.7;font-size:.9em"><div class="meta"><span>English original</span></div><div class="txt">'+mm.en+'</div></div>';});
  h+='</div><div class="navbtns">';
  var pv=d.m.chapters[ch.i-1], nx=d.m.chapters[ch.i+1];
  h+=(pv?'<button class="btn" data-b="'+b+'" data-ch="'+pv.id+'">← '+esc(pv.no||'Previous')+'</button>':'');
  h+='<button class="btn" data-go="'+(b==='tk'?'cue':'modules')+'">Index</button>';
  h+=(nx?'<button class="btn pri" data-b="'+b+'" data-ch="'+nx.id+'">'+esc(nx.no||'Next')+' →</button>':'');
  h+='</div>';
  view.innerHTML=h;
  if(b==='tr'&&(lang==='ta'||lang==='te'||lang==='ml')&&ld('latin.'+lang,false)) view.querySelectorAll('.msg .txt').forEach(latinize);
  if(a.mid && o.restore==null){
    var el=document.getElementById('m'+a.mid);
    if(el) requestAnimationFrame(function(){el.scrollIntoView({block:'start'});window.scrollBy(0,-62);el.classList.add('flash');});
  }else if(a.scroll!=null && o.restore==null){requestAnimationFrame(function(){window.scrollTo(0,a.scroll);});}
  cur.chId=ch.id;
};
function onScroll(){
  if(!cur||cur.v!=='ch') return;
  var max=document.documentElement.scrollHeight-innerHeight; var pct=max>0?Math.min(100,Math.round(scrollY/max*100)):100;
  $('#progressFill').style.width=pct+'%';
  clearTimeout(saveT); saveT=setTimeout(function(){
    if(cur.a.b==='tk') return;
    var id=cur.a.id, r=ld('read.'+lang,{}); if((r[id]||0)<pct){r[id]=pct;sv('read.'+lang,r);}
    sv('last.'+lang,{ch:id,scroll:scrollY,pct:pct});
  },400);
}
window.addEventListener('scroll',onScroll,{passive:true});

// swipe between chapters
var tx=0,ty=0;
document.addEventListener('touchstart',function(e){tx=e.touches[0].clientX;ty=e.touches[0].clientY;},{passive:true});
document.addEventListener('touchend',function(e){
  if(!cur||cur.v!=='ch') return;
  var dx=e.changedTouches[0].clientX-tx, dy=e.changedTouches[0].clientY-ty;
  if(Math.abs(dx)>110&&Math.abs(dy)<45&&!window.getSelection().toString()){
    var bb=cur.a.b||'m', d=D(bb), ch=d.chById[cur.a.id], t=d.m.chapters[ch.i+(dx<0?1:-1)];
    if(t) go({v:'ch',a:{id:t.id,b:bb}});
  }
},{passive:true});

V.search=function(a){
  setTitle('Search');
  var scope=a.scope||'all', exact=!!a.exact;
  var h='<div class="search"><input id="q" type="search" placeholder="Search everything… (krsna finds kṛṣṇa)" value="'+esc(a.q||'')+'"></div>';
  h+='<div class="chips">'+[['all','All'],['modules','Modules'],['quotes','Golden & Diamond'],['krishna','Kṛṣṇa says'],['cue','Cue cards'],['qa','Q&A']].map(function(s){return '<button class="chip'+(scope===s[0]?' on':'')+'" data-scope="'+s[0]+'">'+s[1]+'</button>';}).join('')+
    '<button class="chip'+(exact?' on':'')+'" data-exact="1">Exact phrase</button></div><div id="res"></div>';
  view.innerHTML=h;
  var inp=$('#q'); inp.focus();
  var t; inp.addEventListener('input',function(){clearTimeout(t);t=setTimeout(function(){cur.a.q=inp.value;runSearch(cur.a);},250);});
  if(a.q) runSearch(a);
};
var sIndex={};
function searchIndex(){
  if(sIndex[lang]) return sIndex[lang];
  var d=D(), arr=[];
  if(d) Object.keys(d.m.msgs).forEach(function(id){var t=plain(d.m.msgs[id].h||''); var f=(d.m.msgs[id].f||[]).join(' '); arr.push({k:'modules',id:+id,t:t+' '+f,f:fold(t+' '+f)});});
  if(d){d.m.quotes.forEach(function(q,i){var t=q.kind+' Quote '+q.n+'\n'+q.t;arr.push({k:'quotes',id:q.m,qi:i,t:t,f:fold(t)});});
    d.m.krishna.forEach(function(q,i){arr.push({k:'krishna',id:q.m,t:q.ref+'\n'+q.t,f:fold(q.ref+' '+q.t)});});}
  var tr=D('tr'); if(tr) Object.keys(tr.m.msgs).forEach(function(id){var mm=tr.m.msgs[id]; if(!mm.tr) return; var t=plain(mm.h||''); arr.push({k:'modules',b:'tr',id:+id,t:t,f:fold(t)});});
  var tk=D('tk'); if(tk) Object.keys(tk.m.msgs).forEach(function(id){var t=plain(tk.m.msgs[id].h||''); if(t.trim()) arr.push({k:'cue',b:'tk',id:+id,t:t,f:fold(t)});});
  var qa=QA(); if(qa) qa.items.forEach(function(it){var t=plain(it.h||''); arr.push({k:'qa',id:it.id,qa:1,qn:it.qn,t:t,f:fold((it.qn?'question '+it.qn+' ':'')+t)});});
  sIndex[lang]=arr; return arr;
}
function runSearch(a){
  var box=$('#res'); var q=fold((a.q||'').trim()); if(!q){box.innerHTML='';return;}
  var terms=a.exact?[q]:q.split(/\s+/).filter(Boolean);
  var res=[]; searchIndex().forEach(function(it){
    if(a.scope&&a.scope!=='all'&&a.scope!==it.k) return;
    if(terms.every(function(w){return it.f.indexOf(w)>=0;})) res.push(it);
  });
  var h='<div class="muted">'+res.length+' result'+(res.length===1?'':'s')+'</div>';
  if(a.scope==='qa'&&!QA()) h+='<div class="card muted">Q&amp;A content will be searchable once its export is added.</div>';
  res.slice(0,300).forEach(function(it){
    var ch=it.qa?null:chapterFor(it.id,it.b), fm=foldMap(it.t), i=fm.s.indexOf(terms[0]), st=Math.max(0,(fm.map[i]||0)-90);
    var snip=(st?'…':'')+it.t.slice(st,st+260)+'…';
    var where=it.b==='tr'?('Translated · '+(ch?chLabel(ch.ch):'')):it.b==='tk'?('Tool-Kit · '+(ch?ch.ch.title:'')):it.qa?('Q&A'+(it.qn?' · Question '+it.qn:'')):it.k==='quotes'?'Golden & Diamond':it.k==='krishna'?'What Kṛṣṇa says':(ch?chLabel(ch.ch):'');
    h+='<div class="res" '+(it.b?'data-b="'+it.b+'" ':'')+(it.qa?'data-qi':'data-open')+'="'+it.id+'"><div class="w">'+esc(where)+'</div><div class="s">'+markHTML(esc(snip).replace(/\n/g,' '),terms)+'</div></div>';
  });
  if(res.length>300) h+='<p class="muted center">Showing first 300. Add more words to narrow down.</p>';
  box.innerHTML=h; cur.terms=terms;
}

function quoteList(kind,title,intro){
  setTitle(title); if(needData()) return;
  var d=D(), h='<p class="muted">'+intro+'</p>';
  d.m.quotes.filter(function(q){return q.kind===kind;}).forEach(function(q){
    h+='<div class="card"><div class="qh">'+kind+' Quote '+q.n+'</div><div class="quote">'+esc(q.t)+'</div>'+
      '<div class="qa"><button class="chip" data-open="'+q.m+'">'+U('Read in context')+'</button><button class="chip" data-copy="'+encodeURIComponent(kind+' Quote '+q.n+'\n'+q.t)+'">Copy</button><button class="chip" data-share="'+encodeURIComponent(kind+' Quote '+q.n+'\n'+q.t)+'">'+U('Share')+'</button></div></div>';
  });
  view.innerHTML=h;
}
V.golden=function(){quoteList('Golden','Golden Commandments','The Golden Quotes of Śrīla Prabhupāda on chanting and hearing, from which the golden commandments of mindful japa are derived. Tap “Read in context” to open the full module.');};
V.diamond=function(){quoteList('Diamond','Diamond Commandments','The Diamond Quotes of Śrīla Prabhupāda on what to do when the mind wanders during japa.');};

V.krishna=function(){
  setTitle('What Kṛṣṇa Says'); if(needData()) return;
  var d=D(), h='<p class="muted">Every place in the modules where Bhagavad-gītā As It Is is cited, with the passage around it.</p>';
  var by={}; d.m.krishna.forEach(function(k){(by[k.ref]=by[k.ref]||[]).push(k);});
  Object.keys(by).sort(function(a,b){var x=a.slice(4).split('.').map(parseFloat),y=b.slice(4).split('.').map(parseFloat);return x[0]-y[0]||x[1]-y[1];}).forEach(function(r){
    h+='<h2>'+esc(r)+'</h2>';
    by[r].forEach(function(k){var c=chapterFor(k.m);
      h+='<div class="card"><div class="muted">'+esc(c?chLabel(c.ch):'')+'</div><div class="quote" style="font-size:15px">'+esc(k.t.length>900?k.t.slice(0,900)+'…':k.t)+'</div><div class="qa"><button class="chip" data-open="'+k.m+'">'+U('Read in context')+'</button></div></div>';});
  });
  view.innerHTML=h;
};
V.quotes=function(){
  setTitle('Quotes'); if(needData()) return;
  var d=D(), h='<p class="muted">Passages emphasised in bold in the modules.</p>';
  d.m.bold.forEach(function(q){h+='<div class="card"><div class="quote" style="font-size:15px">'+esc(q.t)+'</div><div class="qa"><button class="chip" data-open="'+q.m+'">'+U('Read in context')+'</button><button class="chip" data-share="'+encodeURIComponent(q.t)+'">'+U('Share')+'</button></div></div>';});
  view.innerHTML=h;
};
V.cue=function(){
  setTitle('Tool-Kit & Cue Cards'); var tk=D('tk'), h='';
  if(tk){ var g=null; h+='<p class="muted">Soulful Japa! Tool-Kit — main cue card and sub-cue cards for each of the 16 malas. Tap a card to open it.</p>';
    var gg=null;
    tk.m.chapters.forEach(function(ch){ var imgs=[]; ch.msgs.forEach(function(id){(tk.m.msgs[id].p||[]).forEach(function(p){imgs.push(p);});});
      if(!imgs.length) return;
      if(ch.group!==gg){ if(gg!==null) h+='</div>'; gg=ch.group; h+='<h2>'+esc(gg||'Tool-Kit')+'</h2><div class="cgrid">'; }
      imgs.forEach(function(p){ h+='<div class="cc" data-b="tk" data-ch="'+ch.id+'"><img loading="lazy" src="'+esc(p)+'"><span>'+esc(ch.no?(ch.no.indexOf('.')>0?'Sub '+ch.no:'Main '+ch.no):ch.title)+'</span></div>'; });
    });
    if(gg!==null) h+='</div>';
    h+='<h2 style="margin-top:30px">All Tool-Kit posts</h2>'; g=null;
    tk.m.chapters.forEach(function(ch){ if(ch.group!==g){g=ch.group;h+='<h2>'+esc(g||'Tool-Kit')+'</h2>';}
      var np=0; ch.msgs.forEach(function(id){np+=(tk.m.msgs[id].p||[]).length;});
      h+='<div class="row" data-b="tk" data-ch="'+ch.id+'"><div class="n">'+esc(ch.no||'•')+'</div><div class="t">'+esc(ch.title)+'<div class="sub">'+ch.msgs.length+' posts'+(np?' · '+np+' card'+(np>1?'s':''):'')+'</div></div></div>';});
  }
  var d=D();
  if(d&&d.m.cue.length){ h+='<h2>16-week practice plan (Modules group)</h2><div class="reader">'; d.m.cue.forEach(function(id){h+=msgHTML(id,d.m.msgs[id]);}); h+='</div>'; }
  view.innerHTML=h||'<div class="card center muted">Cue cards will appear here once added.</div>';
};
var qaCache={};
function QA(){
  if(qaCache[lang]) return qaCache[lang];
  var n=SRC[lang].qa, T=(window.SJ_TRQA||{})[lang], E=window.SJ_EN_QA, items=n?n.items.slice():[];
  if(lang!=='en'&&T&&E) E.items.forEach(function(it){ if(T[it.id]==null) return;
    var tt=plain(T[it.id]).replace(/\s+/g,' ').trim();
    items.push({id:1000000+it.id,d:it.d,topic:it.topic,qn:it.qn,title:tt.slice(0,140),h:T[it.id],en:it.h,tr:1}); });
  if(!items.length) return null;
  var q={items:items,byId:{}}; items.forEach(function(it,i){it.i=i;q.byId[it.id]=it;});
  return qaCache[lang]=q;
}
function qaKind(it){return it.topic==='Announcement'||it.topic==='Feedback'?it.topic:'Questions';}
V.qa=function(a){
  setTitle('Q & A');
  var qa=QA();
  if(!qa){view.innerHTML='<div class="card center"><p><b>Soulful Japa Q&amp;A</b></p><p class="muted">The questions and answers will appear here once the Q&amp;A group export is added.</p></div>';return;}
  var k=a.kind||'Questions';
  var h='<div class="search"><input id="flt" placeholder="Filter by question number or words"></div><div class="chips">'+
    ['Questions','Announcement','Feedback','All'].map(function(x){return '<button class="chip'+(k===x?' on':'')+'" data-qk="'+x+'">'+(x==='Announcement'?'Announcements':x)+'</button>';}).join('')+'</div><div id="qlist">';
  qa.items.forEach(function(it){ if(k!=='All'&&qaKind(it)!==k) return;
    h+='<div class="row" data-qi="'+it.id+'" data-f="'+esc(fold((it.qn?'q'+it.qn+' ':'')+plain(it.h||'')))+'"><div class="n">'+(it.qn?'Q'+esc(it.qn):'•')+'</div><div class="t">'+esc(it.title)+'<div class="sub">'+esc(it.d.split(',')[0])+(it.topic.indexOf('Module')===0?' · '+esc(it.topic):'')+'</div></div></div>';});
  view.innerHTML=h+'</div>';
  $('#flt').addEventListener('input',function(){var q=fold(this.value.trim()).replace(/^q(?=\d)/,'q');
    view.querySelectorAll('#qlist .row').forEach(function(r){r.style.display=!q||r.dataset.f.indexOf(q)>=0?'':'none';});});
};
V.qitem=function(a){
  var qa=QA(), it=qa.byId[a.id]; if(!it){V.qa({});return;}
  setTitle(it.qn?'Question '+it.qn:'Q & A');
  var h='<div class="reader">';
  if(it.tr) h+='<div class="card" style="font-family:SJ Sans,sans-serif;font-size:13px">🌐 '+U('Translated from English — under review.')+' <button class="chip" data-showen="1">'+(ld('showEn',false)?U('Hide English'):U('Show English too'))+'</button>'+((lang==='ta'||lang==='te'||lang==='ml')?' <button class="chip" data-latin="1">'+(ld('latin.'+lang,false)?U('Native script'):U('English letters'))+'</button>':'')+'</div>';
  h+=msgHTML(it.id,it,a.term,'qa');
  if(it.tr&&ld('showEn',false)) h+='<div class="msg" style="opacity:.7;font-size:.9em"><div class="meta"><span>English original</span></div><div class="txt">'+it.en+'</div></div>';
  h+='</div><div class="navbtns">';
  var pv=qa.items[it.i-1], nx=qa.items[it.i+1];
  h+=(pv?'<button class="btn" data-qi="'+pv.id+'">← Previous</button>':'')+'<button class="btn" data-go="qa">List</button>'+(nx?'<button class="btn pri" data-qi="'+nx.id+'">Next →</button>':'');
  view.innerHTML=h+'</div>';
  if(it.tr&&(lang==='ta'||lang==='te'||lang==='ml')&&ld('latin.'+lang,false)) view.querySelectorAll('.msg .txt').forEach(latinize);
};
V.bookmarks=function(){
  setTitle('Bookmarks'); if(needData()) return;
  var d=D(), bm=ld('bm.'+lang,[]), hl=ld('hl.'+lang,[]), notes=ld('notes.'+lang,{});
  var ids=[].concat(bm,hl,Object.keys(notes).map(Number)).filter(function(v,i,s){return s.indexOf(v)===i;}).sort(function(a,b){return a-b;});
  if(!ids.length){view.innerHTML='<div class="card center muted">Tap ⋯ on any post to bookmark, highlight or add a note.</div>';return;}
  var h='';
  ids.forEach(function(id){var c=chapterFor(id); var t=plain(d.m.msgs[id].h||'').slice(0,220);
    h+='<div class="res" data-open="'+id+'"><div class="w">'+(bm.indexOf(id)>=0?'🔖 ':'')+(hl.indexOf(id)>=0?'🖍 ':'')+(notes[id]?'📝 ':'')+esc(c?chLabel(c.ch):'')+'</div><div class="s">'+esc(t)+'…</div>'+(notes[id]?'<div class="note">'+esc(notes[id])+'</div>':'')+'</div>';});
  view.innerHTML=h;
};

V.stats=function(){
  setTitle('Statistics'); if(needData()) return;
  var d=D(), m=d.m, words=0, lines=0, bullets=0, photos=0, files=0, chars=0, per=[], groups={};
  var bulletRe=/^\s*(\d{1,2}[.)]|[•●▪◦\-*✓✔➢➤►]|\(?[a-z]\)|[ivx]+[.)])\s+/i;
  var modNos={};
  m.chapters.forEach(function(ch){
    var w=0;
    ch.msgs.forEach(function(id){var mm=m.msgs[id], t=plain(mm.h||'');
      var ww=t.split(/\s+/).filter(Boolean).length; w+=ww; chars+=t.length;
      t.split('\n').forEach(function(l){if(l.trim()){lines++; if(bulletRe.test(l)) bullets++;}});
      photos+=(mm.p||[]).length; files+=(mm.f||[]).length;});
    words+=w; per.push({ch:ch,w:w});
    var g=ch.group||'Other'; groups[g]=(groups[g]||0)+w;
    var base=String(ch.no||'').match(/^\d+/); if(base) modNos[base[0]]=1;
  });
  var nMods=Object.keys(modNos).length, maxMod=Math.max.apply(null,Object.keys(modNos).map(Number));
  var bgRefs={}; m.krishna.forEach(function(k){bgRefs[k.ref]=1;});
  var dates=Object.keys(m.msgs).map(function(id){return m.msgs[id].d;}).filter(Boolean);
  function k(n,l){return '<div class="k"><b>'+n.toLocaleString('en-IN')+'</b><span>'+l+'</span></div>';}
  var h='<div class="stat">'+
    k(maxMod,'Modules in the course')+k(m.chapters.filter(function(c){return c.no;}).length,'Chapters & parts in the index')+
    k(Object.keys(m.msgs).length,'Posts in the group')+k(words,'Words')+
    k(lines,'Lines of text')+k(bullets,'Bullet & numbered points')+
    k(Math.round(words/200/60*10)/10,'Hours to read everything')+k(Math.round(words/200),'Minutes of reading')+
    k(12,'Golden Quotes')+k(m.quotes.filter(function(q){return q.kind==='Diamond';}).length,'Diamond Quotes')+
    k(16,'Weeks in the practice plan')+k(Object.keys(bgRefs).length,'Bhagavad-gītā verses cited')+
    k(photos,'Images in the group')+k(files,'PDFs & audio in the group')+
    k(m.bold.length,'Highlighted passages')+k(chars,'Characters')+
    '</div>';
  h+='<p class="muted">From '+esc(dates[0]||'')+' to '+esc(dates[dates.length-1]||'')+'. Counted from the full text of the group; reading time at 200 words a minute.</p>';
  h+='<h2>Words by section</h2><div class="bars">';
  var gmax=Math.max.apply(null,Object.keys(groups).map(function(g){return groups[g];}));
  Object.keys(groups).forEach(function(g){h+='<div style="font-size:12px;margin-top:8px">'+esc(g)+'</div><div class="b"><div class="v" style="width:'+Math.max(2,groups[g]/gmax*80)+'%"></div><span>'+groups[g].toLocaleString('en-IN')+'</span></div>';});
  h+='</div><h2>Longest modules</h2>';
  per.slice().sort(function(a,b){return b.w-a.w;}).slice(0,10).forEach(function(p){h+='<div class="row" data-ch="'+p.ch.id+'"><div class="n">'+esc(p.ch.no||'•')+'</div><div class="t">'+esc(p.ch.title)+'<div class="sub">'+p.w.toLocaleString('en-IN')+' words · '+Math.max(1,Math.round(p.w/200))+' min</div></div></div>';});
  h+='<h2>Reading time per module</h2><div class="bars">';
  var wmax=Math.max.apply(null,per.map(function(p){return p.w;}));
  per.forEach(function(p){if(!p.ch.no) return; h+='<div class="b" data-ch="'+p.ch.id+'"><span class="l">'+esc(p.ch.no)+'</span><div class="v" style="width:'+Math.max(1,p.w/wmax*70)+'%"></div><span>'+Math.max(1,Math.round(p.w/200))+'m</span></div>';});
  h+='</div>';
  view.innerHTML=h;
};

V.japa=function(){
  setTitle('Japa Counter');
  var today=new Date().toDateString(), j=ld('japa',{beads:0,rounds:0,day:today});
  if(j.day!==today) j={beads:0,rounds:0,day:today};
  function draw(){
    view.innerHTML='<div class="counter"><div class="muted">Today · Round '+(j.rounds+1)+'</div>'+
      '<button class="bead" id="bead">'+j.beads+'</button><div style="font-size:22px;font-weight:800">'+j.rounds+' / 16 rounds</div>'+
      '<div class="pbar" style="margin:14px 30px"><i style="width:'+Math.min(100,j.rounds/16*100)+'%"></i></div>'+
      '<p class="muted">Tap the circle for each bead. 108 beads complete a round.</p>'+
      '<div class="navbtns"><button class="btn" id="undo">Undo</button><button class="btn" id="reset">Reset today</button></div></div>';
    $('#bead').onclick=function(){j.beads++; if(j.beads>=108){j.beads=0;j.rounds++; if(A&&A.vibrate)A.vibrate(300); toast(j.rounds>=16?'16 rounds complete! Hare Kṛṣṇa':'Round '+j.rounds+' complete');} else if(A&&A.vibrate)A.vibrate(15); sv('japa',j); draw();};
    $('#undo').onclick=function(){if(j.beads>0)j.beads--;else if(j.rounds>0){j.rounds--;j.beads=107;} sv('japa',j);draw();};
    $('#reset').onclick=function(){j={beads:0,rounds:0,day:today};sv('japa',j);draw();};
  }
  draw();
};

V.about=function(){
  setTitle('About');
  view.innerHTML='<div class="logo"><div class="s">SOULFUL</div><div class="j">JAPA</div></div>'+
    '<div class="card"><p><b>Soulful Japa T — Modules &amp; Q&amp;A from Telegram</b></p><p>The complete content of the Soulful Japa Telegram groups, arranged for reading and search.</p></div>'+
    '<div class="card"><p class="muted">WITH GRATITUDE</p><p>Dedicated with gratitude to <b>His Grace Sri Madhu Pandit Dasa</b>, Chairman and Mentor, Global Hare Krishna Movement; President, ISKCON Bangalore; Chairman, The Akshaya Patra Foundation; Chairman, Vrindavan Chandrodaya Mandir; author of Soulful Japa.</p>'+
    '<p>All glories to His Divine Grace A. C. Bhaktivedanta Swami Śrīla Prabhupāda, Founder-Ācārya of the International Society for Krishna Consciousness.</p></div>'+
    '<div class="card"><p><b>© ISKCON Bangalore.</b> All rights reserved. Content reproduced from the Soulful Japa groups.</p></div>'+
    '<p class="center muted">Version 1.0</p>';
};

V.settings=function(){
  setTitle('Reading settings');
  var h='<div class="card"><b>Theme</b><div class="chips">'+[['saffron','Saffron & Maroon'],['peacock','Peacock & Gold'],['lotus','Lotus Purple'],['light','Black & White'],['sepia','Sepia'],['dark','Dark']].map(function(t){return '<button class="chip'+(theme===t[0]?' on':'')+'" data-theme="'+t[0]+'">'+t[1]+'</button>';}).join('')+'</div></div>';
  h+='<div class="card"><b>Text size: <span id="fsv">'+fs+'</span>px</b><input type="range" min="13" max="28" value="'+fs+'" id="fsr">'+
    '<div class="reader" style="margin-top:10px">kṛṣṇa-nāma haite pābe kṛṣṇera caraṇa · हरे कृष्ण · হরে কৃষ্ণ · ಹರೇ ಕೃಷ್ಣ</div></div>';
  view.innerHTML=h;
  $('#fsr').oninput=function(){fs=+this.value;$('#fsv').textContent=fs;sv('fs',fs);applyLook();};
};

// ---------- menus ----------
function closeMenus(){$('#menu').classList.add('hidden');}
$('#btnMenu').onclick=function(e){
  e.stopPropagation(); var m=$('#menu');
  if(!m.classList.contains('hidden')){closeMenus();return;}
  m.innerHTML=[['theme', theme==='dark'?'☀️  '+U('Light mode'):'🌙  '+U('Dark mode')],['settings','Aa  '+U('Text size & theme')],['search','🔍  '+U('Search')],['modules','📖  '+U('Module index')],['bookmarks','🔖  '+U('Bookmarks & notes')],['stats','📊  '+U('Statistics')],['shareapp','📤  '+U('Share app')],['about','ℹ️  '+U('About & credits')]]
    .map(function(i){return '<button data-mi="'+i[0]+'">'+i[1]+'</button>';}).join('');
  m.classList.remove('hidden');
};
$('#btnSearch').onclick=function(){go({v:'search',a:{}});};
$('#btnBack').onclick=function(){back();};
$('#btnRead').onclick=function(){ ttsUsed(); if(TT.on) ttsStop(); else ttsStart(); };
$('#returnPill').onclick=function(){back();};

function sheet(id,ns){
  ns=ns||''; var m=ns==='qa'?QA().byId[id]:ns==='tk'?D('tk').m.msgs[id]:ns==='tr'?D('tr').m.msgs[id]:D().m.msgs[id], bm=ld('bm.'+lang+ns,[]), hl=ld('hl.'+lang+ns,[]), notes=ld('notes.'+lang+ns,{});
  var s=$('#sheet');
  s.innerHTML='<div class="in"><div class="hd">'+esc(m.d||'')+'</div>'+
    '<button data-act="bm">'+(bm.indexOf(+id)>=0?'🔖  Remove bookmark':'🔖  Bookmark')+'</button>'+
    '<button data-act="hl">'+(hl.indexOf(+id)>=0?'🖍  Remove highlight':'🖍  Highlight')+'</button>'+
    '<button data-act="note">📝  '+(notes[id]?'Edit note':'Add note')+'</button>'+
    '<button data-act="read">🔊  Read aloud from here</button>'+
    '<button data-act="copy">📋  Copy text</button>'+
    '<button data-act="share">📤  Share</button>'+
    '<button data-act="close">Cancel</button></div>';
  s.classList.remove('hidden');
  s.onclick=function(e){
    var b=e.target.closest('button'); if(!b&&e.target!==s) return; var act=b?b.dataset.act:'close';
    var txt=plain(m.h||'').trim(); var ch=ns==='qa'?null:chapterFor(id,ns==='tk'?'tk':ns==='tr'?'tr':'m'); if(ns==='qa'&&m.qn) txt='Soulful Japa Q&A · Question '+m.qn+'\n\n'+txt;
    if(act==='bm'||act==='hl'){var k=act+'.'+lang+ns, arr=ld(k,[]), i=arr.indexOf(+id); if(i>=0)arr.splice(i,1);else arr.push(+id); sv(k,arr); toast(i>=0?'Removed':(act==='bm'?'Bookmarked':'Highlighted'));}
    if(act==='note'){var n=prompt('Note for this post',notes[id]||''); if(n!==null){if(n.trim())notes[id]=n.trim();else delete notes[id]; sv('notes.'+lang+ns,notes);}}
    if(act==='read'){ ttsUsed(); s.classList.add('hidden'); ttsStart(document.getElementById('m'+id)); return; }
    if(act==='copy') copy(txt);
    if(act==='share') share((ch?chLabel(ch.ch)+'\n\n':'')+txt+CREDIT);
    s.classList.add('hidden');
    if(act!=='copy'&&act!=='share'&&act!=='close'){var el=document.getElementById('m'+id); if(el) el.outerHTML=msgHTML(id,m,cur&&cur.a&&cur.a.term,ns);}
  };
}

// ---------- global click handling ----------
document.addEventListener('click',function(e){
  var t=e.target;
  if(!t.closest('#menu')&&!t.closest('#btnMenu')) closeMenus();
  var mi=t.closest('[data-mi]');
  if(mi){var k=mi.dataset.mi; closeMenus();
    if(k==='theme'){theme=theme==='dark'?lastLight:'dark';sv('theme',theme);applyLook();}
    else if(k==='shareapp'){var msg='Soulful Japa T — the complete Soulful Japa modules & Q&A by Sri Madhu Pandit Dasa, fully searchable and offline.'+CREDIT; if(A&&A.shareApk){toast('Preparing app to share…');A.shareApk(msg);} else share('Soulful Japa T — the complete Soulful Japa modules & Q&A by Sri Madhu Pandit Dasa, fully searchable and offline.\n\nOpen on any phone: '+location.href.split('#')[0]+'\niPhone: open in Safari → Share → Add to Home Screen.'+CREDIT);}
    else go({v:k,a:{}});
    return;}
  var jl=t.closest('a.jl');
  if(jl){e.preventDefault(); var bk=(jl.closest('[data-b]')||{dataset:{}}).dataset.b||'m'; var c=chapterFor(jl.dataset.m,bk); if(c) go({v:'ch',a:{id:c.ch.id,mid:c.mid,jump:1,b:bk}}); else toast('That post is not in this group'); return;}
  var xl=t.closest('a.xl, .reader a[href^="http"]');
  if(xl){e.preventDefault(); openExternal(xl.getAttribute('href')); return;}
  var el;
  if((el=t.closest('[data-lang]'))){lang=el.dataset.lang;sv('lang',lang);render(cur,{});return;}
  if((el=t.closest('[data-go]'))){var g=el.dataset.go;
    if(g==='cont'){var l=ld('last.'+lang,null); if(l) go({v:'ch',a:{id:l.ch,scroll:l.scroll}});}
    else go({v:g,a:{}}); return;}
  if((el=t.closest('[data-ch]'))){var target={v:'ch',a:{id:+el.dataset.ch,b:el.dataset.b||(el.closest('[data-b]')||{dataset:{}}).dataset.b||'m'}};
    go(target); return;}
  if((el=t.closest('[data-open]'))){var b2=el.dataset.b||'m'; var c2=chapterFor(el.dataset.open,b2); if(c2) go({v:'ch',a:{id:c2.ch.id,mid:c2.mid,b:b2,term:cur&&cur.v==='search'?cur.terms:null}}); return;}
  if((el=t.closest('[data-more]'))){sheet(el.dataset.more,el.dataset.ns);return;}
  if((el=t.closest('[data-qi]'))){go({v:'qitem',a:{id:+el.dataset.qi,term:cur&&cur.v==='search'?cur.terms:null}});return;}
  if((el=t.closest('[data-qk]'))){cur.a.kind=el.dataset.qk;V.qa(cur.a);return;}
  var ql=t.closest('a.ql'); if(ql){e.preventDefault(); if(QA()&&QA().byId[ql.dataset.q]) go({v:'qitem',a:{id:+ql.dataset.q}}); return;}
  if((el=t.closest('[data-share]'))){share(decodeURIComponent(el.dataset.share)+CREDIT);return;}
  if((el=t.closest('[data-copy]'))){copy(decodeURIComponent(el.dataset.copy));return;}
  if((el=t.closest('[data-showen]'))){sv('showEn',!ld('showEn',false));render(cur,{keepScroll:true});return;}
  if((el=t.closest('[data-latin]'))){sv('latin.'+lang,!ld('latin.'+lang,false));render(cur,{keepScroll:true});return;}
  if((el=t.closest('[data-tts]'))){ttsCmd(el.dataset.tts);return;}
  if((el=t.closest('[data-mdl]'))){var e2=MM[el.dataset.mdl]; var base=window.SJ_MEDIA_BASE;
    if(!A||!A.download){toast('Downloads work in the Android app');return;}
    if(!base){toast('Media download address not set yet');return;}
    el.textContent='0%'; A.download(base+e2.rel.split('/').map(encodeURIComponent).join('/'),e2.rel); return;}
  if((el=t.closest('[data-mdel]'))){var e3=MM[el.dataset.mdel]; if(A&&A.deleteMedia)A.deleteMedia(e3.rel); var bx=el.closest('.file'); bx.outerHTML=mediaBox(el.dataset.mdel,el.dataset.mdel.replace(/^(?:\w+\/)?(?:video_)?files\/\d+_/,'')); toast('Removed from phone'); return;}
  if((el=t.closest('[data-mopen]'))){if(A&&A.openMedia)A.openMedia(el.dataset.mopen); return;}
  if((el=t.closest('[data-file]'))){var f=el.dataset.file; if(A&&A.openFile)A.openFile(f); else window.open(f); return;}
  if((el=t.closest('[data-img]'))){if(A&&A.openFile)A.openFile(el.dataset.img); return;}
  if((el=t.closest('[data-ext]'))){openExternal(el.dataset.ext);return;}
  if((el=t.closest('[data-scope]'))){cur.a.scope=el.dataset.scope;var q=$('#q').value;cur.a.q=q;V.search(cur.a);return;}
  if((el=t.closest('[data-exact]'))){cur.a.exact=!cur.a.exact;cur.a.q=$('#q').value;V.search(cur.a);return;}
  if((el=t.closest('[data-theme]'))){theme=el.dataset.theme;sv('theme',theme);applyLook();V.settings();return;}
});

go({v:'home',a:{}});
})();
