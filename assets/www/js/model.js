(function (root) {
  "use strict";

  const SCHEMA_VERSION = 2;

  function pad2(n) {
    return String(n).padStart(2, "0");
  }

  function localDateString(date) {
    const d = date instanceof Date ? date : new Date(date);
    return d.getFullYear() + "-" + pad2(d.getMonth() + 1) + "-" + pad2(d.getDate());
  }

  function isValidYmd(str) {
    if (typeof str !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(str)) return false;
    const parts = str.split("-").map(Number);
    const y = parts[0];
    const m = parts[1];
    const day = parts[2];
    if (m < 1 || m > 12 || day < 1 || day > 31) return false;
    const dt = new Date(y, m - 1, day);
    return dt.getFullYear() === y && dt.getMonth() === m - 1 && dt.getDate() === day;
  }

  function parseYmd(str) {
    if (!isValidYmd(str)) return null;
    const parts = str.split("-").map(Number);
    return new Date(parts[0], parts[1] - 1, parts[2]);
  }

  function addDays(ymd, days) {
    const dt = parseYmd(ymd);
    if (!dt) return null;
    dt.setDate(dt.getDate() + days);
    return localDateString(dt);
  }

  function diffDays(aYmd, bYmd) {
    const a = parseYmd(aYmd);
    const b = parseYmd(bYmd);
    if (!a || !b) return 0;
    const utcA = Date.UTC(a.getFullYear(), a.getMonth(), a.getDate());
    const utcB = Date.UTC(b.getFullYear(), b.getMonth(), b.getDate());
    return Math.round((utcA - utcB) / 86400000);
  }

  function nowISO(now) {
    if (now instanceof Date) return now.toISOString();
    if (typeof now === "string") {
      const parsed = new Date(now);
      if (!Number.isNaN(parsed.getTime())) return parsed.toISOString();
    }
    return new Date().toISOString();
  }

  function createId() {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
    return "id_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 10);
  }

  function normalizeTitle(str) {
    return typeof str === "string" ? str.trim() : "";
  }

  function normalizeNotes(str) {
    return typeof str === "string" ? str : "";
  }

  function normalizeChecklist(list) {
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    const out = [];
    for (const raw of list) {
      if (!raw || typeof raw !== "object") continue;
      const text = normalizeTitle(raw.text);
      if (!text) continue;
      let id = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : createId();
      if (seen.has(id)) id = createId();
      seen.add(id);
      out.push({
        id: id,
        text: text,
        completed: !!raw.completed,
      });
    }
    return out;
  }

  function normalizeHeadings(list) {
    if (!Array.isArray(list)) return [];
    const seen = new Set();
    const out = [];
    for (const raw of list) {
      if (!raw || typeof raw !== "object") continue;
      const title = normalizeTitle(raw.title);
      if (!title) continue;
      let id = typeof raw.id === "string" && raw.id.trim() ? raw.id.trim() : createId();
      if (seen.has(id)) id = createId();
      seen.add(id);
      out.push({ id: id, title: title });
    }
    return out;
  }

  function createEmptyState() {
    return {
      schemaVersion: SCHEMA_VERSION,
      projects: [],
      tasks: [],
    };
  }

  function validateState(raw) {
    if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
      return { ok: false, error: "数据格式无效：根节点必须是对象" };
    }
    if (
      raw.schemaVersion !== undefined &&
      raw.schemaVersion !== 1 &&
      raw.schemaVersion !== SCHEMA_VERSION
    ) {
      return { ok: false, error: "不支持的数据版本：" + raw.schemaVersion };
    }
    if (!Array.isArray(raw.projects) || !Array.isArray(raw.tasks)) {
      return { ok: false, error: "数据缺少 projects 或 tasks 列表" };
    }

    const projects = [];
    const projectIds = new Set();
    const projectHeadingMap = new Map();
    const fallbackNow = new Date().toISOString();

    for (const p of raw.projects) {
      if (!p || typeof p !== "object") {
        return { ok: false, error: "项目条目格式无效" };
      }
      const id = typeof p.id === "string" && p.id.trim() ? p.id.trim() : "";
      const name = normalizeTitle(p.name);
      if (!id || !name) {
        return { ok: false, error: "项目缺少有效的 id 或名称" };
      }
      if (projectIds.has(id)) {
        return { ok: false, error: "存在重复的项目 id：" + id };
      }
      projectIds.add(id);
      const headings = normalizeHeadings(p.headings);
      projectHeadingMap.set(id, new Set(headings.map((h) => h.id)));
      projects.push({
        id: id,
        name: name,
        notes: normalizeNotes(p.notes),
        headings: headings,
        createdAt: typeof p.createdAt === "string" && p.createdAt ? p.createdAt : fallbackNow,
        updatedAt: typeof p.updatedAt === "string" && p.updatedAt ? p.updatedAt : fallbackNow,
      });
    }

    const tasks = [];
    const taskIds = new Set();
    for (const t of raw.tasks) {
      if (!t || typeof t !== "object") {
        return { ok: false, error: "任务条目格式无效" };
      }
      const id = typeof t.id === "string" && t.id.trim() ? t.id.trim() : "";
      const title = normalizeTitle(t.title);
      if (!id || !title) {
        return { ok: false, error: "任务缺少有效的 id 或标题" };
      }
      if (taskIds.has(id)) {
        return { ok: false, error: "存在重复的任务 id：" + id };
      }
      let date = null;
      if (t.date != null && t.date !== "") {
        if (!isValidYmd(t.date)) {
          return { ok: false, error: "任务日期格式无效：" + t.date };
        }
        date = t.date;
      }
      let deadline = null;
      if (t.deadline != null && t.deadline !== "") {
        if (!isValidYmd(t.deadline)) {
          return { ok: false, error: "截止日期格式无效：" + t.deadline };
        }
        deadline = t.deadline;
      }
      const projectId =
        typeof t.projectId === "string" && projectIds.has(t.projectId) ? t.projectId : null;
      const validHeadings = projectId ? projectHeadingMap.get(projectId) : null;
      const headingId =
        projectId && typeof t.headingId === "string" && validHeadings && validHeadings.has(t.headingId)
          ? t.headingId
          : null;
      const completed = !!t.completed;
      const createdAt = typeof t.createdAt === "string" && t.createdAt ? t.createdAt : fallbackNow;
      const updatedAt = typeof t.updatedAt === "string" && t.updatedAt ? t.updatedAt : createdAt;
      const completedAt = completed
        ? typeof t.completedAt === "string" && t.completedAt
          ? t.completedAt
          : updatedAt
        : null;

      taskIds.add(id);
      tasks.push({
        id: id,
        title: title,
        notes: normalizeNotes(t.notes),
        projectId: projectId,
        headingId: headingId,
        date: date,
        evening: !!t.evening && !!date,
        deadline: deadline,
        anytime: !!t.anytime,
        checklist: normalizeChecklist(t.checklist),
        completed: completed,
        completedAt: completedAt,
        createdAt: createdAt,
        updatedAt: updatedAt,
      });
    }

    return {
      ok: true,
      state: {
        schemaVersion: SCHEMA_VERSION,
        projects: projects,
        tasks: tasks,
      },
    };
  }

  function mergeStates(baseState, incomingState) {
    const baseCheck = validateState(baseState);
    const incCheck = validateState(incomingState);
    if (!baseCheck.ok) return baseCheck;
    if (!incCheck.ok) return incCheck;

    const projMap = new Map();
    for (const p of baseCheck.state.projects) projMap.set(p.id, p);
    for (const p of incCheck.state.projects) {
      const prev = projMap.get(p.id);
      if (!prev || (p.updatedAt || "") >= (prev.updatedAt || "")) {
        projMap.set(p.id, p);
      }
    }

    const taskMap = new Map();
    for (const t of baseCheck.state.tasks) taskMap.set(t.id, t);
    for (const t of incCheck.state.tasks) {
      const prev = taskMap.get(t.id);
      if (!prev || (t.updatedAt || "") >= (prev.updatedAt || "")) {
        taskMap.set(t.id, t);
      }
    }

    const validProjIds = new Set(projMap.keys());
    const projHeadings = new Map();
    for (const p of projMap.values()) {
      projHeadings.set(p.id, new Set((p.headings || []).map((h) => h.id)));
    }
    const mergedTasks = Array.from(taskMap.values()).map((t) => {
      const pid = t.projectId && validProjIds.has(t.projectId) ? t.projectId : null;
      const hid =
        pid && t.headingId && projHeadings.get(pid) && projHeadings.get(pid).has(t.headingId)
          ? t.headingId
          : null;
      return Object.assign({}, t, { projectId: pid, headingId: hid });
    });

    return {
      ok: true,
      state: {
        schemaVersion: SCHEMA_VERSION,
        projects: Array.from(projMap.values()),
        tasks: mergedTasks,
      },
    };
  }

  function isOverdue(task, today) {
    if (!task || task.completed) return false;
    if (task.date && task.date < today) return true;
    if (task.deadline && task.deadline < today) return true;
    return false;
  }

  function getDeadlineInfo(deadline, today) {
    if (!deadline || !isValidYmd(deadline)) return null;
    const diff = diffDays(deadline, today);
    if (diff < 0) {
      return {
        diff: diff,
        overdue: true,
        today: false,
        soon: false,
        label: "已过期 " + Math.abs(diff) + " 天",
      };
    }
    if (diff === 0) {
      return {
        diff: 0,
        overdue: false,
        today: true,
        soon: true,
        label: "今天截止",
      };
    }
    return {
      diff: diff,
      overdue: false,
      today: false,
      soon: diff <= 3,
      label: "剩 " + diff + " 天",
    };
  }

  function isAnytimeTask(task, today) {
    if (!task) return false;
    if (task.date && task.date > today) return false;
    if (task.anytime) return true;
    if (task.projectId != null) return true;
    return false;
  }

  function sortTasksDefault(list) {
    return list.slice().sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return (a.createdAt || "").localeCompare(b.createdAt || "");
    });
  }

  function filterInbox(tasks, options) {
    const showCompleted = !!(options && options.showCompleted);
    const list = (tasks || []).filter((t) => {
      if (!showCompleted && t.completed) return false;
      return t.projectId == null && t.date == null && !t.anytime;
    });
    return sortTasksDefault(list);
  }

  function filterToday(tasks, today, options) {
    const showCompleted = !!(options && options.showCompleted);
    const list = (tasks || []).filter((t) => {
      if (!showCompleted && t.completed) return false;
      if (t.date && t.date <= today) return true;
      if (!t.date && t.deadline && t.deadline <= today) return true;
      return false;
    });
    return list.slice().sort((a, b) => {
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      const aOver = isOverdue(a, today);
      const bOver = isOverdue(b, today);
      if (aOver !== bOver) return aOver ? -1 : 1;
      if (!!a.evening !== !!b.evening) return a.evening ? 1 : -1;
      if (a.date !== b.date) return (a.date || "").localeCompare(b.date || "");
      return (a.createdAt || "").localeCompare(b.createdAt || "");
    });
  }

  function splitTodaySections(tasks, today) {
    const all = filterToday(tasks, today, { showCompleted: false });
    const main = [];
    const evening = [];
    for (const t of all) {
      if (t.evening && !isOverdue(t, today)) {
        evening.push(t);
      } else {
        main.push(t);
      }
    }
    return { main: main, evening: evening, all: all };
  }

  function filterPlanned(tasks, today, options) {
    const showCompleted = !!(options && options.showCompleted);
    const list = (tasks || []).filter((t) => {
      if (!showCompleted && t.completed) return false;
      return t.date != null && t.date > today;
    });
    return list.slice().sort((a, b) => {
      if (a.date !== b.date) return (a.date || "").localeCompare(b.date || "");
      if (a.completed !== b.completed) return a.completed ? 1 : -1;
      return (a.createdAt || "").localeCompare(b.createdAt || "");
    });
  }

  function filterAnytime(tasks, today, options) {
    const showCompleted = !!(options && options.showCompleted);
    const list = (tasks || []).filter((t) => {
      if (!showCompleted && t.completed) return false;
      return isAnytimeTask(t, today);
    });
    return sortTasksDefault(list);
  }

  function filterProject(tasks, projectId, options) {
    const showCompleted = !!(options && options.showCompleted);
    const list = (tasks || []).filter((t) => {
      if (t.projectId !== projectId) return false;
      if (!showCompleted && t.completed) return false;
      return true;
    });
    return sortTasksDefault(list);
  }

  function groupProjectTasksByHeadings(project, tasks) {
    const openTasks = filterProject(tasks, project.id, { showCompleted: false });
    const unheaded = [];
    const byHeading = new Map();
    const headings = Array.isArray(project.headings) ? project.headings : [];
    for (const h of headings) byHeading.set(h.id, []);

    for (const t of openTasks) {
      if (t.headingId && byHeading.has(t.headingId)) {
        byHeading.get(t.headingId).push(t);
      } else {
        unheaded.push(t);
      }
    }

    const sections = headings.map((h) => ({
      heading: h,
      tasks: byHeading.get(h.id) || [],
    }));
    const completedTasks = (tasks || [])
      .filter((t) => t.projectId === project.id && t.completed)
      .sort((a, b) => (b.completedAt || b.updatedAt || "").localeCompare(a.completedAt || a.updatedAt || ""));

    return { unheaded: unheaded, sections: sections, completedTasks: completedTasks };
  }

  function filterLogbook(tasks) {
    return (tasks || [])
      .filter((t) => t.completed)
      .slice()
      .sort((a, b) => (b.completedAt || b.updatedAt || "").localeCompare(a.completedAt || a.updatedAt || ""));
  }

  function groupLogbookByDate(tasks) {
    const list = filterLogbook(tasks);
    const groups = [];
    const map = new Map();
    for (const t of list) {
      const iso = t.completedAt || t.updatedAt || t.createdAt;
      const ymd = iso ? localDateString(new Date(iso)) : "未知日期";
      if (!map.has(ymd)) {
        const g = { date: ymd, tasks: [] };
        map.set(ymd, g);
        groups.push(g);
      }
      map.get(ymd).tasks.push(t);
    }
    return groups;
  }

  function getChecklistStats(task) {
    const list = task && Array.isArray(task.checklist) ? task.checklist : [];
    const total = list.length;
    let completed = 0;
    for (const item of list) {
      if (item && item.completed) completed += 1;
    }
    return { total: total, completed: completed };
  }

  function getProjectProgress(tasks, projectId) {
    let total = 0;
    let completed = 0;
    for (const t of tasks || []) {
      if (t.projectId !== projectId) continue;
      total += 1;
      if (t.completed) completed += 1;
    }
    const open = total - completed;
    const percent = total === 0 ? 0 : Math.round((completed / total) * 100);
    return { total: total, completed: completed, open: open, percent: percent };
  }

  function groupByDate(tasks) {
    const groups = [];
    const index = new Map();
    for (const task of tasks) {
      const key = task.date || "";
      if (!index.has(key)) {
        const group = { date: task.date || null, tasks: [] };
        index.set(key, group);
        groups.push(group);
      }
      index.get(key).tasks.push(task);
    }
    return groups;
  }

  function getWeekdayLabel(ymd) {
    const dt = parseYmd(ymd);
    if (!dt) return "";
    const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
    return weekdays[dt.getDay()];
  }

  function formatDateParts(ymd, today) {
    const dt = parseYmd(ymd);
    if (!dt) return { day: "", weekday: "", month: "", relative: "" };
    const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
    const diff = diffDays(ymd, today);
    let relative = "";
    if (diff === 0) relative = "今天";
    else if (diff === 1) relative = "明天";
    else if (diff === -1) relative = "昨天";
    const todayYear = parseYmd(today) ? parseYmd(today).getFullYear() : dt.getFullYear();
    const monthStr =
      dt.getFullYear() === todayYear
        ? dt.getMonth() + 1 + "月"
        : dt.getFullYear() + "年" + (dt.getMonth() + 1) + "月";
    return {
      day: String(dt.getDate()),
      weekday: weekdays[dt.getDay()],
      month: monthStr,
      relative: relative,
    };
  }

  function formatDateLabel(ymd, today) {
    if (!ymd) return "";
    if (ymd === today) return "今天";
    if (ymd === addDays(today, -1)) return "昨天";
    if (ymd === addDays(today, 1)) return "明天";
    const dt = parseYmd(ymd);
    if (!dt) return ymd;
    const todayDt = parseYmd(today);
    const weekdays = ["周日", "周一", "周二", "周三", "周四", "周五", "周六"];
    const wk = weekdays[dt.getDay()];
    const m = dt.getMonth() + 1;
    const d = dt.getDate();
    if (todayDt && dt.getFullYear() === todayDt.getFullYear()) {
      return m + "月" + d + "日 " + wk;
    }
    return dt.getFullYear() + "年" + m + "月" + d + "日 " + wk;
  }

  function getCounts(state, today) {
    const tasks = (state && state.tasks) || [];
    const todayList = filterToday(tasks, today, { showCompleted: false });
    const overdueCount = todayList.filter((t) => isOverdue(t, today)).length;
    const counts = {
      inbox: filterInbox(tasks, { showCompleted: false }).length,
      today: todayList.length,
      overdue: overdueCount,
      planned: filterPlanned(tasks, today, { showCompleted: false }).length,
      anytime: filterAnytime(tasks, today, { showCompleted: false }).length,
      logbook: filterLogbook(tasks).length,
      projects: {},
    };
    for (const p of (state && state.projects) || []) {
      counts.projects[p.id] = getProjectProgress(tasks, p.id);
    }
    return counts;
  }

  function searchAll(state, query) {
    const q = normalizeTitle(query).toLowerCase();
    if (!q) return { projects: [], tasks: [] };
    const projects = (state.projects || []).filter(
      (p) => p.name.toLowerCase().includes(q) || (p.notes || "").toLowerCase().includes(q)
    );
    const tasks = (state.tasks || []).filter((t) => {
      if (t.title.toLowerCase().includes(q)) return true;
      if ((t.notes || "").toLowerCase().includes(q)) return true;
      if (Array.isArray(t.checklist) && t.checklist.some((c) => c.text.toLowerCase().includes(q))) {
        return true;
      }
      return false;
    });
    return { projects: projects, tasks: sortTasksDefault(tasks) };
  }

  const QingdanModel = {
    SCHEMA_VERSION: SCHEMA_VERSION,
    localDateString: localDateString,
    isValidYmd: isValidYmd,
    parseYmd: parseYmd,
    addDays: addDays,
    diffDays: diffDays,
    nowISO: nowISO,
    createId: createId,
    normalizeTitle: normalizeTitle,
    normalizeNotes: normalizeNotes,
    normalizeChecklist: normalizeChecklist,
    normalizeHeadings: normalizeHeadings,
    createEmptyState: createEmptyState,
    validateState: validateState,
    mergeStates: mergeStates,
    isOverdue: isOverdue,
    getDeadlineInfo: getDeadlineInfo,
    isAnytimeTask: isAnytimeTask,
    filterInbox: filterInbox,
    filterToday: filterToday,
    splitTodaySections: splitTodaySections,
    filterPlanned: filterPlanned,
    filterAnytime: filterAnytime,
    filterProject: filterProject,
    groupProjectTasksByHeadings: groupProjectTasksByHeadings,
    filterLogbook: filterLogbook,
    groupLogbookByDate: groupLogbookByDate,
    getChecklistStats: getChecklistStats,
    getProjectProgress: getProjectProgress,
    groupByDate: groupByDate,
    getWeekdayLabel: getWeekdayLabel,
    formatDateParts: formatDateParts,
    formatDateLabel: formatDateLabel,
    getCounts: getCounts,
    searchAll: searchAll,
  };

  root.QingdanModel = QingdanModel;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = QingdanModel;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
