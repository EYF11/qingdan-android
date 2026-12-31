(function (root) {
  "use strict";

  const Model = root.QingdanModel;
  const Store = root.QingdanStore;

  const nativeBridge =
    typeof root.QingdanNative !== "undefined" && root.QingdanNative ? root.QingdanNative : null;

  const isDemoMode =
    typeof location !== "undefined" &&
    typeof location.search === "string" &&
    location.search.indexOf("demo=1") !== -1;

  function buildDemoState(today) {
    const tmr = Model.addDays(today, 1);
    const d3 = Model.addDays(today, 3);
    const d6 = Model.addDays(today, 6);
    const yest = Model.addDays(today, -1);
    const nowIso = new Date().toISOString();
    const yestIso = new Date(Date.now() - 86400000).toISOString();

    return {
      schemaVersion: 2,
      projects: [
        {
          id: "proj_demo_1",
          name: "个人网站改版",
          notes: "精简首页结构，提升移动端阅读与加载体验",
          headings: [
            { id: "hd_1", title: "视觉与排版" },
            { id: "hd_2", title: "上线前检查" },
          ],
          createdAt: yestIso,
          updatedAt: nowIso,
        },
        {
          id: "proj_demo_2",
          name: "周末短途出行",
          notes: "轻装出发，提前订好车票与住宿",
          headings: [],
          createdAt: yestIso,
          updatedAt: nowIso,
        },
      ],
      tasks: [
        {
          id: "t_inbox_1",
          title: "整理本月阅读书单与摘录",
          notes: "",
          projectId: null,
          headingId: null,
          date: null,
          evening: false,
          deadline: null,
          anytime: false,
          checklist: [],
          completed: false,
          completedAt: null,
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        {
          id: "t_inbox_2",
          title: "对比两款便携降噪耳机参数",
          notes: "重点看续航与佩戴舒适度",
          projectId: null,
          headingId: null,
          date: null,
          evening: false,
          deadline: null,
          anytime: false,
          checklist: [],
          completed: false,
          completedAt: null,
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        {
          id: "t_overdue_1",
          title: "提交差旅报销单",
          notes: "附上电子发票 PDF",
          projectId: null,
          headingId: null,
          date: yest,
          evening: false,
          deadline: today,
          anytime: false,
          checklist: [],
          completed: false,
          completedAt: null,
          createdAt: yestIso,
          updatedAt: nowIso,
        },
        {
          id: "t_today_1",
          title: "核对首页留白与字体层级",
          notes: "主画布保持纯白，去掉任务行之间多余分割线",
          projectId: "proj_demo_1",
          headingId: "hd_1",
          date: today,
          evening: false,
          deadline: d3,
          anytime: false,
          checklist: [
            { id: "c_1", text: "检查 390px 移动端视口对齐", completed: true },
            { id: "c_2", text: "调整大标题字重与行高", completed: true },
            { id: "c_3", text: "确认语义色彩克制不刺眼", completed: false },
          ],
          completed: false,
          completedAt: null,
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        {
          id: "t_today_2",
          title: "给团队同步本周进度简报",
          notes: "",
          projectId: null,
          headingId: null,
          date: today,
          evening: false,
          deadline: null,
          anytime: false,
          checklist: [],
          completed: false,
          completedAt: null,
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        {
          id: "t_eve_1",
          title: "晚间慢跑 5 公里并拉伸",
          notes: "配速放轻松，注意热身",
          projectId: null,
          headingId: null,
          date: today,
          evening: true,
          deadline: null,
          anytime: false,
          checklist: [],
          completed: false,
          completedAt: null,
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        {
          id: "t_eve_2",
          title: "读完《思考，快与慢》第 14 章",
          notes: "",
          projectId: null,
          headingId: null,
          date: today,
          evening: true,
          deadline: null,
          anytime: false,
          checklist: [],
          completed: false,
          completedAt: null,
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        {
          id: "t_up_1",
          title: "运行全量无障碍与移动端自检",
          notes: "",
          projectId: "proj_demo_1",
          headingId: "hd_2",
          date: tmr,
          evening: false,
          deadline: d6,
          anytime: false,
          checklist: [],
          completed: false,
          completedAt: null,
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        {
          id: "t_up_2",
          title: "预订往返高铁票",
          notes: "优先靠窗座位",
          projectId: "proj_demo_2",
          headingId: null,
          date: tmr,
          evening: false,
          deadline: null,
          anytime: false,
          checklist: [],
          completed: false,
          completedAt: null,
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        {
          id: "t_up_3",
          title: "打包充电器与防风外套",
          notes: "",
          projectId: "proj_demo_2",
          headingId: null,
          date: d3,
          evening: false,
          deadline: null,
          anytime: false,
          checklist: [],
          completed: false,
          completedAt: null,
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        {
          id: "t_any_1",
          title: "整理电脑桌面与归档旧截图",
          notes: "",
          projectId: null,
          headingId: null,
          date: null,
          evening: false,
          deadline: null,
          anytime: true,
          checklist: [],
          completed: false,
          completedAt: null,
          createdAt: nowIso,
          updatedAt: nowIso,
        },
        {
          id: "t_done_1",
          title: "确定项目主色与图标规范",
          notes: "",
          projectId: "proj_demo_1",
          headingId: "hd_1",
          date: yest,
          evening: false,
          deadline: null,
          anytime: false,
          checklist: [],
          completed: true,
          completedAt: nowIso,
          createdAt: yestIso,
          updatedAt: nowIso,
        },
        {
          id: "t_done_2",
          title: "配置本地自动备份方案",
          notes: "",
          projectId: "proj_demo_1",
          headingId: "hd_2",
          date: yest,
          evening: false,
          deadline: null,
          anytime: false,
          checklist: [],
          completed: true,
          completedAt: nowIso,
          createdAt: yestIso,
          updatedAt: nowIso,
        },
        {
          id: "t_done_3",
          title: "完成上周体检报告归档",
          notes: "",
          projectId: null,
          headingId: null,
          date: yest,
          evening: false,
          deadline: null,
          anytime: false,
          checklist: [],
          completed: true,
          completedAt: yestIso,
          createdAt: yestIso,
          updatedAt: yestIso,
        },
      ],
    };
  }

  let storage;
  if (isDemoMode) {
    const today = Model.localDateString(new Date());
    const init = {};
    init[Store.DEFAULT_KEY] = JSON.stringify(buildDemoState(today));
    storage = Store.createMemoryStorage(init);
  } else {
    storage = Store.createHybridStorage({
      nativeBridge: nativeBridge,
      webStorage: typeof localStorage !== "undefined" ? localStorage : null,
    });
  }

  const store = Store.createStore({ storage: storage });
  const loadRes = store.load();

  // ================= UI STATE =================
  const ui = {
    screen: "overview", // "overview" | "detail"
    viewType: "today",  // "inbox" | "today" | "planned" | "anytime" | "logbook" | "project"
    projectId: null,
    expandedTaskId: null,
    draftTask: null, // { title, notes, projectId, headingId, date, evening, deadline, anytime, checklist }
    showChecklistInput: false,
    showProjectCompleted: false,
    searchQuery: "",
    overlay: null, // null | { type, ... }
    calYear: new Date().getFullYear(),
    calMonth: new Date().getMonth(), // 0..11
    pendingImportMode: "merge",
  };

  // ================= DOM REFS =================
  const $ = (id) => document.getElementById(id);
  const elViewOverview = $("view-overview");
  const elViewDetail = $("view-detail");
  const elSmartGroup = $("smart-list-group");
  const elProjectGroup = $("project-list-group");
  const elSearchInput = $("overview-search");
  const elSearchClear = $("overview-search-clear");
  const elSearchResults = $("search-results");
  const elOverviewLists = $("overview-lists");
  const elDetailHeader = $("detail-header");
  const elDetailBody = $("detail-body");
  const elMagicPlus = $("magic-plus");
  const elDarkPill = $("dark-pill-bar");
  const elOverlayBackdrop = $("overlay-backdrop");
  const elOverlaySheet = $("overlay-sheet");
  const elToast = $("toast");
  const elStorageBanner = $("storage-banner");
  const elStorageBannerText = $("storage-banner-text");
  const elBrowserImportInput = $("browser-import-input");

  let toastTimer = null;

  function showToast(msg) {
    if (!msg) return;
    elToast.textContent = msg;
    elToast.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      elToast.classList.add("hidden");
    }, 2200);
  }

  function showBanner(msg) {
    if (!msg) {
      elStorageBanner.classList.add("hidden");
      return;
    }
    elStorageBannerText.textContent = msg;
    elStorageBanner.classList.remove("hidden");
  }

  function escHtml(str) {
    return String(str == null ? "" : str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // ================= SVG ICONS =================
  function svgInbox(size) {
    const s = size || 20;
    return (
      '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none">' +
      '<path d="M4.5 13.2L6.6 5.8A2 2 0 0 1 8.52 4.3h6.96a2 2 0 0 1 1.92 1.5l2.1 7.4" stroke="#2B7FFF" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M4.2 13.2h4.2l1.2 2.4h4.8l1.2-2.4h4.2v4.8a2 2 0 0 1-2 2H6.2a2 2 0 0 1-2-2v-4.8z" fill="#2B7FFF"/>' +
      '</svg>'
    );
  }

  function svgToday(size) {
    const s = size || 20;
    return (
      '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="#F5B800">' +
      '<path d="M12 2.6l2.82 5.72 6.31.92-4.56 4.45 1.08 6.28L12 17l-5.65 2.97 1.08-6.28-4.56-4.45 6.31-.92L12 2.6z"/>' +
      '</svg>'
    );
  }

  function svgEvening(size) {
    const s = size || 17;
    return (
      '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="#5B6B8C">' +
      '<path d="M19.4 14.9A8.2 8.2 0 0 1 9.1 4.6a.6.6 0 0 0-.77-.73A8.8 8.8 0 1 0 20.13 15.67a.6.6 0 0 0-.73-.77z"/>' +
      '</svg>'
    );
  }

  function svgUpcoming(size) {
    const s = size || 20;
    return (
      '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none">' +
      '<rect x="3.5" y="5" width="17" height="15.5" rx="3" stroke="#E84563" stroke-width="1.9"/>' +
      '<path d="M3.5 9.6h17" stroke="#E84563" stroke-width="1.9"/>' +
      '<path d="M8 3.2v3.2M16 3.2v3.2" stroke="#E84563" stroke-width="1.9" stroke-linecap="round"/>' +
      '<circle cx="8.5" cy="13.5" r="1.2" fill="#E84563"/>' +
      '<circle cx="12" cy="13.5" r="1.2" fill="#E84563"/>' +
      '<circle cx="15.5" cy="13.5" r="1.2" fill="#E84563"/>' +
      '<circle cx="8.5" cy="16.8" r="1.2" fill="#E84563"/>' +
      '<circle cx="12" cy="16.8" r="1.2" fill="#E84563"/>' +
      '</svg>'
    );
  }

  function svgAnytime(size) {
    const s = size || 20;
    return (
      '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none">' +
      '<path d="M12 4L3.5 8.5 12 13l8.5-4.5L12 4z" fill="#20A88A"/>' +
      '<path d="M4.2 12.6L12 16.7l7.8-4.1" stroke="#20A88A" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>' +
      '<path d="M4.2 16.4L12 20.5l7.8-4.1" stroke="#20A88A" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>'
    );
  }

  function svgLogbook(size) {
    const s = size || 20;
    return (
      '<svg viewBox="0 0 24 24" width="' + s + '" height="' + s + '" fill="none">' +
      '<rect x="4" y="3.5" width="16" height="17" rx="3" stroke="#2BB673" stroke-width="1.9"/>' +
      '<path d="M8.4 12.3l2.4 2.4 4.8-5.1" stroke="#2BB673" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>' +
      '</svg>'
    );
  }

  function svgFlag(size, color) {
    const s = size || 13;
    const c = color || "#E84563";
    return (
      '<svg viewBox="0 0 16 16" width="' + s + '" height="' + s + '" fill="none">' +
      '<path d="M3.2 2.2v11.6" stroke="' + c + '" stroke-width="1.5" stroke-linecap="round"/>' +
      '<path d="M3.2 2.8h8.6l-1.8 2.8 1.8 2.8H3.2z" fill="' + c + '"/>' +
      '</svg>'
    );
  }

  function svgNoteIcon() {
    return (
      '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">' +
      '<path d="M3.5 3.5h9M3.5 7h9M3.5 10.5h6"/>' +
      '</svg>'
    );
  }

  function svgChecklistMini() {
    return (
      '<svg viewBox="0 0 16 16" width="13" height="13" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round">' +
      '<circle cx="3.2" cy="4.5" r="1.2"/>' +
      '<path d="M6.5 4.5h6.5"/>' +
      '<circle cx="3.2" cy="8.5" r="1.2"/>' +
      '<path d="M6.5 8.5h6.5"/>' +
      '<circle cx="3.2" cy="12.5" r="1.2"/>' +
      '<path d="M6.5 12.5h4.5"/>' +
      '</svg>'
    );
  }

  // Things 3 signature SVG Pie Progress Circle
  function svgProjectPie(percent, size) {
    const s = size || 20;
    const p = Math.max(0, Math.min(100, percent || 0));
    const r = 8.4;
    const cx = 11;
    const cy = 11;
    let fillMarkup = "";
    if (p >= 100) {
      fillMarkup =
        '<circle cx="11" cy="11" r="8.4" fill="#2B7FFF"/>' +
        '<path d="M7.6 11.2l2.2 2.2 4.6-4.8" stroke="#FFFFFF" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" fill="none"/>';
    } else if (p > 0) {
      const angle = (p / 100) * Math.PI * 2 - Math.PI / 2;
      const x = cx + r * Math.cos(angle);
      const y = cy + r * Math.sin(angle);
      const largeArc = p > 50 ? 1 : 0;
      const d =
        "M " + cx + " " + cy +
        " L " + cx + " " + (cy - r) +
        " A " + r + " " + r + " 0 " + largeArc + " 1 " + x.toFixed(2) + " " + y.toFixed(2) +
        " Z";
      fillMarkup =
        '<circle cx="11" cy="11" r="8.8" fill="none" stroke="#C5CBD6" stroke-width="1.5"/>' +
        '<path d="' + d + '" fill="#2B7FFF"/>';
    } else {
      fillMarkup =
        '<circle cx="11" cy="11" r="8.8" fill="none" stroke="#C5CBD6" stroke-width="1.5"/>';
    }
    return '<svg viewBox="0 0 22 22" width="' + s + '" height="' + s + '">' + fillMarkup + "</svg>";
  }

  function svgCheckWhite(size) {
    const s = size || 12;
    return (
      '<svg viewBox="0 0 16 16" width="' + s + '" height="' + s + '" fill="none" stroke="#FFFFFF" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">' +
      '<polyline points="3.5 8.5 6.8 11.7 12.8 4.8"></polyline>' +
      "</svg>"
    );
  }

  // ================= NAVIGATION =================
  function openView(viewType, projectId) {
    ui.screen = "detail";
    ui.viewType = viewType;
    ui.projectId = viewType === "project" ? projectId : null;
    ui.expandedTaskId = null;
    ui.draftTask = null;
    ui.showChecklistInput = false;
    ui.showProjectCompleted = false;
    closeOverlay();
    render();
    $("detail-scroll").scrollTop = 0;
  }

  function goOverview() {
    ui.screen = "overview";
    ui.expandedTaskId = null;
    ui.draftTask = null;
    ui.showChecklistInput = false;
    closeOverlay();
    render();
  }

  function getActiveTask() {
    if (!ui.expandedTaskId) return null;
    return store.getState().tasks.find((t) => t.id === ui.expandedTaskId) || null;
  }

  function expandTask(taskId) {
    ui.draftTask = null;
    ui.expandedTaskId = taskId;
    ui.showChecklistInput = false;
    render();
  }

  function collapseExpanded() {
    ui.expandedTaskId = null;
    ui.draftTask = null;
    ui.showChecklistInput = false;
    render();
  }

  function startNewTaskDraft(preset) {
    const today = store.currentToday();
    const base = {
      title: "",
      notes: "",
      projectId: ui.viewType === "project" ? ui.projectId : null,
      headingId: null,
      date:
        ui.viewType === "today"
          ? today
          : ui.viewType === "planned"
          ? Model.addDays(today, 1)
          : null,
      evening: false,
      deadline: null,
      anytime: ui.viewType === "anytime",
      checklist: [],
    };
    ui.expandedTaskId = null;
    ui.draftTask = Object.assign(base, preset || {});
    ui.showChecklistInput = false;
    if (ui.screen === "overview") {
      ui.screen = "detail";
      ui.viewType = "inbox";
      ui.projectId = null;
      ui.draftTask.date = null;
      ui.draftTask.projectId = null;
      ui.draftTask.anytime = false;
    }
    render();
    const titleEl = document.querySelector(".card-title-input[data-draft='1']");
    if (titleEl) titleEl.focus();
  }

  function commitDraftTask() {
    if (!ui.draftTask) return;
    const title = Model.normalizeTitle(ui.draftTask.title);
    if (!title) {
      ui.draftTask = null;
      render();
      return;
    }
    const res = store.addTask(ui.draftTask);
    if (!res.ok) {
      showToast(res.error || "新建失败");
      return;
    }
    ui.draftTask = null;
    render();
  }

  // ================= RENDER OVERVIEW =================
  function renderOverview() {
    const state = store.getState();
    const today = store.currentToday();
    const counts = Model.getCounts(state, today);

    const hasQuery = ui.searchQuery.trim().length > 0;
    elSearchClear.classList.toggle("hidden", !hasQuery);
    elSearchResults.classList.toggle("hidden", !hasQuery);
    elOverviewLists.classList.toggle("hidden", hasQuery);

    if (hasQuery) {
      renderSearchResults(state, today);
      return;
    }

    const smartRows = [
      { id: "inbox", label: "收件箱", icon: svgInbox(20), count: counts.inbox, overdue: 0 },
      { id: "today", label: "今天", icon: svgToday(20), count: counts.today, overdue: counts.overdue },
      { id: "planned", label: "计划", icon: svgUpcoming(20), count: counts.planned, overdue: 0 },
      { id: "anytime", label: "随时", icon: svgAnytime(20), count: counts.anytime, overdue: 0 },
      { id: "logbook", label: "日志簿", icon: svgLogbook(20), count: counts.logbook, overdue: 0 },
    ];

    elSmartGroup.innerHTML = smartRows
      .map((r) => {
        const overdueBadge =
          r.overdue > 0 ? '<span class="badge-overdue">' + r.overdue + "</span>" : "";
        const countBadge =
          r.count > 0 ? '<span class="badge-count">' + r.count + "</span>" : "";
        return (
          '<button type="button" class="overview-row" data-open-view="' + r.id + '">' +
          '<span class="overview-row-icon">' + r.icon + "</span>" +
          '<span class="overview-row-title">' + r.label + "</span>" +
          '<span class="overview-row-badges">' + overdueBadge + countBadge + "</span>" +
          "</button>"
        );
      })
      .join("");

    if (!state.projects.length) {
      elProjectGroup.innerHTML =
        '<div class="overview-empty-projects">还没有项目，点左下角「新建项目」开始规划目标</div>';
    } else {
      elProjectGroup.innerHTML = state.projects
        .map((p) => {
          const prog = counts.projects[p.id] || { open: 0, percent: 0 };
          const countHtml =
            prog.open > 0 ? '<span class="badge-count">' + prog.open + "</span>" : "";
          return (
            '<button type="button" class="overview-row" data-open-project="' + escHtml(p.id) + '">' +
            '<span class="overview-row-icon">' + svgProjectPie(prog.percent, 20) + "</span>" +
            '<span class="overview-row-title">' + escHtml(p.name) + "</span>" +
            '<span class="overview-row-badges">' + countHtml + "</span>" +
            "</button>"
          );
        })
        .join("");
    }
  }

  function renderSearchResults(state, today) {
    const res = Model.searchAll(state, ui.searchQuery);
    if (!res.projects.length && !res.tasks.length) {
      elSearchResults.innerHTML = '<div class="search-empty">没有找到匹配的待办或项目</div>';
      return;
    }
    const counts = Model.getCounts(state, today);
    let html = "";
    if (res.projects.length) {
      html += '<div class="search-group-title">项目</div>';
      html += res.projects
        .map((p) => {
          const prog = counts.projects[p.id] || { open: 0, percent: 0 };
          return (
            '<button type="button" class="overview-row" data-open-project="' + escHtml(p.id) + '">' +
            '<span class="overview-row-icon">' + svgProjectPie(prog.percent, 20) + "</span>" +
            '<span class="overview-row-title">' + escHtml(p.name) + "</span>" +
            '<span class="overview-row-badges"><span class="badge-count">' + prog.open + "</span></span>" +
            "</button>"
          );
        })
        .join("");
    }
    if (res.tasks.length) {
      html += '<div class="search-group-title">待办</div>';
      html += res.tasks
        .map((t) => {
          const proj = state.projects.find((p) => p.id === t.projectId);
          const sub = proj ? proj.name : t.date ? Model.formatDateLabel(t.date, today) : "收件箱";
          return (
            '<button type="button" class="overview-row" data-jump-task="' + escHtml(t.id) + '">' +
            '<span class="overview-row-icon">' +
            '<span class="task-check ' + (t.completed ? "is-checked" : "") + '">' + svgCheckWhite(11) + "</span>" +
            "</span>" +
            '<span class="overview-row-title">' + escHtml(t.title) + "</span>" +
            '<span class="overview-row-badges"><span class="badge-count">' + escHtml(sub) + "</span></span>" +
            "</button>"
          );
        })
        .join("");
    }
    elSearchResults.innerHTML = html;
  }

  // ================= RENDER DETAIL =================
  function renderDetail() {
    const state = store.getState();
    const today = store.currentToday();

    // Header
    let headerHtml = "";
    let project = null;
    if (ui.viewType === "project") {
      project = state.projects.find((p) => p.id === ui.projectId);
      if (!project) {
        goOverview();
        return;
      }
      const prog = Model.getProjectProgress(state.tasks, project.id);
      headerHtml =
        '<div class="detail-title-row">' +
        '<span class="detail-title-icon">' + svgProjectPie(prog.percent, 26) + "</span>" +
        '<h1 class="detail-title">' + escHtml(project.name) + "</h1>" +
        "</div>" +
        '<textarea id="project-notes-input" class="detail-project-notes" rows="1" placeholder="添加项目备注...">' +
        escHtml(project.notes || "") +
        "</textarea>";
    } else {
      const meta = {
        inbox: { title: "收件箱", icon: svgInbox(26) },
        today: { title: "今天", icon: svgToday(26) },
        planned: { title: "计划", icon: svgUpcoming(26) },
        anytime: { title: "随时", icon: svgAnytime(26) },
        logbook: { title: "日志簿", icon: svgLogbook(26) },
      }[ui.viewType] || { title: "收件箱", icon: svgInbox(26) };
      headerHtml =
        '<div class="detail-title-row">' +
        '<span class="detail-title-icon">' + meta.icon + "</span>" +
        '<h1 class="detail-title">' + meta.title + "</h1>" +
        "</div>";
    }
    elDetailHeader.innerHTML = headerHtml;

    const projNotesEl = $("project-notes-input");
    if (projNotesEl && project) {
      autoSizeTextarea(projNotesEl);
      projNotesEl.addEventListener("input", () => {
        autoSizeTextarea(projNotesEl);
        store.updateProject(project.id, { notes: projNotesEl.value });
      });
    }

    // Body
    const hasExpanded = !!(ui.expandedTaskId || ui.draftTask);
    elDetailBody.classList.toggle("has-expanded", hasExpanded);

    let bodyHtml = "";
    if (ui.draftTask) {
      bodyHtml += renderTaskCard(ui.draftTask, state, today, true);
    }

    if (ui.viewType === "inbox") {
      const list = Model.filterInbox(state.tasks, { showCompleted: false });
      bodyHtml += list.length
        ? '<div class="task-list">' + list.map((t) => renderTaskItem(t, state, today)).join("") + "</div>"
        : ui.draftTask ? "" : renderEmptyState(svgInbox(36), "收件箱已清空", "随时记录涌现的想法，稍后再整理");
    } else if (ui.viewType === "today") {
      const sec = Model.splitTodaySections(state.tasks, today);
      if (!sec.all.length && !ui.draftTask) {
        bodyHtml += renderEmptyState(svgToday(36), "今天没有待办", "享受平静的一天，或点右下角 + 添加任务");
      } else {
        if (sec.main.length) {
          bodyHtml +=
            '<div class="section-block"><div class="task-list">' +
            sec.main.map((t) => renderTaskItem(t, state, today)).join("") +
            "</div></div>";
        }
        if (sec.evening.length) {
          bodyHtml +=
            '<div class="section-block">' +
            '<div class="section-header"><div class="section-header-evening">' +
            svgEvening(16) +
            "<span>今晚</span></div></div>" +
            '<div class="task-list">' +
            sec.evening.map((t) => renderTaskItem(t, state, today)).join("") +
            "</div></div>";
        }
      }
    } else if (ui.viewType === "planned") {
      const list = Model.filterPlanned(state.tasks, today, { showCompleted: false });
      const groups = Model.groupByDate(list);
      if (!groups.length && !ui.draftTask) {
        bodyHtml += renderEmptyState(svgUpcoming(36), "暂无未来计划", "给任务设置开始日期后，会按日历时间线排列在这里");
      } else {
        bodyHtml += groups
          .map((g) => {
            const parts = Model.formatDateParts(g.date, today);
            const relHtml = parts.relative
              ? '<span class="upcoming-date-rel">' + parts.relative + "</span>"
              : "";
            return (
              '<div class="section-block">' +
              '<div class="upcoming-date-header">' +
              '<span class="upcoming-day-num">' + parts.day + "</span>" +
              '<span class="upcoming-date-meta">' + parts.weekday + " · " + parts.month + "</span>" +
              relHtml +
              "</div>" +
              '<div class="task-list">' +
              g.tasks.map((t) => renderTaskItem(t, state, today)).join("") +
              "</div></div>"
            );
          })
          .join("");
      }
    } else if (ui.viewType === "anytime") {
      const list = Model.filterAnytime(state.tasks, today, { showCompleted: false });
      bodyHtml += list.length
        ? '<div class="task-list">' + list.map((t) => renderTaskItem(t, state, today)).join("") + "</div>"
        : ui.draftTask ? "" : renderEmptyState(svgAnytime(36), "暂无随时可做的任务", "项目内未排期的任务和标记「随时」的待办会显示在这里");
    } else if (ui.viewType === "logbook") {
      const groups = Model.groupLogbookByDate(state.tasks);
      if (!groups.length) {
        bodyHtml += renderEmptyState(svgLogbook(36), "日志簿还是空的", "勾选完成的任务会自动归档到这里");
      } else {
        bodyHtml += groups
          .map((g) => {
            const label = Model.isValidYmd(g.date) ? Model.formatDateLabel(g.date, today) : g.date;
            return (
              '<div class="section-block">' +
              '<div class="logbook-date-header">' + escHtml(label) + "</div>" +
              '<div class="task-list">' +
              g.tasks.map((t) => renderTaskItem(t, state, today)).join("") +
              "</div></div>"
            );
          })
          .join("");
      }
    } else if (ui.viewType === "project" && project) {
      const grouped = Model.groupProjectTasksByHeadings(project, state.tasks);
      const hasAnyOpen =
        grouped.unheaded.length > 0 || grouped.sections.length > 0;
      if (!hasAnyOpen && !ui.draftTask && !grouped.completedTasks.length) {
        bodyHtml += renderEmptyState(svgProjectPie(0, 36), "项目还是空的", "点右下角 + 新建待办，或添加蓝色分组标题梳理阶段");
      } else {
        if (grouped.unheaded.length) {
          bodyHtml +=
            '<div class="section-block"><div class="task-list">' +
            grouped.unheaded.map((t) => renderTaskItem(t, state, today)).join("") +
            "</div></div>";
        }
        for (const sec of grouped.sections) {
          bodyHtml +=
            '<div class="section-block">' +
            '<div class="section-header-heading">' +
            '<span class="heading-title-text">' + escHtml(sec.heading.title) + "</span>" +
            '<button type="button" class="heading-more-btn" data-heading-menu="' + escHtml(sec.heading.id) + '" aria-label="分组操作">' +
            '<svg viewBox="0 0 24 24" width="16" height="16" fill="currentColor"><circle cx="5" cy="12" r="2"/><circle cx="12" cy="12" r="2"/><circle cx="19" cy="12" r="2"/></svg>' +
            "</button></div>" +
            '<div class="task-list">' +
            sec.tasks.map((t) => renderTaskItem(t, state, today)).join("") +
            "</div></div>";
        }
        if (grouped.completedTasks.length) {
          bodyHtml +=
            '<div class="completed-disclosure">' +
            '<button type="button" class="disclosure-toggle" data-toggle-proj-done="1">' +
            "<span>" + (ui.showProjectCompleted ? "▾" : "▸") + "</span>" +
            "<span>已完成 (" + grouped.completedTasks.length + ")</span>" +
            "</button>" +
            (ui.showProjectCompleted
              ? '<div class="task-list">' +
                grouped.completedTasks.map((t) => renderTaskItem(t, state, today)).join("") +
                "</div>"
              : "") +
            "</div>";
        }
      }
    }

    elDetailBody.innerHTML = bodyHtml;

    // Auto-size any expanded notes textarea
    const cardNotes = elDetailBody.querySelector(".card-notes-input");
    if (cardNotes) autoSizeTextarea(cardNotes);
  }

  function renderEmptyState(iconHtml, title, sub) {
    return (
      '<div class="empty-state">' +
      '<div class="empty-state-icon">' + iconHtml + "</div>" +
      '<p class="empty-state-text">' + escHtml(title) + "</p>" +
      '<p class="empty-state-sub">' + escHtml(sub) + "</p>" +
      "</div>"
    );
  }

  function renderTaskItem(task, state, today) {
    if (ui.expandedTaskId === task.id) {
      return renderTaskCard(task, state, today, false);
    }
    const proj =
      ui.viewType !== "project" && task.projectId
        ? state.projects.find((p) => p.id === task.projectId)
        : null;
    const cl = Model.getChecklistStats(task);
    const overdue = Model.isOverdue(task, today);
    const dlInfo = !task.completed ? Model.getDeadlineInfo(task.deadline, today) : null;

    const metaParts = [];
    if (task.date && ui.viewType !== "planned" && !(ui.viewType === "today" && task.date === today)) {
      const cls = overdue ? "meta-item meta-overdue" : "meta-item";
      metaParts.push('<span class="' + cls + '">' + escHtml(Model.formatDateLabel(task.date, today)) + "</span>");
    }
    if (proj) {
      metaParts.push('<span class="meta-item">' + escHtml(proj.name) + "</span>");
    }
    if (cl.total > 0) {
      metaParts.push(
        '<span class="meta-item">' + svgChecklistMini() + "<span>" + cl.completed + "/" + cl.total + "</span></span>"
      );
    }
    if (task.notes && task.notes.trim()) {
      metaParts.push('<span class="task-note-dot" title="含备注">' + svgNoteIcon() + "</span>");
    }
    if (dlInfo) {
      metaParts.push(
        '<span class="meta-item meta-deadline">' + svgFlag(12) + "<span>" + escHtml(dlInfo.label) + "</span></span>"
      );
    }

    return (
      '<div class="task-row ' + (task.completed ? "is-completed" : "") + '" data-task-id="' + escHtml(task.id) + '">' +
      '<div class="task-row-compact" data-expand-task="' + escHtml(task.id) + '">' +
      '<button type="button" class="task-check ' + (task.completed ? "is-checked" : "") + '" data-toggle-task="' + escHtml(task.id) + '" aria-label="完成待办">' +
      svgCheckWhite(12) +
      "</button>" +
      '<div class="task-main">' +
      '<div class="task-title-line"><span class="task-title-text">' + escHtml(task.title) + "</span></div>" +
      (metaParts.length ? '<div class="task-meta-line">' + metaParts.join("") + "</div>" : "") +
      "</div></div></div>"
    );
  }

  function renderTaskCard(task, state, today, isDraft) {
    const proj = task.projectId ? state.projects.find((p) => p.id === task.projectId) : null;
    const heading =
      proj && task.headingId
        ? (proj.headings || []).find((h) => h.id === task.headingId)
        : null;
    const dlInfo = task.deadline ? Model.getDeadlineInfo(task.deadline, today) : null;

    const chips = [];
    if (task.date) {
      if (task.evening && task.date === today) {
        chips.push(
          '<button type="button" class="card-chip chip-evening" data-card-action="when">' +
            svgEvening(13) + "<span>今晚</span>" +
            '<span class="chip-clear" data-clear-field="date">×</span></button>'
        );
      } else if (task.date === today) {
        chips.push(
          '<button type="button" class="card-chip chip-today" data-card-action="when">' +
            svgToday(13) + "<span>今天</span>" +
            '<span class="chip-clear" data-clear-field="date">×</span></button>'
        );
      } else {
        chips.push(
          '<button type="button" class="card-chip" data-card-action="when">' +
            svgUpcoming(13) + "<span>" + escHtml(Model.formatDateLabel(task.date, today)) + "</span>" +
            '<span class="chip-clear" data-clear-field="date">×</span></button>'
        );
      }
    } else if (task.anytime) {
      chips.push(
        '<button type="button" class="card-chip" data-card-action="when">' +
          svgAnytime(13) + "<span>随时</span>" +
          '<span class="chip-clear" data-clear-field="anytime">×</span></button>'
      );
    }

    if (proj) {
      const pLabel = heading ? proj.name + " · " + heading.title : proj.name;
      chips.push(
        '<button type="button" class="card-chip chip-project" data-card-action="project">' +
          "<span>" + escHtml(pLabel) + "</span>" +
          '<span class="chip-clear" data-clear-field="project">×</span></button>'
      );
    }

    if (task.deadline && dlInfo) {
      chips.push(
        '<button type="button" class="card-chip chip-deadline" data-card-action="deadline">' +
          svgFlag(12) + "<span>" + escHtml(Model.formatDateLabel(task.deadline, today)) + "（" + escHtml(dlInfo.label) + "）</span>" +
          '<span class="chip-clear" data-clear-field="deadline">×</span></button>'
      );
    }

    const checklistItems = Array.isArray(task.checklist) ? task.checklist : [];
    const showChecklist = checklistItems.length > 0 || ui.showChecklistInput;
    let checklistHtml = "";
    if (showChecklist) {
      checklistHtml =
        '<div class="card-checklist">' +
        checklistItems
          .map(
            (c, idx) =>
              '<div class="checklist-row ' + (c.completed ? "is-checked" : "") + '">' +
              '<button type="button" class="check-circle ' + (c.completed ? "is-checked" : "") + '" data-cl-toggle="' + escHtml(c.id) + '" aria-label="勾选子项">' +
              (c.completed ? svgCheckWhite(9) : "") +
              "</button>" +
              '<span class="checklist-text">' + escHtml(c.text) + "</span>" +
              '<span class="checklist-actions">' +
              (idx > 0
                ? '<button type="button" class="checklist-mini-btn" data-cl-move="' + escHtml(c.id) + '" data-dir="-1" aria-label="上移">↑</button>'
                : "") +
              (idx < checklistItems.length - 1
                ? '<button type="button" class="checklist-mini-btn" data-cl-move="' + escHtml(c.id) + '" data-dir="1" aria-label="下移">↓</button>'
                : "") +
              '<button type="button" class="checklist-mini-btn" data-cl-del="' + escHtml(c.id) + '" aria-label="删除子项">×</button>' +
              "</span></div>"
          )
          .join("") +
        '<div class="checklist-add-row">' +
        '<span class="check-circle" style="opacity:0.45"></span>' +
        '<input type="text" class="checklist-add-input" id="cl-add-input" placeholder="添加子清单项，回车确认..." />' +
        "</div></div>";
    }

    return (
      '<div class="task-row is-expanded" data-task-id="' + escHtml(isDraft ? "__draft__" : task.id) + '">' +
      '<div class="task-card">' +
      '<div class="card-top">' +
      '<button type="button" class="task-check ' + (task.completed ? "is-checked" : "") + '" ' +
      (isDraft ? "disabled" : 'data-toggle-task="' + escHtml(task.id) + '"') +
      ' aria-label="完成待办">' + svgCheckWhite(12) + "</button>" +
      '<input type="text" class="card-title-input" data-draft="' + (isDraft ? "1" : "0") + '" value="' + escHtml(task.title) + '" placeholder="新待办事项" />' +
      "</div>" +
      '<textarea class="card-notes-input" rows="2" placeholder="备注">' + escHtml(task.notes || "") + "</textarea>" +
      (chips.length ? '<div class="card-chips">' + chips.join("") + "</div>" : "") +
      checklistHtml +
      '<div class="card-toolbar">' +
      '<div class="card-toolbar-icons">' +
      '<button type="button" class="card-tool-btn ' + (task.date || task.anytime ? "is-active" : "") + '" data-card-action="when" title="何时" aria-label="安排日期">' +
      '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="4.5" width="14" height="12.5" rx="2.5"/><path d="M3 8.5h14M7 2.8v2.8M13 2.8v2.8"/></svg>' +
      "</button>" +
      '<button type="button" class="card-tool-btn ' + (showChecklist ? "is-active" : "") + '" data-card-action="checklist" title="子清单" aria-label="子清单">' +
      '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"><circle cx="4.5" cy="6" r="1.4"/><path d="M8.5 6h8"/><circle cx="4.5" cy="10.5" r="1.4"/><path d="M8.5 10.5h8"/><circle cx="4.5" cy="15" r="1.4"/><path d="M8.5 15h5.5"/></svg>' +
      "</button>" +
      '<button type="button" class="card-tool-btn ' + (task.projectId ? "is-active" : "") + '" data-card-action="project" title="所属项目" aria-label="所属项目">' +
      '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><circle cx="10" cy="10" r="6.8"/><path d="M10 10V3.2A6.8 6.8 0 0 1 16.8 10H10z" fill="currentColor" stroke="none" opacity="0.28"/></svg>' +
      "</button>" +
      '<button type="button" class="card-tool-btn ' + (task.deadline ? "is-active" : "") + '" data-card-action="deadline" title="截止日期" aria-label="截止日期">' +
      '<svg viewBox="0 0 20 20" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="M4.5 3.2v13.6"/><path d="M4.5 4h10l-2 3.2 2 3.2h-10"/></svg>' +
      "</button>" +
      "</div>" +
      (isDraft
        ? '<button type="button" class="card-save-btn" data-draft-save="1">添加</button>'
        : "") +
      "</div></div></div>"
    );
  }

  function autoSizeTextarea(el) {
    if (!el) return;
    el.style.height = "auto";
    el.style.height = Math.max(24, el.scrollHeight) + "px";
  }

  // ================= MAIN RENDER =================
  function render() {
    elViewOverview.classList.toggle("hidden", ui.screen !== "overview");
    elViewDetail.classList.toggle("hidden", ui.screen !== "detail");

    if (ui.screen === "overview") {
      renderOverview();
    } else {
      renderDetail();
    }

    const isExpandedExisting = ui.screen === "detail" && !!ui.expandedTaskId;
    const isDrafting = ui.screen === "detail" && !!ui.draftTask;
    const hideFab =
      isExpandedExisting ||
      isDrafting ||
      (ui.screen === "detail" && ui.viewType === "logbook") ||
      (ui.screen === "overview" && ui.searchQuery.trim().length > 0);

    elMagicPlus.classList.toggle("is-hidden", hideFab);
    elDarkPill.classList.toggle("hidden", !isExpandedExisting);

    renderOverlay();
  }

  // ================= OVERLAY SHEETS =================
  function openOverlay(spec) {
    ui.overlay = spec;
    const today = store.currentToday();
    const dt = Model.parseYmd(today) || new Date();
    ui.calYear = dt.getFullYear();
    ui.calMonth = dt.getMonth();
    renderOverlay();
  }

  function closeOverlay() {
    ui.overlay = null;
    elOverlayBackdrop.classList.add("hidden");
    elOverlaySheet.classList.add("hidden");
    elOverlaySheet.innerHTML = "";
  }

  function renderCalendarGrid(selectedYmd, mode) {
    const today = store.currentToday();
    const y = ui.calYear;
    const m = ui.calMonth;
    const first = new Date(y, m, 1);
    const daysInMonth = new Date(y, m + 1, 0).getDate();
    // Monday-first offset: Sun(0) -> 6, Mon(1) -> 0
    const startOffset = (first.getDay() + 6) % 7;

    let cells = "";
    const dows = ["一", "二", "三", "四", "五", "六", "日"];
    for (const d of dows) {
      cells += '<div class="cal-dow">' + d + "</div>";
    }
    for (let i = 0; i < startOffset; i++) {
      cells += '<div class="cal-day is-empty"></div>';
    }
    for (let day = 1; day <= daysInMonth; day++) {
      const ymd =
        y + "-" + String(m + 1).padStart(2, "0") + "-" + String(day).padStart(2, "0");
      const cls = [
        "cal-day",
        ymd === today ? "is-today" : "",
        ymd === selectedYmd ? "is-selected" : "",
      ]
        .filter(Boolean)
        .join(" ");
      cells +=
        '<button type="button" class="' + cls + '" data-cal-pick="' + ymd + '" data-cal-mode="' + mode + '">' +
        day +
        "</button>";
    }

    return (
      '<div class="cal-wrap">' +
      '<div class="cal-nav">' +
      '<button type="button" class="cal-nav-btn" data-cal-step="-1" aria-label="上个月">‹</button>' +
      '<span class="cal-month-label">' + y + "年" + (m + 1) + "月</span>" +
      '<button type="button" class="cal-nav-btn" data-cal-step="1" aria-label="下个月">›</button>' +
      "</div>" +
      '<div class="cal-grid">' + cells + "</div>" +
      "</div>"
    );
  }

  function renderOverlay() {
    if (!ui.overlay) {
      elOverlayBackdrop.classList.add("hidden");
      elOverlaySheet.classList.add("hidden");
      return;
    }
    elOverlayBackdrop.classList.remove("hidden");
    elOverlaySheet.classList.remove("hidden");

    const ov = ui.overlay;
    const state = store.getState();
    const today = store.currentToday();
    const active = ui.draftTask || getActiveTask();

    if (ov.type === "when") {
      elOverlaySheet.innerHTML =
        '<div class="sheet-header"><h3 class="sheet-title">何时</h3><button type="button" class="sheet-close" data-close-overlay="1">×</button></div>' +
        '<button type="button" class="sheet-option" data-when-preset="today">' + svgToday(18) + "<span>今天</span></button>" +
        '<button type="button" class="sheet-option" data-when-preset="evening">' + svgEvening(18) + "<span>今晚</span></button>" +
        '<button type="button" class="sheet-option" data-when-preset="tomorrow">' + svgUpcoming(18) + "<span>明天</span></button>" +
        '<button type="button" class="sheet-option" data-when-preset="anytime">' + svgAnytime(18) + "<span>随时</span></button>" +
        renderCalendarGrid(active ? active.date : null, "when") +
        '<div class="sheet-divider"></div>' +
        '<button type="button" class="sheet-option sheet-option-danger" data-when-preset="clear"><span>清除日期</span></button>';
    } else if (ov.type === "deadline") {
      elOverlaySheet.innerHTML =
        '<div class="sheet-header"><h3 class="sheet-title">截止日期</h3><button type="button" class="sheet-close" data-close-overlay="1">×</button></div>' +
        renderCalendarGrid(active ? active.deadline : null, "deadline") +
        '<div class="sheet-divider"></div>' +
        '<button type="button" class="sheet-option sheet-option-danger" data-deadline-clear="1"><span>清除截止日期</span></button>';
    } else if (ov.type === "projectPicker") {
      let opts =
        '<button type="button" class="sheet-option" data-pick-proj="" data-pick-head="">' +
        svgInbox(18) + "<span>无项目（收件箱）</span></button>";
      for (const p of state.projects) {
        const prog = Model.getProjectProgress(state.tasks, p.id);
        opts +=
          '<button type="button" class="sheet-option" data-pick-proj="' + escHtml(p.id) + '" data-pick-head="">' +
          svgProjectPie(prog.percent, 18) + "<span>" + escHtml(p.name) + "</span></button>";
        for (const h of p.headings || []) {
          opts +=
            '<button type="button" class="sheet-option" style="padding-left:34px;color:var(--blue);font-size:14px;" data-pick-proj="' +
            escHtml(p.id) + '" data-pick-head="' + escHtml(h.id) + '">' +
            "<span>↳ " + escHtml(h.title) + "</span></button>";
        }
      }
      elOverlaySheet.innerHTML =
        '<div class="sheet-header"><h3 class="sheet-title">移动到项目</h3><button type="button" class="sheet-close" data-close-overlay="1">×</button></div>' +
        opts;
    } else if (ov.type === "projectFabChoice") {
      elOverlaySheet.innerHTML =
        '<div class="sheet-header"><h3 class="sheet-title">新建</h3><button type="button" class="sheet-close" data-close-overlay="1">×</button></div>' +
        '<button type="button" class="sheet-option" data-fab-choice="task"><span style="color:var(--blue);font-weight:700;">+</span><span>新建待办</span></button>' +
        '<button type="button" class="sheet-option" data-fab-choice="heading"><span style="color:var(--blue);font-weight:700;">#</span><span>新建标题分组</span></button>';
    } else if (ov.type === "newProject") {
      elOverlaySheet.innerHTML =
        '<div class="sheet-header"><h3 class="sheet-title">新建项目</h3><button type="button" class="sheet-close" data-close-overlay="1">×</button></div>' +
        '<div class="sheet-field"><label class="sheet-label">项目名称</label><input id="input-proj-name" class="sheet-input" type="text" placeholder="例如：个人网站改版" /></div>' +
        '<div class="sheet-field"><label class="sheet-label">项目备注（可选）</label><input id="input-proj-notes" class="sheet-input" type="text" placeholder="写下目标或背景..." /></div>' +
        '<div class="sheet-actions"><button type="button" class="btn-secondary" data-close-overlay="1">取消</button><button type="button" class="btn-primary" data-submit-new-project="1">创建</button></div>';
      setTimeout(() => {
        const el = $("input-proj-name");
        if (el) el.focus();
      }, 30);
    } else if (ov.type === "renameProject") {
      const proj = state.projects.find((p) => p.id === ov.projectId);
      elOverlaySheet.innerHTML =
        '<div class="sheet-header"><h3 class="sheet-title">重命名项目</h3><button type="button" class="sheet-close" data-close-overlay="1">×</button></div>' +
        '<div class="sheet-field"><input id="input-rename-proj" class="sheet-input" type="text" value="' + escHtml(proj ? proj.name : "") + '" /></div>' +
        '<div class="sheet-actions"><button type="button" class="btn-secondary" data-close-overlay="1">取消</button><button type="button" class="btn-primary" data-submit-rename-project="' + escHtml(ov.projectId) + '">保存</button></div>';
      setTimeout(() => {
        const el = $("input-rename-proj");
        if (el) { el.focus(); el.select(); }
      }, 30);
    } else if (ov.type === "deleteProject") {
      elOverlaySheet.innerHTML =
        '<div class="sheet-header"><h3 class="sheet-title">删除项目</h3><button type="button" class="sheet-close" data-close-overlay="1">×</button></div>' +
        '<p style="margin:0 0 12px;font-size:14px;color:var(--text-secondary);">请选择如何处理该项目下的任务：</p>' +
        '<button type="button" class="sheet-option" data-confirm-del-proj="' + escHtml(ov.projectId) + '" data-del-mode="keepTasks"><span>仅删除项目（保留任务到收件箱）</span></button>' +
        '<button type="button" class="sheet-option sheet-option-danger" data-confirm-del-proj="' + escHtml(ov.projectId) + '" data-del-mode="deleteTasks"><span>删除项目及全部任务</span></button>';
    } else if (ov.type === "newHeading") {
      elOverlaySheet.innerHTML =
        '<div class="sheet-header"><h3 class="sheet-title">新建标题分组</h3><button type="button" class="sheet-close" data-close-overlay="1">×</button></div>' +
        '<div class="sheet-field"><input id="input-heading-title" class="sheet-input" type="text" placeholder="例如：调研与设计" /></div>' +
        '<div class="sheet-actions"><button type="button" class="btn-secondary" data-close-overlay="1">取消</button><button type="button" class="btn-primary" data-submit-new-heading="' + escHtml(ov.projectId) + '">添加</button></div>';
      setTimeout(() => {
        const el = $("input-heading-title");
        if (el) el.focus();
      }, 30);
    } else if (ov.type === "headingMenu") {
      elOverlaySheet.innerHTML =
        '<div class="sheet-header"><h3 class="sheet-title">分组操作</h3><button type="button" class="sheet-close" data-close-overlay="1">×</button></div>' +
        '<button type="button" class="sheet-option" data-heading-add-task="' + escHtml(ov.headingId) + '"><span>在此分组下新建待办</span></button>' +
        '<button type="button" class="sheet-option" data-heading-rename="' + escHtml(ov.headingId) + '"><span>重命名分组</span></button>' +
        '<button type="button" class="sheet-option sheet-option-danger" data-heading-delete="' + escHtml(ov.headingId) + '"><span>删除分组（保留任务）</span></button>';
    } else if (ov.type === "renameHeading") {
      const proj = state.projects.find((p) => p.id === ov.projectId);
      const h = proj ? (proj.headings || []).find((x) => x.id === ov.headingId) : null;
      elOverlaySheet.innerHTML =
        '<div class="sheet-header"><h3 class="sheet-title">重命名分组</h3><button type="button" class="sheet-close" data-close-overlay="1">×</button></div>' +
        '<div class="sheet-field"><input id="input-rename-heading" class="sheet-input" type="text" value="' + escHtml(h ? h.title : "") + '" /></div>' +
        '<div class="sheet-actions"><button type="button" class="btn-secondary" data-close-overlay="1">取消</button><button type="button" class="btn-primary" data-submit-rename-heading="' + escHtml(ov.headingId) + '">保存</button></div>';
      setTimeout(() => {
        const el = $("input-rename-heading");
        if (el) { el.focus(); el.select(); }
      }, 30);
    } else if (ov.type === "detailMenu") {
      let items = "";
      if (ui.viewType === "project" && ui.projectId) {
        items +=
          '<button type="button" class="sheet-option" data-menu-action="newHeading"><span>新建标题分组</span></button>' +
          '<button type="button" class="sheet-option" data-menu-action="renameProject"><span>重命名项目</span></button>' +
          '<button type="button" class="sheet-option sheet-option-danger" data-menu-action="deleteProject"><span>删除项目</span></button>' +
          '<div class="sheet-divider"></div>';
      }
      items +=
        '<button type="button" class="sheet-option" data-menu-action="backup"><span>备份 / 导入 JSON</span></button>';
      elOverlaySheet.innerHTML =
        '<div class="sheet-header"><h3 class="sheet-title">更多</h3><button type="button" class="sheet-close" data-close-overlay="1">×</button></div>' +
        items;
    } else if (ov.type === "backup") {
      elOverlaySheet.innerHTML =
        '<div class="sheet-header"><h3 class="sheet-title">本地数据备份与导入</h3><button type="button" class="sheet-close" data-close-overlay="1">×</button></div>' +
        '<p style="margin:0 0 12px;font-size:13.5px;color:var(--text-secondary);">所有数据均保存在本机离线存储中，不上传云端。可随时导出 JSON 备份文件。</p>' +
        '<button type="button" class="sheet-option" data-backup-action="export"><span style="color:var(--blue);font-weight:600;">导出 JSON 备份</span></button>' +
        '<button type="button" class="sheet-option" data-backup-action="importMerge"><span>导入并合并（保留现有数据）</span></button>' +
        '<button type="button" class="sheet-option sheet-option-danger" data-backup-action="importReplace"><span>导入并覆盖全部数据</span></button>';
    }
  }

  // ================= APPLY CHANGES TO ACTIVE TASK / DRAFT =================
  function applyToActiveTask(changes) {
    if (ui.draftTask) {
      Object.assign(ui.draftTask, changes);
      if (Object.prototype.hasOwnProperty.call(changes, "date") && !changes.date) {
        ui.draftTask.evening = false;
      }
      render();
      return;
    }
    if (ui.expandedTaskId) {
      const res = store.updateTask(ui.expandedTaskId, changes);
      if (!res.ok) showToast(res.error || "保存失败");
      render();
    }
  }

  // ================= BACKUP / IMPORT =================
  function triggerExport() {
    const json = store.exportJSON();
    const filename = "qingdan-backup-" + store.currentToday() + ".json";
    if (nativeBridge && typeof nativeBridge.exportBackup === "function") {
      nativeBridge.exportBackup(filename, json);
      return;
    }
    const blob = new Blob([json], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("已导出 JSON 备份");
  }

  function triggerImport(mode) {
    ui.pendingImportMode = mode || "merge";
    if (nativeBridge && typeof nativeBridge.importBackup === "function") {
      nativeBridge.importBackup(ui.pendingImportMode);
      return;
    }
    elBrowserImportInput.value = "";
    elBrowserImportInput.click();
  }

  elBrowserImportInput.addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const res = store.importJSON(String(reader.result || ""), { mode: ui.pendingImportMode });
      if (res.ok) {
        showBanner(null);
        showToast(ui.pendingImportMode === "replace" ? "已覆盖导入备份" : "已合并导入备份");
        closeOverlay();
        render();
      } else {
        showToast(res.error || "导入失败");
      }
    };
    reader.readAsText(file, "utf-8");
  });

  // ================= EVENT DELEGATION =================
  elSearchInput.addEventListener("input", () => {
    ui.searchQuery = elSearchInput.value;
    render();
  });

  elSearchClear.addEventListener("click", () => {
    ui.searchQuery = "";
    elSearchInput.value = "";
    render();
    elSearchInput.focus();
  });

  $("btn-new-project").addEventListener("click", () => openOverlay({ type: "newProject" }));
  $("btn-open-backup").addEventListener("click", () => openOverlay({ type: "backup" }));
  $("btn-back").addEventListener("click", goOverview);
  $("btn-detail-menu").addEventListener("click", () => openOverlay({ type: "detailMenu" }));
  $("storage-banner-close").addEventListener("click", () => showBanner(null));

  elMagicPlus.addEventListener("click", () => {
    if (ui.screen === "detail" && ui.viewType === "project" && ui.projectId) {
      openOverlay({ type: "projectFabChoice" });
    } else {
      startNewTaskDraft();
    }
  });

  // Dark Pill Action Bar
  $("pill-move").addEventListener("click", () => openOverlay({ type: "projectPicker" }));
  $("pill-delete").addEventListener("click", () => {
    if (!ui.expandedTaskId) return;
    const res = store.deleteTask(ui.expandedTaskId);
    if (res.ok) {
      ui.expandedTaskId = null;
      showToast("已删除待办");
      render();
    }
  });
  $("pill-done").addEventListener("click", collapseExpanded);

  // Overview clicks
  elViewOverview.addEventListener("click", (e) => {
    const viewBtn = e.target.closest("[data-open-view]");
    if (viewBtn) {
      openView(viewBtn.getAttribute("data-open-view"));
      return;
    }
    const projBtn = e.target.closest("[data-open-project]");
    if (projBtn) {
      openView("project", projBtn.getAttribute("data-open-project"));
      return;
    }
    const jumpBtn = e.target.closest("[data-jump-task]");
    if (jumpBtn) {
      const tid = jumpBtn.getAttribute("data-jump-task");
      const state = store.getState();
      const today = store.currentToday();
      const task = state.tasks.find((t) => t.id === tid);
      if (!task) return;
      ui.searchQuery = "";
      elSearchInput.value = "";
      if (task.completed) openView("logbook");
      else if (task.projectId) openView("project", task.projectId);
      else if (task.date && task.date <= today) openView("today");
      else if (task.date && task.date > today) openView("planned");
      else if (task.anytime) openView("anytime");
      else openView("inbox");
      expandTask(task.id);
    }
  });

  // Detail body clicks
  elDetailBody.addEventListener("click", (e) => {
    // 1. Toggle task completion
    const checkBtn = e.target.closest("[data-toggle-task]");
    if (checkBtn) {
      e.stopPropagation();
      const tid = checkBtn.getAttribute("data-toggle-task");
      const row = checkBtn.closest(".task-row");
      const wasExpanded = ui.expandedTaskId === tid;
      checkBtn.classList.toggle("is-checked");
      if (row && !wasExpanded) {
        row.classList.add("is-completing");
        setTimeout(() => {
          store.toggleComplete(tid);
          render();
        }, 220);
      } else {
        store.toggleComplete(tid);
        if (wasExpanded) ui.expandedTaskId = null;
        render();
      }
      return;
    }

    // 2. Clear chip field
    const clearChip = e.target.closest("[data-clear-field]");
    if (clearChip) {
      e.stopPropagation();
      const field = clearChip.getAttribute("data-clear-field");
      if (field === "date") applyToActiveTask({ date: null, evening: false });
      else if (field === "anytime") applyToActiveTask({ anytime: false });
      else if (field === "project") applyToActiveTask({ projectId: null, headingId: null });
      else if (field === "deadline") applyToActiveTask({ deadline: null });
      return;
    }

    // 3. Card toolbar / chip actions
    const cardAct = e.target.closest("[data-card-action]");
    if (cardAct) {
      e.stopPropagation();
      const act = cardAct.getAttribute("data-card-action");
      if (act === "when") openOverlay({ type: "when" });
      else if (act === "deadline") openOverlay({ type: "deadline" });
      else if (act === "project") openOverlay({ type: "projectPicker" });
      else if (act === "checklist") {
        ui.showChecklistInput = true;
        render();
        const inp = $("cl-add-input");
        if (inp) inp.focus();
      }
      return;
    }

    // 4. Draft save
    if (e.target.closest("[data-draft-save]")) {
      commitDraftTask();
      return;
    }

    // 5. Checklist item toggle / move / delete
    const clToggle = e.target.closest("[data-cl-toggle]");
    if (clToggle) {
      const cid = clToggle.getAttribute("data-cl-toggle");
      if (ui.draftTask) {
        const it = ui.draftTask.checklist.find((x) => x.id === cid);
        if (it) it.completed = !it.completed;
        render();
      } else if (ui.expandedTaskId) {
        store.toggleChecklistItem(ui.expandedTaskId, cid);
        render();
      }
      return;
    }

    const clMove = e.target.closest("[data-cl-move]");
    if (clMove) {
      const cid = clMove.getAttribute("data-cl-move");
      const dir = Number(clMove.getAttribute("data-dir"));
      if (ui.draftTask) {
        const list = ui.draftTask.checklist;
        const idx = list.findIndex((x) => x.id === cid);
        const t = idx + dir;
        if (idx >= 0 && t >= 0 && t < list.length) {
          const tmp = list[idx]; list[idx] = list[t]; list[t] = tmp;
        }
        render();
      } else if (ui.expandedTaskId) {
        store.moveChecklistItem(ui.expandedTaskId, cid, dir);
        render();
      }
      return;
    }

    const clDel = e.target.closest("[data-cl-del]");
    if (clDel) {
      const cid = clDel.getAttribute("data-cl-del");
      if (ui.draftTask) {
        ui.draftTask.checklist = ui.draftTask.checklist.filter((x) => x.id !== cid);
        render();
      } else if (ui.expandedTaskId) {
        store.deleteChecklistItem(ui.expandedTaskId, cid);
        render();
      }
      return;
    }

    // 6. Heading menu
    const hMenu = e.target.closest("[data-heading-menu]");
    if (hMenu) {
      openOverlay({
        type: "headingMenu",
        projectId: ui.projectId,
        headingId: hMenu.getAttribute("data-heading-menu"),
      });
      return;
    }

    // 7. Project completed disclosure
    if (e.target.closest("[data-toggle-proj-done]")) {
      ui.showProjectCompleted = !ui.showProjectCompleted;
      render();
      return;
    }

    // 8. Expand task inline
    const expRow = e.target.closest("[data-expand-task]");
    if (expRow) {
      expandTask(expRow.getAttribute("data-expand-task"));
      return;
    }
  });

  // Inline card live inputs (title, notes, checklist add)
  elDetailBody.addEventListener("input", (e) => {
    if (e.target.classList.contains("card-title-input")) {
      const val = e.target.value;
      if (ui.draftTask) {
        ui.draftTask.title = val;
      } else if (ui.expandedTaskId && val.trim()) {
        store.updateTask(ui.expandedTaskId, { title: val });
      }
    } else if (e.target.classList.contains("card-notes-input")) {
      autoSizeTextarea(e.target);
      const val = e.target.value;
      if (ui.draftTask) {
        ui.draftTask.notes = val;
      } else if (ui.expandedTaskId) {
        store.updateTask(ui.expandedTaskId, { notes: val });
      }
    }
  });

  elDetailBody.addEventListener("keydown", (e) => {
    if (e.target.id === "cl-add-input" && e.key === "Enter") {
      e.preventDefault();
      const text = e.target.value.trim();
      if (!text) return;
      if (ui.draftTask) {
        ui.draftTask.checklist.push({ id: Model.createId(), text: text, completed: false });
        render();
      } else if (ui.expandedTaskId) {
        store.addChecklistItem(ui.expandedTaskId, text);
        render();
      }
      const inp = $("cl-add-input");
      if (inp) inp.focus();
    } else if (e.target.classList.contains("card-title-input") && e.key === "Enter") {
      e.preventDefault();
      if (ui.draftTask) commitDraftTask();
      else collapseExpanded();
    }
  });

  // Tap blank area inside detail scroll to collapse expanded card
  $("detail-scroll").addEventListener("click", (e) => {
    if (!ui.expandedTaskId && !ui.draftTask) return;
    if (e.target.closest(".task-card") || e.target.closest(".task-row")) return;
    if (ui.draftTask) commitDraftTask();
    else collapseExpanded();
  });

  // Overlay clicks
  elOverlayBackdrop.addEventListener("click", closeOverlay);

  elOverlaySheet.addEventListener("click", (e) => {
    if (e.target.closest("[data-close-overlay]")) {
      closeOverlay();
      return;
    }

    const today = store.currentToday();

    // When presets
    const whenBtn = e.target.closest("[data-when-preset]");
    if (whenBtn) {
      const p = whenBtn.getAttribute("data-when-preset");
      if (p === "today") applyToActiveTask({ date: today, evening: false, anytime: false });
      else if (p === "evening") applyToActiveTask({ date: today, evening: true, anytime: false });
      else if (p === "tomorrow")
        applyToActiveTask({ date: Model.addDays(today, 1), evening: false, anytime: false });
      else if (p === "anytime") applyToActiveTask({ date: null, evening: false, anytime: true });
      else if (p === "clear") applyToActiveTask({ date: null, evening: false, anytime: false });
      closeOverlay();
      return;
    }

    // Calendar step
    const calStep = e.target.closest("[data-cal-step]");
    if (calStep) {
      const delta = Number(calStep.getAttribute("data-cal-step"));
      ui.calMonth += delta;
      if (ui.calMonth < 0) { ui.calMonth = 11; ui.calYear -= 1; }
      else if (ui.calMonth > 11) { ui.calMonth = 0; ui.calYear += 1; }
      renderOverlay();
      return;
    }

    // Calendar day pick
    const calPick = e.target.closest("[data-cal-pick]");
    if (calPick) {
      const ymd = calPick.getAttribute("data-cal-pick");
      const mode = calPick.getAttribute("data-cal-mode");
      if (mode === "when") {
        applyToActiveTask({ date: ymd, evening: false, anytime: false });
      } else {
        applyToActiveTask({ deadline: ymd });
      }
      closeOverlay();
      return;
    }

    if (e.target.closest("[data-deadline-clear]")) {
      applyToActiveTask({ deadline: null });
      closeOverlay();
      return;
    }

    // Project picker
    const pickProj = e.target.closest("[data-pick-proj]");
    if (pickProj) {
      const pid = pickProj.getAttribute("data-pick-proj") || null;
      const hid = pickProj.getAttribute("data-pick-head") || null;
      applyToActiveTask({ projectId: pid, headingId: hid });
      closeOverlay();
      return;
    }

    // Project FAB choice
    const fabChoice = e.target.closest("[data-fab-choice]");
    if (fabChoice) {
      const ch = fabChoice.getAttribute("data-fab-choice");
      closeOverlay();
      if (ch === "task") startNewTaskDraft();
      else openOverlay({ type: "newHeading", projectId: ui.projectId });
      return;
    }

    // New Project submit
    if (e.target.closest("[data-submit-new-project]")) {
      const name = ($("input-proj-name") || {}).value || "";
      const notes = ($("input-proj-notes") || {}).value || "";
      const res = store.addProject(name, notes);
      if (!res.ok) { showToast(res.error || "创建失败"); return; }
      closeOverlay();
      openView("project", res.project.id);
      return;
    }

    // Rename Project submit
    const renProj = e.target.closest("[data-submit-rename-project]");
    if (renProj) {
      const pid = renProj.getAttribute("data-submit-rename-project");
      const name = ($("input-rename-proj") || {}).value || "";
      const res = store.renameProject(pid, name);
      if (!res.ok) { showToast(res.error || "保存失败"); return; }
      closeOverlay();
      render();
      return;
    }

    // Confirm Delete Project
    const delProj = e.target.closest("[data-confirm-del-proj]");
    if (delProj) {
      const pid = delProj.getAttribute("data-confirm-del-proj");
      const mode = delProj.getAttribute("data-del-mode");
      store.deleteProject(pid, { mode: mode });
      closeOverlay();
      goOverview();
      showToast("已删除项目");
      return;
    }

    // New Heading submit
    const newHead = e.target.closest("[data-submit-new-heading]");
    if (newHead) {
      const pid = newHead.getAttribute("data-submit-new-heading");
      const title = ($("input-heading-title") || {}).value || "";
      const res = store.addHeading(pid, title);
      if (!res.ok) { showToast(res.error || "添加失败"); return; }
      closeOverlay();
      render();
      return;
    }

    // Heading Menu actions
    const hAddTask = e.target.closest("[data-heading-add-task]");
    if (hAddTask) {
      const hid = hAddTask.getAttribute("data-heading-add-task");
      closeOverlay();
      startNewTaskDraft({ projectId: ui.projectId, headingId: hid });
      return;
    }
    const hRen = e.target.closest("[data-heading-rename]");
    if (hRen) {
      openOverlay({
        type: "renameHeading",
        projectId: ui.projectId,
        headingId: hRen.getAttribute("data-heading-rename"),
      });
      return;
    }
    const hDel = e.target.closest("[data-heading-delete]");
    if (hDel) {
      store.deleteHeading(ui.projectId, hDel.getAttribute("data-heading-delete"));
      closeOverlay();
      render();
      showToast("已删除分组");
      return;
    }
    const subRenHead = e.target.closest("[data-submit-rename-heading]");
    if (subRenHead) {
      const hid = subRenHead.getAttribute("data-submit-rename-heading");
      const title = ($("input-rename-heading") || {}).value || "";
      const res = store.renameHeading(ui.projectId, hid, title);
      if (!res.ok) { showToast(res.error || "保存失败"); return; }
      closeOverlay();
      render();
      return;
    }

    // Detail menu actions
    const menuAct = e.target.closest("[data-menu-action]");
    if (menuAct) {
      const act = menuAct.getAttribute("data-menu-action");
      if (act === "newHeading") openOverlay({ type: "newHeading", projectId: ui.projectId });
      else if (act === "renameProject") openOverlay({ type: "renameProject", projectId: ui.projectId });
      else if (act === "deleteProject") openOverlay({ type: "deleteProject", projectId: ui.projectId });
      else if (act === "backup") openOverlay({ type: "backup" });
      return;
    }

    // Backup actions
    const bkAct = e.target.closest("[data-backup-action]");
    if (bkAct) {
      const act = bkAct.getAttribute("data-backup-action");
      if (act === "export") { closeOverlay(); triggerExport(); }
      else if (act === "importMerge") { closeOverlay(); triggerImport("merge"); }
      else if (act === "importReplace") { closeOverlay(); triggerImport("replace"); }
      return;
    }
  });

  // ================= NATIVE BRIDGE & BACK NAVIGATION =================
  function handleBack() {
    if (ui.overlay) {
      closeOverlay();
      return true;
    }
    if (ui.draftTask) {
      commitDraftTask();
      return true;
    }
    if (ui.expandedTaskId) {
      collapseExpanded();
      return true;
    }
    if (ui.screen === "overview" && ui.searchQuery.trim().length > 0) {
      ui.searchQuery = "";
      elSearchInput.value = "";
      render();
      return true;
    }
    if (ui.screen === "detail") {
      goOverview();
      return true;
    }
    return false;
  }

  function onNativeExportResult(ok, msg) {
    showToast(ok ? "备份已导出" : msg || "导出已取消");
  }

  function onNativeImportResult(ok, base64OrMsg, mode) {
    if (!ok) {
      showToast(base64OrMsg || "导入已取消");
      return;
    }
    try {
      const bin = atob(base64OrMsg);
      const bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const text = new TextDecoder("utf-8").decode(bytes);
      const res = store.importJSON(text, { mode: mode || ui.pendingImportMode || "merge" });
      if (res.ok) {
        showBanner(null);
        showToast(mode === "replace" ? "已覆盖导入备份" : "已合并导入备份");
        render();
      } else {
        showToast(res.error || "导入失败");
      }
    } catch (err) {
      showToast("备份文件解析失败");
    }
  }

  root.QingdanApp = {
    handleBack: handleBack,
    onNativeExportResult: onNativeExportResult,
    onNativeImportResult: onNativeImportResult,
    openView: openView,
    goOverview: goOverview,
    expandTask: expandTask,
  };

  if (!loadRes.ok && loadRes.error) {
    showBanner(loadRes.error.message || "本地存储加载异常");
  }

  render();
})(typeof globalThis !== "undefined" ? globalThis : window);
