import { Router } from "express";
import fs from "node:fs";
import path from "node:path";

const router = Router();

const DATA_DIR = path.resolve(process.env.DATA_DIR ?? "./data");
const PROJECT_FILE = path.join(DATA_DIR, "project.json");

function ensureDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

router.get("/project", (_req, res) => {
  try {
    if (!fs.existsSync(PROJECT_FILE)) {
      res.json({ ok: true, state: null });
      return;
    }
    const raw = fs.readFileSync(PROJECT_FILE, "utf-8");
    const state = JSON.parse(raw) as unknown;
    res.json({ ok: true, state });
  } catch (err) {
    res.status(500).json({ ok: false, error: String(err) });
  }
});

router.post("/project", (req, res) => {
  try {
    ensureDir();
    const body = req.body as Record<string, unknown>;
    fs.writeFileSync(PROJECT_FILE, JSON.stringify(body, null, 2), "utf-8");
    res.json({ ok: true });
  } catch (err) {
    res.status(500).json({ ok: false, error: String(err) });
  }
});

export default router;
