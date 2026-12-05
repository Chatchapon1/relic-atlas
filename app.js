function buildEvidence(name, note) {
 const partial = ["Kensu","Space Drifter"].includes(name);
 const unknown = name === "X";
 const fusion = name === "Vegeto";
 const skillBased = /Arriva \(White Reaper\)|Kameki \(Insanity\)|Etou \(One-Eyed\)|Juzo \(Bloodlust\)|Takizora \(Fallen Owl\)|Albaddy \(Overseer\)|Gol D\. \(Pirate King\)/.test(name);
 const generic = /Greatsword เพิ่มดาเมจ|Staff เสริมดาเมจ|Sword เพิ่มดาเมจทั่วไป|ใช้ Slingshot เมื่อวงเดิม/.test(note);
 const status = unknown ? "ข้อมูลไม่พอ — ยังไม่ควรลงทุน" : fusion ? "ร่างฟิวชัน — ไม่ใช่ช่องอุปกรณ์แยก" : partial ? "เบื้องต้นจากประเภท Damage; ไม่ทราบ Passive" : skillBased ? "วิเคราะห์จากสกิลและแท็กในเกม; ยังไม่ใช่ผลทดสอบเปรียบเทียบ" : generic ? "ชุดมาตรฐานตาม Damage/บทบาท; ยังไม่ยืนยัน Best-in-slot รายตัว" : "คำแนะนำตามบทบาทและข้อมูลที่มี; ยังไม่ใช่ผลทดสอบเปรียบเทียบ";
 return `<p><small>${status} · <a href="https://bloxodes.com/wiki/anime-crusaders-x/relics" target="_blank" rel="noopener noreferrer">ข้อมูล Relic</a> · <a href="https://bloxodes.com/wiki/anime-crusaders-x/traits" target="_blank" rel="noopener noreferrer">ข้อมูล Trait</a></small></p>`;
}

function renderSlot(label, selection, captions = {}) {
 const picks = [selection].flat();
 if (selection === "เว้นช่องได้" || selection === "รอยืนยัน") {
  return `<div class="slot"><div><small>${label}</small><strong>${selection}</strong></div></div>`;
 }
 const items = picks.map((item, index) => {
  const image = item.toLowerCase().replaceAll(" ", "-");
  const advice = captions[item];
  const optional = advice?.optional === true;
  const primary = index === 0 && !optional;
  const status = optional ? "เว้นได้" : primary ? "แนะนำเป็นหลัก" : "เฉพาะบางด่าน";
  const caption = optional ? advice.caption : advice;
  return `<div class="pick"><span class="portrait"><img class="icon" src="assets/relics/${image}.png" alt="">${primary ? '<span class="star" aria-label="แนะนำก่อน">★</span>' : ""}</span><div><strong>${item}</strong><span class="pick-status ${optional ? "optional" : primary ? "primary" : "situational"}">${status}</span>${caption ? `<span class="pick-caption">${caption}</span>` : ""}</div></div>`;
 }).join("");
 return `<div class="slot"><small>${label}</small><div class="picks${picks.length > 1 ? " paired" : ""}">${items}</div></div>`;
}

const tagIcons = new Set(["Blaze","Blossom","Buff","Dark","Farm","Magic","Physical","Tempest","Thunder","Tide","True","Light"]);
function renderUnitDetails(name) {
 const profile = unitProfiles[name] || {};
 const safe = value => String(value ?? "").replace(/[&<>"']/g, ch => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[ch]));
 const abilities = profile.abilities || [];
 const remaining = (profile.skills || []).filter(skill => !abilities.some(([title]) => title === skill));
 return `<details class="unit-details"><summary>สกิลและพาสซีฟของ ${safe(name)}</summary>${profile.rarity ? `<p><b>${safe(profile.rarity)}</b></p>` : ""}<h3>พาสซีฟและความสามารถ</h3>${abilities.length ? `<dl>${abilities.map(([title,note])=>`<dt>${safe(title)}</dt><dd>${safe(note)}</dd>`).join("")}</dl>` : profile.inGameDataUnavailable ? "<p>ยังไม่มีข้อมูลสกิลในเกม</p>" : profile.noPassives ? "<p>ไม่พบพาสซีฟเฉพาะในข้อมูลที่ตรวจสอบ</p>" : "<p>ยังไม่มีคำอธิบายภาษาไทยที่ตรวจสอบได้</p>"}${remaining.length ? `<p><small>สกิลที่ยังรอตรวจสอบคำอธิบาย: ${remaining.map(safe).join(" · ")}</small></p>` : ""}${profile.abilityNote ? `<p><small>${safe(profile.abilityNote)}</small></p>` : ""}${profile.source ? `<small>แหล่งข้อมูล · <a href="${safe(profile.abilitySource || profile.source)}">ข้อมูลสกิล</a></small>` : ""}</details>`;
}

function renderTag(tag) {
 const icon = tagIcons.has(tag) ? `<img class="type-icon" src="assets/types/${tag}.jpg" width="20" height="20" alt="">` : "";
 return `<span class="type-tag" lang="en">${icon}${tag}</span>`;
}

units.sort((first, second) => first[1] - second[1]);

const traitPage = document.documentElement.dataset.guide === "traits";
let active = 0;
const nav=document.querySelector("nav"), query=document.querySelector("#query");
roles.forEach((name,index)=>{
 const button=document.createElement("button");
 button.textContent=name;
 button.onclick=()=>{active=index;catalogPage=0;render()};
 nav.insertBefore(button,query);
});
const library = document.documentElement.dataset.guide === "library";
const profile = document.querySelector("#profile");
const tierFilter = document.querySelector("#tier-filter");
const PAGE_SIZE = 30;
let catalogPage = 0;
const tierMembership = name => clowdyTier.sections.filter(group => group.names.includes(name));
tierFilter?.addEventListener("change", () => { active = 0; catalogPage = 0; render(); });
const pageControls = document.querySelector("#catalog-pages");
pageControls?.addEventListener("click", event => {
 const control = event.target.closest("[data-page]");
 if (!control) return;
 catalogPage = Number(control.dataset.page);
 render();
 document.querySelector("#count").scrollIntoView({block:"start",behavior:"instant"});
});

function renderUnitTile(unit, rank = null) {
 const [name, , , , , tags] = unit;
 const form = name.match(/^(.*?) \((.+)\)$/);
 return `<button class="unit-tile" data-unit="${name}" aria-label="${name}" aria-haspopup="dialog">
  <span class="tile-art">${rank === null ? "" : `<span class="tier-rank">#${rank}</span>`}${unitPortrait(name)}</span>
  <span class="tile-copy"><strong>${form ? form[1] : name}</strong>${form ? `<span class="form-name">${form[2]}</span>` : ""}</span>
  <span class="tile-types">${tags.filter(tag=>tagIcons.has(tag)).map(tag=>`<img loading="lazy" decoding="async" width="17" height="17" src="assets/types/${tag}.jpg" alt="${tag}" title="${tag}">`).join("")}</span>
 </button>`;
}
function renderLibrary(matches) {
 return roles.slice(1).map((role, index) => {
  const group = matches.filter(unit => unit[1] === index + 1);
  if (!group.length) return "";
  return `<div class="role-group role-${index+1}"><h2>${role} <small>${group.length}</small></h2><div class="tile-grid">${group.map(unit => renderUnitTile(unit)).join("")}</div></div>`;
 }).join("");
}
function renderTier(matches, selected) {
 const byName = new Map(matches.map(unit => [unit[0],unit]));
 return clowdyTier.sections.filter(group => selected === "meta" || group.id === selected).map(group => {
  const cards = group.names.map((name,index) => byName.has(name) ? renderUnitTile(byName.get(name),index+1) : "").filter(Boolean);
  if (!cards.length) return "";
  return `<div class="role-group tier-group tier-${group.id}"><h2>Meta · ${group.label} <small>${cards.length}/10</small></h2><div class="tile-grid">${cards.join("")}</div></div>`;
 }).join("");
}

if (library) {
 document.querySelector("#cards").addEventListener("click", event => {
  const tile = event.target.closest(".unit-tile");
  if (!tile) return;
  const [name,role,regular,ultimate,note,tags] = units.find(unit => unit[0] === tile.dataset.unit);
  document.querySelector("#profile-content").innerHTML = `<div class="unit">${unitPortrait(name,"",true)}<div><small>${roles[role]}</small><h2 id="profile-title">${name}</h2>${tags.map(renderTag).join(" ")}${tierMembership(name).map(group=>`<span class="meta-tag">Meta · ${group.label}</span>`).join("")}</div></div><div class="profile-body"><div class="gear-panel"><h3>Relics</h3>${renderSlot("RELIC",regular,stageCaptions[name])}${renderSlot("ULTIMATE",ultimate,stageCaptions[name])}<p>${note}</p>${buildEvidence(name,note)}</div><div class="trait-panel"><h3>Trait</h3>${renderTrait(name)}</div>${renderUnitDetails(name)}</div>`;
  const details = profile.querySelector(".unit-details");
  if (details) details.open = true;
  profile.showModal();
  profile.scrollTop = 0;
 });
 profile.addEventListener("click", event => {
  if (event.target !== profile) return;
  const box = profile.getBoundingClientRect();
  if (event.clientX < box.left || event.clientX > box.right || event.clientY < box.top || event.clientY > box.bottom) profile.close();
 });
}
function render(){
 nav.querySelectorAll("button").forEach((button,i)=>button.setAttribute("aria-pressed",String(i===active)));
 const matches=units.filter(([name,role,regular,ultimate,,tags])=>(!tierFilter?.value || tierMembership(name).some(group => tierFilter.value === "meta" || group.id === tierFilter.value)) && (!active || role===active) && (traitPage ? [name,traitGuide[name][0]] : [name,regular,ultimate,traitGuide[name][0],...tags]).join(" ").toLowerCase().includes(query.value.trim().toLowerCase()));
 document.querySelector("#count").textContent=matches.length ? matches.length+" ตัวละคร" : (traitPage ? "ไม่พบตัวละครหรือ Trait ที่ค้นหา" : "ไม่พบตัวละครหรือ Relic ที่ค้นหา");
 if (library) {
  const selected = tierFilter?.value;
  if (selected) {
   document.querySelector("#cards").innerHTML = renderTier(matches, selected);
   if (pageControls) pageControls.innerHTML = "";
   const slots = clowdyTier.sections.filter(group=>selected==="meta"||group.id===selected).reduce((sum,group)=>sum+group.names.filter(name=>matches.some(unit=>unit[0]===name)).length,0);
   document.querySelector("#count").textContent = slots+" ตำแหน่ง · "+matches.length+" ตัวละครไม่ซ้ำ";
  } else {
   const pageCount = Math.max(1,Math.ceil(matches.length/PAGE_SIZE));
   catalogPage = Math.min(catalogPage,pageCount-1);
   const offset = catalogPage*PAGE_SIZE;
   document.querySelector("#cards").innerHTML = renderLibrary(matches.slice(offset,offset+PAGE_SIZE));
   if (matches.length) document.querySelector("#count").textContent = `แสดง ${offset+1}–${Math.min(offset+PAGE_SIZE,matches.length)} จาก ${matches.length} ตัวละคร`;
   if (pageControls) pageControls.innerHTML = pageCount > 1 ? `<button data-page="${catalogPage-1}" ${catalogPage===0?"disabled":""}>ก่อนหน้า</button><span>หน้า ${catalogPage+1} / ${pageCount}</span><button data-page="${catalogPage+1}" ${catalogPage===pageCount-1?"disabled":""}>ถัดไป</button>` : "";
  }
  return;
 }
 document.querySelector("#cards").innerHTML=matches.map(([name,role,regular,ultimate,note,tags])=>{
 const body = traitPage ? renderTrait(name) : `${renderSlot("RELIC",regular,stageCaptions[name])}${renderSlot("ULTIMATE",ultimate,stageCaptions[name])}<p>${note}</p>${buildEvidence(name,note)}`;
 return `<article><div class="unit">${unitPortrait(name)}<div><small>${roles[role]}</small><div class="unit-title"><h2>${name}</h2>${tags.map(renderTag).join("")}</div></div></div><div class="body">${body}${renderUnitDetails(name)}</div></article>`;
 }).join("");
}
query.addEventListener("input",()=>{catalogPage=0;render()});
render();

