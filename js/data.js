const CF = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_';

/** Build a cover image URL for a book ID (supports local paths in image/ or remote IDs). */
const IMG = (id, w) => {
  if (id.includes('/') || /\.(png|jpe?g|webp|gif|svg)$/i.test(id)) return id;
  return `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(CF + id + '.png')}&w=${w}&q=85`;
};

/* id, title, author, category, pages, year, score, cover colour, spine colour, endpaper, note */
const BOOKS = [
  ['image/Gemini_Muro.png', 'UG MURO', 'Pusat Studi Multimedia & Robotika', 'Organization', 210, 2024, 4.9, 'transparent', '#5b4b8a', '#f4f1ea', 'Aktif di Pusat Studi Multimedia & Robotika (UG MURO) Universitas Gunadarma dalam pengembangan riset dan kegiatan teknologi.', {
    nobg: true,
    ratio: 1,
    content: `
      <div class="pc-sec">
        <h4>Tentang UG MURO</h4>
        <p>Pusat Studi Multimedia &amp; Robotika Universitas Gunadarma yang menjadi wadah eksplorasi sistem tertanam, robotika, dan multimedia interaktif.</p>
      </div>
      <div class="pc-sec">
        <h4>Fokus Kegiatan</h4>
        <ul>
          <li><b>Riset &amp; Pengembangan:</b> Prototipe robotika dan integrasi sensor</li>
          <li><b>Kolaborasi:</b> Belajar dan berbagi antar-anggota lintas angkatan</li>
        </ul>
      </div>
    `
  }],
  ['image/Gemini_2.png', 'Raspberry Pi 4 Model B', 'Raspberry Pi Foundation', 'Hardware', 280, 2025, 4.9, 'transparent', '#1c6b3a', '#f4f1ea', 'A pocket-sized Linux computer for edge computing, robotics, and creative DIY hardware projects.', {
    nobg: true,
    ratio: 1512 / 2688,
    content: `
      <div class="pc-sec">
        <h4>Overview</h4>
        <p>Raspberry Pi 4 Model B adalah single-board computer bertenaga quad-core ARM Cortex-A72 yang mampu menjalankan sistem operasi desktop Linux, server lokal, hingga proyek IoT dan computer vision.</p>
      </div>
      <div class="pc-sec">
        <h4>Hardware Highlights</h4>
        <ul>
          <li><b>Processor:</b> Broadcom BCM2711, Quad-core Cortex-A72 (1.5 GHz)</li>
          <li><b>GPIO Header:</b> 40-pin GPIO standar</li>
          <li><b>Display & Ports:</b> 2× micro-HDMI (4K), 2× USB 3.0, 2× USB 2.0</li>
          <li><b>Connectivity:</b> Gigabit Ethernet, Dual-band Wi-Fi & Bluetooth 5.0</li>
        </ul>
      </div>
      <div class="pc-sec">
        <h4>Quick GPIO Example (Python)</h4>
        <pre><code>from gpiozero import LED
from time import sleep

led = LED(17)
while True:
    led.toggle()
    sleep(0.5)</code></pre>
      </div>
      <div class="pc-sec">
        <h4>Curator Notes</h4>
        <p>Ideal untuk home server, retro gaming, media center, maupun otak utama robot dan otomasi rumah.</p>
      </div>
    `
  }],
  ['image/Gemini_robotika.png', 'Asisten Lab Robotika', 'Lab Robotika', 'Experience', 180, 2024, 4.9, 'transparent', '#1d4fd6', '#f4f1ea', 'Membimbing praktikum mikrokontroler, sensor, aktuator, dan perakitan robot otonom di laboratorium.', {
    nobg: true,
    ratio: 1728 / 2304,
    content: `
      <div class="pc-sec">
        <h4>Peran & Tanggung Jawab</h4>
        <p>Mendampingi mahasiswa selama sesi praktikum robotika, mulai dari pengenalan rangkaian dasar hingga pemrograman kendali gerak.</p>
      </div>
      <div class="pc-sec">
        <h4>Fokus Materi</h4>
        <ul>
          <li><b>Mikrokontroler:</b> Arduino, ESP32, dan interfacing sensor</li>
          <li><b>Aktuator:</b> Motor DC, servo, dan driver L298N</li>
          <li><b>Troubleshooting:</b> Kalibrasi rangkaian & debugging kode</li>
        </ul>
      </div>
    `
  }],
  ['image/Gemini_Vsat.png', 'Magang Jaringan VSAT', 'Telekomunikasi Satelit', 'Experience', 200, 2024, 4.8, 'transparent', '#3b5998', '#f4f1ea', 'Pengalaman magang lapangan & NOC dalam instalasi, pointing antena, dan monitoring jaringan VSAT.', {
    nobg: true,
    ratio: 1728 / 2304,
    content: `
      <div class="pc-sec">
        <h4>Pengalaman Utama</h4>
        <p>Terlibat langsung dalam operasional jaringan komunikasi satelit (VSAT) untuk konektivitas area terpencil.</p>
      </div>
      <div class="pc-sec">
        <h4>Aktivitas Teknis</h4>
        <ul>
          <li><b>Instalasi & Pointing:</b> Penyelarasan azimuth, elevasi, dan polarisasi antena</li>
          <li><b>Monitoring:</b> Pengecekan SNR/EsNo dan stabilitas link</li>
          <li><b>Maintenance:</b> Diagnosa modem satelit, LNB, dan BUC</li>
        </ul>
      </div>
    `
  }],
  ['image/Gemini_Production.png', 'Volunteer Production', 'Event & Media Crew', 'Experience', 150, 2024, 4.7, 'transparent', '#222222', '#f4f1ea', 'Mendukung kelancaran produksi acara, koordinasi teknis panggung, dan dokumentasi visual.', {
    nobg: true,
    ratio: 1728 / 2304,
    layout: 'bento5',
    photos: [
      { src: 'image/volunteer/2640c943-1e6f-4492-ad86-e33880b7cd03.jpg', caption: 'Volunteer Production 1' },
      { src: 'image/volunteer/99006d29-1b48-4f29-b16e-e0c64f841e4c.jpg', caption: 'Volunteer Production 2' },
      { src: 'image/volunteer/e71ae208-98da-4fce-a839-c911aff723ac.jpg', caption: 'Volunteer Production 3' }
    ],
    content: `
      <div class="pc-sec">
        <h4>Kontribusi</h4>
        <p>Bekerja di balik layar bersama tim produksi untuk memastikan alur acara, audio-visual, dan kesiapan peralatan berjalan tepat waktu.</p>
      </div>
      <div class="pc-sec">
        <h4>Bidang Tugas</h4>
        <ul>
          <li><b>Koordinasi Lapangan:</b> Mengatur rundown dan transisi segmen</li>
          <li><b>Teknis Media:</b> Dukungan kamera, lighting, dan perlengkapan panggung</li>
          <li><b>Kolaborasi Tim:</b> Komunikasi cepat lintas divisi saat live event</li>
        </ul>
      </div>
    `
  }],
  ['image/Gemini_Osis.png', 'Ketua OSIS', 'Kepemimpinan Siswa', 'Organization', 220, 2022, 4.9, 'transparent', '#b83227', '#f4f1ea', 'Memimpin organisasi siswa, merancang program kerja tahunan, dan menjembatani aspirasi antar-divisi.', {
    nobg: true,
    ratio: 1728 / 2304,
    content: `
      <div class="pc-sec">
        <h4>Kepemimpinan & Manajemen</h4>
        <p>Mengkoordinasikan pengurus harian dan seksi bidang dalam menyelenggarakan kegiatan sekolah, lomba, serta aksi sosial.</p>
      </div>
      <div class="pc-sec">
        <h4>Pencapaian</h4>
        <ul>
          <li><b>Program Kerja:</b> Eksekusi event tahunan sekolah secara terstruktur</li>
          <li><b>Public Speaking:</b> Perwakilan siswa dalam forum resmi sekolah</li>
          <li><b>Teamwork:</b> Membangun komunikasi solid antar-pengurus</li>
        </ul>
      </div>
    `
  }],
  ['image/Gemini_CodingCamp.png', 'Coding Camp', 'Software Engineering', 'Experience', 260, 2025, 4.8, 'transparent', '#2b2d42', '#f4f1ea', 'Program intensif pengembangan perangkat lunak, kolaborasi tim berbasis Git, dan penyelesaian studi kasus.', {
    nobg: true,
    ratio: 1,
    content: `
      <div class="pc-sec">
        <h4>Tentang Program</h4>
        <p>Bootcamp intensif yang melatih logika pemrograman, arsitektur aplikasi web/mobile, dan praktik kerja tim profesional.</p>
      </div>
      <div class="pc-sec">
        <h4>Keterampilan yang Diasah</h4>
        <ul>
          <li><b>Problem Solving:</b> Algoritma, struktur data, dan debugging</li>
          <li><b>Kolaborasi:</b> Git workflow, code review, dan sprint</li>
          <li><b>Capstone Project:</b> Membangun aplikasi fungsional dari nol</li>
        </ul>
      </div>
    `
  }],
  ['image/Gemini_Generated_Image_586472a87cf3aa8d.png', 'Arduino Uno', 'Arduino Team', 'Hardware', 240, 2025, 4.9, 'transparent', '#005c61', '#f4f1ea', 'From blinking an LED to building interactive prototypes: a visual guide to pins, sensors, and microcontroller craft.', {
    nobg: true,
    ratio: 1512 / 2688,
    content: `
      <div class="pc-sec">
        <h4>Overview</h4>
        <p>Arduino Uno adalah board mikrokontroler berbasis ATmega328P yang dirancang untuk membuat eksperimen elektronika dan prototipe interaktif menjadi cepat dan mudah dipahami.</p>
      </div>
      <div class="pc-sec">
        <h4>Hardware Highlights</h4>
        <ul>
          <li><b>Microcontroller:</b> ATmega328P (16 MHz)</li>
          <li><b>Digital I/O:</b> 14 pin (6 mendukung PWM)</li>
          <li><b>Analog Input:</b> 6 pin (A0 – A5)</li>
          <li><b>Power & USB:</b> USB-B & Barrel Jack 7–12V</li>
        </ul>
      </div>
      <div class="pc-sec">
        <h4>First Sketch — Blink</h4>
        <pre><code>void setup() {
  pinMode(LED_BUILTIN, OUTPUT);
}

void loop() {
  digitalWrite(LED_BUILTIN, HIGH);
  delay(1000);
  digitalWrite(LED_BUILTIN, LOW);
  delay(1000);
}</code></pre>
      </div>
      <div class="pc-sec">
        <h4>Curator Notes</h4>
        <p>Cocok untuk pemula maupun desainer produk yang ingin menghubungkan sensor fisik, motor, dan LED ke dalam karya interaktif.</p>
      </div>
    `
  }],
  ['image/Gemini_Google.png', 'Member GDGoC Gundar', 'Google Developer Group on Campus', 'Organization', 190, 2025, 4.8, 'transparent', '#4285f4', '#f4f1ea', 'Aktif dalam komunitas teknologi kampus GDGoC Universitas Gunadarma untuk berbagi wawasan developer.', {
    nobg: true,
    ratio: 1728 / 2304,
    content: `
      <div class="pc-sec">
        <h4>Komunitas & Pembelajaran</h4>
        <p>Berpartisipasi dalam workshop, tech talk, dan sesi belajar bersama ekosistem teknologi Google bersama sesama mahasiswa.</p>
      </div>
      <div class="pc-sec">
        <h4>Topik & Kegiatan</h4>
        <ul>
          <li><b>Study Jam:</b> Web, Cloud, Mobile, dan AI/ML</li>
          <li><b>Networking:</b> Kolaborasi antar-developer kampus</li>
          <li><b>Sharing:</b> Diskusi tren teknologi dan praktik terbaik</li>
        </ul>
      </div>
    `
  }],
  ['image/Gemini_BKU.png', 'BKU', 'Organisasi & Kegiatan', 'Organization', 170, 2024, 4.8, 'transparent', '#0f5fa6', '#f4f1ea', 'Pengalaman aktif dalam kepengurusan dan kegiatan bersama keluarga besar BKU.', {
    nobg: true,
    ratio: 1,
    content: `
      <div class="pc-sec">
        <h4>Tentang Keterlibatan</h4>
        <p>Berperan aktif dalam koordinasi kegiatan, kebersamaan tim, dan pelaksanaan program kerja organisasi BKU.</p>
      </div>
      <div class="pc-sec">
        <h4>Nilai Utama</h4>
        <ul>
          <li><b>Kolaborasi:</b> Sinergi antar-anggota dalam setiap agenda</li>
          <li><b>Kontribusi:</b> Dukungan operasional dan eksekusi acara</li>
        </ul>
      </div>
    `
  }],
  ['image/Gemini_UGTV.png', 'UGTV', 'Universitas Gunadarma TV', 'Experience', 190, 2024, 4.8, 'transparent', '#6d3b8e', '#f4f1ea', 'Terlibat dalam operasional siaran dan produksi konten media kampus di UGTV Universitas Gunadarma.', {
    nobg: true,
    ratio: 1,
    content: `
      <div class="pc-sec">
        <h4>Peran &amp; Pengalaman</h4>
        <p>Berpartisipasi dalam produksi program televisi kampus UGTV, mulai dari persiapan teknis hingga eksekusi penayangan.</p>
      </div>
      <div class="pc-sec">
        <h4>Aktivitas Utama</h4>
        <ul>
          <li><b>Produksi Siaran:</b> Dukungan teknis studio, audio-visual, dan kamera</li>
          <li><b>Kerja Tim Media:</b> Koordinasi kru selama proses syuting &amp; live</li>
        </ul>
      </div>
    `
  }]
].map((b, i) => ({
  i,
  id: b[0],
  t: b[1],
  a: b[2],
  cat: b[3],
  pg: b[4],
  yr: b[5],
  sc: b[6],
  bg: b[7],
  sp: b[8],
  end: b[9],
  note: b[10],
  nobg: Boolean(b[11]?.nobg),
  ratio: b[11]?.ratio || (1512 / 2688),
  content: b[11]?.content || '',
  photos: b[11]?.photos || [],
  layout: b[11]?.layout || '',
  tags: b[11]?.tags || [],
  seed: Math.sin(i * 91.7) * .5 + .5,
  tilt: [-16, 12, -8, 15, -13, 9, -18, 11, -6, 17, -12][i]
}));

const BYI = [...BOOKS];
const N = BOOKS.length;
const CATS = ['Hardware', 'Experience', 'Organization'];

/** Normalize text for accent-insensitive search matching. */
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
