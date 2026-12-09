(function(){var R="/sa-a-9f776d07",L="sa-arkiv-demo:sa-a-9f776d07:",OK="UDFØRT.",FEJL="DET LYKKEDES IKKE. GENINDLÆS SIDEN OG PRØV IGEN.";
function st(t){var s=document.querySelector("[data-demo-status]");if(s)s.textContent=t}
document.addEventListener("click",function(e){var b=e.target&&e.target.closest&&e.target.closest("button[data-handling]");if(!b)return;var h=b.getAttribute("data-handling");
var bs=document.querySelectorAll("button[data-handling]");for(var i=0;i<bs.length;i++)bs[i].disabled=true;
fetch(R+"/__mock/demo/"+h,{method:"POST",headers:{"content-type":"application/json"},body:b.getAttribute("data-krop"),cache:"no-store"}).then(function(r){if(!r.ok)throw 0;
if(h==="nulstil"){[localStorage,sessionStorage].forEach(function(l){Object.keys(l).forEach(function(k){if(k.indexOf(L)===0&&!/sw-genindlaest$/.test(k))l.removeItem(k)})})}
st(OK);var f=document.querySelector("iframe[data-demo-app]");if(f)f.contentWindow.location.reload()}).catch(function(){st(FEJL)}).then(function(){for(var i=0;i<bs.length;i++)bs[i].disabled=false})})})();