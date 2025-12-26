import fs from "fs";
import path from "path";
import crypto from "crypto";
import { fileURLToPath } from "url";

let kv = null;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const DB_FILE = path.join(__dirname, "../db.json");
const KV_KEY = process.env.KV_DB_KEY || "tatasurya:db";
const USE_KV = Boolean(process.env.KV_REST_API_URL && process.env.KV_REST_API_TOKEN);

let state = null;
let loadPromise = null;
let writeQueue = Promise.resolve();

function defaultState() {
  return { users: [], planets: [], materials: [], questions: [], quizAttempts: [], progress: [] };
}

async function getKv() {
  if (!USE_KV) return null;
  if (kv) return kv;
  // Lazy import so local dev doesn't require KV envs
  const mod = await import("@vercel/kv");
  kv = mod.kv;
  return kv;
}

export async function getState() {
  if (state) return state;
  if (loadPromise) return loadPromise;

  loadPromise = (async () => {
    if (USE_KV) {
      const kvClient = await getKv();
      const existing = await kvClient.get(KV_KEY);
      if (existing) {
        state = existing;
        return state;
      }
      state = defaultState();
      await kvClient.set(KV_KEY, state);
      return state;
    }

    // Local file fallback (for dev)
    if (!fs.existsSync(DB_FILE)) {
      state = defaultState();
      fs.writeFileSync(DB_FILE, JSON.stringify(state, null, 2), "utf-8");
      return state;
    }

    const raw = fs.readFileSync(DB_FILE, "utf-8");
    try {
      state = JSON.parse(raw || "{}");
    } catch {
      state = defaultState();
    }

    // ensure required keys exist
    state.users ||= [];
    state.planets ||= [];
    state.materials ||= [];
    state.questions ||= [];
    state.quizAttempts ||= [];
    state.progress ||= [];

    return state;
  })();

  return loadPromise;
}

export async function persist() {
  const s = await getState();

  if (USE_KV) {
    const kvClient = await getKv();
    await kvClient.set(KV_KEY, s);
    return;
  }

  const data = JSON.stringify(s, null, 2);
  writeQueue = writeQueue.then(() => fs.promises.writeFile(DB_FILE, data, "utf-8"));
  return writeQueue;
}

export function uuid() {
  return crypto.randomUUID();
}

export function nowISO() {
  return new Date().toISOString();
}
