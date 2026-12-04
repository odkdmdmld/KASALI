import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import dotenv from "dotenv";

dotenv.config();
const app = express();
const PORT = process.env.PORT || 3000;

app.use(helmet({ contentSecurityPolicy: false }));
app.use(cors());
app.use(express.json({ limit: "2mb" }));
app.use(morgan("tiny"));
app.use(express.static("public"));

const clean = (v, max = 300) => String(v || "").trim().slice(0, max);

app.get("/api/health", (_req, res) => {
  res.json({
    status: "ok",
    service: "KASALI API",
    aiConfigured: process.env.ENABLE_AI === "true" && !!process.env.AI_BASE_URL && !!process.env.AI_MODEL
  });
});

// Crossref is a public scholarly metadata API. No API key is required.
app.get("/api/research", async (req, res) => {
  const query = clean(req.query.q, 300);
  if (!query) return res.status(400).json({ error: "أدخل كلمات البحث أولاً." });
  const rows = Math.min(Math.max(Number(req.query.rows) || 15, 1), 50);
  const year = clean(req.query.year, 4);
  const author = clean(req.query.author, 100);
  try {
    const url = new URL("https://api.crossref.org/works");
    url.searchParams.set("query", query);
    url.searchParams.set("rows", String(rows));
    url.searchParams.set("select", "DOI,title,author,published,container-title,type,URL,abstract,publisher,is-referenced-by-count");
    if (year && /^\d{4}$/.test(year)) url.searchParams.set("filter", `from-pub-date:${year}-01-01,until-pub-date:${year}-12-31`);
    if (author) url.searchParams.set("query.author", author);
    const response = await fetch(url, { headers: { "User-Agent": "KASALI/1.0 (academic discovery; mailto:contact@example.com)" } });
    if (!response.ok) throw new Error(`Crossref HTTP ${response.status}`);
    const data = await response.json();
    const items = (data.message?.items || []).map(x => ({
      title: x.title?.[0] || null,
      authors: (x.author || []).map(a => [a.given, a.family].filter(Boolean).join(" ")).filter(Boolean),
      year: x.published?.["date-parts"]?.[0]?.[0] || null,
      journal: x["container-title"]?.[0] || null,
      doi: x.DOI || null,
      url: x.URL || (x.DOI ? `https://doi.org/${x.DOI}` : null),
      type: x.type || null,
      publisher: x.publisher || null,
      abstract: x.abstract ? x.abstract.replace(/<[^>]*>/g, " ").replace(/\s+/g, " ").trim() : null,
      citations: x["is-referenced-by-count"] ?? null,
      source: "Crossref"
    }));
    res.json({ total: data.message?.["total-results"] || 0, items });
  } catch (e) {
    res.status(502).json({ error: "تعذر الاتصال بخدمة Crossref حالياً.", detail: e.message });
  }
});

app.get("/api/doi", async (req, res) => {
  const doi = clean(req.query.doi, 180).replace(/^https?:\/\/(dx\.)?doi\.org\//i, "");
  if (!doi || !/^10\.\d{4,9}\/\S+$/i.test(doi)) return res.status(400).json({ error: "صيغة DOI غير صحيحة." });
  try {
    const r = await fetch(`https://api.crossref.org/works/${encodeURIComponent(doi)}`);
    if (!r.ok) return res.status(404).json({ error: "لم يُعثر على DOI في Crossref." });
    const x = (await r.json()).message;
    res.json({
      title: x.title?.[0] || null,
      authors: (x.author || []).map(a => ({ given: a.given || "", family: a.family || "" })),
      year: x.published?.["date-parts"]?.[0]?.[0] || null,
      journal: x["container-title"]?.[0] || null,
      doi: x.DOI || doi,
      publisher: x.publisher || null,
      volume: x.volume || null,
      issue: x.issue || null,
      page: x.page || null,
      url: x.URL || `https://doi.org/${doi}`
    });
  } catch (e) {
    res.status(502).json({ error: "تعذر جلب بيانات DOI.", detail: e.message });
  }
});

// AI is intentionally unavailable until the owner configures a real provider.
app.post("/api/ai/rewrite", async (req, res) => {
  if (process.env.ENABLE_AI !== "true" || !process.env.AI_BASE_URL || !process.env.AI_MODEL) {
    return res.status(503).json({ error: "خدمة إعادة الصياغة الذكية غير مفعّلة. أضف مزود AI موثوقاً في ملف البيئة." });
  }
  const text = clean(req.body?.text, 12000);
  const level = clean(req.body?.level, 80);
  const language = clean(req.body?.language, 40);
  if (!text) return res.status(400).json({ error: "النص فارغ." });
  try {
    const r = await fetch(`${process.env.AI_BASE_URL.replace(/\/$/, "")}/chat/completions`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(process.env.AI_API_KEY ? { Authorization: `Bearer ${process.env.AI_API_KEY}` } : {}) },
      body: JSON.stringify({
        model: process.env.AI_MODEL,
        temperature: 0.2,
        messages: [
          { role: "system", content: "أنت محرر أكاديمي. أعد تحرير النص مع الحفاظ الصارم على الحقائق والمعنى والأسماء العلمية والأرقام والتواريخ والاستشهادات. لا تخترع مراجع ولا تحذف الإحالات. أخرج النص المعدل فقط." },
          { role: "user", content: `اللغة: ${language}. المستوى: ${level}. حسّن النص التالي:\n\n${text}` }
        ]
      })
    });
    if (!r.ok) throw new Error(`AI provider HTTP ${r.status}`);
    const data = await r.json();
    const output = data.choices?.[0]?.message?.content;
    if (!output) throw new Error("Empty AI response");
    res.json({ text: output, provider: "configured" });
  } catch (e) {
    res.status(502).json({ error: "فشلت خدمة الذكاء الاصطناعي.", detail: e.message });
  }
});

app.get("*", (_req, res) => res.sendFile(process.cwd() + "/public/index.html"));
app.listen(PORT, () => console.log(`KASALI running at http://localhost:${PORT}`));
