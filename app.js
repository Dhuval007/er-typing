const byId = (id) => document.getElementById(id);

const ASSETS = {
  ds_p1: "./assets/ds_p1.png",
  ds_p2: "./assets/ds_p2.png",
  ps_p1: "./assets/ps_p1.png",
  ps_p2: "./assets/ps_p2.png",
};

// State: timestamp edits (doctor required; reason only for treatment edits)
const state = { edits: [] };

function mm(n){ return `${n}mm`; }

function getVal(id){
  const el = byId(id);
  return el ? (el.value ?? "").trim() : "";
}

// Coordinate map (mm). Starters; fine-tune if needed per printer.
const MAP = {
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

    // Replace A–J–C–O–D labels on both boxes
    { cover:true, x:20, y:181.5, w:85, h:6 },
    { cover:true, x:114,y:181.5, w:85, h:6 },
    { text:"Anemia • Jaundice • Cyanosis • Dehydration • Oedema", x:20,  y:182.0, w:90, h:6 },
    { text:"Anemia • Jaundice • Cyanosis • Dehydration • Oedema", x:114, y:182.0, w:90, h:6 },
  ],

  ds_p2: [
    { id:"tx",       x:20, y:22,  w:185, h:80 },
    { id:"advice",   x:20, y:146, w:185, h:52 },

    { id:"attDoc",   x:58, y:214.5, w:145, h:7 },
    { id:"prepBy",   x:62, y:223.5, w:141, h:7 },
  ],

  ps_p1: [
    { id:"ptName",   x:30,  y:27.5, w:110, h:6 },
    { id:"ptAgeSex", x:152, y:27.5, w:50,  h:6 },
    { id:"ptId",     x:152, y:33.5, w:50,  h:6 },
    { id:"bedNo",    x:152, y:58.5, w:50,  h:6 },

    { id:"cc",       x:18,  y:118,  w:124, h:86 },

    { id:"ampleA",   x:150, y:118,  w:55,  h:14 },
    { id:"ampleM",   x:150, y:135,  w:55,  h:24 },
    { id:"ampleP",   x:150, y:163,  w:55,  h:18 },
    { id:"ampleL",   x:150, y:184.5,w:55,  h:10 },
    { id:"ampleE",   x:150, y:197,  w:55,  h:16 },

    { id:"examArrival", x:18,  y:221, w:124, h:55 },
    { id:"inv",         x:145, y:221, w:60,  h:55 },

    { id:"dx",          x:55,  y:281.5,w:150, h:8 },
    { id:"attDoc",      x:58,  y:292.0,w:95,  h:6 },

    { cover:true, x:58, y:214.5, w:55, h:6 },
    { text:"Anemia • Jaundice • Cyanosis • Dehydration • Oedema", x:18, y:214.8, w:124, h:6 },
  ],

  ps_p2: [
    { id:"reviewNotes", x:24,  y:33,  w:120, h:185 },
    { id:"tx",          x:150, y:33,  w:52,  h:185 },

    { id:"advice",      x:18,  y:225, w:187, h:48 },

    { id:"dischargeDx", x:30,  y:276.5,w:95,  h:8 },
    { id:"followUp",    x:140, y:276.5,w:65,  h:8 },

    { id:"dischargeDT", x:160, y:287.5,w:45,  h:6 },
    { id:"attDoc",      x:160, y:293.0,w:45,  h:6 },
  ],
};

async function exportWordForm(){
  const tpl = byId("templateSelect").value;
  const fontMm = parseFloat(byId("fontMm").value || "3.2");

  // Load background image -> base64 for Word portability
  const res = await fetch(ASSETS[tpl]);
  const blob = await res.blob();
  const dataUrl = await new Promise((resolve, reject)=>{
    const r = new FileReader();
    r.onload = ()=>resolve(r.result);
    r.onerror = reject;
    r.readAsDataURL(blob);
  });

  const overlays = (MAP[tpl] || []).map(item=>{
    if(item.cover){
      return `<div style="position:absolute;left:${item.x}mm;top:${item.y}mm;width:${item.w}mm;height:${item.h}mm;background:#fff;"></div>`;
    }
    const txt = item.text ?? (item.id ? (getVal(item.id) || "") : "");
    const safe = String(txt)
      .replaceAll("&","&amp;")
      .replaceAll("<","&lt;")
      .replaceAll(">","&gt;")
      .replaceAll("\n","<br/>");

    return `<div style="
      position:absolute;
      left:${item.x}mm; top:${item.y}mm;
      width:${item.w}mm; height:${item.h}mm;
      font-family: Arial, Helvetica, sans-serif;
      font-size:${fontMm}mm;
      line-height:1.15;
      color:#000;
      overflow:hidden;
    ">${safe}</div>`;
  }).join("");

  const html = `
  <html xmlns:o="urn:schemas-microsoft-com:office:office"
        xmlns:w="urn:schemas-microsoft-com:office:word"
        xmlns="http://www.w3.org/TR/REC-html40">
  <head>
    <meta charset="utf-8" />
    <title>HMH Form</title>
    <style>
      @page { size: A4; margin: 0mm; }
      body { margin:0; }
    </style>
  </head>
  <body>
    <div style="
      position:relative;
      width:210mm;
      height:297mm;
      background-image:url('${dataUrl}');
      background-size:210mm 297mm;
      background-repeat:no-repeat;
    ">
      ${overlays}
    </div>
  </body>
  </html>`;

  const out = new Blob([html], { type: "application/msword" });
  const url = URL.createObjectURL(out);
  const a = document.createElement("a");
  a.href = url;
  a.download = `HMH_${tpl}_${new Date().toISOString().slice(0,10)}.doc`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

function buildVinaviNote(){
  const now = new Date().toLocaleString();
  const name = getVal("ptName");
  const agesex = getVal("ptAgeSex");
  const mrn = getVal("ptId");
  const bed = getVal("erBed");
  const doa = getVal("doa");
  const dod = getVal("dod");

  const hopi = getVal("hopi");
  const cc = getVal("cc");
  const dx = getVal("dx");
  const inv = getVal("inv");
  const tx = getVal("tx");
  const advice = getVal("advice");

  const a = getVal("ampleA");
  const m = getVal("ampleM");
  const p = getVal("ampleP");
  const l = getVal("ampleL");
  const e = getVal("ampleE");

  const anemia = getVal("examAnemia");
  const jaundice = getVal("examJaundice");
  const cyanosis = getVal("examCyanosis");
  const dehydration = getVal("examDehydration");
  const oedema = getVal("examOedema");

  const arr = `GCS ${getVal("arrGcs")||"-"} | BP ${getVal("arrBp")||"-"} | P ${getVal("arrPulse")||"-"} | T ${getVal("arrTemp")||"-"} | SpO2 ${getVal("arrSpo2")||"-"}`;
  const dis = `GCS ${getVal("disGcs")||"-"} | BP ${getVal("disBp")||"-"} | P ${getVal("disPulse")||"-"} | T ${getVal("disTemp")||"-"} | SpO2 ${getVal("disSpo2")||"-"}`;

  const edits = (state.edits || []).map((x, i)=>{
    const t = new Date(x.tsISO).toLocaleString();
    const r = x.txEdited ? ` | Tx reason: ${x.reason}` : "";
    return `${i+1}. ${t} | ${x.doctor}${x.note ? ` | ${x.note}` : ""}${r}`;
  }).join("\n");

  return [
    `ER NOTE (Vinavi)`,
    `Generated: ${now}`,
    `Patient: ${name}${agesex ? ` | ${agesex}` : ""}${mrn ? ` | ID: ${mrn}` : ""}`,
    `${bed ? `ER Bed: ${bed}` : ""}${doa ? ` | DOA: ${doa}` : ""}${dod ? ` | DOD: ${dod}` : ""}`.trim(),
    ``,
    cc ? `Chief Complaint:\n${cc}\n` : ``,
    `HOPI:\n${hopi || "-"}`,
    ``,
    `AMPLE:`,
    `A (Allergies): ${a || "-"}`,
    `M (Medications): ${m || "-"}`,
    `P (PMH/PSH): ${p || "-"}`,
    `L (Last meal): ${l || "-"}`,
    `E (Events): ${e || "-"}`,
    ``,
    `EXAM (AJCOD replaced):`,
    `Anemia: ${anemia || "-"}`,
    `Jaundice: ${jaundice || "-"}`,
    `Cyanosis: ${cyanosis || "-"}`,
    `Dehydration: ${dehydration || "-"}`,
    `Oedema: ${oedema || "-"}`,
    ``,
    `VITALS:`,
    `On arrival: ${arr}`,
    `On discharge: ${dis}`,
    ``,
    `Provisional Dx:\n${dx || "-"}`,
    ``,
    `Investigations:\n${inv || "-"}`,
    ``,
    `Treatment/Plan:\n${tx || "-"}`,
    ``,
    `Discharge advice:\n${advice || "-"}`,
    ``,
    edits ? `Edits log:\n${edits}` : ""
  ].filter(Boolean).join("\n");
}

function refreshVinavi(){
  const ta = byId("vinaviNote");
  if(!ta) return;
  ta.value = buildVinaviNote();
}

async function copyVinavi(){
  refreshVinavi();
  const ta = byId("vinaviNote");
  const text = ta.value;

  try{
    await navigator.clipboard.writeText(text);
  } catch {
    ta.focus();
    ta.select();
    document.execCommand("copy");
  }

  const toast = byId("copyToast");
  toast?.classList.remove("hidden");
  setTimeout(()=>toast?.classList.add("hidden"), 1200);
}

function openModal(){
  const modal = byId("modal");
  const err = byId("modalErr");
  err.classList.add("hidden"); err.textContent = "";
  byId("modalDoctor").value = "";
  byId("modalNote").value = "";
  byId("modalReason").value = "";
  byId("modalIsTx").value = "no";
  byId("reasonWrap").classList.add("hidden");
  modal.classList.remove("hidden");
  byId("modalDoctor").focus();
}

function closeModal(){
  byId("modal").classList.add("hidden");
}

function saveEdit(){
  const doctor = byId("modalDoctor").value.trim();
  const note = byId("modalNote").value.trim();
  const isTx = byId("modalIsTx").value === "yes";
  const reason = byId("modalReason").value.trim();

  const err = byId("modalErr");
  const fail = (msg)=>{
    err.textContent = msg;
    err.classList.remove("hidden");
  };

  if(!doctor) return fail("Doctor name/ID is required.");
  if(isTx && !reason) return fail("Reason is required for Treatment/Plan edits.");

  state.edits.unshift({
    tsISO: new Date().toISOString(),
    doctor,
    note,
    reason: isTx ? reason : "",
    txEdited: isTx
  });

  closeModal();
  refreshVinavi();
}

function setup(){
  byId("btnExportWordForm").addEventListener("click", exportWordForm);
  byId("btnCopyVinavi").addEventListener("click", copyVinavi);
  byId("btnRefreshVinavi").addEventListener("click", refreshVinavi);

  byId("btnAddEdit").addEventListener("click", openModal);
  byId("modalCancel").addEventListener("click", closeModal);
  byId("modalSave").addEventListener("click", saveEdit);

  byId("modalIsTx").addEventListener("change", (e)=>{
    const wrap = byId("reasonWrap");
    if(e.target.value === "yes") wrap.classList.remove("hidden");
    else wrap.classList.add("hidden");
  });

  byId("modal").addEventListener("click", (e)=>{
    if(e.target.id === "modal") closeModal();
  });

  document.addEventListener("input", (e)=>{
    if(e.target && e.target.closest(".formPanel")) refreshVinavi();
  });

  refreshVinavi();
}
setup();
