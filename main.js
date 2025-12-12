// Elemen DOM
const canvas = document.getElementById("lakeCanvas");
const ctx = canvas.getContext("2d");
const calculateBtn = document.getElementById("calculateBtn");
let showLabels = true;

// Fungsi untuk menggambar danau dengan desain minimalis
function drawLake(layers, totalDepth, maxArea) {
  const canvasWidth = canvas.width;
  const canvasHeight = canvas.height;
  const margin = 60;
  const graphWidth = canvasWidth - 2 * margin;
  const graphHeight = canvasHeight - 2 * margin;

  // Clear canvas
  ctx.clearRect(0, 0, canvasWidth, canvasHeight);

  // Background dengan gradien halus
  const bgGradient = ctx.createLinearGradient(0, 0, 0, canvasHeight);
  bgGradient.addColorStop(0, "#f8fafc");
  bgGradient.addColorStop(1, "#f1f5f9");
  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, canvasWidth, canvasHeight);

  // Hitung skala
  const depthScale = graphHeight / totalDepth;
  const areaScale = graphWidth / (maxArea * 1.5);

  // Gambar grid minimalis
  ctx.strokeStyle = "#e2e8f0";
  ctx.lineWidth = 0.5;

  // Grid horizontal
  for (let i = 0; i <= 5; i++) {
    const y = margin + (i / 5) * graphHeight;
    ctx.beginPath();
    ctx.moveTo(margin, y);
    ctx.lineTo(canvasWidth - margin, y);
    ctx.stroke();

    // Label kedalaman
    ctx.fillStyle = "#64748b";
    ctx.font = "12px 'Inter', sans-serif";
    ctx.fillText(`${((totalDepth * i) / 5).toFixed(1)} m`, margin - 45, y + 4);
  }

  // Gambar danau sebagai lapisan-lapisan dengan desain minimalis
  for (let i = 0; i < layers.length; i++) {
    const layer = layers[i];
    const layerY = margin + (layer.depth / totalDepth) * graphHeight;
    const layerWidth = layer.area * areaScale;
    const layerX = (canvasWidth - layerWidth) / 2;
    const layerHeight = graphHeight / layers.length;

    // Warna berdasarkan kedalaman (gradasi biru)
    const depthRatio = layer.depth / totalDepth;
    const blueShade = Math.floor(100 + depthRatio * 155);
    const alpha = 0.3 + depthRatio * 0.5;

    // Gambar lapisan dengan sudut membulat
    ctx.fillStyle = `rgba(14, 165, 233, ${alpha})`;
    ctx.beginPath();
    ctx.roundRect(layerX, layerY, layerWidth, layerHeight, 4);
    ctx.fill();

    // Border minimal
    ctx.strokeStyle = `rgba(14, 165, 233, ${0.5 + alpha * 0.3})`;
    ctx.lineWidth = 1;
    ctx.stroke();

    // Label (hanya untuk beberapa lapisan jika diaktifkan)
    if (
      showLabels &&
      (i === 0 ||
        i === Math.floor(layers.length / 2) ||
        i === layers.length - 1)
    ) {
      ctx.fillStyle = "#1e293b";
      ctx.font = "11px 'Inter', sans-serif";
      ctx.fillText(
        `${layer.area.toFixed(0)} m²`,
        layerX + layerWidth + 10,
        layerY + layerHeight / 2 + 4
      );

      // Titik penanda
      ctx.fillStyle = "#0ea5e9";
      ctx.beginPath();
      ctx.arc(
        layerX + layerWidth + 5,
        layerY + layerHeight / 2,
        3,
        0,
        Math.PI * 2
      );
      ctx.fill();
    }
  }

  // Sumbu dengan desain minimal
  ctx.strokeStyle = "#cbd5e1";
  ctx.lineWidth = 1.5;

  // Sumbu Y
  ctx.beginPath();
  ctx.moveTo(margin, margin);
  ctx.lineTo(margin, canvasHeight - margin);
  ctx.stroke();

  // Sumbu X
  ctx.beginPath();
  ctx.moveTo(margin, canvasHeight - margin);
  ctx.lineTo(canvasWidth - margin, canvasHeight - margin);
  ctx.stroke();

  // Label sumbu dengan typography clean
  ctx.fillStyle = "#475569";
  ctx.font = "14px 'Inter', sans-serif";
  ctx.fillText("Kedalaman (m)", margin - 50, margin / 2);

  ctx.save();
  ctx.translate(canvasWidth - margin / 2, canvasHeight / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText("Luas Lapisan (m²)", 0, 0);
  ctx.restore();

  // Judul visualisasi
  ctx.fillStyle = "#0f172a";
  ctx.font = "bold 16px 'Inter', sans-serif";
  ctx.fillText("Visualisasi Lapisan Danau", canvasWidth / 2 - 100, 35);

  // Info jumlah lapisan
  ctx.fillStyle = "#64748b";
  ctx.font = "13px 'Inter', sans-serif";
  ctx.fillText(
    `${layers.length} lapisan | Kedalaman total: ${totalDepth}m`,
    canvasWidth / 2 - 100,
    55
  );
}

// Fungsi untuk menghitung volume danau dengan animasi progress
async function calculateLakeVolume() {
  // Ambil nilai input
  const surfaceArea = parseFloat(document.getElementById("surfaceArea").value);
  const maxDepth = parseFloat(document.getElementById("maxDepth").value);
  const interval = parseFloat(document.getElementById("interval").value);
  const slopeFactor = parseFloat(document.getElementById("slopeFactor").value);

  // Validasi input
  if (!surfaceArea || !maxDepth || !interval || interval <= 0) {
    alert("Harap isi semua parameter dengan nilai yang valid!");
    return;
  }

  // Reset progress bar
  const progressBar = document.getElementById("progressBar");
  const progressPercentage = document.getElementById("progressPercentage");
  progressBar.style.width = "0%";
  progressPercentage.textContent = "0%";

  // Hitung jumlah lapisan
  const numLayers = Math.ceil(maxDepth / interval);

  // Array untuk menyimpan data lapisan
  const layers = [];
  let totalVolume = 0;
  let totalArea = 0;

  // Hitung luas dan volume setiap lapisan dengan animasi progress
  for (let i = 0; i < numLayers; i++) {
    const depth = Math.min((i + 1) * interval, maxDepth);
    const layerDepth = i === numLayers - 1 ? maxDepth - i * interval : interval;

    // Hitung luas lapisan (berkurang seiring kedalaman)
    let area;
    if (i === 0) {
      area = surfaceArea;
    } else {
      area = layers[i - 1].area * Math.pow(slopeFactor, layerDepth);
    }

    // Hitung volume lapisan (aturan trapesium)
    let volume;
    if (i === 0) {
      volume = ((surfaceArea + area) / 2) * layerDepth;
    } else {
      volume = ((layers[i - 1].area + area) / 2) * layerDepth;
    }

    layers.push({
      layer: i + 1,
      depth: depth,
      area: area,
      volume: volume,
      layerDepth: layerDepth,
    });

    totalVolume += volume;
    totalArea += area;

    // Update progress bar
    const progress = ((i + 1) / numLayers) * 100;
    progressBar.style.width = `${progress}%`;
    progressPercentage.textContent = `${Math.round(progress)}%`;

    // Sedikit delay untuk efek animasi
    await new Promise((resolve) => setTimeout(resolve, 10));
  }

  // Update hasil dengan animasi angka
  animateNumber(
    document.getElementById("totalVolume"),
    totalVolume,
    800,
    " m³"
  );
  animateNumber(document.getElementById("layerCount"), numLayers, 800, "");
  animateNumber(document.getElementById("avgDepth"), maxDepth / 2, 800, " m");
  animateNumber(
    document.getElementById("avgArea"),
    totalArea / numLayers,
    800,
    " m²"
  );
  animateNumber(
    document.getElementById("volumePerLayer"),
    totalVolume / numLayers,
    800,
    " m³"
  );

  // Update tabel lapisan
  const tableBody = document.getElementById("layerTableBody");
  tableBody.innerHTML = "";

  layers.forEach((layer, index) => {
    const row = document.createElement("tr");
    row.className = index % 2 === 0 ? "bg-gray-50" : "";
    row.innerHTML = `
                    <td class="py-3 px-2 font-medium text-gray-900">${
                      layer.layer
                    }</td>
                    <td class="py-3 px-2">${layer.depth.toFixed(2)}</td>
                    <td class="py-3 px-2">${layer.area.toFixed(2)}</td>
                    <td class="py-3 px-2 font-medium text-blue-600">${layer.volume.toFixed(
                      2
                    )}</td>
                `;
    tableBody.appendChild(row);
  });

  // Gambar visualisasi danau
  drawLake(layers, maxDepth, surfaceArea);

  // Tampilkan notifikasi sukses
  showNotification("Perhitungan selesai!", "success");
}

// Fungsi animasi angka
function animateNumber(element, targetValue, duration, suffix) {
  const startValue =
    parseFloat(element.textContent.replace(/[^0-9.-]+/g, "")) || 0;
  const startTime = performance.now();

  const updateNumber = (currentTime) => {
    const elapsed = currentTime - startTime;
    const progress = Math.min(elapsed / duration, 1);

    // Easing function untuk animasi yang smooth
    const easeOutCubic = 1 - Math.pow(1 - progress, 3);
    const current = startValue + (targetValue - startValue) * easeOutCubic;

    element.textContent = current.toFixed(2) + suffix;

    if (progress < 1) {
      requestAnimationFrame(updateNumber);
    } else {
      element.textContent = targetValue.toFixed(2) + suffix;
    }
  };

  requestAnimationFrame(updateNumber);
}

// Fungsi notifikasi
function showNotification(message, type) {
  // Buat elemen notifikasi
  const notification = document.createElement("div");
  notification.className = `fixed top-6 right-6 px-6 py-4 rounded-xl shadow-lg z-50 transform transition-all duration-300 translate-x-0 opacity-100 ${
    type === "success" ? "bg-green-500 text-white" : "bg-red-500 text-white"
  }`;
  notification.innerHTML = `
                <div class="flex items-center">
                    <i class="fas fa-${
                      type === "success" ? "check-circle" : "exclamation-circle"
                    } mr-3"></i>
                    <span>${message}</span>
                </div>
            `;

  document.body.appendChild(notification);

  // Hapus notifikasi setelah 3 detik
  setTimeout(() => {
    notification.style.opacity = "0";
    notification.style.transform = "translateX(100%)";
    setTimeout(() => {
      document.body.removeChild(notification);
    }, 300);
  }, 3000);
}

// Fungsi kontrol canvas
function resetView() {
  const surfaceArea = parseFloat(document.getElementById("surfaceArea").value);
  const maxDepth = parseFloat(document.getElementById("maxDepth").value);
  const interval = parseFloat(document.getElementById("interval").value);
  const slopeFactor = parseFloat(document.getElementById("slopeFactor").value);

  const numLayers = Math.ceil(maxDepth / interval);
  const layers = [];

  for (let i = 0; i < numLayers; i++) {
    const depth = Math.min((i + 1) * interval, maxDepth);
    const layerDepth = i === numLayers - 1 ? maxDepth - i * interval : interval;

    let area;
    if (i === 0) {
      area = surfaceArea;
    } else {
      area = layers[i - 1].area * Math.pow(slopeFactor, layerDepth);
    }

    layers.push({
      layer: i + 1,
      depth: depth,
      area: area,
      volume: 0,
      layerDepth: layerDepth,
    });
  }

  drawLake(layers, maxDepth, surfaceArea);
  showNotification("Tampilan direset", "success");
}

function toggleLabels() {
  showLabels = !showLabels;
  calculateLakeVolume();
  showNotification(
    `Label ${showLabels ? "diaktifkan" : "dimatikan"}`,
    "success"
  );
}

// Event listener untuk tombol hitung
calculateBtn.addEventListener("click", calculateLakeVolume);

// Hitung otomatis saat halaman dimuat
window.addEventListener("load", () => {
  // Tambahkan roundRect support jika belum ada
  if (!CanvasRenderingContext2D.prototype.roundRect) {
    CanvasRenderingContext2D.prototype.roundRect = function (
      x,
      y,
      width,
      height,
      radius
    ) {
      if (width < 2 * radius) radius = width / 2;
      if (height < 2 * radius) radius = height / 2;
      this.beginPath();
      this.moveTo(x + radius, y);
      this.arcTo(x + width, y, x + width, y + height, radius);
      this.arcTo(x + width, y + height, x, y + height, radius);
      this.arcTo(x, y + height, x, y, radius);
      this.arcTo(x, y, x + width, y, radius);
      this.closePath();
      return this;
    };
  }

  // Hitung volume awal
  setTimeout(calculateLakeVolume, 500);

  // Toggle table visibility
  document.getElementById("toggleTable").addEventListener("click", function () {
    const tableContainer = document.getElementById("tableContainer");
    const icon = this.querySelector("i");

    if (tableContainer.classList.contains("max-h-80")) {
      tableContainer.classList.remove("max-h-80");
      tableContainer.classList.add("max-h-0", "overflow-hidden");
      icon.classList.remove("fa-chevron-up");
      icon.classList.add("fa-chevron-down");
    } else {
      tableContainer.classList.remove("max-h-0", "overflow-hidden");
      tableContainer.classList.add("max-h-80");
      icon.classList.remove("fa-chevron-down");
      icon.classList.add("fa-chevron-up");
    }
  });
});

// Hitung otomatis saat input berubah (dengan debounce)
let debounceTimer;
function debounceCalculate() {
  clearTimeout(debounceTimer);
  debounceTimer = setTimeout(calculateLakeVolume, 500);
}

document
  .getElementById("surfaceArea")
  .addEventListener("input", debounceCalculate);
document
  .getElementById("maxDepth")
  .addEventListener("input", debounceCalculate);
document
  .getElementById("interval")
  .addEventListener("input", debounceCalculate);
document
  .getElementById("slopeFactor")
  .addEventListener("change", debounceCalculate);

// Responsive canvas resize
function resizeCanvas() {
  const container = canvas.parentElement;
  canvas.width = container.clientWidth - 32; // Account for padding
  canvas.height = 400;
  calculateLakeVolume(); // Redraw with new dimensions
}

window.addEventListener("resize", resizeCanvas);
resizeCanvas(); // Initial resize
