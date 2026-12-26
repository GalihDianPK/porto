const CF = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_';

const WEBP_COVERS = new Set([
  'image/Gemini_Muro.png',
  'image/Gemini_Vsat.png',
  'image/Gemini_Production.png',
  'image/Gemini_Osis.png',
  'image/Gemini_CodingCamp.png',
  'image/Gemini_Generated_Image_586472a87cf3aa8d.png',
  'image/Gemini_Google.png',
  'image/Gemini_UGTV.png',
  'image/Gemini_BKU.png',
  'image/Gemini_robotika.png',
  'image/Gemini_2.png'
]);

/** Build a cover image URL for a book ID (supports local paths in image/ or remote IDs). */
const IMG = (id, w) => {
  if (WEBP_COVERS.has(id)) return id.replace(/\.png$/i, '.webp');
  if (id.includes('/') || /\.(png|jpe?g|webp|gif|svg)$/i.test(id)) return id;
  return `https://images.higgs.ai/?default=1&output=webp&url=${encodeURIComponent(CF + id + '.png')}&w=${w}&q=85`;
};

/* id, title, author, category, pages, year, score, cover colour, spine colour, endpaper, note */
const BOOKS = [
  ['image/Gemini_Muro.png', 'UG MURO', 'Pusat Studi Multimedia & Robotika', 'Organization', 210, 2024, 4.9, 'transparent', '#5b4b8a', '#f4f1ea', 'Dipercaya sebagai Ketua Praktikum (PJ Praktikum) sekaligus Asisten Riset & Laboratorium di Pusat Studi Multimedia dan Robotika (PSMURO) Universitas Gunadarma. Mengoordinasikan seluruh alur praktikum—mulai dari pelaksanaan harian di lab, manajemen jadwal asisten, hingga pendataan administrasi dan evaluasi akhir—sambil aktif mengembangkan proyek otomasi dan IoT.', {
    nobg: true,
    ratio: 1,
    tags: ['asisten', 'robotika', 'lab', 'psmuro', 'ugmuro'],
    stats: [
      { val: 'PJ Praktikum', label: 'peran utama' },
      { val: 'Jun 2025–Now', label: 'periode aktif' },
      { val: 'PSMURO', label: 'laboratorium' }
    ],
    audio: 'image/UGMURO/@coldplay - A Sky Full Of Stars (Lyrics).mp3',
    summaryCols: [
      { label: '01 · PERAN', title: 'Ketua Praktikum &amp; Asisten Lab', desc: 'Pusat Studi Multimedia &amp; Robotika (Jun 2025 – Sekarang)' },
      { label: '02 · TANGGUNG JAWAB', title: 'Pelaksanaan hingga Pendataan', desc: 'Koordinasi asisten, jadwal, konsultasi, &amp; evaluasi akhir' },
      { label: '03 · PROYEK &amp; ACARA', title: 'IoT, Monitoring Web &amp; ESC 2026', desc: 'Smart Greenhouse ESP32, Absensi RFID, MC &amp; Logistik' }
    ],
    photos: [
      { src: 'image/UGMURO/seminar-k3l.jpg', caption: 'Seminar K3L Universitas Gunadarma', pos: 'center 70%' },
      { src: 'image/UGMURO/praktikum-lab.jpg', caption: 'Pelaksanaan Praktikum di Lab', pos: 'center 58%', ribbonSrc: 'image/UGMURO/vidiomuro.mp4', ribbonMuted: false, ribbonOnceAudio: true },
      { src: 'image/UGMURO/pendampingan-lab.jpg', caption: 'Pendampingan &amp; Konsultasi Praktikan', pos: 'center 45%' },
      { src: 'image/UGMURO/briefing-lab.jpg', caption: 'Briefing Praktikum Lab Robotika', pos: 'center 62%' },
      { src: 'image/UGMURO/arena-robotika.jpg', caption: 'Arena &amp; Kit Robotika PSMURO', pos: '15% 60%' },
      { src: 'image/UGMURO/tim-auditorium.jpg', caption: 'Tim Asisten PSMURO di Auditorium', pos: 'center 76%' }
    ],
    content: `
      <div class="pc-sec">
        <h4>Tentang UG MURO</h4>
        <p>Pusat Studi Multimedia dan Robotika (UG MURO) Universitas Gunadarma menjadi ruang utama saya menggabungkan kepemimpinan operasional laboratorium dengan pengembangan teknologi secara langsung. Di luar riset perangkat keras dan IoT, saya bertanggung jawab penuh sebagai Ketua Praktikum dalam mengawal kelancaran kegiatan belajar-mengajar—mulai dari persiapan alat, koordinasi tim asisten, pendampingan peserta, hingga kerapian pendataan nilai dan administrasi.</p>
      </div>
      <div class="pc-sec">
        <h4>Fokus Kegiatan</h4>
        <ul>
          <li><b>Manajemen Praktikum (End-to-End):</b> Memimpin dan membagi tugas asisten lab, menyusun jadwal shift &amp; praktikum, mengawal pelaksanaan sesi di ruangan, membuka sesi konsultasi mahasiswa, hingga mengelola pendataan absensi, ujian, dan penilaian proyek akhir.</li>
          <li><b>Riset &amp; Pengembangan Alat:</b> Membangun sistem otomasi dan monitoring nyata untuk kebutuhan lab, seperti sistem absensi otomatis berbasis RFID &amp; web dashboard (PSMURO Monitoring Dashboard) serta Smart Greenhouse IoT System berbasis ESP32 dan ThingSpeak.</li>
          <li><b>Kepanitiaan &amp; Acara Universitas:</b> Aktif mendukung acara skala kampus yang diadakan lab lintas jurusan/fakultas, termasuk berperan sebagai Master of Ceremony (MC) sekaligus Koordinator Perlengkapan pada ajang Embedded System Competition (ESC) 2026.</li>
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
  ['image/Gemini_Vsat.png', 'Magang Jaringan VSAT', 'PT Bintang Komunikasi Utama (PT BKU)', 'Experience', 200, 2026, 4.8, 'transparent', '#3b5998', '#f4f1ea', 'Berperan dalam operasional pemantauan jaringan internet satelit (VSAT) dan jaringan darat di PT Bintang Komunikasi Utama (Oktober 2026 – Februari 2027). Tugas utama mencakup memantau koneksi internet agar tetap aktif, mencatat dan menindaklanjuti laporan gangguan, mengatur jalur koneksi jarak jauh yang aman, hingga memastikan sistem listrik tenaga surya di lokasi tetap menyala normal.', {
    nobg: true,
    ratio: 1728 / 2304,
    layout: 'bento5',
    audio: 'image/vsat/Great Day - by AShamaluevMusic Inspiring and Uplifting Acoustic Guitar Music For Videos.mp3',
    audioVol: 1,
    period: 'OKT 2026 – FEB 2027',
    capText: 'Experience · PT Bintang Komunikasi Utama · 2026',
    tags: ['bku', 'bintang komunikasi utama', 'vsat', 'mikrotik', 'prtg', 'magang'],
    stats: [
      { val: 'VSAT &amp; NOC', label: 'peran operasional' },
      { val: 'Okt 2026–Feb 2027', label: 'periode' },
      { val: 'PT BKU', label: 'perusahaan' }
    ],
    summaryCols: [
      { label: '01 · PERAN', title: 'Network &amp; VSAT Intern', desc: 'PT Bintang Komunikasi Utama (PT BKU)' },
      { label: '02 · PERIODE', title: 'Okt 2026 – Feb 2027', desc: 'Operasional Pusat Pemantauan Jaringan (NOC)' },
      { label: '03 · FOKUS UTAMA', title: 'Koneksi Stabil &amp; Energi Terjaga', desc: 'Monitoring jaringan, laporan gangguan, VPN &amp; tenaga surya' }
    ],
    photos: [
      { src: 'image/vsat/3d-lab-shelter.jpg', caption: '3D Learning Lab TOPO PT BKU — Rak Battery &amp; PV Shelter', pos: 'center 55%' },
      { src: 'image/vsat/3d-lab-overview.jpg', caption: '3D Learning Lab TOPO PT BKU — Site Overview &amp; Tower 32M', pos: 'center 55%' },
      { src: 'image/vsat/site-tanjung-larangan.jpg', caption: 'Site VSAT Tanjung Larangan — Antena &amp; Shelter Surya', pos: 'center 55%' },
      { src: 'image/vsat/pengukuran-mcb-dc.jpg', caption: 'Pengecekan MCB &amp; Daya DC Lapangan', pos: 'center 45%' },
      { src: 'image/vsat/3d-lab-wiring.jpg', caption: '3D Learning Lab TOPO PT BKU — Wiring Panel &amp; Rack', pos: '46% 52%' }
    ],
    content: `
      <div class="pc-sec">
        <h4>Pengalaman Utama</h4>
        <p>Jaringan VSAT adalah teknologi yang memungkinkan daerah terpencil tetap mendapatkan akses internet menggunakan antena satelit. Selama magang di PT Bintang Komunikasi Utama, saya membantu memastikan koneksi dari berbagai lokasi pelanggan tetap lancar setiap hari—mulai dari memantau kondisi jaringan di layar pusat kendali, menangani gangguan saat koneksi terputus, hingga mengecek kestabilan pasokan listrik tenaga surya yang menghidupkan perangkat di lapangan.</p>
      </div>
      <div class="pc-sec">
        <h4>Aktivitas Teknis</h4>
        <ul>
          <li><b>Pemantauan Koneksi &amp; Laporan Gangguan:</b> Mengecek secara rutin apakah sinyal internet satelit maupun darat di berbagai lokasi dalam kondisi aktif menggunakan aplikasi pemantau (NMS Semeru dan PRTG). Jika ada lokasi yang terputus atau lambat, saya membuat dan melacak tiket laporan gangguan (MTGS) agar tim teknis bisa segera memperbaikinya.</li>
          <li><b>Pengaturan Jalur Koneksi Aman:</b> Mengonfigurasi jalur koneksi jarak jauh yang aman (OpenVPN/MQTT) pada perangkat router (MikroTik melalui WinBox) agar perangkat di lapangan dapat saling bertukar data dengan server pusat secara aman dan stabil.</li>
          <li><b>Pengecekan Listrik Tenaga Surya (Solar &amp; DC Power):</b> Memantau kondisi kelistrikan dan baterai (komponen seperti PVDU, SCC, SPDU, BPNC, LVD, dan Connex) agar perangkat komunikasi di lokasi terpencil tidak mati akibat kekurangan daya.</li>
        </ul>
      </div>
    `
  }],
  ['image/Gemini_Production.png', 'Volunteer Production', 'Event & Media Crew', 'Experience', 150, 2026, 4.7, 'transparent', '#222222', '#f4f1ea', 'Bertugas sebagai Production & Event Volunteer di area pusat kendali teknis (Front of House/FOH) pada acara hybrid Kolaboria 2026 Pre-Event yang diselenggarakan oleh Kolaboraksi Social Event (Agustus 2026) dengan sekitar 300 peserta di Auditorium Sekretariat Daerah Kabupaten Bogor. Bertanggung jawab menjaga kelancaran alur acara sesuai jadwal sekaligus mengoperasikan perangkat lunak vMix untuk mengatur siaran langsung dan tampilan visual layar.', {
    nobg: true,
    ratio: 1728 / 2304,
    layout: 'bento5',
    audio: 'image/volunteer/lagu terbaru.mp3',
    stats: [
      { val: '±300', label: 'peserta' },
      { val: '2026', label: 'tahun' },
      { val: 'FOH / vMix', label: 'peran &amp; tools' }
    ],
    summaryCols: [
      { label: '01 · PERAN', title: 'Production &amp; Event Volunteer (FOH)', desc: 'Kolaboria 2026 Pre-Event by Kolaboraksi Social Event' },
      { label: '02 · LOKASI &amp; SKALA', title: '±300 Peserta (Hybrid)', desc: 'Auditorium Sekretariat Daerah Kabupaten Bogor · Agustus 2026' },
      { label: '03 · FOKUS UTAMA', title: 'Operasional vMix &amp; Kontrol Acara', desc: 'Live broadcast, visual layar, dan ketepatan rundown' }
    ],
    photos: [
      { src: 'image/volunteer/kolaboraksi.png', caption: 'Kolaboraksi', contain: true },
      { src: 'image/volunteer/e71ae208-98da-4fce-a839-c911aff723ac.jpg', caption: 'Volunteer Production 2' },
      { src: 'image/volunteer/2640c943-1e6f-4492-ad86-e33880b7cd03.jpg', caption: 'Volunteer Production 1' },
      { src: 'image/volunteer/4490a8bf-d789-4123-8f66-28b33866f253.jpg', caption: 'Volunteer Production 4', ribbonSrc: 'image/volunteer/Bumper Ori.mp4', ribbonMirror: true },
      { src: 'image/volunteer/ec2ba412-931b-42c8-bb16-57305a8892c6 (1).jpg', caption: 'Volunteer Production 5', ribbonSrc: 'image/volunteer/animasi.mp4', ribbonMuted: true }
    ],
    content: `
      <div class="pc-sec">
        <h4>Kontribusi</h4>
        <p>Mengelola operasional teknis dari balik meja kontrol (FOH) selama acara berlangsung agar transisi antar sesi, tampilan layar, dan siaran daring berjalan mulus tanpa jeda.</p>
      </div>
      <div class="pc-sec">
        <h4>Bidang Tugas</h4>
        <ul>
          <li><b>Operasional vMix:</b> Mengatur pergantian layout kamera, materi presentasi, dan tampilan visual untuk kebutuhan siaran langsung serta layar utama.</li>
          <li><b>Kontrol Rundown (FOH):</b> Memastikan setiap segmen acara berjalan tepat waktu dan berkoordinasi cepat dengan panitia panggung maupun pembicara.</li>
          <li><b>Dukungan Teknis Live:</b> Memantau kesiapan perangkat audio-visual serta membantu mengatasi kendala teknis secara cepat selama acara berlangsung.</li>
        </ul>
      </div>
    `
  }],
  ['image/Gemini_Osis.png', 'Ketua OSIS', 'SMAN 1 Citeureup (Kepemimpinan Siswa)', 'Organization', 220, 2022, 4.9, 'transparent', '#b83227', '#f4f1ea', 'Memimpin lebih dari 40 pengurus aktif dalam merancang, mengeksekusi, dan mengevaluasi 13 program kerja tahunan di SMAN 1 Citeureup. Berhasil menginisiasi empat program unggulan sekolah—Duta Anti Perundungan, Duta Literasi, Adiwiyata, dan Program Bank Sampah—sekaligus menjadi jembatan koordinasi antara siswa dan pihak sekolah.', {
    nobg: true,
    ratio: 1728 / 2304,
    layout: 'bento5',
    stats: [
      { val: '40+', label: 'anggota aktif' },
      { val: '13', label: 'proker tahunan' },
      { val: 'Nov 2022–Nov 2023', label: 'periode' }
    ],
    summaryCols: [
      { label: '01 · KATEGORI', title: 'Organization', desc: 'SMAN 1 Citeureup (Nov 2022 – Nov 2023)' },
      { label: '02 · PERAN', title: 'Ketua OSIS', desc: 'Memimpin lebih dari 40 anggota aktif serta mengoordinasikan 13 program kerja tahunan sekolah.' },
      { label: '03 · HIGHLIGHT', title: '4 Inisiatif Utama', desc: 'Duta Anti Perundungan, Duta Literasi, Adiwiyata, dan Program Bank Sampah.' }
    ],
    photos: [
      { src: 'image/OSMANSA/SPOTIFY.mp4', type: 'video', caption: 'Spotify OSMANSA' },
      { src: 'image/OSMANSA/WhatsApp Image 2024-10-30 at 23.32.11_dc5254a6.jpg', caption: 'Ketua OSIS SMANSA' },
      { src: "image/OSMANSA/STRANISTA'24.mp4", type: 'video', caption: "Stranista '24", muted: true },
      { src: 'image/OSMANSA/SANLAT 2023_2.mp4', type: 'video', caption: 'Sanlat 2023', muted: true },
      { src: 'image/OSMANSA/GRADUATION  SMA 1.mp4', type: 'video', caption: 'Graduation SMA 1', muted: true }
    ],
    content: `
      <div class="pc-sec">
        <h4>Kepemimpinan &amp; Manajemen</h4>
        <p>Mengkoordinasikan lebih dari 40 pengurus aktif dan berbagai seksi bidang dalam merancang, mengeksekusi, serta mengevaluasi 13 program kerja tahunan sekolah.</p>
      </div>
      <div class="pc-sec">
        <h4>Pencapaian</h4>
        <ul>
          <li><b>Skala Organisasi:</b> Memimpin lebih dari 40 anggota aktif dan mengawal pelaksanaan 13 program kerja tahunan.</li>
          <li><b>Program Inisiatif:</b> Menginisiasi program Duta Anti Perundungan, Duta Literasi, Adiwiyata, dan Program Bank Sampah.</li>
          <li><b>Komunikasi &amp; Perwakilan:</b> Menjadi perwakilan siswa dalam forum resmi sekolah serta membangun koordinasi solid antar-pengurus dan ekstrakurikuler.</li>
        </ul>
      </div>
    `
  }],
  ['image/Gemini_CodingCamp.png', 'Coding Camp', 'AI Engineer', 'Experience', 260, 2026, 4.8, 'transparent', '#2b2d42', '#f4f1ea', 'Merancang sistem rekomendasi berbasis AI sebagai AI Engineer dalam tim capstone CC26-PSU173 untuk membangun Carevo (PathFinder AI)—platform generator jalur belajar personal berbasis tujuan karier pada program Coding Camp 2026 powered by DBS Foundation & Dicoding.', {
    nobg: true,
    ratio: 1,
    audio: 'image/codingcamp/JVKE - golden hour (instrumental).mp3',
    audioVol: 1,
    tags: ['carevo', 'pathfinder', 'ai', 'dicoding', 'dbs', 'coding camp', 'capstone'],
    stats: [
      { val: '90 (A)', label: 'skor capstone' },
      { val: '934 Jam', label: 'setara 20 SKS' },
      { val: '2026', label: 'Feb – Jul' }
    ],
    summaryCols: [
      { label: '01 · PERAN', title: 'AI Engineer', desc: 'Tim Capstone CC26-PSU173' },
      { label: '02 · PROGRAM', title: 'Coding Camp 2026 (DBS &amp; Dicoding)', desc: 'Feb – Jul 2026 · 2.800 dari 70.000 pendaftar' },
      { label: '03 · PENCAPAIAN', title: 'Skor Capstone 90 (A) · Full Graduated', desc: '934 jam belajar (setara 20 SKS) · Kehadiran wajib 100%' }
    ],
    photos: [
      { src: 'image/codingcamp/capstone-team.jpg', caption: 'Tim Capstone CC26-PSU173 (Carevo)' },
      { src: 'image/codingcamp/certificate-clean.jpg', caption: 'Certificate of Completion — AI Engineer', contain: true },
      { src: 'image/codingcamp/building-connections.jpg', caption: 'Building Connections — Coding Camp 2026' }
    ],
    content: `
      <div class="pc-sec">
        <h4>Tentang Proyek &amp; Program</h4>
        <p>Carevo (PathFinder AI: Generator Jalur Belajar Personal Berbasis Tujuan Karir) adalah proyek akhir (capstone) bertema Future-Ready Work &amp; Economy yang dikembangkan selama 250 jam pada program studi independen Coding Camp 2026 powered by DBS Foundation bersama Dicoding. Dari total 70.000 pendaftar di seluruh Indonesia, saya terpilih sebagai salah satu dari 2.800 peserta (364 universitas) pada jalur AI Engineer dan berhasil lulus penuh (Full Graduated) dengan total 934 jam pembelajaran serta tingkat kehadiran sesi wajib 100%.</p>
      </div>
      <div class="pc-sec">
        <h4>Kontribusi Sebagai AI Engineer</h4>
        <ul>
          <li><b>Sistem Rekomendasi &amp; Fitur AI:</b> Merancang sistem rekomendasi berbasis AI menggunakan Large Language Model (LLM), prompt engineering, dan skill-gap analysis yang mendukung fitur AI Career Matching (dengan match score), Skill Analysis, serta penyusunan jalur belajar adaptif sesuai tujuan karier pengguna.</li>
          <li><b>Fondasi ML &amp; Deep Learning:</b> Menerapkan kurikulum teknis yang mencakup Python, Machine Learning, Fundamental Deep Learning, hingga proyek Deep Learning tingkat mahir.</li>
          <li><b>Kolaborasi &amp; Tim Capstone:</b> Bekerja sama dalam tim lintas latar belakang (CC26-PSU173) mulai dari perancangan, integrasi model, hingga penyelesaian proyek akhir Carevo.</li>
        </ul>
      </div>
    `
  }],
  ['image/Gemini_Generated_Image_586472a87cf3aa8d.png', 'Hardware & IoT Projects', 'Galih Dian — Embedded, IoT & Electronics', 'Hardware', 240, 2026, 4.9, 'transparent', '#005c61', '#f4f1ea', 'Kumpulan proyek perangkat keras, sistem IoT, elektronika analog/digital, dan jaringan komputer yang saya buat, ikut kembangkan, serta pelajari selama perkuliahan dan kegiatan laboratorium.', {
    nobg: true,
    ratio: 1512 / 2688,
    layout: 'grid4vid',
    audio: 'image/arduino/Cup of Joe - Multo (Instrumental) [fXFbO9L03qc].mp3',
    catLabel: 'PROJECTS',
    period: '2024 – 2026',
    bgTitle: 'HARDWARE & IOT',
    capText: 'Hardware & IoT · Embedded, IoT & Electronics · 2024 – 2026',
    tags: ['arduino', 'raspberry', 'raspberry pi', 'iot', 'embedded', 'esp32', 'mikrokontroler', 'pcb', 'hardware'],
    stats: [
      { val: '7+', label: 'Projects' },
      { val: '2024–2026', label: 'Period' },
      { val: 'IoT &amp; PCB', label: 'Focus' }
    ],
    summaryCols: [
      { label: '01 · KATEGORI', title: 'Hardware, IoT &amp; PCB', desc: 'Mikrokontroler, Sensor &amp; Elektronika' },
      { label: '02 · PLATFORM', title: 'Arduino, ESP32 &amp; Raspberry Pi', desc: 'Termasuk WeMos D1 &amp; Desain PCB Mandiri' },
      { label: '03 · FOKUS', title: 'Prototyping &amp; Automasi', desc: 'Dari rangkaian dasar hingga sistem terintegrasi' }
    ],
    photos: [
      { src: 'image/arduino/penjemur-ikan-1.jpg', caption: 'Prototype Penjemur Ikan Asin Otomatis (Arduino Uno)', pos: 'center 50%' },
      { src: 'image/arduino/pcb-banjir-depan.jpg', caption: 'PCB Indikator Ketinggian Air — Sisi Komponen', pos: 'center 50%' },
      { src: 'image/arduino/smart-house-iot.jpg', caption: 'Prototype Smart House &amp; Sensor PCB (LCD, Kipas &amp; Buzzer)', pos: 'center 52%' },
      { src: 'image/arduino/pcb-banjir-belakang.jpg', caption: 'PCB Indikator Ketinggian Air — Jalur Etching &amp; Solder', pos: 'center 50%' },
      { src: 'image/arduino/arduino-demo2-4s.mp4', type: 'video', caption: 'Robot Mobil 3-in-1 (Bluetooth, Wall &amp; Line Follower)', aspect: 478 / 850, muted: true },
      { src: 'image/arduino/praktikum-jaringan-rack.jpg', caption: 'Tim Praktikum Jaringan Komputer', aspect: 3 / 4, pos: 'center 48%' }
    ],
    content: `
      <div class="pc-sec">
        <h4>Overview</h4>
        <p>Halaman ini merangkum perjalanan praktik saya dalam membangun perangkat fisik—mulai dari merancang skema dan etching PCB mandiri, membuat purwarupa otomasi berbasis Arduino Uno dan ESP32, hingga mengembangkan sistem absensi terintegrasi dengan WeMos D1 dan Raspberry Pi.</p>
      </div>
      <div class="pc-sec">
        <h4>Daftar Proyek Utama</h4>
        <ul>
          <li><b>Robot Mobil 3-in-1 — Proyek Akhir Praktikum Robotika:</b> Merancang dan memprogram robot mobil multi-mode dalam satu perangkat yang mendukung tiga mode sekaligus: kendali <b>Bluetooth</b>, <b>Wall Follower</b> (menghindari/mengikuti dinding dengan sensor ultrasonik), dan <b>Line Follower</b> (mengikuti jalur garis otomatis).</li>
          <li><b>Prototype Penjemur Ikan Asin Otomatis (Arduino Uno):</b> Purwarupa berbasis C++ dengan sensor hujan, motor servo, dan lampu pemanas. Atap otomatis menutup saat hujan sembari menyalakan pemanas, dan wadah berputar 180° agar pengeringan merata.</li>
          <li><b>Sistem Absensi RFID PSMURO (WeMos D1 &amp; RC522):</b> Perangkat absensi otomatis berbasis Wi-Fi menggunakan WeMos D1 dan modul RFID RC522 yang mengirimkan data kehadiran langsung ke Google Sheets.</li>
          <li><b>Perangkat Absensi Biometrik (Raspberry Pi):</b> Sistem absensi berbasis Raspberry Pi yang dilengkapi kamera, keypad, dan pemindai sidik jari (fingerprint), terintegrasi dengan antarmuka web serta casing 3D printing.</li>
          <li><b>Smart Greenhouse IoT System (ESP32):</b> Rumah kaca pintar dengan sensor DHT11 dan kelembapan tanah, mode otomatis/manual, dan pemantauan real-time ke ThingSpeak Cloud.</li>
          <li><b>Elektronika Analog &amp; Sistem Digital (PCB Mandiri):</b> Perancangan skema, etching PCB mandiri, dan perakitan rangkaian Indikator Ketinggian Air (tanpa mikrokontroler), Sensor Banjir (IC LM741), dan Lampu Flip-Flop.</li>
          <li><b>Praktikum Jaringan Komputer:</b> Implementasi crimping kabel LAN (RJ-45), pengujian dengan LAN tester, komunikasi antar PC, serta pengenalan switch, patch panel, dan rack server.</li>
        </ul>
      </div>
      <div class="pc-sec">
        <h4>Catatan Pembelajaran</h4>
        <p>Setiap proyek di halaman ini mengajarkan bahwa membangun sistem hardware bukan hanya soal menulis kode, tetapi juga ketelitian saat merancang jalur PCB, troubleshooting kabel dan sensor, hingga memastikan perangkat bekerja stabil di kondisi nyata.</p>
      </div>
      <div class="pc-sec">
        <h4>Dokumentasi Lainnya (Portrait)</h4>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:16px;margin:8px auto 0;max-width:680px;">
          <figure style="margin:0;">
            <img src="image/arduino/absensi-rfid-psmuro.jpg" alt="Sistem Absensi RFID PSMURO" style="width:100%;aspect-ratio:3/4;object-fit:cover;object-position:center;border-radius:14px;display:block;box-shadow:0 12px 28px -14px rgba(40,30,20,.28);">
            <figcaption style="font-size:12px;color:#5f5a51;margin-top:8px;text-align:center;">Sistem Absensi RFID PSMURO (WeMos D1 &amp; RC522)</figcaption>
          </figure>
          <figure style="margin:0;">
            <img src="image/arduino/absensi-biometrik-case.jpg" alt="Perangkat Absensi Fingerprint & Keypad" style="width:100%;aspect-ratio:3/4;object-fit:cover;object-position:center;border-radius:14px;display:block;box-shadow:0 12px 28px -14px rgba(40,30,20,.28);">
            <figcaption style="font-size:12px;color:#5f5a51;margin-top:8px;text-align:center;">Perangkat Absensi Fingerprint &amp; Keypad (3D Printing)</figcaption>
          </figure>
        </div>
      </div>
    `
  }],
  ['image/Gemini_Google.png', 'Member GDGoC Gundar', 'Google Developer Group on Campus (GDGoC) Gunadarma', 'Organization', 190, 2025, 4.8, 'transparent', '#4285f4', '#f4f1ea', 'Berpartisipasi aktif dalam komunitas teknologi kampus Google Developer Group on Campus (GDGoC) Universitas Gunadarma untuk memperdalam wawasan developer, berkolaborasi, dan mengikuti perkembangan ekosistem teknologi Google.', {
    nobg: true,
    ratio: 1728 / 2304,
    audio: 'image/gdgoc/The Chainsmokers feat. Halsey - Closer (Official Instrumental).mp3',
    stats: [
      { val: 'Member', label: 'Role' },
      { val: '2025', label: 'Active Year' },
      { val: 'Tech &amp; AI', label: 'Focus' }
    ],
    summaryCols: [
      { label: '01 · KATEGORI', title: 'Organization', desc: 'Google Developer Group on Campus Universitas Gunadarma (2025)' },
      { label: '02 · PERAN', title: 'Active Member', desc: 'Mengikuti sesi pembelajaran, seminar, dan kolaborasi antar-mahasiswa teknologi' },
      { label: '03 · FOKUS', title: 'Tech Knowledge &amp; Networking', desc: 'Penguatan wawasan pengembangan perangkat lunak, cloud, dan AI/ML' }
    ],
    photos: [
      { src: 'image/gdgoc/gdgoc-group.jpg', caption: 'Dokumentasi Bersama Member GDGoC Gunadarma', pos: 'center 72%' },
      { src: 'image/gdgoc/gdgoc-speaker.jpg', caption: 'Sesi Seminar &amp; Tanya Jawab', pos: 'center 42%' },
      { src: 'image/gdgoc/gdgoc-seminar-group.jpg', caption: 'Seminar Digital Personal Branding', pos: 'center 68%' }
    ],
    content: `
      <div class="pc-sec">
        <h4>Komunitas &amp; Pembelajaran</h4>
        <p>Sebagai bagian dari ekosistem komunitas developer di Universitas Gunadarma, saya terlibat dalam berbagai seminar, tech talk, dan sesi diskusi bersama sesama mahasiswa. Pengalaman ini membantu memperluas perspektif teknis di luar perkuliahan sekaligus melatih kemampuan berjejaring di lingkungan teknologi.</p>
      </div>
      <div class="pc-sec">
        <h4>Topik &amp; Kegiatan</h4>
        <ul>
          <li><b>Seminar &amp; Digital Personal Branding:</b> Mengikuti sesi seminar dan tanya jawab mengenai pengembangan karier, personal branding digital, dan kesiapan mahasiswa menghadapi industri teknologi.</li>
          <li><b>Study Jam &amp; Tech Talk:</b> Mengeksplorasi topik pengembangan aplikasi, teknologi cloud, dan dasar-dasar AI/Machine Learning dalam ekosistem Google.</li>
          <li><b>Kolaborasi &amp; Networking:</b> Membangun koneksi serta bertukar pengalaman proyek dan praktik terbaik bersama anggota komunitas lintas angkatan dan jurusan di Universitas Gunadarma.</li>
        </ul>
      </div>
    `
  }],
  ['image/Gemini_BKU.png', 'BKU', 'Organisasi & Kegiatan', 'Organization', 170, 2024, 4.8, 'transparent', '#0f5fa6', '#f4f1ea', 'Pengalaman aktif dalam kepengurusan dan kegiatan bersama keluarga besar BKU.', {
    nobg: true,
    ratio: 1,
    tags: ['ugtv', 'ugnews', 'mc', 'esc 2026', 'liputan', 'wawancara', 'public speaking'],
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
  ['image/Gemini_UGTV.png', 'UGTV', 'Universitas Gunadarma TV & UGNews', 'Experience', 190, 2026, 4.8, 'transparent', '#6d3b8e', '#f4f1ea', 'Diliput dalam dua edisi koran UGNews dan wawancara eksklusif UGTV atas peran ganda sebagai MC sekaligus Koordinator Perlengkapan di ajang Embedded System Competition (ESC) 2026 Universitas Gunadarma.', {
    nobg: true,
    ratio: 1,
    tags: ['ugtv', 'ugnews', 'mc', 'esc 2026', 'liputan', 'wawancara', 'public speaking'],
    layout: 'row4',
    stats: [
      { val: 'ESC 2026', label: 'event MC' },
      { val: '2 Edisi', label: 'koran UGNews' },
      { val: '2026', label: 'tahun' }
    ],
    summaryCols: [
      { label: '01 · PERAN', title: 'Dual Role — MC &amp; Koordinator Perlengkapan', desc: 'ESC 2026 Universitas Gunadarma' },
      { label: '02 · LIPUTAN', title: 'Wawancara UGTV &amp; 2 Edisi Koran UGNews', desc: 'Profil MC &amp; rubrik Sudut Pandang' },
      { label: '03 · FOKUS', title: 'Public Speaking &amp; Koordinasi Teknis', desc: 'Menjaga energi panggung &amp; kesiapan di balik layar' }
    ],
    photos: [
      { src: 'image/ugnews/esc-mc.mp4', type: 'video', poster: 'image/ugnews/mc-duo-esc.jpg', caption: 'Video MC ESC 2026', aspect: 4 / 3 },
      { src: 'image/ugnews/mc-esc.jpg', caption: 'MC Embedded System Competition 2026', aspect: 576 / 1024, zoom: 1.42, pos: '45% 85%' },
      { src: 'image/ugnews/koran-mc.jpg', caption: 'Liputan Koran UGNews — MC ESC 2026', aspect: 441 / 662 },
      { src: 'image/ugnews/koran-opini.jpg', caption: 'Koran UGNews — Sudut Pandang Mahasiswa', aspect: 665 / 942 }
    ],
    content: `
      <div class="pc-sec">
        <h4>Tentang Liputan UGNews &amp; UGTV</h4>
        <p>Selama tiga minggu pelaksanaan <b>Embedded System Competition (ESC) 2026</b>—mulai dari penyisihan, semifinal, hingga grand final yang dihadiri jajaran pimpinan universitas, dekan, kaprodi, dan dosen—dipercaya memegang dua peran sekaligus: menjaga energi panggung sebagai MC dan memastikan kesiapan teknis di balik layar sebagai Koordinator Perlengkapan. Pengalaman tersebut mendapat sorotan melalui wawancara eksklusif bersama <b>Universitas Gunadarma TV (UGTV)</b> serta dua edisi koran kampus <b>UGNews</b>.</p>
      </div>
      <div class="pc-sec">
        <h4>Highlight</h4>
        <ul>
          <li><b>Skala &amp; Peran Ganda:</b> Mengawal rangkaian kompetisi tingkat universitas selama 3 minggu hingga grand final sebagai MC sekaligus Koordinator Perlengkapan.</li>
          <li><b>Kendali Panggung:</b> Menjaga dinamika acara, interaksi audiens, dan transisi tetap hidup bersama rekan MC selama jeda penilaian juri.</li>
          <li><b>Publikasi Kampus:</b> Diwawancarai langsung oleh UGTV dan berkontribusi menyampaikan opini mahasiswa di rubrik Sudut Pandang koran UGNews.</li>
        </ul>
      </div>
      <div class="pc-sec">
        <h4>Dokumentasi Grand Final ESC 2026</h4>
        <div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:16px;margin-top:8px;">
          <figure style="margin:0;">
            <img src="image/ugnews/mc-duo-esc.jpg" alt="Duo MC Grand Final ESC 2026" style="width:100%;aspect-ratio:3/2;object-fit:cover;object-position:center 28%;border-radius:14px;display:block;box-shadow:0 12px 28px -14px rgba(40,30,20,.28);">
            <figcaption style="font-size:12px;color:#5f5a51;margin-top:8px;text-align:center;">Bersama rekan MC — Grand Final ESC 2026</figcaption>
          </figure>
          <figure style="margin:0;">
            <img src="image/ugnews/grand-final-esc.jpg" alt="Foto Bersama Grand Final ESC 2026" style="width:100%;aspect-ratio:3/2;object-fit:cover;object-position:center 55%;border-radius:14px;display:block;box-shadow:0 12px 28px -14px rgba(40,30,20,.28);">
            <figcaption style="font-size:12px;color:#5f5a51;margin-top:8px;text-align:center;">Foto bersama pemenang, panitia &amp; pimpinan kampus</figcaption>
          </figure>
        </div>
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
  audio: b[11]?.audio || null,
  audioStart: b[11]?.audioStart ?? null,
  audioEnd: b[11]?.audioEnd ?? null,
  audioVol: b[11]?.audioVol ?? null,
  stats: b[11]?.stats || null,
  summaryCols: b[11]?.summaryCols || null,
  period: b[11]?.period || null,
  catLabel: b[11]?.catLabel || null,
  bgTitle: b[11]?.bgTitle || null,
  capText: b[11]?.capText || null,
  tags: b[11]?.tags || [],
  seed: Math.sin(i * 91.7) * .5 + .5,
  tilt: [-16, 12, -8, 15, -13, 9, -18, 11, -6, 17, -12][i]
}));

const BYI = [...BOOKS];
const N = BOOKS.length;
const CATS = ['Hardware', 'Experience', 'Organization'];

/** Normalize text for accent-insensitive search matching. */
const norm = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
