import type { MoonPhaseKey } from '../utils/lunar';

export type FishId = 'lele' | 'nila' | 'bandeng' | 'gurame';

export interface FishSpecies {
  id: FishId;
  name: string;
  scientificName: string;
  habitat: string;
  imagePath: string;
  tempMin: number;
  tempMax: number;
  tempIdealMin: number;
  tempIdealMax: number;
  phRange: string;
  salinityNote: string;
  spawningHours: string;
  preferredPhases: MoonPhaseKey[];
  preparePhases: MoonPhaseKey[];
  /** Age ranges (in 29.53d lunar cycle) with peak natural hormonal readiness */
  lunarPeakDescription: string;
  scienceInsight: string;
  fishermanWisdom: string;
  broodstockRatio: string;
  incubationHours: string;
  prepChecklist: {
    id: string;
    label: string;
    detail: string;
  }[];
}

export const FISH_SPECIES: FishSpecies[] = [
  {
    id: 'lele',
    name: 'Ikan Lele',
    scientificName: 'Clarias gariepinus',
    habitat: 'Kolam Terpal · Tanah · Beton',
    imagePath: '/src/assets/images/ikan_lele_plate_1797487982227.jpg',
    tempMin: 23,
    tempMax: 31,
    tempIdealMin: 26,
    tempIdealMax: 28.5,
    phRange: '6,5 – 8,0',
    salinityNote: 'Air tawar (0 ppt)',
    spawningHours: '21.00 – 03.00 WIB (Malam)',
    preferredPhases: ['waxing_gibbous', 'full_moon', 'new_moon'],
    preparePhases: ['first_quarter', 'waning_gibbous', 'waning_crescent'],
    lunarPeakDescription: 'Menjelang hingga tepat Bulan Purnama dan Bulan Baru',
    scienceInsight:
      'Perubahan tekanan barometrik dan intensitas cahaya malam menjelang purnama merangsang kelenjar hipofisa lele melepaskan hormon gonadotropin secara alami, meningkatkan keberhasilan ovulasi hingga 20–30%.',
    fishermanWisdom:
      'Petani lele senior memantau hari ke-12 sampai ke-16 bulan (menjelang purnama) ditambah bau tanah segar setelah hujan gerimis sebagai pertanda induk siap kawin.',
    broodstockRatio: '1 Jantan : 1 Betina (bobot seimbang 0,8–1,2 kg)',
    incubationHours: '24 – 30 jam pada suhu 27 °C',
    prepChecklist: [
      {
        id: 'lele-kuras',
        label: 'Kuras kolam & isi air baru setinggi 30–40 cm',
        detail: 'Air segar kaya oksigen meniru rangsangan awal musim hujan.',
      },
      {
        id: 'lele-kakaban',
        label: 'Pasang 4–6 bilah kakaban ijuk bersih',
        detail: 'Tindih dengan batu atau pemberat agar tidak mengapung saat lele berkejaran.',
      },
      {
        id: 'lele-puasa',
        label: 'Puasakan induk 24 jam sebelum masuk kolam mijah',
        detail: 'Mengurangi kotoran saat pemijahan agar air dan telur tetap bersih.',
      },
      {
        id: 'lele-seleksi',
        label: 'Cek perut betina lembek & papila kelamin jantan kemerahan',
        detail: 'Masukkan induk sekitar pukul 17.00 WIB agar adaptasi sebelum malam.',
      },
    ],
  },
  {
    id: 'nila',
    name: 'Ikan Nila',
    scientificName: 'Oreochromis niloticus',
    habitat: 'Kolam Tanah · Kolam Air Deras',
    imagePath: '/src/assets/images/ikan_nila_plate_1797487983483.jpg',
    tempMin: 24,
    tempMax: 32,
    tempIdealMin: 27,
    tempIdealMax: 29.5,
    phRange: '6,5 – 8,5',
    salinityNote: 'Air tawar hingga payau ringan (0–10 ppt)',
    spawningHours: '08.00 – 15.00 WIB (Pagi–Siang)',
    preferredPhases: ['waxing_gibbous', 'full_moon', 'waning_gibbous'],
    preparePhases: ['first_quarter', 'new_moon', 'waxing_crescent'],
    lunarPeakDescription: 'Siklus Cembung Awal hingga selepas Bulan Purnama',
    scienceInsight:
      'Ikan nila memiliki ritme sinkronisasi semi-lunar. Menjelang purnama dengan suhu hangat 27–29 °C, pejantan lebih agresif menggali sarang kubangan dan betina serentak mengerami telur di mulut (mouthbrooder).',
    fishermanWisdom:
      'Nelayan dan pembudidaya kolam tanah menyiapkan dasar berpasir halus beberapa hari sebelum terang bulan penuh agar larva menetas seragam dalam satu panen.',
    broodstockRatio: '1 Jantan : 3 Betina (padat tebar 1–2 ekor/m²)',
    incubationHours: '4 – 5 hari di mulut induk betina',
    prepChecklist: [
      {
        id: 'nila-substrat',
        label: 'Ratakan dasar kolam berlumpur tipis atau pasir halus',
        detail: 'Nila jantan butuh substrat lunak untuk membuat kubangan sarang berdiameter 30–50 cm.',
      },
      {
        id: 'nila-air',
        label: 'Atur ketinggian air 60–80 cm & kecerahan 30–40 cm',
        detail: 'Cahaya matahari pagi membantu menghangatkan air dangkal dengan cepat.',
      },
      {
        id: 'nila-pakan',
        label: 'Berikan pakan berprotein 30–32% sebelum pemijahan',
        detail: 'Betina akan berpuasa selama mengerami telur di mulut sehingga butuh cadangan energi.',
      },
      {
        id: 'nila-rasio',
        label: 'Pastikan rasio 1 jantan banding 3 betina matang gonad',
        detail: 'Ciri betina siap kawin: lubang urogenital memerah dan membesar.',
      },
    ],
  },
  {
    id: 'bandeng',
    name: 'Ikan Bandeng',
    scientificName: 'Chanos chanos',
    habitat: 'Tambak Pesisir · Bak Pemijahan Terkendali',
    imagePath: '/src/assets/images/ikan_bandeng_plate_1797487984586.jpg',
    tempMin: 26,
    tempMax: 32,
    tempIdealMin: 28,
    tempIdealMax: 30.5,
    phRange: '7,5 – 8,4',
    salinityNote: 'Air laut / payau tinggi (28–34 ppt)',
    spawningHours: '23.00 – 04.00 WIB (Tengah Malam)',
    preferredPhases: ['full_moon', 'new_moon', 'waxing_gibbous', 'last_quarter'],
    preparePhases: ['first_quarter', 'waning_gibbous', 'waxing_crescent'],
    lunarPeakDescription: 'Puncak Pasang Purnama & Bulan Baru (Spring Tide)',
    scienceInsight:
      'Pemijahan bandeng sangat terikat oleh fase bulan dan pasang surut. Pasang besar (spring tide) saat Purnama dan Bulan Baru memicu puncak sekresi hormon dan pelepasan telur pelagis secara massal pada tengah malam.',
    fishermanWisdom:
      'Nelayan penangkap nener (benih bandeng) sejak dulu selalu berjaga di pesisir saat pasang purnama dan bulan mati karena nener baru menetas terbawa arus masuk ke muara.',
    broodstockRatio: '1 Betina : 1–2 Jantan (induk usia ≥ 5 tahun, 4–7 kg)',
    incubationHours: '24 – 28 jam pada suhu 29 °C & salinitas 32 ppt',
    prepChecklist: [
      {
        id: 'bandeng-salinitas',
        label: 'Pastikan salinitas air stabil di 30–34 ppt',
        detail: 'Telur bandeng bersifat melayang; salinitas rendah membuat telur tenggelam dan gagal menetas.',
      },
      {
        id: 'bandeng-aerasi',
        label: 'Nyalakan aerasi merata & pasang kolektor telur jaring halus',
        detail: 'Oksigen terlarut minimal 5 mg/L untuk menjaga viabilitas telur di malam hari.',
      },
      {
        id: 'bandeng-pasang',
        label: 'Jadwalkan pemasukan air laut baru mengikuti pasang purnama',
        detail: 'Sirkulasi air laut segar merangsang naluri migrasi kawin alami.',
      },
      {
        id: 'bandeng-panen',
        label: 'Siapkan ember penampung telur untuk panen pukul 05.00 WIB',
        detail: 'Telur terbuahi tampak bening mengapung, harus segera dipindah ke bak penetasan.',
      },
    ],
  },
  {
    id: 'gurame',
    name: 'Ikan Gurame',
    scientificName: 'Osphronemus goramy',
    habitat: 'Kolam Tanah Tenang · Kolam Terpal Dalam',
    imagePath: '/src/assets/images/ikan_gurame_plate_1797487984186.jpg',
    tempMin: 24,
    tempMax: 30,
    tempIdealMin: 26,
    tempIdealMax: 28,
    phRange: '6,5 – 7,8',
    salinityNote: 'Air tawar tenang (0 ppt)',
    spawningHours: '16.00 – 07.00 WIB (Sore–Pagi)',
    preferredPhases: ['waxing_crescent', 'first_quarter', 'waxing_gibbous'],
    preparePhases: ['new_moon', 'full_moon'],
    lunarPeakDescription: 'Bulan Muda hingga Menjelang Purnama (Air Tenang)',
    scienceInsight:
      'Berbeda dengan lele atau bandeng, gurame menyukai perairan tenang dan minim gangguan cahaya ekstrem saat menyusun sarang serat ijuk. Fase Bulan Muda hingga Cembung Awal dengan suhu stabil 26–28 °C sangat mendukung pembuatan sarang.',
    fishermanWisdom:
      'Pembudidaya Jawa Barat menempatkan sosog bambu menghadap timur dan menambah ijuk kering pada minggu pertama bulan muda ketika angin malam mulai teduh.',
    broodstockRatio: '1 Jantan : 2–3 Betina (induk usia ≥ 2,5 tahun)',
    incubationHours: '36 – 48 jam di dalam sarang tertutup',
    prepChecklist: [
      {
        id: 'gurame-sosog',
        label: 'Pasang kerangka sarang (sosog) bambu 20–30 cm di bawah air',
        detail: 'Posisikan di sudut kolam yang teduh dan jauh dari aliran masuk air.',
      },
      {
        id: 'gurame-ijuk',
        label: 'Sediakan tumpukan ijuk & sabut kelapa halus dekat sarang',
        detail: 'Induk jantan akan memungut bahan ini untuk merajut sarang sebelum bertelur.',
      },
      {
        id: 'gurame-tanaman',
        label: 'Beri peneduh eceng gondok atau paranet di atas sudut sarang',
        detail: 'Menjaga kestabilan suhu permukaan dan memberi rasa aman bagi induk.',
      },
      {
        id: 'gurame-pakan',
        label: 'Tambahkan daun sente atau kangkung segar sebagai pakan selingan',
        detail: 'Serat alami membantu pematangan telur dan menjaga kualitas air tetap jernih.',
      },
    ],
  },
];

export function getFishById(id: FishId): FishSpecies {
  return FISH_SPECIES.find((f) => f.id === id) ?? FISH_SPECIES[0];
}
