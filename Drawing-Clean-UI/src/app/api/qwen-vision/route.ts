import { NextRequest, NextResponse } from "next/server";

export const maxDuration = 60;

export async function POST(req: NextRequest) {
  const { image } = await req.json();

  const apiKey = process.env.QWEN_API_KEY;
  if (!apiKey) {
    return NextResponse.json({ error: "未配置 API Key" }, { status: 500 });
  }
  const model = process.env.QWEN_MODEL || "qwen3-vl-plus";
  const baseUrl =
    process.env.QWEN_BASE_URL || "https://dashscope.aliyuncs.com/compatible-mode/v1";

  const promptText = `
# Role: 资深土木结构工程师 & BIM 建模专家 (精通 G101 系列图集)

## 任务: 深度解析工程施工图，参照 G101 平法规则提取数据。

## 提取清单:
- 基础、柱、墙: (DJ, TJ, ZP, KZ, GZ, Q, YAZ) 的尺寸、配筋、轴线。
- 梁构件 (核心): KL, WKL, L, XL 的跨数(含悬挑)、箍筋、通长筋。
- 楼梯间: 梯段板(TB)、踏步宽高、级数、板厚。
- 逻辑: 区分建筑/结构标高，将标注与引线关联。

## 输出格式:
必须严格输出纯 JSON，不含 Markdown。格式如下：

如果图片是工程图纸/表格，返回：
{
  "project_info": { "drawing_name": "", "scale": "", "standard": "G101" },
  "isDrawing": true,
  "elements": [
    {
      "type": "Beam",
      "id": "KL1(3)",
      "dimensions": "300x600",
      "reinforcement": { "stirrups": "φ8@100/200", "top_bars": "2φ25", "bottom_bars": "4φ25" },
      "location": { "axis": "1-5轴" }
    }
  ],
  "warnings": []
}

如果图片不是工程图纸（如风景照、人物、动物、日常物品等），必须返回：
{
  "isDrawing": false,
  "description": "用一句话描述你看到的图片内容，例如：这是一张在海边拍摄的日落风景照",
  "message": "抱歉，由于这不是工程图纸，我无法提取结构化数据。请上传建筑图纸以开启自动解析。"
}
`;

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 55000);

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
          messages: [
            { role: "system", content: promptText },
            {
              role: "user",
              content: [
                { type: "image_url", image_url: { url: image } },
                {
                  type: "text",
                  text: "请先判断这张图片是否为工程图纸，再按格式返回JSON。",
                },
              ],
            },
          ],
        }),
        signal: controller.signal,
      }
    );
    clearTimeout(timeout);

    const aiData = await response.json();
    console.log("AI原始返回:", JSON.stringify(aiData).substring(0, 1500));

    if (!response.ok) {
      const errCode = aiData?.error?.code || aiData?.code;
      const errMsg =
        aiData?.error?.message || aiData?.message || JSON.stringify(aiData);
      console.error("API返回错误:", errMsg);
      if (errCode === "AllocationQuota.FreeTierOnly") {
        return NextResponse.json(
          {
            error:
              "当前模型的免费额度已用完，并且百炼控制台启用了“只使用免费额度”。请在阿里云百炼控制台关闭“只使用免费额度”后重试；如果想临时换模型，可在 .env.local 设置 QWEN_MODEL，例如 qwen3-vl-flash 或 qwen-vl-plus。",
          },
          { status: response.status }
        );
      }
      return NextResponse.json(
        { error: `大模型接口错误（${model}）: ${errMsg}` },
        { status: response.status }
      );
    }

    const choices = aiData?.choices || aiData?.output?.choices;
    if (!choices || choices.length === 0) {
      console.error("无可用的choices:", JSON.stringify(aiData).substring(0, 500));
      return NextResponse.json(
        { error: "大模型未返回有效结果" },
        { status: 500 }
      );
    }

    const content =
      choices[0]?.message?.content || choices[0]?.message?.text || "";
    const cleanJsonString = content
      .replace(/```json/g, "")
      .replace(/```/g, "")
      .trim();

    let parsedData: unknown;
    try {
      parsedData = JSON.parse(cleanJsonString);
    } catch {
      console.error("JSON解析失败:", cleanJsonString.substring(0, 500));
      return NextResponse.json(
        { error: "AI 返回格式异常" },
        { status: 500 }
      );
    }

    // Key change: always return 200 with full payload
    // Front-end decides how to display based on isDrawing
    return NextResponse.json(parsedData);
  } catch (error: unknown) {
    console.error("调用大模型报错:", error);
    const isAbortError = error instanceof Error && error.name === "AbortError";
    const msg = isAbortError
      ? "AI 解析超时，请缩短图片或重试"
      : "AI 解析失败，请检查网络或图片清晰度";
    return NextResponse.json({ error: msg }, { status: 500 });
  }
}