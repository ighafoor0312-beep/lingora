// Certificate drawing, shared: build.py puts it into the app page and copies it to cert.js for verify.html.
// The approved design (img/cert-a1.jpg, sample details erased) with the real details on top.
// Medal colour by score: silver < 80 %, gold 80–94 % (the picture's own), navy ≥ 95 %.
const LGCERT=(()=>{const E=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])),MEDAL={Completed:'img/medal-silver.png',Excellence:'img/medal-navy.png'};
const CSS=`/* certificate: the approved picture (1176 × 832) with the learner's details placed on top; positions are % of the picture */
.lc{position:relative;container-type:inline-size;aspect-ratio:1176/832;overflow:hidden;color:#14294a;text-align:center;border-radius:4px;box-shadow:0 4px 20px #0003;background:#f7f6f1;-webkit-print-color-adjust:exact;print-color-adjust:exact}
.lc>*{position:absolute}.lcbg{inset:0;width:100%;height:100%;display:block}
.lcname{left:8%;right:8%;top:42.6%;height:11.6%;display:flex;align-items:center;justify-content:center;font:400 7cqw/1 "Alex Brush",cursive;white-space:nowrap}
.lcname.lcyr{font:italic 400 5.4cqw/1 Georgia,"Times New Roman",serif}
.lcv{top:72.9%;width:19%;transform:translateX(-50%);font:500 1.45cqw/1.4 Inter,sans-serif;white-space:nowrap}.lcdate{left:40%}.lcscore{left:59.7%}.lcid{left:79.4%;width:21%;font-size:1.3cqw}
.lcsign{left:10%;width:21.5%;top:80.6%;font:400 3.1cqw/1.3 "Alex Brush",cursive}
.lcsl{left:9%;width:23.5%;top:87.7%;font:500 1.05cqw/1.3 Inter,sans-serif}.lcsl2{left:9%;width:23.5%;top:90.1%;font:400 .9cqw/1.3 Inter,sans-serif;color:#4a5a69}
.lcmedal{left:45.32%;top:80.05%;width:9.354%;aspect-ratio:1;display:block}
.lcqr{left:79.08%;top:81.4%;width:5.6%;transform:translateX(-50%)}.lcqr svg,.lcqr .ph{width:100%;height:auto;aspect-ratio:1;display:block}
.lcvf{left:79.1%;top:89.5%;width:30%;transform:translateX(-50%);font:400 .85cqw/1.3 Inter,sans-serif;color:#4a5a69;overflow-wrap:anywhere}
.lcnote{left:0;right:0;top:93.3%;font:400 .78cqw/1.3 Inter,sans-serif;color:#5a6875}
@media print{#print.cert .lc{box-shadow:none;border-radius:0;width:297mm;height:210mm;aspect-ratio:auto}}
.czw{container-type:inline-size;width:100%;max-width:760px;margin:12px auto}
.lcrev{left:0;right:0;top:38%;font:700 7cqw/1 Inter,sans-serif;letter-spacing:.6cqw;color:#c0392b55;transform:rotate(-14deg);pointer-events:none}
`;let added=false;
function doc(c,v,qr){if(!added&&document.head){const s=document.createElement('style');s.textContent=CSS;document.head.append(s);added=true}
 const vs=String(v).replace(/^https?:\/\//,''),cyr=/[\u0400-\u04FF]/.test(c.name);
 return `<div class="czw"><div class="lc"><img class="lcbg" src="img/cert-a1.jpg" alt="">
 <div class="lcname${cyr?' lcyr':''}" lang="${cyr?'kk':'en'}">${E(c.name)}</div>
 <div class="lcv lcdate">${E(c.date)}</div><div class="lcv lcscore">${E(c.avg)}%</div><div class="lcv lcid">ID ${E(c.id)}</div>
 <div class="lcsign">Lingora</div><div class="lcsl">Lingora · English A1, Lessons 1–${E(c.lessons)}</div><div class="lcsl2">Issued in the Lingora app</div>
 ${MEDAL[c.level]?`<img class="lcmedal" src="${MEDAL[c.level]}" alt="${E(c.level)} medal">`:`<span class="lcmedal" role="img" aria-label="${E(c.level)} medal"></span>`}
 <div class="lcqr">${qr||'<div class="ph"></div>'}</div><div class="lcvf">Verify online: ${E(vs)}</div>
 <div class="lcnote">Lingora қолданбасында оқығанын растайды. Ресми тіл сертификаты емес (CEFR, IELTS).</div>
 ${c.status==='revoked'?'<div class="lcrev" lang="en">REVOKED</div>':''}</div></div>`}
return{doc}})();
