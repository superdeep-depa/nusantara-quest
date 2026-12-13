// ---------- Soal untuk game "Lari Kuis" (khusus LITERASI, setara kelas 3 sampai 6 SD) ----------
// Isi: membaca pemahaman, cerita rakyat, pantun, peribahasa, ungkapan, kosakata, ejaan, tanda baca, imbuhan, dll.
// Setiap soal punya 3 pilihan dan satu jawaban benar. Tambah soal di bank di bagian bawah.
export type Q = { text: string; opts: [string, string, string]; ans: number; tag: string; why?: string }
export type Grade = 3 | 4 | 5 | 6

const shuffle = <T,>(a: T[]) => { const b = [...a]; for (let i = b.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [b[i], b[j]] = [b[j], b[i]] } return b }
const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)]
const ri = (a: number, b: number) => a + Math.floor(Math.random() * (b - a + 1))
const fmtN = (n: number) => (n < 0 ? '−' : '') + String(Math.abs(n)).replace(/\B(?=(\d{3})+(?!\d))/g, '.')
function mk(tag: string, text: string, right: string, wrong: string[], why?: string): Q {
  const w = [...new Set(wrong.filter(x => x !== right))].slice(0, 2)
  while (w.length < 2) w.push('—' + '·'.repeat(w.length + 1))
  const opts = shuffle([right, ...w])
  return { text, tag, opts: opts as [string, string, string], ans: opts.indexOf(right), why }
}

// ---------- Bank soal: [pertanyaan, benar, salah1, salah2, kelas] ----------
type B = [string, string, string, string, number]

const PERI: B[] = [
  ['Rajin pangkal pandai', 'Rajin belajar membuat pintar', 'Pandai membuat malas', 'Rajin membuat lelah', 3],
  ['Sedia payung sebelum hujan', 'Bersiap sebelum terjadi', 'Membeli payung murah', 'Takut kehujanan', 3],
  ['Bersatu kita teguh, bercerai kita runtuh', 'Persatuan membuat kuat', 'Bercerai itu mudah', 'Rumah mudah runtuh', 3],
  ['Malu bertanya sesat di jalan', 'Tidak bertanya membuat tidak tahu', 'Jalan itu berbahaya', 'Bertanya itu memalukan', 4],
  ['Tong kosong nyaring bunyinya', 'Orang bodoh banyak bicara', 'Tong mudah rusak', 'Orang pintar pendiam', 4],
  ['Berakit-rakit ke hulu, berenang-renang ke tepian', 'Susah dulu, senang kemudian', 'Senang dulu, susah kemudian', 'Suka berenang di sungai', 4],
  ['Ringan sama dijinjing, berat sama dipikul', 'Bekerja sama dengan gotong royong', 'Membawa barang ringan', 'Memikul beban sendiri', 4],
  ['Air tenang menghanyutkan', 'Orang pendiam belum tentu bodoh', 'Sungai berarus tenang', 'Air itu berbahaya', 5],
  ['Buah jatuh tidak jauh dari pohonnya', 'Sifat anak mirip orang tuanya', 'Buah mudah busuk', 'Pohon berbuah lebat', 5],
  ['Sambil menyelam minum air', 'Mengerjakan dua hal sekaligus', 'Minum air saat berenang', 'Suka menyelam', 5],
  ['Ada udang di balik batu', 'Ada maksud tersembunyi', 'Udang bersembunyi', 'Batu yang besar', 5],
  ['Lain ladang lain belalang', 'Tiap tempat berbeda adatnya', 'Belalang suka ladang', 'Ladang itu luas', 5],
  ['Di mana bumi dipijak, di situ langit dijunjung', 'Menghormati adat setempat', 'Langit itu tinggi', 'Suka berpindah tempat', 5],
  ['Gajah di pelupuk mata tak tampak, kuman di seberang lautan tampak', 'Kesalahan sendiri tak terlihat, kesalahan orang terlihat', 'Gajah itu besar', 'Mata melihat jauh', 6],
  ['Sekali merengkuh dayung, dua tiga pulau terlampaui', 'Sekali bekerja, beberapa tujuan tercapai', 'Mendayung ke banyak pulau', 'Dayung itu kuat', 6],
  ['Pagar makan tanaman', 'Orang yang dipercaya malah berkhianat', 'Pagar merusak kebun', 'Tanaman tumbuh subur', 6],
  ['Seperti air di daun talas', 'Tidak punya pendirian tetap', 'Daun talas lebar', 'Air yang jernih', 6],
  ['Habis manis sepah dibuang', 'Dilupakan setelah tidak berguna', 'Gula itu manis', 'Suka membuang sampah', 6],
  ['Bagai kacang lupa kulitnya', 'Lupa asal-usul dan jasa orang', 'Kacang tanpa kulit', 'Suka makan kacang', 6],
  ['Besar pasak daripada tiang', 'Pengeluaran lebih besar dari pemasukan', 'Tiang rumah kokoh', 'Pasak yang panjang', 6],
  ['Anjing menggonggong kafilah berlalu', 'Kritik tidak menghentikan usaha', 'Anjing takut kafilah', 'Kafilah berhenti istirahat', 6]
]

const IDIOM: B[] = [
  ['panjang tangan', 'suka mencuri', 'suka menolong', 'suka memukul', 4],
  ['besar kepala', 'sombong', 'pemberani', 'pintar', 4],
  ['keras kepala', 'tidak mau mengalah', 'sangat pintar', 'sering marah', 4],
  ['murah hati', 'dermawan', 'miskin', 'pendiam', 4],
  ['kutu buku', 'gemar membaca', 'serangga di buku', 'penjual buku', 4],
  ['banting tulang', 'bekerja keras', 'patah tulang', 'berolahraga', 4],
  ['rendah hati', 'tidak sombong', 'sedih', 'takut', 4],
  ['kambing hitam', 'orang yang disalahkan', 'hewan peliharaan', 'pelaku sebenarnya', 5],
  ['buah bibir', 'bahan pembicaraan', 'makanan manis', 'bibir tebal', 5],
  ['naik daun', 'menjadi terkenal', 'memanjat pohon', 'menjadi tua', 5],
  ['gulung tikar', 'bangkrut', 'menggulung tikar', 'pindah rumah', 5],
  ['cuci mata', 'melihat-lihat', 'mencuci muka', 'tidur', 5],
  ['buah tangan', 'oleh-oleh', 'makanan buah', 'hasil kebun', 5],
  ['berat sebelah', 'tidak adil', 'sangat berat', 'sakit', 5],
  ['bunga desa', 'gadis tercantik di desa', 'bunga di kebun', 'kepala desa', 5],
  ['makan angin', 'berjalan-jalan', 'kekurangan makanan', 'masuk angin', 5],
  ['meja hijau', 'pengadilan', 'meja belajar', 'kantin', 6],
  ['lintah darat', 'rentenir', 'hewan pengisap darah', 'pencuri', 6],
  ['tangan dingin', 'berhasil dalam usaha', 'tangannya sakit', 'takut dingin', 6],
  ['tutup usia', 'meninggal dunia', 'berhenti sekolah', 'tutup toko', 6],
  ['angkat kaki', 'pergi', 'menendang', 'berolahraga', 6]
]

// Bacaan pendek: [bacaan, pertanyaan, benar, salah1, salah2, kelas]
type BQ = [string, string, string, string, string, number]
const BACA: BQ[] = [
  ['Budi memelihara seekor kucing bernama Mimi. Setiap pagi Budi memberinya susu.', 'Siapa nama kucing Budi?', 'Mimi', 'Momo', 'Susu', 3],
  ['Hujan turun deras sejak pagi. Ani membawa payung ke sekolah.', 'Mengapa Ani membawa payung?', 'Karena hujan turun', 'Karena hari panas', 'Karena ingin bermain', 3],
  ['Kakek menanam pohon mangga di halaman. Tiga tahun kemudian pohon itu berbuah lebat.', 'Apa yang ditanam kakek?', 'Pohon mangga', 'Pohon jeruk', 'Pohon kelapa', 3],
  ['Ibu pergi ke pasar membeli sayur dan ikan. Ibu pulang naik becak.', 'Ibu pulang naik apa?', 'Becak', 'Bus', 'Sepeda', 3],
  ['Di taman ada bunga mawar yang merah. Kupu-kupu hinggap di atasnya.', 'Apa warna bunga mawar itu?', 'Merah', 'Kuning', 'Putih', 3],
  ['Sinta rajin menabung. Ia ingin membeli sepeda baru.', 'Apa tujuan Sinta menabung?', 'Membeli sepeda', 'Membeli buku', 'Pergi berlibur', 3],
  ['Wulan menyukai membaca. Setiap sore ia pergi ke perpustakaan desa.', 'Ke mana Wulan pergi setiap sore?', 'Perpustakaan desa', 'Lapangan', 'Pasar', 3],
  ['Pak Tani bangun sebelum matahari terbit. Ia menyiram sawah agar padinya tumbuh subur.', 'Mengapa Pak Tani menyiram sawah?', 'Agar padi tumbuh subur', 'Agar sawah kering', 'Agar bisa tidur lagi', 4],
  ['Rina menolong nenek menyeberang jalan. Nenek berterima kasih sambil tersenyum.', 'Sifat Rina yang baik adalah …', 'suka menolong', 'pelit', 'pemalu', 4],
  ['Sungai di desa itu kotor karena banyak sampah. Warga pun bergotong royong membersihkannya.', 'Apa yang dilakukan warga?', 'Membersihkan sungai', 'Membuang sampah', 'Pindah rumah', 4],
  ['Dika lupa membawa buku PR. Bu Guru menyuruhnya mengerjakan di rumah dan menyerahkannya besok.', 'Kapan Dika menyerahkan PR?', 'Besok', 'Hari ini', 'Minggu depan', 4],
  ['Kucing adalah hewan peliharaan yang lucu. Kucing suka bermain dan tidur seharian. Bulunya halus dan lembut.', 'Gagasan pokok bacaan itu adalah …', 'Kucing hewan yang lucu', 'Kucing suka makan ikan', 'Kucing sulit dirawat', 4],
  ['Banjir sering terjadi karena sampah menyumbat selokan. Karena itu, kita harus membuang sampah pada tempatnya.', 'Kesimpulan bacaan itu adalah …', 'Buang sampah pada tempatnya', 'Banjir tidak berbahaya', 'Selokan harus ditutup', 5],
  ['Raka belajar tekun setiap malam. Hasilnya, ia meraih juara satu di kelas.', 'Mengapa Raka menjadi juara?', 'Karena belajar tekun', 'Karena beruntung', 'Karena dibantu guru', 5],
  ['Hutan bakau melindungi pantai dari abrasi. Akar-akarnya yang kuat menahan gelombang laut.', 'Fungsi hutan bakau adalah …', 'melindungi pantai', 'menambah hujan', 'tempat membuang sampah', 5],
  ['Lebah mengumpulkan nektar dari bunga untuk membuat madu. Sambil terbang, lebah membantu penyerbukan.', 'Apa yang dikumpulkan lebah untuk membuat madu?', 'Nektar', 'Getah', 'Air', 5],
  ['Dewi selalu mengaku salah bila berbuat keliru dan tidak pernah berbohong.', 'Watak Dewi adalah …', 'jujur', 'sombong', 'penakut', 5],
  ['Tono membantu ayahnya di toko sepulang sekolah. Meski lelah, ia tidak mengeluh.', 'Sifat Tono adalah …', 'bertanggung jawab', 'malas', 'pemarah', 5],
  ['Membaca buku setiap hari menambah kosakata dan wawasan. Selain itu, membaca melatih kita berpikir kritis.', 'Gagasan pokok bacaan itu adalah …', 'Manfaat membaca buku', 'Cara memilih buku', 'Jenis-jenis buku', 6],
  ['Pak Joko membuang limbah pabrik ke sungai. Akibatnya, ikan mati dan warga kesulitan air bersih.', 'Akibat perbuatan Pak Joko adalah …', 'ikan mati dan air tercemar', 'sungai makin jernih', 'warga makin sehat', 6],
  ['Seorang anak menemukan dompet berisi uang di jalan, lalu mengembalikannya kepada pemiliknya.', 'Tema cerita itu adalah …', 'kejujuran', 'kemalasan', 'persaingan', 6],
  ['Gotong royong membuat pekerjaan berat terasa ringan. Warga yang bekerja bersama menyelesaikan jembatan dalam seminggu.', 'Pesan bacaan itu adalah …', 'Kerja sama mempercepat pekerjaan', 'Bekerja sendiri lebih baik', 'Jembatan tidak penting', 6],
  ['Langit mendung dan angin bertiup kencang. Ibu segera mengangkat jemuran.', 'Apa yang kemungkinan akan terjadi?', 'Akan turun hujan', 'Akan terjadi gerhana', 'Akan panas terik', 6],
  ['Tika tidak pernah menyontek saat ujian, walau temannya mengajak.', 'Sikap Tika patut …', 'ditiru', 'dihindari', 'ditertawakan', 6]
]
// Fakta atau opini: [fakta, opini1, opini2, kelas]
const FO: [string, string, string, number][] = [
  ['Bunga mawar memiliki duri.', 'Mawar adalah bunga terindah.', 'Mawar paling harum sedunia.', 5],
  ['Ikan bernapas dengan insang.', 'Ikan itu paling lezat.', 'Memelihara ikan lebih seru daripada kucing.', 5],
  ['Matahari terbit dari timur.', 'Pagi hari paling menyenangkan.', 'Matahari terbit itu membosankan.', 5],
  ['Sepeda memiliki dua roda.', 'Sepeda adalah kendaraan paling keren.', 'Naik sepeda lebih seru daripada berlari.', 5],
  ['Air mendidih pada suhu 100 derajat Celsius.', 'Air putih paling nikmat diminum.', 'Air panas membuat orang bahagia.', 6],
  ['Sekolah kami memiliki tiga puluh kelas.', 'Sekolah kami adalah yang terbaik.', 'Belajar di sekolah kami sangat mudah.', 6],
  ['Buku itu terdiri dari seratus halaman.', 'Buku itu sangat membosankan.', 'Buku itu pasti disukai semua orang.', 6]
]
// Tanda baca dan huruf kapital: [soal, benar, salah1, salah2, kelas]
const TANDA: B[] = [
  ['Tanda baca di akhir kalimat tanya adalah …', '?', '.', '!', 3],
  ['Tanda baca di akhir kalimat seru adalah …', '!', '?', ',', 3],
  ['Tanda baca di akhir kalimat berita adalah …', '.', '?', '!', 3],
  ['Kalimat yang benar penulisannya adalah …', 'Ibu memasak nasi.', 'ibu memasak nasi.', 'Ibu memasak nasi', 3],
  ['Huruf awal nama orang ditulis dengan huruf …', 'kapital', 'kecil', 'miring', 3],
  ['Penulisan yang benar adalah …', 'Aku lahir di Bandung.', 'Aku lahir di bandung.', 'aku lahir di Bandung.', 4],
  ['Penulisan yang benar adalah …', 'Kami berlibur ke Bali.', 'kami berlibur ke bali.', 'Kami berlibur ke bali.', 4],
  ['Tanda koma dipakai untuk memisahkan …', 'unsur dalam perincian', 'awal kalimat', 'akhir paragraf', 4],
  ['Kalimat yang benar adalah …', 'Ayah membeli apel, jeruk, dan mangga.', 'Ayah membeli apel jeruk dan mangga.', 'Ayah membeli, apel jeruk dan mangga.', 4],
  ['Tanda petik dua (“ ”) dipakai untuk …', 'kutipan langsung', 'akhir kalimat', 'perincian', 4],
  ['Penulisan kata ulang yang benar adalah …', 'anak-anak', 'anak2', 'anak anak', 4],
  ['Kalimat langsung yang benar adalah …', 'Ibu berkata, “Ayo makan!”', 'Ibu berkata “ayo makan”!', 'Ibu berkata, ayo makan!', 5],
  ['Penulisan hari dan bulan yang benar adalah …', 'Senin, 17 Agustus', 'senin, 17 agustus', 'Senin, 17 agustus', 5],
  ['Penulisan yang benar adalah …', 'Dia berasal dari Jawa Tengah.', 'Dia berasal dari jawa tengah.', 'dia berasal dari Jawa tengah.', 5],
  ['Tanda titik dua (:) dipakai sebelum …', 'perincian', 'akhir kalimat', 'nama kota', 5],
  ['Kalimat yang menggunakan tanda baca dengan benar …', 'Wah, indah sekali pemandangan ini!', 'Wah indah sekali, pemandangan ini?', 'Wah indah sekali pemandangan ini.', 6],
  ['Penulisan jabatan yang benar adalah …', 'Presiden Soekarno memimpin rapat.', 'presiden Soekarno memimpin rapat.', 'Presiden soekarno memimpin rapat.', 6]
]
// Pantun: [dua baris pertama + baris ke-3, benar, salah1, salah2, kelas]
const PANTUN: B[] = [
  ['Kalau ada sumur di ladang, / Boleh kita menumpang mandi. / Kalau ada umurku panjang, / Boleh kita berjumpa …', 'lagi', 'esok', 'sekali', 4],
  ['Pisang emas dibawa berlayar, / Masak sebiji di atas peti. / Hutang emas boleh dibayar, / Hutang budi dibawa …', 'mati', 'lama', 'tua', 4],
  ['Air dalam bertambah dalam, / Hujan di hulu belum lagi teduh. / Hati dendam bertambah dendam, / Dendam dahulu belum lagi …', 'sembuh', 'pergi', 'lupa', 5],
  ['Ada ubi ada talas, / Ada budi ada …', 'balas', 'jahat', 'baik', 4]
]
// Cerita rakyat dan dongeng: [pertanyaan, benar, salah1, salah2, kelas]
const RAKYAT: B[] = [
  ['Malin Kundang dikutuk ibunya menjadi …', 'batu', 'pohon', 'burung', 3],
  ['Pesan moral cerita Malin Kundang adalah …', 'Hormatilah orang tua', 'Jangan makan sembarangan', 'Rajinlah menabung', 3],
  ['Si Kancil terkenal karena sifatnya yang …', 'cerdik', 'galak', 'malas', 3],
  ['Dalam cerita Bawang Putih, tokoh yang baik hati adalah …', 'Bawang Putih', 'Bawang Merah', 'Ibu tiri', 3],
  ['Pesan dongeng “Semut dan Belalang” adalah …', 'Rajin bekerja untuk masa depan', 'Bermain itu menyenangkan', 'Belalang itu jahat', 4],
  ['Pesan dongeng “Kelinci dan Kura-kura” adalah …', 'Ketekunan mengalahkan kesombongan', 'Kelinci lebih cepat', 'Kura-kura suka tidur', 4],
  ['Dalam dongeng “Anak Gembala”, anak yang sering berbohong akhirnya …', 'tidak dipercaya warga', 'menjadi kaya', 'menang lomba', 4],
  ['Dalam cerita Timun Mas, raksasa yang mengejar Timun Mas disebut …', 'Buto Ijo', 'Raja Kera', 'Naga Besar', 4],
  ['Dalam legenda Danau Toba, istri sang petani sebelumnya adalah seekor …', 'ikan', 'burung', 'kucing', 4],
  ['Legenda Roro Jonggrang berkaitan dengan candi …', 'Prambanan', 'Borobudur', 'Mendut', 5],
  ['Legenda Sangkuriang menjelaskan asal mula gunung …', 'Tangkuban Perahu', 'Bromo', 'Merapi', 5],
  ['Legenda Putri Mandalika berasal dari pulau …', 'Lombok', 'Bali', 'Sumba', 6],
  ['Cerita rakyat Lutung Kasarung berasal dari daerah …', 'Jawa Barat', 'Jawa Timur', 'Bali', 6],
  ['Si Pitung dikenal sebagai pembela rakyat dari daerah …', 'Betawi', 'Minang', 'Aceh', 6],
  ['Legenda Batu Menangis berasal dari …', 'Kalimantan Barat', 'Sumatera Barat', 'Jawa Tengah', 6]
]

const SINO: B[] = [
  ['pandai', 'pintar', 'malas', 'nakal', 3], ['cantik', 'indah', 'jelek', 'kecil', 3], ['senang', 'gembira', 'sedih', 'marah', 3], ['kecil', 'mungil', 'raksasa', 'tinggi', 3],
  ['murka', 'marah', 'sedih', 'senang', 4], ['elok', 'indah', 'buruk', 'kotor', 4], ['lekas', 'cepat', 'lambat', 'santai', 4], ['tangkas', 'gesit', 'lamban', 'malas', 4],
  ['cemas', 'khawatir', 'berani', 'riang', 4], ['bohong', 'dusta', 'jujur', 'benar', 4], ['santap', 'makan', 'minum', 'tidur', 4], ['tengok', 'lihat', 'dengar', 'cium', 4],
  ['gigih', 'tekun', 'malas', 'ragu', 5], ['lazim', 'umum', 'aneh', 'langka', 5], ['arif', 'bijaksana', 'bodoh', 'tamak', 5], ['tabah', 'tegar', 'rapuh', 'cemas', 5],
  ['lelah', 'letih', 'segar', 'bugar', 5], ['mahir', 'ahli', 'pemula', 'awam', 5], ['pelit', 'kikir', 'dermawan', 'boros', 5],
  ['optimal', 'maksimal', 'minimal', 'sedang', 6], ['spontan', 'seketika', 'terencana', 'lambat', 6], ['hakikat', 'inti', 'kulit', 'bentuk', 6], ['pakar', 'ahli', 'pemula', 'murid', 6],
  ['fenomena', 'gejala', 'akhir', 'alat', 6], ['solusi', 'pemecahan', 'masalah', 'akibat', 6], ['inovasi', 'pembaruan', 'tradisi', 'kebiasaan', 6], ['prestasi', 'pencapaian', 'kegagalan', 'hadiah', 6]
]
const ANTO: B[] = [
  ['luas', 'sempit', 'lebar', 'besar', 3], ['tebal', 'tipis', 'kecil', 'ringan', 3], ['kasar', 'halus', 'keras', 'tajam', 3], ['rajin', 'malas', 'pintar', 'ramah', 3],
  ['terang', 'gelap', 'cerah', 'putih', 3], ['gemuk', 'kurus', 'pendek', 'kecil', 3], ['jauh', 'dekat', 'sempit', 'lama', 3],
  ['hemat', 'boros', 'pelit', 'rajin', 4], ['rapi', 'berantakan', 'bersih', 'indah', 4], ['sunyi', 'ramai', 'sepi', 'sedih', 4], ['dermawan', 'kikir', 'kaya', 'murah', 4],
  ['jujur', 'curang', 'berani', 'rajin', 4], ['kuno', 'modern', 'tua', 'antik', 4],
  ['abadi', 'fana', 'kekal', 'lama', 5], ['optimis', 'pesimis', 'yakin', 'ragu', 5], ['hulu', 'hilir', 'tengah', 'sungai', 5], ['konkret', 'abstrak', 'nyata', 'jelas', 5],
  ['mahir', 'kikuk', 'ahli', 'cepat', 5], ['setuju', 'menolak', 'sepakat', 'paham', 5],
  ['kemarau', 'penghujan', 'kering', 'panas', 6], ['mayoritas', 'minoritas', 'kelompok', 'banyak', 6], ['ekspor', 'impor', 'distribusi', 'produksi', 6],
  ['vertikal', 'horizontal', 'tegak', 'miring', 6], ['positif', 'negatif', 'netral', 'aktif', 6], ['maksimum', 'minimum', 'optimal', 'rata-rata', 6]
]

// Kalimat rumpang (tata bahasa dan kata hubung)
const KAL: B[] = [
  ['Kita harus ____ lingkungan agar tetap bersih.', 'menjaga', 'merusak', 'mengotori', 3],
  ['Sebelum makan, kita harus ____ tangan.', 'mencuci', 'mencium', 'memegang', 3],
  ['Kamu mau teh ____ susu?', 'atau', 'dan', 'lalu', 3],
  ['Ayah dan Ibu pergi. ____ pergi ke pasar.', 'Mereka', 'Kami', 'Kita', 3],
  ['Adik menangis ____ jatuh dari sepeda.', 'karena', 'tetapi', 'agar', 4],
  ['Buku itu ____ oleh Rina.', 'dibaca', 'membaca', 'membacakan', 4],
  ['Petani ____ padi di sawah.', 'menanam', 'ditanam', 'tanaman', 4],
  ['Kucing itu ____ tikus.', 'menangkap', 'ditangkap', 'tangkapan', 4],
  ['Aku dan temanku bermain. ____ sangat senang.', 'Kami', 'Mereka', 'Dia', 4],
  ['Pak Guru ____ siswa yang rajin.', 'memuji', 'dipuji', 'pujian', 4],
  ['Hujan turun deras ____ jalanan banjir.', 'sehingga', 'tetapi', 'sedangkan', 5],
  ['Kami tetap bermain bola ____ hujan turun.', 'walaupun', 'karena', 'sehingga', 5],
  ['Rina belajar giat ____ lulus ujian.', 'agar', 'karena', 'walaupun', 5],
  ['Dina rajin belajar ____ ia juara kelas.', 'sehingga', 'tetapi', 'meskipun', 5],
  ['Setelah ____ rumah, Ibu beristirahat.', 'membersihkan', 'dibersihkan', 'bersih', 5],
  ['Ia mendapat nilai bagus ____ rajin belajar.', 'berkat', 'meskipun', 'agar', 6],
  ['Pahlawan berjuang ____ kemerdekaan bangsa.', 'demi', 'dari', 'oleh', 6],
  ['Ia pintar, ____ tidak sombong.', 'tetapi', 'karena', 'sehingga', 6],
  ['Pekerjaan itu selesai ____ kerja sama yang baik.', 'berkat', 'walaupun', 'sebab', 6]
]
// Ejaan baku [benar, salah, kelas]
const BAKU: [string, string, number][] = [
  ['silakan', 'silahkan', 4], ['apotek', 'apotik', 4], ['jadwal', 'jadual', 4], ['izin', 'ijin', 4], ['nasihat', 'nasehat', 4], ['napas', 'nafas', 4],
  ['risiko', 'resiko', 5], ['praktik', 'praktek', 5], ['objek', 'obyek', 5], ['kuitansi', 'kwitansi', 5], ['sekadar', 'sekedar', 5], ['atlet', 'atlit', 5], ['telepon', 'telpon', 5],
  ['andal', 'handal', 6], ['hakikat', 'hakekat', 6], ['analisis', 'analisa', 6], ['hipotesis', 'hipotesa', 6], ['sistem', 'sistim', 6], ['frekuensi', 'frekwensi', 6],
  ['kualitas', 'kwalitas', 6], ['teknik', 'tehnik', 6], ['aktivitas', 'aktifitas', 6], ['khawatir', 'kuatir', 6], ['november', 'nopember', 6]
]
// Penulisan "di" [benar, salah1, salah2]
const DI: [string, string, string][] = [
  ['di rumah', 'dirumah', 'di-rumah'], ['di sekolah', 'disekolah', 'di-sekolah'], ['dibaca', 'di baca', 'di-baca'], ['ditulis', 'di tulis', 'di-tulis'],
  ['di dalam', 'didalam', 'di-dalam'], ['dimasak', 'di masak', 'di-masak'], ['di pasar', 'dipasar', 'di-pasar'], ['dimakan', 'di makan', 'di-makan'],
  ['di atas', 'diatas', 'di-atas'], ['dicuci', 'di cuci', 'di-cuci'], ['ke pasar', 'kepasar', 'ke-pasar'], ['ke rumah', 'kerumah', 'ke-rumah'], ['dari sekolah', 'darisekolah', 'dari-sekolah']
]
const IMB: B[] = [
  ['ber- + main = …', 'bermain', 'bemain', 'bermmain', 3], ['ber- + lari = …', 'berlari', 'belari', 'berrlari', 3], ['di- + baca = …', 'dibaca', 'dibacakan', 'membaca', 3],
  ['me- + tulis = …', 'menulis', 'mentulis', 'memtulis', 4], ['me- + baca = …', 'membaca', 'mebaca', 'menbaca', 4], ['me- + sapu = …', 'menyapu', 'mensapu', 'memsapu', 4],
  ['me- + cuci = …', 'mencuci', 'mecuci', 'memcuci', 4], ['me- + lihat = …', 'melihat', 'menlihat', 'memlihat', 4], ['me- + tanam = …', 'menanam', 'mentanam', 'memanam', 4],
  ['me- + kirim = …', 'mengirim', 'menkirim', 'memkirim', 5], ['me- + ambil = …', 'mengambil', 'menambil', 'memambil', 5], ['me- + tangkap = …', 'menangkap', 'mentangkap', 'memtangkap', 5],
  ['me- + panah = …', 'memanah', 'mempanah', 'menpanah', 5], ['me- + pukul = …', 'memukul', 'mempukul', 'menpukul', 5], ['me- + gambar = …', 'menggambar', 'mengambar', 'memgambar', 5],
  ['pe- + nyanyi = …', 'penyanyi', 'pesanyi', 'pennyanyi', 5], ['me- + nyanyi = …', 'menyanyi', 'mensanyi', 'menyanyyi', 5],
  ['ke-an + baik = …', 'kebaikan', 'kebaikkan', 'pebaikan', 6], ['pe-an + tanam = …', 'penanaman', 'pentanaman', 'pemtanaman', 6], ['ke-an + rajin = …', 'kerajinan', 'perajinan', 'kerajinnan', 6],
  ['pe- + baca = …', 'pembaca', 'pebaca', 'penbaca', 6], ['pe- + tani = …', 'petani', 'pentani', 'petanni', 6], ['ter- + tinggi = …', 'tertinggi', 'tetinggi', 'tertinnggi', 6],
  ['per-an + temu = …', 'pertemuan', 'petemuan', 'pertemuwan', 6]
]
const SINGKAT: B[] = [
  ['SD', 'Sekolah Dasar', 'Sekolah Dinas', 'Sekolah Daerah', 3], ['RT', 'Rukun Tetangga', 'Rukun Teman', 'Rumah Tetangga', 3], ['RI', 'Republik Indonesia', 'Rakyat Indonesia', 'Rumah Indonesia', 3],
  ['TNI', 'Tentara Nasional Indonesia', 'Tentara Negara Indonesia', 'Tim Nasional Indonesia', 3], ['KTP', 'Kartu Tanda Penduduk', 'Kartu Tanda Pelajar', 'Kartu Tanda Pegawai', 4],
  ['UUD', 'Undang-Undang Dasar', 'Undang-Undang Daerah', 'Usaha Untuk Daerah', 4], ['RW', 'Rukun Warga', 'Rukun Wilayah', 'Rumah Warga', 4],
  ['SIM', 'Surat Izin Mengemudi', 'Surat Izin Masuk', 'Surat Ijazah Murid', 5], ['Puskesmas', 'Pusat Kesehatan Masyarakat', 'Pusat Keselamatan Masyarakat', 'Pos Kesehatan Masyarakat', 5],
  ['DPR', 'Dewan Perwakilan Rakyat', 'Dewan Pertimbangan Rakyat', 'Dewan Perwakilan Rumah', 6], ['MPR', 'Majelis Permusyawaratan Rakyat', 'Majelis Perwakilan Rakyat', 'Majelis Pertimbangan Rakyat', 6],
  ['BUMN', 'Badan Usaha Milik Negara', 'Badan Usaha Masyarakat Nasional', 'Bank Usaha Milik Negara', 6]
]
const MAJAS: B[] = [
  ['“Angin berbisik di telingaku.” Majas yang digunakan adalah', 'Personifikasi', 'Hiperbola', 'Metafora', 6],
  ['“Aku sudah seribu kali mengingatkanmu.” Majas yang digunakan adalah', 'Hiperbola', 'Personifikasi', 'Simile', 6],
  ['“Wajahnya bagaikan bulan purnama.” Majas yang digunakan adalah', 'Simile', 'Hiperbola', 'Personifikasi', 6],
  ['“Matahari tersenyum menyambut pagi.” Majas yang digunakan adalah', 'Personifikasi', 'Hiperbola', 'Ironi', 6],
  ['“Suaranya menggelegar membelah langit.” Majas yang digunakan adalah', 'Hiperbola', 'Personifikasi', 'Simile', 6]
]
const SYL: Record<string, string> = {
  PISANG: 'PI-SANG', MANGGA: 'MANG-GA', KELAPA: 'KE-LA-PA', ALPUKAT: 'AL-PU-KAT', BROKOLI: 'BRO-KO-LI', SEMANGKA: 'SE-MANG-KA', STROBERI: 'STRO-BE-RI',
  MENTIMUN: 'MEN-TI-MUN', KENTANG: 'KEN-TANG', HARIMAU: 'HA-RI-MAU', KELINCI: 'KE-LIN-CI', MONYET: 'MO-NYET', KUCING: 'KU-CING', PERPUSTAKAAN: 'PER-PUS-TA-KA-AN',
  SEKOLAH: 'SE-KO-LAH', PENDIDIKAN: 'PEN-DI-DI-KAN', MERDEKA: 'MER-DE-KA', PAHLAWAN: 'PAH-LA-WAN', INDONESIA: 'IN-DO-NE-SIA', KEBUDAYAAN: 'KE-BU-DA-YA-AN'
}
const JENIS: Record<string, string[]> = {
  benda: ['meja', 'sekolah', 'buku', 'kucing', 'sungai', 'rumah', 'pensil'],
  kerja: ['berlari', 'menulis', 'membaca', 'melompat', 'tidur', 'menyanyi', 'makan'],
  sifat: ['indah', 'tinggi', 'rajin', 'bersih', 'besar', 'lapar', 'bahagia'],
  ganti: ['aku', 'dia', 'mereka', 'kita', 'kami', 'kamu'],
  hubung: ['dan', 'tetapi', 'atau', 'karena', 'sehingga']
}
const TANYA: [string, string][] = [['waktu', 'Kapan'], ['tempat', 'Di mana'], ['orang', 'Siapa'], ['alasan', 'Mengapa'], ['cara', 'Bagaimana'], ['jumlah', 'Berapa']]

// Pilih satu entri bank: kelas sendiri paling sering, kelas di bawahnya kadang-kadang.
function pickG<T extends { 1: unknown }>(bank: T[], g: number, d: number, gradeOf: (e: T) => number): T {
  const w = bank.filter(e => gradeOf(e) <= g && gradeOf(e) >= g - 1)
  const pool: T[] = []
  for (const e of w) {
    const k = gradeOf(e)
    // kelas sendiri paling sering; kelas di bawahnya hanya sesekali; kelas yang lebih rendah lagi tidak dipakai
    const times = k === g ? (d >= 3 ? 6 : 4) : k === g - 1 ? (d >= 2 ? 1 : 2) : 0
    for (let i = 0; i < times; i++) pool.push(e)
  }
  return pick(pool.length ? pool : bank)
}
const fromB = (tag: string, e: B, text = e[0]) => mk(tag, text, e[1], [e[2], e[3]])

type BGen = { k: string; from: number; to: number; w?: number; f: (g: Grade, d: number) => Q }
const TG = {
  peri: '🪶 Peribahasa', idiom: '💬 Ungkapan', sino: '🔤 Persamaan Kata', anto: '↔️ Lawan Kata', kal: '🧩 Melengkapi Kalimat', baku: '✍️ Ejaan Baku', di: '✍️ Ejaan',
  imb: '🔧 Imbuhan', singkat: '🔠 Singkatan', majas: '🎭 Majas', suku: '👏 Suku Kata', jenis: '🏷️ Jenis Kata', tanya: '❓ Kata Tanya', baca: '📚 Membaca',
  tanda: '✏️ Tanda Baca', pantun: '🎶 Pantun', rakyat: '🏝️ Cerita Rakyat', fakta: '🔎 Fakta atau Opini'
}
const BI: BGen[] = [
  { k: 'baca', from: 3, to: 6, w: 6, f: (g, d) => { const e = pickG(BACA, g, d, x => x[5]); return mk(TG.baca, `“${e[0]}” ${e[1]}`, e[2], [e[3], e[4]]) } },
  { k: 'rakyat', from: 3, to: 6, w: 3, f: (g, d) => fromB(TG.rakyat, pickG(RAKYAT, g, d, x => x[4])) },
  { k: 'fakta', from: 5, to: 6, w: 2, f: () => {
    const e = pick(FO), wantFact = Math.random() < 0.5
    return wantFact ? mk(TG.fakta, 'Manakah kalimat FAKTA?', e[0], [e[1], e[2]]) : mk(TG.fakta, 'Manakah kalimat OPINI?', e[1], [e[0], pick(FO.filter(x => x !== e))[0]])
  } },
  { k: 'pantun', from: 4, to: 6, w: 2, f: (g, d) => { const e = pickG(PANTUN, g, d, x => x[4]); return mk(TG.pantun, `Lengkapi pantun: ${e[0]}`, e[1], [e[2], e[3]]) } },
  { k: 'tanda', from: 3, to: 6, w: 3, f: (g, d) => fromB(TG.tanda, pickG(TANDA, g, d, x => x[4])) },
  { k: 'peri', from: 3, to: 6, w: 3, f: (g, d) => { const e = pickG(PERI, g, d, x => x[4]); return fromB(TG.peri, e, `Arti peribahasa “${e[0]}” adalah …`) } },
  { k: 'idiom', from: 4, to: 6, w: 2, f: (g, d) => { const e = pickG(IDIOM, g, d, x => x[4]); return fromB(TG.idiom, e, `Arti ungkapan “${e[0]}” adalah …`) } },
  { k: 'sino', from: 3, to: 6, w: 2, f: (g, d) => { const e = pickG(SINO, g, d, x => x[4]); return fromB(TG.sino, e, `Persamaan kata “${e[0]}” adalah …`) } },
  { k: 'anto', from: 3, to: 6, w: 2, f: (g, d) => { const e = pickG(ANTO, g, d, x => x[4]); return fromB(TG.anto, e, `Lawan kata “${e[0]}” adalah …`) } },
  { k: 'kal', from: 3, to: 6, w: 3, f: (g, d) => fromB(TG.kal, pickG(KAL, g, d, x => x[4])) },
  { k: 'baku', from: 4, to: 6, w: 2, f: (g, d) => { const e = pickG(BAKU, g, d, x => x[2]); const o = pick(BAKU.filter(x => x[0] !== e[0])); return mk(TG.baku, 'Penulisan kata yang baku adalah …', e[0], [e[1], o[1]]) } },
  { k: 'di', from: 3, to: 4, w: 2, f: () => { const e = pick(DI); return mk(TG.di, 'Penulisan yang benar adalah …', e[0], [e[1], e[2]]) } },
  { k: 'imb', from: 3, to: 6, w: 3, f: (g, d) => { const e = pickG(IMB, g, d, x => x[4]); return fromB(TG.imb, e, `Hasil imbuhan ${e[0]}`) } },
  { k: 'singkat', from: 3, to: 6, w: 1, f: (g, d) => { const e = pickG(SINGKAT, g, d, x => x[4]); return fromB(TG.singkat, e, `Kepanjangan dari ${e[0]} adalah …`) } },
  { k: 'majas', from: 6, to: 6, w: 2, f: () => fromB(TG.majas, pick(MAJAS)) },
  { k: 'suku', from: 3, to: 4, w: 1, f: () => {
    const w = pick(Object.keys(SYL)), n = SYL[w].split('-').length
    return mk(TG.suku, `Kata “${w.toLowerCase()}” terdiri dari … suku kata`, String(n), [String(n + 1), String(Math.max(1, n - 1)), String(n + 2)], SYL[w].toLowerCase())
  } },
  { k: 'jenis', from: 3, to: 5, w: 2, f: (g) => {
    const kinds = g === 3 ? ['benda', 'kerja', 'sifat'] : ['benda', 'kerja', 'sifat', 'ganti', 'hubung']
    const k = pick(kinds), w = pick(JENIS[k])
    const others = shuffle(kinds.filter(x => x !== k)).slice(0, 2).map(x => 'kata ' + x)
    return mk(TG.jenis, `Kata “${w}” termasuk …`, 'kata ' + k, others)
  } },
  { k: 'tanya', from: 3, to: 3, w: 1, f: () => {
    const [a, r] = pick(TANYA)
    return mk(TG.tanya, `Kata tanya untuk menanyakan ${a} adalah …`, r, shuffle(TANYA.filter(x => x[1] !== r)).slice(0, 2).map(x => x[1]))
  } }
]

const pickGen = <G extends { from: number; to: number; w?: number }>(list: G[], g: number): G => {
  const pool: G[] = []
  for (const x of list) if (g >= x.from && g <= x.to) for (let i = 0; i < (x.w ?? 1); i++) pool.push(x)
  return pick(pool)
}


// ---------- Level 1-20: kelas 3 (1-5), kelas 4 (6-10), kelas 5 (11-15), kelas 6 (16-20) ----------
export type RunLevel = {
  questions: number // jumlah soal
  lives: number
  speed: number     // pengali kecepatan lari
  grade: Grade
  d: number         // 0-4: tingkat kesulitan di dalam satu kelas
  hurdles: number   // peluang rintangan (0-1)
  think: number     // detik waktu berpikir sebelum gerbang tiba
}
const QN = [8, 8, 9, 9, 10, 10, 10, 10, 11, 11, 11, 12, 12, 12, 12, 12, 12, 13, 13, 14]
const LV = (n: number): RunLevel => ({
  questions: QN[n - 1], lives: n <= 10 ? 5 : n <= 18 ? 4 : 3, speed: 0.95 + (n - 1) * 0.022,
  grade: (3 + Math.floor((n - 1) / 5)) as Grade, d: (n - 1) % 5, hurdles: n < 4 ? 0 : Math.min(0.7, 0.25 + n * 0.025), think: 10 - (n - 1) * 0.12
})
export const RUN_LEVELS: RunLevel[] = Array.from({ length: 20 }, (_, i) => LV(i + 1))
// Mode bebas (tanpa level, misalnya Mabar): setara kelas 4
export const FREE_LEVEL: RunLevel = { questions: 10, lives: 4, speed: 1.05, grade: 4, d: 2, hurdles: 0.3, think: 9 }

// Satu soal literasi baru. "used" mencegah soal yang sama berulang, "prev" mencegah jenis soal yang sama dua kali berturut-turut.
export function makeQuestion(L: RunLevel, used: Set<string>, prev = ''): Q {
  let last: Q | null = null
  for (let tries = 0; tries < 25; tries++) {
    const c = pickGen(BI, L.grade).f(L.grade, L.d)
    last = c
    const key = c.text + '|' + c.opts[c.ans]
    if (used.has(key) || (c.tag === prev && tries < 15)) continue
    used.add(key); return c
  }
  const c = last!
  used.add(c.text + '|' + c.opts[c.ans]); return c
}

// ---------- Karakter ----------
export type Hero = { id: string; name: string; skin: string; shirt: string; pants: string; hair: string; hat?: string; emoji?: string; tag: string; region: string }
export const HEROES: Hero[] = [
  { id: 'pandu', name: 'Pandu', skin: '#d6a074', shirt: '#4f7748', pants: '#4a3525', hair: '#2b1b12', hat: '#7c4d2b', tag: 'Si Penjelajah', region: 'Jawa' },
  { id: 'sari', name: 'Sari', skin: '#e5b893', shirt: '#e879a0', pants: '#6b3e26', hair: '#1c1410', tag: 'Si Lincah', region: 'Bali' },
  { id: 'bimo', name: 'Bimo', skin: '#c48d63', shirt: '#262930', pants: '#1e2026', hair: '#1c1410', hat: '#c83e37', tag: 'Si Kuat', region: 'Minang' },
  { id: 'kiki', name: 'Kiki', skin: '#f59e0b', shirt: '#fffbeb', pants: '#78350f', hair: '#d97706', tag: 'Si Gesit', region: 'Sumatera' },
  { id: 'raka', name: 'Raka', skin: '#d8a47a', shirt: '#f8fafc', pants: '#3b2416', hair: '#2b1b12', hat: '#6b4226', tag: 'Si Cerdas', region: 'Yogyakarta' },
  { id: 'dayu', name: 'Dayu', skin: '#c89168', shirt: '#8c2d25', pants: '#3b1d1a', hair: '#1c1410', hat: '#b91c1c', tag: 'Si Pemberani', region: 'Nusa Tenggara' }
]
export const HERO_KEY = 'nq-runner-hero'
export const loadHero = (): Hero => {
  try { const id = localStorage.getItem(HERO_KEY); return HEROES.find(h => h.id === id) || HEROES[0] } catch { return HEROES[0] }
}
