# 智学云课堂 · 课堂练习

使用 Vue 3、Vue Router 和 Element Plus 制作的教学平台与课堂考勤页面。页面为前端演示，课程内容、学生姓名与学号均为示例。

## 本地运行

需要 Node.js 20.19+ 或 22.12+。

```bash
npm install
npm run dev
```

本项目部署在 GitHub Pages 的子路径下，默认进入课堂考勤：

- 教学平台：`/learning-platform-classmate/assignment3`
- 课堂考勤：`/learning-platform-classmate/assignment4`

在本机开发时也请使用终端中显示的完整网址（包含子路径）。

## 课堂考勤

可下载 CSV 名单模板，也可导入包含“学号、姓名、班级”表头的 CSV、XLSX、XLS 文件。导入前会显示重复和缺失项，仅导入有效学生；使用文本格式保存学号可以保留前导零。选择班级、日期和节次开始考勤，支持逐人点名、批量将未点名标为出勤、查看历史与导出 CSV。考勤页面还可按状态筛选，并显示本次点名进度。

学生名单、考勤和反馈数据仅保存在当前浏览器的本地存储，不会跨浏览器或设备共享。此版本使用独立的存储键，不会与原项目的数据混用。此项目没有真实后端、登录或课程视频。

## 打包

`npm run build` 生成 `dist`。GitHub Actions 将构建结果发布到 GitHub Pages 项目站点，并生成两个用于直达的静态入口文件。
