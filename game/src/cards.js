// Saga Kartu Nusantara — the original 24-card set.
// Every card is invented for this game: Nusantara-flavoured guardians,
// strait magic and heirloom relics. No commercial game's cards, art or names.
//
// kind:    'creature' | 'spell' | 'relic'
// keyword: 'swift'  — may attack the turn it is played
//          'guard'  — enemy creatures must attack this one first
//          'drain'  — damage it deals also heals its hero
// effect:  spell/relic behaviour key read by engine.js
// emblem:  which hand-drawn SVG silhouette art.js paints on the card
// hue:     base hue of the card's painted art panel

export const CARDS = [
  // ---- creatures -------------------------------------------------------
  { id: 'kancil',    name: 'Kancil Cerdik',     kind: 'creature', cost: 1, atk: 2, hp: 1, keyword: 'swift', rarity: 'biasa',    emblem: 'deer',    hue: 96,  text: 'Cepat — bisa menyerang saat dimainkan.', flavor: 'Kecil-kecil menyeberangi selat sebelum fajar.' },
  { id: 'garuda',    name: 'Garuda Muda',       kind: 'creature', cost: 2, atk: 3, hp: 2, keyword: 'swift', rarity: 'langka',   emblem: 'bird',    hue: 42,  text: 'Cepat — bisa menyerang saat dimainkan.', flavor: 'Sayap pertamanya sudah meneduhi dermaga.' },
  { id: 'rusa',      name: 'Rusa Emas',         kind: 'creature', cost: 2, atk: 2, hp: 3, keyword: null,    rarity: 'biasa',    emblem: 'deer',    hue: 48,  text: '', flavor: 'Tanduknya berkilau seperti lampu mercusuar.' },
  { id: 'penyu',     name: 'Penyu Arus',        kind: 'creature', cost: 2, atk: 1, hp: 4, keyword: 'guard', rarity: 'biasa',    emblem: 'turtle',  hue: 168, text: 'Penjaga — musuh harus menyerangnya dulu.', flavor: 'Tempurungnya adalah benteng berjalan.' },
  { id: 'arwana',    name: 'Ikan Arwana',       kind: 'creature', cost: 2, atk: 3, hp: 2, keyword: 'drain', rarity: 'langka',   emblem: 'fish',    hue: 18,  text: 'Hisap — kerusakan menyembuhkan pahlawanmu.', flavor: 'Sisik merahnya membawa rezeki bagi penjaga.' },
  { id: 'harimau',   name: 'Harimau Bayang',    kind: 'creature', cost: 3, atk: 4, hp: 3, keyword: null,    rarity: 'langka',   emblem: 'tiger',   hue: 28,  text: '', flavor: 'Ia datang bersama kabut, pergi bersama sunyi.' },
  { id: 'kura',      name: 'Kura Raksasa',      kind: 'creature', cost: 3, atk: 1, hp: 7, keyword: 'guard', rarity: 'langka',   emblem: 'turtle',  hue: 130, text: 'Penjaga — musuh harus menyerangnya dulu.', flavor: 'Di punggungnya, kampung nelayan tertidur aman.' },
  { id: 'orangutan', name: 'Orangutan Penjaga', kind: 'creature', cost: 3, atk: 3, hp: 4, keyword: null,    rarity: 'biasa',    emblem: 'ape',     hue: 24,  text: '', flavor: 'Tangannya panjang, ingatannya lebih panjang.' },
  { id: 'cendrawasih', name: 'Cendrawasih',     kind: 'creature', cost: 3, atk: 3, hp: 3, keyword: 'drain', rarity: 'epik',     emblem: 'bird',    hue: 330, text: 'Hisap — kerusakan menyembuhkan pahlawanmu.', flavor: 'Bulunya menari bahkan tanpa angin.' },
  { id: 'elang',     name: 'Elang Api',         kind: 'creature', cost: 4, atk: 4, hp: 4, keyword: 'swift', rarity: 'epik',     emblem: 'bird',    hue: 8,   text: 'Cepat — bisa menyerang saat dimainkan.', flavor: 'Ia berburu di atas bara gunung berapi.' },
  { id: 'buaya',     name: 'Buaya Muara',       kind: 'creature', cost: 4, atk: 3, hp: 6, keyword: 'guard', rarity: 'biasa',    emblem: 'croc',    hue: 140, text: 'Penjaga — musuh harus menyerangnya dulu.', flavor: 'Muara adalah pintunya, dan ia kuncinya.' },
  { id: 'macan',     name: 'Macan Kumbang',     kind: 'creature', cost: 4, atk: 5, hp: 3, keyword: null,    rarity: 'langka',   emblem: 'tiger',   hue: 265, text: '', flavor: 'Hitam legam, langkahnya tak terdengar.' },
  { id: 'naga',      name: 'Naga Laut',         kind: 'creature', cost: 5, atk: 5, hp: 6, keyword: null,    rarity: 'epik',     emblem: 'dragon',  hue: 190, text: '', flavor: 'Arus selat berputar mengikuti napasnya.' },
  { id: 'komodo',    name: 'Komodo Tua',        kind: 'creature', cost: 5, atk: 6, hp: 5, keyword: null,    rarity: 'langka',   emblem: 'dragon',  hue: 80,  text: '', flavor: 'Sabar menunggu, sekali gigit menentukan.' },
  { id: 'badak',     name: 'Badak Bercula',     kind: 'creature', cost: 6, atk: 6, hp: 7, keyword: 'guard', rarity: 'epik',     emblem: 'rhino',   hue: 210, text: 'Penjaga — musuh harus menyerangnya dulu.', flavor: 'Culanya menahan ombak dan tombak sekaligus.' },
  { id: 'gajah',     name: 'Gajah Purba',       kind: 'creature', cost: 7, atk: 8, hp: 8, keyword: null,    rarity: 'legenda',  emblem: 'elephant', hue: 250, text: '', flavor: 'Ketika ia melangkah, jembatan ikut bergetar.' },

  // ---- spells ----------------------------------------------------------
  { id: 'ombak',     name: 'Ombak Balik',       kind: 'spell', cost: 2, effect: 'damage', amount: 3, target: 'any',   rarity: 'biasa',  emblem: 'wave',   hue: 200, text: 'Berikan 3 kerusakan pada makhluk atau pahlawan.', flavor: 'Laut selalu mengembalikan yang dipinjam.' },
  { id: 'berkah',    name: 'Berkah Leluhur',    kind: 'spell', cost: 2, effect: 'heal',   amount: 6, target: 'none',  rarity: 'biasa',  emblem: 'lotus',  hue: 320, text: 'Pulihkan 6 nyawa pahlawanmu.', flavor: 'Doa para penjaga terdahulu masih hangat.' },
  { id: 'angin',     name: 'Angin Buritan',     kind: 'spell', cost: 2, effect: 'draw',   amount: 2, target: 'none',  rarity: 'biasa',  emblem: 'wind',   hue: 175, text: 'Ambil 2 kartu.', flavor: 'Angin baik untuk layar yang berani.' },
  { id: 'kabut',     name: 'Kabut Selat',       kind: 'spell', cost: 3, effect: 'sleep',  amount: 1, target: 'none',  rarity: 'langka', emblem: 'fog',    hue: 220, text: 'Makhluk musuh tidak bisa menyerang giliran berikutnya.', flavor: 'Selat menyembunyikan dirinya sendiri.' },
  { id: 'hujan',     name: 'Hujan Panah',       kind: 'spell', cost: 4, effect: 'aoe',    amount: 2, target: 'none',  rarity: 'langka', emblem: 'arrows', hue: 36,  text: 'Berikan 2 kerusakan pada semua makhluk musuh.', flavor: 'Langit di atas selat tiba-tiba berduri.' },
  { id: 'petir',     name: 'Petir di Tanjung',  kind: 'spell', cost: 4, effect: 'damage', amount: 5, target: 'any',   rarity: 'epik',   emblem: 'bolt',   hue: 55,  text: 'Berikan 5 kerusakan pada makhluk atau pahlawan.', flavor: 'Tanjung itu masih berasap sampai pagi.' },

  // ---- relics ----------------------------------------------------------
  { id: 'lentera',   name: 'Lentera Selat',     kind: 'relic', cost: 3, atk: 0, hp: 4, effect: 'energy', rarity: 'langka', emblem: 'lantern', hue: 45,  text: 'Relik: +1 energi di awal giliranmu.', flavor: 'Cahayanya menuntun kapal dan penjaga.' },
  { id: 'keris',     name: 'Keris Pusaka',      kind: 'relic', cost: 3, atk: 0, hp: 5, effect: 'aura',   rarity: 'epik',   emblem: 'keris',   hue: 280, text: 'Relik: makhlukmu mendapat +1 serangan.', flavor: 'Luknya menyimpan tujuh janji lama.' },
];

export const CARD_BY_ID = Object.fromEntries(CARDS.map(c => [c.id, c]));

export const RARITY_LABEL = { biasa: 'Biasa', langka: 'Langka', epik: 'Epik', legenda: 'Legenda' };
export const RARITY_COLOR = { biasa: '#b8c4ce', langka: '#4db2ff', epik: '#c77dff', legenda: '#ffb703' };
export const KIND_LABEL = { creature: 'Makhluk', spell: 'Mantra', relic: 'Relik' };
