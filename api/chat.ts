type ChatRequest = { message?: unknown; model?: unknown };

export default async function handler(req: any, res: any) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "METHOD_NOT_ALLOWED" });
  }

  const apiKey = process.env.XIAODOU_API_KEY;
  if (!apiKey) {
    return res.status(503).json({
      error: "XIAODOU_API_KEY_MISSING",
      message: "小豆AI服务尚未配置 API Key。请在 Vercel 项目环境变量中添加 XIAODOU_API_KEY，然后重新部署。"
    });
  }

  const body = (req.body || {}) as ChatRequest;
  if (typeof body.message !== "string" || !body.message.trim()) {
    return res.status(400).json({ error: "INVALID_MESSAGE", message: "请输入有效的问题。" });
  }
  if (body.message.length > 12000) {
    return res.status(413).json({ error: "MESSAGE_TOO_LONG", message: "单条消息不能超过 12000 个字符。" });
  }

  const allowedModels = new Set(["deepseek-v4.1-flash", "glm-5.3", "kimi-k3"]);
  const model = typeof body.model === "string" && allowedModels.has(body.model)
    ? body.model
    : "deepseek-v4.1-flash";

  try {
    const upstream = await fetch("https://yuzhideep.cn/v1/chat/completions", {
      method: "POST",
      headers: {
        "Authorization": `Bearer ${apiKey}`,
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: body.message.trim() }],
        stream: false
      })
    });

    const payload: any = await upstream.json().catch(() => null);
    if (!upstream.ok) {
      const message = payload?.error?.message || payload?.message || "小豆AI上游接口请求失败";
      return res.status(upstream.status >= 400 && upstream.status < 600 ? upstream.status : 502)
        .json({ error: "XIAODOU_UPSTREAM_ERROR", message });
    }

    const reply = payload?.choices?.[0]?.message?.content;
    if (typeof reply !== "string" || !reply.trim()) {
      return res.status(502).json({ error: "EMPTY_AI_RESPONSE", message: "小豆AI没有返回有效文本。" });
    }
    return res.status(200).json({ reply, model });
  } catch (_error) {
    return res.status(502).json({
      error: "XIAODOU_CONNECTION_FAILED",
      message: "暂时无法连接小豆AI，请稍后重试。"
    });
  }
}