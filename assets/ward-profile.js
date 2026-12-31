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
categoriesEl.innerHTML=summary.categories.map(c=>'<button class="ward-cat '+(activeCategory===c.slug?'selected':'')+'" data-category="'+esc(c.slug)+'"><span class="ward-icon">'+esc(c.icon||"📌")+'</span><strong>'+esc(c.name_ne)+'</strong><small>'+esc(c.count)+' verified records</small></button>').join("");
categoriesEl.querySelectorAll("button").forEach(b=>b.addEventListener("click",()=>{activeCategory=activeCategory===b.dataset.category?"":b.dataset.category;renderCategories(summary);renderRecords();}));
}
function renderRecords(){
const term=(searchEl.value||"").trim().toLowerCase();
const shown=records.filter(r=>(!activeCategory||r.category_slug===activeCategory)&&(!term||[r.title,r.description,r.address,r.tole_name,r.category_name].join(" ").toLowerCase().includes(term)));
if(!activeCategory){recordsEl.innerHTML='<div class="ward-empty"><strong>विवरण हेर्न माथिको कुनै एउटा वर्गमा ट्याप गर्नुहोस्।</strong><p>वर्ग नछानेसम्म अभिलेखका विवरण खुल्ने छैनन्।</p></div>';searchEl.closest(".ward-toolbar").classList.remove("open");return;}searchEl.closest(".ward-toolbar").classList.add("open");recordsEl.innerHTML=shown.length?shown.map(r=>'<article class="ward-record"><div class="ward-record-top"><span>'+esc(r.category_name)+'</span>'+(r.tole_name?'<span>'+esc(r.tole_name)+'</span>':'')+'</div><h3>'+esc(r.title)+'</h3>'+(r.description?'<p>'+esc(r.description)+'</p>':'')+(r.address?'<p class="ward-meta">📍 '+esc(r.address)+'</p>':'')+(r.reference_year?'<small>Reference: '+esc(r.reference_year)+'</small>':'')+(r.source?'<small>Source: '+esc(r.source)+'</small>':'')+'</article>').join(""):'<div class="ward-empty"><strong>अहिलेसम्म प्रमाणित विवरण प्रकाशित गरिएको छैन।</strong><p>नयाँ विवरण Admin Dashboard बाट थपिएपछि यहाँ स्वतः देखिनेछ।</p></div>';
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