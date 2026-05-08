# LearnXHS - 小红书式碎片化学习平台

像刷小红书一样，系统化学习任何学科。

## 核心功能

- **AI 生成知识切片**：输入任意学科，DeepSeek API 实时生成严谨、系统化的知识点卡片（教材风格，拒绝速成鸡汤）
- **PDF 教材上传**：上传高等数学、古代汉语等教材 PDF，系统本地解析，生成基于真实教材的专属知识卡
- **费曼讲解**：点击"🤖 不懂？让AI讲讲"，AI 用费曼教学法解释当前知识点
- **精选习题**：点击"📝 来一道小题"，AI 根据当前内容出一道选择题并给出解析
- **收藏与时间排序**：收藏的卡片按收藏时间由近及远排列
- **瀑布流浏览**：类似小红书的卡片流，无限滚动随机推送

## 内置学科

| 学科 | 来源 |
|------|------|
| 机器学习 | 吴恩达 CS229 / 周志华《机器学习》 |
| 统计力学 | 热力学与统计物理（Landau） |
| 高等数学 | 《高等数学》同济大学第七版 |
| 古代汉语 | 《古代汉语》王力主编（中华书局） |
| 概率论 | 《概率论与数理统计》盛骤等（高教社） |
| 日语 | 标准日本语 / 大家的日本语 |

## 技术栈

- **前端**：React 18 + TypeScript + Vite + TailwindCSS + Zustand
- **后端**：Express 4 + Node.js + DeepSeek API
- **PDF 解析**：pdf.js（浏览器本地处理，不上传服务器）

## 快速启动

### 1. 克隆项目

```bash
git clone https://github.com/trae-ai/learn-xhs.git
cd learn-xhs
```

### 2. 配置 API Key

```bash
cd server
cp .env.example .env
# 编辑 .env，填入你的 DeepSeek API Key
```

### 3. 安装依赖

```bash
# 前端依赖
npm install

# 后端依赖
cd server && npm install && cd ..
```

### 4. 启动

```bash
# 终端1：后端（端口 3001）
cd server && npm run dev

# 终端2：前端（端口 5174）
npm run dev
```

打开 http://localhost:5174 即可使用。

## 项目结构

```
learning-platform/
├── src/
│   ├── components/     # UI 组件（KnowledgeCard、TopNav、CommentThread）
│   ├── data/          # 内置知识库（topicCatalog.ts）
│   ├── hooks/         # 无限滚动 Hook
│   ├── lib/           # 工具函数
│   ├── pages/         # 页面（Home、Topics、ContentDetail、Profile）
│   ├── store/         # Zustand 状态管理
│   ├── types/         # TypeScript 类型定义
│   └── utils/         # API 调用、PDF 解析、图片生成
├── server/
│   └── src/
│       ├── routes/    # API 路由（generate/explain/quiz/pdfQuiz）
│       ├── prompts.ts # AI Prompt 模板
│       └── llm.ts     # DeepSeek API 调用封装
└── .gitignore
```

## API 接口

| 接口 | 方法 | 说明 |
|------|------|------|
| `/api/generate-cards` | POST | AI 生成知识卡片（按学科） |
| `/api/explain` | POST | AI 费曼风格讲解 |
| `/api/quiz` | POST | AI 出选择题 |
| `/api/quiz-from-pdf` | POST | 基于上传 PDF 出题 |
| `/api/health` | GET | 健康检查 |

## License

MIT
