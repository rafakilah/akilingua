/* ============================================================
   Data statis: avatar, level goal, shop, achievement, quest, liga
   ============================================================ */

// Avatar yang bisa dipilih user (maskot berbagai gaya)
export const AVATARS = ['🦉', '🐨', '🦊', '🐼', '🐧', '🐸', '🦁', '🐯', '🐵', '🐰', '🐻', '🐲']

// Pilihan tujuan belajar -> target XP harian
export const GOALS = [
  { id: 'casual', label: 'Santai', desc: '5 menit / hari', xp: 20, icon: '🌤️' },
  { id: 'regular', label: 'Harian', desc: '10 menit / hari', xp: 50, icon: '☀️' },
  { id: 'serious', label: 'Serius', desc: '15 menit / hari', xp: 80, icon: '🔥' },
  { id: 'intense', label: 'Intensif', desc: '20 menit / hari', xp: 120, icon: '🚀' },
]

export const LEVELS = [
  { id: 'beginner', label: 'Pemula', desc: 'Baru mulai dari nol', icon: '🌱' },
  { id: 'intermediate', label: 'Menengah', desc: 'Tahu dasar-dasarnya', icon: '🌿' },
  { id: 'advanced', label: 'Lanjutan', desc: 'Sudah cukup lancar', icon: '🌳' },
]

// XP yang dibutuhkan untuk naik ke level berikutnya (kumulatif per level)
export function xpForLevel(level) {
  return 100 + (level - 1) * 50 // Lv1->2 butuh 100, dst
}

// Item di toko. type menentukan efek saat dibeli.
export const SHOP_ITEMS = [
  { id: 'streak_freeze', icon: '🧊', name: 'Streak Freeze', desc: 'Selamatkan streak-mu kalau bolong 1 hari.', price: 200, type: 'consumable', max: 2 },
  { id: 'heart_refill', icon: '❤️', name: 'Isi Ulang Nyawa', desc: 'Kembalikan semua nyawa ke penuh.', price: 350, type: 'refill' },
  { id: 'xp_boost', icon: '⚡', name: 'XP Boost 2×', desc: 'Gandakan XP untuk lesson berikutnya.', price: 150, type: 'boost' },
  { id: 'outfit_hat', icon: '🎩', name: 'Topi Keren', desc: 'Aksesori topi untuk avatar-mu.', price: 250, type: 'cosmetic' },
  { id: 'outfit_glasses', icon: '🕶️', name: 'Kacamata Gaul', desc: 'Aksesori kacamata untuk avatar-mu.', price: 250, type: 'cosmetic' },
  { id: 'outfit_crown', icon: '👑', name: 'Mahkota Juara', desc: 'Aksesori mahkota mewah untuk avatar-mu.', price: 500, type: 'cosmetic' },
]

// Achievement / badge. target = ambang batas, stat = properti progress yang dilacak.
export const ACHIEVEMENTS = [
  { id: 'first_lesson', icon: '🎯', name: 'Langkah Pertama', desc: 'Selesaikan lesson pertamamu', stat: 'lessonsDone', target: 1 },
  { id: 'streak_3', icon: '🔥', name: 'Panas!', desc: 'Capai streak 3 hari', stat: 'streak', target: 3 },
  { id: 'streak_7', icon: '⚡', name: '7 Hari Beruntun', desc: 'Capai streak 7 hari', stat: 'streak', target: 7 },
  { id: 'streak_30', icon: '🏆', name: 'Sang Konsisten', desc: 'Capai streak 30 hari', stat: 'streak', target: 30 },
  { id: 'xp_100', icon: '💯', name: 'Kolektor XP', desc: 'Kumpulkan 100 XP total', stat: 'totalXp', target: 100 },
  { id: 'xp_500', icon: '🌟', name: 'Bintang Naik', desc: 'Kumpulkan 500 XP total', stat: 'totalXp', target: 500 },
  { id: 'words_50', icon: '📚', name: '50 Kata Dikuasai', desc: 'Kuasai 50 kata', stat: 'wordsMastered', target: 50 },
  { id: 'words_100', icon: '🧠', name: '100 Kata Dikuasai', desc: 'Kuasai 100 kata', stat: 'wordsMastered', target: 100 },
  { id: 'perfect_5', icon: '✨', name: 'Sempurna 5×', desc: 'Selesaikan 5 lesson tanpa salah', stat: 'perfectLessons', target: 5 },
  { id: 'boss_1', icon: '⚔️', name: 'Penakluk Boss', desc: 'Kalahkan boss pertama', stat: 'bossesBeaten', target: 1 },
  { id: 'gems_1000', icon: '💎', name: 'Sultan Permata', desc: 'Kumpulkan 1000 gems total', stat: 'totalGems', target: 1000 },
  { id: 'league_promo', icon: '🥇', name: 'Naik Liga', desc: 'Promosi ke liga berikutnya', stat: 'promotions', target: 1 },
]

// Template daily quest. Diacak tiap hari. progressKey dilacak reset harian.
export const QUEST_POOL = [
  { id: 'q_lessons_2', icon: '📖', name: 'Selesaikan 2 lesson', key: 'lessonsToday', target: 2, reward: 20 },
  { id: 'q_lessons_3', icon: '📚', name: 'Selesaikan 3 lesson', key: 'lessonsToday', target: 3, reward: 30 },
  { id: 'q_xp_20', icon: '⚡', name: 'Dapatkan 20 XP', key: 'xpToday', target: 20, reward: 15 },
  { id: 'q_xp_50', icon: '🌟', name: 'Dapatkan 50 XP', key: 'xpToday', target: 50, reward: 25 },
  { id: 'q_perfect_1', icon: '✨', name: 'Lesson sempurna 1×', key: 'perfectToday', target: 1, reward: 20 },
  { id: 'q_correct_15', icon: '✅', name: 'Jawab benar 15 kali', key: 'correctToday', target: 15, reward: 20 },
]

// Nama & avatar untuk bot user di liga
export const LEAGUE_BOTS = [
  { name: 'Rizki', av: '🦊' }, { name: 'Maya', av: '🐨' }, { name: 'Dewi', av: '🦉' },
  { name: 'Aldi', av: '🐼' }, { name: 'Sinta', av: '🐧' }, { name: 'Bagus', av: '🦁' },
  { name: 'Nadia', av: '🐰' }, { name: 'Fajar', av: '🐯' }, { name: 'Putri', av: '🐸' },
  { name: 'Yoga', av: '🐵' }, { name: 'Lia', av: '🐻' }, { name: 'Reza', av: '🐲' },
]

// Tier liga (dari bawah ke atas)
export const LEAGUES = [
  { id: 'bronze', name: 'Perunggu', icon: '🥉', color: '#cd7f32' },
  { id: 'silver', name: 'Perak', icon: '🥈', color: '#b0b0b0' },
  { id: 'gold', name: 'Emas', icon: '🥇', color: '#ffc800' },
  { id: 'sapphire', name: 'Safir', icon: '💎', color: '#1cb0f6' },
  { id: 'ruby', name: 'Rubi', icon: '❤️‍🔥', color: '#ff4b4b' },
  { id: 'diamond', name: 'Berlian', icon: '💠', color: '#ce82ff' },
]

// Pesan motivasi acak saat mengerjakan lesson
export const MOTIVATION = [
  'Keren! Lanjut terus! 🎉', 'Kamu hebat! 💪', 'Dikit lagi selesai! 🏁',
  'Wow, jago! 🔥', 'Terus begitu! ⭐', 'Mantap sekali! 👏',
  'Kamu di jalur yang benar! 🚀', 'Semangat, jangan berhenti! 🌟',
  'Otakmu makin tajam! 🧠', 'Luar biasa! ✨',
]
