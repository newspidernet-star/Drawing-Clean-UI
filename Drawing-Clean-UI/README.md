# Drawing Clean UI

基于 AI 视觉大模型的建筑结构图纸智能解析工作台。上传工程图纸截图，AI 自动提取构件数据——梁、柱、墙、基础，几秒内完成。

## 功能特点

- **AI 图纸解析** — 接入通义千问视觉大模型，内置 G101 平法规则 Prompt
- **拖拽上传** — 前端拖拽上传图片
- **可编辑表格** — 双击单元格即可修改 AI 提取的数据
- **一键导出** — 复制 JSON 或导出 CSV（含 BOM 头，Excel 可直接打开不乱码）
- **历史记录** — 基于 localStorage，刷新页面数据不丢失
- **防幻觉拦截** — 上传非图纸图片时，AI 会描述看到的内容而非虚构数据

## 准备工作

本机运行需要：

1. **Node.js 18+** — [下载安装](https://nodejs.org/)
2. **阿里云百炼 API Key** — [申请地址](https://platform.qianwenai.com/) / [控制台](https://bailian.console.aliyun.com/)
   - 注意：新用户有免费额度，用完或开启"只使用免费额度"模式后需关闭该模式或绑定付费信息

## 快速开始

```bash
# 1. 克隆仓库
git clone https://github.com/你的用户名/Drawing-Clean-UI.git
cd Drawing-Clean-UI

# 2. 安装依赖
npm install

# 3. 配置 API 密钥
cp .env.example .env.local

# 然后用记事本打开 .env.local，填入你的密钥和 Base URL：
# QWEN_API_KEY=sk-ws-H.xxx.xxx.xxx
# QWEN_BASE_URL=https://ws-你的workspaceid.cn-beijing.maas.aliyuncs.com/compatible-mode/v1
# QWEN_MODEL=qwen3-vl-plus  # 可选，默认 qwen3-vl-plus

# 4. 启动开发服务器
npm run dev
```

浏览器打开 [http://localhost:3000](http://localhost:3000)。

## 使用流程

1. 打开页面，点击「Open Workspace」进入工作台
2. 左侧拖入或点击上传建筑图纸截图
3. 等待 6 秒左右，右侧表格显示 AI 解析出的构件数据
4. 双击表格可修改数据，点击按钮复制 JSON 或导出 CSV

## 工作原理

```
用户上传图片 → 前端压缩为 Base64 → 服务端 API 路由 → 阿里云千问大模型 → 返回结构化构件数据
```

API 密钥只存在于服务端的 `.env.local`，不会暴露给浏览器。

## 技术栈

| 类别 | 技术 |
|------|------|
| 框架 | Next.js 16 (App Router) |
| 前端 | React 19, Tailwind CSS 4 |
| 组件 | shadcn/ui, Lucide |
| AI | 通义千问 VL (阿里云百炼) |
| 语言 | TypeScript |

## 项目结构

```
src/
├── app/
│   ├── page.tsx              # 产品首页
│   ├── layout.tsx            # 根布局
│   ├── api/qwen-vision/
│   │   └── route.ts          # AI 解析 API
│   └── workspace/
│       └── page.tsx          # 图纸工作台
├── components/
│   ├── upload-panel.tsx      # 图片上传面板
│   ├── data-panel.tsx        # 数据表格
│   ├── history-sidebar.tsx   # 历史记录侧栏
│   └── image-viewer-modal.tsx # 全屏看图器
├── hooks/
│   └── use-drawing-history.ts
└── lib/
    └── utils.ts
```

## 常见问题

**Q: 我没有阿里云 API Key，能用吗？**

不能直接使用 AI 解析功能，但可以看到完整的前端界面和数据表格交互。申请地址：https://platform.qianwenai.com/

**Q: 上传后报错怎么办？**

检查 `.env.local` 中的配置：
- `QWEN_API_KEY` 是否填写正确，密钥前不要有空格
- `QWEN_BASE_URL` 是否与控制台显示的 OpenAI 兼容地址一致
- 百炼控制台是否关闭了"只使用免费额度"模式

**Q: 报错 "The free quota has been exhausted" 怎么办？**

去阿里云百炼控制台关闭"只使用免费额度"模式，或绑定付费信息。也可以在 `.env.local` 中换其他有额度的模型：
```env
QWEN_MODEL=qwen-vl-plus
```

## 许可证

MIT
