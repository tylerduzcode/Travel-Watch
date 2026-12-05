// Destinations the monthly report researches from Seoul.
// Chosen for trips that work without a car: rail or bus there, then walking and local transit,
// with history, architecture, scenery and culture rather than resorts or nightlife.
//
// train: Korail stations for ODsay ({ names: station names to match, from: the Seoul station trains leave from }).
// bus:   express bus terminal names to match in ODsay (Seoul terminals in SEOUL.bus are tried in order).
// flight: IATA codes. from is the Seoul side (SEL covers Gimpo and Incheon for cached fares; serp is the
//         airport passed to Google Flights when a live search is needed).
// interest: 1–5, how well the place matches the report's priorities (history, architecture, scenery, culture).

export const SEOUL = {
  bus: [{ id: 4000057, name: '서울고속버스터미널' }, { id: 4000022, name: '서울남부터미널' }],
};
// ODsay IDs already confirmed, so the report doesn't spend calls looking them up (class:name → id).
export const ODSAY_SEED = {
  '3:서울': { id: 3300128, name: '서울' },
  '3:부산': { id: 3300108, name: '부산' },
  '4:부산종합버스터미널': { id: 4000156, name: '부산종합버스터미널' },
};

export const DESTINATIONS = [
  {
    id: 'busan', name: 'Busan', region: 'kr', interest: 5, suggest: '2–3 nights',
    why: 'Coastal temples (Haedong Yonggungsa), Gamcheon Culture Village, markets and harbour walks, all on the subway.',
    tags: ['scenery', 'culture', 'architecture'],
    train: { names: ['부산'], from: '서울' }, bus: ['부산종합버스터미널', '부산'], flight: { from: 'SEL', serp: 'GMP', to: 'PUS' },
    hotel: 'hostel in Busan',
  },
  {
    id: 'jeju', name: 'Jeju Island', region: 'kr', interest: 4, suggest: '3 nights',
    why: 'Volcanic coast, Seongsan Ilchulbong and the Olle walking trails; the island bus network covers the main sights.',
    tags: ['scenery', 'walking'],
    flight: { from: 'SEL', serp: 'GMP', to: 'CJU' }, flightOnly: true,
    hotel: 'hostel in Jeju City',
  },
  {
    id: 'gyeongju', name: 'Gyeongju', region: 'kr', interest: 5, suggest: '2 nights',
    why: 'Former Silla capital: Bulguksa, Seokguram, royal tombs and Donggung Palace, walkable or by city bus.',
    tags: ['history', 'architecture'],
    train: { names: ['신경주', '경주'], from: '서울' }, bus: ['경주'],
    hotel: 'hostel in Gyeongju',
  },
  {
    id: 'jeonju', name: 'Jeonju', region: 'kr', interest: 5, suggest: '1–2 nights',
    why: 'Jeonju Hanok Village, Gyeonggijeon Shrine and some of Korea’s best-known food, all on foot.',
    tags: ['history', 'architecture', 'culture'],
    train: { names: ['전주'], from: '용산' }, bus: ['전주'],
    hotel: 'guesthouse in Jeonju Hanok Village',
  },
  {
    id: 'gangneung', name: 'Gangneung', region: 'kr', interest: 4, suggest: '2 nights',
    why: 'East Sea beaches, Ojukheon and Gyeongpodae, plus the coffee street, reachable by KTX in about two hours.',
    tags: ['scenery', 'history'],
    train: { names: ['강릉'], from: '서울' }, bus: ['강릉'],
    hotel: 'hostel in Gangneung',
  },
  {
    id: 'sokcho', name: 'Sokcho', region: 'kr', interest: 4, suggest: '2 nights',
    why: 'Seoraksan National Park hikes and a fishing-port town, linked by local bus.',
    tags: ['scenery', 'walking'],
    bus: ['속초'],
    hotel: 'hostel in Sokcho',
  },
  {
    id: 'yeosu', name: 'Yeosu', region: 'kr', interest: 4, suggest: '2 nights',
    why: 'Harbour views, Hyangiram Hermitage on a sea cliff and Odongdo island walks.',
    tags: ['scenery', 'history'],
    train: { names: ['여수EXPO', '여수엑스포'], from: '용산' }, bus: ['여수'], flight: { from: 'SEL', serp: 'GMP', to: 'RSU' },
    hotel: 'hostel in Yeosu',
  },
  {
    id: 'suncheon', name: 'Suncheon', region: 'kr', interest: 4, suggest: '1–2 nights',
    why: 'Suncheonman Bay wetlands, the Naganeupseong folk village and Seonamsa temple.',
    tags: ['scenery', 'history'],
    train: { names: ['순천'], from: '용산' }, bus: ['순천'],
    hotel: 'guesthouse in Suncheon',
  },
  {
    id: 'andong', name: 'Andong', region: 'kr', interest: 5, suggest: '2 nights',
    why: 'Hahoe Folk Village (UNESCO), Byeongsan Seowon and traditional Confucian culture.',
    tags: ['history', 'architecture', 'culture'],
    train: { names: ['안동'], from: '청량리' }, bus: ['안동'],
    hotel: 'guesthouse in Andong',
  },
  {
    id: 'daegu', name: 'Daegu', region: 'kr', interest: 3, suggest: '1–2 nights',
    why: 'Modern history alleys (Cheongna Hill, Gyesan Cathedral), Seomun Market and Donghwasa temple.',
    tags: ['history', 'culture'],
    train: { names: ['동대구'], from: '서울' }, bus: ['동대구'],
    hotel: 'hostel in Daegu',
  },
  {
    id: 'tongyeong', name: 'Tongyeong', region: 'kr', interest: 4, suggest: '2 nights',
    why: 'Harbour town with island ferries, the Dongpirang mural village and a cable car over the islands.',
    tags: ['scenery', 'culture'],
    bus: ['통영'],
    hotel: 'guesthouse in Tongyeong',
  },
  {
    id: 'mokpo', name: 'Mokpo', region: 'kr', interest: 3, suggest: '1–2 nights',
    why: 'Japanese-era modern history streets, Yudalsan park and the marine cable car.',
    tags: ['history', 'scenery'],
    train: { names: ['목포'], from: '용산' }, bus: ['목포'],
    hotel: 'guesthouse in Mokpo',
  },
  {
    id: 'chuncheon', name: 'Chuncheon', region: 'kr', interest: 3, suggest: '1 night',
    why: 'Nami Island, Soyang River walks and lakeside cycling, close enough for a short trip.',
    tags: ['scenery', 'walking'],
    train: { names: ['춘천'], from: '용산' }, bus: ['춘천'],
    hotel: 'guesthouse in Chuncheon',
  },
  {
    id: 'gongju', name: 'Gongju', region: 'kr', interest: 4, suggest: '1 night',
    why: 'Baekje-era Gongsanseong Fortress and royal tombs (UNESCO), compact and walkable.',
    tags: ['history', 'architecture'],
    bus: ['공주'],
    hotel: 'guesthouse in Gongju',
  },

  // Nearby countries: eligible from April 2027 (see koreaOnlyThrough in the report settings).
  {
    id: 'fukuoka', name: 'Fukuoka', region: 'intl', country: 'Japan', interest: 4, suggest: '3 nights',
    why: 'Shrines in Dazaifu, the Ohori Park and Hakata old town, all by subway and train; the closest Japanese city.',
    tags: ['history', 'culture'],
    flight: { from: 'SEL', serp: 'ICN', to: 'FUK' },
    hotel: 'hostel in Fukuoka',
  },
  {
    id: 'osaka', name: 'Osaka and Kyoto', region: 'intl', country: 'Japan', interest: 5, suggest: '4 nights',
    why: 'Osaka Castle, then temples and old streets in Kyoto and Nara by local train.',
    tags: ['history', 'architecture', 'culture'],
    flight: { from: 'SEL', serp: 'ICN', to: 'OSA' },
    hotel: 'hostel in Osaka',
  },
  {
    id: 'tokyo', name: 'Tokyo', region: 'intl', country: 'Japan', interest: 4, suggest: '4 nights',
    why: 'Asakusa, Meiji Shrine and walkable neighbourhoods on an extensive rail network.',
    tags: ['culture', 'architecture'],
    flight: { from: 'SEL', serp: 'ICN', to: 'TYO' },
    hotel: 'hostel in Tokyo',
  },
  {
    id: 'taipei', name: 'Taipei', region: 'intl', country: 'Taiwan', interest: 4, suggest: '3–4 nights',
    why: 'Temples, night markets for food, Jiufen’s old streets and hiking trails, all on the MRT and buses.',
    tags: ['culture', 'scenery'],
    flight: { from: 'SEL', serp: 'ICN', to: 'TPE' },
    hotel: 'hostel in Taipei',
  },
  {
    id: 'hongkong', name: 'Hong Kong', region: 'intl', country: 'Hong Kong', interest: 3, suggest: '3 nights',
    why: 'Harbour ferries, Victoria Peak and hiking trails close to the city.',
    tags: ['scenery', 'architecture'],
    flight: { from: 'SEL', serp: 'ICN', to: 'HKG' },
    hotel: 'hostel in Hong Kong',
  },
  {
    id: 'sapporo', name: 'Sapporo and Otaru', region: 'intl', country: 'Japan', interest: 3, suggest: '3 nights',
    why: 'Snow festival season in February, Otaru canal and historic buildings, by train.',
    tags: ['scenery', 'architecture'],
    flight: { from: 'SEL', serp: 'ICN', to: 'SPK' },
    hotel: 'hostel in Sapporo',
  },
];

// Booking pages (the report links here when a provider gives no direct link).
export const BOOKING = {
  train: { label: 'Korail (Let’s Korail)', url: 'https://www.letskorail.com/' },
  bus: { label: 'Kobus express bus', url: 'https://www.kobus.co.kr/' },
};

// Food, local transport and sights for each destination: TravelWatch's own guide figures, not live prices.
// No free source prices meals or entry tickets, so these are typical budget amounts reviewed by hand
// (GUIDE_REVIEWED). The report labels them "guide" and adds them to the estimated trip total.
//   cur     local currency
//   food    budget meals per person per day (casual restaurants, markets, no alcohol)
//   local   local buses, subway or trains per day
//   eat     local dishes worth trying
//   sights  places that fit the report's interests; fee = adult entry in cur (0 = free), null = check on site
export const GUIDE_REVIEWED = '2026-12';
export const GUIDE = {
  busan: { cur: 'KRW', food: 30000, local: 6000, eat: 'Dwaeji gukbap (pork soup), milmyeon, Jagalchi fish market',
    sights: [{ name: 'Haedong Yonggungsa Temple', fee: 0 }, { name: 'Gamcheon Culture Village', fee: 0 }, { name: 'Taejongdae cliffs', fee: 0 }, { name: 'Beomeosa Temple', fee: 0 }] },
  jeju: { cur: 'KRW', food: 35000, local: 7000, eat: 'Black pork, abalone porridge, tangerines',
    sights: [{ name: 'Seongsan Ilchulbong', fee: 5000 }, { name: 'Manjanggul lava tube', fee: 4000 }, { name: 'Jeju Olle trail (one section)', fee: 0 }, { name: 'Jeju Mokgwana (old government office)', fee: 1500 }] },
  gyeongju: { cur: 'KRW', food: 28000, local: 5000, eat: 'Ssambap (leaf wraps), Gyeongju bread, Hwangnam bread',
    sights: [{ name: 'Bulguksa Temple', fee: 0 }, { name: 'Seokguram Grotto', fee: 0 }, { name: 'Donggung Palace and Wolji Pond', fee: 3000 }, { name: 'Daereungwon royal tombs', fee: null }, { name: 'Gyeongju National Museum', fee: 0 }] },
  jeonju: { cur: 'KRW', food: 28000, local: 3000, eat: 'Jeonju bibimbap, kongnamul gukbap (bean-sprout soup), choco pie',
    sights: [{ name: 'Jeonju Hanok Village', fee: 0 }, { name: 'Gyeonggijeon Shrine', fee: 3000 }, { name: 'Jeondong Cathedral', fee: 0 }, { name: 'Omokdae and Pungnammun Gate', fee: 0 }] },
  gangneung: { cur: 'KRW', food: 30000, local: 5000, eat: 'Chodang sundubu (soft tofu), coffee street',
    sights: [{ name: 'Ojukheon', fee: 3000 }, { name: 'Gyeongpodae Pavilion and lake', fee: 0 }, { name: 'Anmok coffee street and beach', fee: 0 }, { name: 'Jeongdongjin sunrise coast', fee: 0 }] },
  sokcho: { cur: 'KRW', food: 30000, local: 5000, eat: 'Abai sundae, squid dishes, Sokcho Jungang Market',
    sights: [{ name: 'Seoraksan National Park', fee: 0 }, { name: 'Seorak cable car', fee: null }, { name: 'Abai Village and the gaetbae ferry', fee: 500 }, { name: 'Yeonggeumjeong pavilion', fee: 0 }] },
  yeosu: { cur: 'KRW', food: 30000, local: 5000, eat: 'Gat kimchi, seafood set meals, gejang (marinated crab)',
    sights: [{ name: 'Hyangiram Hermitage', fee: 0 }, { name: 'Odongdo island walk', fee: 0 }, { name: 'Jinnamgwan Hall', fee: 0 }, { name: 'Yeosu marine cable car', fee: null }] },
  suncheon: { cur: 'KRW', food: 28000, local: 5000, eat: 'Gukbap and Jeolla-style set meals (hanjeongsik)',
    sights: [{ name: 'Suncheonman Bay wetlands and national garden', fee: null }, { name: 'Naganeupseong Folk Village', fee: 4000 }, { name: 'Seonamsa Temple', fee: 0 }, { name: 'Songgwangsa Temple', fee: 0 }] },
  andong: { cur: 'KRW', food: 28000, local: 6000, eat: 'Andong jjimdak (braised chicken), heotjesabap, grilled mackerel',
    sights: [{ name: 'Hahoe Folk Village', fee: 5000 }, { name: 'Byeongsan Seowon', fee: 0 }, { name: 'Dosan Seowon', fee: 0 }, { name: 'Woryeonggyo Bridge', fee: 0 }] },
  daegu: { cur: 'KRW', food: 28000, local: 5000, eat: 'Makchang, Seomun Market noodles, napjak mandu',
    sights: [{ name: 'Cheongna Hill and the modern history alleys', fee: 0 }, { name: 'Gyesan Cathedral', fee: 0 }, { name: 'Seomun Market', fee: 0 }, { name: 'Donghwasa Temple', fee: 0 }] },
  tongyeong: { cur: 'KRW', food: 30000, local: 5000, eat: 'Chungmu gimbap, oysters, honey bread (kkulppang)',
    sights: [{ name: 'Dongpirang mural village', fee: 0 }, { name: 'Hallyeosu cable car', fee: null }, { name: 'Sebyeonggwan Hall', fee: null }, { name: 'Island ferry (for example to Yokjido)', fee: null }] },
  mokpo: { cur: 'KRW', food: 30000, local: 5000, eat: 'Nakji (octopus) dishes, seafood set meals',
    sights: [{ name: 'Modern history streets and the former Japanese consulate', fee: 0 }, { name: 'Yudalsan park', fee: 0 }, { name: 'Mokpo marine cable car', fee: null }] },
  chuncheon: { cur: 'KRW', food: 28000, local: 5000, eat: 'Dakgalbi, makguksu (buckwheat noodles)',
    sights: [{ name: 'Nami Island', fee: null }, { name: 'Soyang River skywalk', fee: 0 }, { name: 'Gangchon rail bike', fee: null }] },
  gongju: { cur: 'KRW', food: 26000, local: 4000, eat: 'Chestnut dishes, gukbap',
    sights: [{ name: 'Gongsanseong Fortress', fee: 1200 }, { name: 'Songsan-ri royal tombs (King Muryeong)', fee: 1500 }, { name: 'Gongju National Museum', fee: 0 }, { name: 'Magoksa Temple', fee: 0 }] },
  fukuoka: { cur: 'JPY', food: 3500, local: 1000, eat: 'Hakata ramen, mentaiko, yatai food stalls',
    sights: [{ name: 'Dazaifu Tenmangu Shrine', fee: 0 }, { name: 'Ohori Park and Fukuoka Castle ruins', fee: 0 }, { name: 'Kushida Shrine', fee: 0 }, { name: 'Tochoji Temple', fee: 0 }] },
  osaka: { cur: 'JPY', food: 3500, local: 1500, eat: 'Okonomiyaki, takoyaki, Kyoto tofu and Nishiki Market',
    sights: [{ name: 'Osaka Castle main tower', fee: 1200 }, { name: 'Fushimi Inari Taisha', fee: 0 }, { name: 'Kinkaku-ji', fee: 500 }, { name: 'Kiyomizu-dera', fee: 500 }, { name: 'Nara Park and Todai-ji', fee: 800 }] },
  tokyo: { cur: 'JPY', food: 3500, local: 1000, eat: 'Soba, tonkatsu, depachika food halls',
    sights: [{ name: 'Senso-ji, Asakusa', fee: 0 }, { name: 'Meiji Shrine', fee: 0 }, { name: 'Imperial Palace East Gardens', fee: 0 }, { name: 'Yanaka old town walk', fee: 0 }] },
  taipei: { cur: 'TWD', food: 700, local: 150, eat: 'Beef noodle soup, xiaolongbao, market snacks',
    sights: [{ name: 'Longshan Temple', fee: 0 }, { name: 'Chiang Kai-shek Memorial Hall', fee: 0 }, { name: 'Jiufen old street', fee: 0 }, { name: 'Elephant Mountain trail', fee: 0 }] },
  hongkong: { cur: 'HKD', food: 300, local: 80, eat: 'Dim sum, wonton noodles, cha chaan teng set meals',
    sights: [{ name: 'Star Ferry across the harbour', fee: 5 }, { name: 'Victoria Peak (tram return)', fee: null }, { name: 'Man Mo Temple', fee: 0 }, { name: 'Dragon’s Back trail', fee: 0 }] },
  sapporo: { cur: 'JPY', food: 3500, local: 1500, eat: 'Miso ramen, soup curry, Otaru seafood',
    sights: [{ name: 'Otaru Canal', fee: 0 }, { name: 'Hokkaido Shrine', fee: 0 }, { name: 'Former Hokkaido Government Office (Red Brick)', fee: 0 }, { name: 'Sapporo Clock Tower', fee: 200 }] },
};
// Used only if the exchange-rate service is down (won per unit, rough).
export const FALLBACK_KRW_PER = { KRW: 1, JPY: 9.5, TWD: 45, HKD: 185 };
