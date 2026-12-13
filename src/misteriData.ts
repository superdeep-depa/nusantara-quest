export type TextSnippet = {
  text: string
  clue?: {
    id: string
    label: string
    connection: string
  }
}

export type DeductionOption = {
  id: string
  text: string
  isCorrect: boolean
  feedback: string
}

export type SceneCharacter = {
  id: string
  name: string
  role: string
  emoji: string
  xPercent: number
  yPercent: number
  accent: string
  dialogue: string
}

export type NusantaraSceneId =
  | 'pendopo_keraton_cirebon'
  | 'pelabuhan_sundakelapa'
  | 'pasar_terapung_banjarmasin'
  | 'kampung_tenun_songket_palembang'
  | 'hutan_pinus_dieng_wonosobo'
  | 'dermaga_phini_bulukumba'
  | 'balai_batik_lasem_rembang'
  | 'sawah_terasering_ubud_gianyar'
  | 'stasiun_lawang_sewu_semarang'
  | 'observatorium_bosscha_lembang'
  | 'benteng_fort_rotterdam_makassar'
  | 'rumah_gadang_nagari_bukittinggi'
  | 'pantai_lampuuk_aceh_besar'
  | 'taman_anggrek_purwodadi_pasuruan'
  | 'alun_alun_tugu_yogyakarta'
  | 'pelabuhan_labuan_bajo_manggarai_barat'
  | 'kampung_adat_wae_rebo_ntt'
  | 'danau_sentarum_kapuas_hulu'
  | 'kawasan_borobudur_magelang'
  | 'teluk_raja_ampat_papua_barat_daya'

export type MisteriCase = {
  id: string
  levelNo: number
  tier: 1 | 2 | 3 | 4
  location: string
  region: string
  sceneId: NusantaraSceneId
  artifactTitle: string
  badge: string
  snippets: TextSnippet[]
  characters: SceneCharacter[]
  witnessNotes: {
    speaker: string
    quote: string
  }[]
  relationHint: string
  panduTip: string
  options: DeductionOption[]
  conclusionSummary: string
}

export type MisteriLevel = {
  level: number
  title: string
  location: string
  casesCount: number
  lives: number
  seconds: number
  tiers: (1 | 2 | 3 | 4)[]
}

export const MISTERI_CASES: MisteriCase[] = [
  {
    id: 'lv01',
    levelNo: 1,
    tier: 1,
    location: 'Pendopo Keraton Cirebon',
    region: 'Jawa Barat',
    sceneId: 'pendopo_keraton_cirebon',
    artifactTitle: 'Naskah Mega Mendung',
    badge: 'Jejak Keraton · Lv.1',
    snippets: [
      { text: 'Pukul 08.15 WIB, ki juru tulis menaruh gulungan sketsa motif Mega Mendung di meja kayu jati pendopo dekat tiang ukir. ' },
      {
        text: 'Pukul 08.30, embun pagi yang tebal menyapu beranda pendopo dan angin timur mengibaskan tirai bambu. ',
        clue: { id: 'lv01-1', label: 'Embun & Angin Timur', connection: 'Udara lembap dan tiupan angin mengarah langsung ke meja di sisi pendopo.' }
      },
      {
        text: 'Saat ki juru tulis kembali pukul 08.45, ',
        clue: { id: 'lv01-2', label: 'Kembali Pukul 08.45', connection: 'Gulungan sketsa dibiarkan selama 15 menit saat embun beranda turun.' }
      },
      { text: 'ujung gulungan kertas tampak lembap merata tanpa bekas tinta tumpah.' }
    ],
    characters: [
      {
        id: 'c01-1',
        name: 'Ki Kartawijaya',
        role: 'Juru Tulis Pendopo',
        emoji: 'p',
        xPercent: 25,
        yPercent: 73,
        accent: '#2563eb',
        dialogue: 'Saya hanya mengambil kuas cadangan di sudut pendopo. Tidak ada tinta tumpah, tetapi ujung sketsa terasa lembap.'
      },
      {
        id: 'c01-2',
        name: 'Nyi Larasati',
        role: 'Abdi Dalem Pendopo',
        emoji: 'p',
        xPercent: 52,
        yPercent: 70,
        accent: '#059669',
        dialogue: 'Pagi ini embun di beranda keraton cukup pekat, dan tirai bambu baru diikat rapi sekitar pukul 08.40.'
      },
      {
        id: 'c01-3',
        name: 'Bagas',
        role: 'Pemagang Seni',
        emoji: 'p',
        xPercent: 77,
        yPercent: 74,
        accent: '#d97706',
        dialogue: 'Saya lewat beranda jam 08.35 dan melihat uap embun tertiup masuk ke meja kayu jati.'
      }
    ],
    witnessNotes: [
      { speaker: 'Nyi Larasati', quote: 'Tirai bambu baru diikat rapi sekitar pukul 08.40 setelah embun turun.' },
      { speaker: 'Bagas', quote: 'Uap embun pagi tertiup angin masuk ke sisi meja kayu jati.' }
    ],
    relationHint: 'Hubungkan letak sketsa di meja beranda terbuka dengan turunnya embun berangin sebelum pukul 08.40.',
    panduTip: 'Klik tokoh di Pendopo Keraton Cirebon untuk menyusun alur waktu kejadian.',
    options: [
      { id: 'o1', text: 'Ujung sketsa lembap karena embun pagi tertiup angin ke meja pendopo.', isCorrect: true, feedback: 'Tepat! Embun dan angin di beranda membasahi ujung gulungan sebelum tirai diikat.' },
      { id: 'o2', text: 'Botol tinta hitam pecah dan membasahi seluruh naskah.', isCorrect: false, feedback: 'Ki Kartawijaya memastikan tidak ada bekas tinta tumpah pada sketsa.' },
      { id: 'o3', text: 'Sketsa sudah basah kuyup sejak malam hari di dalam peti tertutup.', isCorrect: false, feedback: 'Naskah baru diletakkan pukul 08.15 dan terpapar embun beranda setelahnya.' }
    ],
    conclusionSummary: 'Ujung naskah Mega Mendung menjadi lembap karena embun pagi yang terbawa angin ke meja pendopo sebelum pukul 08.40.'
  },
  {
    id: 'lv02',
    levelNo: 2,
    tier: 1,
    location: 'Pelabuhan Sunda Kelapa',
    region: 'DKI Jakarta',
    sceneId: 'pelabuhan_sundakelapa',
    artifactTitle: 'Jadwal Kapal Layar',
    badge: 'Jejak Bahari · Lv.2',
    snippets: [
      { text: 'Kapal pinisi logistik di Sunda Kelapa hanya keluar dermaga saat pasang laut mencapai minimal 1,4 meter. ' },
      {
        text: 'Catatan pasang hari ini menunjukkan puncak pasang terjadi pukul 06.30 (1,8 m) dan pukul 18.30 (1,9 m), ',
        clue: { id: 'lv02-1', label: 'Puncak Pasang 1,8–1,9 m', connection: 'Hanya sekitar pukul 06.30 dan 18.30 ketinggian air melebihi 1,4 meter.' }
      },
      {
        text: 'sedangkan pukul 11.00 air surut hingga 0,5 meter. ',
        clue: { id: 'lv02-2', label: 'Surut Siang 0,5 m', connection: 'Ketinggian 0,5 meter berada jauh di bawah syarat aman 1,4 meter.' }
      },
      { text: 'Rizal tiba di dermaga membawa karung rempah tepat pukul 11.15 WIB.' }
    ],
    characters: [
      {
        id: 'c02-1',
        name: 'Rizal',
        role: 'Pengirim Rempah',
        emoji: 'p',
        xPercent: 26,
        yPercent: 74,
        accent: '#0284c7',
        dialogue: 'Karung rempah sudah siap di dermaga sejak jam 11.15. Apakah kapal bisa langsung berangkat?'
      },
      {
        id: 'c02-2',
        name: 'Pak Darman',
        role: 'Syahbandar Dermaga',
        emoji: 'p',
        xPercent: 53,
        yPercent: 70,
        accent: '#0f766e',
        dialogue: 'Belum bisa, nak. Lunas kapal butuh kedalaman minimal 1,4 meter; pasang sore baru naik lagi sekitar 18.30.'
      },
      {
        id: 'c02-3',
        name: 'Tari',
        role: 'Pencatat Pasang',
        emoji: 'p',
        xPercent: 78,
        yPercent: 74,
        accent: '#ea580c',
        dialogue: 'Papan ukur di tiang dermaga baru menunjukkan 0,5 meter saat siang hari.'
      }
    ],
    witnessNotes: [
      { speaker: 'Pak Darman', quote: 'Keberangkatan wajib menunggu air di atas 1,4 meter demi keselamatan pelayaran.' },
      { speaker: 'Tari', quote: 'Siang hari ketinggian air hanya 0,5 meter.' }
    ],
    relationHint: 'Bandingkan kedatangan Rizal pukul 11.15 dengan tabel pasang surut di dermaga.',
    panduTip: 'Perhatikan syarat minimal kedalaman air dan jam pasang berikutnya.',
    options: [
      { id: 'o1', text: 'Rizal perlu menunggu hingga jadwal pasang sore menjelang pukul 18.30 WIB.', isCorrect: true, feedback: 'Benar! Pada siang hari air surut (0,5 m), sehingga kapal baru layak berlayar saat pasang sore.' },
      { id: 'o2', text: 'Kapal langsung berangkat pukul 11.30 WIB meski air surut.', isCorrect: false, feedback: 'Air 0,5 meter berada di bawah batas aman 1,4 meter.' },
      { id: 'o3', text: 'Kapal tidak pernah berlayar pada sore atau malam hari.', isCorrect: false, feedback: 'Jadwal pasang tertinggi kedua justru terjadi sekitar pukul 18.30 WIB.' }
    ],
    conclusionSummary: 'Karena air laut sedang surut (0,5 m) saat Rizal tiba siang hari, keberangkatan menunggu pasang berikutnya sekitar pukul 18.30 WIB.'
  },
  {
    id: 'lv03',
    levelNo: 3,
    tier: 1,
    location: 'Pasar Terapung Banjarmasin',
    region: 'Kalimantan Selatan',
    sceneId: 'pasar_terapung_banjarmasin',
    artifactTitle: 'Jukung Buah & Gula',
    badge: 'Jejak Sungai · Lv.3',
    snippets: [
      { text: 'Pedagang jukung di sungai menyiapkan keranjang jeruk manis dan gula merah untuk pembeli pagi. ' },
      {
        text: 'Udin berjanji menjaga alas jukungnya tetap kering agar karung gula tidak menggumpal. ',
        clue: { id: 'lv03-1', label: 'Karung Gula & Alas Jukung', connection: 'Gula mudah lembap dan menggumpal jika terkena cipratan air sungai.' }
      },
      {
        text: 'Namun saat merapat di dermaga pasar, bagian bawah karung gula Udin tampak basah dan menggumpal akibat cipratan air jukung yang melaju kencang.',
        clue: { id: 'lv03-2', label: 'Cipratan Air Jukung', connection: 'Cipratan air sungai mengenai bagian bawah karung saat jukung melaju.' }
      }
    ],
    characters: [
      {
        id: 'c03-1',
        name: 'Udin',
        role: 'Pedagang Jukung',
        emoji: 'p',
        xPercent: 25,
        yPercent: 74,
        accent: '#16a34a',
        dialogue: 'Tadi ada perahu melintas kencang di tikungan sungai, cipratannya sempat naik ke bagian bawah karungku.'
      },
      {
        id: 'c03-2',
        name: 'Acil Halimah',
        role: 'Pedagang Seberang',
        emoji: 'p',
        xPercent: 53,
        yPercent: 70,
        accent: '#7c3aed',
        dialogue: 'Saya melihat karung gula Udin diletakkan agak ke tepi papan jukung sebelum perahu lewat.'
      },
      {
        id: 'c03-3',
        name: 'Budi',
        role: 'Pembeli Pasar',
        emoji: 'p',
        xPercent: 78,
        yPercent: 74,
        accent: '#0284c7',
        dialogue: 'Saat tiba di titik kumpul pasar, bagian dasar karungnya memang sudah basah dan menggumpal.'
      }
    ],
    witnessNotes: [
      { speaker: 'Acil Halimah', quote: 'Karung gula sempat diletakkan dekat tepi jukung saat perahu melintas.' },
      { speaker: 'Budi', quote: 'Bagian bawah karung gula sudah basah dan menggumpal ketika merapat.' }
    ],
    relationHint: 'Hubungkan posisi karung gula di tepi jukung dengan cipratan air sungai saat perahu melintas.',
    panduTip: 'Bukti fisik pada karung gula menjelaskan apa yang terjadi di sungai.',
    options: [
      { id: 'o1', text: 'Bagian bawah karung gula terkena cipratan air sungai saat jukung melintas.', isCorrect: true, feedback: 'Tepat! Cipratan air sungai membuat bagian bawah karung basah dan menggumpal.' },
      { id: 'o2', text: 'Karung gula terjatuh ke dasar sungai dan hilang terbawa arus.', isCorrect: false, feedback: 'Karung gula tetap berada di jukung dan tiba di pasar dengan bagian bawah basah.' },
      { id: 'o3', text: 'Pasar terapung tutup total sepanjang pagi.', isCorrect: false, feedback: 'Aktivitas jual beli jukung berlangsung pagi hari di sungai.' }
    ],
    conclusionSummary: 'Karung gula Udin menggumpal di bagian bawah karena terkena cipratan air sungai ketika jukung melaju di jalur air.'
  },
  {
    id: 'lv04',
    levelNo: 4,
    tier: 1,
    location: 'Kampung Tenun Songket Palembang',
    region: 'Sumatra Selatan',
    sceneId: 'kampung_tenun_songket_palembang',
    artifactTitle: 'Benang Emas Alat Tenun',
    badge: 'Jejak Tenun · Lv.4',
    snippets: [
      { text: 'Tiga gulungan benang tenun diletakkan di meja kayu dekat alat tenun songket. ' },
      {
        text: 'Gulungan A terasa dingin saat disentuh dan berembun tipis di bagian luar wadahnya, ',
        clue: { id: 'lv04-1', label: 'Wadah A Berembun Dingin', connection: 'Embun luar muncul karena suhu di dalam wadah A lebih dingin dari udara sekitar.' }
      },
      {
        text: 'Gulungan B bersuhu biasa tanpa embun maupun uap, ',
        clue: { id: 'lv04-2', label: 'Wadah B Suhu Normal', connection: 'Tidak ada embun maupun uap menandakan suhunya setara dengan suhu ruangan.' }
      },
      { text: 'sementara penutup plastik di atas Wadah C dipenuhi titik uap hangat di sisi dalamnya.' }
    ],
    characters: [
      {
        id: 'c04-1',
        name: 'Kak Melati',
        role: 'Penyarung Benang',
        emoji: 'p',
        xPercent: 28,
        yPercent: 73,
        accent: '#0d9488',
        dialogue: 'Ada wadah berpendingin es, wadah air hangat untuk merendam serat, dan wadah suhu ruang. Labelnya terlepas!'
      },
      {
        id: 'c04-2',
        name: 'Bang Reza',
        role: 'Perajin Songket',
        emoji: 'p',
        xPercent: 70,
        yPercent: 72,
        accent: '#4f46e5',
        dialogue: 'Coba perhatikan letak titik airnya: di dinding luar wadah atau di balik tutup atasnya.'
      }
    ],
    witnessNotes: [
      { speaker: 'Kak Melati', quote: 'Tersedia wadah bersuhu dingin, wadah hangat, dan wadah suhu ruang.' },
      { speaker: 'Bang Reza', quote: 'Label nama wadah terlepas sebelum dicatat.' }
    ],
    relationHint: 'Bandingkan embun di dinding luar Wadah A dengan uap di balik tutup Wadah C.',
    panduTip: 'Perbedaan suhu memunculkan tanda fisik yang berbeda pada tiap wadah.',
    options: [
      { id: 'o1', text: 'Wadah A bersuhu dingin, Wadah B suhu ruang, dan Wadah C bersuhu hangat.', isCorrect: true, feedback: 'Tepat! Udara lembap mengembun di luar wadah dingin (A) dan menguap ke tutup pada wadah hangat (C).' },
      { id: 'o2', text: 'Ketiga wadah berisi air mendidih yang mengeluarkan uap panas.', isCorrect: false, feedback: 'Wadah A dingin dan Wadah B netral tanpa uap.' },
      { id: 'o3', text: 'Wadah C berisi es batu yang membeku.', isCorrect: false, feedback: 'Titik uap di balik tutup menunjukkan suhu yang lebih hangat.' }
    ],
    conclusionSummary: 'Berdasarkan tanda embun luar dan uap tutup, Wadah A bersuhu dingin, Wadah B suhu ruang, dan Wadah C bersuhu hangat.'
  },
  {
    id: 'lv05',
    levelNo: 5,
    tier: 2,
    location: 'Hutan Pinus Dieng Wonosobo',
    region: 'Jawa Tengah',
    sceneId: 'hutan_pinus_dieng_wonosobo',
    artifactTitle: 'Lencana Pos Pendakian',
    badge: 'Jejak Dataran Tinggi · Lv.5',
    snippets: [
      { text: 'Pos Pantau Hutan Pinus Dieng hanya dapat diakses menggunakan kartu petugas resmi. ' },
      {
        text: 'Buku catatan mencatat kartu milik Pak Salim digunakan pukul 09.10 WIB, ',
        clue: { id: 'lv05-1', label: 'Kartu Dipakai 09.10', connection: 'Kartu akses Pak Salim tercatat masuk ke pos pukul 09.10.' }
      },
      {
        text: 'padahal sejak pukul 08.00 hingga 11.00 WIB Pak Salim sedang memimpin pelatihan konservasi di kota kabupaten. ',
        clue: { id: 'lv05-2', label: 'Tugas di Kota Kabupaten', connection: 'Pak Salim berada di luar kawasan hutan pinus pada jam tersebut.' }
      },
      { text: 'Di meja loket pos, amplop penyimpanan kartu cadangan tampak sudah terbuka.' }
    ],
    characters: [
      {
        id: 'c05-1',
        name: 'Pak Salim',
        role: 'Koordinator Hutan',
        emoji: 'p',
        xPercent: 27,
        yPercent: 73,
        accent: '#b45309',
        dialogue: 'Pagi itu saya bertugas di kota kabupaten sampai jam 11.00, kartu cadangan saya titipkan di amplop meja pos.'
      },
      {
        id: 'c05-2',
        name: 'Wulan',
        role: 'Petugas Loket',
        emoji: 'p',
        xPercent: 69,
        yPercent: 72,
        accent: '#9333ea',
        dialogue: 'Sekitar pukul 09.00 loket sempat kosong beberapa menit saat pergantian tugas; setelahnya amplop sudah terbuka.'
      }
    ],
    witnessNotes: [
      { speaker: 'Pak Salim', quote: 'Kartu cadangan disimpan dalam amplop di meja pos sebelum berangkat tugas.' },
      { speaker: 'Wulan', quote: 'Loket kosong sebentar sekitar pukul 09.00 saat pergantian petugas.' }
    ],
    relationHint: 'Hubungkan alibi Pak Salim di luar kota dengan amplop kartu yang terbuka saat loket kosong.',
    panduTip: 'Bandingkan waktu petugas berada di tempat lain dengan waktu kartu terekam.',
    options: [
      { id: 'o1', text: 'Seseorang mengambil kartu cadangan Pak Salim dari meja loket saat pos kosong.', isCorrect: true, feedback: 'Tepat! Amplop terbuka saat loket kosong menjelang pukul 09.10 menjelaskan pemakaian kartu.' },
      { id: 'o2', text: 'Pak Salim membuka pos sendiri sambil memberi pelatihan di kabupaten.', isCorrect: false, feedback: 'Pak Salim berada di kota kabupaten dari pukul 08.00 hingga 11.00.' },
      { id: 'o3', text: 'Pintu pos terbuka akibat angin kencang tanpa kartu.', isCorrect: false, feedback: 'Catatan akses menunjukkan kartu milik Pak Salim digunakan.' }
    ],
    conclusionSummary: 'Kartu cadangan Pak Salim diambil dari amplop di meja loket ketika pos kosong sekitar pukul 09.00 WIB.'
  },
  {
    id: 'lv06',
    levelNo: 6,
    tier: 2,
    location: 'Dermaga Phinisi Bulukumba',
    region: 'Sulawesi Selatan',
    sceneId: 'dermaga_phini_bulukumba',
    artifactTitle: 'Papan Kayu Galangan',
    badge: 'Jejak Galangan · Lv.6',
    snippets: [
      { text: 'Di galangan kapal Bulukumba, potongan kayu ulin disusun di atas rak kering sebelum dipasang pada lambung. ' },
      {
        text: 'Siang hari angin laut bertiup kencang membawa percikan ombak ke tepi landasan galangan. ',
        clue: { id: 'lv06-1', label: 'Percikan Ombak di Landasan', connection: 'Ombak dan angin laut menjangkau bagian tepi landasan kayu.' }
      },
      {
        text: 'Kayu di baris terluar menjadi basah sehingga tukang memindahkannya ke tempat teduh yang beratap.',
        clue: { id: 'lv06-2', label: 'Dipindah ke Area Beratap', connection: 'Pemindahan ke bawah atap dilakukan agar kayu terlindungi dari percikan air.' }
      }
    ],
    characters: [
      {
        id: 'c06-1',
        name: 'Daeng Mansyur',
        role: 'Tukang Kapal',
        emoji: 'p',
        xPercent: 27,
        yPercent: 73,
        accent: '#0369a1',
        dialogue: 'Kayu yang kena percikan ombak kami geser dulu ke bawah atap supaya cepat kering sebelum dipahat.'
      },
      {
        id: 'c06-2',
        name: 'Indah',
        role: 'Pencatat Material',
        emoji: 'p',
        xPercent: 69,
        yPercent: 72,
        accent: '#0f766e',
        dialogue: 'Baris paling luar memang paling dekat dengan batas air saat pasang naik.'
      }
    ],
    witnessNotes: [
      { speaker: 'Daeng Mansyur', quote: 'Kayu dipindahkan ke bawah atap agar tidak terus terkena percikan air.' },
      { speaker: 'Indah', quote: 'Baris terluar berada paling dekat dengan tepi landasan.' }
    ],
    relationHint: 'Kaitkan posisi baris kayu terluar dengan alasan pemindahan ke bawah atap.',
    panduTip: 'Cari tindakan pencegahan yang dilakukan tokoh berdasarkan kondisi lingkungan.',
    options: [
      { id: 'o1', text: 'Kayu dipindahkan ke area beratap agar terlindung dari percikan air di tepi galangan.', isCorrect: true, feedback: 'Tepat! Perlindungan di bawah atap mencegah kayu terus basah oleh percikan air.' },
      { id: 'o2', text: 'Kayu dipindahkan karena terbakar api las kapal.', isCorrect: false, feedback: 'Tidak ada peristiwa kebakaran; penyebabnya adalah percikan air di tepi landasan.' },
      { id: 'o3', text: 'Kayu dibuang ke laut karena sudah lapuk seluruhnya.', isCorrect: false, feedback: 'Kayu masih digunakan dan dipindahkan ke tempat teduh.' }
    ],
    conclusionSummary: 'Potongan kayu dipindahkan ke bawah atap galangan untuk melindunginya dari percikan air di bagian tepi.'
  },
  {
    id: 'lv07',
    levelNo: 7,
    tier: 2,
    location: 'Balai Batik Lasem Rembang',
    region: 'Jawa Tengah',
    sceneId: 'balai_batik_lasem_rembang',
    artifactTitle: 'Malam & Pewarna Alami',
    badge: 'Jejak Batik · Lv.7',
    snippets: [
      { text: 'Di balai batik Lasem, kain mori bermotif kawung dan sekar jagad dijemur setelah proses pewarnaan. ' },
      {
        text: 'Kain yang baru dicelup pewarna merah mengkudu diletakkan di sisi jemuran yang terkena sinar matahari penuh. ',
        clue: { id: 'lv07-1', label: 'Sisi Matahari Penuh', connection: 'Paparan panas matahari mempercepat pengeringan kain batik.' }
      },
      {
        text: 'Sementara kain di sisi terhalang dinding baru kering jauh lebih lama.',
        clue: { id: 'lv07-2', label: 'Sisi Terhalang Dinding', connection: 'Bayangan dinding mengurangi panas langsung pada kain.' }
      }
    ],
    characters: [
      {
        id: 'c07-1',
        name: 'Bu Lastri',
        role: 'Pembatik Senior',
        emoji: 'p',
        xPercent: 27,
        yPercent: 73,
        accent: '#db2777',
        dialogue: 'Kain di dekat dinding memang lebih lama kering karena tertutup bayangan tembok balai.'
      },
      {
        id: 'c07-2',
        name: 'Galih',
        role: 'Asisten Balai',
        emoji: 'p',
        xPercent: 69,
        yPercent: 72,
        accent: '#2563eb',
        dialogue: 'Bagian yang kena sinar matahari langsung jauh lebih cepat kering.'
      }
    ],
    witnessNotes: [
      { speaker: 'Bu Lastri', quote: 'Bayangan dinding membuat kain di sisi tersebut lebih lambat kering.' },
      { speaker: 'Galih', quote: 'Sisi yang terkena matahari langsung lebih cepat kering.' }
    ],
    relationHint: 'Bandingkan kecepatan kering kain di area terkena sinar matahari dengan area berbayang dinding.',
    panduTip: 'Perbedaan lingkungan di tiap sisi jemuran memengaruhi hasil pengamatan.',
    options: [
      { id: 'o1', text: 'Perbedaan waktu kering dipengaruhi oleh paparan sinar matahari versus bayangan dinding.', isCorrect: true, feedback: 'Tepat! Sinar matahari mempercepat pengeringan dibanding area yang terhalang dinding.' },
      { id: 'o2', text: 'Kain di sisi dinding sudah kering sejak malam sebelumnya.', isCorrect: false, feedback: 'Kain tersebut justru lebih lama kering karena terhalang bayangan dinding.' },
      { id: 'o3', text: 'Pewarna alami membuat kain tidak bisa kering selamanya.', isCorrect: false, feedback: 'Kain tetap mengering, hanya kecepatannya berbeda sesuai posisi.' }
    ],
    conclusionSummary: 'Kain di sisi yang terkena matahari langsung lebih cepat kering dibandingkan kain yang terhalang bayangan dinding.'
  },
  {
    id: 'lv08',
    levelNo: 8,
    tier: 2,
    location: 'Sawah Terasering Ubud Gianyar',
    region: 'Bali',
    sceneId: 'sawah_terasering_ubud_gianyar',
    artifactTitle: 'Saluran Subak Petak Atas',
    badge: 'Jejak Subak · Lv.8',
    snippets: [
      { text: 'Sistem irigasi subak mengalirkan air dari petak sawah terasering bagian atas menuju petak di bawahnya. ' },
      {
        text: 'Pagi ini pintu air di petak atas ditutup sementara untuk perbaikan pematang. ',
        clue: { id: 'lv08-1', label: 'Pintu Air Petak Atas Ditutup', connection: 'Aliran air menuju petak bawah terhenti sementara saat pintu ditutup.' }
      },
      {
        text: 'Akibatnya, debit air di petak sawah bawah menurun hingga perbaikan selesai.',
        clue: { id: 'lv08-2', label: 'Debit Petak Bawah Menurun', connection: 'Pasokan air petak bawah bergantung pada aliran dari petak atas.' }
      }
    ],
    characters: [
      {
        id: 'c08-1',
        name: 'Pak Wayan',
        role: 'Pekaseh Subak',
        emoji: 'p',
        xPercent: 27,
        yPercent: 73,
        accent: '#15803d',
        dialogue: 'Pintu air di atas kami tutup sebentar merapikan pematang; setelah dibuka lagi, air mengalir normal ke bawah.'
      },
      {
        id: 'c08-2',
        name: 'Kadek',
        role: 'Petani Sawah',
        emoji: 'p',
        xPercent: 69,
        yPercent: 72,
        accent: '#d97706',
        dialogue: 'Di petak bawah memang aliran airnya mengecil selama pintu atas ditutup.'
      }
    ],
    witnessNotes: [
      { speaker: 'Pak Wayan', quote: 'Pintu air petak atas ditutup sementara untuk memperbaiki pematang.' },
      { speaker: 'Kadek', quote: 'Air di petak bawah berkurang saat pintu atas ditutup.' }
    ],
    relationHint: 'Hubungkan penutupan pintu air di petak atas dengan berkurangnya air di petak bawah.',
    panduTip: 'Pada sistem berundak, perubahan di bagian atas berdampak pada bagian bawah.',
    options: [
      { id: 'o1', text: 'Debit air di petak bawah menurun karena aliran dari petak atas ditutup sementara.', isCorrect: true, feedback: 'Benar! Menutup pintu air petak atas menghentikan sementara pasokan air ke petak bawah.' },
      { id: 'o2', text: 'Petak sawah di bagian atas mengering karena banjir besar.', isCorrect: false, feedback: 'Petak atas ditutup sementara untuk perbaikan pematang, bukan karena banjir.' },
      { id: 'o3', text: 'Air sawah mengalir dari petak bawah ke puncak bukit.', isCorrect: false, feedback: 'Aliran air terasering mengalir dari petak atas ke petak bawah.' }
    ],
    conclusionSummary: 'Menurunnya air di petak sawah bawah disebabkan oleh penutupan sementara pintu air di petak atas saat perbaikan pematang.'
  },
  {
    id: 'lv09',
    levelNo: 9,
    tier: 3,
    location: 'Stasiun Lawang Sewu Semarang',
    region: 'Jawa Tengah',
    sceneId: 'stasiun_lawang_sewu_semarang',
    artifactTitle: 'Tiket & Peron Jalur',
    badge: 'Jejak Jalur · Lv.9',
    snippets: [
      { text: 'Tiga pengunjung—Ayu, Bagus, dan Citra—berada di area peron bersejarah dengan tas selempang berbeda. ' },
      {
        text: 'Tas Ayu memiliki pin kereta api, sedangkan tas Citra polos tanpa pin maupun gantungan. ',
        clue: { id: 'lv09-1', label: 'Ciri Tas Ayu & Citra', connection: 'Tas Ayu memakai pin kereta; tas Citra polos tanpa atribut.' }
      },
      {
        text: 'Saat menuju pintu keluar peron, Bagus membawa tas yang memiliki gantungan kunci kompas.',
        clue: { id: 'lv09-2', label: 'Tas Bagus Berkompas', connection: 'Tas bergantungan kompas milik Bagus karena dua tas lain cirinya sudah jelas.' }
      }
    ],
    characters: [
      {
        id: 'c09-1',
        name: 'Ayu',
        role: 'Wisatawan Sejarah',
        emoji: 'p',
        xPercent: 24,
        yPercent: 74,
        accent: '#db2777',
        dialogue: 'Tasku masih terpasang pin kereta api saat kami bersiap pulang.'
      },
      {
        id: 'c09-2',
        name: 'Bagus',
        role: 'Pemandu Foto',
        emoji: 'p',
        xPercent: 52,
        yPercent: 70,
        accent: '#2563eb',
        dialogue: 'Aku memegang tasku sendiri yang ada gantungan kompasnya.'
      },
      {
        id: 'c09-3',
        name: 'Citra',
        role: 'Pengunjung',
        emoji: 'p',
        xPercent: 78,
        yPercent: 74,
        accent: '#475569',
        dialogue: 'Tasku polos saja tanpa pin atau gantungan apa pun.'
      }
    ],
    witnessNotes: [
      { speaker: 'Ayu', quote: 'Tas dengan pin kereta tetap bersamaku.' },
      { speaker: 'Citra', quote: 'Tasku polos tanpa pin maupun gantungan.' }
    ],
    relationHint: 'Cocokkan ciri tiap tas dengan pemiliknya menggunakan proses eliminasi.',
    panduTip: 'Jika dua ciri sudah pasti milik tokoh tertentu, ciri sisanya milik tokoh ketiga.',
    options: [
      { id: 'o1', text: 'Masing-masing memegang tasnya sendiri: Ayu (pin kereta), Bagus (kompas), Citra (polos).', isCorrect: true, feedback: 'Tepat! Setiap ciri tas sesuai dengan keterangan masing-masing tokoh.' },
      { id: 'o2', text: 'Bagus membawa tas polos milik Citra secara tertukar.', isCorrect: false, feedback: 'Bagus membawa tas bergantungan kompas, sedangkan tas Citra polos.' },
      { id: 'o3', text: 'Ayu kehilangan tasnya di tengah peron.', isCorrect: false, feedback: 'Ayu memastikan tas berpin kereta tetap bersamanya.' }
    ],
    conclusionSummary: 'Tidak ada tas yang tertukar; Ayu membawa tas berpin kereta, Bagus bergantungan kompas, dan Citra tas polos.'
  },
  {
    id: 'lv10',
    levelNo: 10,
    tier: 3,
    location: 'Observatorium Bosscha Lembang',
    region: 'Jawa Barat',
    sceneId: 'observatorium_bosscha_lembang',
    artifactTitle: 'Log Kubah & Kelembapan',
    badge: 'Jejak Langit · Lv.10',
    snippets: [
      { text: 'Pengamatan langit malam dijadwalkan pukul 21.00 WIB dengan syarat cuaca cerah dan kelembapan terkendali. ' },
      {
        text: 'Pada pukul 20.35, kabut tebal menyelimuti bukit dan kelembapan udara mencapai 96%. ',
        clue: { id: 'lv10-1', label: 'Kabut & Kelembapan 96%', connection: 'Kelembapan tinggi dan kabut tebal menghalangi pengamatan optik.' }
      },
      {
        text: 'Keesokan harinya, catatan menunjukkan penutup teleskop tetap tertutup semalam.',
        clue: { id: 'lv10-2', label: 'Penutup Teleskop Tertutup', connection: 'Lensa tidak dibuka demi mencegah embun/jamur pada optik.' }
      }
    ],
    characters: [
      {
        id: 'c10-1',
        name: 'Mas Dimas',
        role: 'Teknisi Optik',
        emoji: 'p',
        xPercent: 28,
        yPercent: 73,
        accent: '#6366f1',
        dialogue: 'Saat kelembapan sangat tinggi di atas 90%, membuka optik berisiko memicu embun dan jamur pada lensa.'
      },
      {
        id: 'c10-2',
        name: 'Pak Dani',
        role: 'Penjaga Kubah',
        emoji: 'p',
        xPercent: 70,
        yPercent: 72,
        accent: '#0891b2',
        dialogue: 'Kabut turun pekat sejak malam hari sehingga sesi pengamatan dihentikan lebih awal.'
      }
    ],
    witnessNotes: [
      { speaker: 'Mas Dimas', quote: 'Kelembapan tinggi berbahaya bagi permukaan lensa teleskop jika dibuka.' },
      { speaker: 'Pak Dani', quote: 'Kabut tebal menutupi area kubah sejak malam.' }
    ],
    relationHint: 'Hubungkan kelembapan 96% dan kabut tebal dengan keputusan menjaga lensa tetap tertutup.',
    panduTip: 'Keselamatan alat optik menjadi pertimbangan utama saat cuaca berkabut lembap.',
    options: [
      { id: 'o1', text: 'Pengamatan ditunda/dihentikan karena kabut tebal dan kelembapan tinggi berisiko pada lensa.', isCorrect: true, feedback: 'Tepat! Kelembapan 96% dan kabut membuat lensa tetap ditutup demi keamanan alat.' },
      { id: 'o2', text: 'Teleskop dibuka penuh sepanjang malam di tengah kabut pekat.', isCorrect: false, feedback: 'Catatan menunjukkan penutup teleskop tetap tertutup semalam.' },
      { id: 'o3', text: 'Langit malam sangat cerah tanpa awan maupun kabut sama sekali.', isCorrect: false, feedback: 'Teks mencatat kabut tebal dan kelembapan 96%.' }
    ],
    conclusionSummary: 'Pengamatan tidak dijalankan optimal karena kabut tebal dan kelembapan udara mencapai 96%.'
  },
  {
    id: 'lv11',
    levelNo: 11,
    tier: 3,
    location: 'Benteng Fort Rotterdam Makassar',
    region: 'Sulawesi Selatan',
    sceneId: 'benteng_fort_rotterdam_makassar',
    artifactTitle: 'Peta Bastion & Angin',
    badge: 'Jejak Benteng · Lv.11',
    snippets: [
      { text: 'Pameran mini diorama bahari digelar di halaman dalam Benteng Fort Rotterdam pada sore hari. ' },
      {
        text: 'Panitia meletakkan lembar brosur tipis di meja tanpa pemberat saat angin kencang bertiup dari arah laut. ',
        clue: { id: 'lv11-1', label: 'Brosur Tanpa Pemberat', connection: 'Lembaran ringan mudah terangkat tiupan angin kencang.' }
      },
      {
        text: 'Beberapa brosur beterbangan ke sisi halaman sehingga panitia menindihnya dengan batu hias.',
        clue: { id: 'lv11-2', label: 'Ditindih Batu Hias', connection: 'Batu hias dipakai sebagai pemberat agar brosur tidak terbang lagi.' }
      }
    ],
    characters: [
      {
        id: 'c11-1',
        name: 'Kak Nanda',
        role: 'Panitia Pameran',
        emoji: 'p',
        xPercent: 27,
        yPercent: 73,
        accent: '#0284c7',
        dialogue: 'Setelah beberapa lembar tertiup angin, kami menaruh batu kecil sebagai pemberat di atas tumpukan brosur.'
      },
      {
        id: 'c11-2',
        name: 'Irwan',
        role: 'Relawan Budaya',
        emoji: 'p',
        xPercent: 69,
        yPercent: 72,
        accent: '#ea580c',
        dialogue: 'Angin sore di halaman benteng cukup kencang, jadi pemberat sangat membantu.'
      }
    ],
    witnessNotes: [
      { speaker: 'Kak Nanda', quote: 'Batu hias diletakkan sebagai pemberat agar brosur tidak beterbangan.' },
      { speaker: 'Irwan', quote: 'Angin sore bertiup cukup kencang di halaman terbuka.' }
    ],
    relationHint: 'Kaitkan angin kencang di halaman terbuka dengan penggunaan batu hias pada brosur.',
    panduTip: 'Perhatikan solusi praktis yang dipilih tokoh untuk mengatasi gangguan angin.',
    options: [
      { id: 'o1', text: 'Batu hias digunakan sebagai pemberat agar brosur tidak beterbangan tertiup angin.', isCorrect: true, feedback: 'Tepat! Pemberat menjaga brosur tetap di tempatnya meski angin bertiup.' },
      { id: 'o2', text: 'Brosur dibakar karena salah cetak tahun.', isCorrect: false, feedback: 'Tidak ada pembakaran; brosur diberi pemberat agar tidak terbang.' },
      { id: 'o3', text: 'Angin sama sekali tidak bertiup sepanjang sore di benteng.', isCorrect: false, feedback: 'Teks mencatat angin kencang bertiup dari arah laut.' }
    ],
    conclusionSummary: 'Panitia menindih brosur dengan batu hias agar tidak beterbangan akibat angin sore di halaman benteng.'
  },
  {
    id: 'lv12',
    levelNo: 12,
    tier: 3,
    location: 'Rumah Gadang Nagari Bukittinggi',
    region: 'Sumatra Barat',
    sceneId: 'rumah_gadang_nagari_bukittinggi',
    artifactTitle: 'Ukiran Rangkiang & Gabah',
    badge: 'Jejak Minangkabau · Lv.12',
    snippets: [
      { text: 'Di halaman Rumah Gadang, rangkiang tempat menyimpan hasil panen memiliki kolong terbuka dengan ventilasi udara yang baik. ' },
      {
        text: 'Gabah yang baru dijemur dipastikan benar-benar kering sebelum dimasukkan ke dalam lumbung. ',
        clue: { id: 'lv12-1', label: 'Gabah Sudah Kering', connection: 'Kadar air yang rendah mencegah gabah mudah lembap di penyimpanan.' }
      },
      {
        text: 'Sementara karung yang sempat terkena rintik hujan dijemur ulang terlebih dahulu.',
        clue: { id: 'lv12-2', label: 'Dijemur Ulang Jika Lembap', connection: 'Karung basah tidak langsung disimpan agar tidak memicu kerusakan.' }
      }
    ],
    characters: [
      {
        id: 'c12-1',
        name: 'Mak Uniang',
        role: 'Penjaga Lumbung',
        emoji: 'p',
        xPercent: 27,
        yPercent: 73,
        accent: '#b45309',
        dialogue: 'Kalau karung sempat kena rintik hujan, kami jemur dulu sampai kering sebelum masuk rangkiang.'
      },
      {
        id: 'c12-2',
        name: 'Fajar',
        role: 'Warga Nagari',
        emoji: 'p',
        xPercent: 69,
        yPercent: 72,
        accent: '#16a34a',
        dialogue: 'Sirkulasi udara di bawah kolong dan ventilasi rangkiang membantu menjaga kondisi tetap kering.'
      }
    ],
    witnessNotes: [
      { speaker: 'Mak Uniang', quote: 'Karung yang kena rintik hujan dijemur ulang sebelum disimpan.' },
      { speaker: 'Fajar', quote: 'Ventilasi rangkiang mendukung sirkulasi udara yang baik.' }
    ],
    relationHint: 'Hubungkan kebiasaan menjemur ulang karung lembap dengan tujuan menjaga kualitas simpanan.',
    panduTip: 'Simpulkan alasan di balik prosedur penyimpanan yang dijelaskan tokoh.',
    options: [
      { id: 'o1', text: 'Karung yang terkena rintik hujan dijemur ulang agar tetap kering saat disimpan.', isCorrect: true, feedback: 'Tepat! Menjemur ulang mencegah kelembapan masuk ke tempat penyimpanan.' },
      { id: 'o2', text: 'Gabah basah langsung ditumpuk rapat tanpa dikeringkan.', isCorrect: false, feedback: 'Teks justru menjelaskan karung terkena rintik dijemur ulang terlebih dahulu.' },
      { id: 'o3', text: 'Rumah Gadang tidak memiliki tempat penyimpanan hasil panen.', isCorrect: false, feedback: 'Rangkiang berfungsi sebagai lumbung penyimpanan hasil panen.' }
    ],
    conclusionSummary: 'Karung yang sempat terkena rintik hujan dijemur ulang agar kondisinya kering sebelum disimpan di rangkiang.'
  },
  {
    id: 'lv13',
    levelNo: 13,
    tier: 3,
    location: 'Pantai Lampuuk Aceh Besar',
    region: 'Aceh',
    sceneId: 'pantai_lampuuk_aceh_besar',
    artifactTitle: 'Jejak Pasang Surut & Cemara',
    badge: 'Jejak Pesisir · Lv.13',
    snippets: [
      { text: 'Di kawasan Pantai Lampuuk, barisan pohon cemara laut tumbuh di bagian daratan yang lebih tinggi dari garis ombak normal. ' },
      {
        text: 'Saat ombak sore membesar, air mencapai batas pasir basah di bawah garis cemara tanpa merendam barisan pohon tersebut. ',
        clue: { id: 'lv13-1', label: 'Batas Pasir Basah vs Cemara', connection: 'Posisi cemara berada di atas jangkauan ombak sore tersebut.' }
      },
      {
        text: 'Pengunjung diminta tidak memasang tikar terlalu dekat dengan bibir air saat ombak naik.',
        clue: { id: 'lv13-2', label: 'Imbauan Jarak Bibir Air', connection: 'Jarak aman menjaga barang pengunjung tidak tersapu ombak naik.' }
      }
    ],
    characters: [
      {
        id: 'c13-1',
        name: 'Bang Zaki',
        role: 'Penjaga Pantai',
        emoji: 'p',
        xPercent: 27,
        yPercent: 73,
        accent: '#0284c7',
        dialogue: 'Sebaiknya pasang tikar agak ke arah cemara, jangan terlalu mepet garis ombak sore.'
      },
      {
        id: 'c13-2',
        name: 'Nadia',
        role: 'Pengunjung Pantai',
        emoji: 'p',
        xPercent: 69,
        yPercent: 72,
        accent: '#0d9488',
        dialogue: 'Area di dekat pohon cemara memang lebih tinggi dan lebih aman dari sapuan ombak.'
      }
    ],
    witnessNotes: [
      { speaker: 'Bang Zaki', quote: 'Hindari meletakkan barang terlalu dekat garis ombak saat pasang sore.' },
      { speaker: 'Nadia', quote: 'Posisi pohon cemara berada di bagian yang lebih tinggi.' }
    ],
    relationHint: 'Bandingkan posisi dekat garis ombak dengan area yang lebih tinggi di dekat cemara.',
    panduTip: 'Perbedaan ketinggian lahan memengaruhi tingkat paparan ombak.',
    options: [
      { id: 'o1', text: 'Area dekat cemara lebih aman dari ombak sore karena letaknya lebih tinggi dari garis air.', isCorrect: true, feedback: 'Tepat! Ketinggian yang lebih baik membuat area cemara tidak mudah tersapu ombak sore.' },
      { id: 'o2', text: 'Ombak sore selalu menenggelamkan seluruh barisan pohon cemara.', isCorrect: false, feedback: 'Teks menjelaskan air berhenti di batas pasir basah di bawah garis cemara.' },
      { id: 'o3', text: 'Pantai Lampuuk berada di puncak gunung berapi.', isCorrect: false, feedback: 'Pantai Lampuuk adalah kawasan pesisir pantai.' }
    ],
    conclusionSummary: 'Barisan cemara berada di bagian yang lebih tinggi sehingga lebih aman dari jangkauan ombak sore dibanding bibir pantai.'
  },
  {
    id: 'lv14',
    levelNo: 14,
    tier: 4,
    location: 'Taman Anggrek Purwodadi Pasuruan',
    region: 'Jawa Timur',
    sceneId: 'taman_anggrek_purwodadi_pasuruan',
    artifactTitle: 'Catatan Naungan & Kelembapan',
    badge: 'Jejak Flora · Lv.14',
    snippets: [
      { text: 'Koleksi anggrek bulan di rumah naungan jaring paranet membutuhkan cahaya tersaring agar daunnya tidak terbakar. ' },
      {
        text: 'Satu bagian jaring paranet robek sehingga sinar matahari terik siang hari menembus langsung ke pot anggrek di bawahnya. ',
        clue: { id: 'lv14-1', label: 'Paranet Robek & Cahaya Langsung', connection: 'Cahaya terik tanpa saringan mengenai daun anggrek secara langsung.' }
      },
      {
        text: 'Daun pada pot di titik tersebut tampak menguning pucat dibanding pot lain di bawah paranet utuh.',
        clue: { id: 'lv14-2', label: 'Daun Pucat di Titik Robek', connection: 'Perubahan warna daun hanya muncul pada pot yang terkena cahaya langsung dari lubang paranet.' }
      }
    ],
    characters: [
      {
        id: 'c14-1',
        name: 'Bu Retno',
        role: 'Perawat Tanaman',
        emoji: 'p',
        xPercent: 27,
        yPercent: 73,
        accent: '#15803d',
        dialogue: 'Pot yang tepat di bawah robekan paranet terkena terik langsung, sementara yang di area utuh tetap hijau segar.'
      },
      {
        id: 'c14-2',
        name: 'Rafi',
        role: 'Teknisi Kebun',
        emoji: 'p',
        xPercent: 69,
        yPercent: 72,
        accent: '#4f46e5',
        dialogue: 'Kita perlu segera menambal bagian paranet yang robek agar intensitas cahayanya kembali tersaring.'
      }
    ],
    witnessNotes: [
      { speaker: 'Bu Retno', quote: 'Hanya pot di bawah bagian paranet yang robek yang daunnya pucat.' },
      { speaker: 'Rafi', quote: 'Paranet berfungsi menyaring cahaya matahari agar tidak terlalu terik.' }
    ],
    relationHint: 'Hubungkan robekan jaring paranet dengan kondisi daun pada pot yang berada tepat di bawahnya.',
    panduTip: 'Bandingkan pot yang terkena dampak dengan pot kontrol yang terlindungi.',
    options: [
      { id: 'o1', text: 'Daun pucat terjadi pada pot di bawah paranet robek karena terkena terik langsung.', isCorrect: true, feedback: 'Tepat! Hilangnya naungan paranet pada titik tersebut membuat pot terkena cahaya langsung.' },
      { id: 'o2', text: 'Semua pot anggrek di seluruh kebun mengalami layu total.', isCorrect: false, feedback: 'Hanya pot di bawah bagian paranet yang robek yang menunjukkan perubahan tersebut.' },
      { id: 'o3', text: 'Jaring paranet tidak berfungsi menyaring cahaya matahari sama sekali.', isCorrect: false, feedback: 'Paranet berfungsi menyaring cahaya agar anggrek tidak terkena terik langsung.' }
    ],
    conclusionSummary: 'Pot anggrek di bawah robekan paranet terkena cahaya langsung sehingga daunnya tampak pucat dibanding pot di area terlindungi.'
  },
  {
    id: 'lv15',
    levelNo: 15,
    tier: 4,
    location: 'Alun-Alun Tugu Yogyakarta',
    region: 'DI Yogyakarta',
    sceneId: 'alun_alun_tugu_yogyakarta',
    artifactTitle: 'Jadwal Pentas & Gerimis Sore',
    badge: 'Jejak Budaya · Lv.15',
    snippets: [
      { text: 'Pertunjukan musik akustik dan baca puisi dijadwalkan pukul 16.00 di area terbuka dekat taman kota. ' },
      {
        text: 'Pukul 15.45 gerimis mulai turun dan awan gelap menutupi langit barat. ',
        clue: { id: 'lv15-1', label: 'Gerimis Pukul 15.45', connection: 'Hujan rintik turun 15 menit sebelum jadwal mulai di area terbuka.' }
      },
      {
        text: 'Panitia memindahkan perangkat pengeras suara ke bawah selasar beratap sebelum acara dimulai.',
        clue: { id: 'lv15-2', label: 'Alat Dipindah ke Selasar', connection: 'Pemindahan dilakukan untuk melindungi perangkat dari air gerimis.' }
      }
    ],
    characters: [
      {
        id: 'c15-1',
        name: 'Mas Bagyo',
        role: 'Penata Suara',
        emoji: 'p',
        xPercent: 27,
        yPercent: 73,
        accent: '#b45309',
        dialogue: 'Begitu gerimis turun jam 15.45, kami langsung geser perangkat ke bawah selasar agar aman dari air.'
      },
      {
        id: 'c15-2',
        name: 'Sekar',
        role: 'Koordinator Acara',
        emoji: 'p',
        xPercent: 69,
        yPercent: 72,
        accent: '#9333ea',
        dialogue: 'Dengan dipindah ke selasar beratap, penonton dan pengisi acara tetap bisa tampil nyaman.'
      }
    ],
    witnessNotes: [
      { speaker: 'Mas Bagyo', quote: 'Perangkat suara dipindahkan ke bawah selasar saat gerimis mulai turun.' },
      { speaker: 'Sekar', quote: 'Gerimis turun pukul 15.45 menjelang acara pukul 16.00.' }
    ],
    relationHint: 'Kaitkan turunnya gerimis pukul 15.45 dengan keputusan memindahkan alat ke selasar.',
    panduTip: 'Perhatikan urutan waktu dan tindakan antisipasi panitia.',
    options: [
      { id: 'o1', text: 'Alat dipindah ke selasar beratap untuk melindunginya dari gerimis yang turun pukul 15.45.', isCorrect: true, feedback: 'Tepat! Memindahkan ke area beratap melindungi peralatan dari gerimis.' },
      { id: 'o2', text: 'Acara dibatalkan karena panggung roboh diterjang badai besar.', isCorrect: false, feedback: 'Teks mencatat gerimis turun dan alat dipindahkan ke selasar beratap.' },
      { id: 'o3', text: 'Gerimis baru turun keesokan paginya setelah acara usai.', isCorrect: false, feedback: 'Gerimis turun pukul 15.45 sebelum acara dimulai.' }
    ],
    conclusionSummary: 'Panitia memindahkan peralatan ke selasar beratap setelah gerimis mulai turun pada pukul 15.45 WIB.'
  },
  {
    id: 'lv16',
    levelNo: 16,
    tier: 4,
    location: 'Pelabuhan Labuan Bajo Manggarai Barat',
    region: 'Nusa Tenggara Timur',
    sceneId: 'pelabuhan_labuan_bajo_manggarai_barat',
    artifactTitle: 'Log Keberangkatan & Angin',
    badge: 'Jejak Nusa Tenggara · Lv.16',
    snippets: [
      { text: 'Kapal wisata di Labuan Bajo memeriksa prakiraan angin dan tinggi gelombang sebelum bertolak menuju pulau sekitar. ' },
      {
        text: 'Pagi ini angin bertiup kencang di alur terbuka sehingga kapal kecil diminta menunda keberangkatan hingga gelombang mereda. ',
        clue: { id: 'lv16-1', label: 'Penundaan Kapal Kecil', connection: 'Angin kencang dan gelombang di alur terbuka membuat kapal kecil menunggu.' }
      },
      {
        text: 'Sementara kapal yang sudah berada di tambatan terlindung tetap ditambatkan dengan tali ganda.',
        clue: { id: 'lv16-2', label: 'Tambatan Tali Ganda', connection: 'Pengamanan tali ganda menjaga kapal tetap stabil di dermaga.' }
      }
    ],
    characters: [
      {
        id: 'c16-1',
        name: 'Om Yohanes',
        role: 'Petugas Pelabuhan',
        emoji: 'p',
        xPercent: 27,
        yPercent: 73,
        accent: '#0369a1',
        dialogue: 'Kapal kecil kita minta tunggu dulu sampai angin mereda, dan yang bersandar diikat tali ganda.'
      },
      {
        id: 'c16-2',
        name: 'Maria',
        role: 'Pemandu Wisata',
        emoji: 'p',
        xPercent: 69,
        yPercent: 72,
        accent: '#0d9488',
        dialogue: 'Keselamatan penumpang di laut selalu menjadi prioritas utama sebelum berangkat.'
      }
    ],
    witnessNotes: [
      { speaker: 'Om Yohanes', quote: 'Keberangkatan kapal kecil ditunda hingga kondisi laut lebih tenang.' },
      { speaker: 'Maria', quote: 'Kapal di dermaga diamankan dengan tali ganda.' }
    ],
    relationHint: 'Hubungkan kondisi angin dan gelombang dengan penundaan keberangkatan serta pengikatan kapal.',
    panduTip: 'Simpulkan alasan keselamatan di balik langkah pelabuhan.',
    options: [
      { id: 'o1', text: 'Keberangkatan ditunda demi keselamatan karena angin dan gelombang di alur belum tenang.', isCorrect: true, feedback: 'Tepat! Menunggu kondisi tenang dan mengikat tali ganda adalah langkah keselamatan pelayaran.' },
      { id: 'o2', text: 'Kapal berangkat karena cuaca laut sangat tenang tanpa angin sama sekali.', isCorrect: false, feedback: 'Teks mencatat angin kencang dan penundaan hingga gelombang mereda.' },
      { id: 'o3', text: 'Pelabuhan ditutup permanen karena kehabisan bahan bakar.', isCorrect: false, feedback: 'Penundaan bersifat sementara menunggu kondisi laut membaik.' }
    ],
    conclusionSummary: 'Keberangkatan kapal kecil ditunda sementara demi keselamatan hingga angin dan gelombang mereda.'
  },
  {
    id: 'lv17',
    levelNo: 17,
    tier: 3,
    location: 'Kampung Adat Wae Rebo NTT',
    region: 'Nusa Tenggara Timur',
    sceneId: 'kampung_adat_wae_rebo_ntt',
    artifactTitle: 'Kabut Pegunungan Mbaru Niang',
    badge: 'Jejak Dataran Tinggi · Lv.17',
    snippets: [
      { text: 'Kampung adat Wae Rebo berada di lembah pegunungan yang sering diselimuti kabut tipis pada pagi hari. ' },
      {
        text: 'Rombongan pejalan kaki tiba di tepi jalur masuk saat kabut mulai menebal sehingga jarak pandang memendek. ',
        clue: { id: 'lv17-1', label: 'Kabut Menebal di Jalur', connection: 'Jarak pandang berkurang ketika kabut pegunungan turun ke jalur setapak.' }
      },
      {
        text: 'Pemandu meminta rombongan berjalan beriringan rapat dan menyalakan senter kepala.',
        clue: { id: 'lv17-2', label: 'Beriringan & Senter Kepala', connection: 'Formasi rapat dan cahaya senter membantu menjaga arah serta kontak antaranggota.' }
      }
    ],
    characters: [
      {
        id: 'c17-1',
        name: 'Bapak Frans',
        role: 'Pemandu Lokal',
        emoji: 'p',
        xPercent: 27,
        yPercent: 73,
        accent: '#b45309',
        dialogue: 'Kalau kabut turun tebal di jalur pegunungan, jalan beriringan dan nyalakan senter supaya rombongan tidak terpisah.'
      },
      {
        id: 'c17-2',
        name: 'Sari',
        role: 'Peserta Jelajah',
        emoji: 'p',
        xPercent: 69,
        yPercent: 72,
        accent: '#16a34a',
        dialogue: 'Senter kepala membuat posisi teman di depan dan belakang tetap terlihat jelas.'
      }
    ],
    witnessNotes: [
      { speaker: 'Bapak Frans', quote: 'Berjalan beriringan dan menyalakan senter membantu saat kabut menebal.' },
      { speaker: 'Sari', quote: 'Jarak pandang memendek ketika kabut turun di jalur.' }
    ],
    relationHint: 'Kaitkan jarak pandang yang memendek akibat kabut dengan aturan berjalan beriringan dan memakai senter.',
    panduTip: 'Pahami fungsi tiap langkah yang dilakukan rombongan saat visibilitas menurun.',
    options: [
      { id: 'o1', text: 'Rombongan berjalan beriringan dan memakai senter agar tetap aman saat kabut membatasi pandangan.', isCorrect: true, feedback: 'Tepat! Langkah tersebut menjaga keselamatan dan keteraturan saat jarak pandang terbatas.' },
      { id: 'o2', text: 'Rombongan berpencar jauh ke berbagai arah saat kabut tebal.', isCorrect: false, feedback: 'Pemandu justru meminta rombongan berjalan beriringan rapat.' },
      { id: 'o3', text: 'Kabut muncul akibat asap kebakaran besar di tengah kampung.', isCorrect: false, feedback: 'Teks menjelaskan kabut pegunungan yang sering turun di kawasan tersebut.' }
    ],
    conclusionSummary: 'Saat kabut menebal dan jarak pandang memendek, rombongan berjalan beriringan dengan senter agar tetap terhubung dan aman.'
  },
  {
    id: 'lv18',
    levelNo: 18,
    tier: 3,
    location: 'Danau Sentarum Kapuas Hulu',
    region: 'Kalimantan Barat',
    sceneId: 'danau_sentarum_kapuas_hulu',
    artifactTitle: 'Catatan Musim Air Danau',
    badge: 'Jejak Rawa & Danau · Lv.18',
    snippets: [
      { text: 'Permukaan air Danau Sentarum berubah mengikuti musim hujan dan kemarau sepanjang tahun. ' },
      {
        text: 'Saat musim hujan, genangan meluas hingga ke pepohonan tepi danau sehingga perahu dapat melintas lebih leluasa. ',
        clue: { id: 'lv18-1', label: 'Genangan Meluas Musim Hujan', connection: 'Kenaikan muka air membuka jalur perahu di area yang lebih luas.' }
      },
      {
        text: 'Sebaliknya, saat air menyusut, perahu mengikuti alur utama yang lebih dalam agar tidak kandas.',
        clue: { id: 'lv18-2', label: 'Alur Utama Saat Menyusut', connection: 'Jalur yang lebih dalam menghindari perahu menyentuh dasar dangkal.' }
      }
    ],
    characters: [
      {
        id: 'c18-1',
        name: 'Abang Ujang',
        role: 'Pengemudi Perahu',
        emoji: 'p',
        xPercent: 27,
        yPercent: 73,
        accent: '#0f766e',
        dialogue: 'Kalau air sedang surut, kami wajib ambil alur utama yang dalam supaya perahu tidak kandas.'
      },
      {
        id: 'c18-2',
        name: 'Lina',
        role: 'Peneliti Ekologi',
        emoji: 'p',
        xPercent: 69,
        yPercent: 72,
        accent: '#2563eb',
        dialogue: 'Perubahan tinggi muka air sangat memengaruhi jalur jelajah perahu di danau.'
      }
    ],
    witnessNotes: [
      { speaker: 'Abang Ujang', quote: 'Saat air menyusut, perahu memilih alur yang lebih dalam agar tidak kandas.' },
      { speaker: 'Lina', quote: 'Muka air danau berubah mengikuti musim.' }
    ],
    relationHint: 'Bandingkan jalur perahu ketika air meluas dengan ketika air menyusut.',
    panduTip: 'Perubahan kedalaman air menentukan jalur navigasi perahu.',
    options: [
      { id: 'o1', text: 'Saat air menyusut, perahu memilih alur yang lebih dalam agar tidak kandas.', isCorrect: true, feedback: 'Tepat! Mengikuti alur dalam mencegah perahu kandas saat muka air turun.' },
      { id: 'o2', text: 'Tinggi air danau selalu tetap sama sepanjang tahun tanpa perubahan.', isCorrect: false, feedback: 'Teks menjelaskan permukaan air berubah mengikuti musim.' },
      { id: 'o3', text: 'Perahu hanya bisa berjalan di daratan kering saat kemarau.', isCorrect: false, feedback: 'Perahu membutuhkan kedalaman air yang cukup pada alurnya.' }
    ],
    conclusionSummary: 'Ketika air danau menyusut, perahu menavigasi alur utama yang lebih dalam agar tidak kandas.'
  },
  {
    id: 'lv19',
    levelNo: 19,
    tier: 4,
    location: 'Kawasan Borobudur Magelang',
    region: 'Jawa Tengah',
    sceneId: 'kawasan_borobudur_magelang',
    artifactTitle: 'Jadwal Kunjungan & Cuaca Pagi',
    badge: 'Jejak Candi · Lv.19',
    snippets: [
      { text: 'Kunjungan pagi di kawasan bersejarah dimulai saat udara sejuk dan cahaya matahari mulai terbit di timur. ' },
      {
        text: 'Sebelum rombongan masuk, petugas memastikan jalur pejalan kaki kering dan bebas genangan sisa embun malam. ',
        clue: { id: 'lv19-1', label: 'Pengecekan Jalur Pagi', connection: 'Jalur dipastikan aman dan tidak licin sebelum rombongan melintas.' }
      },
      {
        text: 'Rombongan diminta tetap mengikuti jalur yang ditentukan agar kelestarian kawasan tetap terjaga.',
        clue: { id: 'lv19-2', label: 'Mengikuti Jalur Resmi', connection: 'Kepatuhan jalur melindungi struktur dan lingkungan sekitar.' }
      }
    ],
    characters: [
      {
        id: 'c19-1',
        name: 'Mas Adit',
        role: 'Petugas Kawasan',
        emoji: 'p',
        xPercent: 27,
        yPercent: 73,
        accent: '#7c3aed',
        dialogue: 'Pagi hari kami cek jalur terlebih dahulu dan ingatkan pengunjung untuk tetap di jalur resmi.'
      },
      {
        id: 'c19-2',
        name: 'Dian',
        role: 'Guru Pendamping',
        emoji: 'p',
        xPercent: 69,
        yPercent: 72,
        accent: '#db2777',
        dialogue: 'Anak-anak jadi lebih tertib dan bisa mengamati detail arsitektur dengan aman.'
      }
    ],
    witnessNotes: [
      { speaker: 'Mas Adit', quote: 'Pengunjung diminta tetap mengikuti jalur yang sudah ditentukan.' },
      { speaker: 'Dian', quote: 'Pengecekan pagi membantu memastikan jalur aman dilalui.' }
    ],
    relationHint: 'Hubungkan aturan tetap berada di jalur resmi dengan tujuan menjaga keselamatan dan kelestarian.',
    panduTip: 'Simpulkan tujuan utama dari aturan kunjungan yang diterapkan.',
    options: [
      { id: 'o1', text: 'Mengikuti jalur resmi menjaga keselamatan pengunjung sekaligus melestarikan kawasan.', isCorrect: true, feedback: 'Tepat! Aturan jalur mendukung keamanan sekaligus pelestarian situs.' },
      { id: 'o2', text: 'Pengunjung bebas memanjat bagian terlarang tanpa aturan.', isCorrect: false, feedback: 'Pengunjung harus mengikuti jalur yang telah ditentukan.' },
      { id: 'o3', text: 'Kawasan hanya dibuka pada tengah malam tanpa petugas.', isCorrect: false, feedback: 'Kunjungan pagi dilakukan dengan pengaturan jalur dan petugas.' }
    ],
    conclusionSummary: 'Mengikuti jalur yang ditentukan membantu menjaga keselamatan pengunjung serta kelestarian kawasan bersejarah.'
  },
  {
    id: 'lv20',
    levelNo: 20,
    tier: 4,
    location: 'Teluk Raja Ampat Papua Barat Daya',
    region: 'Papua Barat Daya',
    sceneId: 'teluk_raja_ampat_papua_barat_daya',
    artifactTitle: 'Catatan Konservasi Gugusan Pulau',
    badge: 'Jejak Nusantara · Lv.20',
    snippets: [
      { text: 'Di perairan gugusan pulau Raja Ampat, kapal patroli dan wisata memantau kondisi arus serta terumbu karang. ' },
      {
        text: 'Kapal berlabuh di zona tambat resmi agar jangkar tidak merusak karang di dasar perairan dangkal. ',
        clue: { id: 'lv20-1', label: 'Zona Tambat Resmi', connection: 'Berlabuh di titik resmi melindungi karang dari gesekan jangkar.' }
      },
      {
        text: 'Dengan menjaga zona tersebut, ekosistem laut tetap lestari untuk generasi mendatang.',
        clue: { id: 'lv20-2', label: 'Kelestarian Ekosistem Laut', connection: 'Perlindungan karang menjaga keberlangsungan kehidupan laut di teluk.' }
      }
    ],
    characters: [
      {
        id: 'c20-1',
        name: 'Kak Yohan',
        role: 'Penjaga Bahari',
        emoji: 'p',
        xPercent: 27,
        yPercent: 73,
        accent: '#0284c7',
        dialogue: 'Selalu gunakan pelampung tambat resmi supaya jangkar tidak merusak terumbu karang.'
      },
      {
        id: 'c20-2',
        name: 'Mirna',
        role: 'Peneliti Kelautan',
        emoji: 'p',
        xPercent: 69,
        yPercent: 72,
        accent: '#059669',
        dialogue: 'Terumbu karang yang terjaga menjadi rumah bagi beragam ikan dan biota teluk.'
      }
    ],
    witnessNotes: [
      { speaker: 'Kak Yohan', quote: 'Kapal menambat di titik resmi agar jangkar tidak merusak karang.' },
      { speaker: 'Mirna', quote: 'Karang yang terjaga mendukung kelestarian ekosistem laut.' }
    ],
    relationHint: 'Kaitkan penggunaan zona tambat resmi dengan perlindungan terumbu karang dan ekosistem.',
    panduTip: 'Hubungkan tindakan di permukaan laut dengan dampak jangka panjang pada ekosistem.',
    options: [
      { id: 'o1', text: 'Menambat di zona resmi mencegah kerusakan karang akibat jangkar dan menjaga ekosistem laut.', isCorrect: true, feedback: 'Tepat! Zona tambat resmi melindungi karang serta keberlanjutan ekosistem teluk.' },
      { id: 'o2', text: 'Menurunkan jangkar sembarangan di atas karang justru menyuburkan karang.', isCorrect: false, feedback: 'Jangkar di atas karang dapat merusak struktur karang.' },
      { id: 'o3', text: 'Perairan teluk tidak memiliki terumbu karang sama sekali.', isCorrect: false, feedback: 'Kawasan ini dikenal dengan kekayaan terumbu karang dan ekosistem baharinya.' }
    ],
    conclusionSummary: 'Berlabuh di zona tambat resmi melindungi terumbu karang dari jangkar dan menjaga kelestarian ekosistem perairan.'
  }
]

export const MISTERI_LEVELS: MisteriLevel[] = MISTERI_CASES.map((c, idx) => ({
  level: c.levelNo,
  title: c.artifactTitle,
  location: c.location,
  casesCount: 1,
  lives: c.levelNo >= 19 ? 1 : c.levelNo >= 11 ? 2 : 3,
  seconds: c.levelNo <= 2 ? 0 : Math.max(65, 125 - idx * 3),
  tiers: [c.tier],
}))
