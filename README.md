# 🦉 AkiLingua

Aplikasi web belajar bahasa dengan **gamifikasi lengkap ala Duolingo**. Dibangun dengan React + Vite, mobile-first, antarmuka Bahasa Indonesia. Bahasa yang dipelajari: **Inggris 🇬🇧** dan **Prancis 🇫🇷**.

## 🚀 Menjalankan

```bash
npm install
npm run dev      # buka http://localhost:5173
npm run build    # build produksi ke dist/
npm run preview  # preview hasil build
```

> Catatan: Node 18+ diperlukan. Font playful (Baloo 2 & Nunito) dimuat dari Google Fonts saat online; jika offline akan fallback ke font sistem.

## ✨ Fitur

### Onboarding & Personalisasi
- Kuis awal: pilih bahasa target, level (pemula/menengah/lanjutan), tujuan belajar.
- Target XP harian (20 / 50 / 80 / 120 XP).
- Pilih avatar/karakter.

### Sistem Gamifikasi
- **XP & Level** dengan animasi level-up (efek cahaya berputar + sound cue).
- **Streak** harian + **Streak Freeze** (item penyelamat streak).
- **Heart/Nyawa** dengan animasi patah hati, regenerasi berbasis waktu, & refill pakai gems.
- **Gems** sebagai currency (dari lesson & achievement, dipakai di toko).
- **Liga mingguan** dengan 9 bot user, papan skor, zona promosi/degradasi.
- **Achievement/Badge** (12 badge dengan progress bar).
- **Daily Quest** (3 misi acak/hari dengan reward gems).

### Tipe Soal (semua interaktif & berfungsi penuh)
| Tipe | Interaksi |
|------|-----------|
| Pilihan ganda gambar | Grid emoji, pilih & cek |
| Pilihan ganda teks | List opsi |
| Susun kalimat | **Tap ATAU drag-and-drop** potongan kata |
| Isi kata hilang | Input teks + hint huruf pertama |
| Cocokkan pasangan | **Mode timer** deg-degan |
| Speaking | Mic animasi + TTS contoh (Web Speech API) |
| Listening | Putar audio (TTS) + tombol putar pelan |
| **Boss Battle** | Rangkaian soal sulit, taruhan 2 heart/salah, HP bar boss |

### Feedback & Micro-interaction
- Maskot **Kiko** dengan 4+ ekspresi (idle, senang, sedih, semangat).
- Confetti burst & sound cue saat lesson selesai.
- Progress bar animasi smooth, shake pada jawaban salah, checkmark pada benar.
- Notifikasi motivasi acak.

### Struktur & Progress
- **Peta unit visual** berkelok (ular tangga) dengan node terkunci/terbuka.
- Skill tree berurutan — unit/lesson terkunci sampai sebelumnya selesai.
- **Practice Hub** dengan spaced repetition sederhana (SRS 4 level).
- **Statistik** personal: grafik XP mingguan, kata dikuasai, dll.

## 🗂️ Struktur Proyek

```
src/
├── main.jsx                 # Entry + GameProvider
├── App.jsx                  # Shell: tab, overlay lesson/shop/stats
├── styles/global.css        # Design system, animasi, mobile-first
├── data/
│   ├── course.en.js         # Kursus Inggris (3 unit, 4 lesson + boss/unit)
│   ├── course.fr.js         # Kursus Prancis
│   ├── courses.js           # Index kursus
│   └── meta.js              # Avatar, shop, achievement, quest, liga
├── state/
│   ├── GameContext.jsx      # Context + persist localStorage + toast + tick
│   ├── gameReducer.js       # Reducer inti (XP, heart, streak, liga, SRS)
│   ├── initialState.js      # State awal
│   ├── checkAnswer.js       # Evaluasi jawaban
│   ├── sound.js             # Sound cue via Web Audio API
│   ├── tts.js               # Text-to-speech (Web Speech API)
│   └── dateUtils.js         # Utility tanggal
├── components/
│   ├── Mascot.jsx           # Maskot SVG multi-ekspresi
│   ├── Confetti.jsx, TopBar.jsx, BottomNav.jsx
│   ├── Lesson.jsx           # Pemain lesson (orkestrasi semua exercise)
│   ├── LessonComplete.jsx, LevelUpModal.jsx
│   └── exercises/           # 6 komponen exercise
└── screens/
    ├── Onboarding.jsx, Home.jsx, PracticeHub.jsx
    ├── League.jsx, Quests.jsx, Profile.jsx, Shop.jsx, Stats.jsx
```

## 🧩 Menambah Konten

Data soal berbentuk JSON modular di `src/data/course.*.js`. Tambah unit/lesson/exercise cukup dengan menambah objek pada array — struktur `exercise` mengikuti field `type` (`mc`, `image`, `build`, `fill`, `match`, `listen`, `speak`).

## 💾 Penyimpanan

Semua progres (XP, streak, gems, heart, unit, SRS, inventory) disimpan otomatis di `localStorage` (`linguaquest_v1`). Reset lewat Profil → Reset semua progres.
