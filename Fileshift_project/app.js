(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const cfg = window.FS || { options: {}, lo: true, hint: "" };
  const LABELS = { pdf: "PDF", pptx: "PowerPoint", docx: "Word", png: "PNG images" };
  const FROM = { pdf: "PDF", pptx: "PPTX", docx: "DOCX", image: "Images" };
  const EXT = { jpg: "JPG", jpeg: "JPG", png: "PNG", webp: "WEBP", bmp: "BMP" };
  const IMG_EXT = new Set(["jpg", "jpeg", "png", "webp", "bmp"]);
  const KNOWN = new Set(["pdf", "pptx", "docx", "image"]);
  const MAX_SIZE = 100 * 1024 * 1024;

  const root = document.documentElement;
  const drop = $("#drop"), fileInput = $("#fileInput"), fileList = $("#fileList");
  const targetRow = $("#targetRow"), pills = $("#pills");
  const mergeRow = $("#mergeRow"), mergeToggle = $("#mergeToggle"), mergeHint = $("#mergeHint");
  const convertBtn = $("#convertBtn"), convertLabel = $("#convertLabel"), spinner = $("#spinner");
  const progress = $("#progress"), progressFill = $("#progressFill");
  const progressPct = $("#progressPct"), progressLabel = $("#progressLabel");
  const success = $("#success"), outName = $("#outName"), outSize = $("#outSize");
  const downloadBtn = $("#downloadBtn"), againBtn = $("#againBtn");
  const recent = $("#recent"), recentList = $("#recentList");
  const toasts = $("#toasts"), themeToggle = $("#themeToggle");

  const state = { files: [], target: null, busy: false, recent: [] };
  let uid = 0, dragEl = null, dragDepth = 0;

  const ICONS = {
    grip: '<svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="9" cy="6" r="1.6"/><circle cx="15" cy="6" r="1.6"/><circle cx="9" cy="12" r="1.6"/><circle cx="15" cy="12" r="1.6"/><circle cx="9" cy="18" r="1.6"/><circle cx="15" cy="18" r="1.6"/></svg>',
    x: '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>',
    alert: '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 8v4M12 16h.01"/></svg>'
  };

  const extOf = name => (name.split(".").pop() || "").toLowerCase();
  const typeOf = name => (IMG_EXT.has(extOf(name)) ? "image" : extOf(name));
  const fmtSize = bytes => {
    if (!bytes) return "0 B";
    const units = ["B", "KB", "MB", "GB"];
    const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1);
    const v = bytes / 1024 ** i;
    return `${v >= 10 || i === 0 ? Math.round(v) : v.toFixed(1)} ${units[i]}`;
  };
  const el = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };

  function toast(message) {
    const t = el("div", "toast");
    const icon = el("span", "toast-icon");
    icon.innerHTML = ICONS.alert;
    const p = el("p", null, message);
    const close = el("button", "toast-close");
    close.type = "button";
    close.setAttribute("aria-label", "Dismiss notification");
    close.innerHTML = ICONS.x;
    t.append(icon, p, close);
    toasts.append(t);
    if (toasts.children.length > 4) toasts.firstElementChild.remove();
    requestAnimationFrame(() => t.classList.add("show"));
    const timer = setTimeout(() => dismiss(t), 6500);
    close.addEventListener("click", () => { clearTimeout(timer); dismiss(t); });
  }

  function dismiss(t) {
    t.classList.remove("show");
    t.classList.add("out");
    setTimeout(() => t.remove(), 260);
  }

  function setProgress(pct, label) {
    progressFill.style.width = pct + "%";
    progressPct.textContent = pct + "%";
    progress.setAttribute("aria-valuenow", String(pct));
    if (label) progressLabel.textContent = label;
  }

  function badgeInfo(f) {
    if (f.type !== "image") return { text: f.type.toUpperCase(), cls: f.type };
    const e = extOf(f.file.name);
    return { text: EXT[e] || e.toUpperCase(), cls: e === "jpeg" ? "jpg" : e };
  }

  function renderFiles() {
    fileList.textContent = "";
    fileList.hidden = state.files.length === 0;
    const canDrag = state.files.length > 1 && state.files.every(f => f.type === "image");

    state.files.forEach((f, i) => {
      const li = el("li", "file-card");
      li.dataset.id = f.id;
      li.style.setProperty("--i", i);
      li.draggable = canDrag;

      if (canDrag) {
        const grip = el("button", "drag-handle");
        grip.type = "button";
        grip.innerHTML = ICONS.grip;
        grip.setAttribute("aria-label", `Reorder ${f.file.name}. Use the up and down arrow keys.`);
        grip.addEventListener("keydown", e => {
          if (e.key === "ArrowUp" || e.key === "ArrowDown") {
            e.preventDefault();
            moveFile(f.id, e.key === "ArrowUp" ? -1 : 1);
          }
        });
        li.append(grip);
      }

      const b = badgeInfo(f);
      li.append(el("span", `badge ${b.cls}`, b.text));
      if (f.url) {
        const img = el("img", "thumb");
        img.src = f.url;
        img.alt = "";
        li.append(img);
      }

      const info = el("span", "file-info");
      info.append(el("strong", "file-name", f.file.name), el("span", "file-size", fmtSize(f.file.size)));
      li.append(info);

      const rm = el("button", "remove-btn");
      rm.type = "button";
      rm.innerHTML = ICONS.x;
      rm.setAttribute("aria-label", `Remove ${f.file.name}`);
      rm.addEventListener("click", () => removeFile(f.id));
      li.append(rm);

      if (canDrag) {
        li.addEventListener("dragstart", e => {
          dragEl = li;
          li.classList.add("dragging");
          e.dataTransfer.effectAllowed = "move";
          e.dataTransfer.setData("text/plain", String(f.id));
        });
        li.addEventListener("dragend", () => {
          li.classList.remove("dragging");
          dragEl = null;
          syncOrder();
        });
      }
      fileList.append(li);
    });
  }

  const syncOrder = () => {
    const ids = [...fileList.querySelectorAll(".file-card")].map(c => Number(c.dataset.id));
    state.files.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id));
  };

  function moveFile(id, dir) {
    const i = state.files.findIndex(f => f.id === id);
    const j = i + dir;
    if (i < 0 || j < 0 || j >= state.files.length) return;
    [state.files[i], state.files[j]] = [state.files[j], state.files[i]];
    renderFiles();
    requestAnimationFrame(() => {
      const h = fileList.querySelector(`[data-id="${id}"] .drag-handle`);
      if (h) h.focus();
    });
  }

  function renderTargets() {
    const types = [...new Set(state.files.map(f => f.type))];
    const opts = types.length === 1 ? cfg.options[types[0]] || [] : [];
    pills.textContent = "";
    targetRow.hidden = opts.length === 0;
    if (!opts.length) {
      state.target = null;
      updateConvert();
      return;
    }
    if (!opts.includes(state.target)) state.target = opts.length === 1 ? opts[0] : null;
    for (const o of opts) {
      const b = el("button", "pill" + (state.target === o ? " selected" : ""), LABELS[o] || o.toUpperCase());
      b.type = "button";
      b.dataset.target = o;
      b.setAttribute("aria-pressed", String(state.target === o));
      b.addEventListener("click", () => selectTarget(o));
      pills.append(b);
    }
    updateConvert();
  }

  function selectTarget(target) {
    state.target = target;
    for (const b of pills.querySelectorAll(".pill")) {
      const on = b.dataset.target === target;
      b.classList.toggle("selected", on);
      b.setAttribute("aria-pressed", String(on));
    }
    renderMerge();
    updateConvert();
  }

  function renderMerge() {
    const show = state.files.length > 1 && state.files.every(f => f.type === "image") && state.target === "pdf";
    mergeRow.hidden = !show;
    mergeHint.textContent = mergeToggle.checked ? "Drag cards to reorder pages" : "Each image becomes its own PDF";
  }

  function updateConvert() {
    convertBtn.disabled = !state.target || state.busy || !state.files.length;
    convertLabel.textContent = state.busy ? "Converting…" : (state.target ? `Convert to ${LABELS[state.target] || state.target.toUpperCase()}` : "Convert");
    spinner.hidden = !state.busy;
  }

  function renderAll() {
    renderFiles();
    renderTargets();
    renderMerge();
    updateConvert();
  }

  function addFiles(list) {
    const incoming = [...list];
    if (!incoming.length) return;

    for (const file of incoming) {
      const type = typeOf(file.name);
      if (!KNOWN.has(type)) {
        toast(`Unsupported file type: ${file.name}`);
        continue;
      }
      if (!cfg.options[type]) {
        toast(cfg.hint || `${FROM[type] || type} conversion is unavailable.`);
        continue;
      }
      const current = state.files[0] && state.files[0].type;
      if (current && type !== current) {
        toast("All files must be the same type.");
        break;
      }
      if (type !== "image" && state.files.length) {
        toast(`Only one ${FROM[type]} file at a time.`);
        break;
      }
      if (file.size > MAX_SIZE) {
        toast(`${file.name} is too large (100 MB max).`);
        continue;
      }
      if (file.size === 0) {
        toast(`${file.name} is empty.`);
        continue;
      }
      state.files.push({
        id: ++uid,
        file,
        type,
        url: type === "image" ? URL.createObjectURL(file) : null
      });
    }

    if (state.files.length) {
      state.target = null;
      renderAll();
    }
  }

  function removeFile(id) {
    const i = state.files.findIndex(f => f.id === id);
    if (i < 0) return;
    if (state.files[i].url) URL.revokeObjectURL(state.files[i].url);
    state.files.splice(i, 1);
    state.target = null;
    renderAll();
  }

  function showSuccess(data) {
    outName.textContent = data.name || "Converted file";
    outSize.textContent = data.size ? fmtSize(data.size) : "";
    downloadBtn.href = data.url || "#";
    downloadBtn.setAttribute("download", data.name || "");
    success.hidden = false;
    success.scrollIntoView({ behavior: "smooth", block: "nearest" });
    addRecent();
  }

  function addRecent() {
    if (!state.files.length || !state.target) return;
    const n = state.files.length;
    state.recent.unshift({
      name: n > 1 ? `${n} images` : state.files[0].file.name,
      from: n > 1 ? "Images" : FROM[state.files[0].type] || "File",
      to: LABELS[state.target] || state.target.toUpperCase(),
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })
    });
    state.recent = state.recent.slice(0, 8);
    renderRecent();
  }

  function renderRecent() {
    recent.hidden = state.recent.length === 0;
    recentList.textContent = "";
    for (const r of state.recent) {
      const li = el("li", "recent-item");
      li.append(el("span", "r-name", r.name));
      li.append(el("span", "r-meta", `${r.from} → ${r.to}`));
      li.append(el("span", "r-time", r.time));
      recentList.append(li);
    }
  }

  function resetAll() {
    for (const f of state.files) if (f.url) URL.revokeObjectURL(f.url);
    state.files = [];
    state.target = null;
    state.busy = false;
    mergeToggle.checked = true;
    success.hidden = true;
    progress.hidden = true;
    fileInput.value = "";
    renderAll();
    drop.focus();
  }

  function startConvert() {
    if (convertBtn.disabled) return;
    const fd = new FormData();
    for (const f of state.files) fd.append("files", f.file);
    fd.append("target", state.target);
    if (!mergeRow.hidden) fd.append("merge", mergeToggle.checked ? "1" : "0");

    state.busy = true;
    updateConvert();
    success.hidden = true;
    setProgress(0, "Uploading…");
    progress.hidden = false;

    const xhr = new XMLHttpRequest();
    let creep = null;
    xhr.open("POST", "/convert");

    xhr.upload.onprogress = e => {
      if (e.lengthComputable) setProgress(Math.min(80, Math.round((e.loaded / e.total) * 80)), "Uploading…");
    };
    xhr.upload.onload = () => {
      setProgress(85, "Converting…");
      let p = 85;
      creep = setInterval(() => {
        p = Math.min(95, p + 1);
        setProgress(p, "Converting…");
      }, 400);
    };

    xhr.onload = () => {
      clearInterval(creep);
      let data = {};
      try { data = JSON.parse(xhr.responseText); } catch (e) {}
      state.busy = false;
      updateConvert();
      if (xhr.status >= 200 && xhr.status < 300) {
        setProgress(100, "Done");
        setTimeout(() => {
          progress.hidden = true;
          showSuccess(data);
        }, 300);
      } else {
        progress.hidden = true;
        toast(data.error || `Conversion failed (${xhr.status}).`);
      }
    };
    xhr.onerror = () => {
      clearInterval(creep);
      state.busy = false;
      updateConvert();
      progress.hidden = true;
      toast("Network error. Is the server still running?");
    };
    xhr.send(fd);
  }

  // File selection
  drop.addEventListener("click", () => fileInput.click());
  fileInput.addEventListener("click", e => e.stopPropagation());
  fileInput.addEventListener("change", () => {
    addFiles(fileInput.files);
    fileInput.value = "";
  });
  drop.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault();
      fileInput.click();
    }
  });

  // Drag and drop onto the zone
  drop.addEventListener("dragenter", e => {
    e.preventDefault();
    dragDepth++;
    drop.classList.add("drag-over");
  });
  drop.addEventListener("dragover", e => {
    e.preventDefault();
    e.dataTransfer.dropEffect = "copy";
  });
  drop.addEventListener("dragleave", e => {
    e.preventDefault();
    dragDepth--;
    if (dragDepth <= 0) {
      dragDepth = 0;
      drop.classList.remove("drag-over");
    }
  });
  drop.addEventListener("drop", e => {
    e.preventDefault();
    dragDepth = 0;
    drop.classList.remove("drag-over");
    if (e.dataTransfer.files.length) addFiles(e.dataTransfer.files);
  });

  // Reorder cards by dragging
  fileList.addEventListener("dragover", e => {
    if (!dragEl) return;
    e.preventDefault();
    const card = e.target.closest(".file-card");
    if (!card) {
      fileList.append(dragEl);
      return;
    }
    if (card === dragEl) return;
    const r = card.getBoundingClientRect();
    fileList.insertBefore(dragEl, e.clientY > r.top + r.height / 2 ? card.nextSibling : card);
  });
  fileList.addEventListener("drop", e => {
    if (dragEl) e.preventDefault();
  });

  mergeToggle.addEventListener("change", renderMerge);
  convertBtn.addEventListener("click", startConvert);
  againBtn.addEventListener("click", resetAll);

  // Site navigation, scroll spy and FAQ
  function initSite() {
    const header = $("#siteHeader");
    const navToggle = $("#navToggle");
    const navCta = $(".nav-cta");
    const links = [...document.querySelectorAll(".nav-link")];
    const sections = links.map(a => document.querySelector(a.getAttribute("href"))).filter(Boolean);
    const closeMenu = () => {
      header.classList.remove("menu-open");
      navToggle.setAttribute("aria-expanded", "false");
      navToggle.setAttribute("aria-label", "Open menu");
    };

    navToggle.addEventListener("click", () => {
      const open = header.classList.toggle("menu-open");
      navToggle.setAttribute("aria-expanded", String(open));
      navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    links.forEach(a => a.addEventListener("click", closeMenu));
    if (navCta) navCta.addEventListener("click", closeMenu);
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });
    window.addEventListener("resize", () => { if (window.innerWidth > 960) closeMenu(); });

    function updateActive() {
      const pos = window.scrollY + 120;
      let current = sections[0];
      for (const s of sections) {
        if (s.getBoundingClientRect().top + window.scrollY <= pos) current = s;
      }
      if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4) {
        current = sections[sections.length - 1];
      }
      for (const a of links) {
        const on = a.getAttribute("href") === "#" + current.id;
        a.classList.toggle("active", on);
        if (on) a.setAttribute("aria-current", "page");
        else a.removeAttribute("aria-current");
      }
    }
    window.addEventListener("scroll", updateActive, { passive: true });
    updateActive();

    const faqItems = [...document.querySelectorAll(".faq-item")];
    for (const item of faqItems) {
      const btn = item.querySelector(".faq-q");
      const panel = item.querySelector(".faq-a");
      panel.setAttribute("aria-hidden", String(!item.classList.contains("open")));
      btn.addEventListener("click", () => {
        const opening = !item.classList.contains("open");
        for (const other of faqItems) {
          if (other === item) continue;
          other.classList.remove("open");
          other.querySelector(".faq-q").setAttribute("aria-expanded", "false");
          other.querySelector(".faq-a").style.maxHeight = "";
          other.querySelector(".faq-a").setAttribute("aria-hidden", "true");
        }
        item.classList.toggle("open", opening);
        btn.setAttribute("aria-expanded", String(opening));
        panel.setAttribute("aria-hidden", String(!opening));
        panel.style.maxHeight = opening ? panel.scrollHeight + "px" : "";
      });
    }
    window.addEventListener("resize", () => {
      for (const p of document.querySelectorAll(".faq-item.open .faq-a")) {
        p.style.maxHeight = p.scrollHeight + "px";
      }
    });
  }

  // Theme
  function syncTheme() {
    themeToggle.setAttribute("aria-label", root.dataset.theme === "light" ? "Switch to dark theme" : "Switch to light theme");
  }
  themeToggle.addEventListener("click", () => {
    const next = root.dataset.theme === "light" ? "dark" : "light";
    root.dataset.theme = next;
    try { localStorage.setItem("fileshift-theme", next); } catch (e) {}
    syncTheme();
  });
  syncTheme();
  initSite();

  renderAll();
})();
