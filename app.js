(() => {
  const data = window.PLAN_DATA;
  const STORAGE_KEY = "usm-plan-6607-progress-v1";
  const state = loadState();
  const $ = (sel) => document.querySelector(sel);
  const semesterGrid = $("#semesterGrid");
  const dialog = $("#courseDialog");
  const dialogContent = $("#dialogContent");
  const toast = $("#toast");
  let currentView = "malla";

  function loadState() {
    try {
      const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || "{}");
      return { statuses: saved.statuses || {}, external: saved.external || {} };
    } catch { return { statuses: {}, external: {} }; }
  }
  function saveState() {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    renderAll();
  }
  function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    setTimeout(() => toast.classList.remove("show"), 2200);
  }
  function statusOf(code) { return state.statuses[code] || "pending"; }
  function findCourse(code) { return data.courses.find(c => c.code === code); }
  function aliasesFor(code) {
    const found = data.courses.filter(c => (c.equivalencies || []).includes(code));
    return found.map(c => c.code);
  }
  function isTokenSatisfied(token) {
    if (state.external[token] === true) return true;
    const direct = findCourse(token);
    if (direct && statusOf(direct.code) === "approved") return true;
    return aliasesFor(token).some(code => statusOf(code) === "approved");
  }
  function approvedCredits() {
    return data.courses.filter(c => statusOf(c.code) === "approved").reduce((sum,c) => sum + c.credits, 0);
  }
  function inProgressCredits() {
    return data.courses.filter(c => statusOf(c.code) === "inprogress").reduce((sum,c) => sum + c.credits, 0);
  }
  function availability(course) {
    if (statusOf(course.code) === "approved") return {key:"approved",label:"Aprobado"};
    if (statusOf(course.code) === "inprogress") return {key:"inprogress",label:"En curso"};
    const groups = course.groups || [];
    if (!groups.length && !course.minCredits) return {key:"available",label:"Disponible"};
    const groupsOk = groups.length === 0 || groups.some(group => group.every(isTokenSatisfied));
    const creditsOk = !course.minCredits || approvedCredits() >= course.minCredits;
    if (groupsOk && creditsOk) return {key:"available",label:"Disponible"};
    const tokens = groups.flat();
    const hasExternalUnknown = tokens.some(t => !findCourse(t) && aliasesFor(t).length === 0 && state.external[t] !== true);
    return {key:hasExternalUnknown ? "review" : "blocked",label:hasExternalUnknown ? "Revisar requisito" : "Bloqueado"};
  }
  function stateClass(course) {
    const personal = statusOf(course.code);
    if (personal === "approved") return "approved";
    if (personal === "inprogress") return "inprogress";
    if (["ICS801","ICS802","ICS803","ICS700","ICS701"].includes(course.code)) return "elective";
    return availability(course).key === "available" ? "available" : "blocked";
  }
  function formatCredits(n) { return `${n} SCT`; }
  function renderStats() {
    const approved = approvedCredits();
    const inProgress = inProgressCredits();
    const remaining = Math.max(0, data.meta.totalCredits - approved - inProgress);
    const approvedCount = data.courses.filter(c => statusOf(c.code) === "approved").length;
    const pct = Math.round((approved / data.meta.totalCredits) * 100);
    $("#progressPercent").textContent = `${pct}%`;
    $("#progressFill").style.width = `${pct}%`;
    $("#progressCaption").textContent = `${approved} de ${data.meta.totalCredits} SCT aprobados`;
    $("#approvedCredits").textContent = approved;
    $("#inProgressCredits").textContent = inProgress;
    $("#remainingCredits").textContent = remaining;
    $("#approvedCourses").textContent = `${approvedCount} / ${data.courses.length}`;
  }
  function cardMarkup(course) {
    const avail = availability(course);
    const cls = stateClass(course);
    const personal = statusOf(course.code);
    const stateLabel = personal === "approved" ? "Aprobado" : personal === "inprogress" ? "En curso" : avail.label;
    return `<button class="course-card ${cls}" data-course="${course.code}" type="button">
      <span class="course-code">${course.code}</span>
      <span class="course-name">${course.name}</span>
      <span class="course-meta"><span>${formatCredits(course.credits)}</span><span class="course-state">${stateLabel}</span></span>
    </button>`;
  }
  function renderMalla() {
    const query = $("#searchInput").value.trim().toLowerCase();
    const filter = $("#filterSelect").value;
    semesterGrid.innerHTML = "";
    for (let sem = 1; sem <= data.meta.duration; sem++) {
      const courses = data.courses.filter(c => c.semester === sem).filter(c => {
        const qmatch = !query || `${c.code} ${c.name}`.toLowerCase().includes(query);
        const avail = availability(c).key;
        let fmatch = filter === "all" ||
          (filter === "available" && avail === "available") ||
          (filter === "blocked" && ["blocked","review"].includes(avail)) ||
          (filter === "approved" && statusOf(c.code) === "approved") ||
          (filter === "inprogress" && statusOf(c.code) === "inprogress");
        return qmatch && fmatch;
      });
      const col = document.createElement("section");
      col.className = "semester-column";
      col.innerHTML = `<div class="semester-head"><strong>${sem}° semestre</strong><span>${data.semesterTotals[sem-1]} SCT · ${data.courses.filter(c=>c.semester===sem).length} ramos</span></div>${courses.length ? courses.map(cardMarkup).join("") : `<div class="empty-state">Sin resultados</div>`}`;
      semesterGrid.appendChild(col);
    }
    semesterGrid.querySelectorAll("[data-course]").forEach(btn => btn.addEventListener("click", () => openCourse(btn.dataset.course)));
  }
  function renderSemesterProgress() {
    const target = $("#semesterProgress");
    target.innerHTML = "";
    for (let sem = 1; sem <= 10; sem++) {
      const courses = data.courses.filter(c => c.semester === sem);
      const done = courses.filter(c => statusOf(c.code) === "approved").length;
      const total = courses.length;
      const pct = total ? Math.round(done/total*100) : 0;
      const row = document.createElement("div");
      row.className = "semester-progress-row";
      row.innerHTML = `<strong>${sem}° semestre</strong><div class="mini-track"><div class="mini-fill" style="width:${pct}%"></div></div><span class="mini-caption">${done}/${total} ramos · ${pct}%</span>`;
      target.appendChild(row);
    }
  }
  function renderAvailable() {
    const target = $("#availableCourses");
    const list = data.courses.filter(c => availability(c).key === "available" && statusOf(c.code) === "pending");
    target.innerHTML = list.length ? list.map(c => `<button class="available-item" data-course="${c.code}"><span><strong>${c.code} · ${c.name}</strong><small>Semestre ${c.semester} · ${c.credits} SCT</small></span><span class="open-label">Ver ramo →</span></button>`).join("") : `<div class="empty-state">Todavía no hay asignaturas disponibles según los estados registrados, o faltan datos de requisitos externos.</div>`;
    target.querySelectorAll("[data-course]").forEach(btn => btn.addEventListener("click", () => openCourse(btn.dataset.course)));
  }
  function renderAll() {
    renderStats();
    renderMalla();
    renderSemesterProgress();
    renderAvailable();
  }
  function tokenMarkup(token) {
    const inPlan = findCourse(token);
    const alias = aliasesFor(token);
    const satisfied = isTokenSatisfied(token);
    const external = !inPlan && alias.length === 0;
    const label = inPlan ? `${token} · ${inPlan.name}` : alias.length ? `${token} · equivalente a ${alias.join(", ")}` : `${token} · requisito externo`;
    return `<span class="req-token ${satisfied ? "done" : external ? "external" : ""}" title="${label}">${satisfied ? "✓ " : external ? "◇ " : "○ "}${token}</span>`;
  }
  function openCourse(code) {
    const course = findCourse(code);
    if (!course) return;
    const avail = availability(course);
    const personal = statusOf(code);
    const groups = course.groups || [];
    let reqHtml = `<p class="muted">Este ramo no registra prerrequisitos en la columna del plan.</p>`;
    if (groups.length) {
      reqHtml = groups.map((group, idx) => `<div class="req-group"><div>${group.map(tokenMarkup).join('<span class="req-or">Y</span>')}</div>${idx < groups.length-1 ? '<div class="req-or" style="margin-top:7px;display:block">O BIEN</div>' : ''}</div>`).join("");
      const externalTokens = [...new Set(groups.flat())].filter(t => !findCourse(t) && aliasesFor(t).length === 0);
      if (externalTokens.length) {
        reqHtml += `<div class="req-note"><b>Requisitos externos al plan:</b> estos códigos no aparecen como asignaturas de los 10 semestres. Puedes registrar manualmente si confirmaste su cumplimiento en SIGA.</div>`;
        reqHtml += externalTokens.map(t => `<label class="external-check"><input type="checkbox" data-external="${t}" ${state.external[t] ? "checked" : ""}><span>Confirmo que cumplí el requisito externo <b>${t}</b>.</span></label>`).join("");
      }
    }
    if (course.minCredits) {
      reqHtml += `<div class="req-group"><b>Requisito adicional:</b> ${course.minCredits} SCT aprobados. Actualmente tienes ${approvedCredits()} SCT aprobados. ${approvedCredits() >= course.minCredits ? '<span class="pill green">Cumplido</span>' : '<span class="pill amber">Pendiente</span>'}</div>`;
    }
    if (course.reqInterpretation) reqHtml += `<div class="req-note">${course.reqInterpretation}</div>`;
    const equivalencies = (course.equivalencies || []).length ? course.equivalencies.map(e => `<span class="equiv-chip">${e}</span>`).join("") : `<span class="muted">Sin equivalencias individuales indicadas.</span>`;
    const electiveText = course.equivGroup ? `<p class="muted">Este ramo utiliza ${course.equivGroup}. Asignaturas aceptadas según observaciones del PDF:</p><div class="equiv-list">${data.freeElectives.map(e=>`<span class="equiv-chip">${e}</span>`).join("")}</div>` : "";
    dialogContent.innerHTML = `<div class="dialog-body">
      <div class="dialog-eyebrow">SEMESTRE ${course.semester} · ${course.department}</div>
      <h2 class="dialog-title">${course.name}</h2>
      <p class="dialog-subtitle">${course.code} · ${course.credits} SCT</p>
      <div class="dialog-badges"><span class="pill ${personal==='approved'?'green':personal==='inprogress'?'blue':''}">${personal==='approved'?'Aprobado':personal==='inprogress'?'En curso':'Pendiente'}</span><span class="pill ${avail.key==='available'?'green':avail.key==='review'?'amber':''}">${avail.label}</span></div>
      <div class="detail-section"><h4>Tu estado académico</h4><div class="status-control"><select id="courseStatus"><option value="pending" ${personal==='pending'?'selected':''}>Pendiente</option><option value="inprogress" ${personal==='inprogress'?'selected':''}>En curso</option><option value="approved" ${personal==='approved'?'selected':''}>Aprobado</option></select><span class="muted">Se guarda automáticamente en este navegador.</span></div></div>
      <div class="detail-section"><h4>Prerrequisitos según el PDF</h4>${reqHtml}</div>
      <div class="detail-section"><h4>Equivalencias</h4><div class="equiv-list">${equivalencies}</div>${course.equivNote ? `<p class="muted" style="margin-top:8px">${course.equivNote}</p>` : ""}${electiveText}</div>
      <div class="detail-section"><h4>Texto original del requisito</h4><p class="muted">${course.reqRaw || "Sin requisito indicado."}</p></div>
    </div>`;
    $("#courseStatus").addEventListener("change", (e) => {
      state.statuses[code] = e.target.value;
      saveState();
      openCourse(code);
      showToast("Estado actualizado.");
    });
    dialogContent.querySelectorAll("[data-external]").forEach(input => input.addEventListener("change", e => {
      state.external[e.target.dataset.external] = e.target.checked;
      saveState();
      openCourse(code);
      showToast("Requisito externo actualizado.");
    }));
    if (!dialog.open) dialog.showModal();
  }
  function switchView(view) {
    currentView = view;
    document.querySelectorAll(".nav-tab").forEach(b => b.classList.toggle("active", b.dataset.view === view));
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    $(`#${view}View`).classList.add("active");
    const titles = {malla:["Malla curricular","Selecciona una asignatura para revisar sus requisitos, equivalencias y estado."],avance:["Mi avance","Revisa tu progreso por semestre y los créditos que has aprobado."],planificacion:["Planificación","Consulta qué asignaturas aparecen disponibles según tu avance registrado."]};
    $("#viewTitle").textContent = titles[view][0];
    $("#viewDescription").textContent = titles[view][1];
    $("#searchInput").style.display = view === "malla" ? "" : "none";
    $("#filterSelect").style.display = view === "malla" ? "" : "none";
  }
  document.querySelectorAll(".nav-tab").forEach(btn => btn.addEventListener("click", () => switchView(btn.dataset.view)));
  $("#searchInput").addEventListener("input", renderMalla);
  $("#filterSelect").addEventListener("change", renderMalla);
  $("#exportBtn").addEventListener("click", () => {
    const blob = new Blob([JSON.stringify(state,null,2)], {type:"application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a"); a.href = url; a.download = "mi-avance-plan-6607.json"; a.click();
    URL.revokeObjectURL(url);
    showToast("Respaldo descargado.");
  });
  $("#importBtn").addEventListener("click", () => $("#importFile").click());
  $("#importFile").addEventListener("change", async e => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const imported = JSON.parse(await file.text());
      state.statuses = imported.statuses || {};
      state.external = imported.external || {};
      saveState(); showToast("Respaldo importado correctamente.");
    } catch { showToast("No se pudo leer el respaldo."); }
    e.target.value = "";
  });
  dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); });
  renderAll();
})();