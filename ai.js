(function(){
"use strict";
var knowledge=window.AYODHYA_KNOWLEDGE||[],state={language:"auto",lastIntent:null,voiceEnabled:true,responseLanguage:"en"},chatSession=0;
var panel=document.getElementById("chatPanel"),welcome=document.getElementById("welcomeState"),messages=document.getElementById("messages");
var form=document.getElementById("chatForm"),input=document.getElementById("messageInput"),sendButton=document.getElementById("sendButton");
var menu=document.getElementById("settingsMenu"),menuButton=document.getElementById("menuButton"),voiceToggle=document.getElementById("voiceToggle");
var speechSupported=!!(window.speechSynthesis&&window.SpeechSynthesisUtterance),activeSpeechButton=null;

function normalize(text){
 return String(text).toLowerCase().replace(/\bsarayu\b/g,"saryu").replace(/[^\w\u0900-\u097f\s]/g," ").replace(/\b(hai|hain|ka|ke|ki|kya|mein|me|batao|bataiye|please|tell|about|where|is|are|how|to|can|i|the)\b/g," ").replace(/\s+/g," ").trim();
}
function detectLanguage(text){
 if(state.language!="auto")return state.language;
 if(/[\u0900-\u097f]/.test(text))return "hi";
 var words=["kahan","kaise","batao","mein","hai","hain","kya","ghumne","pahunche","mandir","saryu","ke","ki"];
 var lower=text.toLowerCase();
 if(words.some(function(w){return new RegExp("\\b"+w+"\\b").test(lower);}))return "hinglish";
 return "en";
}
function score(text,entry){
 var normal=normalize(text),padded=" "+normal+" ",points=0,matchedWords={};
 var terms=(entry.keywords||[]).concat(entry.patterns||[]);
 terms.forEach(function(term){
  var simple=normalize(term),originalWords=term.trim().split(/\s+/);
  if(!simple)return;
  var termWords=simple.split(" ");
  if(normal===simple&&(termWords.length>1||originalWords.length===1)){points=Math.max(points,32);return;}
  if(termWords.length>1&&padded.indexOf(" "+simple+" ")>=0){points=Math.max(points,24+Math.min(termWords.length,4));return;}
  termWords.forEach(function(word){
   if(word.length>=3&&padded.indexOf(" "+word+" ")>=0)matchedWords[word]=true;
  });
 });
 points+=Object.keys(matchedWords).length*2;
 if(state.lastIntent&&state.lastIntent.category===entry.category)points+=1.5;
 return points;
}
function greeting(text){
 var normal=normalize(text);
 var data=[
  {words:["hello","hi","hey","namaste","namaskar","pranaam","good morning","good evening","good afternoon","नमस्ते","राम राम"],answer:{hi:"नमस्ते! 🙏 AyodhyaSarthi AI में आपका स्वागत है। मैं अयोध्या घूमने और उससे जुड़ी जानकारी देने में आपकी मदद कर सकता हूँ।",en:"Namaste! 🙏 Welcome to AyodhyaSarthi AI. I can help you explore Ayodhya and learn about its attractions.",hinglish:"Namaste! 🙏 AyodhyaSarthi AI mein aapka swagat hai. Main Ayodhya ghumne aur uske baare mein jaankari dene mein madad kar sakta hoon."},related:["Ayodhya ke famous temples","Ayodhya 2 din trip plan","Ram Mandir ke baare mein batao"]},
  {words:["thank","thanks","thankyou","dhanyavad","shukriya","धन्यवाद"],answer:{hi:"आपका स्वागत है! 😊 अयोध्या की यात्रा के लिए शुभकामनाएँ।",en:"You're welcome! 😊 Wishing you a wonderful journey to Ayodhya.",hinglish:"Aapka swagat hai! 😊 Ayodhya ki yatra ke liye shubhkamnayein."},related:["Ayodhya travel tips","Best time to visit Ayodhya","Ayodhya 2 din trip plan"]},
  {words:["bye","goodbye","alvida","tata","फिर मिलेंगे","phir milenge"],answer:{hi:"धन्यवाद! अयोध्या की आपकी यात्रा मंगलमय हो। 🙏",en:"Thank you! May your journey to Ayodhya be delightful. 🙏",hinglish:"Dhanyavaad! Ayodhya ki aapki yatra mangalmay ho. 🙏"},related:["Ayodhya ke famous temples","Saryu Aarti kya hai"]},
  {words:["okay","ok","achha","acha","theek","ठीक"],answer:{hi:"ठीक है! मैं अयोध्या यात्रा और पर्यटन के किसी भी प्रश्न में मदद के लिए तैयार हूँ।",en:"Sure! I'm ready to help with Ayodhya travel and tourism questions.",hinglish:"Theek hai! Main Ayodhya travel aur tourism ke sawalon mein help kar sakta hoon."},related:["Ayodhya mein ghumne ki best jagah","Ayodhya ka history batao","How to reach Ayodhya"]}
 ];
 for(var i=0;i<data.length;i++){
  var found=data[i].words.some(function(w){
   w=w.toLowerCase();
   return normal===normalize(w)||normal.indexOf(normalize(w)+" ")===0||normal.endsWith(" "+normalize(w))||normal.indexOf(" "+normalize(w)+" ")>=0;
  });
  if(found)return data[i];
 }
 return null;
}
function fallback(language){
 if(language==="hi")return "माफ़ कीजिए! 😊 इस सवाल का सही जवाब अभी मेरी जानकारी में उपलब्ध नहीं है। मैं मुख्य रूप से Ayodhya और उससे जुड़ी जानकारी देने के लिए बनाया गया हूँ।";
 if(language==="hinglish")return "Maaf kijiye! 😊 Is sawal ka sahi jawab abhi meri knowledge mein available nahi hai. Main mainly Ayodhya aur usse judi jaankari dene ke liye banaya gaya hoon.";
 return "I'm sorry! 😊 I don't currently have a reliable answer to that question. I'm primarily designed to help with Ayodhya-related information.";
}
function findIntent(text){
 var raw=text.toLowerCase();
 if(/cricket|football|latest match|who won|london|stock market|politics|movie/.test(raw))return null;
 if(/\b(weather|temperature|forecast)\b/.test(raw)&&!/\b(summer|winter|monsoon|rainy|rain|garmi|sardi|barish)\b/.test(raw))return null;
 if(/famous temples|popular temples|important temples|temples kaun|famous mandir|mandir kaun/.test(raw)){
  return knowledge.find(function(entry){return entry.id==="famous_temples";})||null;
 }
 if(/hanuman garhi/.test(raw)&&/history|itihaas|purana|ka itihaas|ki history/.test(raw)){
  return knowledge.find(function(entry){return entry.id==="hanuman_garhi_history";})||knowledge.find(function(entry){return entry.id==="hanuman";})||null;
 }
 var ranked=knowledge.map(function(entry){return{entry:entry,score:score(text,entry)};}).sort(function(a,b){return b.score-a.score;});
 return ranked[0]&&ranked[0].score>=8?ranked[0].entry:null;
}
function parts(text){
 return text.split(/\?|\.|;| aur | and /i).map(function(p){return p.trim();}).filter(Boolean);
}
function answer(text){
 var language=detectLanguage(text),g=greeting(text);
 state.responseLanguage=language;
 if(g){state.lastIntent=null;return{text:g.answer[language]||g.answer.hinglish,related:g.related};}
 var realtime=/current (date|time)|what.{0,12}(date|time)|time now|time kya|date kya|aaj (ki )?(date|tarikh)|aaj kya (date|tarikh)|आज.{0,12}(तारीख|तिथि|समय)|अभी.{0,12}(समय|तारीख)|समय क्या|तारीख क्या|कितने बजे/i.test(text);
 if(realtime){
  var now=new Date();
  var date=new Intl.DateTimeFormat(language==="hi"?"hi-IN":"en-IN",{timeZone:"Asia/Kolkata",weekday:"long",year:"numeric",month:"long",day:"numeric"}).format(now);
  var time=new Intl.DateTimeFormat(language==="hi"?"hi-IN":"en-IN",{timeZone:"Asia/Kolkata",hour:"numeric",minute:"2-digit",second:"2-digit",hour12:true}).format(now);
  var wantsDate=/date|tarikh|तारीख|तिथि|today|aaj|आज/i.test(text)||!/time|baje|समय|time now|what time/i.test(text);
  var wantsTime=/time|baje|बजे|समय|time now|what time/i.test(text)||!/date|tarikh|तारीख|तिथि|today|aaj|आज/i.test(text);
  var response;
  if(wantsDate&&wantsTime){
   response=language==="hi"?"अभी अयोध्या में समय "+time+" है। आज की तारीख "+date+" है।":language==="hinglish"?"Ayodhya mein abhi "+time+" ho raha hai. Aaj ki date "+date+" hai.":"The current time in Ayodhya is "+time+". Today's date is "+date+".";
  }else if(wantsTime){
   response=language==="hi"?"अयोध्या में अभी "+time+" है।":language==="hinglish"?"Ayodhya mein abhi "+time+" ho raha hai.":"The current time in Ayodhya is "+time+".";
  }else{
   response=language==="hi"?"अयोध्या में आज की तारीख "+date+" है।":language==="hinglish"?"Ayodhya mein aaj ki date "+date+" hai.":"Today's date in Ayodhya is "+date+".";
  }
  state.lastIntent=null;
  return{text:response,related:["Ayodhya ka best time","Ayodhya today weather","Ram Mandir darshan information"]};
 }
 var intents=[],answers=[],related=[];
 parts(text).forEach(function(part){
  var intent=findIntent(part);
  if(intent&&!intents.some(function(x){return x.id===intent.id;}))intents.push(intent);
 });
 if(!intents.length)return{text:fallback(language),related:["Ayodhya ke famous temples","Ayodhya 2 din trip plan","How to reach Ayodhya"]};
 intents.slice(0,3).forEach(function(intent){
  answers.push(intent.answer[language]||intent.answer.hinglish);
  intent.related.forEach(function(q){if(related.indexOf(q)<0)related.push(q);});
 });
 state.lastIntent=intents[intents.length-1];
 return{text:answers.join("\n\n"),related:related.slice(0,3)};
}
function nowText(){return new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",hour:"numeric",minute:"2-digit"}).format(new Date());}
function copyText(text,button){
 function fallbackCopy(){
  var area=document.createElement("textarea");area.value=text;area.setAttribute("readonly","");area.style.position="fixed";area.style.opacity="0";document.body.appendChild(area);area.select();
  var copied=false;
  try{copied=document.execCommand("copy");}finally{area.remove();}
  if(!copied)throw new Error("The browser did not allow copying to the clipboard.");
  button.title="Copied";
 }
 if(navigator.clipboard&&window.isSecureContext){
  navigator.clipboard.writeText(text).then(function(){button.title="Copied";}).catch(function(error){
   try{fallbackCopy();}catch(fallbackError){button.title="Copy failed";console.error("Could not copy response:",fallbackError||error);}
  });
 }else{
  try{fallbackCopy();}catch(error){button.title="Copy failed";console.error("Could not copy response:",error);}
 }
}
function stopSpeech(){
 if(speechSupported)window.speechSynthesis.cancel();
 activeUtterance=null;
 if(activeSpeechButton){activeSpeechButton.title="Listen to response";activeSpeechButton.setAttribute("aria-label","Listen to response");activeSpeechButton=null;}
}
var activeUtterance=null;
function speakText(text,button,voiceLanguage){
 if(!speechSupported)return;
 if(button&&activeSpeechButton===button&&(window.speechSynthesis.speaking||window.speechSynthesis.pending)){stopSpeech();return;}
 stopSpeech();
 var spokenText=String(text).replace(/\s+/g," ").trim();
 var utterance=new SpeechSynthesisUtterance(spokenText);
 var language=voiceLanguage||state.responseLanguage||detectLanguage(text);
 utterance.lang=language==="hi"?"hi-IN":language==="hinglish"?"hi-IN":"en-IN";
 utterance.rate=1.05;
 utterance.pitch=1.06;
 utterance.volume=1;
 var voices=window.speechSynthesis.getVoices();
 var targetLanguage=utterance.lang.toLowerCase();
 var targetBase=targetLanguage.split("-")[0];
 var compatible=voices.filter(function(voice){return voice.lang.toLowerCase().split(/[-_]/)[0]===targetBase;});
 var feminineName=/female|woman|swara|veena|heera|kalpana|aditi|priya|neerja|sangeeta|raveena|shruti/i;
 var preferred=compatible.sort(function(a,b){
  function voiceScore(voice){
   var normalized=voice.lang.toLowerCase().replace("_","-");
   var female=voice.gender&&String(voice.gender).toLowerCase()==="female";
   var namedFemale=feminineName.test(voice.name+" "+voice.voiceURI);
   return (normalized===targetLanguage?20:0)+(/-in$/.test(normalized)?12:0)+(female||namedFemale?30:0);
  }
  return voiceScore(b)-voiceScore(a);
 })[0];
 if(!preferred){
  preferred=voices.filter(function(voice){return /-in$/i.test(voice.lang.replace("_","-"))&&feminineName.test(voice.name+" "+voice.voiceURI);})[0];
 }
 if(preferred)utterance.voice=preferred;
 activeUtterance=utterance;
 if(button){activeSpeechButton=button;button.title="Stop speaking";button.setAttribute("aria-label","Stop speaking");}
 utterance.onend=function(){if(activeUtterance===utterance)stopSpeech();};
 utterance.onerror=function(){if(activeUtterance===utterance)stopSpeech();};
 window.speechSynthesis.speak(utterance);
}
function appendUser(text){
 var row=document.createElement("div");row.className="message-row user";
 row.innerHTML='<div class="bubble"><div class="bubble-text"></div><div class="bubble-meta">'+nowText()+'</div></div><div class="avatar user" aria-hidden="true">YOU</div>';
 row.querySelector(".bubble-text").textContent=text;
 messages.appendChild(row);
}
function appendTyping(){
 var row=document.createElement("div");row.className="message-row ai";row.id="typingRow";
 row.innerHTML='<div class="avatar ai" aria-hidden="true">AS</div><div class="bubble"><div class="typing" aria-label="AyodhyaSarthi AI is typing"><i></i><i></i><i></i></div></div>';
 messages.appendChild(row);
}
function appendAI(text,related){
 var typing=document.getElementById("typingRow");if(typing)typing.remove();
 var row=document.createElement("div");row.className="message-row ai";
 var voiceLanguage=state.responseLanguage||detectLanguage(text);
 row.innerHTML='<div class="avatar ai" aria-hidden="true">AS</div><div class="bubble"><div class="bubble-text"></div><div class="bubble-meta"><span>'+nowText()+'</span><button class="speak-btn" type="button" title="Listen to response" aria-label="Listen to response"><svg viewBox="0 0 24 24"><path d="M4 10v4h4l5 4V6l-5 4H4z"/><path d="M16 9a5 5 0 0 1 0 6M18.5 6.5a9 9 0 0 1 0 11"/></svg></button><button class="copy-btn" type="button" title="Copy response" aria-label="Copy response"><svg viewBox="0 0 24 24"><rect x="8" y="8" width="11" height="11" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg></button></div></div>';
 row.querySelector(".bubble-text").textContent=text;
 var speakButton=row.querySelector(".speak-btn");
 speakButton.disabled=!speechSupported;
 if(!speechSupported){speakButton.title="Speech playback is not supported in this browser";speakButton.setAttribute("aria-label",speakButton.title);}
 speakButton.addEventListener("click",function(){speakText(text,speakButton,voiceLanguage);});
 row.querySelector(".copy-btn").addEventListener("click",function(e){copyText(text,e.currentTarget);});
 messages.appendChild(row);
 if(state.voiceEnabled)speakText(text,null,voiceLanguage);
 if(related&&related.length){
  var follow=document.createElement("div");follow.className="followups";
  related.forEach(function(question){var button=document.createElement("button");button.type="button";button.textContent=question;button.addEventListener("click",function(){sendMessage(question);});follow.appendChild(button);});
  messages.appendChild(follow);
 }
}
function scrollBottom(){panel.scrollTop=panel.scrollHeight;}
function sendMessage(text){
 var clean=String(text||"").trim();if(!clean||sendButton.disabled)return;
 var session=chatSession;
 state.responseLanguage=detectLanguage(clean);
 stopSpeech();
 welcome.style.display="none";messages.classList.add("active");appendUser(clean);input.value="";input.style.height="38px";sendButton.disabled=true;appendTyping();scrollBottom();
 window.setTimeout(function(){
  if(session!==chatSession)return;
  var result=answer(clean);appendAI(result.text,result.related);sendButton.disabled=false;scrollBottom();input.focus();
 },520);
}
function clearChat(){
 chatSession++;
 stopSpeech();
 messages.innerHTML="";messages.classList.remove("active");welcome.style.display="";state.lastIntent=null;
 sendButton.disabled=false;input.value="";input.style.height="38px";panel.scrollTop=0;
}
function prevent(e){if(e&&e.preventDefault)e.preventDefault();}
form.addEventListener("submit",function(e){prevent(e);sendMessage(input.value);});
input.addEventListener("keydown",function(e){if(e.key==="Enter"&&!e.shiftKey&&!e.isComposing){prevent(e);sendMessage(input.value);}});
input.addEventListener("input",function(){input.style.height="38px";input.style.height=Math.min(input.scrollHeight,120)+"px";});
document.querySelectorAll("[data-question]").forEach(function(b){b.addEventListener("click",function(){sendMessage(b.dataset.question);});});
document.getElementById("newChatButton").addEventListener("click",clearChat);
document.getElementById("clearButton").addEventListener("click",clearChat);
document.getElementById("brandButton").addEventListener("click",clearChat);
function setSettingsMenuOpen(open){
 menu.classList.toggle("open",open);
 menu.setAttribute("aria-hidden",open?"false":"true");
 menu.inert=!open;
 menuButton.setAttribute("aria-expanded",open?"true":"false");
 menuButton.setAttribute("aria-label",open?"Close settings":"Open settings");
 menuButton.title=open?"Close settings":"Settings";
 if(open){
  menu.querySelector('[role="menuitem"]').focus();
 }else if(menu.contains(document.activeElement)){
  menuButton.focus();
 }
}
menu.addEventListener("keydown",function(e){
 if(e.key==="Escape"){e.preventDefault();setSettingsMenuOpen(false);return;}
 if(e.key!=="ArrowDown"&&e.key!=="ArrowUp"&&e.key!=="Home"&&e.key!=="End")return;
 var items=Array.prototype.slice.call(menu.querySelectorAll('[role="menuitem"],[role="menuitemcheckbox"]:not(:disabled)'));
 if(!items.length)return;
 e.preventDefault();
 var current=items.indexOf(document.activeElement),next;
 if(e.key==="Home")next=0;
 else if(e.key==="End")next=items.length-1;
 else if(e.key==="ArrowDown")next=(current+1)%items.length;
 else next=(current-1+items.length)%items.length;
 items[next].focus();
});
menuButton.addEventListener("click",function(e){e.stopPropagation();setSettingsMenuOpen(!menu.classList.contains("open"));});
document.addEventListener("click",function(e){if(!menu.contains(e.target)&&e.target!==menuButton)setSettingsMenuOpen(false);});
document.querySelectorAll("[data-language]").forEach(function(button){button.addEventListener("click",function(){state.language=button.dataset.language;document.querySelectorAll("[data-language]").forEach(function(item){item.querySelector("i").textContent=item===button?"✓":"";});setSettingsMenuOpen(false);});});
if(!speechSupported){voiceToggle.disabled=true;voiceToggle.setAttribute("aria-checked","false");voiceToggle.querySelector("i").textContent="Unavailable";}
voiceToggle.addEventListener("click",function(){
 if(!speechSupported)return;
 state.voiceEnabled=!state.voiceEnabled;
 voiceToggle.setAttribute("aria-checked",state.voiceEnabled?"true":"false");
 voiceToggle.querySelector("i").textContent=state.voiceEnabled?"On":"Off";
 if(!state.voiceEnabled)stopSpeech();
});

var liveClock=document.getElementById("liveClock");
function updateLiveClock(){
 if(!liveClock)return;
 var now=new Date();
 var time=new Intl.DateTimeFormat("en-IN",{timeZone:"Asia/Kolkata",hour:"numeric",minute:"2-digit",second:"2-digit",hour12:true}).format(now);
 liveClock.textContent="Live • "+time+" IST";
}
updateLiveClock();
window.setInterval(updateLiveClock,1000);
})();