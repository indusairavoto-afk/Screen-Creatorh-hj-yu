import { Router } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { createHash } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const router = Router();
const UPLOAD_DIR = path.resolve(process.cwd(), "data/uploads");

const VALID_THEME_IDS = new Set([
  "clean-light", "dark-bold", "warm-editorial", "ocean-fresh",
  "midnight", "rose", "forest", "sunset", "arctic", "neon",
]);

router.post("/analyze", async (req, res) => {
  const { dataUrl } = req.body as { dataUrl?: string };
  if (!dataUrl || !dataUrl.startsWith("data:image/")) {
    res.status(400).json({ ok: false, error: "Valid image dataUrl required" });
    return;
  }

  // Save image to disk
  let imagePath = "";
  try {
    const [, b64] = dataUrl.split(",");
    const buffer = Buffer.from(b64, "base64");
    const ext = dataUrl.startsWith("data:image/png") ? "png" : "jpg";
    const hash = createHash("sha256").update(buffer).digest("hex").slice(0, 16);
    const filename = `${hash}.${ext}`;
    await mkdir(UPLOAD_DIR, { recursive: true });
    await writeFile(path.join(UPLOAD_DIR, filename), buffer);
    imagePath = `/api/uploads/${filename}`;
  } catch (err) {
    req.log.warn({ err }, "analyze: upload failed, continuing without saved path");
  }

  // Analyze with GPT vision — return a full 5-slide deck plan
  try {
    const response = await openai.chat.completions.create({
      model: "gpt-5.4",
      max_completion_tokens: 900,
      messages: [
        {
          role: "system",
          content:
            "You are an expert App Store marketing copywriter and designer. Analyze app screenshots and return precise JSON slide deck plans.",
        },
        {
          role: "user",
          content: [
            { type: "image_url", image_url: { url: dataUrl } },
            {
              type: "text",
              text: `Analyze this app screenshot and return a JSON object (no markdown fences) with these exact keys:

{
  "appName": "App name or best guess from the UI",
  "themeId": "one of: clean-light | dark-bold | warm-editorial | ocean-fresh | midnight | rose | forest | sunset | arctic | neon",
  "slides": [
    {
      "layout": "hero",
      "label": "MEET YOUR APP",
      "headline": "2-6 word punchy tagline\\nOptional second line"
    },
    {
      "layout": "device-bottom",
      "label": "FEATURE 01",
      "headline": "Benefit-focused\\nheadline for feature 1"
    },
    {
      "layout": "two-devices",
      "label": "FEATURE 02",
      "headline": "Benefit-focused\\nheadline for feature 2"
    },
    {
      "layout": "device-top",
      "label": "FEATURE 03",
      "headline": "Benefit-focused\\nheadline for feature 3",
      "inverted": true
    },
    {
      "layout": "no-device",
      "label": "AND MORE",
      "headline": "Discover everything\\nyour app can do."
    }
  ]
}

Rules:
- appName: what the app is called, inferred from the UI
- themeId: match app's visual tone — dark/moody → dark-bold or midnight, warm/orange → sunset or warm-editorial, fresh/blue → ocean-fresh, light/clean → clean-light, green → forest, etc.
- slides: exactly 5 items in the order shown. Keep layout values exactly as shown.
- label: ALL CAPS, 2-4 words. Slide 1 label should reflect what the app is or does.
- headline: benefit-driven copy, sentence case, 3-7 words, use \\n for line break. Each slide highlights a different key feature or benefit visible in or inferred from the screenshot.
- inverted: only on the device-top slide (slide 4), always true.
- Do NOT add extra keys. Return ONLY valid JSON. No explanation, no markdown.`,
            },
          ],
        },
      ],
    });

    const raw = (response.choices[0]?.message?.content ?? "")
      .trim()
      .replace(/^```(?:json)?\s*/i, "")
      .replace(/\s*```\s*$/, "");

    const data = JSON.parse(raw) as {
      appName?: string;
      themeId?: string;
      slides?: Array<{
        layout: string;
        label: string;
        headline: string;
        inverted?: boolean;
      }>;
    };

    // Sanitize themeId
    if (!data.themeId || !VALID_THEME_IDS.has(data.themeId)) {
      data.themeId = "dark-bold";
    }

    // Ensure slides is an array
    if (!Array.isArray(data.slides) || data.slides.length === 0) {
      data.slides = [
        { layout: "hero", label: "MEET YOUR APP", headline: "Sell one\nidea per slide." },
        { layout: "device-bottom", label: "FEATURE 01", headline: "Your headline\nlives here." },
        { layout: "two-devices", label: "FEATURE 02", headline: "Show two\nscreens at once." },
        { layout: "device-top", label: "FEATURE 03", headline: "Flip the contrast\nfor visual rhythm.", inverted: true },
        { layout: "no-device", label: "AND MORE", headline: "And so\nmuch more." },
      ];
    }

    req.log.info({ appName: data.appName, themeId: data.themeId, slideCount: data.slides.length, imagePath }, "analyze ok");
    res.json({ ok: true, imagePath, appName: data.appName, themeId: data.themeId, slides: data.slides });
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    req.log.error({ err }, "analyze error");
    res.status(500).json({ ok: false, error: msg });
  }
});

export default router;
