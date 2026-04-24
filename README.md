# 你好法语 2 · 学习系统

基于《你好法语2》（A2级别）的个人学习应用，使用 Claude AI 自动生成练习题和测试。

## 功能

- 📋 全部 36 课知识点汇总（语法 + 词汇 + 句型）
- ✏️ 每课 AI 生成练习题（填空 / 选择 / 汉译法）
- 📝 每单元 AI 生成综合测试（10 题）
- 🏆 全册综合测试（15 题）
- 🎓 DELF A2 考点标注（🔥高优先级 / ⚡中优先级）
- 💾 学习进度自动保存（浏览器 localStorage）

---

## 部署到 Vercel（推荐，免费）

### 第一步：准备 GitHub 仓库

```bash
# 1. 在 GitHub 新建一个仓库（比如 french-learning-app）
# 2. 把这个文件夹推上去：

git init
git add .
git commit -m "first commit"
git branch -M main
git remote add origin https://github.com/你的用户名/french-learning-app.git
git push -u origin main
```

### 第二步：部署到 Vercel

1. 打开 [vercel.com](https://vercel.com)，用 GitHub 账号登录
2. 点击 **Add New → Project**
3. 选择你的 `french-learning-app` 仓库
4. Framework 会自动识别为 **Vite**，直接点 **Deploy**
5. 等待 1-2 分钟，部署完成 ✅

### 第三步：使用应用

1. 打开 Vercel 给你的域名（如 `french-learning-app.vercel.app`）
2. 首次访问会要求输入 Anthropic API Key
3. 去 [console.anthropic.com](https://console.anthropic.com) 获取 Key（格式：`sk-ant-...`）
4. 输入 Key 后点「进入学习」，Key 会保存在浏览器里，以后不用再输

---

## 本地运行

```bash
npm install
npm run dev
```

浏览器打开 http://localhost:5173

---

## 注意事项

- API Key 只存储在你自己的浏览器（localStorage），不会上传到任何服务器
- 每次生成练习题/测试会消耗少量 API 费用（约 $0.001/次）
- 练习题答案缓存在浏览器，不会重复生成
- 学习进度保存在浏览器，清除浏览器数据会丢失进度
