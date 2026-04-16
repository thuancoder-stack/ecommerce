import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import crypto from "crypto";
import OpenAI from "openai";

dotenv.config();

const app = express();

/**
 * =========================
 * Config
 * =========================
 */
const PORT = Number(process.env.PORT || 5050);
const CHAT_MODEL = process.env.CHAT_MODEL || "gpt-4o-mini";
const EMBEDDING_MODEL = process.env.EMBEDDING_MODEL || "text-embedding-3-small";
const USE_EMBEDDINGS = (process.env.USE_EMBEDDINGS || "0") === "1";

const CORS_ORIGINS = (process.env.CORS_ORIGINS || "")
  .split(",")
  .map((s) => s.trim())
  .filter(Boolean);

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/**
 * =========================
 * Middleware
 * =========================
 */
app.use(
  cors({
    origin(origin, cb) {
      // Allow non-browser clients or same-origin
      if (!origin) return cb(null, true);

      // If you didn't set CORS_ORIGINS, allow all (dev).
      if (!CORS_ORIGINS.length) return cb(null, true);

      // Otherwise allow list
      if (CORS_ORIGINS.includes(origin)) return cb(null, true);
      return cb(new Error("CORS blocked"), false);
    },
    credentials: true,
  })
);

app.use(express.json({ limit: "1mb" }));

// Basic request id + timing
app.use((req, res, next) => {
  req.id = crypto.randomUUID();
  const start = Date.now();
  res.setHeader("x-request-id", req.id);
  res.on("finish", () => {
    const ms = Date.now() - start;
    // eslint-disable-next-line no-console
    console.log(`${req.method} ${req.path} ${res.statusCode} ${ms}ms id=${req.id}`);
  });
  next();
});

// Tiny in-memory rate limiter (per IP) for AI routes
const RATE_WINDOW_MS = 5 * 60 * 1000;
const RATE_MAX = Number(process.env.RATE_MAX || 60);
const rateBuckets = new Map();

function getClientIp(req) {
  const xf = req.headers["x-forwarded-for"];
  if (typeof xf === "string" && xf.length) return xf.split(",")[0].trim();
  return req.socket?.remoteAddress || "unknown";
}

app.use((req, res, next) => {
  if (!req.path.startsWith("/api/ai")) return next();

  const ip = getClientIp(req);
  const now = Date.now();
  const bucket = rateBuckets.get(ip) || { count: 0, resetAt: now + RATE_WINDOW_MS };

  if (now > bucket.resetAt) {
    bucket.count = 0;
    bucket.resetAt = now + RATE_WINDOW_MS;
  }

  bucket.count += 1;
  rateBuckets.set(ip, bucket);

  if (bucket.count > RATE_MAX) {
    res.setHeader("retry-after", Math.ceil((bucket.resetAt - now) / 1000));
    return res.status(429).json({
      error: "Too many requests. Please try again later.",
    });
  }

  next();
});

/**
 * =========================
 * Helpers
 * =========================
 */

function clampInt(n, min, max) {
  const v = Number(n);
  if (!Number.isFinite(v)) return min;
  return Math.max(min, Math.min(max, Math.floor(v)));
}

function safeTrim(s, maxLen) {
  if (typeof s !== "string") return "";
  const t = s.trim();
  return t.length > maxLen ? t.slice(0, maxLen) : t;
}

function normalizeProducts(input) {
  if (!Array.isArray(input)) return [];

  return input
    .map((p) => ({
      id: p?.id,
      name: safeTrim(p?.name, 120),
      category: safeTrim(p?.category, 80) || "Uncategorized",
      price: Number(p?.price) || 0,
    }))
    .filter((p) => p.id !== undefined && p.id !== null && p.name);
}

function extractMoneyHints(text) {
  // Examples: "dưới 500k", "< 1tr", "tầm 300-500", "500.000"
  const t = (text || "").toLowerCase();

  // Range like 300-500k
  const range = t.match(/(\d+[\.,]?\d*)\s*(k|tr|m|\b)?\s*[-–]\s*(\d+[\.,]?\d*)\s*(k|tr|m|\b)?/i);
  if (range) {
    const a = parseMoney(range[1], range[2]);
    const b = parseMoney(range[3], range[4]);
    if (Number.isFinite(a) && Number.isFinite(b)) {
      return { min: Math.min(a, b), max: Math.max(a, b) };
    }
  }

  // Under like "dưới 500k", "< 500k"
  const under = t.match(/(?:duoi|dưới|<|<=|toi da|tối đa)\s*(\d+[\.,]?\d*)\s*(k|tr|m)?/i);
  if (under) {
    const max = parseMoney(under[1], under[2]);
    if (Number.isFinite(max)) return { min: null, max };
  }

  // Above like "> 500k", "trên 500k"
  const above = t.match(/(?:tren|trên|>|>=|tu)\s*(\d+[\.,]?\d*)\s*(k|tr|m)?/i);
  if (above) {
    const min = parseMoney(above[1], above[2]);
    if (Number.isFinite(min)) return { min, max: null };
  }

  return { min: null, max: null };
}

function parseMoney(numStr, unit) {
  if (!numStr) return NaN;
  const raw = String(numStr).replace(/\./g, "").replace(/,/g, ".");
  let val = Number(raw);
  if (!Number.isFinite(val)) return NaN;

  const u = (unit || "").toLowerCase();
  if (u === "k") val *= 1000;
  if (u === "tr" || u === "m") val *= 1_000_000;

  return val;
}

function pickByHeuristics({ query, products, k = 24 }) {
  const q = (query || "").toLowerCase();
  const { min, max } = extractMoneyHints(q);

  // simple token set
  const tokens = q
    .replace(/[^\p{L}\p{N}\s]/gu, " ")
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 24);

  const categories = [...new Set(products.map((p) => (p.category || "").toLowerCase()))].filter(Boolean);
  const mentionedCats = categories.filter((c) => c && q.includes(c));

  const scored = products
    .map((p) => {
      const name = (p.name || "").toLowerCase();
      const cat = (p.category || "").toLowerCase();

      let score = 0;

      // category match
      if (mentionedCats.length && mentionedCats.includes(cat)) score += 3;

      // token match in name/category
      for (const tok of tokens) {
        if (tok.length <= 2) continue;
        if (name.includes(tok)) score += 2;
        else if (cat.includes(tok)) score += 1;
      }

      // budget filter gives soft score
      if (Number.isFinite(p.price)) {
        if (max != null && p.price <= max) score += 1;
        if (min != null && p.price >= min) score += 1;
      }

      return { p, score };
    })
    .sort((a, b) => b.score - a.score);

  const picked = scored.slice(0, k).map((x) => x.p);
  // If everything scored 0, still provide first k to avoid empty context
  return picked.length ? picked : products.slice(0, k);
}

function cosineSimilarity(a, b) {
  let dot = 0;
  let na = 0;
  let nb = 0;
  for (let i = 0; i < a.length && i < b.length; i++) {
    dot += a[i] * b[i];
    na += a[i] * a[i];
    nb += b[i] * b[i];
  }
  if (!na || !nb) return 0;
  return dot / (Math.sqrt(na) * Math.sqrt(nb));
}

const embeddingCache = new Map();

function productEmbedKey(p) {
  const hash = crypto
    .createHash("sha1")
    .update(`${p.id}|${p.name}|${p.category}|${p.price}`)
    .digest("hex");
  return `${p.id}:${hash}`;
}

async function rankWithEmbeddings({ query, products, k = 24 }) {
  // Cache product embeddings across requests.
  // We embed only the candidate list (already narrowed by heuristics).
  const inputs = [];
  const queryText = safeTrim(query, 500);
  inputs.push(queryText);

  const prodTexts = products.map((p) => `Name: ${p.name}\nCategory: ${p.category}\nPrice: ${p.price}`);

  // Build mapping for cached embeddings
  const keys = products.map(productEmbedKey);
  const missingIdx = [];
  keys.forEach((key, i) => {
    if (!embeddingCache.has(key)) missingIdx.push(i);
  });

  if (missingIdx.length) {
    const missingInputs = missingIdx.map((i) => prodTexts[i]);
    const embRes = await openai.embeddings.create({
      model: EMBEDDING_MODEL,
      input: missingInputs,
    });

    embRes.data.forEach((d, j) => {
      const i = missingIdx[j];
      embeddingCache.set(keys[i], d.embedding);
    });
  }

  // Query embedding
  const qRes = await openai.embeddings.create({ model: EMBEDDING_MODEL, input: queryText });
  const qEmb = qRes.data?.[0]?.embedding;
  if (!qEmb) return products.slice(0, k);

  const scored = products
    .map((p, i) => {
      const emb = embeddingCache.get(keys[i]);
      const score = emb ? cosineSimilarity(qEmb, emb) : 0;
      return { p, score };
    })
    .sort((a, b) => b.score - a.score);

  return scored.slice(0, k).map((x) => x.p);
}

function buildProductContext(list, limit = 18) {
  return list
    .slice(0, limit)
    .map((p) => `- id:${p.id} | name:${p.name} | category:${p.category} | price:${p.price}`)
    .join("\n");
}

function tryParseJson(raw) {
  if (!raw || typeof raw !== "string") return null;
  try {
    return JSON.parse(raw);
  } catch {
    // try to extract the first JSON object
    const start = raw.indexOf("{");
    const end = raw.lastIndexOf("}");
    if (start !== -1 && end !== -1 && end > start) {
      const sliced = raw.slice(start, end + 1);
      try {
        return JSON.parse(sliced);
      } catch {
        return null;
      }
    }
    return null;
  }
}

function filterSuggestedProducts(suggested, allowed) {
  if (!Array.isArray(suggested)) return [];
  const allowedById = new Map(allowed.map((p) => [String(p.id), p]));

  return suggested
    .map((x) => {
      const base = allowedById.get(String(x?.id));
      if (!base) return null;
      return {
        id: base.id,
        name: base.name,
        price: base.price,
        reason: safeTrim(x?.reason || x?.why || "", 200),
      };
    })
    .filter(Boolean)
    .slice(0, 6);
}

async function chatJson({ system, history, user }) {
  const messages = [];
  if (system) messages.push({ role: "system", content: system });

  if (Array.isArray(history)) {
    for (const h of history.slice(-10)) {
      const role = h?.role === "assistant" ? "assistant" : "user";
      const content = safeTrim(h?.content, 800);
      if (!content) continue;
      messages.push({ role, content });
    }
  }

  messages.push({ role: "user", content: safeTrim(user, 800) });

  // Some OpenAI models support enforced JSON via response_format.
  // We'll try with response_format first, and gracefully fall back.
  try {
    return await openai.chat.completions.create({
      model: CHAT_MODEL,
      temperature: 0.4,
      response_format: { type: "json_object" },
      messages,
    });
  } catch (e) {
    // eslint-disable-next-line no-console
    console.warn("chatJson fallback (no response_format?)", e?.message);
    return openai.chat.completions.create({
      model: CHAT_MODEL,
      temperature: 0.4,
      messages,
    });
  }
}

/**
 * =========================
 * Routes
 * =========================
 */

app.get("/", (req, res) => {
  res.send("🤖 AI Server running");
});

/**
 * POST /api/ai/chat
 * Body: { message, products, history? }
 * Returns: { text, products: [{id,name,price,reason}] }
 */
app.post("/api/ai/chat", async (req, res) => {
  try {
    const message = safeTrim(req.body?.message, 800);
    const products = normalizeProducts(req.body?.products);
    const history = Array.isArray(req.body?.history) ? req.body.history : [];

    if (!message) {
      return res.status(400).json({ error: "Missing message" });
    }

    if (!products.length) {
      return res.status(400).json({ error: "Missing products" });
    }

    // 1) Retrieve relevant products
    const baseCandidates = pickByHeuristics({ query: message, products, k: 60 });
    const topProducts = USE_EMBEDDINGS
      ? await rankWithEmbeddings({ query: message, products: baseCandidates, k: 24 })
      : baseCandidates.slice(0, 24);

    const productContext = buildProductContext(topProducts, 18);

    // 2) Ask the model
    const systemPrompt = `Bạn là nhân viên bán hàng cho website thương mại điện tử.\n\nYÊU CẦU BẮT BUỘC:\n- Trả lời thân thiện, ngắn gọn, đúng trọng tâm\n- Chỉ gợi ý sản phẩm nằm trong danh sách bên dưới (không bịa id, không bịa tên)\n- Nếu người dùng hỏi ngoài phạm vi danh sách (hoặc không có sản phẩm phù hợp) thì nói rõ và đề xuất cách họ lọc (giá, danh mục, nhu cầu)\n- Trả về JSON HỢP LỆ (không markdown, không giải thích ngoài JSON)\n\nFORMAT JSON:\n{\n  \"reply\": \"Nội dung tư vấn\",\n  \"products\": [\n    { \"id\": \"\", \"reason\": \"\" }\n  ]\n}\n\nDanh sách sản phẩm (chỉ được dùng các id sau):\n${productContext}`;

    const completion = await chatJson({
      system: systemPrompt,
      history,
      user: message,
    });

    const raw = completion?.choices?.[0]?.message?.content || "";
    const parsed = tryParseJson(raw);

    if (!parsed) {
      return res.json({ text: raw || "(No response)", products: [] });
    }

    const safeReply = safeTrim(parsed.reply || parsed.text || "", 2000) || raw;
    const safeProducts = filterSuggestedProducts(parsed.products, topProducts);

    return res.json({ text: safeReply, products: safeProducts });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("AI CHAT ERROR:", err);
    return res.status(500).json({ error: "AI is busy. Please try again later." });
  }
});

/**
 * POST /api/ai/recommend
 * Body: { need, products }
 * Returns: { suggestion, products }
 */
app.post("/api/ai/recommend", async (req, res) => {
  try {
    const need = safeTrim(req.body?.need, 800);
    const products = normalizeProducts(req.body?.products);

    if (!need) return res.status(400).json({ error: "Missing need" });
    if (!products.length) return res.status(400).json({ error: "Missing products" });

    const baseCandidates = pickByHeuristics({ query: need, products, k: 60 });
    const topProducts = USE_EMBEDDINGS
      ? await rankWithEmbeddings({ query: need, products: baseCandidates, k: 18 })
      : baseCandidates.slice(0, 18);

    const productContext = buildProductContext(topProducts, 18);

    const systemPrompt = `Bạn là trợ lý gợi ý sản phẩm cho website thương mại điện tử.\n\nYÊU CẦU BẮT BUỘC:\n- Viết tiếng Việt tự nhiên\n- Chỉ gợi ý sản phẩm trong danh sách (không bịa id)\n- Trả về JSON hợp lệ\n\nFORMAT JSON:\n{\n  \"suggestion\": \"Gợi ý tổng quan (ngắn gọn)\",\n  \"products\": [\n    { \"id\": \"\", \"reason\": \"\" }\n  ]\n}\n\nDanh sách sản phẩm (chỉ dùng các id sau):\n${productContext}`;

    const completion = await chatJson({ system: systemPrompt, history: [], user: need });
    const raw = completion?.choices?.[0]?.message?.content || "";
    const parsed = tryParseJson(raw);

    if (!parsed) {
      return res.json({ suggestion: raw || "(No response)", products: [] });
    }

    const suggestion = safeTrim(parsed.suggestion || parsed.reply || "", 2000) || raw;
    const picked = filterSuggestedProducts(parsed.products, topProducts);

    return res.json({ suggestion, products: picked });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("AI RECOMMEND ERROR:", err);
    return res.status(500).json({ error: "AI is busy. Please try again later." });
  }
});

/**
 * POST /api/ai/write-product
 * Body: { name, category, price, tone }
 * Returns: { description, seoTitle, seoDescription, tags, bulletFeatures }
 */
app.post("/api/ai/write-product", async (req, res) => {
  try {
    const name = safeTrim(req.body?.name, 120);
    const category = safeTrim(req.body?.category, 80);
    const price = safeTrim(String(req.body?.price ?? ""), 40);
    const tone = safeTrim(req.body?.tone || "bán hàng thân thiện", 80);

    if (!name) return res.status(400).json({ error: "Missing name" });

    const systemPrompt = `Bạn là copywriter cho shop thương mại điện tử.\n\nYÊU CẦU BẮT BUỘC:\n- Viết tiếng Việt, giọng điệu: ${tone}\n- Không nói quá đà / không cam kết sai sự thật\n- Trả về JSON hợp lệ (không markdown)\n\nFORMAT JSON:\n{\n  \"description\": \"Mô tả dài (tối đa ~150-220 từ)\",\n  \"shortDescription\": \"Mô tả ngắn 1 câu\",\n  \"bulletFeatures\": [\"\", \"\"],\n  \"seoTitle\": \"\",\n  \"seoDescription\": \"\",\n  \"tags\": [\"\", \"\"]\n}\n\nThông tin sản phẩm:\n- Tên: ${name}\n- Danh mục: ${category || "(chưa rõ)"}\n- Giá: ${price || "(chưa rõ)"}`;

    const completion = await chatJson({ system: systemPrompt, history: [], user: "Hãy tạo nội dung." });
    const raw = completion?.choices?.[0]?.message?.content || "";
    const parsed = tryParseJson(raw);

    if (!parsed) {
      return res.json({ description: raw || "" });
    }

    return res.json({
      description: safeTrim(parsed.description || "", 4000) || raw,
      shortDescription: safeTrim(parsed.shortDescription || "", 300),
      bulletFeatures: Array.isArray(parsed.bulletFeatures)
        ? parsed.bulletFeatures.map((x) => safeTrim(String(x), 160)).filter(Boolean).slice(0, 8)
        : [],
      seoTitle: safeTrim(parsed.seoTitle || "", 140),
      seoDescription: safeTrim(parsed.seoDescription || "", 320),
      tags: Array.isArray(parsed.tags)
        ? parsed.tags.map((x) => safeTrim(String(x), 40)).filter(Boolean).slice(0, 12)
        : [],
    });
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("AI WRITE PRODUCT ERROR:", err);
    return res.status(500).json({ error: "AI is busy. Please try again later." });
  }
});

/**
 * =========================
 * Start
 * =========================
 */
app.listen(PORT, () => {
  // eslint-disable-next-line no-console
  console.log(`🤖 AI Server http://localhost:${PORT}`);
  // eslint-disable-next-line no-console
  console.log(`- CHAT_MODEL=${CHAT_MODEL}`);
  // eslint-disable-next-line no-console
  console.log(`- USE_EMBEDDINGS=${USE_EMBEDDINGS ? "1" : "0"} (EMBEDDING_MODEL=${EMBEDDING_MODEL})`);
});
