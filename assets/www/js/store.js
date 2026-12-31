(function (root) {
  "use strict";

  const Model =
    root.QingdanModel || (typeof require === "function" ? require("./model.js") : null);
  if (!Model) {
    throw new Error("QingdanModel must be loaded before QingdanStore");
  }

  const DEFAULT_KEY = "qingdan_tasks_v1";

  function cloneState(state) {
    return JSON.parse(JSON.stringify(state));
  }

  function createMemoryStorage(initial) {
    const map = new Map();
    if (initial && typeof initial === "object") {
      for (const k of Object.keys(initial)) {
        map.set(k, String(initial[k]));
      }
    }
    return {
      getItem: function (key) {
        return map.has(key) ? map.get(key) : null;
      },
      setItem: function (key, value) {
        map.set(key, String(value));
      },
      removeItem: function (key) {
        map.delete(key);
      },
    };
  }

  function createHybridStorage(options) {
    const nativeBridge = options && options.nativeBridge ? options.nativeBridge : null;
    const webStorage = options && options.webStorage ? options.webStorage : null;

    return {
      getItem: function (key) {
        let nativeVal = null;
        if (nativeBridge && typeof nativeBridge.readState === "function") {
          try {
            const raw = nativeBridge.readState();
            if (typeof raw === "string" && raw.length > 0) nativeVal = raw;
          } catch (e) {}
        }
        if (nativeVal !== null) {
          if (webStorage) {
            try {
              webStorage.setItem(key, nativeVal);
            } catch (e) {}
          }
          return nativeVal;
        }
        if (webStorage) {
          try {
            const webVal = webStorage.getItem(key);
            if (typeof webVal === "string" && webVal.length > 0) {
              if (nativeBridge && typeof nativeBridge.writeState === "function") {
                try {
                  nativeBridge.writeState(webVal);
                } catch (e) {}
              }
              return webVal;
            }
          } catch (e) {}
        }
        return null;
      },
      setItem: function (key, value) {
        const str = String(value);
        let nativeOk = false;
        let webOk = false;
        let lastErr = null;
        if (nativeBridge && typeof nativeBridge.writeState === "function") {
          try {
            nativeOk = !!nativeBridge.writeState(str);
            if (!nativeOk) lastErr = new Error("Native file write returned false");
          } catch (e) {
            lastErr = e;
          }
        }
        if (webStorage) {
          try {
            webStorage.setItem(key, str);
            webOk = true;
          } catch (e) {
            lastErr = e;
          }
        }
        if (!nativeOk && !webOk) {
          throw lastErr || new Error("No available storage backend");
        }
      },
      removeItem: function (key) {
        if (webStorage) {
          try {
            webStorage.removeItem(key);
          } catch (e) {}
        }
      },
    };
  }

  function createStore(options) {
    const opts = options || {};
    const key = opts.key || DEFAULT_KEY;
    const storage =
      opts.storage ||
      (typeof localStorage !== "undefined" ? localStorage : createMemoryStorage());

    function getNow() {
      if (typeof opts.now === "function") return opts.now();
      if (opts.now instanceof Date) return opts.now;
      if (typeof opts.now === "string") return new Date(opts.now);
      return new Date();
    }

    function currentToday() {
      return Model.localDateString(getNow());
    }

    let state = Model.createEmptyState();
    let loadError = null;
    let persistError = null;
    let readOnlyCorrupt = false;

    function persist() {
      try {
        storage.setItem(key, JSON.stringify(state));
        persistError = null;
        readOnlyCorrupt = false;
        return { ok: true };
      } catch (err) {
        persistError = {
          code: "STORAGE_WRITE_FAILED",
          message: err && err.message ? err.message : "本地存储写入失败",
        };
        return { ok: false, error: persistError };
      }
    }

    function load() {
      loadError = null;
      readOnlyCorrupt = false;
      let raw;
      try {
        raw = storage.getItem(key);
      } catch (err) {
        loadError = {
          code: "STORAGE_READ_FAILED",
          message: err && err.message ? err.message : "无法读取本地存储",
        };
        state = Model.createEmptyState();
        return { ok: false, state: cloneState(state), error: loadError };
      }

      if (raw == null || raw === "") {
        state = Model.createEmptyState();
        return { ok: true, state: cloneState(state), error: null };
      }

      let parsed;
      try {
        parsed = JSON.parse(raw);
      } catch (err) {
        loadError = {
          code: "STORAGE_CORRUPT",
          message: "本地保存的数据已损坏，已阻止覆盖。请导出或重新导入备份。",
        };
        readOnlyCorrupt = true;
        state = Model.createEmptyState();
        return { ok: false, state: cloneState(state), error: loadError };
      }

      const checked = Model.validateState(parsed);
      if (!checked.ok) {
        loadError = {
          code: "STORAGE_CORRUPT",
          message: "本地数据结构无效：" + checked.error,
        };
        readOnlyCorrupt = true;
        state = Model.createEmptyState();
        return { ok: false, state: cloneState(state), error: loadError };
      }

      state = checked.state;
      return { ok: true, state: cloneState(state), error: null };
    }

    function fail(code, message, extra) {
      return Object.assign({ ok: false, code: code, error: message }, extra || {});
    }

    function ensureWritable() {
      if (readOnlyCorrupt) {
        return fail("STORAGE_CORRUPT", "当前本地数据处于损坏保护状态，请先导入备份或重置");
      }
      return null;
    }

    function resultOk(extra) {
      const saved = persist();
      if (!saved.ok) {
        return Object.assign(
          {
            ok: false,
            code: "STORAGE_WRITE_FAILED",
            error: saved.error.message,
            persisted: false,
            state: cloneState(state),
          },
          extra || {}
        );
      }
      return Object.assign({ ok: true, persisted: true, state: cloneState(state) }, extra || {});
    }

    function addProject(name, notes) {
      const blocked = ensureWritable();
      if (blocked) return blocked;
      const trimmed = Model.normalizeTitle(name);
      if (!trimmed) return fail("INVALID_INPUT", "项目名称不能为空");
      const ts = Model.nowISO(getNow());
      const project = {
        id: Model.createId(),
        name: trimmed,
        notes: Model.normalizeNotes(notes),
        headings: [],
        createdAt: ts,
        updatedAt: ts,
      };
      state.projects.push(project);
      return resultOk({ project: cloneState(project) });
    }

    function renameProject(projectId, name) {
      return updateProject(projectId, { name: name });
    }

    function updateProject(projectId, changes) {
      const blocked = ensureWritable();
      if (blocked) return blocked;
      const project = state.projects.find((p) => p.id === projectId);
      if (!project) return fail("NOT_FOUND", "项目不存在");
      if (changes && Object.prototype.hasOwnProperty.call(changes, "name")) {
        const trimmed = Model.normalizeTitle(changes.name);
        if (!trimmed) return fail("INVALID_INPUT", "项目名称不能为空");
        project.name = trimmed;
      }
      if (changes && Object.prototype.hasOwnProperty.call(changes, "notes")) {
        project.notes = Model.normalizeNotes(changes.notes);
      }
      project.updatedAt = Model.nowISO(getNow());
      return resultOk({ project: cloneState(project) });
    }

    function addHeading(projectId, title) {
      const blocked = ensureWritable();
      if (blocked) return blocked;
      const project = state.projects.find((p) => p.id === projectId);
      if (!project) return fail("NOT_FOUND", "项目不存在");
      const trimmed = Model.normalizeTitle(title);
      if (!trimmed) return fail("INVALID_INPUT", "分组标题不能为空");
      if (!Array.isArray(project.headings)) project.headings = [];
      const heading = { id: Model.createId(), title: trimmed };
      project.headings.push(heading);
      project.updatedAt = Model.nowISO(getNow());
      return resultOk({ project: cloneState(project), heading: cloneState(heading) });
    }

    function renameHeading(projectId, headingId, title) {
      const blocked = ensureWritable();
      if (blocked) return blocked;
      const project = state.projects.find((p) => p.id === projectId);
      if (!project) return fail("NOT_FOUND", "项目不存在");
      const heading = (project.headings || []).find((h) => h.id === headingId);
      if (!heading) return fail("NOT_FOUND", "分组不存在");
      const trimmed = Model.normalizeTitle(title);
      if (!trimmed) return fail("INVALID_INPUT", "分组标题不能为空");
      heading.title = trimmed;
      project.updatedAt = Model.nowISO(getNow());
      return resultOk({ project: cloneState(project), heading: cloneState(heading) });
    }

    function deleteHeading(projectId, headingId) {
      const blocked = ensureWritable();
      if (blocked) return blocked;
      const project = state.projects.find((p) => p.id === projectId);
      if (!project) return fail("NOT_FOUND", "项目不存在");
      const idx = (project.headings || []).findIndex((h) => h.id === headingId);
      if (idx === -1) return fail("NOT_FOUND", "分组不存在");
      project.headings.splice(idx, 1);
      const ts = Model.nowISO(getNow());
      for (const t of state.tasks) {
        if (t.projectId === projectId && t.headingId === headingId) {
          t.headingId = null;
          t.updatedAt = ts;
        }
      }
      project.updatedAt = ts;
      return resultOk({ project: cloneState(project) });
    }

    function deleteProject(projectId, deleteOptions) {
      const blocked = ensureWritable();
      if (blocked) return blocked;
      const idx = state.projects.findIndex((p) => p.id === projectId);
      if (idx === -1) return fail("NOT_FOUND", "项目不存在");
      const mode = (deleteOptions && deleteOptions.mode) || "keepTasks";
      state.projects.splice(idx, 1);
      const ts = Model.nowISO(getNow());
      if (mode === "deleteTasks") {
        state.tasks = state.tasks.filter((t) => t.projectId !== projectId);
      } else {
        for (const t of state.tasks) {
          if (t.projectId === projectId) {
            t.projectId = null;
            t.headingId = null;
            t.updatedAt = ts;
          }
        }
      }
      return resultOk();
    }

    function addTask(input) {
      const blocked = ensureWritable();
      if (blocked) return blocked;
      const data = input || {};
      const title = Model.normalizeTitle(data.title);
      if (!title) return fail("INVALID_INPUT", "任务标题不能为空");

      const projectId = data.projectId || null;
      let project = null;
      if (projectId) {
        project = state.projects.find((p) => p.id === projectId);
        if (!project) return fail("NOT_FOUND", "所选项目不存在");
      }

      let headingId = data.headingId || null;
      if (headingId) {
        if (!project || !(project.headings || []).some((h) => h.id === headingId)) {
          headingId = null;
        }
      }

      const date = data.date || null;
      if (date != null && !Model.isValidYmd(date)) {
        return fail("INVALID_INPUT", "日期格式无效");
      }

      const deadline = data.deadline || null;
      if (deadline != null && !Model.isValidYmd(deadline)) {
        return fail("INVALID_INPUT", "截止日期格式无效");
      }

      const ts = Model.nowISO(getNow());
      const task = {
        id: Model.createId(),
        title: title,
        notes: Model.normalizeNotes(data.notes),
        projectId: projectId,
        headingId: headingId,
        date: date,
        evening: !!data.evening && !!date,
        deadline: deadline,
        anytime: !!data.anytime,
        checklist: Model.normalizeChecklist(data.checklist),
        completed: false,
        completedAt: null,
        createdAt: ts,
        updatedAt: ts,
      };
      state.tasks.push(task);
      return resultOk({ task: cloneState(task) });
    }

    function updateTask(taskId, changes) {
      const blocked = ensureWritable();
      if (blocked) return blocked;
      const task = state.tasks.find((t) => t.id === taskId);
      if (!task) return fail("NOT_FOUND", "任务不存在");
      if (!changes || typeof changes !== "object") {
        return resultOk({ task: cloneState(task) });
      }

      if (Object.prototype.hasOwnProperty.call(changes, "title")) {
        const title = Model.normalizeTitle(changes.title);
        if (!title) return fail("INVALID_INPUT", "任务标题不能为空");
        task.title = title;
      }
      if (Object.prototype.hasOwnProperty.call(changes, "notes")) {
        task.notes = Model.normalizeNotes(changes.notes);
      }
      if (Object.prototype.hasOwnProperty.call(changes, "projectId")) {
        const projectId = changes.projectId || null;
        if (projectId && !state.projects.some((p) => p.id === projectId)) {
          return fail("NOT_FOUND", "所选项目不存在");
        }
        if (task.projectId !== projectId) {
          task.headingId = null;
        }
        task.projectId = projectId;
      }
      if (Object.prototype.hasOwnProperty.call(changes, "headingId")) {
        const hid = changes.headingId || null;
        if (!hid) {
          task.headingId = null;
        } else {
          const proj = state.projects.find((p) => p.id === task.projectId);
          if (proj && (proj.headings || []).some((h) => h.id === hid)) {
            task.headingId = hid;
          } else {
            task.headingId = null;
          }
        }
      }
      if (Object.prototype.hasOwnProperty.call(changes, "date")) {
        const date = changes.date || null;
        if (date != null && !Model.isValidYmd(date)) {
          return fail("INVALID_INPUT", "日期格式无效");
        }
        task.date = date;
        if (!date) task.evening = false;
      }
      if (Object.prototype.hasOwnProperty.call(changes, "evening")) {
        task.evening = !!changes.evening && !!task.date;
      }
      if (Object.prototype.hasOwnProperty.call(changes, "deadline")) {
        const deadline = changes.deadline || null;
        if (deadline != null && !Model.isValidYmd(deadline)) {
          return fail("INVALID_INPUT", "截止日期格式无效");
        }
        task.deadline = deadline;
      }
      if (Object.prototype.hasOwnProperty.call(changes, "anytime")) {
        task.anytime = !!changes.anytime;
      }
      if (Object.prototype.hasOwnProperty.call(changes, "checklist")) {
        if (!Array.isArray(changes.checklist)) {
          return fail("INVALID_INPUT", "子清单格式无效");
        }
        task.checklist = Model.normalizeChecklist(changes.checklist);
      }
      task.updatedAt = Model.nowISO(getNow());
      return resultOk({ task: cloneState(task) });
    }

    function addChecklistItem(taskId, text) {
      const blocked = ensureWritable();
      if (blocked) return blocked;
      const task = state.tasks.find((t) => t.id === taskId);
      if (!task) return fail("NOT_FOUND", "任务不存在");
      const trimmed = Model.normalizeTitle(text);
      if (!trimmed) return fail("INVALID_INPUT", "子清单内容不能为空");
      if (!Array.isArray(task.checklist)) task.checklist = [];
      const item = { id: Model.createId(), text: trimmed, completed: false };
      task.checklist.push(item);
      task.updatedAt = Model.nowISO(getNow());
      return resultOk({ task: cloneState(task), item: cloneState(item) });
    }

    function updateChecklistItem(taskId, itemId, text) {
      const blocked = ensureWritable();
      if (blocked) return blocked;
      const task = state.tasks.find((t) => t.id === taskId);
      if (!task) return fail("NOT_FOUND", "任务不存在");
      const item = (task.checklist || []).find((c) => c.id === itemId);
      if (!item) return fail("NOT_FOUND", "子清单项不存在");
      const trimmed = Model.normalizeTitle(text);
      if (!trimmed) return fail("INVALID_INPUT", "子清单内容不能为空");
      item.text = trimmed;
      task.updatedAt = Model.nowISO(getNow());
      return resultOk({ task: cloneState(task), item: cloneState(item) });
    }

    function toggleChecklistItem(taskId, itemId) {
      const blocked = ensureWritable();
      if (blocked) return blocked;
      const task = state.tasks.find((t) => t.id === taskId);
      if (!task) return fail("NOT_FOUND", "任务不存在");
      const item = (task.checklist || []).find((c) => c.id === itemId);
      if (!item) return fail("NOT_FOUND", "子清单项不存在");
      item.completed = !item.completed;
      task.updatedAt = Model.nowISO(getNow());
      return resultOk({ task: cloneState(task), item: cloneState(item) });
    }

    function moveChecklistItem(taskId, itemId, direction) {
      const blocked = ensureWritable();
      if (blocked) return blocked;
      const task = state.tasks.find((t) => t.id === taskId);
      if (!task) return fail("NOT_FOUND", "任务不存在");
      const list = task.checklist || [];
      const idx = list.findIndex((c) => c.id === itemId);
      if (idx === -1) return fail("NOT_FOUND", "子清单项不存在");
      const target = direction < 0 ? idx - 1 : idx + 1;
      if (target < 0 || target >= list.length) {
        return resultOk({ task: cloneState(task) });
      }
      const tmp = list[idx];
      list[idx] = list[target];
      list[target] = tmp;
      task.updatedAt = Model.nowISO(getNow());
      return resultOk({ task: cloneState(task) });
    }

    function deleteChecklistItem(taskId, itemId) {
      const blocked = ensureWritable();
      if (blocked) return blocked;
      const task = state.tasks.find((t) => t.id === taskId);
      if (!task) return fail("NOT_FOUND", "任务不存在");
      const before = (task.checklist || []).length;
      task.checklist = (task.checklist || []).filter((c) => c.id !== itemId);
      if (task.checklist.length === before) return fail("NOT_FOUND", "子清单项不存在");
      task.updatedAt = Model.nowISO(getNow());
      return resultOk({ task: cloneState(task) });
    }

    function toggleComplete(taskId) {
      const blocked = ensureWritable();
      if (blocked) return blocked;
      const task = state.tasks.find((t) => t.id === taskId);
      if (!task) return fail("NOT_FOUND", "任务不存在");
      const ts = Model.nowISO(getNow());
      task.completed = !task.completed;
      task.completedAt = task.completed ? ts : null;
      task.updatedAt = ts;
      return resultOk({ task: cloneState(task) });
    }

    function deleteTask(taskId) {
      const blocked = ensureWritable();
      if (blocked) return blocked;
      const idx = state.tasks.findIndex((t) => t.id === taskId);
      if (idx === -1) return fail("NOT_FOUND", "任务不存在");
      state.tasks.splice(idx, 1);
      return resultOk();
    }

    function exportJSON() {
      return JSON.stringify(cloneState(state), null, 2);
    }

    function importJSON(text, importOptions) {
      const mode = (importOptions && importOptions.mode) || "merge";
      let parsed;
      try {
        parsed = JSON.parse(text);
      } catch (err) {
        return fail("IMPORT_INVALID", "备份文件不是有效的 JSON");
      }
      const checked = Model.validateState(parsed);
      if (!checked.ok) return fail("IMPORT_INVALID", checked.error || "备份内容无效");
      const previous = cloneState(state);
      if (mode === "replace") {
        state = checked.state;
      } else {
        const merged = Model.mergeStates(state, checked.state);
        if (!merged.ok) return fail("IMPORT_INVALID", merged.error || "无法合并备份");
        state = merged.state;
      }
      const saved = persist();
      if (!saved.ok) {
        state = previous;
        return fail("STORAGE_WRITE_FAILED", saved.error.message || "保存失败", {
          error: saved.error,
          persisted: false,
        });
      }
      return { ok: true, persisted: true, mode: mode, state: cloneState(state) };
    }

    function getState() {
      return cloneState(state);
    }

    function getError() {
      return persistError || loadError;
    }

    return {
      key: key,
      load: load,
      getState: getState,
      getError: getError,
      currentToday: currentToday,
      addProject: addProject,
      renameProject: renameProject,
      updateProject: updateProject,
      addHeading: addHeading,
      renameHeading: renameHeading,
      deleteHeading: deleteHeading,
      deleteProject: deleteProject,
      addTask: addTask,
      updateTask: updateTask,
      addChecklistItem: addChecklistItem,
      updateChecklistItem: updateChecklistItem,
      toggleChecklistItem: toggleChecklistItem,
      moveChecklistItem: moveChecklistItem,
      deleteChecklistItem: deleteChecklistItem,
      toggleComplete: toggleComplete,
      deleteTask: deleteTask,
      exportJSON: exportJSON,
      importJSON: importJSON,
    };
  }

  const QingdanStore = {
    DEFAULT_KEY: DEFAULT_KEY,
    createStore: createStore,
    createMemoryStorage: createMemoryStorage,
    createHybridStorage: createHybridStorage,
  };

  root.QingdanStore = QingdanStore;
  if (typeof module !== "undefined" && module.exports) {
    module.exports = QingdanStore;
  }
})(typeof globalThis !== "undefined" ? globalThis : this);
