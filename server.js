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
