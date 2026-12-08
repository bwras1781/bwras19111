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
  instagram: { reels: ["mp4", "mp3"], story: ["mp4", "jpg"], post: ["jpg", "mp4", "mp3"], carousel: ["jpg", "mp4"] },
  tiktok: { video: ["mp4", "mp3"], photo: ["jpg"], slideshow: ["jpg", "mp4"] }
};

app.post("/api/inspect", (req, res) => {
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

  return res.status(501).json({
    ok: false,
    message: "Bağlantı ve format uygun. Gerçek indirme sağlayıcısı henüz bağlanmadı."
  });
});

app.get("/api/health", (_req, res) => res.json({ ok: true, app: "bwras1881" }));
app.get("*", (_req, res) => res.sendFile(path.join(__dirname, "public", "index.html")));
app.listen(PORT, () => console.log(`bwras1881: http://localhost:${PORT}`));
