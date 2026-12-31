(() => {
const API = "https://api.santoshkafle.com.np/api";
const categoriesEl=document.getElementById("ward-categories");
const recordsEl=document.getElementById("ward-records");
const totalEl=document.getElementById("ward-total");
const toleEl=document.getElementById("ward-toles");
const statusEl=document.getElementById("ward-status");
const searchEl=document.getElementById("ward-search");
let categories=[],records=[],activeCategory="";
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
function renderCategories(summary){
const overview='<button class="ward-cat '+(activeCategory==="__overview"?'selected':'')+'" data-category="__overview"><span class="ward-icon">🏛️</span><strong>वडा परिचय</strong><small>Ward 8 · आधारभूत तथ्याङ्क</small></button>';
categoriesEl.innerHTML=overview+summary.categories.map(c=>'<button class="ward-cat '+(activeCategory===c.slug?'selected':'')+'" data-category="'+esc(c.slug)+'"><span class="ward-icon">'+esc(c.icon||"📌")+'</span><strong>'+esc(c.name_ne)+'</strong><small>'+esc(c.count)+' verified records</small></button>').join("");
categoriesEl.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{activeCategory=activeCategory===b.dataset.category?"":b.dataset.category;renderCategories(summary);renderRecords();}));
}
function renderRecords(){
const toolbar=document.getElementById("ward-toolbar");
const term=(searchEl.value||"").trim().toLowerCase();
if(!activeCategory){recordsEl.innerHTML="";toolbar.classList.remove("open");return;}
if(activeCategory==="__overview"){
toolbar.classList.remove("open");
recordsEl.innerHTML='<section class="ward-record ward-overview"><div class="ward-record-top"><span>DEVDAHA MUNICIPALITY</span><span>WARD NO. 8</span></div><h3>वडा नं. ८ — आधारभूत परिचय</h3><div class="ward-stats"><div class="ward-stat"><strong>4,298</strong><span>जनसङ्ख्या (२०२१)</span></div><div class="ward-stat"><strong>3.87 km²</strong><span>क्षेत्रफल</span></div><div class="ward-stat"><strong>1,111</strong><span>प्रति वर्ग कि.मि. जनघनत्व</span></div><div class="ward-stat"><strong>5,080,108</strong><span>वडा कोड</span></div></div><p><strong>लिङ्गअनुसार जनसङ्ख्या:</strong> पुरुष 2,038 · महिला 2,260</p><p><strong>२०११ को जनसङ्ख्या:</strong> 3,929 (२०२१ मा करिब ९% वृद्धि)</p><p><strong>स्थापना/समायोजन:</strong> २०१७ मा देवदहको तत्कालीन वडा नं. ९ बाट गठन।</p><small>जनसङ्ख्या सम्बन्धी तथ्याङ्क: २०११ र २०२१ का उपलब्ध विवरण। अन्य तथ्याङ्क प्रयोगकर्ताले उपलब्ध गराएको विवरणअनुसार।</small></section>';
return;
}
const shown=records.filter(r=>r.category_slug===activeCategory&&(!term||[r.title,r.description,r.address,r.tole_name,r.category_name].join(" ").toLowerCase().includes(term)));
toolbar.classList.add("open");
recordsEl.innerHTML=shown.length?shown.map(r=>'<article class="ward-record"><div class="ward-record-top"><span>'+esc(r.category_name)+'</span>'+(r.tole_name?'<span>'+esc(r.tole_name)+'</span>':'')+'</div><h3>'+esc(r.title)+'</h3>'+(r.description?'<p>'+esc(r.description)+'</p>':'')+(r.address?'<p class="ward-meta">📍 '+esc(r.address)+'</p>':'')+(r.reference_year?'<small>Reference: '+esc(r.reference_year)+'</small>':'')+(r.source?'<small>Source: '+esc(r.source)+'</small>':'')+'</article>').join(""):'<div class="ward-empty"><strong>अहिलेसम्म प्रमाणित विवरण प्रकाशित गरिएको छैन।</strong><p>नयाँ विवरण Admin Dashboard बाट थपिएपछि यहाँ स्वतः देखिनेछ।</p></div>';
}
async function init(){
try{
const [s,c,t,r]=await Promise.all([fetch(API+"/summary"),fetch(API+"/categories"),fetch(API+"/toles"),fetch(API+"/records")]);
if(!s.ok||!c.ok||!t.ok||!r.ok)throw new Error("API unavailable");
const summary=await s.json();categories=(await c.json()).categories;records=(await r.json()).records;
totalEl.textContent=summary.totalRecords;toleEl.textContent="17";
renderCategories(summary);renderRecords();
statusEl.textContent="Live data connected · Counts include verified records only.";
}catch(e){statusEl.textContent="Ward database is being connected. Please check again shortly.";categoriesEl.innerHTML="";recordsEl.innerHTML='<div class="ward-empty">वडा प्रोफाइलको तथ्याङ्क जडान प्रक्रियामा छ।</div>';}
}
searchEl.addEventListener("input",renderRecords);init();
})();