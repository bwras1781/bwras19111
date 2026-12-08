# bwras1881

Responsive dark-theme media downloader starter for Instagram and TikTok.

## İçerik türleri
- Instagram: Reels, Story, gönderi, carousel
- TikTok: video, fotoğraf, slayt
- Format arayüzü: MP4, MP3, JPG (içerik türüne göre)

## Yerel kurulum
Node.js 20+ gerekir.

```bash
npm install
npm start
```

Ardından http://localhost:3000 adresini aç.

## GitHub ve yayınlama
Bu proje Node.js backend gerektirir. GitHub kod deposudur; tek başına GitHub Pages üzerinden backend çalıştırılamaz. GitHub'a yükleyip Node.js destekleyen bir hosting hizmetinde yayınlayabilirsin.

## Durum
Arayüz, platform/içerik seçimi, format seçimi ve URL doğrulama endpoint'i hazır. Gerçek medya indirme entegrasyonu henüz eklenmedi. Story gibi erişim kısıtlı içeriklerde yalnızca yetkili erişim ve platform kuralları dahilinde işlem yapılmalıdır. Özel hesapların korumalarını aşma özelliği yoktur.
