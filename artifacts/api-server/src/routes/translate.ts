import { Router } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

router.post("/translate", async (req, res) => {
  const { slides, targetLanguage } = req.body as {
    slides?: { id: string; headline: string; label: string }[];
    targetLanguage?: string;
  };

  if (!slides || !targetLanguage) {
    res.status(400).json({ ok: false, error: "slides and targetLanguage are required" });
    return;
  }

  const prompt =
    `Translate these App Store slide texts into ${targetLanguage}.\n` +
    `Return ONLY a JSON array in this exact format:\n` +
    `[{"id":"...","headline":"...","label":"..."}]\n` +
    `Same number of items, same order. Preserve \\n line breaks in headlines.\n` +
    `Texts:\n${JSON.stringify(slides)}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.4",
      max_completion_tokens: 1200,
      messages: [
        { role: "system", content: "You are a professional translator. Output only valid JSON, no markdown." },
        { role: "user", content: prompt },
      ],
    });

    const raw = (response.choices[0]?.message?.content ?? "")
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```\s*$/, "");

    const translations = JSON.parse(raw) as { id: string; headline: string; label: string }[];
    res.json({ ok: true, translations });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    req.log.error({ err }, "translate error");
    res.status(500).json({ ok: false, error: msg });
  }
});

router.post("/translate-field", async (req, res) => {
  const { text, targetLanguage } = req.body as {
    text?: string;
    targetLanguage?: string;
  };

  if (!text?.trim() || !targetLanguage) {
    res.status(400).json({ ok: false, error: "text and targetLanguage are required" });
    return;
  }

  const prompt =
    `Translate the following text into ${targetLanguage}.\n` +
    `Keep the same meaning and tone. Preserve \\n line breaks exactly.\n` +
    `Return ONLY the translated text — no quotes, no explanation.\n\n${text}`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.4",
      max_completion_tokens: 200,
      messages: [
        { role: "system", content: "You are a professional translator. Output only the translated text with no extra commentary." },
        { role: "user", content: prompt },
      ],
    });

    const translated = (response.choices[0]?.message?.content ?? "").trim();
    req.log.info({ targetLanguage, translated }, "translate-field ok");
    res.json({ ok: true, translated });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    req.log.error({ err }, "translate-field error");
    res.status(500).json({ ok: false, error: msg });
  }
});

export default router;
