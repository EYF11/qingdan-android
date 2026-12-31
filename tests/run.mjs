import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const rootDir = path.resolve(path.dirname(new URL(import.meta.url).pathname), "..");
const wwwDir = path.join(rootDir, "assets", "www");

const Model = require(path.join(wwwDir, "js", "model.js"));
globalThis.QingdanModel = Model;
const Store = require(path.join(wwwDir, "js", "store.js"));

const FIXED_NOW = "2026-12-31T14:30:00+08:00";
const TODAY = "2026-12-31";
const YESTERDAY = "2026-12-30";
const TOMORROW = "2027-01-01";
const NEXT_WEEK = "2027-01-07";

function makeStore(initial, now = FIXED_NOW) {
  const storage = Store.createMemoryStorage(initial);
  const store = Store.createStore({ storage, now });
  store.load();
  return { store, storage };
}

test("date helpers, validation, formatDateParts, and deadline info", () => {
  assert.equal(Model.isValidYmd("2026-12-31"), true);
  assert.equal(Model.isValidYmd("2024-02-29"), true);
  assert.equal(Model.isValidYmd("2026-02-29"), false);
  assert.equal(Model.isValidYmd("2026-13-01"), false);
  assert.equal(Model.addDays(TODAY, 1), TOMORROW);
  assert.equal(Model.addDays(TODAY, -1), YESTERDAY);
  assert.equal(Model.formatDateLabel(TODAY, TODAY), "今天");
  assert.equal(Model.formatDateLabel(YESTERDAY, TODAY), "昨天");
  assert.equal(Model.formatDateLabel(TOMORROW, TODAY), "明天");

  const parts = Model.formatDateParts(TOMORROW, TODAY);
  assert.equal(parts.day, "1");
  assert.equal(parts.relative, "明天");

  const dlPast = Model.getDeadlineInfo(YESTERDAY, TODAY);
  assert.equal(dlPast.overdue, true);
  assert.equal(dlPast.label, "已过期 1 天");

  const dlToday = Model.getDeadlineInfo(TODAY, TODAY);
  assert.equal(dlToday.today, true);
  assert.equal(dlToday.label, "今天截止");

  const dlFuture = Model.getDeadlineInfo(NEXT_WEEK, TODAY);
  assert.equal(dlFuture.overdue, false);
  assert.equal(dlFuture.label, "剩 7 天");
});

test("views: Inbox, Today + This Evening, Upcoming, Anytime, Logbook", () => {
  const { store } = makeStore();
  const pid = store.addProject("网站改版", "极简纯白风格").project.id;

  const tInbox = store.addTask({ title: "随手记想法" }).task;
  const tOverdue = store.addTask({ title: "过期报销", date: YESTERDAY }).task;
  const tToday = store.addTask({ title: "白天写代码", date: TODAY }).task;
  const tEvening = store.addTask({ title: "晚间跑步", date: TODAY, evening: true }).task;
  const tTomorrow = store.addTask({ title: "元旦复盘", date: TOMORROW }).task;
  const tNextWeek = store.addTask({ title: "下周体检", date: NEXT_WEEK, projectId: pid }).task;
  const tProjUnscheduled = store.addTask({ title: "整理文案", projectId: pid }).task;
  const tExplicitAnytime = store.addTask({ title: "整理书架", anytime: true }).task;
  const tDone = store.addTask({ title: "已完成事项", date: TODAY }).task;
  store.toggleComplete(tDone.id);

  const state = store.getState();

  // Inbox
  assert.deepEqual(Model.filterInbox(state.tasks).map((t) => t.id), [tInbox.id]);

  // Today + This Evening split
  const sec = Model.splitTodaySections(state.tasks, TODAY);
  assert.deepEqual(sec.main.map((t) => t.id), [tOverdue.id, tToday.id]);
  assert.deepEqual(sec.evening.map((t) => t.id), [tEvening.id]);
  assert.equal(Model.isOverdue(tOverdue, TODAY), true);

  // Upcoming
  const planned = Model.filterPlanned(state.tasks, TODAY);
  assert.deepEqual(planned.map((t) => t.id), [tTomorrow.id, tNextWeek.id]);
  assert.equal(Model.groupByDate(planned).length, 2);

  // Anytime
  const anytime = Model.filterAnytime(state.tasks, TODAY);
  assert.deepEqual(
    anytime.map((t) => t.id).sort(),
    [tProjUnscheduled.id, tExplicitAnytime.id].sort()
  );

  // Logbook
  const logbook = Model.filterLogbook(state.tasks);
  assert.deepEqual(logbook.map((t) => t.id), [tDone.id]);
  const logGroups = Model.groupLogbookByDate(state.tasks);
  assert.equal(logGroups.length, 1);
  assert.equal(logGroups[0].date, TODAY);

  // Counts
  const counts = Model.getCounts(state, TODAY);
  assert.equal(counts.inbox, 1);
  assert.equal(counts.today, 3);
  assert.equal(counts.overdue, 1);
  assert.equal(counts.planned, 2);
  assert.equal(counts.anytime, 2);
  assert.equal(counts.logbook, 1);
});

test("projects: notes, headings (add/rename/delete), grouping, progress, and delete modes", () => {
  const { store } = makeStore();
  const proj = store.addProject("出海注册", "初步计划").project;
  assert.equal(proj.notes, "初步计划");

  store.updateProject(proj.id, { notes: "更新后的项目备注" });
  const h1 = store.addHeading(proj.id, "第一阶段").heading;
  const h2 = store.addHeading(proj.id, "第二阶段").heading;
  store.renameHeading(proj.id, h1.id, "调研与准备");

  const tUnheaded = store.addTask({ title: "项目总览", projectId: proj.id }).task;
  const tH1 = store.addTask({ title: "整理文档", projectId: proj.id, headingId: h1.id }).task;
  const tH2 = store.addTask({ title: "提交审核", projectId: proj.id, headingId: h2.id }).task;
  store.toggleComplete(tH1.id);

  const curProj = store.getState().projects.find((p) => p.id === proj.id);
  assert.equal(curProj.notes, "更新后的项目备注");
  assert.equal(curProj.headings[0].title, "调研与准备");

  const prog = Model.getProjectProgress(store.getState().tasks, proj.id);
  assert.deepEqual(prog, { total: 3, completed: 1, open: 2, percent: 33 });

  const grouped = Model.groupProjectTasksByHeadings(curProj, store.getState().tasks);
  assert.deepEqual(grouped.unheaded.map((t) => t.id), [tUnheaded.id]);
  assert.deepEqual(grouped.sections[1].tasks.map((t) => t.id), [tH2.id]);
  assert.deepEqual(grouped.completedTasks.map((t) => t.id), [tH1.id]);

  // Deleting a heading keeps its tasks as unheaded
  store.deleteHeading(proj.id, h2.id);
  const tH2After = store.getState().tasks.find((t) => t.id === tH2.id);
  assert.equal(tH2After.headingId, null);
  assert.equal(tH2After.projectId, proj.id);

  // Deleting project with keepTasks moves tasks out of project
  store.deleteProject(proj.id, { mode: "keepTasks" });
  assert.equal(store.getState().projects.length, 0);
  assert.equal(store.getState().tasks.find((t) => t.id === tUnheaded.id).projectId, null);
});

test("checklist: add, toggle, update, reorder, delete", () => {
  const { store } = makeStore();
  const task = store.addTask({ title: "发布前核查" }).task;
  const c1 = store.addChecklistItem(task.id, "跑单测").item;
  const c2 = store.addChecklistItem(task.id, "签名校验").item;
  store.toggleChecklistItem(task.id, c1.id);
  store.updateChecklistItem(task.id, c2.id, "APK 签名校验");
  store.moveChecklistItem(task.id, c2.id, -1);

  const updated = store.getState().tasks.find((t) => t.id === task.id);
  assert.equal(updated.checklist[0].text, "APK 签名校验");
  assert.equal(updated.checklist[1].completed, true);
  assert.deepEqual(Model.getChecklistStats(updated), { total: 2, completed: 1 });

  store.deleteChecklistItem(task.id, c1.id);
  assert.equal(store.getState().tasks.find((t) => t.id === task.id).checklist.length, 1);
});

test("v1 state backward compatibility migration", () => {
  const v1Raw = JSON.stringify({
    schemaVersion: 1,
    projects: [
      { id: "p1", name: "旧版项目", createdAt: "2026-11-21T10:00:00Z", updatedAt: "2026-11-21T10:00:00Z" },
    ],
    tasks: [
      {
        id: "t1",
        title: "旧版任务",
        notes: "备注",
        projectId: "p1",
        date: TODAY,
        anytime: false,
        checklist: [{ id: "c1", text: "子项", completed: false }],
        completed: true,
        createdAt: "2026-11-21T10:00:00Z",
        updatedAt: "2026-11-21T12:00:00Z",
      },
    ],
  });

  const { store } = makeStore({ [Store.DEFAULT_KEY]: v1Raw });
  const st = store.getState();
  assert.equal(st.schemaVersion, 2);
  assert.equal(st.projects[0].notes, "");
  assert.deepEqual(st.projects[0].headings, []);
  assert.equal(st.tasks[0].evening, false);
  assert.equal(st.tasks[0].deadline, null);
  assert.equal(st.tasks[0].headingId, null);
  assert.equal(st.tasks[0].completedAt, "2026-11-21T12:00:00Z");
});

test("hybrid storage, corrupt protection, search, and JSON export/import", () => {
  let nativeData = "";
  const nativeBridge = {
    readState: () => nativeData,
    writeState: (val) => { nativeData = val; return true; },
  };
  const webStorage = Store.createMemoryStorage();
  const hybrid = Store.createHybridStorage({ nativeBridge, webStorage });
  const store = Store.createStore({ storage: hybrid, now: FIXED_NOW });
  store.load();

  store.addTask({ title: "混合持久化测试", notes: "关键词XYZ", deadline: TOMORROW });
  assert.ok(nativeData.includes("混合持久化测试"));
  assert.ok(webStorage.getItem(Store.DEFAULT_KEY).includes("混合持久化测试"));

  const searchRes = Model.searchAll(store.getState(), "xyz");
  assert.equal(searchRes.tasks.length, 1);

  const exported = store.exportJSON();
  const { store: store2 } = makeStore();
  const imp = store2.importJSON(exported, { mode: "replace" });
  assert.equal(imp.ok, true);
  assert.equal(store2.getState().tasks.length, 1);
  assert.equal(store2.getState().tasks[0].deadline, TOMORROW);

  // Corrupt storage protection
  const badStorage = Store.createMemoryStorage({ [Store.DEFAULT_KEY]: "{not-valid-json" });
  const badStore = Store.createStore({ storage: badStorage, now: FIXED_NOW });
  const badLoad = badStore.load();
  assert.equal(badLoad.ok, false);
  assert.equal(badStore.addTask({ title: "should fail" }).code, "STORAGE_CORRUPT");
});

test("offline audit: zero external URLs, zero permissions, clean empty default state", () => {
  const filesToAudit = [
    path.join(wwwDir, "index.html"),
    path.join(wwwDir, "css", "app.css"),
    path.join(wwwDir, "js", "model.js"),
    path.join(wwwDir, "js", "store.js"),
    path.join(wwwDir, "js", "app.js"),
  ];
  for (const f of filesToAudit) {
    const content = fs.readFileSync(f, "utf8");
    // Allow only standard W3C SVG/XML namespace if ever present; forbid any external asset/API URLs
    const urls = content.match(/https?:\/\/[^"'\s)]+/g) || [];
    const nonW3c = urls.filter((u) => !u.startsWith("http://www.w3.org/"));
    assert.deepEqual(nonW3c, [], "Found external URL in " + f);
  }

  const manifest = fs.readFileSync(path.join(rootDir, "android", "AndroidManifest.xml"), "utf8");
  assert.equal(manifest.includes("uses-permission"), false, "Manifest must declare zero permissions");
  assert.equal(manifest.includes('versionCode="2"'), true);
  assert.equal(manifest.includes('versionName="2.0.0"'), true);

  // Verify empty initial state without ?demo=1
  const { store } = makeStore();
  assert.deepEqual(store.getState().projects, []);
  assert.deepEqual(store.getState().tasks, []);
});
