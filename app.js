
const byId = (id) => document.getElementById(id);

// Assets
const ASSETS = {
  ds_p1: "./assets/ds_p1.png",
  ds_p2: "./assets/ds_p2.png",
  ps_p1: "./assets/ps_p1.png",
  ps_p2: "./assets/ps_p2.png",
};

// Patient fields used by templates
const FIELD_DEFS = {
  ds_p1: [
    ["ptName","Patient Name"],["ptAgeSex","Age/Sex"],["ptId","NID/Hosp#"],["erBed","ER Bed"],["doa","DOA/Time"],["dod","DOD/Time"],
    ["dx","Provisional Dx"],["hopi","HOPI"],
    ["ampleA","Allergies"],["ampleM","Medications"],["ampleP","PMH/PSH"],["ampleL","Last Meal"],["ampleE","Events"],
    ["arrGcs","Arr GCS"],["arrBp","Arr BP"],["arrTemp","Arr Temp"],["arrPulse","Arr Pulse"],["arrSpo2","Arr SpO2"],
    ["disGcs","Dis GCS"],["disBp","Dis BP"],["disTemp","Dis Temp"],["disPulse","Dis Pulse"],["disSpo2","Dis SpO2"],
    ["examArrival","Exam on arrival (big box)"],["examDischarge","Exam on discharge (big box)"],
    ["inv","Investigations"]
  ],
  ds_p2: [
    ["tx","Course/Treatment in ER"],["ref","Referrals/outcome"],["advice","Discharge instructions"],
    ["attDoc","Attending doctors"],["prepBy","Prepared by"],["explName","Explained to - Name"],["explRel","Explained to - Relation"]
  ],
  ps_p1: [
    ["ptName","Patient Name"],["ptAgeSex","Sex/Age (enter e.g. M, 29)"],["ptId","ID number"],["erBed","Bed no"],["doa","Triage date/time (use DOA)"],
    ["dx","Provisional Dx"],["inv","Investigations"],["hopi","Chief complaint / notes"],
    ["ampleA","Allergies"],["ampleM","Medication"],["ampleP","PMH/PSH"],["ampleL","Last meal"],["ampleE","Events"],
    ["examArrival","Clinical exam (big AJCOD box)"],["attDoc","Attending doctor"]
  ],
  ps_p2: [
    ["tx","Review notes / Treatment in ER"],["advice","Discharge medicines/advice"],["dx","Discharge diagnosis"],["attDoc","Discharging doctor"]
  ]
};

// Default mapping (mm). DS is prefilled; PS starts empty and is auto-calibratable.
const DEFAULT_MAP = {
  ds_p1: [
    { id:"ptName",   x:26, y:33.5, w:100, h:6 },
    { id:"ptAgeSex", x:28, y:40.8, w:98,  h:6 },
    { id:"ptId",     x:38, y:48.0, w:88,  h:6 },
    { id:"erBed",    x:142,y:33.5, w:50,  h:6 },
    { id:"doa",      x:145,y:40.8, w:47,  h:6 },
    { id:"dod",      x:145,y:48.0, w:47,  h:6 },
    { id:"dx",       x:52, y:61.5, w:150, h:10 },
    { id:"hopi",     x:18, y:80.0, w:186, h:33 },
    { id:"ampleA",   x:60, y:118.5, w:140, h:5.5 },
    { id:"ampleM",   x:60, y:125.2, w:140, h:5.5 },
    { id:"ampleP",   x:60, y:132.0, w:140, h:5.5 },
    { id:"ampleL",   x:60, y:138.7, w:140, h:5.5 },
    { id:"ampleE",   x:60, y:145.4, w:140, h:5.5 },

    { id:"arrGcs",   x:28, y:163.5, w:75, h:5.5 },
    { id:"arrBp",    x:28, y:169.5, w:75, h:5.5 },
    { id:"arrPulse", x:28, y:175.5, w:75, h:5.5 },
    { id:"arrSpo2",  x:70, y:175.5, w:35, h:5.5 },
    { id:"arrTemp",  x:70, y:169.5, w:35, h:5.5 },

    { id:"disGcs",   x:123,y:163.5, w:75, h:5.5 },
    { id:"disBp",    x:123,y:169.5, w:75, h:5.5 },
    { id:"disPulse", x:123,y:175.5, w:75, h:5.5 },
    { id:"disSpo2",  x:163,y:175.5, w:35, h:5.5 },
    { id:"disTemp",  x:163,y:169.5, w:35, h:5.5 },

    { id:"examArrival",  x:18,  y:187, w:93, h:72 },
    { id:"examDischarge",x:112, y:187, w:93, h:72 },

    { id:"inv",      x:55, y:271.5, w:147, h:10 },

    // Cover + replace A-J-C-O-D label
    { cover:true, x:20, y:181.5, w:85, h:6 },
    { cover:true, x:114,y:181.5, w:85, h:6 },
    { text:"Anemia  •  Jaundice  •  Cyanosis  •  Dehydration  •  Oedema", x:20, y:182.0, w:90, h:6 },
    { text:"Anemia  •  Jaundice  •  Cyanosis  •  Dehydration  •  Oedema", x:114,y:182.0, w:90, h:6 },
  ],
  ds_p2: [
    { id:"tx",       x:20, y:22,  w:185, h:80 },
    { id:"ref",      x:20, y:118, w:185, h:18 },
    { id:"advice",   x:20, y:146, w:185, h:52 },
    { id:"attDoc",   x:58, y:214.5, w:145, h:7 },
    { id:"prepBy",   x:62, y:223.5, w:141, h:7 },
    { id:"explName", x:104,y:238.5, w:98, h:7 },
    { id:"explRel",  x:115,y:248.0, w:87, h:7 },
  ],
  ps_p1: [],
  ps_p2: [],
};

const LS_KEY = "hmh_overlay_map_v1";
const LS_CAL = "hmh_overlay_cal_v1";

function deepClone(x){ return JSON.parse(JSON.stringify(x)); }

function loadMap(){
  try{
    const raw = localStorage.getItem(LS_KEY);
    if(!raw) return deepClone(DEFAULT_MAP);
    const parsed = JSON.parse(raw);
    // Merge with defaults so DS always exists
    const out = deepClone(DEFAULT_MAP);
    for(const k of Object.keys(out)){
      if(Array.isArray(parsed[k])) out[k] = parsed[k];
    }
    return out;
  }catch{
    return deepClone(DEFAULT_MAP);
  }
}
function saveMap(map){
  localStorage.setItem(LS_KEY, JSON.stringify(map));
}

const state = {
  map: loadMap(),
  edits: [] // {tsISO, doctor, note, reason, txEdited}
};

function mm(n){ return `${n}mm`; }
function getVal(id){
  const el = byId(id);
  return el ? (el.value ?? "").trim() : "";
}

// Overlay render
function render(){
  const tpl = byId("templateSelect").value;
  const fontMm = parseFloat(byId("fontMm").value || "3.2");
  const a4 = byId("a4");
  const layer = byId("overlayLayer");

  a4.style.backgroundImage = `url("${ASSETS[tpl]}")`;
  layer.innerHTML = "";

  const items = state.map[tpl] || [];
  for(const item of items){
    if(item.cover){
      const c = document.createElement("div");
      c.className = "cover";
      c.style.left = mm(item.x); c.style.top = mm(item.y);
      c.style.width = mm(item.w); c.style.height = mm(item.h);
      layer.appendChild(c);
      continue;
    }
    const d = document.createElement("div");
    d.className = "ov";
    d.style.left = mm(item.x); d.style.top = mm(item.y);
    d.style.width = mm(item.w); d.style.height = mm(item.h);
    d.style.fontSize = mm(fontMm);
    d.textContent = item.text ? item.text : (item.id ? getVal(item.id) : "");
    layer.appendChild(d);
  }
  renderEdits();
}

function renderEdits(){
  const box = byId("editsLog");
  if(!box) return;
  if(state.edits.length === 0){
    box.textContent = "";
    return;
  }
  const lines = state.edits.map((e, idx)=>{
    const t = new Date(e.tsISO).toLocaleString();
    const s = `${idx+1}) ${t} — ${e.doctor}${e.note ? ` — ${e.note}` : ""}` +
      (e.txEdited ? `\n   Treatment edit reason: ${e.reason}` : "");
    return s;
  });
  box.textContent = lines.join("\n\n");
}

// Timestamped edit modal
function openModal({ requireReason }){
  const modal = byId("modal");
  const reasonWrap = byId("reasonWrap");
  const err = byId("modalErr");
  err.classList.add("hidden"); err.textContent = "";

  byId("modalDoctor").value = "";
  byId("modalNote").value = "";
  byId("modalReason").value = "";

  reasonWrap.classList.toggle("hidden", !requireReason);
  modal.dataset.requireReason = requireReason ? "1" : "0";
  modal.classList.remove("hidden");
  byId("modalDoctor").focus();
}
function closeModal(){ byId("modal").classList.add("hidden"); }
function saveEdit(){
  const requireReason = byId("modal").dataset.requireReason === "1";
  const doctor = byId("modalDoctor").value.trim();
  const note = byId("modalNote").value.trim();
  const reason = byId("modalReason").value.trim();

  const err = byId("modalErr");
  const fail = (msg)=>{ err.textContent = msg; err.classList.remove("hidden"); };

  if(!doctor) return fail("Doctor name/ID is required.");
  if(requireReason && !reason) return fail("Reason is required for Treatment/Plan edits.");

  state.edits.unshift({
    tsISO: new Date().toISOString(),
    doctor, note,
    reason: requireReason ? reason : "",
    txEdited: requireReason
  });
  closeModal();
  renderEdits();
}

// Word export: exports the currently selected template as a .doc (form background will NOT embed in Word reliably)
// This is intended for text editing; print should still be used for perfect overlay.
function exportWord(){
  const tpl = byId("templateSelect").value;
  const items = state.map[tpl] || [];

  const rows = items
    .filter(it => it.id)
    .map(it => `<tr><td style="padding:6px;border:1px solid #ccc;"><b>${it.id}</b></td><td style="padding:6px;border:1px solid #ccc;white-space:pre-wrap;">${escapeHtml(getVal(it.id))}</td></tr>`)
    .join("");

  const html = `
  <html xmlns:o="urn:schemas-microsoft-com:office:office"
        xmlns:w="urn:schemas-microsoft-com:office:word"
        xmlns="http://www.w3.org/TR/REC-html40">
  <head><meta charset="utf-8"><title>ER Sheet Export</title></head>
  <body>
    <h2>HMH ER Export (${tpl})</h2>
    <p>Use this for quick Word edits. For the exact HMH overlay, use <b>Print</b> in the web app.</p>
    <table style="border-collapse:collapse;width:100%;">${rows}</table>
  </body></html>`;

  const blob = new Blob([html], { type: "application/msword" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `HMH_ER_${tpl}_${new Date().toISOString().slice(0,10)}.doc`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
function escapeHtml(s){
  return (s ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;").replaceAll('"',"&quot;");
}

// ===== Calibration mode (automates mapping without coding) =====

const cal = {
  active: false,
  tpl: "ds_p1",
  selectedFieldId: null,
  fontMm: 3.2,
};

function openCal(){
  byId("calPanel").classList.remove("hidden");
  cal.active = true;

  // init template to current
  cal.tpl = byId("templateSelect").value;
  byId("calTemplate").value = cal.tpl;

  buildCalFieldList();
  renderCalCanvas();
}

function closeCal(){
  byId("calPanel").classList.add("hidden");
  cal.active = false;
  cal.selectedFieldId = null;
  // persist map
  saveMap(state.map);
  render();
}

function buildCalFieldList(){
  const tpl = byId("calTemplate").value;
  cal.tpl = tpl;

  const wrap = byId("calFields");
  wrap.innerHTML = "";

  const defs = FIELD_DEFS[tpl] || [];
  for(const [id, label] of defs){
    const btn = document.createElement("button");
    btn.className = "calFieldBtn";
    btn.textContent = `${label}  (${id})`;
    btn.addEventListener("click", ()=>{
      cal.selectedFieldId = id;
      document.querySelectorAll(".calFieldBtn").forEach(b=>b.classList.remove("active"));
      btn.classList.add("active");
    });
    wrap.appendChild(btn);
  }
}

function renderCalCanvas(){
  const tpl = cal.tpl;
  const a4 = byId("calA4");
  const layer = byId("calOverlayLayer");
  a4.style.backgroundImage = `url("${ASSETS[tpl]}")`;
  layer.innerHTML = "";

  // draw current mapping boxes with handles
  const items = state.map[tpl] || [];
  for(const item of items){
    if(!item.id) continue;
    const box = document.createElement("div");
    box.style.position = "absolute";
    box.style.left = mm(item.x); box.style.top = mm(item.y);
    box.style.width = mm(item.w); box.style.height = mm(item.h);
    box.style.outline = "2px dashed rgba(255,255,255,0.55)";
    box.style.borderRadius = "6px";
    box.style.cursor = "move";
    box.title = item.id;

    const tag = document.createElement("div");
    tag.textContent = item.id;
    tag.style.position = "absolute";
    tag.style.left = "0";
    tag.style.top = "-18px";
    tag.style.fontSize = "12px";
    tag.style.color = "#fff";
    tag.style.background = "rgba(0,0,0,0.45)";
    tag.style.padding = "2px 6px";
    tag.style.borderRadius = "8px";
    box.appendChild(tag);

    const handle = document.createElement("div");
    handle.style.position = "absolute";
    handle.style.right = "-6px";
    handle.style.bottom = "-6px";
    handle.style.width = "12px";
    handle.style.height = "12px";
    handle.style.borderRadius = "6px";
    handle.style.background = "#4a78ff";
    handle.style.cursor = "nwse-resize";
    box.appendChild(handle);

    // Drag move
    let dragging = false, resizing=false;
    let startX=0,startY=0,startW=0,startH=0,startLeft=0,startTop=0;
    const mmPerPx = getMmPerPx(a4);

    box.addEventListener("mousedown", (e)=>{
      if(e.target === handle) return; // resizing handled below
      dragging = true;
      startX = e.clientX; startY = e.clientY;
      startLeft = item.x; startTop = item.y;
      e.preventDefault();
    });
    handle.addEventListener("mousedown", (e)=>{
      resizing = true;
      startX = e.clientX; startY = e.clientY;
      startW = item.w; startH = item.h;
      e.stopPropagation();
      e.preventDefault();
    });

    window.addEventListener("mousemove", (e)=>{
      if(!cal.active) return;
      if(dragging){
        const dx = (e.clientX - startX) * mmPerPx;
        const dy = (e.clientY - startY) * mmPerPx;
        item.x = round2(startLeft + dx);
        item.y = round2(startTop + dy);
        box.style.left = mm(item.x);
        box.style.top = mm(item.y);
      }
      if(resizing){
        const dx = (e.clientX - startX) * mmPerPx;
        const dy = (e.clientY - startY) * mmPerPx;
        item.w = Math.max(5, round2(startW + dx));
        item.h = Math.max(5, round2(startH + dy));
        box.style.width = mm(item.w);
        box.style.height = mm(item.h);
      }
    });
    window.addEventListener("mouseup", ()=>{
      if(!cal.active) return;
      dragging = false;
      resizing = false;
    });

    layer.appendChild(box);
  }

  // Click-to-place new field
  a4.addEventListener("click", (e)=>{
    if(!cal.active) return;
    if(!cal.selectedFieldId) return;

    // ignore if clicked on existing box (drag)
    if(e.target !== a4 && e.target.id !== "calOverlayLayer") return;

    const rect = a4.getBoundingClientRect();
    const xPx = e.clientX - rect.left;
    const yPx = e.clientY - rect.top;

    const mmPerPx = getMmPerPx(a4);
    const xMm = round2(xPx * mmPerPx);
    const yMm = round2(yPx * mmPerPx);

    placeField(cal.tpl, cal.selectedFieldId, xMm, yMm);
    renderCalCanvas();
    saveMap(state.map);
  }, { once:false });
}

function getMmPerPx(a4El){
  // A4 is 210mm wide; convert based on current rendered pixel width
  const rect = a4El.getBoundingClientRect();
  return 210 / rect.width;
}

function placeField(tpl, fieldId, xMm, yMm){
  state.map[tpl] = state.map[tpl] || [];

  // If exists, move it
  const existing = state.map[tpl].find(it => it.id === fieldId);
  if(existing){
    existing.x = xMm; existing.y = yMm;
    return;
  }
  state.map[tpl].push({ id: fieldId, x: xMm, y: yMm, w: 60, h: 8 });
}

function exportMapping(){
  const blob = new Blob([JSON.stringify(state.map, null, 2)], { type:"application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "hmh_overlay_mapping.json";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function round2(n){ return Math.round(n*100)/100; }

// Setup
function setup(){
  byId("templateSelect").addEventListener("change", render);
  byId("fontMm").addEventListener("input", render);
  byId("btnPrint").addEventListener("click", ()=>window.print());
  byId("btnExportWord").addEventListener("click", exportWord);

  // Timestamp edits
  byId("btnAddEdit").addEventListener("click", ()=>{
    const isTx = confirm("Is this an edit to Treatment/Plan?\n\nOK = Yes (reason required)\nCancel = No");
    openModal({ requireReason: isTx });
  });
  byId("modalCancel").addEventListener("click", closeModal);
  byId("modalSave").addEventListener("click", saveEdit);
  byId("modal").addEventListener("click", (e)=>{ if(e.target.id === "modal") closeModal(); });

  // Calibration
  byId("btnCalibrate").addEventListener("click", openCal);
  byId("btnCalClose").addEventListener("click", closeCal);
  byId("btnCalExport").addEventListener("click", exportMapping);
  byId("calTemplate").addEventListener("change", ()=>{
    buildCalFieldList();
    renderCalCanvas();
  });

  // Re-render on any form input
  document.addEventListener("input", (e)=>{
    if(e.target && e.target.closest(".formPanel")) render();
  });

  render();
}
setup();
