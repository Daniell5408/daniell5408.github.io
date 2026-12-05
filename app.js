(() => {
  const data = window.PLAN_DATA;
  const STORAGE_KEY = "usm-plan-6607-progress-v1";
  const THEME_KEY = "usm-plan-6607-theme-v1";
  const state = loadState();
  const $ = (sel) => document.querySelector(sel);

  function applyTheme(theme) {
    const dark = theme === "dark";
    document.body.classList.toggle("dark-mode", dark);
    const button = $("#themeToggle");
    if (button) {
      button.textContent = dark ? "☀" : "☾";
      button.title = dark ? "Activar modo claro" : "Activar modo oscuro";
      button.setAttribute("aria-label", button.title);
      button.setAttribute("aria-pressed", String(dark));
    }
    const themeColor = document.querySelector('meta[name="theme-color"]');
    if (themeColor) themeColor.setAttribute("content", dark ? "#111827" : "#f7f9fc");
  }

  function setTheme(theme) {
    try { localStorage.setItem(THEME_KEY, theme); } catch {}
    applyTheme(theme);
  }

  const savedTheme = (() => {
    try { return localStorage.getItem(THEME_KEY) === "dark" ? "dark" : "light"; }
    catch { return "light"; }
  })();
  const semesterGrid = $("#semesterGrid");
  const dialog = $("#courseDialog");
  const dialogContent = $("#dialogContent");
  const toast = $("#toast");

  const DEPARTMENTS = {
    "Ingeniería Comercial": {key:"commercial", color:"#4d83c7", bg:"#eef4fd"},
    "Matemática": {key:"math", color:"#8a6cc5", bg:"#f3effb"},
    "Estudios Humanísticos": {key:"humanities", color:"#c87595", bg:"#fbeff4"},
    "DEFIDER": {key:"defider", color:"#399b77", bg:"#edf7f2"},
    "Informática": {key:"computing", color:"#3a9ba8", bg:"#eaf6f7"},
    "Ingeniería en Diseño": {key:"design", color:"#d58a42", bg:"#fff4e8"},
    "Ingeniería Química y Ambiental": {key:"environment", color:"#8a9d47", bg:"#f4f7e9"}
  };
  // Orden visual: Matemática primero; luego Ingeniería Comercial, áreas tecnológicas
  // y de diseño, formación humanística y DEFIDER. No es una jerarquía oficial USM.
  const DEPARTMENT_ORDER = [
    "Matemática",
    "Ingeniería Comercial",
    "Informática",
    "Ingeniería Química y Ambiental",
    "Ingeniería en Diseño",
    "Estudios Humanísticos",
    "DEFIDER"
  ];
  const departmentRank = (name) => {
    const rank = DEPARTMENT_ORDER.indexOf(name);
    return rank === -1 ? DEPARTMENT_ORDER.length : rank;
  };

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
    window.setTimeout(() => toast.classList.remove("show"), 2200);
  }
  function statusOf(code) { return state.statuses[code] || "pending"; }
  function findCourse(code) { return data.courses.find(c => c.code === code); }
  function aliasesFor(code) {
    return data.courses.filter(c => (c.equivalencies || []).includes(code)).map(c => c.code);
  }
  function isSigaCondition(code) {
    // The PDF contains suffix-Y/T codes (e.g. MATE10Y, MATE10T) that are not courses in this plan.
    return /[YT]$/.test(code);
  }
  function resolveRequirement(token, currentCourseCode) {
    const direct = findCourse(token);
    if (direct && direct.code !== currentCourseCode) {
      return {kind:"course", code:direct.code, token};
    }
    const aliases = aliasesFor(token).filter(code => code !== currentCourseCode);
    if (aliases.length === 1) {
      return {kind:"course", code:aliases[0], token, viaAlias:true};
    }
    if (aliases.length > 1) {
      return {kind:"ambiguous", candidates:aliases, token};
    }
    if (isSigaCondition(token)) return {kind:"siga", token};
    return {kind:"legacy", token};
  }
  function requirementSatisfied(token, currentCourseCode) {
    const resolved = resolveRequirement(token, currentCourseCode);
    if (resolved.kind === "siga") return true; // shown as a SIGA condition, never treated as a course
    if (resolved.kind === "course") return statusOf(resolved.code) === "approved";
    if (resolved.kind === "ambiguous") return state.external[token] === true;
    return state.external[token] === true;
  }
  function evaluateGroup(group, currentCourseCode) {
    const resolved = group.map(token => resolveRequirement(token, currentCourseCode));
    const allSatisfied = group.every(token => requirementSatisfied(token, currentCourseCode));
    if (allSatisfied) return "satisfied";
    const unresolvedLegacy = resolved.some(r => r.kind === "legacy" || r.kind === "ambiguous");
    if (unresolvedLegacy) return "review";
    return "blocked";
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
    if (course.minCredits && approvedCredits() < course.minCredits) {
      return {key:"blocked",label:`Faltan ${course.minCredits - approvedCredits()} SCT`};
    }
    const groups = course.groups || [];
    if (!groups.length) return {key:"available",label:"Disponible"};
    const results = groups.map(group => evaluateGroup(group, course.code));
    if (results.includes("satisfied")) return {key:"available",label:"Disponible"};
    if (results.includes("review")) return {key:"review",label:"Revisar código externo"};
    return {key:"blocked",label:"Faltan prerrequisitos"};
  }
  function courseTheme(course) {
    return DEPARTMENTS[course.department] || {key:"other",color:"#8995a5",bg:"#f2f4f7"};
  }
  function isElective(course) {
    return ["ICS801","ICS802","ICS803","ICS700","ICS701"].includes(course.code);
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
  function populateDepartments() {
    const select = $("#departmentSelect");
    const departments = [...new Set(data.courses.map(c => c.department))]
      .sort((a,b) => departmentRank(a) - departmentRank(b) || a.localeCompare(b,"es"));
    select.innerHTML = `<option value="all">Todos los departamentos</option>` +
      departments.map(d => `<option value="${d}">${d}</option>`).join("");
    $("#departmentLegend").innerHTML = departments.map(d => {
      const theme = DEPARTMENTS[d] || {color:"#8995a5"};
      return `<span class="department-key"><i style="background:${theme.color}"></i>${d}</span>`;
    }).join("");
  }
  function cardMarkup(course) {
    const avail = availability(course);
    const personal = statusOf(course.code);
    const theme = courseTheme(course);
    const classes = [
      "course-card", `dept-${theme.key}`,
      personal === "approved" ? "is-approved" : "",
      personal === "inprogress" ? "is-inprogress" : "",
      personal === "pending" && avail.key === "blocked" ? "is-blocked" : "",
      personal === "pending" && avail.key === "review" ? "is-review" : "",
      personal === "pending" && avail.key === "available" ? "is-available" : "",
      isElective(course) ? "is-elective" : ""
    ].filter(Boolean).join(" ");
    const stateLabel = personal === "approved" ? "Aprobado" : personal === "inprogress" ? "En curso" : avail.label;
    const detailLabel = `Ver detalles de ${course.name} (${course.code})`;
    return `<article class="${classes}" style="--dept-color:${theme.color};--dept-bg:${theme.bg}">
      <button class="course-main" data-toggle-approved="${course.code}" type="button"
        aria-label="${course.name}, ${course.code}. ${personal === "approved" ? "Aprobado; quitar aprobación" : "Marcar como aprobado"}"
        aria-pressed="${personal === "approved"}">
        <span class="course-code">${course.code}</span>
        <span class="course-name">${course.name}</span>
        <span class="course-meta"><span>${formatCredits(course.credits)}</span><span class="course-state">${stateLabel}</span></span>
      </button>
      <button class="course-detail" data-course="${course.code}" type="button"
        title="${detailLabel}" aria-label="${detailLabel}">i</button>
    </article>`;
  }
  function renderMalla() {
    const query = $("#searchInput").value.trim().toLowerCase();
    const filter = $("#filterSelect").value;
    const department = $("#departmentSelect").value;
    semesterGrid.innerHTML = "";
    for (let sem = 1; sem <= data.meta.duration; sem++) {
      const semesterCourses = data.courses.filter(c => c.semester === sem);
      const approvedCount = semesterCourses.filter(c => statusOf(c.code) === "approved").length;
      const semesterComplete = semesterCourses.length > 0 && approvedCount === semesterCourses.length;
      const courses = semesterCourses.filter(c => {
        const qmatch = !query || `${c.code} ${c.name}`.toLowerCase().includes(query);
        const avail = availability(c).key;
        const fmatch = filter === "all" ||
          (filter === "available" && avail === "available") ||
          (filter === "blocked" && ["blocked","review"].includes(avail)) ||
          (filter === "approved" && statusOf(c.code) === "approved") ||
          (filter === "inprogress" && statusOf(c.code) === "inprogress");
        const dmatch = department === "all" || c.department === department;
        return qmatch && fmatch && dmatch;
      });
      courses.sort((a,b) => departmentRank(a.department) - departmentRank(b.department));
      const col = document.createElement("section");
      col.className = "semester-column";
      const semesterAction = semesterComplete
        ? `Quitar aprobación a todos los ramos del ${sem}° semestre`
        : `Marcar todos los ramos del ${sem}° semestre como aprobados`;
      col.innerHTML = `<button type="button" class="semester-head ${semesterComplete ? "is-complete" : ""}"
          data-toggle-semester="${sem}" aria-pressed="${semesterComplete}"
          aria-label="${semesterAction}" title="${semesterAction}">
        <strong>${sem}° semestre</strong>
        <span>${data.semesterTotals[sem-1]} SCT · ${semesterCourses.length} ramos</span>
      </button>${courses.length ? courses.map(cardMarkup).join("") : `<div class="empty-state">Sin resultados</div>`}`;
      semesterGrid.appendChild(col);
    }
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
    target.innerHTML = list.length ? list.map(c => {
      const theme = courseTheme(c);
      return `<button class="available-item" data-course="${c.code}" style="--dept-color:${theme.color}"><span><strong>${c.code} · ${c.name}</strong><small>Semestre ${c.semester} · ${c.department} · ${c.credits} SCT</small></span><span class="open-label">Ver ramo →</span></button>`;
    }).join("") : `<div class="empty-state">Todavía no hay asignaturas disponibles según los estados registrados, o hay requisitos externos que requieren revisión.</div>`;
  }
  function renderAll() {
    renderStats();
    renderMalla();
    renderSemesterProgress();
    renderAvailable();
  }
  function tokenMarkup(token, currentCourseCode) {
    const resolved = resolveRequirement(token, currentCourseCode);
    if (resolved.kind === "course") {
      const target = findCourse(resolved.code);
      const done = statusOf(resolved.code) === "approved";
      const stateLabel = done ? "Aprobado" : statusOf(resolved.code) === "inprogress" ? "En curso" : "Pendiente";
      const aliasLabel = resolved.viaAlias ? `<small class="req-alias">Equivalencia: ${token}</small>` : "";
      const label = `${target.name} (${target.code}) · ${stateLabel}`;
      return `<span class="req-token req-course ${done ? "done" : ""}" title="${label}">
        <span class="req-check">${done ? "✓" : "○"}</span>
        <span class="req-label"><strong>${target.name}</strong><small>${target.code} · ${stateLabel}</small>${aliasLabel}</span>
      </span>`;
    }
    if (resolved.kind === "siga") {
      return `<span class="req-token siga" title="Código auxiliar/condición de SIGA; no es una asignatura de esta malla"><span class="req-check">◇</span><span class="req-label"><strong>Condición SIGA</strong><small>${token}</small></span></span>`;
    }
    if (resolved.kind === "ambiguous") {
      const candidates = resolved.candidates.map(code => {
        const candidate = findCourse(code);
        return candidate ? `${candidate.name} (${candidate.code})` : code;
      }).join(" · ");
      return `<span class="req-token external" title="Equivalencia ambigua: ${candidates}"><span class="req-check">◇</span><span class="req-label"><strong>Equivalencia por confirmar</strong><small>${token}</small><small class="req-alias">Posibles ramos: ${candidates}</small></span></span>`;
    }
    return `<span class="req-token external" title="Código no incluido entre las asignaturas del plan 6607"><span class="req-check">◇</span><span class="req-label"><strong>Código externo / plan anterior</strong><small>${token}</small></span></span>`;
  }
  function openCourse(code) {
    const course = findCourse(code);
    if (!course) return;
    const avail = availability(course);
    const personal = statusOf(code);
    const groups = course.groups || [];
    let reqHtml = `<p class="muted">Este ramo no registra prerrequisitos en la columna del plan.</p>`;
    if (groups.length) {
      reqHtml = groups.map((group, idx) => `<div class="req-group"><div>${group.map(token => tokenMarkup(token, course.code)).join('<span class="req-or">Y</span>')}</div>${idx < groups.length-1 ? '<div class="req-or" style="margin-top:7px;display:block">O BIEN</div>' : ''}</div>`).join("");
      const externalTokens = [...new Set(groups.flat())].filter(t => {
        const kind = resolveRequirement(t, course.code).kind;
        return kind === "legacy" || kind === "ambiguous";
      });
      if (externalTokens.length) {
        reqHtml += `<div class="req-note"><b>Códigos que no son ramos de esta malla:</b> el PDF conserva referencias de planes anteriores o códigos externos. No se agregaron como asignaturas ni se les inventó una equivalencia. Si ya confirmaste su cumplimiento en tu historial SIGA, puedes validarlos aquí.</div>`;
        reqHtml += externalTokens.map(t => `<label class="external-check"><input type="checkbox" data-external="${t}" ${state.external[t] ? "checked" : ""}><span>Confirmo que cumplo el código externo <b>${t}</b> según mi historial SIGA.</span></label>`).join("");
      }
      const sigaTokens = [...new Set(groups.flat())].filter(t => resolveRequirement(t, course.code).kind === "siga");
      if (sigaTokens.length) {
        reqHtml += `<div class="siga-note"><b>Condiciones/códigos auxiliares SIGA:</b> ${sigaTokens.join(", ")}. No son asignaturas de los 10 semestres, por lo que no aparecen como ramos ni suman SCT.</div>`;
      }
    }
    if (course.minCredits) {
      reqHtml += `<div class="req-group"><b>Requisito adicional:</b> ${course.minCredits} SCT aprobados. Actualmente tienes ${approvedCredits()} SCT aprobados. ${approvedCredits() >= course.minCredits ? '<span class="pill green">Cumplido</span>' : '<span class="pill amber">Pendiente</span>'}</div>`;
    }
    if (course.reqInterpretation) reqHtml += `<div class="req-note">${course.reqInterpretation}</div>`;
    const equivalencies = (course.equivalencies || []).length ? course.equivalencies.map(e => `<span class="equiv-chip">${e}</span>`).join("") : `<span class="muted">Sin equivalencias individuales indicadas.</span>`;
    const electiveText = course.equivGroup ? `<p class="muted">Este ramo utiliza ${course.equivGroup}. Asignaturas aceptadas según observaciones del PDF:</p><div class="equiv-list">${data.freeElectives.map(e=>`<span class="equiv-chip">${e}</span>`).join("")}</div>` : "";
    const personalLabel = personal === "approved" ? "Aprobado" : personal === "inprogress" ? "En curso" : "Pendiente";
    dialogContent.innerHTML = `<div class="dialog-body">
      <div class="dialog-eyebrow">SEMESTRE ${course.semester} · ${course.department}</div>
      <h2 class="dialog-title">${course.name}</h2>
      <p class="dialog-subtitle">${course.code} · ${course.credits} SCT</p>
      <div class="dialog-badges"><span class="pill ${personal==='approved'?'green':personal==='inprogress'?'blue':''}">${personalLabel}</span><span class="pill ${avail.key==='available'?'green':avail.key==='review'?'amber':''}">${avail.label}</span></div>
      <div class="detail-section"><h4>Tu estado académico</h4><div class="status-control"><select id="courseStatus"><option value="pending" ${personal==='pending'?'selected':''}>Pendiente</option><option value="inprogress" ${personal==='inprogress'?'selected':''}>En curso</option><option value="approved" ${personal==='approved'?'selected':''}>Aprobado</option></select><span class="muted">También puedes usar el círculo de la tarjeta para aprobarlo con un clic.</span></div></div>
      <div class="detail-section"><h4>Prerrequisitos del PDF</h4>${reqHtml}</div>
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
      showToast("Código externo actualizado.");
    }));
    if (!dialog.open) dialog.showModal();
  }
  function switchView(view) {
    document.querySelectorAll(".nav-tab").forEach(b => b.classList.toggle("active", b.dataset.view === view));
    document.querySelectorAll(".view").forEach(v => v.classList.remove("active"));
    $(`#${view}View`).classList.add("active");
    const titles = {
      malla:["Malla curricular","Haz clic en el ramo para aprobarlo (quedará tachado); usa “i” para ver sus detalles."],
      avance:["Mi avance","Revisa tu progreso por semestre y los créditos que has aprobado."],
      planificacion:["Planificación","Consulta qué asignaturas aparecen disponibles según tu avance registrado."]
    };
    $("#viewTitle").textContent = titles[view][0];
    $("#viewDescription").textContent = titles[view][1];
    const showFilters = view === "malla";
    $("#searchInput").style.display = showFilters ? "" : "none";
    $("#departmentSelect").style.display = showFilters ? "" : "none";
    $("#filterSelect").style.display = showFilters ? "" : "none";
  }
  document.querySelectorAll(".nav-tab").forEach(btn => btn.addEventListener("click", () => switchView(btn.dataset.view)));
  $("#searchInput").addEventListener("input", renderMalla);
  $("#filterSelect").addEventListener("change", renderMalla);
  $("#departmentSelect").addEventListener("change", renderMalla);
  function toggleApproved(code) {
    const wasApproved = statusOf(code) === "approved";
    state.statuses[code] = wasApproved ? "pending" : "approved";
    saveState();
    showToast(wasApproved ? `Se quitó la aprobación de ${code}.` : `${code} marcado como aprobado.`);
  }

  function toggleSemester(semester) {
    const semesterCourses = data.courses.filter(c => c.semester === semester);
    if (!semesterCourses.length) return;
    const allApproved = semesterCourses.every(c => statusOf(c.code) === "approved");
    semesterCourses.forEach(course => {
      state.statuses[course.code] = allApproved ? "pending" : "approved";
    });
    saveState();
    showToast(allApproved
      ? `Se quitaron las marcas del ${semester}° semestre.`
      : `Se marcaron ${semesterCourses.length} ramos del ${semester}° semestre como aprobados.`);
  }

  semesterGrid.addEventListener("click", (event) => {
    const semesterButton = event.target.closest("[data-toggle-semester]");
    if (semesterButton) {
      event.stopPropagation();
      toggleSemester(Number(semesterButton.dataset.toggleSemester));
      return;
    }
    const detailsButton = event.target.closest("[data-course]");
    if (detailsButton) {
      event.stopPropagation();
      openCourse(detailsButton.dataset.course);
      return;
    }
    const card = event.target.closest("[data-toggle-approved]");
    if (card) toggleApproved(card.dataset.toggleApproved);
  });

  semesterGrid.addEventListener("keydown", (event) => {
    const card = event.target.closest("[data-toggle-approved]");
    if (!card || event.target.closest("button")) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      toggleApproved(card.dataset.toggleApproved);
    }
  });
  $("#availableCourses").addEventListener("click", (event) => {
    const button = event.target.closest("[data-course]");
    if (button) openCourse(button.dataset.course);
  });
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

  $("#themeToggle").addEventListener("click", () => {
    const dark = document.body.classList.contains("dark-mode");
    setTheme(dark ? "light" : "dark");
  });
  applyTheme(savedTheme);
  populateDepartments();
  renderAll();
})();