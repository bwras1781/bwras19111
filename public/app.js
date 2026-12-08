const platformTypes = {
  instagram: [
    { id: "reels", label: "Reels", icon: "▶", formats: ["mp4", "mp3"], placeholder: "https://www.instagram.com/reel/..." },
    { id: "story", label: "Story", icon: "◉", formats: ["mp4", "jpg"], placeholder: "https://www.instagram.com/stories/..." },
    { id: "post", label: "Gönderi", icon: "▣", formats: ["jpg", "mp4", "mp3"], placeholder: "https://www.instagram.com/p/..." },
    { id: "carousel", label: "Carousel", icon: "▧", formats: ["jpg", "mp4"], placeholder: "https://www.instagram.com/p/..." }
  ],
  tiktok: [
    { id: "video", label: "Video", icon: "▶", formats: ["mp4", "mp3"], placeholder: "https://www.tiktok.com/@user/video/..." },
    { id: "photo", label: "Fotoğraf", icon: "▣", formats: ["jpg"], placeholder: "https://www.tiktok.com/@user/photo/..." },
    { id: "slideshow", label: "Slayt", icon: "▧", formats: ["jpg", "mp4"], placeholder: "https://www.tiktok.com/@user/photo/..." }
  ]
};

let selectedPlatform = "instagram";
let selectedType = "reels";

const typeGrid = document.querySelector("#type-grid");
const formatGrid = document.querySelector("#format-grid");
const urlInput = document.querySelector("#media-url");
const statusEl = document.querySelector("#status");
const submitButton = document.querySelector(".submit-btn");

function currentType() {
  return platformTypes[selectedPlatform].find((item) => item.id === selectedType);
}

function renderTypes() {
  typeGrid.innerHTML = "";
  platformTypes[selectedPlatform].forEach((item) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = `type-option${item.id === selectedType ? " active" : ""}`;
    button.innerHTML = `<span>${item.icon}</span>${item.label}`;
    button.addEventListener("click", () => {
      selectedType = item.id;
      renderTypes();
      renderFormats();
      urlInput.placeholder = item.placeholder;
      statusEl.textContent = "";
    });
    typeGrid.appendChild(button);
  });
}

function renderFormats() {
  const formats = currentType().formats;
  const preferred = formats.includes("mp4") ? "mp4" : formats[0];
  const labels = { mp4: ["▶", "Video"], mp3: ["♫", "Ses"], jpg: ["▧", "Fotoğraf"] };
  formatGrid.innerHTML = "";
  formats.forEach((format, index) => {
    const label = document.createElement("label");
    label.className = `format-choice${(index === 0 ? preferred : "") === format ? " chosen" : ""}`;
    label.innerHTML = `<input type="radio" name="format" value="${format}" ${index === 0 ? "checked" : ""}><span class="format-symbol ${format === "mp3" ? "audio" : ""}">${labels[format][0]}</span><span><b>${format.toUpperCase()}</b><small>${labels[format][1]}</small></span><i></i>`;
    label.addEventListener("click", () => {
      formatGrid.querySelectorAll(".format-choice").forEach((el) => el.classList.remove("chosen"));
      label.classList.add("chosen");
      label.querySelector("input").checked = true;
      document.querySelector("#format-hint").textContent = `${labels[format][1]} formatı`;
    });
    formatGrid.appendChild(label);
  });
  document.querySelector("#format-hint").textContent = `${labels[preferred][1]} formatı`;
}

document.querySelectorAll(".platform-tab").forEach((button) => {
  button.addEventListener("click", () => {
    selectedPlatform = button.dataset.platform;
    selectedType = platformTypes[selectedPlatform][0].id;
    document.querySelectorAll(".platform-tab").forEach((tab) => tab.classList.toggle("active", tab === button));
    urlInput.placeholder = currentType().placeholder;
    statusEl.textContent = "";
    renderTypes();
    renderFormats();
  });
});

document.querySelector("#paste-btn").addEventListener("click", async () => {
  try {
    const value = await navigator.clipboard.readText();
    if (value) {
      urlInput.value = value.trim();
      statusEl.textContent = "Bağlantı yapıştırıldı.";
      statusEl.className = "status";
    }
  } catch {
    statusEl.textContent = "Panoya erişilemedi. Bağlantıyı elle yapıştırabilirsin.";
    statusEl.className = "status error";
  }
});

document.querySelector("#download-form").addEventListener("submit", async (event) => {
  event.preventDefault();
  const format = document.querySelector('input[name="format"]:checked').value;
  statusEl.textContent = "Bağlantı kontrol ediliyor...";
  statusEl.className = "status";
  submitButton.disabled = true;

  try {
    const response = await fetch("/api/inspect", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        url: urlInput.value.trim(),
        platform: selectedPlatform,
        contentType: selectedType,
        format
      })
    });
    const result = await response.json();
    statusEl.textContent = result.message || "İşlem tamamlanamadı.";
    statusEl.className = response.ok ? "status" : "status error";
  } catch {
    statusEl.textContent = "Sunucuya ulaşılamadı. Backend çalışıyor mu kontrol et.";
    statusEl.className = "status error";
  } finally {
    submitButton.disabled = false;
  }
});

document.querySelector("#year").textContent = new Date().getFullYear();
urlInput.placeholder = currentType().placeholder;
renderTypes();
renderFormats();
