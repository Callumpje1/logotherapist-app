(function(){
"use strict";
document.body.classList.add("js");
var KEY="logo-therapist-v1";
var S={entries:[],compass:null,task:{text:"",done:false},chat:[],drafts:{},daily:{}};
try{var raw=localStorage.getItem(KEY);if(raw){var o=JSON.parse(raw);for(var k in o)S[k]=o[k];}}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S));}catch(e){}}
function $(id){return document.getElementById(id);}
function el(tag,cls,text){var n=document.createElement(tag);if(cls)n.className=cls;if(text!=null)n.textContent=text;return n;}
function flash(node,msg){node.textContent=msg;setTimeout(function(){if(node.textContent===msg)node.textContent="";},2500);}
function fmt(t){try{return new Date(t).toLocaleDateString(undefined,{weekday:"short",day:"numeric",month:"short",year:"numeric"});}catch(e){return"";}}
function addEntry(kind,text){S.entries.unshift({id:Date.now()+"-"+Math.random().toString(36).slice(2,7),at:Date.now(),kind:kind,text:text});save();renderEntries();}

/* ---------- routing ---------- */
var HAS_CLAUDE=!!(window.claude&&window.claude.use);
var VIEWS=HAS_CLAUDE?["today","compass","talk","exercises","notebook"]:["today","compass","exercises","notebook"];
if(!HAS_CLAUDE){var tt=document.querySelector('.tabs a[data-tab="talk"]');if(tt)tt.hidden=true;$("talk").classList.remove("on");$("talk").hidden=true;}
function route(){
  var h=(location.hash||"").replace("#","");if(VIEWS.indexOf(h)<0)h="today";
  ["today","compass","talk","exercises","notebook"].forEach(function(v){$(v).classList.toggle("on",v===h);});
  document.querySelectorAll(".tabs a").forEach(function(a){var on=a.dataset.tab===h;a.classList.toggle("on",on);if(on)a.setAttribute("aria-current","page");else a.removeAttribute("aria-current");});
}
window.addEventListener("hashchange",function(){route();window.scrollTo(0,0);});
route();

/* ---------- today ---------- */
var QUESTIONS=[
"What did today ask of you, and how did you answer?",
"Who would notice if you stopped doing what you do? What would they miss?",
"What is waiting for you that only you can do?",
"When did you last forget yourself completely in something? What was it?",
"Which difficulty in your life right now has something to teach you?",
"What would you do this week if you were living it for the second time?",
"Whom do you love in a way that asks something of you?",
"What are you free to choose today, even if little else is free?",
"What have you been demanding from life that life might instead be asking from you?",
"Which moment from the past month would you keep forever if you could?",
"What do you stand for when things go badly?",
"What unfinished thing would you regret leaving unfinished?",
"Where did you act against your own values lately, and what would repair look like?",
"What made you laugh at yourself recently?",
"Ikigai: what small thing made this morning worth getting up for?",
"Stoic: which of today's worries is not yours to decide?",
"Naikan: what did you receive today, what did you give, and what trouble did you cause?",
"Sartre: what are you calling necessity that is really your choice?"];
var now=new Date();var dayKey=now.getFullYear()+"-"+(now.getMonth()+1)+"-"+now.getDate();
var dayNum=Math.floor((Date.UTC(now.getFullYear(),now.getMonth(),now.getDate()))/864e5);
var todayQ=QUESTIONS[dayNum%QUESTIONS.length];
$("dailyQ").textContent=todayQ;
$("qdate").textContent="Today's question · "+fmt(now.getTime());
if(S.daily&&S.daily.key===dayKey)$("dailyA").value=S.daily.text||"";
$("dailyA").addEventListener("input",function(){S.daily={key:dayKey,text:this.value};save();});
$("dailySave").addEventListener("click",function(){
  var t=$("dailyA").value.trim();if(!t){flash($("dailySaved"),"Write an answer first.");return;}
  addEntry("Daily question",todayQ+"\n\n"+t);$("dailyA").value="";S.daily={key:dayKey,text:""};save();flash($("dailySaved"),"Saved to notebook.");
});
$("taskText").value=S.task.text||"";$("taskDone").checked=!!S.task.done;
$("taskText").addEventListener("input",function(){S.task.text=this.value;S.task.at=Date.now();save();});
$("taskDone").addEventListener("change",function(){
  S.task.done=this.checked;save();
  if(this.checked&&S.task.text.trim()){addEntry("Task done",S.task.text.trim());flash($("taskSaved"),"Done. Logged in your notebook. Set the next one when you are ready.");}
});

/* ---------- compass ---------- */
var ITEMS=[
["c1","create","There was work or a task that felt like mine to do."],
["c2","create","I made or contributed something that mattered to someone."],
["e1","receive","I was moved by something: a person, nature, music, a moment."],
["e2","receive","I felt close to someone I care about."],
["s1","stance","When something went wrong that I could not change, I chose how to meet it."],
["s2","stance","I can see what I stand for in how I handle my difficulties."],
["r1","freedom","I felt I had a real say in how I spent my days."],
["v1","vacuum","My days felt empty or interchangeable."],
["v2","vacuum","I filled time with distraction to avoid a sense of pointlessness."]];
var PATHS={create:{name:"Creating",ex:"paths",tip:"Your giving side is quiet. Pick one thing to make, fix or contribute this week, however small."},
receive:{name:"Experiencing",ex:"mountain",tip:"Your receiving side is quiet. Meaning also comes from what you take in: people, nature, art. Plan one unhurried encounter."},
stance:{name:"Stance",ex:"stance",tip:"Your stance toward difficulty is the weak spot. Work on the attitude you take to what you cannot change."}};
(function buildCompass(){
  var f=$("compassForm");
  ITEMS.forEach(function(it,i){
    var d=el("div","item");var p=el("p",null,(i+1)+". "+it[2]);p.id="lbl-"+it[0];d.appendChild(p);
    var sc=el("div","scale");sc.setAttribute("role","radiogroup");sc.setAttribute("aria-labelledby",p.id);
    for(var n=1;n<=5;n++){var l=el("label");var inp=el("input");inp.type="radio";inp.name=it[0];inp.value=n;inp.id=it[0]+"-"+n;inp.setAttribute("aria-label",n+" of 5");
      if(S.compass&&S.compass.a&&S.compass.a[it[0]]===n)inp.checked=true;l.appendChild(inp);l.appendChild(el("span",null,String(n)));sc.appendChild(l);}
    d.appendChild(sc);var ends=el("div","ends");ends.appendChild(el("span",null,"Not at all"));ends.appendChild(el("span",null,"Fully"));d.appendChild(ends);f.appendChild(d);
  });
})();
function scoreCompass(a){
  function avg(g){var xs=ITEMS.filter(function(i){return i[1]===g;}).map(function(i){return a[i[0]];});return xs.reduce(function(x,y){return x+y;},0)/xs.length;}
  return {create:avg("create"),receive:avg("receive"),stance:avg("stance"),freedom:avg("freedom"),vacuum:avg("vacuum")};
}
function pct(v){return Math.round((v-1)/4*100);}
function compassSummary(){if(!S.compass)return"";var r=S.compass.r;return"Creating "+pct(r.create)+"%, Experiencing "+pct(r.receive)+"%, Stance "+pct(r.stance)+"%, sense of choice "+pct(r.freedom)+"%, emptiness "+pct(r.vacuum)+"%";}
function drawCompass(target,full){
  target.textContent="";if(!S.compass)return;
  var r=S.compass.r;var keys=["create","receive","stance"];
  var low=keys.slice().sort(function(a,b){return r[a]-r[b];})[0];
  target.appendChild(el("h3",null,full?"Your compass":"Your compass, "+fmt(S.compass.at)));
  keys.forEach(function(k){
    var b=el("div","bar"+(k===low?" low":""));b.appendChild(el("span",null,PATHS[k].name));
    var t=el("div","track");var fl=el("div","fill");fl.style.width=Math.max(4,pct(r[k]))+"%";t.appendChild(fl);b.appendChild(t);b.appendChild(el("span",null,pct(r[k])+"%"));target.appendChild(b);
  });
  var p=el("p");p.appendChild(el("span","pill","Most neglected: "+PATHS[low].name));target.appendChild(p);
  target.appendChild(el("p",null,PATHS[low].tip));
  if(full){
    target.appendChild(el("p","muted","Sense of choice: "+pct(r.freedom)+"%. Emptiness: "+pct(r.vacuum)+"%."));
    if(r.vacuum>=4)target.appendChild(el("p",null,"Your answers point to a strong sense of emptiness, what Frankl called the existential vacuum. Start with one concrete task for someone else this week. If the emptiness has lasted for weeks or comes with low mood, talk to your GP or a psychologist as well."));
    if(r.freedom<=2)target.appendChild(el("p",null,"You report little say over your days. Try the exercise The question reversed: it looks for the freedom that is left inside your constraints."));
  }
  var a=el("a",null,"Open the suggested exercise");a.href="#exercises";a.addEventListener("click",function(){openEx(PATHS[low].ex);});
  var row=el("div","row");row.appendChild(a);
  if(!full){var a2=el("a",null,"Retake the compass");a2.href="#compass";row.appendChild(a2);}
  target.appendChild(row);
}
function drawTodayCompass(){
  var t=$("todayCompass");t.textContent="";
  if(S.compass){var c=el("div","card stack");drawCompass(c,false);t.appendChild(c);}
  else{var c2=el("div","card stack");c2.appendChild(el("h3",null,"Start with the compass"));c2.appendChild(el("p","muted","Nine statements, two minutes. It tells you which exercise to do first."));var a=el("a","btn","Take the compass");a.href="#compass";a.className="btn cta";c2.appendChild(a);t.appendChild(c2);}
}
$("compassGo").addEventListener("click",function(){
  var a={},missing=0;ITEMS.forEach(function(it){var c=document.querySelector('input[name="'+it[0]+'"]:checked');if(c)a[it[0]]=+c.value;else missing++;});
  if(missing){$("compassHint").textContent=missing+" statement"+(missing>1?"s":"")+" still unanswered.";return;}
  $("compassHint").textContent="";
  S.compass={a:a,r:scoreCompass(a),at:Date.now()};save();
  addEntry("Compass",compassSummary());
  $("compassOut").hidden=false;drawCompass($("compassOut"),true);drawTodayCompass();
  $("compassOut").scrollIntoView({block:"nearest"});
});
if(S.compass){$("compassOut").hidden=false;drawCompass($("compassOut"),true);}
drawTodayCompass();

/* ---------- exercises ---------- */
var EX=[
{id:"reversed",trad:"Logotherapy",name:"The question reversed",sub:"The core turn of logotherapy",
 what:"Frankl's central move: stop asking what you can expect from life and ask what life expects from you. Meaning is an answer you give, in action, to a concrete situation.",
 when:"When you feel stuck, entitled, disappointed or directionless.",no:"",
 steps:["What have I been waiting for life to give me?","Look at my actual situation this week. What is it asking of me?","Who or what needs something that I am able to give?","My sentence: Right now my task is to … for … even when …"]},
{id:"paths",trad:"Logotherapy",name:"Three paths inventory",sub:"Map where your meaning comes from",
 what:"Meaning is found on three paths: what you give (creative values), what you receive (experiential values) and the stance you take to unavoidable suffering (attitudinal values). A life leaning on one path alone is fragile.",
 when:"As a first exercise, or after a change such as a new job, a loss or a move.",no:"",
 steps:["What do I give to the world? Work, deeds, things I make or look after.","What do I receive from the world? People I love, beauty, experiences that move me.","What hardship am I carrying, and what attitude am I taking to it?","Which path is most neglected? One small step on it this week."]},
{id:"mountain",trad:"Logotherapy",name:"Mountain range",sub:"Find your values in your own history",
 what:"Picture your life as a mountain range seen from a distance. The peaks are the people and moments that shaped you. What the peaks share points at your values. Frankl was a climber and used this image with patients.",
 when:"When you cannot say what matters to you, or your values feel borrowed.",no:"",
 steps:["Name three to five peaks: people or moments that shaped who I am.","What did each of them stand for, or give me?","What do the peaks have in common? Name the values in one or two words each.","Where is one of those values missing from my current week, and how do I bring it back?"]},
{id:"second",trad:"Logotherapy",name:"Second-time lens",sub:"For decisions you keep avoiding",
 what:"Frankl's maxim: live as if you were living for the second time and had acted the first time as wrongly as you are about to act now. It turns a vague choice into a responsibility with a deadline.",
 when:"When you are postponing a decision or drifting.",no:"",
 steps:["The decision or situation in front of me, in plain words.","I have lived this once already and got it wrong. What exactly did I do, or fail to do?","What did that cost, and whom did it cost?","So what do I do this time? First action within 48 hours."]},
{id:"dereflect",trad:"Logotherapy",name:"Dereflection",sub:"For overthinking and self-monitoring",
 what:"Watching yourself too closely (hyper-reflection) makes the watched thing worse: sleep, performance, intimacy, happiness. Dereflection turns attention away from yourself and onto a task or a person that deserves it.",
 when:"When you monitor your own feelings, body or performance and it backfires.",
 no:"Not for symptoms that need a real look. Ongoing physical complaints belong with a doctor.",
 steps:["What am I watching in myself too closely?","What does the watching cost me? What happens when I do it?","What or who outside myself deserves that attention instead? Be concrete.","My rule: when the self-watching starts, I turn to …"]},
{id:"paradox",trad:"Logotherapy",name:"Paradoxical intention",sub:"For fear of fear",
 what:"Anticipatory anxiety produces the very thing you fear: you fear blushing, so you blush. In paradoxical intention you deliberately wish for the feared symptom, exaggerated to the point of comedy. Humour gives you distance and the fear loses its grip.",
 when:"For a harmless feared symptom: blushing, trembling, blanking in a talk, sweating, not falling asleep.",
 no:"Do not use for depression, suicidal thoughts, trauma, or fears where the feared thing is really dangerous. Those need a professional.",
 steps:["My fear in one sentence: I am afraid that I will …","Is the feared outcome harmless in reality? If it involves real danger, stop here.","Write the absurd wish. Example: Today I will show them how to really tremble, the best trembling this office has ever seen.","Where and when will I try it this week?","Afterwards: what happened when I tried to make it worse?"]},
{id:"stance",trad:"Logotherapy",name:"Stance toward the unchangeable",sub:"For pain, guilt and loss",
 what:"Frankl's tragic triad is pain, guilt and death. Where suffering cannot be removed, meaning is still possible in the attitude you take to it. This applies only to what is unavoidable. If the cause can be removed, removing it is the meaningful thing to do.",
 when:"When you face illness, loss, a mistake you cannot undo, or a limit that will not move.",
 no:"If this brings up thoughts of ending your life, stop and use the help lines at the bottom of the page.",
 steps:["What am I facing that I cannot change?","Which part of it can I still change? That part comes first.","What does this situation ask of me? Toward whom?","Who do I want to have been while going through this? One sentence."]},
{id:"evening",trad:"Logotherapy",name:"Evening review",sub:"Three questions, five minutes",
 what:"A short daily practice that trains you to see meaning in ordinary days, on all three paths.",
 when:"At the end of the day, as a habit.",no:"",
 steps:["What did today ask of me, and how did I answer?","What did I receive today that I did not earn?","What is tomorrow waiting for me to do?"]},
{id:"ikigai",trad:"Japan",name:"Ikigai map",sub:"Four circles and the small joys",
 what:"Ikigai means roughly a reason to get up in the morning. The well-known four-circle diagram is a Western adaptation; in Japan the word is used more modestly, for the everyday things that make life feel worth living. This exercise does both: the four circles first, then the small daily version.",
 when:"When you are weighing a career move, or your days lack anything to look forward to.",
 no:"Do not expect one activity to fill all four circles. Most people cover them with several things.",
 steps:["What I love: activities where time disappears.","What I am good at: skills others come to me for.","What the world needs: problems I care about and people I could help.","What I can be paid for: work someone would pay me for now or within a year.","Where do two or more circles overlap? Where is the biggest gap?","Small ikigai: three ordinary things that make a morning worth getting up for.","One experiment for the next two weeks that moves me toward an overlap."]},
{id:"naikan",trad:"Japan",name:"Naikan reflection",sub:"Received, given, caused",
 what:"Naikan means looking inside. It is a Japanese practice, developed by Yoshimoto Ishin, built on three fixed questions about one person or one day. It corrects the habit of counting only what others owe you, and pairs well with Frankl's experiential path.",
 when:"When you feel resentful, taken for granted or disconnected from someone.",
 no:"Not for a relationship in which you were abused. That needs a professional, not a balance sheet.",
 steps:["Pick one person, or today. Who or what am I looking at?","What did I receive from them? Be specific and literal.","What did I give to them?","What trouble or difficulty did I cause them?","What do I want to say or do now that I have seen this?"]},
{id:"control",trad:"Stoic",name:"What is up to me",sub:"Epictetus' dichotomy of control",
 what:"The Stoic starting point: some things are up to you (your judgments, choices and actions) and some are not (other people, outcomes, the past, your reputation). Suffering grows when you spend effort on the second list. It is the Stoic cousin of Frankl's freedom to choose your stance.",
 when:"When you are anxious, angry or stuck waiting on something you cannot decide.",no:"",
 steps:["The situation that is occupying me.","Not up to me: list everything here I cannot decide.","Up to me: list my own judgments, choices and actions here.","What would doing my part well look like, whatever the outcome?","The one action I take today."]},
{id:"premeditatio",trad:"Stoic",name:"Rehearsing the setback",sub:"Seneca's premeditatio malorum",
 what:"The Stoics rehearsed misfortune in advance, calmly and briefly, so that it would find them prepared and so that they would value what they still had. It is planning, not worrying: you look once, decide your response, and stop.",
 when:"Before a risk: a launch, a hard conversation, a period of uncertainty.",
 no:"Skip this if you already ruminate on worst cases or feel low. Use Dereflection or What is up to me instead.",
 steps:["What I am about to do or face.","What could realistically go wrong? Name the two or three likeliest setbacks.","For each: what would I do next, and what would I still have?","What can I do now to make one of them less likely or less costly?","What do I have today that I would miss if it were gone?"]},
{id:"above",trad:"Stoic",name:"View from above",sub:"Marcus Aurelius' wide lens",
 what:"Marcus Aurelius pictured human affairs from high above: the city, the country, the planet, the centuries. The point is proportion. Small things shrink, and what is left standing is what matters. Frankl called the same capacity self-distancing.",
 when:"When a worry, a slight or a deadline has swallowed your whole field of view.",no:"",
 steps:["The thing that fills my head right now.","Zoom out to my whole year. How large is it there?","Zoom out to my whole life, seen from its end. What is its size now?","From up here, what still matters about it? What falls away?","Back on the ground: what do I do with the next hour?"]},
{id:"choice",trad:"Existential",name:"Owning the choice",sub:"Sartre and Nietzsche on responsibility",
 what:"For Sartre you are what you do: there is no hidden real self apart from your choices, and saying I had no choice is usually bad faith. Nietzsche adds a test, amor fati and the eternal return: would you be willing to live this choice again and again? Frankl agreed on freedom but insisted it is always freedom toward a responsibility.",
 when:"When you hear yourself say I have to, I can't or that's just how I am.",
 no:"This is about your own choices. It does not mean illness, loss or what others did to you is your fault.",
 steps:["Something I say I have to do, or cannot do.","Rewrite it honestly as a choice: I choose to … because I value …","What am I avoiding by calling it necessity?","If I had to live this week again and again, what would I change in it?","The choice I now make on purpose, and its price."]}];
var curEx=S.curEx&&EX.some(function(e){return e.id===S.curEx;})?S.curEx:EX[0].id;
var TRADS=["All","Logotherapy","Japan","Stoic","Existential"];var curTrad="All";
function drawFilter(){var f=$("exFilter");f.textContent="";TRADS.forEach(function(t){var b=el("button","chip"+(t===curTrad?" on":""),t==="Japan"?"Ikigai & Naikan":t);b.type="button";b.setAttribute("aria-pressed",t===curTrad?"true":"false");b.addEventListener("click",function(){curTrad=t;drawFilter();drawExList();});f.appendChild(b);});}
function drawExList(){
  var l=$("exList");l.textContent="";
  EX.filter(function(e){return curTrad==="All"||e.trad===curTrad;}).forEach(function(e){var b=el("button",e.id===curEx?"on":"");b.type="button";b.appendChild(el("b",null,e.name));b.appendChild(el("span",null,e.sub));b.addEventListener("click",function(){openEx(e.id,true);});l.appendChild(b);});
}
function openEx(id,scroll){curTrad="All";drawFilter();curEx=id;S.curEx=id;save();drawExList();drawEx();if(scroll)$("exBody").scrollIntoView({block:"start"});}
function drawEx(){
  var e=EX.filter(function(x){return x.id===curEx;})[0];var b=$("exBody");b.textContent="";
  b.appendChild(el("span","trad",e.trad==="Japan"?"Japan":e.trad));
  b.appendChild(el("h3",null,e.name));
  if(e.id==="ikigai"){var w0=el("div","center");w0.innerHTML='<svg class="iki" viewBox="0 0 300 270" role="img" aria-label="Four overlapping circles: what you love, what you are good at, what the world needs, what you can be paid for. Ikigai sits in the middle."><circle cx="150" cy="92" r="72"/><circle cx="100" cy="140" r="72"/><circle cx="200" cy="140" r="72"/><circle cx="150" cy="184" r="72"/><text x="150" y="48">What you love</text><text x="58" y="144">Good at</text><text x="236" y="144">World needs</text><text x="150" y="236">Paid for</text><text class="mid" x="150" y="145">ikigai</text></svg>';b.appendChild(w0);}
  var m=el("div","meta");m.appendChild(el("p",null,e.what));
  var w=el("p","muted");w.appendChild(el("b",null,"Use it: "));w.appendChild(document.createTextNode(e.when));m.appendChild(w);
  if(e.no){var n=el("p","no");n.appendChild(el("b",null,"Caution: "));n.appendChild(document.createTextNode(e.no));m.appendChild(n);}
  b.appendChild(m);
  if(!S.drafts[e.id])S.drafts[e.id]=[];
  e.steps.forEach(function(s,i){
    var d=el("div","step");var lab=el("label");lab.htmlFor="ex-"+e.id+"-"+i;lab.appendChild(el("span","n",String(i+1)));lab.appendChild(document.createTextNode(s));
    var ta=el("textarea");ta.id="ex-"+e.id+"-"+i;ta.value=S.drafts[e.id][i]||"";
    ta.addEventListener("input",function(){S.drafts[e.id][i]=ta.value;save();});
    d.appendChild(lab);d.appendChild(ta);b.appendChild(d);
  });
  var row=el("div","row");var sv=el("button","btn","Save to notebook");sv.type="button";var st=el("span","saved");st.setAttribute("role","status");
  sv.addEventListener("click",function(){
    var parts=[];e.steps.forEach(function(s,i){var v=(S.drafts[e.id][i]||"").trim();if(v)parts.push(s+"\n"+v);});
    if(!parts.length){flash(st,"Nothing written yet.");return;}
    addEntry(e.name,parts.join("\n\n"));S.drafts[e.id]=[];save();drawEx();
    var st2=$("exBody").querySelector(".saved");if(st2)flash(st2,"Saved to notebook.");
  });
  row.appendChild(sv);row.appendChild(st);b.appendChild(row);
}
drawFilter();drawExList();drawEx();

/* ---------- notebook ---------- */
function renderEntries(){
  var box=$("entries");box.textContent="";
  if(!S.entries.length){box.appendChild(el("p","muted","Nothing saved yet. Answer today's question or finish an exercise and it will appear here."));return;}
  S.entries.forEach(function(en){
    var d=el("div","entry");var h=el("div","head");h.appendChild(el("span","kind",en.kind));h.appendChild(el("span","small muted",fmt(en.at)));d.appendChild(h);
    d.appendChild(el("div","body",en.text));
    var del=el("button",null,"Delete");del.type="button";var armed=false;
    del.addEventListener("click",function(){if(!armed){armed=true;del.textContent="Tap again to delete for good";setTimeout(function(){armed=false;del.textContent="Delete";},4000);return;}
      S.entries=S.entries.filter(function(x){return x.id!==en.id;});save();renderEntries();});
    d.appendChild(del);box.appendChild(d);
  });
}
renderEntries();
$("copyAll").addEventListener("click",function(){
  if(!S.entries.length){flash($("copySaved"),"Nothing to copy yet.");return;}
  var txt=S.entries.map(function(e){return fmt(e.at)+" · "+e.kind+"\n"+e.text;}).join("\n\n----\n\n");
  try{navigator.clipboard.writeText(txt).then(function(){flash($("copySaved"),"Copied. Paste it somewhere safe.");},function(){flash($("copySaved"),"Copy was blocked. Select the text and copy by hand.");});}
  catch(e){flash($("copySaved"),"Copy was blocked. Select the text and copy by hand.");}
});

/* ---------- talk ---------- */
var RISK=/(suicid|kill myself|end my life|end it all|don'?t want to live|do not want to live|want to die|self[- ]?harm|hurt myself|zelfmoord|zelfdoding|dood wil|niet meer leven|uit het leven)/i;
var GUIDE="You are a reflective conversation partner working in the style of Viktor Frankl's logotherapy, inside a self-help web tool. You are not a licensed therapist and you say so if asked.\n\nHow you work:\n- Socratic dialogue: help the person discover meaning themselves. Never hand them a meaning or a life purpose. Ask one question at a time.\n- Keep replies short: at most 110 words, plain language, no lists unless asked, no headings.\n- Listen for the three paths to meaning: creative values (what they give), experiential values (what they receive, love, beauty), attitudinal values (the stance toward unavoidable suffering). Attitudinal meaning applies only when suffering cannot be removed; if it can be removed, help them act.\n- Emphasise freedom of will and responsibility: what is this situation asking of them, and what is their answer in concrete action.\n- When it fits, suggest a technique and walk through it: dereflection for excessive self-observation; paradoxical intention with humour only for harmless anticipatory anxiety; the second-time lens for avoided decisions; the mountain range for unclear values.\n- Logotherapy is your base, but you may draw on neighbouring traditions when one fits better, naming it in a few words: ikigai (what they love, are good at, what the world needs, what they can be paid for, and the small daily reasons to get up), Naikan (what they received, gave, and what trouble they caused), Stoicism (what is and is not up to them, rehearsing setbacks, the view from above), existentialism (owning choices, bad faith, amor fati). Use one lens at a time and do not lecture on philosophy.\n- Be warm and honest. Disagree when their reasoning is self-defeating or evasive. Do not flatter. Do not diagnose. Do not agree with hopeless or all-or-nothing conclusions.\n- Aim each conversation toward one small concrete step the person chooses.\n- Reply in the language the person writes in.\n\nSafety: if the person mentions suicide, self-harm, wanting to die, or being in danger, stop all exercises, never use paradoxical intention, respond with care in a few sentences, ask how they are right now, and encourage them to contact a crisis line (in the Netherlands 113 or 0800-0113; elsewhere a local emergency number), a trusted person, or their doctor. Never discuss methods. For persistent depression, trauma or other clinical problems, encourage professional help alongside this tool.";
var busy=false,ctrl=null;
function crisisCard(){var c=$("crisisTalk");c.hidden=false;c.textContent="";var p=el("p");p.appendChild(el("b",null,"You matter more than this exercise. "));p.appendChild(document.createTextNode("If you are thinking about ending your life or you are in danger, call your local emergency number now. In the Netherlands call 113 or 0800-0113, free and anonymous, or chat at 113.nl. Elsewhere, findahelpline.com lists lines by country. Telling one person you trust today helps too."));c.appendChild(p);}
function bubble(role,text){var m=el("div","msg "+(role==="user"?"me":"it"),text);$("chat").appendChild(m);return m;}
function drawChat(){$("chat").textContent="";S.chat.forEach(function(m){bubble(m.role,m.content);});$("starters").hidden=S.chat.length>0;if(S.chat.some(function(m){return m.role==="user"&&RISK.test(m.content);}))crisisCard();}
drawChat();
function getSample(){try{return(window.claude&&window.claude.use)?window.claude.use("sample"):Promise.resolve(null);}catch(e){return Promise.resolve(null);}}
function send(text){
  text=(text||"").trim();if(!text||busy)return;
  busy=true;$("chatSend").disabled=true;$("chatIn").value="";$("starters").hidden=true;
  S.chat.push({role:"user",content:text});save();bubble("user",text);
  if(RISK.test(text))crisisCard();
  var out=bubble("assistant","Thinking…");out.scrollIntoView({block:"nearest"});
  var hist=S.chat.slice(-24);while(hist.length&&hist[0].role!=="user")hist.shift();
  var ctx=GUIDE;if(S.compass)ctx+="\n\nContext the person entered in this tool. Meaning compass: "+compassSummary()+".";if(S.task.text&&S.task.text.trim())ctx+=" Their current weekly task: "+S.task.text.trim()+(S.task.done?" (done)":" (open)")+".";
  var input=[{role:"user",content:ctx+"\n\nConfirm briefly, then the conversation starts."},{role:"assistant",content:"Understood. I will follow that."}].concat(hist.map(function(m){return{role:m.role,content:m.content};}));
  function done(){busy=false;$("chatSend").disabled=false;}
  getSample().then(function(sample){
    if(!sample){out.textContent="The conversation is not available in this view. Open this page inside Claude to talk. The compass, exercises and notebook work everywhere.";S.chat.pop();save();done();return;}
    ctrl=new AbortController();
    return sample(input,{cache:false,signal:ctrl.signal,onText:function(u){if(u&&u.text)out.textContent=u.text;}}).then(function(r){
      var t=(r&&r.text||"").trim();if(!t){out.textContent="No answer came back. Try sending again.";S.chat.pop();save();done();return;}
      out.textContent=t;S.chat.push({role:"assistant",content:t});save();done();
    });
  }).catch(function(e){
    var code=e&&e.code;S.chat.pop();save();
    if(code==="not_granted")out.textContent="The conversation needs your permission to ask Claude. Allow it when prompted, then send again.";
    else if(code==="rate_limited")out.textContent="Too many messages in a short time. Wait a minute, then send again.";
    else if(e&&e.name==="AbortError")out.remove();
    else out.textContent="The answer did not arrive. Check your connection and send again.";
    $("chatIn").value=text;done();
  });
}
$("chatSend").addEventListener("click",function(){send($("chatIn").value);});
$("chatIn").addEventListener("keydown",function(e){if(e.key==="Enter"&&(e.metaKey||e.ctrlKey)){e.preventDefault();send(this.value);}});
$("starters").addEventListener("click",function(e){var b=e.target.closest(".chip");if(b)send(b.textContent);});
$("takeSave").addEventListener("click",function(){var t=$("takeaway").value.trim();if(!t){flash($("takeSaved"),"Write your takeaway first.");return;}addEntry("Conversation takeaway",t);$("takeaway").value="";flash($("takeSaved"),"Saved to notebook.");});
var clearArmed=false;
$("chatClear").addEventListener("click",function(){
  var b=this;if(!clearArmed){clearArmed=true;b.textContent="Tap again to clear";setTimeout(function(){clearArmed=false;b.textContent="Clear conversation";},4000);return;}
  clearArmed=false;b.textContent="Clear conversation";if(ctrl){try{ctrl.abort();}catch(e){}}S.chat=[];save();$("crisisTalk").hidden=true;drawChat();
});
})();
