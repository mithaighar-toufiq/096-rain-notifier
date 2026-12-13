
"use strict";
var $=function(id){return document.getElementById(id)};
var RKEY="tousi096_rules",LKEY="tousi096_log",SKEY="tousi096_seed";
function esc(s){return String(s).replace(/[&<>"']/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]})}
function hashSeed(str){var h=2166136261;for(var i=0;i<str.length;i++){h^=str.charCodeAt(i);h=Math.imul(h,16777619)}return h>>>0}
function rng(seed){var a=seed;return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function makeForecast(city,dayOffset,scenario){
 var date=new Date();date.setDate(date.getDate()+dayOffset);
 var key=city.toLowerCase().trim()+"|"+date.toISOString().slice(0,10)+"|"+scenario;
 var rand=rng(hashSeed(key));
 var base=rand(); // day's overall wetness
 var hours=[];
 for(var h=0;h<24;h++){
  var diurnal=0.5+0.5*Math.sin((h-6)/24*Math.PI*2); // afternoon bump
  var prob=Math.round(Math.max(0,Math.min(98,(base*0.75+diurnal*0.35+(rand()-0.5)*0.35)*100)));
  var mm=prob<25?0:Math.round((prob/100)*(0.4+rand()*2.6)*10)/10;
  hours.push({hour:h,prob:prob,mm:mm});
 }
 return{city:city,date:date.toISOString().slice(0,10),hours:hours,
  maxProb:Math.max.apply(null,hours.map(function(x){return x.prob})),
  totalMm:Math.round(hours.reduce(function(a,x){return a+x.mm},0)*10)/10};
}
function evaluateRules(forecast,rules){
 var alerts=[];
 rules.forEach(function(r){
  var hits=forecast.hours.filter(function(h){return h.prob>=r.prob||h.mm>=r.mm});
  if(hits.length){
   var first=hits[0];
   alerts.push({rule:r.name,city:forecast.city,date:forecast.date,
    message:"Rain alert ("+r.name+"): "+forecast.city+" "+forecast.date+" — from "+String(first.hour).padStart(2,"0")+":00, probability "+first.prob+"%, expected "+first.mm+" mm. "+hits.length+" hour(s) over threshold. (Simulated notification)"});
  }
 });
 return alerts;
}
function load(k,d){try{var v=JSON.parse(localStorage.getItem(k));return v==null?d:v}catch(e){return d}}
function save(k,v){localStorage.setItem(k,JSON.stringify(v))}
var scenario=load(SKEY,0),current=null;
function renderForecast(){
 var city=$("city").value.trim(),off=parseInt($("dayOffset").value,10);
 if(city.length<2){$("fErr").textContent="Enter a city / place name (2+ characters).";return}
 if(isNaN(off)||off<0||off>6){$("fErr").textContent="Day offset must be between 0 and 6.";return}
 $("fErr").textContent="";
 current=makeForecast(city,off,scenario);
 var bars=current.hours.map(function(h){
  return '<div class="hour'+(h.prob>=60?" hot":"")+'"><div>'+h.prob+'%</div><div class="bar" style="height:'+Math.max(3,h.prob*1.25)+'px"></div><div>'+String(h.hour).padStart(2,"0")+'</div></div>';
 }).join("");
 $("forecastOut").innerHTML="<p><span class='big'>"+current.maxProb+"%</span> peak rain probability · <b>"+current.totalMm+" mm</b> total expected</p>"+
 "<p>Simulated forecast for <b>"+esc(current.city)+"</b> on "+current.date+" (hourly probability; amber = 60%+).</p>"+
 '<div class="hours">'+bars+"</div>"+
 "<p>"+(current.maxProb>=60?"Umbrella weather, on this simulation.":current.maxProb>=35?"Keep an eye on the sky, on this simulation.":"Mostly dry, on this simulation.")+"</p>";
}
function renderRules(){
 var rules=load(RKEY,[]);
 $("rules").innerHTML=rules.length?rules.map(function(r){
  return '<div class="rule"><b>'+esc(r.name)+"</b><br>Alert if probability ≥ "+r.prob+"% OR rain ≥ "+r.mm+' mm/hour<br><button class="alt" data-delrule="'+r.id+'">Delete rule</button></div>';
 }).join(""):'<div class="empty">No rules yet. Add one above — e.g. “Carry umbrella” at 60%.</div>';
 Array.prototype.forEach.call(document.querySelectorAll("[data-delrule]"),function(b){b.onclick=function(){
  save(RKEY,load(RKEY,[]).filter(function(r){return String(r.id)!==b.getAttribute("data-delrule")}));renderRules();
 }});
}
function renderLog(){
 var log=load(LKEY,[]);
 $("log").innerHTML=log.length?log.slice().reverse().map(function(e){
  return '<div class="logItem'+(e.alert?" alert":"")+'"><div style="color:#8fc7e8;font-size:12px">'+esc(e.at)+"</div>"+esc(e.message)+"</div>";
 }).join(""):'<div class="empty">Log is empty. Run a check to see simulated notifications here.</div>';
}
$("forecastBtn").onclick=renderForecast;
$("reshuffleBtn").onclick=function(){scenario++;save(SKEY,scenario);renderForecast();$("checkStatus").textContent="New simulated scenario generated."};
$("addRule").onclick=function(){
 var name=$("rName").value.trim(),prob=parseFloat($("rProb").value),mm=parseFloat($("rMm").value);
 if(name.length<2){$("rErr").textContent="Give the rule a name (2+ characters).";return}
 if(isNaN(prob)||prob<1||prob>100){$("rErr").textContent="Probability threshold must be 1–100%.";return}
 if(isNaN(mm)||mm<0||mm>100){$("rErr").textContent="Rain threshold must be 0–100 mm.";return}
 $("rErr").textContent="";
 var rules=load(RKEY,[]);rules.push({id:Date.now(),name:name,prob:prob,mm:mm});save(RKEY,rules);
 $("rName").value="";renderRules();
};
$("checkBtn").onclick=function(){
 if(!current)renderForecast();
 if(!current){$("checkStatus").textContent="Generate a valid forecast first.";return}
 var rules=load(RKEY,[]);
 if(!rules.length){$("checkStatus").textContent="No rules to check — add a rule first.";return}
 var alerts=evaluateRules(current,rules);
 var log=load(LKEY,[]),now=new Date().toLocaleString();
 if(alerts.length)alerts.forEach(function(a){log.push({at:now,alert:true,message:a.message})});
 else log.push({at:now,alert:false,message:"Check ran for "+current.city+" "+current.date+": no rule triggered (peak "+current.maxProb+"%, "+current.totalMm+" mm). No notification sent — simulated check."});
 save(LKEY,log);renderLog();
 $("checkStatus").textContent=alerts.length?(alerts.length+" simulated notification(s) logged."):"No alerts — check logged.";
};
$("clearLog").onclick=function(){save(LKEY,[]);renderLog()};
if(!load(RKEY,null))save(RKEY,[{id:1,name:"Carry umbrella (sample rule)",prob:60,mm:2}]);
renderForecast();renderRules();renderLog();
window.__tousi096={makeForecast:makeForecast,evaluateRules:evaluateRules,getCurrent:function(){return current}};
