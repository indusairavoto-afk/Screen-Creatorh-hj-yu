import { Router } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";

const router = Router();

const LAYOUT_CONTEXT: Record<string, string> = {
  hero:              "a bold hero / first impression slide",
  "device-bottom":   "a feature slide with device at bottom",
  "device-top":      "a feature slide with device at top",
  "two-devices":     "a slide showing two screens side by side",
  "no-device":       "a full-bleed text-only statement slide",
  "split-landscape": "a landscape split slide",
  "feature-graphic": "a Google Play feature banner (very short tagline)",
};

function extractSuggestions(raw: string): string[] {
  const cleaned = raw
    .replace(/^```(?:json)?\s*/i, "")
    .replace(/\s*```\s*$/, "")
    .trim();

  try {
    const parsed: unknown = JSON.parse(cleaned);
    if (Array.isArray(parsed)) {
      return parsed
        .filter((s): s is string => typeof s === "string" && s.trim().length > 0)
        .slice(0, 5);
    }
  } catch {
    // fallback: extract quoted strings
  }

  const matches = cleaned.match(/"((?:[^"\\]|\\.)*)"/g);
  if (matches) {
    return matches
      .map((m) => m.slice(1, -1).replace(/\\n/g, "\n"))
      .filter((s) => s.trim().length > 0)
      .slice(0, 5);
  }

  return [];
}

router.post("/suggest", async (req, res) => {
  const { appName, layout, label } = req.body as {
    appName?: string;
    layout?: string;
    label?: string;
  };

  const app = (appName || "the app").trim();
  const layoutDesc = LAYOUT_CONTEXT[layout ?? ""] ?? "a marketing screenshot slide";
  const labelCtx = label?.trim() ? ` The slide label is "${label.trim()}".` : "";

  const userPrompt =
    `Generate 5 punchy App Store screenshot headlines for an app called "${app}".` +
    ` The slide is ${layoutDesc}.${labelCtx}` +
    ` Each headline: 2-6 words, sentence case, benefit-first, no filler words.` +
    ` Use \\n to add a second short line if needed.` +
    ` Output ONLY a JSON array of 5 strings like: ["Headline one", "Line 1\\nLine 2", "Another", "Fourth", "Fifth"]`;

  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.4",
      max_completion_tokens: 300,
      messages: [
        {
          role: "system",
          content:
            "You are an expert app store copywriter. Output only valid JSON arrays of strings. Never use markdown formatting.",
        },
        { role: "user", content: userPrompt },
      ],
    });

    const choice = response.choices[0];
    const raw = (choice?.message?.content ?? "").trim();
    req.log.info({ raw, finish_reason: choice?.finish_reason }, "suggest raw response");

    const suggestions = extractSuggestions(raw);

    if (suggestions.length === 0) {
      req.log.warn({ raw }, "suggest: could not parse suggestions");
      res.status(500).json({ ok: false, error: "Could not parse suggestions from model response" });
      return;
    }

    res.json({ ok: true, suggestions });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    req.log.error({ err }, "suggest: openai error");
    res.status(500).json({ ok: false, error: msg });
  }
});

export default router;
