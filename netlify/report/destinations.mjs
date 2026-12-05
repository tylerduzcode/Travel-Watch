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

/* ================= Where the report starts from ================= */
// Seoul until the month before minneapolisFrom (report settings), then Minneapolis.
//   nights / longNights  trip lengths priced (Seoul: a weekend; Minneapolis: one week, with a two-week total too)
//   startDay             weekday trips start on (5 = Friday, 6 = Saturday); minLead = days ahead the first one may be
//   weights              how the overall score balances cost, travel time and fit with your interests
export const ORIGINS = {
  seoul: { id: 'seoul', name: 'Seoul', cur: 'KRW', tz: 'Asia/Seoul', tzLabel: 'Korea time', gl: 'kr', serp: 'ICN',
    nights: 2, longNights: null, startDay: 5, minLead: 5, trip: 'weekend',
    weights: { cost: 0.5, time: 0.2, interest: 0.3 }, quickMin: 90, slowMin: 450 },
  msp: { id: 'msp', name: 'Minneapolis', cur: 'USD', tz: 'America/Chicago', tzLabel: 'Minneapolis time', gl: 'us', serp: 'MSP',
    nights: 7, longNights: 14, startDay: 6, minLead: 10, trip: 'week',
    weights: { cost: 0.7, time: 0.1, interest: 0.2 }, quickMin: 180, slowMin: 1080 },
};

/* ================= Minneapolis (from July 2027) ================= */
// Week-long and two-week trips by air from MSP across the United States, Canada, Mexico, Central and South
// America. Chosen like the Seoul list (history, architecture, scenery, culture, manageable without a car),
// leaving out places already visited (VISITED below).
//
// flight: to = code for cached fares (a city code covers all its airports); serpTo = airports for Google Flights.
// Their guide figures are in US dollars and include `stay`: a typical budget night (hostel bed or simple private
// room), used only until the report has a real hostel price for that destination.

// Places already visited, so the report doesn't suggest them. None of the destinations below are in these places;
// to drop another destination later, delete it from the list below (and add the place here as a record).
export const VISITED = [
  'San Francisco', 'Los Angeles', 'New York City', 'Puerto Rico', 'South Dakota', 'Chicago', 'Wisconsin', 'Iowa',
  'most of the Midwest', 'Europe', 'South Korea', 'Vietnam', 'Thailand',
];

const msp = (to, serpTo) => ({ from: 'MSP', serp: 'MSP', to, serpTo: serpTo || to });
DESTINATIONS.push(
  // United States
  { id: 'dc', home: 'msp', name: 'Washington, D.C.', region: 'us', country: 'United States', interest: 5, suggest: '6–8 nights',
    why: 'Free Smithsonian museums, the National Mall monuments, the Capitol and Georgetown, all on the Metro.',
    tags: ['history', 'architecture', 'culture'], flight: msp('WAS', 'DCA,IAD,BWI'), hotel: 'hostel in Washington DC' },
  { id: 'boston', home: 'msp', name: 'Boston', region: 'us', country: 'United States', interest: 5, suggest: '5–7 nights',
    why: 'The Freedom Trail, Beacon Hill and colonial history, with day trips to Salem and Cape Cod by train and ferry.',
    tags: ['history', 'architecture'], flight: msp('BOS'), hotel: 'hostel in Boston' },
  { id: 'philadelphia', home: 'msp', name: 'Philadelphia', region: 'us', country: 'United States', interest: 4, suggest: '5–7 nights',
    why: 'Independence Hall, the Liberty Bell, Old City streets and big art museums, walkable and on transit.',
    tags: ['history', 'architecture', 'culture'], flight: msp('PHL'), hotel: 'hostel in Philadelphia' },
  { id: 'neworleans', home: 'msp', name: 'New Orleans', region: 'us', country: 'United States', interest: 5, suggest: '5–7 nights',
    why: 'The French Quarter, Garden District mansions by streetcar, live jazz and Creole food.',
    tags: ['culture', 'architecture', 'history'], flight: msp('MSY'), hotel: 'hostel in New Orleans' },
  { id: 'charleston', home: 'msp', name: 'Charleston and Savannah', region: 'us', country: 'United States', interest: 4, suggest: '7 nights',
    why: 'Two of the best-kept historic cities in the South, with old streets and squares; linked by Amtrak or bus.',
    tags: ['history', 'architecture'], flight: msp('CHS'), hotel: 'hostel in Charleston SC' },
  { id: 'seattle', home: 'msp', name: 'Seattle', region: 'us', country: 'United States', interest: 4, suggest: '6–8 nights',
    why: 'Pike Place, ferries to Bainbridge Island and mountain views; light rail from the airport.',
    tags: ['scenery', 'culture'], flight: msp('SEA'), hotel: 'hostel in Seattle' },
  { id: 'portland', home: 'msp', name: 'Portland, Oregon', region: 'us', country: 'United States', interest: 3, suggest: '5–7 nights',
    why: 'Gardens, food carts and bookshops, with the Columbia River Gorge waterfalls reachable by shuttle.',
    tags: ['scenery', 'culture'], flight: msp('PDX'), hotel: 'hostel in Portland Oregon' },
  { id: 'sandiego', home: 'msp', name: 'San Diego', region: 'us', country: 'United States', interest: 3, suggest: '6–8 nights',
    why: 'Balboa Park, Old Town and the coast by trolley.',
    tags: ['scenery', 'culture'], flight: msp('SAN'), hotel: 'hostel in San Diego' },
  { id: 'honolulu', home: 'msp', name: 'Honolulu (Oʻahu)', region: 'us', country: 'United States', interest: 4, suggest: '7–10 nights',
    why: 'Pearl Harbor, ʻIolani Palace, Diamond Head and the North Shore, all on TheBus.',
    tags: ['scenery', 'history'], flight: msp('HNL'), hotel: 'hostel in Honolulu' },
  { id: 'miami', home: 'msp', name: 'Miami', region: 'us', country: 'United States', interest: 3, suggest: '5–7 nights',
    why: 'Art Deco South Beach, Little Havana and the Everglades by tour.',
    tags: ['architecture', 'culture'], flight: msp('MIA'), hotel: 'hostel in Miami Beach' },
  // Canada
  { id: 'montreal', home: 'msp', name: 'Montréal', region: 'canada', country: 'Canada', interest: 5, suggest: '5–7 nights',
    why: 'Old Montréal’s stone streets, Mount Royal and French-Canadian food, all on the metro.',
    tags: ['history', 'architecture', 'culture'], flight: msp('YMQ', 'YUL'), hotel: 'hostel in Montreal' },
  { id: 'quebec', home: 'msp', name: 'Québec City', region: 'canada', country: 'Canada', interest: 5, suggest: '4–6 nights',
    why: 'The only walled city north of Mexico (UNESCO), Château Frontenac and Montmorency Falls.',
    tags: ['history', 'architecture'], flight: msp('YQB'), hotel: 'hostel in Quebec City' },
  { id: 'vancouver', home: 'msp', name: 'Vancouver', region: 'canada', country: 'Canada', interest: 4, suggest: '6–8 nights',
    why: 'Stanley Park, Gastown, ferries to Victoria and mountain hikes reachable by bus.',
    tags: ['scenery', 'culture'], flight: msp('YVR'), hotel: 'hostel in Vancouver' },
  { id: 'toronto', home: 'msp', name: 'Toronto and Niagara', region: 'canada', country: 'Canada', interest: 3, suggest: '5–7 nights',
    why: 'Neighbourhood food, the Distillery District and Niagara Falls by GO train.',
    tags: ['culture', 'scenery'], flight: msp('YTO', 'YYZ'), hotel: 'hostel in Toronto' },
  // Mexico and Central America
  { id: 'mexicocity', home: 'msp', name: 'Mexico City', region: 'latam', country: 'Mexico', interest: 5, suggest: '7–10 nights',
    why: 'Teotihuacan’s pyramids, the historic centre (UNESCO), great museums and food, on a very cheap metro.',
    tags: ['history', 'architecture', 'culture'], flight: msp('MEX'), hotel: 'hostel in Mexico City' },
  { id: 'oaxaca', home: 'msp', name: 'Oaxaca', region: 'latam', country: 'Mexico', interest: 5, suggest: '7 nights',
    why: 'Colonial centre, Monte Albán ruins, markets and some of Mexico’s best food.',
    tags: ['history', 'culture', 'architecture'], flight: msp('OAX'), hotel: 'hostel in Oaxaca' },
  { id: 'merida', home: 'msp', name: 'Mérida and the Yucatán', region: 'latam', country: 'Mexico', interest: 5, suggest: '8–12 nights',
    why: 'Chichén Itzá and Uxmal, cenotes and colonial towns, all reachable by ADO bus.',
    tags: ['history', 'scenery', 'architecture'], flight: msp('MID'), hotel: 'hostel in Merida Mexico' },
  { id: 'guadalajara', home: 'msp', name: 'Guadalajara', region: 'latam', country: 'Mexico', interest: 3, suggest: '5–7 nights',
    why: 'Orozco murals, Tlaquepaque crafts and day trips to Tequila and Lake Chapala.',
    tags: ['culture', 'architecture'], flight: msp('GDL'), hotel: 'hostel in Guadalajara' },
  { id: 'antigua', home: 'msp', name: 'Antigua, Guatemala', region: 'latam', country: 'Guatemala', interest: 5, suggest: '8–12 nights',
    why: 'Colonial ruins under volcanoes, plus Lake Atitlán by shuttle; one of the cheapest places on the list once there.',
    tags: ['history', 'architecture', 'scenery'], flight: msp('GUA'), hotel: 'hostel in Antigua Guatemala' },
  { id: 'costarica', home: 'msp', name: 'Costa Rica', region: 'latam', country: 'Costa Rica', interest: 4, suggest: '8–12 nights',
    why: 'Cloud forests, volcanoes and wildlife, linked by tourist shuttles and public buses.',
    tags: ['scenery'], flight: msp('SJO'), hotel: 'hostel in San Jose Costa Rica' },
  { id: 'panama', home: 'msp', name: 'Panama City', region: 'latam', country: 'Panama', interest: 3, suggest: '5–7 nights',
    why: 'Casco Viejo (UNESCO), the Panama Canal locks and island trips; uses US dollars.',
    tags: ['history', 'architecture'], flight: msp('PTY'), hotel: 'hostel in Panama City' },
  // South America
  { id: 'cartagena', home: 'msp', name: 'Cartagena', region: 'latam', country: 'Colombia', interest: 5, suggest: '6–8 nights',
    why: 'A walled colonial old town on the Caribbean, with island boat trips.',
    tags: ['history', 'architecture', 'scenery'], flight: msp('CTG'), hotel: 'hostel in Cartagena' },
  { id: 'medellin', home: 'msp', name: 'Medellín', region: 'latam', country: 'Colombia', interest: 4, suggest: '7–10 nights',
    why: 'Cable cars over the hills, Comuna 13, and coffee country and Guatapé by bus.',
    tags: ['culture', 'scenery'], flight: msp('MDE'), hotel: 'hostel in Medellin' },
  { id: 'peru', home: 'msp', name: 'Lima and Cusco (Machu Picchu)', region: 'latam', country: 'Peru', interest: 5, suggest: '10–14 nights',
    why: 'The Inca capital Cusco, the Sacred Valley and Machu Picchu by train, plus Lima’s food.',
    tags: ['history', 'scenery', 'architecture'], flight: msp('LIM'), hotel: 'hostel in Cusco' },
  { id: 'quito', home: 'msp', name: 'Quito', region: 'latam', country: 'Ecuador', interest: 4, suggest: '8–12 nights',
    why: 'A preserved colonial centre (UNESCO), the equator monument and Andean markets; uses US dollars.',
    tags: ['history', 'architecture', 'scenery'], flight: msp('UIO'), hotel: 'hostel in Quito' },
  { id: 'buenosaires', home: 'msp', name: 'Buenos Aires', region: 'latam', country: 'Argentina', interest: 4, suggest: '10–14 nights',
    why: 'Grand boulevards, tango in San Telmo and Recoleta, with a ferry day trip to Uruguay.',
    tags: ['architecture', 'culture'], flight: msp('BUE', 'EZE'), hotel: 'hostel in Buenos Aires' },
  { id: 'santiago', home: 'msp', name: 'Santiago and Valparaíso', region: 'latam', country: 'Chile', interest: 3, suggest: '8–12 nights',
    why: 'Andes views, then Valparaíso’s colourful hillside port by bus.',
    tags: ['scenery', 'culture'], flight: msp('SCL'), hotel: 'hostel in Santiago Chile' },
  { id: 'rio', home: 'msp', name: 'Rio de Janeiro', region: 'latam', country: 'Brazil', interest: 4, suggest: '8–12 nights',
    why: 'Sugarloaf, Christ the Redeemer, Santa Teresa and the beaches, on the metro.',
    tags: ['scenery', 'culture'], flight: msp('RIO', 'GIG'), hotel: 'hostel in Rio de Janeiro' },
);

// US-dollar guide figures for the Minneapolis destinations (reviewed with GUIDE_REVIEWED): stay per night,
// food per day, local transport per day, dishes to try, sights with entry fees (null = check on site).
const usd = (stay, food, local, eat, sights) => ({ cur: 'USD', stay, food, local, eat, sights: sights.map(([name, fee]) => ({ name, fee })) });
Object.assign(GUIDE, {
  dc: usd(45, 45, 8, 'Half-smokes, Ethiopian food on U Street, Eastern Market', [['Smithsonian museums', 0], ['National Mall monuments', 0], ['U.S. Capitol tour', 0], ['Library of Congress', 0]]),
  boston: usd(60, 50, 8, 'Clam chowder, lobster rolls, North End bakeries', [['Freedom Trail', 0], ['USS Constitution', 0], ['Museum of Fine Arts', 27], ['Salem day trip (train)', null]]),
  philadelphia: usd(45, 40, 7, 'Cheesesteaks, Reading Terminal Market, soft pretzels', [['Independence Hall', 1], ['Liberty Bell', 0], ['Philadelphia Museum of Art', 30], ['Eastern State Penitentiary', 21]]),
  neworleans: usd(35, 45, 6, 'Gumbo, beignets, po’boys, crawfish', [['French Quarter walk', 0], ['Garden District by streetcar', 0], ['National WWII Museum', 36], ['Preservation Hall jazz', null]]),
  charleston: usd(50, 45, 6, 'Shrimp and grits, Lowcountry boil, pralines in Savannah', [['Historic Charleston walk', 0], ['Fort Sumter ferry', 37], ['Savannah squares', 0], ['Bonaventure Cemetery', 0]]),
  seattle: usd(45, 45, 8, 'Pike Place seafood, teriyaki, coffee', [['Pike Place Market', 0], ['Bainbridge Island ferry', 10], ['Kerry Park view', 0], ['Museum of Pop Culture', 35]]),
  portland: usd(40, 40, 6, 'Food carts, doughnuts, Pacific Northwest seafood', [['International Rose Test Garden', 0], ['Japanese Garden', 23], ['Powell’s Books', 0], ['Multnomah Falls (shuttle)', null]]),
  sandiego: usd(40, 40, 7, 'Fish tacos, California burritos', [['Balboa Park', 0], ['Old Town San Diego', 0], ['USS Midway Museum', 36], ['La Jolla Cove', 0]]),
  honolulu: usd(50, 45, 5, 'Poke, plate lunches, shave ice', [['Pearl Harbor (USS Arizona)', 0], ['ʻIolani Palace', 27], ['Diamond Head hike', 5], ['North Shore by bus', 0]]),
  miami: usd(40, 40, 6, 'Cuban sandwiches and cafecito in Little Havana, stone crab', [['Art Deco District walk', 0], ['Little Havana', 0], ['Vizcaya Museum', 25], ['Everglades tour', null]]),
  montreal: usd(35, 40, 8, 'Poutine, bagels, smoked meat', [['Old Montréal', 0], ['Notre-Dame Basilica', 12], ['Mount Royal', 0], ['Jean-Talon Market', 0]]),
  quebec: usd(35, 40, 5, 'Tourtière, maple treats, crêpes', [['Old Québec walls and streets', 0], ['Château Frontenac area', 0], ['Citadelle of Québec', 17], ['Montmorency Falls', 6]]),
  vancouver: usd(45, 40, 8, 'Sushi, dim sum, salmon', [['Stanley Park', 0], ['Gastown', 0], ['Granville Island', 0], ['Lynn Canyon suspension bridge', 0]]),
  toronto: usd(40, 40, 8, 'Peameal bacon sandwich, Kensington Market food', [['Distillery District', 0], ['Royal Ontario Museum', 20], ['Niagara Falls (GO train)', 0], ['Toronto Islands ferry', 6]]),
  mexicocity: usd(15, 18, 2, 'Tacos al pastor, mole, churros, market food', [['Teotihuacan', 6], ['Museo Nacional de Antropología', 6], ['Historic centre and Zócalo', 0], ['Frida Kahlo Museum', 16]]),
  oaxaca: usd(14, 16, 2, 'Mole, tlayudas, chocolate', [['Monte Albán', 6], ['Santo Domingo church and museum', 6], ['Hierve el Agua', 4], ['Mercado 20 de Noviembre', 0]]),
  merida: usd(15, 16, 4, 'Cochinita pibil, panuchos, marquesitas', [['Chichén Itzá', 37], ['Uxmal', 30], ['Cenote swim', 8], ['Mérida historic centre', 0]]),
  guadalajara: usd(14, 16, 2, 'Tortas ahogadas, birria', [['Hospicio Cabañas murals', 5], ['Tlaquepaque', 0], ['Tequila town day trip', null], ['Guadalajara Cathedral', 0]]),
  antigua: usd(12, 15, 3, 'Pepián, jocón, fresh coffee', [['Antigua churches and ruins', 6], ['Cerro de la Cruz view', 0], ['Pacaya volcano hike', null], ['Lake Atitlán (shuttle)', null]]),
  costarica: usd(18, 20, 6, 'Gallo pinto, casados, fresh fruit', [['Arenal Volcano National Park', 15], ['Monteverde cloud forest', 26], ['Manuel Antonio National Park', 18], ['San José central market', 0]]),
  panama: usd(18, 20, 3, 'Ceviche at the fish market, sancocho', [['Casco Viejo', 0], ['Miraflores Locks (Panama Canal)', 20], ['Ancon Hill', 0], ['Taboga Island ferry', null]]),
  cartagena: usd(15, 20, 3, 'Arepas de huevo, ceviche, fresh juices', [['Walled old town', 0], ['Castillo San Felipe', 10], ['Getsemaní street art', 0], ['Rosario Islands boat trip', null]]),
  medellin: usd(12, 15, 2, 'Bandeja paisa, arepas, coffee', [['Metrocable to Parque Arví', 2], ['Comuna 13 walk', 0], ['Guatapé and El Peñol', 7], ['Botero Plaza', 0]]),
  peru: usd(12, 15, 3, 'Ceviche, lomo saltado, Andean potatoes', [['Machu Picchu entry', 55], ['Machu Picchu train (return)', null], ['Sacred Valley tourist ticket', 38], ['Lima historic centre', 0]]),
  quito: usd(12, 15, 2, 'Locro de papa, empanadas, hornado', [['Old town churches', 5], ['TelefériQo cable car', 9], ['Mitad del Mundo', 5], ['Otavalo market (bus)', 0]]),
  buenosaires: usd(15, 22, 2, 'Steak at a parrilla, empanadas, dulce de leche', [['Recoleta Cemetery', 18], ['San Telmo market', 0], ['Teatro Colón tour', 30], ['Colonia, Uruguay by ferry', null]]),
  santiago: usd(20, 22, 3, 'Empanadas de pino, completos, seafood in Valparaíso', [['Cerro San Cristóbal', 0], ['Valparaíso hills', 0], ['Museum of Memory', 0], ['La Chascona (Neruda house)', 12]]),
  rio: usd(18, 20, 3, 'Feijoada, açaí, pão de queijo', [['Christ the Redeemer', 18], ['Sugarloaf cable car', 32], ['Santa Teresa and Selarón Steps', 0], ['Copacabana and Ipanema', 0]]),
});

/* ================= Booking links ================= */
// Airline websites, matched against the airline names fares come with. The report links the airline of the
// cheapest fare, plus the main airline at the starting airport (HOME_AIRLINE).
export const AIRLINES = {
  'Delta': 'https://www.delta.com/', 'Sun Country': 'https://www.suncountry.com/', 'United': 'https://www.united.com/',
  'American': 'https://www.aa.com/', 'Southwest': 'https://www.southwest.com/', 'Alaska': 'https://www.alaskaair.com/',
  'JetBlue': 'https://www.jetblue.com/', 'Frontier': 'https://www.flyfrontier.com/', 'Spirit': 'https://www.spirit.com/',
  'Air Canada': 'https://www.aircanada.com/', 'WestJet': 'https://www.westjet.com/', 'Porter': 'https://www.flyporter.com/',
  'Aeromexico': 'https://www.aeromexico.com/', 'Aeroméxico': 'https://www.aeromexico.com/', 'Volaris': 'https://www.volaris.com/',
  'Viva Aerobus': 'https://www.vivaaerobus.com/', 'Copa': 'https://www.copaair.com/', 'Avianca': 'https://www.avianca.com/',
  'LATAM': 'https://www.latamairlines.com/', 'Aerolineas Argentinas': 'https://www.aerolineas.com.ar/', 'Hawaiian': 'https://www.hawaiianairlines.com/',
  'Korean Air': 'https://www.koreanair.com/', 'Asiana': 'https://flyasiana.com/', 'Jeju Air': 'https://www.jejuair.net/',
  'Jin Air': 'https://www.jinair.com/', "T'way": 'https://www.twayair.com/', 'Air Busan': 'https://www.airbusan.com/',
  'Air Seoul': 'https://flyairseoul.com/', 'Peach': 'https://www.flypeach.com/', 'ZIPAIR': 'https://www.zipair.net/',
};
export const HOME_AIRLINE = { msp: { name: 'Delta', url: 'https://www.delta.com/' }, seoul: { name: 'Korean Air', url: 'https://www.koreanair.com/' } };

// Where a rental car is worth it. Everywhere else the trip works on foot, transit, buses and tours.
//   need: 'useful' (most visitors drive) or 'optional' (a day or two helps)
export const CAR = {
  jeju: { need: 'optional', why: 'Island buses reach the main sights; a car makes the east coast easier. Needs an International Driving Permit.' },
  charleston: { need: 'optional', why: 'For plantations and beaches outside town; Charleston and Savannah are linked by bus or Amtrak.' },
  portland: { need: 'optional', why: 'For the Columbia River Gorge and Mount Hood.' },
  sandiego: { need: 'optional', why: 'For La Jolla and the coast north of the city.' },
  honolulu: { need: 'optional', why: 'TheBus covers most sights; a day with a car makes the North Shore and east coast easier.' },
  miami: { need: 'optional', why: 'For the Everglades or a drive down the Florida Keys.' },
  vancouver: { need: 'optional', why: 'For the Sea-to-Sky Highway and Whistler.' },
  merida: { need: 'optional', why: 'ADO buses reach the big ruins; a car makes cenotes and smaller sites much easier.' },
  costarica: { need: 'useful', why: 'Shuttles work, but a car makes moving between parks easier (4x4 in the rainy season).' },
};

// Sights that need tickets or reservations ahead, with the official site. lead = how far ahead to book.
export const ADVANCE = {
  dc: [
    { name: 'Washington Monument (timed tickets)', lead: 'up to 30 days ahead; they go fast', url: 'https://www.recreation.gov/ticket/facility/234635' },
    { name: 'U.S. Capitol tour', lead: 'a few weeks ahead', url: 'https://www.visitthecapitol.gov/' },
    { name: 'National Museum of African American History and Culture (free timed passes)', lead: 'weeks ahead', url: 'https://nmaahc.si.edu/visit/passes' },
  ],
  philadelphia: [{ name: 'Independence Hall (timed tickets, most of the year)', lead: 'a few days to weeks ahead', url: 'https://www.recreation.gov/ticket/facility/234639' }],
  neworleans: [{ name: 'Preservation Hall concerts', lead: 'a week or more ahead', url: 'https://www.preservationhall.com/' }],
  charleston: [{ name: 'Fort Sumter ferry', lead: 'a few days ahead in summer', url: 'https://www.fortsumtertours.com/' }],
  honolulu: [
    { name: 'Pearl Harbor, USS Arizona Memorial', lead: 'reservations open 8 weeks ahead', url: 'https://www.recreation.gov/ticket/facility/233338' },
    { name: 'Diamond Head (non-resident entry and parking)', lead: 'up to 30 days ahead', url: 'https://gostateparks.hawaii.gov/diamondhead' },
    { name: 'Hanauma Bay snorkelling', lead: '2 days ahead; sells out in minutes', url: 'https://pros.hnl.info/hanauma-bay' },
  ],
  mexicocity: [{ name: 'Frida Kahlo Museum (Casa Azul)', lead: '1–3 weeks ahead; often sold out', url: 'https://www.museofridakahlo.org.mx/' }],
  costarica: [{ name: 'Manuel Antonio National Park (tickets sold online only)', lead: 'a few days ahead', url: 'https://serviciosenlinea.sinac.go.cr/' }],
  peru: [
    { name: 'Machu Picchu entry tickets (official site)', lead: 'weeks to months ahead; June–August sells out', url: 'https://tuboleto.cultura.pe/' },
    { name: 'Train to Machu Picchu (PeruRail or Inca Rail)', lead: 'with the entry ticket', url: 'https://www.perurail.com/' },
  ],
  buenosaires: [{ name: 'Teatro Colón guided tour', lead: 'a few days ahead', url: 'https://teatrocolon.org.ar/' }],
  rio: [{ name: 'Christ the Redeemer (Corcovado train)', lead: 'a few days ahead in high season', url: 'https://www.tremdocorcovado.rio/' }],
};
