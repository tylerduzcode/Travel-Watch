// Airports and cities used for flight search suggestions and demo distance estimates.
// [IATA code, city, country, latitude, longitude]
(function () {
  const A = [
    ['MSP', 'Minneapolis', 'USA', 44.88, -93.22], ['ORD', 'Chicago', 'USA', 41.98, -87.9], ['JFK', 'New York', 'USA', 40.64, -73.78],
    ['EWR', 'Newark', 'USA', 40.69, -74.17], ['BOS', 'Boston', 'USA', 42.36, -71.01], ['IAD', 'Washington', 'USA', 38.95, -77.46],
    ['ATL', 'Atlanta', 'USA', 33.64, -84.43], ['DFW', 'Dallas', 'USA', 32.9, -97.04], ['DEN', 'Denver', 'USA', 39.86, -104.67],
    ['LAX', 'Los Angeles', 'USA', 33.94, -118.41], ['SFO', 'San Francisco', 'USA', 37.62, -122.38], ['SEA', 'Seattle', 'USA', 47.45, -122.31],
    ['MIA', 'Miami', 'USA', 25.8, -80.29], ['DTW', 'Detroit', 'USA', 42.21, -83.35], ['YYZ', 'Toronto', 'Canada', 43.68, -79.63],
    ['YUL', 'Montreal', 'Canada', 45.47, -73.74], ['MEX', 'Mexico City', 'Mexico', 19.44, -99.07], ['CUN', 'Cancún', 'Mexico', 21.04, -86.87],
    ['LHR', 'London', 'UK', 51.47, -0.45], ['LGW', 'London Gatwick', 'UK', 51.15, -0.19], ['DUB', 'Dublin', 'Ireland', 53.42, -6.27],
    ['EDI', 'Edinburgh', 'UK', 55.95, -3.37], ['CDG', 'Paris', 'France', 49.01, 2.55], ['ORY', 'Paris Orly', 'France', 48.72, 2.38],
    ['AMS', 'Amsterdam', 'Netherlands', 52.31, 4.76], ['BRU', 'Brussels', 'Belgium', 50.9, 4.48], ['FRA', 'Frankfurt', 'Germany', 50.03, 8.56],
    ['MUC', 'Munich', 'Germany', 48.35, 11.79], ['BER', 'Berlin', 'Germany', 52.36, 13.5], ['HAM', 'Hamburg', 'Germany', 53.63, 9.99],
    ['ZRH', 'Zurich', 'Switzerland', 47.46, 8.55], ['GVA', 'Geneva', 'Switzerland', 46.24, 6.11], ['VIE', 'Vienna', 'Austria', 48.11, 16.57],
    ['PRG', 'Prague', 'Czechia', 50.1, 14.26], ['BUD', 'Budapest', 'Hungary', 47.44, 19.26], ['WAW', 'Warsaw', 'Poland', 52.17, 20.97],
    ['KRK', 'Kraków', 'Poland', 50.08, 19.78], ['CPH', 'Copenhagen', 'Denmark', 55.62, 12.65], ['ARN', 'Stockholm', 'Sweden', 59.65, 17.92],
    ['OSL', 'Oslo', 'Norway', 60.19, 11.1], ['HEL', 'Helsinki', 'Finland', 60.32, 24.96], ['KEF', 'Reykjavík', 'Iceland', 63.99, -22.62],
    ['BCN', 'Barcelona', 'Spain', 41.3, 2.08], ['MAD', 'Madrid', 'Spain', 40.49, -3.57], ['PMI', 'Palma de Mallorca', 'Spain', 39.55, 2.74],
    ['AGP', 'Málaga', 'Spain', 36.67, -4.5], ['SVQ', 'Seville', 'Spain', 37.42, -5.9], ['LIS', 'Lisbon', 'Portugal', 38.77, -9.13],
    ['OPO', 'Porto', 'Portugal', 41.24, -8.68], ['FCO', 'Rome', 'Italy', 41.8, 12.25], ['MXP', 'Milan', 'Italy', 45.63, 8.72],
    ['VCE', 'Venice', 'Italy', 45.5, 12.35], ['NAP', 'Naples', 'Italy', 40.88, 14.29], ['FLR', 'Florence', 'Italy', 43.81, 11.2],
    ['ATH', 'Athens', 'Greece', 37.94, 23.94], ['IST', 'Istanbul', 'Türkiye', 41.26, 28.74], ['DBV', 'Dubrovnik', 'Croatia', 42.56, 18.27],
    ['SPU', 'Split', 'Croatia', 43.54, 16.3], ['NCE', 'Nice', 'France', 43.66, 7.22], ['LYS', 'Lyon', 'France', 45.73, 5.08],
    ['DXB', 'Dubai', 'UAE', 25.25, 55.36], ['DOH', 'Doha', 'Qatar', 25.27, 51.61], ['CAI', 'Cairo', 'Egypt', 30.12, 31.41],
    ['RAK', 'Marrakesh', 'Morocco', 31.61, -8.04], ['NRT', 'Tokyo', 'Japan', 35.77, 140.39], ['HND', 'Tokyo Haneda', 'Japan', 35.55, 139.78],
    ['KIX', 'Osaka', 'Japan', 34.43, 135.24], ['ICN', 'Seoul', 'South Korea', 37.46, 126.44], ['HKG', 'Hong Kong', 'China', 22.31, 113.91],
    ['SIN', 'Singapore', 'Singapore', 1.36, 103.99], ['BKK', 'Bangkok', 'Thailand', 13.69, 100.75], ['SYD', 'Sydney', 'Australia', -33.95, 151.18],
    ['AKL', 'Auckland', 'New Zealand', -37.01, 174.79], ['GRU', 'São Paulo', 'Brazil', -23.43, -46.47], ['EZE', 'Buenos Aires', 'Argentina', -34.82, -58.54],
    ['BOG', 'Bogotá', 'Colombia', 4.7, -74.15], ['LIM', 'Lima', 'Peru', -12.02, -77.11], ['JNB', 'Johannesburg', 'South Africa', -26.14, 28.25],
    // Asia and Oceania
    ['SGN', 'Ho Chi Minh City', 'Vietnam', 10.82, 106.66], ['HAN', 'Hanoi', 'Vietnam', 21.22, 105.81], ['DAD', 'Da Nang', 'Vietnam', 16.04, 108.2],
    ['PQC', 'Phu Quoc', 'Vietnam', 10.17, 103.99], ['CXR', 'Nha Trang', 'Vietnam', 12.0, 109.22], ['REP', 'Siem Reap', 'Cambodia', 13.41, 103.81],
    ['PNH', 'Phnom Penh', 'Cambodia', 11.55, 104.84], ['VTE', 'Vientiane', 'Laos', 17.99, 102.56], ['LPQ', 'Luang Prabang', 'Laos', 19.9, 102.16],
    ['RGN', 'Yangon', 'Myanmar', 16.91, 96.13], ['DMK', 'Bangkok Don Mueang', 'Thailand', 13.91, 100.61], ['HKT', 'Phuket', 'Thailand', 8.11, 98.32],
    ['CNX', 'Chiang Mai', 'Thailand', 18.77, 98.96], ['USM', 'Koh Samui', 'Thailand', 9.55, 100.06], ['KBV', 'Krabi', 'Thailand', 8.1, 98.99],
    ['KUL', 'Kuala Lumpur', 'Malaysia', 2.75, 101.71], ['PEN', 'Penang', 'Malaysia', 5.3, 100.28], ['BKI', 'Kota Kinabalu', 'Malaysia', 5.94, 116.05],
    ['CGK', 'Jakarta', 'Indonesia', -6.13, 106.66], ['DPS', 'Bali (Denpasar)', 'Indonesia', -8.75, 115.17], ['MNL', 'Manila', 'Philippines', 14.51, 121.02],
    ['CEB', 'Cebu', 'Philippines', 10.31, 123.98], ['TPE', 'Taipei', 'Taiwan', 25.08, 121.23], ['MFM', 'Macau', 'China', 22.15, 113.59],
    ['PEK', 'Beijing', 'China', 40.08, 116.6], ['PKX', 'Beijing Daxing', 'China', 39.51, 116.41], ['PVG', 'Shanghai', 'China', 31.14, 121.81],
    ['CAN', 'Guangzhou', 'China', 23.39, 113.3], ['SZX', 'Shenzhen', 'China', 22.64, 113.81], ['CTU', 'Chengdu', 'China', 30.31, 104.44],
    ['XIY', "Xi'an", 'China', 34.45, 108.75], ['GMP', 'Seoul Gimpo', 'South Korea', 37.56, 126.8], ['PUS', 'Busan', 'South Korea', 35.18, 128.94],
    ['CJU', 'Jeju', 'South Korea', 33.51, 126.49], ['FUK', 'Fukuoka', 'Japan', 33.59, 130.45], ['CTS', 'Sapporo', 'Japan', 42.78, 141.69],
    ['OKA', 'Okinawa (Naha)', 'Japan', 26.2, 127.65], ['NGO', 'Nagoya', 'Japan', 34.86, 136.81], ['ULN', 'Ulaanbaatar', 'Mongolia', 47.65, 106.82],
    ['DEL', 'Delhi', 'India', 28.56, 77.1], ['BOM', 'Mumbai', 'India', 19.09, 72.87], ['BLR', 'Bengaluru', 'India', 13.2, 77.71],
    ['MAA', 'Chennai', 'India', 12.99, 80.17], ['CCU', 'Kolkata', 'India', 22.65, 88.45], ['GOI', 'Goa', 'India', 15.38, 73.83],
    ['HYD', 'Hyderabad', 'India', 17.23, 78.43], ['CMB', 'Colombo', 'Sri Lanka', 7.18, 79.88], ['MLE', 'Malé', 'Maldives', 4.19, 73.53],
    ['KTM', 'Kathmandu', 'Nepal', 27.7, 85.36], ['DAC', 'Dhaka', 'Bangladesh', 23.84, 90.4], ['MEL', 'Melbourne', 'Australia', -37.67, 144.84],
    ['BNE', 'Brisbane', 'Australia', -27.38, 153.12], ['PER', 'Perth', 'Australia', -31.94, 115.97], ['ADL', 'Adelaide', 'Australia', -34.95, 138.53],
    ['CNS', 'Cairns', 'Australia', -16.88, 145.75], ['OOL', 'Gold Coast', 'Australia', -28.16, 153.5], ['CHC', 'Christchurch', 'New Zealand', -43.49, 172.53],
    ['ZQN', 'Queenstown', 'New Zealand', -45.02, 168.74], ['WLG', 'Wellington', 'New Zealand', -41.33, 174.81], ['NAN', 'Nadi', 'Fiji', -17.76, 177.44],
    ['PPT', 'Papeete (Tahiti)', 'French Polynesia', -17.55, -149.61],
    // Middle East, Central Asia and Africa
    ['AUH', 'Abu Dhabi', 'UAE', 24.43, 54.65], ['TLV', 'Tel Aviv', 'Israel', 32.01, 34.89], ['AMM', 'Amman', 'Jordan', 31.72, 35.99],
    ['BEY', 'Beirut', 'Lebanon', 33.82, 35.49], ['RUH', 'Riyadh', 'Saudi Arabia', 24.96, 46.7], ['JED', 'Jeddah', 'Saudi Arabia', 21.68, 39.16],
    ['MCT', 'Muscat', 'Oman', 23.59, 58.28], ['BAH', 'Bahrain', 'Bahrain', 26.27, 50.63], ['KWI', 'Kuwait City', 'Kuwait', 29.24, 47.97],
    ['TBS', 'Tbilisi', 'Georgia', 41.67, 44.95], ['EVN', 'Yerevan', 'Armenia', 40.15, 44.4], ['GYD', 'Baku', 'Azerbaijan', 40.47, 50.05],
    ['ALA', 'Almaty', 'Kazakhstan', 43.35, 77.04], ['TAS', 'Tashkent', 'Uzbekistan', 41.26, 69.28], ['SAW', 'Istanbul Sabiha Gökçen', 'Türkiye', 40.9, 29.31],
    ['AYT', 'Antalya', 'Türkiye', 36.9, 30.8], ['ADB', 'Izmir', 'Türkiye', 38.29, 27.16], ['HRG', 'Hurghada', 'Egypt', 27.18, 33.8],
    ['SSH', 'Sharm El Sheikh', 'Egypt', 27.98, 34.39], ['CMN', 'Casablanca', 'Morocco', 33.37, -7.59], ['FEZ', 'Fez', 'Morocco', 33.93, -4.98],
    ['TUN', 'Tunis', 'Tunisia', 36.85, 10.23], ['ALG', 'Algiers', 'Algeria', 36.69, 3.22], ['ADD', 'Addis Ababa', 'Ethiopia', 8.98, 38.8],
    ['NBO', 'Nairobi', 'Kenya', -1.32, 36.93], ['MBA', 'Mombasa', 'Kenya', -4.03, 39.59], ['ZNZ', 'Zanzibar', 'Tanzania', -6.22, 39.22],
    ['DAR', 'Dar es Salaam', 'Tanzania', -6.88, 39.2], ['JRO', 'Kilimanjaro', 'Tanzania', -3.43, 37.07], ['EBB', 'Entebbe', 'Uganda', 0.04, 32.44],
    ['KGL', 'Kigali', 'Rwanda', -1.97, 30.14], ['CPT', 'Cape Town', 'South Africa', -33.97, 18.6], ['DUR', 'Durban', 'South Africa', -29.61, 31.12],
    ['WDH', 'Windhoek', 'Namibia', -22.48, 17.47], ['VFA', 'Victoria Falls', 'Zimbabwe', -18.1, 25.84], ['MRU', 'Mauritius', 'Mauritius', -20.43, 57.68],
    ['SEZ', 'Seychelles (Mahé)', 'Seychelles', -4.67, 55.52], ['TNR', 'Antananarivo', 'Madagascar', -18.8, 47.48], ['LOS', 'Lagos', 'Nigeria', 6.58, 3.32],
    ['ACC', 'Accra', 'Ghana', 5.61, -0.17], ['DSS', 'Dakar', 'Senegal', 14.67, -17.07],
    // More of Europe
    ['STN', 'London Stansted', 'UK', 51.89, 0.24], ['LTN', 'London Luton', 'UK', 51.87, -0.37], ['MAN', 'Manchester', 'UK', 53.35, -2.28],
    ['BHX', 'Birmingham', 'UK', 52.45, -1.75], ['GLA', 'Glasgow', 'UK', 55.87, -4.43], ['BFS', 'Belfast', 'UK', 54.66, -6.22],
    ['BVA', 'Paris Beauvais', 'France', 49.45, 2.11], ['MRS', 'Marseille', 'France', 43.44, 5.22], ['TLS', 'Toulouse', 'France', 43.63, 1.37],
    ['BOD', 'Bordeaux', 'France', 44.83, -0.72], ['NTE', 'Nantes', 'France', 47.15, -1.61], ['EIN', 'Eindhoven', 'Netherlands', 51.45, 5.37],
    ['CRL', 'Brussels Charleroi', 'Belgium', 50.46, 4.45], ['LUX', 'Luxembourg', 'Luxembourg', 49.63, 6.21], ['DUS', 'Düsseldorf', 'Germany', 51.29, 6.77],
    ['CGN', 'Cologne', 'Germany', 50.87, 7.14], ['STR', 'Stuttgart', 'Germany', 48.69, 9.22], ['NUE', 'Nuremberg', 'Germany', 49.5, 11.08],
    ['LEJ', 'Leipzig', 'Germany', 51.42, 12.24], ['DRS', 'Dresden', 'Germany', 51.13, 13.77], ['BSL', 'Basel', 'Switzerland', 47.6, 7.53],
    ['SZG', 'Salzburg', 'Austria', 47.79, 13.0], ['INN', 'Innsbruck', 'Austria', 47.26, 11.34], ['LJU', 'Ljubljana', 'Slovenia', 46.22, 14.46],
    ['ZAG', 'Zagreb', 'Croatia', 45.74, 16.07], ['ZAD', 'Zadar', 'Croatia', 44.11, 15.35], ['BEG', 'Belgrade', 'Serbia', 44.82, 20.31],
    ['SJJ', 'Sarajevo', 'Bosnia and Herzegovina', 43.82, 18.33], ['TGD', 'Podgorica', 'Montenegro', 42.36, 19.25], ['TIV', 'Tivat', 'Montenegro', 42.4, 18.72],
    ['TIA', 'Tirana', 'Albania', 41.41, 19.72], ['SKP', 'Skopje', 'North Macedonia', 41.96, 21.62], ['SOF', 'Sofia', 'Bulgaria', 42.7, 23.41],
    ['VAR', 'Varna', 'Bulgaria', 43.23, 27.83], ['OTP', 'Bucharest', 'Romania', 44.57, 26.09], ['CLJ', 'Cluj-Napoca', 'Romania', 46.79, 23.69],
    ['KIV', 'Chișinău', 'Moldova', 46.93, 28.93], ['BTS', 'Bratislava', 'Slovakia', 48.17, 17.21], ['GDN', 'Gdańsk', 'Poland', 54.38, 18.47],
    ['WRO', 'Wrocław', 'Poland', 51.1, 16.89], ['VNO', 'Vilnius', 'Lithuania', 54.63, 25.29], ['RIX', 'Riga', 'Latvia', 56.92, 23.97],
    ['TLL', 'Tallinn', 'Estonia', 59.41, 24.83], ['BGO', 'Bergen', 'Norway', 60.29, 5.22], ['TOS', 'Tromsø', 'Norway', 69.68, 18.92],
    ['GOT', 'Gothenburg', 'Sweden', 57.66, 12.28], ['RVN', 'Rovaniemi', 'Finland', 66.56, 25.83], ['ORK', 'Cork', 'Ireland', 51.84, -8.49],
    ['SNN', 'Shannon', 'Ireland', 52.7, -8.92], ['BIO', 'Bilbao', 'Spain', 43.3, -2.91], ['VLC', 'Valencia', 'Spain', 39.49, -0.48],
    ['ALC', 'Alicante', 'Spain', 38.28, -0.56], ['IBZ', 'Ibiza', 'Spain', 38.87, 1.37], ['GRX', 'Granada', 'Spain', 37.19, -3.78],
    ['TFS', 'Tenerife South', 'Spain', 28.04, -16.57], ['LPA', 'Gran Canaria', 'Spain', 27.93, -15.39], ['FAO', 'Faro', 'Portugal', 37.01, -7.97],
    ['FNC', 'Madeira (Funchal)', 'Portugal', 32.69, -16.77], ['PDL', 'Azores (Ponta Delgada)', 'Portugal', 37.74, -25.7], ['CIA', 'Rome Ciampino', 'Italy', 41.8, 12.59],
    ['LIN', 'Milan Linate', 'Italy', 45.45, 9.28], ['BGY', 'Milan Bergamo', 'Italy', 45.67, 9.7], ['BLQ', 'Bologna', 'Italy', 44.53, 11.29],
    ['PSA', 'Pisa', 'Italy', 43.68, 10.39], ['TRN', 'Turin', 'Italy', 45.2, 7.65], ['CTA', 'Catania', 'Italy', 37.47, 15.07],
    ['PMO', 'Palermo', 'Italy', 38.18, 13.09], ['BRI', 'Bari', 'Italy', 41.14, 16.76], ['CAG', 'Cagliari', 'Italy', 39.25, 9.06],
    ['MLA', 'Malta', 'Malta', 35.86, 14.48], ['SKG', 'Thessaloniki', 'Greece', 40.52, 22.97], ['JTR', 'Santorini', 'Greece', 36.4, 25.48],
    ['JMK', 'Mykonos', 'Greece', 37.44, 25.35], ['HER', 'Heraklion (Crete)', 'Greece', 35.34, 25.18], ['RHO', 'Rhodes', 'Greece', 36.41, 28.09],
    ['CFU', 'Corfu', 'Greece', 39.6, 19.91], ['LCA', 'Larnaca', 'Cyprus', 34.88, 33.62], ['PFO', 'Paphos', 'Cyprus', 34.72, 32.49],
    // More of the Americas
    ['LGA', 'New York LaGuardia', 'USA', 40.78, -73.87], ['DCA', 'Washington Reagan', 'USA', 38.85, -77.04], ['PHL', 'Philadelphia', 'USA', 39.87, -75.24],
    ['CLT', 'Charlotte', 'USA', 35.21, -80.94], ['MCO', 'Orlando', 'USA', 28.43, -81.31], ['FLL', 'Fort Lauderdale', 'USA', 26.07, -80.15],
    ['TPA', 'Tampa', 'USA', 27.98, -82.53], ['IAH', 'Houston', 'USA', 29.98, -95.34], ['AUS', 'Austin', 'USA', 30.19, -97.67],
    ['MSY', 'New Orleans', 'USA', 29.99, -90.26], ['BNA', 'Nashville', 'USA', 36.12, -86.68], ['STL', 'St. Louis', 'USA', 38.75, -90.37],
    ['MCI', 'Kansas City', 'USA', 39.3, -94.71], ['MKE', 'Milwaukee', 'USA', 42.95, -87.9], ['CLE', 'Cleveland', 'USA', 41.41, -81.85],
    ['PIT', 'Pittsburgh', 'USA', 40.49, -80.23], ['BWI', 'Baltimore', 'USA', 39.18, -76.67], ['RDU', 'Raleigh-Durham', 'USA', 35.88, -78.79],
    ['SLC', 'Salt Lake City', 'USA', 40.79, -111.98], ['PHX', 'Phoenix', 'USA', 33.43, -112.01], ['LAS', 'Las Vegas', 'USA', 36.08, -115.15],
    ['SAN', 'San Diego', 'USA', 32.73, -117.19], ['SJC', 'San Jose', 'USA', 37.36, -121.93], ['OAK', 'Oakland', 'USA', 37.72, -122.22],
    ['PDX', 'Portland', 'USA', 45.59, -122.6], ['ANC', 'Anchorage', 'USA', 61.17, -149.99], ['HNL', 'Honolulu', 'USA', 21.32, -157.92],
    ['OGG', 'Maui (Kahului)', 'USA', 20.9, -156.43], ['FAR', 'Fargo', 'USA', 46.92, -96.82], ['DSM', 'Des Moines', 'USA', 41.53, -93.66],
    ['OMA', 'Omaha', 'USA', 41.3, -95.89], ['RST', 'Rochester (MN)', 'USA', 43.91, -92.5], ['DLH', 'Duluth', 'USA', 46.84, -92.19],
    ['YVR', 'Vancouver', 'Canada', 49.19, -123.18], ['YYC', 'Calgary', 'Canada', 51.13, -114.01], ['YEG', 'Edmonton', 'Canada', 53.31, -113.58],
    ['YOW', 'Ottawa', 'Canada', 45.32, -75.67], ['YQB', 'Quebec City', 'Canada', 46.79, -71.39], ['YHZ', 'Halifax', 'Canada', 44.88, -63.51],
    ['YWG', 'Winnipeg', 'Canada', 49.91, -97.24], ['GDL', 'Guadalajara', 'Mexico', 20.52, -103.31], ['MTY', 'Monterrey', 'Mexico', 25.78, -100.11],
    ['PVR', 'Puerto Vallarta', 'Mexico', 20.68, -105.25], ['SJD', 'Los Cabos', 'Mexico', 23.15, -109.72], ['OAX', 'Oaxaca', 'Mexico', 17.0, -96.73],
    ['SJO', 'San José', 'Costa Rica', 9.99, -84.2], ['LIR', 'Liberia', 'Costa Rica', 10.59, -85.54], ['PTY', 'Panama City', 'Panama', 9.07, -79.38],
    ['GUA', 'Guatemala City', 'Guatemala', 14.58, -90.53], ['SAL', 'San Salvador', 'El Salvador', 13.44, -89.06], ['BZE', 'Belize City', 'Belize', 17.54, -88.31],
    ['HAV', 'Havana', 'Cuba', 22.99, -82.41], ['SJU', 'San Juan', 'Puerto Rico', 18.44, -66.0], ['PUJ', 'Punta Cana', 'Dominican Republic', 18.57, -68.36],
    ['SDQ', 'Santo Domingo', 'Dominican Republic', 18.43, -69.67], ['MBJ', 'Montego Bay', 'Jamaica', 18.5, -77.91], ['NAS', 'Nassau', 'Bahamas', 25.04, -77.47],
    ['AUA', 'Aruba', 'Aruba', 12.5, -70.01], ['CUR', 'Curaçao', 'Curaçao', 12.19, -68.96], ['BGI', 'Barbados', 'Barbados', 13.07, -59.49],
    ['MDE', 'Medellín', 'Colombia', 6.16, -75.42], ['CTG', 'Cartagena', 'Colombia', 10.44, -75.51], ['UIO', 'Quito', 'Ecuador', -0.13, -78.36],
    ['GYE', 'Guayaquil', 'Ecuador', -2.16, -79.88], ['CUZ', 'Cusco', 'Peru', -13.54, -71.94], ['LPB', 'La Paz', 'Bolivia', -16.51, -68.19],
    ['SCL', 'Santiago', 'Chile', -33.39, -70.79], ['PUQ', 'Punta Arenas', 'Chile', -53.0, -70.85], ['MVD', 'Montevideo', 'Uruguay', -34.84, -56.03],
    ['AEP', 'Buenos Aires Aeroparque', 'Argentina', -34.56, -58.42], ['BRC', 'Bariloche', 'Argentina', -41.15, -71.16], ['GIG', 'Rio de Janeiro', 'Brazil', -22.81, -43.25],
    ['BSB', 'Brasília', 'Brazil', -15.87, -47.92], ['SSA', 'Salvador', 'Brazil', -12.91, -38.33], ['REC', 'Recife', 'Brazil', -8.13, -34.92],
    ['FOR', 'Fortaleza', 'Brazil', -3.78, -38.53], ['IGU', 'Foz do Iguaçu', 'Brazil', -25.6, -54.49], ['CCS', 'Caracas', 'Venezuela', 10.6, -66.99],
  ];
  const airports = A.map(([code, city, country, lat, lon]) => ({ code, city, country, lat, lon }));

  // Other names people type for a city or airport.
  const ALIAS = {
    saigon: 'SGN', 'ho chi minh': 'SGN', hcmc: 'SGN', 'hcm city': 'SGN', bombay: 'BOM', madras: 'MAA', calcutta: 'CCU', bangalore: 'BLR',
    peking: 'PEK', canton: 'CAN', bali: 'DPS', denpasar: 'DPS', 'new york city': 'JFK', nyc: 'JFK', 'washington dc': 'IAD', 'twin cities': 'MSP',
    'st paul': 'MSP', 'saint paul': 'MSP', vegas: 'LAS', cdmx: 'MEX', rio: 'GIG', crete: 'HER', tahiti: 'PPT', maui: 'OGG', hawaii: 'HNL',
    prag: 'PRG', praha: 'PRG', wien: 'VIE', munchen: 'MUC', muenchen: 'MUC', koln: 'CGN', roma: 'FCO', milano: 'MXP', firenze: 'FLR',
    venezia: 'VCE', napoli: 'NAP', lisboa: 'LIS', sevilla: 'SVQ', athina: 'ATH', bruxelles: 'BRU', kobenhavn: 'CPH', warszawa: 'WAW',
    istambul: 'IST', marrakech: 'RAK', kyoto: 'KIX',
  };
  const norm = (t) => String(t || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/[.'’]/g, '').replace(/\s+/g, ' ').trim();
  // Edit distance (a swap of neighbouring letters counts as one), capped: anything more than 2 apart counts as far.
  function dist(a, b) {
    if (Math.abs(a.length - b.length) > 2) return 9;
    let pp = null, prev = Array.from({ length: b.length + 1 }, (_, i) => i);
    for (let i = 1; i <= a.length; i++) {
      const cur = [i];
      for (let j = 1; j <= b.length; j++) {
        cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
        if (pp && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) cur[j] = Math.min(cur[j], pp[j - 2] + 1); // swapped letters
      }
      pp = prev; prev = cur;
    }
    return prev[b.length];
  }
  const byCode = (c) => airports.find((x) => x.code === c);

  // Resolve free text like "Prague", "PRG", "Prague (PRG)", "Saigon" or "ho chi mihn" to an airport.
  function airport(text) {
    const s = String(text || '').trim();
    if (!s) return null;
    const paren = s.match(/^(.*?)\s*\(([A-Za-z]{3})\)\s*$/);
    if (paren) {
      const code = paren[2].toUpperCase();
      // Any real IATA code works with Google Flights, even one that isn't in this list.
      return byCode(code) || { code, city: paren[1] || code, country: '', lat: null, lon: null };
    }
    if (/^[A-Z]{3}$/.test(s)) return byCode(s) || { code: s, city: s, country: '', lat: null, lon: null };
    const low = norm(s);
    if (/^[a-z]{3}$/.test(low) && byCode(low.toUpperCase())) return byCode(low.toUpperCase());
    if (ALIAS[low]) return byCode(ALIAS[low]);
    const names = (a) => { const c = norm(a.city); return [c, c.replace(/ city$/, ''), c.replace(/ \(.*\)$/, '')]; };
    const exact = airports.find((a) => names(a).includes(low));
    if (exact) return exact;
    const prefix = low.length >= 3 && airports.find((a) => norm(a.city).startsWith(low));
    if (prefix) return prefix;
    // Typos: the closest city or alias within 1 edit, or 2 for longer names.
    const max = low.length >= 7 ? 2 : low.length >= 4 ? 1 : 0;
    let best = null, bestD = max + 1;
    for (const a of airports) for (const n of names(a)) { const d = dist(low, n); if (d < bestD) { bestD = d; best = a; } }
    for (const [k, code] of Object.entries(ALIAS)) { const d = dist(low, k); if (d < bestD) { bestD = d; best = byCode(code); } }
    return best;
  }
  const label = (a) => `${a.city} (${a.code})`;

  function km(a, b) {
    if (a.lat == null || b.lat == null) return null;
    const R = 6371, r = Math.PI / 180;
    const dLat = (b.lat - a.lat) * r, dLon = (b.lon - a.lon) * r;
    const h = Math.sin(dLat / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(dLon / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }

  window.Places = { airports, airport, label, km };
})();
