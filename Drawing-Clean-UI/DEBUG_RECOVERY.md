# Drawing Clean UI API 问题修复记录

## 问题描述

Vercel 部署的项目调用 `/api/qwen-vision` 接口时失败，无法解析建筑图纸图片。

涉及仓库：
- GitHub：`https://github.com/newspidernet-star/--`
- 项目目录：`drawing-clean-ui/`
- API 文件：`src/app/api/qwen-vision/route.ts`

---

## 根因分析

经过排查，问题不是代码 bug，而是**多个配置/环境/分支问题叠加**导致的。

### 1. API Key 已失效

阿里百炼升级后，旧的 DashScope API Key（`sk-...`）失效。新 key 格式为 workspace 形式：

```text
sk-ws-H.xxx.xxx.xxx
```

旧的 key 已被删除或无法识别。

### 2. Base URL 不正确

新 workspace key 必须使用专属的 workspace endpoint，而不是旧的：

```text
# 旧的（已不可用）
https://dashscope.aliyuncs.com/compatible-mode/v1

# 新的（workspace 专属）
https://ws-<workspace-id>.cn-beijing.maas.aliyuncs.com/compatible-mode/v1
```

错误使用旧 endpoint 会返回 `Incorrect API key provided`。

### 3. 模型免费额度用完

默认模型 `qwen3-vl-plus` 的免费额度已用完，返回：

```text
The free quota has been exhausted. To continue accessing the model on a paid basis,
please complete your payment information (or disable the "use free tier only" mode
in the management console if already completed).
```

### 4. 代码提交到了错误的分支

Vercel 部署的是 `main` 分支，但所有 API 修改都提交到了 `feat-landing-page` 分支。

这导致 Vercel 拉不到最新代码，无论怎么改 key 和变量都不生效。

---

## 解决方案

### 代码修改

修改 `src/app/api/qwen-vision/route.ts`，把模型和 endpoint 改成环境变量配置：

```typescript
const model = process.env.QWEN_MODEL || "qwen3-vl-plus";
const baseUrl =
  process.env.QWEN_BASE_URL || "https://dashscope.aliyuncs.com/compatible-mode/v1";

const response = await fetch(
  `${baseUrl}/chat/completions`,
  {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model,
      messages: [...],
    }),
  }
);
```

### Git 合并

把 `feat-landing-page` 分支合并到 `main`，并删除多余分支：

```bash
# 切换到 main
git checkout main

# 合并 feat-landing-page
git merge feat-landing-page

# 推送
git push origin main

# 删除旧分支
git push origin --delete feat-landing-page
```

同时将 GitHub 默认分支设置为 `main`。

### Vercel 环境变量

在 Vercel 项目设置中配置：

| 变量名 | 说明 | 示例 |
|--------|------|------|
| `QWEN_API_KEY` | 百炼控制台生成的 workspace API Key | `sk-ws-H.xxx...` |
| `QWEN_BASE_URL` | 控制台显示的 OpenAI 兼容地址 | `https://ws-xxx.cn-beijing.maas.aliyuncs.com/compatible-mode/v1` |
| `QWEN_MODEL`（可选） | 模型名称，不填默认 `qwen3-vl-plus` | `qwen3-vl-plus` |

### 阿里云百炼控制台

关闭「只使用免费额度」模式，否则即使 key 正确也会报额度用完。

---

## 验证结果

本地启动开发服务器后，调用 `/api/qwen-vision`：

```bash
curl -X POST http://localhost:3000/api/qwen-vision \
  -H "Content-Type: application/json" \
  -d '{"image":"data:image/png;base64,..."}'
```

返回正常 JSON：

```json
{
  "isDrawing": false,
  "description": "这是一张红色的测试图片",
  "message": "抱歉，由于这不是工程图纸，我无法提取结构化数据。请上传建筑图纸以开启自动解析。"
}
```

上传真实建筑图纸后，`isDrawing` 为 `true`，并返回结构化构件数据。

---

## 经验教训

1. **先确认 Vercel 部署分支**：改代码前务必确认 Vercel 拉的是哪个分支，避免改错分支。
2. **API Key 变了要检查 endpoint**：新平台的 key 往往需要新的 base URL，不只是换 key。
3. **免费额度报错要检查付费设置**：不要急着换模型，先确认控制台是否开启了「只使用免费额度」。
4. **敏感信息不进仓库**：`.env.local` 已加入 `.gitignore`，API Key 只在 Vercel 环境变量和本地文件中使用。

---

## 当前状态

- ✅ GitHub `main` 分支已包含 API 修改
- ✅ 默认分支已改为 `main`
- ✅ 默认模型为 `qwen3-vl-plus`
- ✅ 支持 `QWEN_BASE_URL` 和 `QWEN_MODEL` 环境变量
- ✅ Vercel 配置正确后可正常调用
