// Elemen DOM
const fileInput = document.getElementById('fileInput');
const uploadArea = document.getElementById('uploadArea');
const originalImageContainer = document.getElementById('originalImageContainer');
const enhancedImageContainer = document.getElementById('enhancedImageContainer');
const enhanceBtn = document.getElementById('enhanceBtn');
const resetBtn = document.getElementById('resetBtn');
const downloadBtn = document.getElementById('downloadBtn');
const notification = document.getElementById('notification');
const notificationText = document.getElementById('notificationText');

// Elemen slider
const sharpnessSlider = document.getElementById('sharpness');
const brightnessSlider = document.getElementById('brightness');
const contrastSlider = document.getElementById('contrast');
const saturationSlider = document.getElementById('saturation');

// Elemen nilai slider
const sharpnessValue = document.getElementById('sharpnessValue');
const brightnessValue = document.getElementById('brightnessValue');
const contrastValue = document.getElementById('contrastValue');
const saturationValue = document.getElementById('saturationValue');

// Elemen info gambar
const originalRes = document.getElementById('originalRes');
const originalSize = document.getElementById('originalSize');
const enhancedRes = document.getElementById('enhancedRes');
const enhancedSize = document.getElementById('enhancedSize');

// Variabel global
let originalImage = null;
let enhancedImage = null;
let canvas = null;
let ctx = null;
let imageData = null;

// Event Listeners
document.addEventListener('DOMContentLoaded', function() {
    initApp();
});

// Inisialisasi aplikasi
function initApp() {
    // Setup event listeners untuk slider
    setupSliders();
    
    // Setup event listeners untuk tombol
    setupButtons();
    
    // Setup event listeners untuk preset
    setupPresets();
    
    // Setup drag and drop
    setupDragAndDrop();
    
    // Setup comparison slider
    setupComparisonSlider();
    
    // Tampilkan notifikasi sambutan
    setTimeout(() => {
        showNotification('Selamat datang di HDin Foto! Unggah gambar untuk mulai.', 'info');
    }, 1000);
}

// Setup slider
function setupSliders() {
    sharpnessSlider.addEventListener('input', function() {
        sharpnessValue.textContent = this.value;
        if (originalImage) autoEnhance();
    });
    
    brightnessSlider.addEventListener('input', function() {
        brightnessValue.textContent = this.value;
        if (originalImage) autoEnhance();
    });
    
    contrastSlider.addEventListener('input', function() {
        contrastValue.textContent = this.value;
        if (originalImage) autoEnhance();
    });
    
    saturationSlider.addEventListener('input', function() {
        saturationValue.textContent = this.value;
        if (originalImage) autoEnhance();
    });
}

// Setup tombol
function setupButtons() {
    // Tombol peningkatan kualitas
    enhanceBtn.addEventListener('click', function() {
        if (!originalImage) {
            showNotification('Silakan unggah gambar terlebih dahulu', 'error');
            return;
        }
        
        enhanceImage();
    });
    
    // Tombol reset
    resetBtn.addEventListener('click', function() {
        resetControls();
    });
    
    // Tombol download
    downloadBtn.addEventListener('click', function() {
        if (!enhancedImage) {
            showNotification('Tidak ada gambar yang dapat diunduh', 'error');
            return;
        }
        
        downloadImage();
    });
}

// Setup preset
function setupPresets() {
    const presetButtons = document.querySelectorAll('.preset-btn');
    
    presetButtons.forEach(button => {
        button.addEventListener('click', function() {
            const preset = this.getAttribute('data-preset');
            applyPreset(preset);
        });
    });
}

// Setup drag and drop
function setupDragAndDrop() {
    // Event listeners untuk upload area
    uploadArea.addEventListener('dragover', function(e) {
        e.preventDefault();
        this.style.borderColor = '#4cc9f0';
        this.style.background = 'rgba(255, 255, 255, 0.12)';
    });
    
    uploadArea.addEventListener('dragleave', function() {
        this.style.borderColor = '#4361ee';
        this.style.background = 'rgba(255, 255, 255, 0.08)';
    });
    
    uploadArea.addEventListener('drop', function(e) {
        e.preventDefault();
        this.style.borderColor = '#4361ee';
        this.style.background = 'rgba(255, 255, 255, 0.08)';
        
        if (e.dataTransfer.files.length) {
            const file = e.dataTransfer.files[0];
            if (file.type.startsWith('image/')) {
                loadImage(file);
            } else {
                showNotification('File harus berupa gambar', 'error');
            }
        }
    });
    
    // Event listener untuk file input
    fileInput.addEventListener('change', function() {
        if (this.files.length) {
            loadImage(this.files[0]);
        }
    });
}

// Setup comparison slider
function setupComparisonSlider() {
    const sliderThumb = document.querySelector('.slider-thumb');
    const sliderTrack = document.querySelector('.slider-track');
    const originalImageBox = document.querySelector('.image-box:first-child .image-placeholder');
    const enhancedImageBox = document.querySelector('.image-box:last-child .image-placeholder');
    
    let isDragging = false;
    
    sliderThumb.addEventListener('mousedown', function(e) {
        isDragging = true;
        this.style.cursor = 'grabbing';
        document.addEventListener('mousemove', handleMouseMove);
        document.addEventListener('mouseup', handleMouseUp);
    });
    
    function handleMouseMove(e) {
        if (!isDragging) return;
        
        const trackRect = sliderTrack.getBoundingClientRect();
        let x = e.clientX - trackRect.left;
        
        // Batasi pergerakan slider dalam track
        x = Math.max(0, Math.min(x, trackRect.width));
        
        // Update posisi thumb
        sliderThumb.style.left = `${x}px`;
        
        // Hitung persentase untuk efek perbandingan
        const percent = x / trackRect.width;
        
        // Terapkan efek perbandingan pada gambar
        if (originalImage && enhancedImage) {
            originalImageBox.style.clipPath = `inset(0 ${100 - percent * 100}% 0 0)`;
            enhancedImageBox.style.clipPath = `inset(0 0 0 ${percent * 100}%)`;
        }
    }
    
    function handleMouseUp() {
        isDragging = false;
        sliderThumb.style.cursor = 'grab';
        document.removeEventListener('mousemove', handleMouseMove);
        document.removeEventListener('mouseup', handleMouseUp);
    }
    
    // Untuk touch devices
    sliderThumb.addEventListener('touchstart', function(e) {
        isDragging = true;
        document.addEventListener('touchmove', handleTouchMove);
        document.addEventListener('touchend', handleTouchEnd);
        e.preventDefault();
    });
    
    function handleTouchMove(e) {
        if (!isDragging) return;
        
        const trackRect = sliderTrack.getBoundingClientRect();
        let x = e.touches[0].clientX - trackRect.left;
        
        // Batasi pergerakan slider dalam track
        x = Math.max(0, Math.min(x, trackRect.width));
        
        // Update posisi thumb
        sliderThumb.style.left = `${x}px`;
        
        // Hitung persentase untuk efek perbandingan
        const percent = x / trackRect.width;
        
        // Terapkan efek perbandingan pada gambar
        if (originalImage && enhancedImage) {
            originalImageBox.style.clipPath = `inset(0 ${100 - percent * 100}% 0 0)`;
            enhancedImageBox.style.clipPath = `inset(0 0 0 ${percent * 100}%)`;
        }
        
        e.preventDefault();
    }
    
    function handleTouchEnd() {
        isDragging = false;
        document.removeEventListener('touchmove', handleTouchMove);
        document.removeEventListener('touchend', handleTouchEnd);
    }
}

// Fungsi untuk memuat gambar
function loadImage(file) {
    // Validasi ukuran file (maks 5MB)
    if (file.size > 5 * 1024 * 1024) {
        showNotification('Ukuran file maksimal 5MB', 'error');
        return;
    }
    
    const reader = new FileReader();
    
    reader.onload = function(e) {
        originalImage = new Image();
        originalImage.onload = function() {
            displayOriginalImage();
            showNotification('Gambar berhasil dimuat', 'success');
            
            // Otomatis terapkan peningkatan dasar
            setTimeout(() => {
                enhanceImage();
            }, 500);
        };
        originalImage.onerror = function() {
            showNotification('Gagal memuat gambar', 'error');
            originalImage = null;
        };
        originalImage.src = e.target.result;
    };
    
    reader.onerror = function() {
        showNotification('Gagal membaca file', 'error');
    };
    
    reader.readAsDataURL(file);
}

// Menampilkan gambar asli
function displayOriginalImage() {
    // Kosongkan kontainer
    originalImageContainer.innerHTML = '';
    
    // Buat elemen gambar
    const img = document.createElement('img');
    img.src = originalImage.src;
    img.alt = 'Foto Asli';
    originalImageContainer.appendChild(img);
    
    // Update informasi gambar
    originalRes.textContent = `${originalImage.naturalWidth} x ${originalImage.naturalHeight}`;
    originalSize.textContent = formatFileSize(originalImage.src.length * 0.75); // Perkiraan ukuran
    
    // Reset gambar hasil
    enhancedImageContainer.innerHTML = '<p>Hasil akan muncul di sini</p>';
    enhancedRes.textContent = '-';
    enhancedSize.textContent = '-';
    enhancedImage = null;
    
    // Aktifkan tombol enhance
    enhanceBtn.disabled = false;
}

// Peningkatan otomatis saat slider diubah
function autoEnhance() {
    if (!originalImage) return;
    
    // Gunakan debounce untuk menghindari pemrosesan berlebihan
    if (window.autoEnhanceTimeout) {
        clearTimeout(window.autoEnhanceTimeout);
    }
    
    window.autoEnhanceTimeout = setTimeout(() => {
        enhanceImage();
    }, 300);
}

// Meningkatkan kualitas gambar
function enhanceImage() {
    if (!originalImage) return;
    
    // Tampilkan indikator loading
    enhanceBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Memproses...';
    enhanceBtn.disabled = true;
    
    // Simulasikan proses dengan timeout
    setTimeout(() => {
        try {
            // Buat canvas untuk manipulasi gambar
            canvas = document.createElement('canvas');
            ctx = canvas.getContext('2d');
            
            // Atur ukuran canvas
            const scaleFactor = 1.0 + (parseInt(sharpnessSlider.value) / 100) * 0.4; // Faktor peningkatan resolusi
            canvas.width = originalImage.naturalWidth * scaleFactor;
            canvas.height = originalImage.naturalHeight * scaleFactor;
            
            // Gambar gambar asli ke canvas dengan ukuran yang lebih besar
            ctx.drawImage(originalImage, 0, 0, canvas.width, canvas.height);
            
            // Dapatkan data gambar
            imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
            const data = imageData.data;
            
            // Terapkan pengaturan dari slider
            const sharpness = parseInt(sharpnessSlider.value) / 50;
            const brightness = (parseInt(brightnessSlider.value) - 50) * 2;
            const contrast = (parseInt(contrastSlider.value) - 50) / 50;
            const saturation = parseInt(saturationSlider.value) / 50;
            
            // Terapkan peningkatan kualitas
            applyEnhancements(data, brightness, contrast, saturation, sharpness);
            
            // Pasang data gambar kembali ke canvas
            ctx.putImageData(imageData, 0, 0);
            
            // Buat gambar hasil
            enhancedImage = new Image();
            enhancedImage.onload = function() {
                displayEnhancedImage();
                enhanceBtn.innerHTML = '<i class="fas fa-magic"></i> Tingkatkan Kualitas';
                enhanceBtn.disabled = false;
                showNotification('Kualitas gambar berhasil ditingkatkan', 'success');
            };
            enhancedImage.onerror = function() {
                enhanceBtn.innerHTML = '<i class="fas fa-magic"></i> Tingkatkan Kualitas';
                enhanceBtn.disabled = false;
                showNotification('Gagal memproses gambar', 'error');
            };
            enhancedImage.src = canvas.toDataURL('image/jpeg', 0.95);
        } catch (error) {
            console.error('Error enhancing image:', error);
            enhanceBtn.innerHTML = '<i class="fas fa-magic"></i> Tingkatkan Kualitas';
            enhanceBtn.disabled = false;
            showNotification('Terjadi kesalahan saat memproses gambar', 'error');
        }
    }, 800); // Simulasi waktu proses
}

// Terapkan peningkatan kualitas pada data gambar
function applyEnhancements(data, brightness, contrast, saturation, sharpness) {
    // Faktor ketajaman (sharpness) - menggunakan kernel konvolusi sederhana
    if (sharpness > 1) {
        applySharpness(data, canvas.width, canvas.height, sharpness);
    }
    
    // Terapkan kecerahan, kontras, dan saturasi
    for (let i = 0; i < data.length; i += 4) {
        let r = data[i];
        let g = data[i + 1];
        let b = data[i + 2];
        
        // Kecerahan
        r = clamp(r + brightness, 0, 255);
        g = clamp(g + brightness, 0, 255);
        b = clamp(b + brightness, 0, 255);
        
        // Kontras
        const contrastFactor = 259 * (255 + contrast) / (255 * (259 - contrast));
        r = clamp(contrastFactor * (r - 128) + 128, 0, 255);
        g = clamp(contrastFactor * (g - 128) + 128, 0, 255);
        b = clamp(contrastFactor * (b - 128) + 128, 0, 255);
        
        // Saturasi (konversi ke HSL dan manipulasi saturasi)
        const hsl = rgbToHsl(r, g, b);
        hsl[1] = clamp(hsl[1] * saturation, 0, 1);
        const rgb = hslToRgb(hsl[0], hsl[1], hsl[2]);
        
        data[i] = rgb[0];
        data[i + 1] = rgb[1];
        data[i + 2] = rgb[2];
    }
}

// Fungsi untuk menerapkan ketajaman (sharpness)
function applySharpness(data, width, height, strength) {
    // Kernel sharpening sederhana
    const kernel = [
        [0, -1, 0],
        [-1, 5, -1],
        [0, -1, 0]
    ];
    
    // Buat salinan data asli
    const originalData = new Uint8ClampedArray(data);
    
    // Terapkan kernel pada setiap piksel
    for (let y = 1; y < height - 1; y++) {
        for (let x = 1; x < width - 1; x++) {
            for (let c = 0; c < 3; c++) {
                let sum = 0;
                
                for (let ky = -1; ky <= 1; ky++) {
                    for (let kx = -1; kx <= 1; kx++) {
                        const idx = ((y + ky) * width + (x + kx)) * 4 + c;
                        const kernelValue = kernel[ky + 1][kx + 1];
                        sum += originalData[idx] * kernelValue;
                    }
                }
                
                const idx = (y * width + x) * 4 + c;
                // Interpolasi antara asli dan hasil sharpening berdasarkan strength
                const original = originalData[idx];
                const sharpened = clamp(sum, 0, 255);
                const mixFactor = Math.min(1, (strength - 1) * 0.5);
                data[idx] = original * (1 - mixFactor) + sharpened * mixFactor;
            }
        }
    }
}

// Konversi RGB ke HSL
function rgbToHsl(r, g, b) {
    r /= 255;
    g /= 255;
    b /= 255;
    
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    let h, s, l = (max + min) / 2;
    
    if (max === min) {
        h = s = 0; // achromatic
    } else {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        
        h /= 6;
    }
    
    return [h, s, l];
}

// Konversi HSL ke RGB
function hslToRgb(h, s, l) {
    let r, g, b;
    
    if (s === 0) {
        r = g = b = l; // achromatic
    } else {
        const hue2rgb = function(p, q, t) {
            if (t < 0) t += 1;
            if (t > 1) t -= 1;
            if (t < 1/6) return p + (q - p) * 6 * t;
            if (t < 1/2) return q;
            if (t < 2/3) return p + (q - p) * (2/3 - t) * 6;
            return p;
        };
        
        const q = l < 0.5 ? l * (1 + s) : l + s - l * s;
        const p = 2 * l - q;
        
        r = hue2rgb(p, q, h + 1/3);
        g = hue2rgb(p, q, h);
        b = hue2rgb(p, q, h - 1/3);
    }
    
    return [Math.round(r * 255), Math.round(g * 255), Math.round(b * 255)];
}

// Menampilkan gambar hasil
function displayEnhancedImage() {
    if (!enhancedImage) return;
    
    // Kosongkan kontainer
    enhancedImageContainer.innerHTML = '';
    
    // Buat elemen gambar
    const img = document.createElement('img');
    img.src = enhancedImage.src;
    img.alt = 'Hasil HD';
    enhancedImageContainer.appendChild(img);
    
    // Update informasi gambar
    enhancedRes.textContent = `${canvas.width} x ${canvas.height}`;
    enhancedSize.textContent = formatFileSize(enhancedImage.src.length * 0.75);
    
    // Aktifkan tombol download
    downloadBtn.disabled = false;
}

// Terapkan preset
function applyPreset(preset) {
    if (!originalImage) {
        showNotification('Silakan unggah gambar terlebih dahulu', 'error');
        return;
    }
    
    let sharpnessVal, brightnessVal, contrastVal, saturationVal;
    
    switch(preset) {
        case 'portrait':
            sharpnessVal = 70;
            brightnessVal = 55;
            contrastVal = 60;
            saturationVal = 40;
            showNotification('Preset Potrait diterapkan', 'info');
            break;
        case 'landscape':
            sharpnessVal = 80;
            brightnessVal = 60;
            contrastVal = 70;
            saturationVal = 75;
            showNotification('Preset Pemandangan diterapkan', 'info');
            break;
        case 'vintage':
            sharpnessVal = 40;
            brightnessVal = 45;
            contrastVal = 55;
            saturationVal = 30;
            showNotification('Preset Vintage diterapkan', 'info');
            break;
        case 'hd':
            sharpnessVal = 90;
            brightnessVal = 65;
            contrastVal = 75;
            saturationVal = 65;
            showNotification('Preset HD Extreme diterapkan', 'info');
            break;
        default:
            return;
    }
    
    // Update slider
    sharpnessSlider.value = sharpnessVal;
    brightnessSlider.value = brightnessVal;
    contrastSlider.value = contrastVal;
    saturationSlider.value = saturationVal;
    
    // Update tampilan nilai
    sharpnessValue.textContent = sharpnessVal;
    brightnessValue.textContent = brightnessVal;
    contrastValue.textContent = contrastVal;
    saturationValue.textContent = saturationVal;
    
    // Terapkan peningkatan
    enhanceImage();
}

// Reset kontrol ke nilai default
function resetControls() {
    sharpnessSlider.value = 50;
    brightnessSlider.value = 50;
    contrastSlider.value = 50;
    saturationSlider.value = 50;
    
    sharpnessValue.textContent = '50';
    brightnessValue.textContent = '50';
    contrastValue.textContent = '50';
    saturationValue.textContent = '50';
    
    if (originalImage) {
        showNotification('Pengaturan direset ke nilai default', 'info');
        enhanceImage();
    } else {
        showNotification('Pengaturan direset', 'info');
    }
}

// Download gambar hasil
function downloadImage() {
    if (!enhancedImage) return;
    
    try {
        // Buat elemen link untuk download
        const link = document.createElement('a');
        link.href = enhancedImage.src;
        link.download = `hdin-foto-${Date.now()}.jpg`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        
        showNotification('Gambar berhasil diunduh', 'success');
    } catch (error) {
        console.error('Error downloading image:', error);
        showNotification('Gagal mengunduh gambar', 'error');
    }
}

// Tampilkan notifikasi
function showNotification(message, type) {
    // Set teks notifikasi
    notificationText.textContent = message;
    
    // Set warna berdasarkan tipe
    switch(type) {
        case 'success':
            notification.style.background = '#2ecc71';
            break;
        case 'error':
            notification.style.background = '#e74c3c';
            break;
        case 'info':
            notification.style.background = '#3498db';
            break;
        default:
            notification.style.background = '#3498db';
    }
    
    // Tampilkan notifikasi
    notification.classList.add('show');
    
    // Sembunyikan notifikasi setelah 3 detik
    setTimeout(() => {
        notification.classList.remove('show');
    }, 3000);
}

// Format ukuran file
function formatFileSize(bytes) {
    if (bytes < 1024) return bytes + ' B';
    else if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    else return (bytes / 1048576).toFixed(1) + ' MB';
}

// Fungsi bantu untuk membatasi nilai
function clamp(value, min, max) {
    return Math.max(min, Math.min(max, value));
}