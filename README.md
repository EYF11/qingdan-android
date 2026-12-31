# 轻单 v2.0（Android 离线版）

独立可安装的 Things 3 风格本地离线任务管理 Android 应用（简体中文）。

## 产物位置
- 最终安装包：`/workspace/qingdan-android-release/qingdan-v2.0.apk`
- 包名：`com.qingdan.tasks`
- 版本：`2.0.0`（`versionCode: 2`，与 v1.0 同一密钥签名，支持直接覆盖升级）
- 最低 / 目标系统：Android 7.0（API 24） / Android 14（API 34）
- 权限：无任何权限（不含 `INTERNET` 与存储权限）

## v2.0 视觉与交互升级
- **纯白主画布与克制语义色**：`#FFFFFF` 主画布、无任务行分割线、左对齐留白网格；亮蓝（收件箱/项目/分组/主操作）、明黄（今天）、蓝灰月牙（今晚）、粉红（计划/截止日期）、翠绿（随时）、草绿（日志簿）。
- **Things 3 列表总览导航**：根首页提供实时搜索、智能列表（收件箱/今天/计划/随时/日志簿）、带 SVG 环形饼图进度的项目列表，以及底部「新建项目」与「备份/导入」。
- **任务原位平滑展开（Inline Card Expansion）**：点击任务原地浮起为纯白卡片，背景列表柔和变暗，底部居中浮现深色胶囊操作栏（移动/删除/完成收起）。
- **双层复选框**：主任务圆角方形（squircle）+ 子清单小圆形（支持勾选、排序、删除）。
- **「何时」与截止日期**：支持今天 / 今晚（归入「今天」底部独立今晚分组）/ 明天 / 随时 / 紧凑月历选日，以及独立截止日期红旗与剩余/过期天数提示。
- **项目分组标题（Headings）与项目备注**：大号 SVG 饼图进度圆、内联项目备注、亮蓝色加粗分组标题。
- **离线可靠性**：`QingdanNative` 原子写入 `context.filesDir/qingdan_state.json` + `localStorage` 双写兜底，向后兼容 v1 数据，支持 SAF JSON 导出/导入。

## 测试与重新构建
```bash
node --test /workspace/qingdan-android/tests/run.mjs
/workspace/qingdan-android/scripts/build_apk.sh
```
