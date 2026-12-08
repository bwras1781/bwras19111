const express = require("express");
const path = require("path");

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json({ limit: "20kb" }));
app.use(express.static(path.join(__dirname, "public")));

const hostRules = {
  instagram: ["instagram.com", "www.instagram.com"],
  tiktok: ["tiktok.com", "www.tiktok.com", "vm.tiktok.com", "vt.tiktok.com"]
};

const allowedTypes = {
  instagram: {
    reels: ["mp4", "mp3"],
    story: ["mp4", "jpg"],
    post: ["jpg", "mp4", "mp3"],
    carousel: ["jpg", "mp4"]
  },
  tiktok: {
    video: ["mp4", "mp3"],
    photo: ["jpg"],
    slideshow: ["jpg", "mp4"]
  }
};

const RAPIDAPI_HOST =
  process.env.MEDIA_API_HOST ||
  "instagram-downloader-download-instagram-videos-stories1.p.rapidapi.com";

app.post("/api/inspect", async (req, res) => {
  const { url, platform, contentType, format } = req.body || {};
  let parsed;

  try {
    parsed = new URL(url);
  } catch {
    return res.status(400).json({ ok: false, message: "Geçerli bir bağlantı gir." });
  }

  if (parsed.protocol !== "https:") {
    return res.status(400).json({ ok: false, message: "Yalnızca HTTPS bağlantıları kabul edilir." });
  }

  const host = parsed.hostname.toLowerCase();
  if (!hostRules[platform] || !hostRules[platform].includes(host)) {
    return res.status(400).json({ ok: false, message: "Seçtiğin platforma ait geçerli bir bağlantı gir." });
  }

  const validFormats = allowedTypes[platform]?.[contentType];
  if (!validFormats || !validFormats.includes(format)) {
    return res.status(400).json({ ok: false, message: "Bu içerik türü için seçilen format desteklenmiyor." });
  }

  const apiKey = process.env.MEDIA_API_KEY;
  if (!apiKey) {
    return res.status(500).json({
      ok: false,
      message: "Sunucuda MEDIA_API_KEY ortam değişkeni tanımlı değil."
    });
  }

  try {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 25000);

    const apiUrl = `https://${RAPIDAPI_HOST}/fetch?url=${encodeURIComponent(parsed.toString())}`;
    const apiRes = await fetch(apiUrl, {
      method: "GET",
      headers: {
        "x-rapidapi-host": RAPIDAPI_HOST,
        "x-rapidapi-key": apiKey
      },
      signal: controller.signal
    });

    clearTimeout(timeout);

    if (!apiRes.ok) {
      return res.status(502).json({
        ok: false,
        message: `Medya API'si hata döndürdü (HTTP ${apiRes.status}).`
      });
    }

    const data = await apiRes.json();
    const downloadUrl =
      data?.d ||
      data?.downloadUrl ||
      data?.url ||
      (Array.isArray(data?.items) ? data.items[0]?.url : null) ||
      null;

    if (!downloadUrl) {
      return res.status(404).json({
        ok: false,
        message: "Bu bağlantı için doğrudan indirme bağlantısı bulunamadı."
      });
    }

    return res.status(200).json({
      ok: true,
      platform,
      contentType,
      format,
      type: data?.type || null,
      id: data?.id || null,
      downloadUrl,
      raw: data
    });
  } catch (err) {
    const isTimeout = err?.name === "AbortError";
    return res.status(isTimeout ? 504 : 500).json({
      ok: false,
      message: isTimeout
        ? "Medya servisi zaman aşımına uğradı, tekrar dene."
        : "Medya bilgisi alınırken beklenmeyen bir hata oluştu."
    });
  }
});

app.get("/api/health", (_req, res) => res.json({ ok: true, app: "bwras1881" }));
app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));

app.listen(PORT, () => console.log(`bwras1881: http://localhost:${PORT}`));
