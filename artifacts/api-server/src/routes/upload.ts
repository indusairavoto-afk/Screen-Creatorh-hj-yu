import { Router } from "express";
import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const router = Router();

const UPLOADS_DIR = path.resolve(process.env.UPLOADS_DIR ?? "./data/uploads");

function ensureDir() {
  if (!fs.existsSync(UPLOADS_DIR)) {
    fs.mkdirSync(UPLOADS_DIR, { recursive: true });
  }
}

function extFromDataUrl(dataUrl: string): string {
  const match = dataUrl.match(/^data:image\/(\w+);base64,/);
  if (!match) return "png";
  const sub = match[1].toLowerCase();
  return sub === "jpeg" ? "jpg" : sub;
}

router.post("/upload", (req, res) => {
  try {
    const body = req.body as { dataUrl?: string };
    if (!body.dataUrl || typeof body.dataUrl !== "string") {
      res.status(400).json({ ok: false, error: "Missing dataUrl" });
      return;
    }
    const dataUrl = body.dataUrl;
    const match = dataUrl.match(/^data:image\/\w+;base64,(.+)$/);
    if (!match) {
      res.status(400).json({ ok: false, error: "Invalid dataUrl format" });
      return;
    }
    const base64 = match[1];
    const ext = extFromDataUrl(dataUrl);
    const hash = crypto.createHash("sha256").update(base64).digest("hex").slice(0, 16);
    const filename = `${hash}.${ext}`;
    const filePath = path.join(UPLOADS_DIR, filename);
    const serverPath = `/api/uploads/${filename}`;

    ensureDir();
    if (!fs.existsSync(filePath)) {
      fs.writeFileSync(filePath, Buffer.from(base64, "base64"));
    }
    res.json({ ok: true, path: serverPath });
  } catch (err) {
    res.status(500).json({ ok: false, error: String(err) });
  }
});

export default router;
