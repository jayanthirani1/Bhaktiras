/**
 * The prompts for Bhakti Sagar.
 *
 * Three kinds:
 *
 * - SAGAR_NAMED_PROMPTS: "Name a..." prompts, ranked by hand. `answers` has six
 *   rows, from the answer everybody gives to the one hardly anybody does. They
 *   score 10, 15, 30, 60, 85 and 100. Commas split answers and `|` lists other
 *   spellings, the first being the one shown. Spellings that only sound alike
 *   (Gita, Geeta) are matched already and need no `|`; see `soundKey` in
 *   `utils/bhaktiSagar.ts`.
 * - Letter prompts, built from `satsangWordBank.json`, so a word added to the
 *   bank becomes an answer.
 * - SAGAR_NUMBER_PROMPTS: the mandir's own dates and numbers, scored by how
 *   close the guess is. One closes every dive.
 *
 * Categories are the word bank's own, plus `mandir`. Prompt ids are saved on
 * devices mid-dive, so reword a prompt freely but do not reuse an id.
 *
 * Changing a prompt changes the day's dive, so deploy the site and the
 * functions together (the deploy workflow does).
 */
import wordBank from '~/data/satsangWordBank.json'

export type SagarCategory =
  | 'community' | 'devotion' | 'festival' | 'food' | 'gujarati' | 'hinduism' | 'mandir'
  | 'place' | 'satsang' | 'scripture' | 'swaminarayan' | 'value' | 'worship' | 'words'

export const SAGAR_CATEGORY_LABELS: Record<SagarCategory, string> = {
  community: 'Community',
  devotion: 'Devotion',
  festival: 'Festivals',
  food: 'Food',
  gujarati: 'Gujarati',
  hinduism: 'Hinduism',
  mandir: 'Our mandir',
  place: 'Places',
  satsang: 'Satsang',
  scripture: 'Scriptures',
  swaminarayan: 'Swaminarayan',
  value: 'Values',
  worship: 'Worship',
  words: 'Word bank'
}

export type SagarListPrompt = {
  kind: 'list'
  id: string
  category: SagarCategory
  ask: string
  answers: [string, string, string, string, string, string]
}

export type SagarNumberPrompt = {
  kind: 'number'
  id: string
  category: SagarCategory
  ask: string
  answer: number
  unit: 'year' | 'day' | 'pounds' | 'count'
  /** For `day`: the month it falls in. */
  month?: string
  /** For `count`: what is being counted. */
  noun?: string
  /** How far out still scores 60, 30, 15 and 10. Years use 1, 2, 5 and 10. */
  steps?: [number, number, number, number]
  /** Shown once it is answered. */
  note: string
}

export type SagarPrompt = SagarListPrompt | SagarNumberPrompt

const list = (id: string, category: SagarCategory, ask: string, ...answers: SagarListPrompt['answers']): SagarListPrompt =>
  ({ kind: 'list', id, category, ask, answers })

const SAGAR_NAMED_PROMPTS: SagarListPrompt[] = [
  // --- Our mandir ---------------------------------------------------------
  list('mandir-inside', 'mandir', 'Name something you would see inside a mandir',
    'Murti|Murtis|Bhagvan, Bell|Ghanta|Ghanti|Ghant, Flowers|Garland|Haar|Har, Divo|Diva|Deep|Diya|Lamp',
    'Sadhu|Sant|Santo, Prasad',
    'Sinhasan|Throne, Donation box|Dan peti|Daan peti|Money box, Toran, Carpet, Pillars|Pillar|Columns, Mala, Rangoli, Pictures|Photos|Photo, Incense|Agarbatti, Shoe rack|Shoes, Devotees|People',
    'Dome|Ghummat, Harmonium, Microphone|Mic, Shankh|Conch, Stage, Books|Shastras, Kalash, Curtain|Curtains|Pardo, Tabla, Chairs, Clock, Screen|TV|Projector',
    'Garbhagruh, Coconut|Shreefal, Charanarvind, Vyaspith, Mugat|Crown, Speakers|Speaker, Notice board',
    'Hindolo|Hindola|Swing, Palkhi, Chamar'),
  list('mandir-building', 'mandir', 'Name a part of a mandir building',
    'Shikhar|Spire, Dome|Ghummat, Door|Doors, Steps|Stairs',
    'Pillar|Pillars|Column|Stambh',
    'Flag|Dhaja|Dhwaja, Kalash, Garbhagruh|Inner shrine, Hall|Sabha hall|Prayer hall, Gate|Entrance, Kitchen|Rasodu',
    'Mandap, Sinhasan, Toran, Pradakshina|Pradakshina path, Balcony|Jharokha|Zarukho, Roof, Courtyard|Chowk, Window|Windows, Floor',
    'Gopuram, Arch|Arches|Kaman, Haveli, Carvings|Carving, Shoe room',
    'Mandovar, Jagati, Antaral, Amalak'),
  list('mandir-seva', 'mandir', 'Name a way to do seva at the mandir',
    'Cooking|Cook|Kitchen|Rasoi, Cleaning|Clean|Cleaner',
    'Donating|Donate|Donation|Daan|Money',
    'Parking|Car park, Serving food|Serving|Serve food, Decoration|Decorating, Security, Teaching|Teacher',
    'Shoes|Shoe seva, Photography|Photos|Media, Flowers|Garland making|Haar making, Sound|AV|Microphone, Washing up|Dishes|Washing dishes, Stage, Fundraising, Marketing, Gardening|Garden, Youth activities|Bal Mandal',
    'Livestream|Live streaming, First aid|Medical, Accounts|Treasury, Reception, Sewing, Transport|Driving|Shuttle, DIY|Repairs|Maintenance, Souvenirs|Shop|Souvenir stand',
    'Grinding chandan|Chandan, Recycling, KidsZone|Kids zone|Childcare'),
  list('mandir-journey', 'mandir', 'Name a moment from the Woolwich Journey timeline, 2017 to 2026',
    'Ghanshyam Aagman|Ghanshyam Aagman Mahotsav|Aagman|Aagman Mahotsav|Mandir opening|New mandir|Nutan mandir|Opening, Murti Pratishtha|Pratishtha',
    '35th Patotsav|Patotsav|35 years|35 years of Woolwich',
    'Nagar Yatra|Procession, Covid|Lockdown|Online sabha, Premras|Premras Mahotsav|5 years, Bhaktiras|Bhaktiras launch',
    'Nursery|Bal Krishna Nursery, League Cup|Swaminarayan League Cup|SLC, Golden mugat|Gold mugat|Mugat, Breakout|Game of Life, Shikshapatri|Shikshapatri 200|Shikshapatri Aagman, Cricket|Cricket champions, Kho Kho|Kho Kho champions',
    'Shibir|SSYM Shibir, Wellness kits|Sadavrat, Raffle|Macmillan raffle|Macmillan, Sport in Mind',
    'Present Like a Pro, Fantastic 4|Fantastic Four, The Pentagon|Pentagon|Five pillars, Health and Wellbeing workshop|Health workshop|Wellbeing workshop'),
  list('mandir-join', 'mandir', 'Name an activity or class a mandir runs',
    'Sabha, Aarti',
    'Gujarati class|Gujarati|Gujarati school|Gujarati Shaala',
    'Bal Mandal|Bal sabha|Mandal, Darshan, Katha, Garba|Raas|Dance, Yoga, Kirtan|Bhajan',
    'Music class|Music|Music lessons, Nursery, Cricket, Football, Supplementary school|Tuition, Dhun, Cooking, Seva',
    'Kho Kho, Elders group|Elderly group|Vadil mandal, Wedding|Weddings, Tabla class|Tabla, Shibir',
    'Harmonium class|Harmonium, Health workshop|Wellbeing workshop, Ghar sabha'),
  list('mandir-pillars', 'mandir', 'Name one of the five pillars of our satsang',
    'Mandir', 'Murti', 'Santo|Sant|Sadhu', '', 'Shastra', 'Acharya'),

  // --- Food ---------------------------------------------------------------
  list('food-prasad', 'food', 'Name something offered as prasad',
    'Ladoo|Laddu|Ladu, Pedha|Penda, Fruit, Barfi|Burfi',
    'Sukhdi',
    'Mohanthal, Magas, Shiro|Sheero|Halwa, Jalebi, Banana|Kela, Apple, Nuts|Dry fruit, Sakar|Sugar|Misri|Mishri',
    'Panchamrut, Kaju katli|Kaju barfi, Gulab jamun, Kopra pak, Churmu|Churma|Churma ladoo, Coconut|Shreefal, Ghughra, Shrikhand, Puri, Chikki, Kheer|Dudhpak, Grapes, Orange',
    'Adadiya, Gundar pak|Gund pak, Tulsi, Ghebar|Ghevar, Basundi, Khichdi, Shaak',
    'Makhan|Butter|Makhan mishri, Bundi|Boondi, Panjiri, Mesub'),
  list('food-snack', 'food', 'Name a Gujarati snack or farsan',
    'Dhokla, Bhajiya|Bhajia|Pakora, Samosa',
    'Fafda',
    'Khandvi, Thepla, Gathiya|Ganthiya, Sev, Kachori, Chevdo|Chevda|Chivda, Patra, Dabeli',
    'Muthiya, Handvo, Khaman, Vada|Batata vada, Khakhra, Chakri, Ghughra, Gota|Methi gota, Pani puri, Sev mamra|Mamra, Sev khamani, Bhel|Bhel puri',
    'Farsi puri, Lilva kachori, Dal vada|Dar vada, Papdi, Sev puri, Ragdo|Ragda patties',
    'Khichu, Locho'),
  list('food-thali', 'food', 'Name something on a Gujarati thali',
    'Rotli|Roti|Chapati, Dal|Daal, Bhat|Bhaat|Rice, Shaak|Curry',
    'Kadhi',
    'Puri, Khichdi, Chaas, Papad, Athanu|Pickle|Achar, Salad|Kachumber, Chutney, Dhokla',
    'Shrikhand, Undhiyu, Kathol|Beans, Raita, Bhakri, Rotlo|Rotla|Bajra rotlo, Ghee, Ras|Aam ras|Keri no ras, Bateta|Potato, Ringan, Bhinda|Okra, Gulab jamun, Farsan',
    'Sev tameta|Sev tomato, Gol|Jaggery, Sambharo, Kansar, Lapsi, Dal dhokli, Karela',
    'Osaman, Panchkutiyu'),
  list('food-ekadashi', 'food', 'Name something people eat or drink on Ekadashi',
    'Fruit, Potato|Bateta, Sabudana|Sago',
    'Milk',
    'Morio|Moraiyo|Samo, Banana|Kela, Peanuts|Nuts|Sing, Yoghurt|Dahi|Yogurt, Rajgira|Rajgaro, Sabudana khichdi, Wafers|Crisps|Potato wafers, Water',
    'Sabudana vada, Farali chevdo|Chevdo, Apple, Sweet potato|Shakkariya, Dates|Khajur, Shingoda, Coconut, Rajgira puri, Almonds|Badam, Cashews|Kaju, Tea|Chai',
    'Suran|Yam, Chaas|Buttermilk, Kadhi|Farali kadhi, Dudhi|Dudhi halwa, Rajgira chikki|Rajgira ladoo, Mango|Keri, Juice',
    'Makhana|Fox nuts, Arrowroot, Kuttu|Buckwheat'),
  list('food-sweet', 'food', 'Name an Indian sweet',
    'Ladoo|Laddu|Ladu, Gulab jamun, Jalebi, Barfi|Burfi',
    'Kaju katli|Kaju barfi',
    'Pedha|Penda, Halwa|Shiro|Sheero|Gajar halwa, Rasgulla|Rasagulla, Rasmalai, Kheer, Shrikhand, Mohanthal',
    'Sukhdi, Magas, Basundi, Ghughra, Kulfi, Soan papdi|Sohan papdi, Dudhpak, Churmu|Churma, Modak, Puran poli|Vedmi, Lapsi',
    'Ghebar|Ghevar, Adadiya, Mysore pak, Kalakand, Sandesh, Ghari, Chikki, Kopra pak, Gundar pak',
    'Mesub, Cham cham, Malpua, Sutarfeni, Khaja'),
  list('food-spice', 'food', 'Name a spice or flavouring in an Indian kitchen',
    'Turmeric|Haldi|Hardar, Cumin|Jeera|Jeeru, Chilli|Marchu|Mirchi|Chilli powder, Salt|Mithu|Namak',
    'Garam masala',
    'Coriander|Dhana|Dhaniya|Dhana jeeru, Mustard seeds|Rai|Mustard, Ginger|Aadu, Cardamom|Elaichi, Tamarind|Amli|Imli',
    'Hing|Asafoetida, Cinnamon|Taj, Cloves|Laving|Clove, Curry leaves|Limdo|Mitho limdo, Fenugreek|Methi, Saffron|Kesar, Jaggery|Gol, Black pepper|Mari|Pepper, Lemon|Limbu',
    'Ajmo|Ajwain|Carom seeds, Star anise|Badiyan, Nutmeg|Jaifal, Fennel|Variyali, Kokum, Bay leaf|Tamal patra|Bay leaves, Sesame|Tal|Sesame seeds, Paprika',
    'Mace|Javantri, Kalonji|Nigella|Nigella seeds, Amchur|Mango powder'),

  // --- Festivals ----------------------------------------------------------
  list('festival-any', 'festival', 'Name a Hindu festival',
    'Diwali|Deepavali, Holi, Navratri',
    'Janmashtami',
    'Raksha Bandhan|Rakhi, Uttarayan|Makar Sankranti|Kite festival, Dussehra|Vijayadashami, Annakut, Ram Navami, Ganesh Chaturthi, Mahashivratri|Shivratri',
    'Guru Purnima, Dhanteras, Sharad Purnima|Sharad Poonam, Swaminarayan Jayanti|Hari Navami, Hanuman Jayanti, Rath Yatra, Ekadashi, Bhai Beej|Bhai Dooj, New Year|Bestu Varas|Nutan Varsh',
    'Vasant Panchami|Shikshapatri Jayanti, Kali Chaudas, Jal Jhilani, Hindola|Hindola Utsav, Onam, Pongal, Karva Chauth, Akha Trij|Akshaya Tritiya, Tulsi Vivah, Patotsav',
    'Dev Diwali|Dev Deepavali, Vagh Baras, Fuldol|Fuldolotsav|Pushpadolotsav, Shakotsav, Dhanurmas'),
  list('festival-diwali', 'festival', 'Name something you do or see at Diwali',
    'Fireworks|Crackers|Fatakda, Divo|Diva|Diya|Lamps|Candles|Deep, Rangoli',
    'Sweets|Mithai',
    'New clothes|Clothes, Annakut, Presents|Gifts|Gift, Family|Visiting family, Lights|Fairy lights, Food, Darshan|Mandir|Go to mandir',
    'Dhanteras, Lakshmi puja|Lakshmi Pujan|Lakshmi, Cleaning|Clean the house, New Year|Bestu Varas, Toran, Cards|Diwali cards, Mehndi|Henna, Sparklers|Fuljhadi, Aarti|Puja',
    'Chopda Pujan|Sharda Pujan, Money|Envelopes, Ghughra, Kali Chaudas|Hanuman puja, Bhai Beej|Bhai Dooj, Lanterns|Lantern',
    'Sabras, Govardhan Puja, Vagh Baras'),
  list('festival-navratri', 'festival', 'Name something to do with Navratri',
    'Garba, Dandiya|Raas|Dandiya Raas',
    'Chaniya choli',
    'Durga|Durga Mata, Aarti, Amba|Ambe Maa|Ambaji|Amba Mata, Nine|Nine nights|9 nights|9, Dance|Dancing, Dhol',
    'Fasting|Upvas|Fast, Prasad, Garbo|Garba pot|Matli, Dussehra, Kediyu, Live music|Band|Singer, Mataji|Shakti|Devi, Jewellery|Bangles',
    'Tali|Taali|Clapping|Claps, Dodhiyu, Kali, Saraswati, Lakshmi, Dupatta|Chundadi',
    'Javara, Sanedo, Hinch, Popatiyu'),
  list('festival-month', 'festival', 'Name a month of the Gujarati calendar',
    'Shravan', 'Kartik', 'Chaitra, Aso, Fagan', 'Vaishakh, Posh, Ashadh, Maha|Magh', 'Bhadarvo|Bhadarva, Magshar, Jeth', 'Adhik|Adhik Maas|Purushottam Maas'),
  list('festival-tithi', 'festival', 'Name a tithi (day) of the lunar fortnight',
    'Ekadashi|Agiyaras', 'Poonam|Purnima', 'Amas|Amavasya, Navami|Nom, Ashtami|Atham',
    'Dashami|Dasam, Panchami|Pancham, Chaturthi|Choth, Saptami|Satam',
    'Dvadashi|Baras, Trayodashi|Teras, Tritiya|Trij, Dvitiya|Bij|Beej',
    'Chaturdashi|Chaudas, Shashthi|Chhath, Pratipada|Ekam|Padvo'),
  list('festival-janmashtami', 'festival', 'Name something to do with Janmashtami',
    'Krishna|Bal Krishna|Baby Krishna, Matki|Dahi handi|Matki fod|Matli, Hindolo|Swing|Parnu|Jhula|Cradle',
    'Midnight|12',
    'Fasting|Upvas|Fast, Makhan|Butter, Gokul, Flute|Bansuri|Vansali, Mathura, Aarti, Peacock feather|Morpinch',
    'Devaki, Vasudev, Jail|Prison, Yamuna, Yashoda, Kans|Kansa, Bhajan|Kirtan, Raas|Garba',
    'Nand|Nandbaba|Nanda, Ashtami|Atham, Satam, Panjiri, Rain|Storm, Basket',
    'Shesh Nag|Shesh, Rohini|Rohini nakshatra, Shravan vad|Shravan'),

  // --- Places -------------------------------------------------------------
  list('place-tirth', 'place', 'Name a tirth or pilgrimage place in India',
    'Varanasi|Kashi|Banaras, Ayodhya, Mathura, Vrundavan, Dvarika|Dwarka',
    'Badrinath',
    'Kedarnath, Haridwar, Gadhada, Vadtal, Bhuj, Somnath, Rishikesh, Tirupati, Ahmedabad|Amdavad, Chhapaiya',
    'Junagadh, Jagannath Puri|Puri|Jagannath, Rameshwaram, Girnar, Gokul, Vaishno Devi, Shirdi, Prayagraj|Prayag|Allahabad, Ambaji, Amarnath, Dholera',
    'Gangotri, Yamunotri, Sarangpur, Palitana, Nathdwara, Ujjain, Dholka, Pandharpur, Jetalpur, Gaya, Pushkar, Muli, Nashik',
    'Kanyakumari, Loj, Naimisharanya, Guruvayur, Kanchipuram|Kanchi'),
  list('place-maharaj', 'place', 'Name a place linked with Bhagvan Swaminarayan’s life',
    'Chhapaiya, Gadhada, Ahmedabad|Amdavad',
    'Vadtal',
    'Bhuj, Ayodhya, Loj, Junagadh, Kutch',
    'Sarangpur, Loya, Piplana, Kariyani, Panchala, Dholera, Mangrol, Jetalpur, Badrinath|Badrikashram, Nepal, Muli',
    'Jetpur, Faneni, Mandvi, Muktinath, Dabhan, Jagannath Puri|Puri|Jagannath, Dholka, Surat',
    'Pulhashram, Anjar, Tera, Agatrai, Ashlali'),
  list('place-river', 'place', 'Name a sacred river or lake',
    'Ganga|Ganges, Yamuna|Jamuna',
    'Saraswati',
    'Narmada, Sarayu|Saryu, Godavari, Kaveri|Cauvery, Narayan Sarovar, Sabarmati',
    'Gomati|Gomti, Krishna, Indus|Sindhu, Brahmaputra, Mansarovar|Manas Sarovar, Tapi|Tapti',
    'Ghela|Unmatt Ganga, Alaknanda, Mandakini, Bhagirathi, Kshipra|Shipra, Pushkar, Radha Kund',
    'Gandaki, Tungabhadra, Pampa|Pampa Sarovar, Falgu|Phalgu, Vishwamitri'),
  list('place-abroad', 'place', 'Name a country outside India with a Swaminarayan mandir',
    'England|UK|United Kingdom|Britain, USA|America|United States|US',
    'Kenya',
    'Canada, Australia, UAE|Dubai|Abu Dhabi|United Arab Emirates',
    'New Zealand, Uganda, Tanzania, Wales',
    'South Africa, Oman|Muscat, Pakistan',
    'Seychelles, Mauritius, Sweden'),
  list('place-lok', 'place', 'Name a dham or realm from the shastras',
    'Akshardham, Vaikunth',
    'Golok|Goloka',
    'Kailas|Kailash, Svarg|Swarg|Swarglok|Svarglok|Heaven, Narak|Hell, Badrikashram',
    'Patal, Shvet-Dvip|Shwetdwip, Yampuri|Yamlok, Mrutyu-Lok|Mrityulok|Bhulok|Earth',
    'Brahmalok|Satyalok, Indralok|Amaravati, Kshir Sagar',
    'Bhuvarlok, Tapolok, Janalok, Maharlok, Sutal, Rasatal, Vital, Atal, Talatal, Mahatal'),
  list('place-gujarat', 'place', 'Name a town or city in Gujarat',
    'Ahmedabad|Amdavad, Rajkot, Surat',
    'Bhuj',
    'Vadodara|Baroda, Jamnagar, Gandhinagar, Junagadh, Bhavnagar, Porbandar, Vadtal, Gadhada',
    'Anand, Nadiad, Navsari, Morbi, Mandvi, Gandhidham, Dvarika|Dwarka, Anjar, Vapi, Valsad, Bharuch, Mehsana, Jetpur, Palitana, Botad, Surendranagar, Madhapar',
    'Gondal, Dholka, Patan, Amreli, Veraval, Dhoraji, Godhra, Keshod, Himatnagar, Palanpur, Mundra, Baladia, Kera, Mankuva, Sukhpar, Nakhatrana, Bardoli',
    'Khambhat, Modasa, Vadnagar, Wankaner, Dabhan'),
  list('place-kutch', 'place', 'Name a town or village in Kutch',
    'Bhuj, Madhapar',
    'Mandvi',
    'Sukhpar, Kera, Mankuva, Baladia|Baldia, Anjar, Gandhidham',
    'Naranpar, Rampar, Samatra, Bharasar, Mundra, Kodki, Dahisara, Surajpar, Godpar, Meghpar, Nakhatrana, Bhachau, Rapar, Kundanpar, Mirzapar',
    'Dholavira, Narayan Sarovar, Vekra, Adipur, Tera, Bhadreshwar, Naliya, Khavda, Adhoi, Kharoi',
    'Lakhpat, Koteshwar, Nana Angiya, Mathal, Dolatpar'),

  // --- Scriptures ---------------------------------------------------------
  list('scripture-any', 'scripture', 'Name a scripture or sacred text',
    'Vachnamrut, Shikshapatri, Geeta|Bhagavad Gita|Bhagvat Geeta',
    'Ramayan',
    'Mahabharat, Satsangi Jeevan, Veds|Ved, Bhagvat|Shreemad Bhagvat|Bhagwat Puran',
    'Upanishad|Upanishads, Bhaktachintamani, Puran|Purans, Vato|Swamini Vato|Swamini Vaato, Satsangi Bhushan, Janmangal|Janmangal Namavali|Janmangal Stotra, Hanuman Chalisa',
    'Rig Ved, Sam Ved, Yajur Ved, Atharva Ved, Purushottam Prakash, Harililamrut, Vishnu Sahasranam, Vidur Niti, Brahma Sutra|Vedant Sutra, Garud Puran, Shiv Puran, Skand Puran, Vishnu Puran, Nishkulanand Kavya',
    'Harivakya Sudhasindhu, Hari Lila Kalpataru, Yagnavalkya Smruti, Vasudev Mahatmya'),
  list('scripture-prakaran', 'scripture', 'Name a section (prakaran) of the Vachnamrut',
    'Gadhada Pratham|Gadhada|Pratham|Gadhada 1', 'Vadtal', 'Sarangpur, Loya, Ahmedabad|Amdavad',
    'Gadhada Madhyam|Madhyam|Madhya|Gadhada Madhya|Gadhada 2, Kariyani, Gadhada Antya|Antya|Gadhada 3, Panchala',
    'Jetalpur, Partharo', 'Ashlali, Bhugol Khugol|Bhugol Khagol'),
  list('scripture-ramayan', 'scripture', 'Name someone from the Ramayan',
    'Ram, Sita, Hanuman',
    'Ravan',
    'Lakshman, Dashrath, Bharat, Kaikeyi',
    'Shatrughna, Jatayu, Sugriv, Vali|Bali, Kumbhakarna, Vibhishan, Kaushalya, Shabri, Indrajit|Meghnad, Angad, Jambavan|Jambuvan, Janak, Luv|Lav, Kush, Shurpanakha',
    'Manthara, Mandodari, Marich, Sumitra, Valmiki, Urmila, Vishvamitra, Ahalya, Guha|Nishadraj, Sampati, Nal, Vashishth',
    'Trijata, Lankini, Surasa, Simhika, Tadka|Tataka, Khar, Dushan, Kevat, Nil, Akshay Kumar'),
  list('scripture-mahabharat', 'scripture', 'Name someone from the Mahabharat',
    'Arjun, Krishna, Bhim|Bhima',
    'Draupadi',
    'Yudhishthir, Duryodhan, Karna|Karan, Nakul, Sahadev, Bhishma',
    'Dronacharya|Drona|Dron, Kunti, Gandhari, Dhrutarashtra|Dhritarashtra, Dushasan, Shakuni|Shakuni mama, Abhimanyu, Ashwatthama, Vidur, Sanjay, Ved Vyas|Vyas, Balram, Eklavya',
    'Pandu, Madri, Subhadra, Ghatotkach, Krupacharya, Uttara, Parikshit, Shikhandi, Jayadrath, Drupad, Satyavati, Shantanu, Ganga',
    'Dhrushtadyumna|Dhrishtadyumna, Barbarik, Ulupi, Hidimba, Vikarna, Yuyutsu, Chitrangada, Shalya, Satyaki'),
  list('scripture-donts', 'scripture', 'Name something the Shikshapatri tells satsangis not to do',
    'Drink alcohol|Alcohol|Drinking|Drink|Daru, Eat meat|Meat|Mas',
    'Steal|Stealing|Theft|Chori',
    'Lie|Lying|Lies, Tobacco|Smoke|Smoking, Drugs|Take drugs, Eat onion|Onion|Onions|Dungri',
    'Gamble|Gambling|Jugar, Eat garlic|Garlic|Lasan, Adultery, Kill|Killing|Violence|Hinsa, Insult others|Insult|Insulting|Bad language|Swearing|Swear',
    'False accusation|Accuse falsely|False accusations|Blame others falsely, Bad company|Kusang',
    'Take bribes|Bribe|Bribes|Bribery, Betray trust|Betray|Betrayal|Break trust, Drink unfiltered water|Unfiltered water|Unfiltered milk'),

  // --- Hinduism -----------------------------------------------------------
  list('hindu-dev', 'hinduism', 'Name a dev or devi',
    'Krishna, Shiv|Mahadev|Shankar, Ganesh|Ganpati, Ram, Vishnu',
    'Hanuman',
    'Lakshmi, Brahma, Saraswati, Durga, Parvati, Narayan',
    'Surya|Surya Narayan, Kali, Indra, Kartikeya|Murugan, Agni, Chandra, Amba|Ambaji|Ambe, Radha, Sita',
    'Vayu, Varun, Yam-Raj|Yam, Kuber, Vishwakarma, Shani, Kam-Dev, Dattatrey, Santoshi, Khodiyar, Gayatri, Ganga',
    'Ashwini Kumar, Dhanvantari, Bruhaspati'),
  list('hindu-avatar', 'hinduism', 'Name an avatar of Vishnu Bhagvan',
    'Krishna, Ram',
    'Nrusinh|Narsinh|Narasimha',
    'Vaman, Parshuram, Varah, Buddha|Buddh',
    'Matsya|Fish, Kurma|Kachchhap|Tortoise, Kalki',
    'Balram, Mohini, Dattatrey, Nar-Narayan',
    'Hayagriv, Kapil|Kapildev, Dhanvantari, Rushabhdev|Rishabh, Pruthu, Hans, Ved Vyas|Vyas, Sanakadik'),
  list('hindu-bhakta', 'hinduism', 'Name a famous bhakta',
    'Hanuman, Prahlad, Mirabai|Mira',
    'Narsinh Mehta|Narsinh',
    'Dhruv, Radha, Arjun, Sudama, Shabri, Tulsidas',
    'Uddhav, Narad, Ambarish, Kabir, Surdas, Tukaram, Jalaram|Jalaram Bapa, Dada Khachar, Draupadi',
    'Vibhishan, Vidur, Gajendra, Janak, Parvatbhai, Jivuba, Gopi|Gopis, Akrur, Namdev, Chaitanya Mahaprabhu|Chaitanya, Joban Pagi',
    'Khatvang, Rantidev, Bali Raja|Bali|Baliraja, Jadbharat, Parikshit, Sagram|Sagram Vaghri, Ajamil'),
  list('hindu-vahan', 'hinduism', 'Name an animal or bird that carries a dev',
    'Mouse|Rat|Mushak|Undar, Lion|Sinh|Tiger|Vagh, Garud|Eagle',
    'Peacock|Mor|Mayur',
    'Nandi|Bull, Swan|Hans, Elephant|Airavat|Hathi',
    'Horse|Horses|Ghodo, Owl|Ghuvad, Snake|Shesh Nag|Shesh',
    'Buffalo|Pado, Crocodile|Makar|Magar, Crow|Kagdo, Dog',
    'Ram|Goat|Gheto, Deer|Antelope|Mrug, Parrot|Popat, Donkey|Gadhedo'),
  list('hindu-wedding', 'hinduism', 'Name something from a Hindu wedding',
    'Mandap, Mehndi|Henna, Bride|Dulhan|Kanya, Garland|Haar|Varmala|Jaimala|Flowers, Groom|Varraja',
    'Fire|Agni|Havan',
    'Sari|Saree|Panetar, Jaan|Baraat, Mangalsutra, Sindoor|Sindur, Phera|Pheras|Mangal fera, Garba|Sangeet, Pithi|Haldi, Priest|Maharaj|Brahmin|Pandit, Dhol',
    'Saptapadi|Seven steps, Kanyadaan, Vidaai|Viday, Coconut|Shreefal, Horse|Ghodi, Stealing the shoes|Shoes|Shoe stealing, Safo|Turban|Pagdi, Hasta melap|Hast melap, Ganesh puja|Ganesh sthapan, Rice|Chokha',
    'Kansar, Mameru|Mosalu, Antarpat, Ponkhvu|Ponkhnu, Chori, Lagna geet|Fatana, Grah shanti, Nose grabbing',
    'Kanku pagla, Manek stambh, Varghodo, Eki beki'),
  list('hindu-plant', 'hinduism', 'Name a sacred tree, plant or flower',
    'Tulsi, Lotus|Kamal, Rose|Gulab',
    'Marigold|Galgota',
    'Banyan|Vad|Vadlo, Peepal|Piplo|Pipal, Mango|Aambo, Coconut|Nariyal|Nariyeli, Jasmine|Mogra, Neem|Limdo',
    'Banana|Kel, Sandalwood|Chandan, Bilva|Bili|Bel, Hibiscus|Jasud, Chrysanthemum|Guldavadi|Sevanti',
    'Kadamb, Champo|Champa, Darbha|Durva|Kush, Rudraksha, Shami|Khijdo, Ashok|Asopalav, Parijat',
    'Kalpavruksh, Aakdo|Aak|Arka, Kevdo|Ketki|Kevda, Ambla|Amla'),
  list('hindu-ages', 'hinduism', 'Name one of the four yugs or four ashrams of life',
    'Kali-Yug|Kalyug|Kali', 'Satya-Yug|Satyug|Satya', 'Treta-Yug|Treta, Dvapar-Yug|Dvapar, Brahmcharya|Brahmacharya',
    'Grahastha|Grahasthashram', 'Vanprastha', 'Sannyas'),
  list('hindu-symbol', 'hinduism', 'Name something a dev holds or wears',
    'Trishul|Trident, Flute|Vansali|Bansuri, Chakra|Sudarshan Chakra|Sudarshan',
    'Lotus|Kamal',
    'Shankh|Conch, Damaru, Gada|Mace, Bow|Dhanush|Bow and arrow|Arrow|Baan, Peacock feather|Morpinch, Mugat|Crown, Snake|Naag',
    'Veena, Ladoo|Modak, Moon|Crescent moon|Chandra, Sword|Talvar, Mala, Vajra, Haar|Garland, Jewellery|Ornaments, Tilak',
    'Axe|Parshu|Farshi, Rudraksha, Gold coins|Coins, Books|Book|Ved|Veds, Ganga, Tiger skin, Bhasma|Ash',
    'Ankush|Goad, Paash|Noose, Kaustubh|Kaustubh mani, Plough|Hal'),
  list('hindu-rushi', 'hinduism', 'Name a rushi or sage',
    'Narad|Narad Muni, Valmiki',
    'Ved Vyas|Vyas',
    'Vishvamitra, Vashishth, Durvasa, Agastya',
    'Bhrugu, Parshuram, Kapil, Shukdev|Shuk, Gautam, Bharadvaj, Atri, Markandey|Markandeya, Dadhichi, Patanjali',
    'Kashyap, Angira, Yagnavalkya, Sandipani, Shandilya, Jamadagni, Sanakadik, Marichi, Maitreya, Parashar, Shringi',
    'Pulastya, Pulah, Kratu, Chyavan, Ashtavakra, Shaunak, Lomash'),
  list('hindu-krishna', 'hinduism', 'Name someone or something from Krishna Bhagvan’s leela',
    'Flute|Vansali|Bansuri, Radha, Makhan|Butter',
    'Gopi|Gopis',
    'Yashoda, Cow|Cows|Gai, Peacock feather|Morpinch, Arjun, Gokul, Vrundavan, Ras-Leela|Raas',
    'Govardhan, Sudama, Kaliya|Kaliya Naag|Kali Naag, Devaki, Nand|Nandbaba, Balram, Kans|Kansa, Mathura, Dvarika|Dwarka, Yamuna, Rukmini, Geeta|Bhagavad Gita',
    'Putana, Uddhav, Akrur, Sudarshan|Chakra|Sudarshan Chakra, Satyabhama, Vasudev, Jambavati, Kadamb',
    'Shakatasur, Trunavart|Trinavarta, Bakasur, Aghasur, Sandipani, Chanur, Shishupal, Kubja'),

  // --- Swaminarayan -------------------------------------------------------
  list('swami-names', 'swaminarayan', 'Give a name of Bhagvan Swaminarayan',
    'Ghanshyam, Swaminarayan, Shreeji Maharaj|Shreeji',
    'Nilkanth|Nilkanth Varni',
    'Sahajanand, Hari|Shree Hari, Harikrishna',
    'Narayan Muni, Krishna, Purushottam|Purushottam Narayan, Varni|Varniraj|Varnindra, Bal Prabhu, Parbrahm, Narayan',
    'Thakorji, Dharmakunvar, Dharmanandan',
    'Sarjudas, Vrushnandan, Patit-Pavan'),
  list('swami-sants', 'swaminarayan', 'Name a sant from Shreeji Maharaj’s time',
    'Muktanand Swami, Gopalanand Swami, Gunatitanand Swami',
    'Brahmanand Swami',
    'Ramanand Swami, Nityanand Swami, Premanand Swami, Nishkulanand Swami',
    'Shatanand Swami, Devanand Swami, Bhumanand Swami, Shukanand Swami|Shuk Muni',
    'Swarupanand Swami, Paramanand Swami, Adbhutanand Swami, Krupanand Swami, Vyapkanand Swami, Shivanand Swami, Bhai Ramdas|Ramdas Swami, Mukundanand|Mukund Brahmchari, Aksharanand Swami, Manjukeshanand Swami',
    'Svayamprakashanand Swami, Akhandanand Swami, Sachchidanand Swami, Atmanand Swami, Vaishnavanand Swami'),
  list('swami-devotees', 'swaminarayan', 'Name a devotee from Shreeji Maharaj’s time (not a sant)',
    'Dada Khachar',
    'Sura Khachar',
    'Jivuba|Jaya, Laduba|Lalita, Joban Pagi, Parvatbhai, Jeeva Khachar',
    'Sagram Vaghri|Sagram, Mayaram Bhatt, Ladhiba|Ladhibai, Gangama|Ganga Ma, Ratnaji, Miyaji, Ebhel Khachar|Abhel Khachar',
    'Sundarji Suthar|Sundarjibhai, Rajbai, Uka Khachar, Naja Jogiya, Govardhanbhai, Bhaguji',
    'Gangaram Mal, Kushal Kunvarba, Mulji Brahmchari, Dinanath Bhatt'),
  list('swami-family', 'swaminarayan', 'Name someone in Ghanshyam Maharaj’s family',
    'Dharma-Dev|Dharmapita|Dharma, Bhakti-Mata|Bhaktidevi|Bhakti|Murtidevi',
    'Rampratap|Rampratapbhai|Ramprasad',
    'Ichharam|Ichharambhai',
    'Suvasini|Suvasini bhabhi, Ayodhyaprasad, Raghuvirji|Raghuvir',
    'Chandanbai|Chandan masi|Chandan, Sundari|Sundaribai|Sundari mami, Vashram|Vashram mama|Vashrambhai',
    'Balwantabai, Vasanta|Vasantabai|Vasanta masi'),
  list('swami-balcharitra', 'swaminarayan', 'Name someone or something from the Ghanshyam bal charitras',
    'Dharma-Dev|Dharmapita, Bhakti-Mata|Bhaktidevi, Hanuman, Chhapaiya',
    'Rampratap|Rampratapbhai',
    'Kalidutt|Kalidatt, Ayodhya, Suvasini|Suvasini bhabhi, Well|Kuvo, Narayan Sarovar|Narayan lake, Moon|Chandamama|Chandra, Mango tree|Mango, Ichharam',
    'Krutiya|Krutiyas|Witches, Markandeya|Markandey, Shesh Nag|Shesh, Sparrow|Chakli, Barber|Haircut, Ear piercing|Ears, Veniram|Veni, Lakshmi, Saraswati, Cow|Surbhi|Gomti, Monkey|Monkeys|Vandro, Ghosts|Ghost|Bhoot, Elephant',
    'Meensagar|Min Sagar, Sundari|Sundaribai, Chandanbai|Chandan masi, Sword|Gold coin|Book, Vashram, Narad, Crocodile|Magar',
    'Khampa Talavadi, Vairajpurus|Vairat Purush, Balwantabai, Bhimsang, Moti Tarwadi, Tumbaroo'),
  list('swami-dress', 'swaminarayan', 'Name something Shreeji Maharaj wears in the Vachnamrut',
    'Pagh|Paagh|Pagdi|Turban', 'Haar|Garland|Garlands|Flowers', 'Dhoti|Dhotiyu, Khes, Angarkhu|Angarkha',
    'Chadar|Shawl, Chofal, Survals|Suraval, Tilak|Chandlo|Tilak chandlo, Gajara, Ring|Rings|Veenti, Mogra',
    'Bokani, Kinkhab|Brocade, Tora|Tassels|Toras, Bajubandh|Armlet|Armlets, Kundal|Earrings|Flower earrings',
    'Dagli|Dagali, Guldavadi|Chrysanthemum|Chrysanthemums, Reto'),
  list('swami-installed', 'swaminarayan', 'Name a murti Bhagvan Swaminarayan installed',
    'Nar-Narayan|Nar Narayan Dev, Lakshmi-Narayan|Lakshmi Narayan Dev', 'Radha Krishna|Radha Krishna Dev', 'Gopinath|Gopinathji Maharaj, Harikrishna',
    'Radha Raman|Radha Raman Dev, Madan Mohan|Madan Mohan Dev, Dharma Bhakti|Dharmadev Bhaktimata, Vasudev|Vasudev Narayan',
    'Baldev|Revti Baldev|Revati Baldev, Siddheshwar|Siddheshwar Mahadev|Mahadev', 'Ranchhodrai|Trikamrai|Ranchhod Trikam'),
  list('swami-nine', 'swaminarayan', 'Name a place where Bhagvan Swaminarayan built a mandir',
    'Ahmedabad|Amdavad|Kalupur', 'Vadtal', 'Gadhada, Bhuj', 'Junagadh', 'Dholera, Muli', 'Jetalpur, Dholka'),
  list('swami-tattva', 'swaminarayan', 'Name one of the five eternal realities in the Vachnamrut',
    'Jeev|Jeevatma|Atma', 'Maya', 'Parbrahm|Parabrahman|Purushottam|Bhagvan', 'Brahm|Akshar|Aksharbrahm|Brahman', '', 'Ishvar|Ishwar'),

  // --- Worship ------------------------------------------------------------
  list('worship-puja', 'worship', 'Name something used or done in daily puja',
    'Mala|Rosary, Murti|Photo|Pictures|Picture',
    'Tilak Chandlo|Tilak|Chandlo',
    'Aasan|Asan|Mat, Kumkum|Kanku, Chandan, Pranam|Dandvat|Panchang pranam, Shikshapatri, Mantra|Dhun|Jap, Prayer|Prarthana',
    'Dhyan|Meditation, Mansi|Mansi puja, Pradakshina, Kanthi, Flowers|Ful|Flower, Water|Jal, Prasad|Thal|Sakar, Dhoti|Pitambar, Bath|Snan|Shower|Wash',
    'Avahan|Avahan mantra, Vachnamrut, Janmangal|Janmangal Namavali, Tulsi, Upvastra|Khes|Gatariyu, Tap mala|Tap ni mala|One leg mala',
    'Visarjan|Visarjan mantra, Gaumukhi|Mala bag, Achman, Pranayam'),
  list('worship-items', 'worship', 'Name something used in aarti or a mahapuja',
    'Divo|Diva|Deep|Diya|Lamp|Aarti, Ghee, Bell|Ghanti|Ghanta, Flowers|Flower|Haar|Garland',
    'Thali|Plate|Dish',
    'Incense|Agarbatti, Kumkum|Kanku, Chandan, Matches|Lighter|Match, Cotton wick|Cotton|Wick|Divet|Vat, Rice|Chokha|Akshat, Coconut|Shreefal, Water|Jal, Camphor|Kapur, Fruit',
    'Shankh|Conch, Kalash|Lota|Loto, Tulsi, Nagara|Drum|Nagaru, Panchamrut, Nagarvel|Paan|Betel leaf|Leaf, Sopari|Betel nut, Nadachhadi, Murti, Havan kund|Yagna kund|Fire',
    'Abil, Gulal, Sindoor|Sindur, Darbha, Dhup|Dhoop, Chamar, Aasan|Asan, Honey|Madh',
    'Janoi|Yagnopavit, Achmani, Panchpatra, Tarbhanu'),
  list('worship-instrument', 'worship', 'Name an instrument heard in kirtans or bhajans',
    'Tabla, Harmonium|Vaju',
    'Dholak|Dhol',
    'Manjira, Flute|Bansuri|Vansali, Sitar, Jhanjh|Cymbals, Keyboard|Piano',
    'Tambourine|Khanjari, Shankh|Conch, Pakhvaj, Mridang, Violin, Guitar, Tanpura|Tambura, Bell|Ghanti',
    'Santoor, Sarangi, Shehnai|Sharnai, Veena, Ektaro, Sarod, Damaru, Kartal',
    'Nagara, Ravanhattho, Morchang, Jaltarang, Swarmandal'),
  list('worship-aarti', 'worship', 'Name one of the mandir’s aartis or darshans through the day',
    'Sandhya|Sandhya aarti|Evening', 'Mangala|Mangal|Mangala aarti|Mangal aarti|Morning', 'Shangar|Shangar aarti', 'Shayan|Shayan aarti', 'Rajbhog|Rajbhog aarti', 'Utthapan, Annakut|Annakut aarti'),
  list('worship-panchamrut', 'worship', 'Name an ingredient of panchamrut',
    'Milk|Dudh|Doodh', 'Honey|Madh', 'Ghee', 'Yoghurt|Dahi|Yogurt|Curd', 'Tulsi', 'Sugar|Sakar|Khand'),

  // --- Satsang and devotion ----------------------------------------------
  list('satsang-sabha', 'satsang', 'Name something that happens in a sabha',
    'Katha, Kirtan|Bhajan|Kirtans|Bhajans|Singing',
    'Aarti',
    'Dhun, Prarthana|Prayer|Prayers, Announcements|Announcement, Prasad|Food, Clapping|Tali',
    'Vachnamrut reading|Vachnamrut|Vanchan|Reading, Chesta, Stuti, Speech|Pravachan|Presentation|Speeches, Jaynad|Jay|Saying jay, Dandvat|Pranam, Falling asleep|Sleeping|Sleep, Talking',
    'Ashtak, Skit|Drama|Natak|Samvad|Play, Quiz, Mukhpath|Recitation, Questions|Prashnottari|Question and answer, Video|Videos, Godi',
    'Shanti Path, Garlanding|Haar toda|Haar, Raas'),
  list('satsang-niyam', 'satsang', 'Name a niyam a devotee might take',
    'Mala, Puja|Nitya puja|Daily puja, Darshan|Daily darshan',
    'Fasting|Ekadashi|Upvas|Fast',
    'Aarti, Katha, Kirtan|Bhajan|Dhun, Seva, Shikshapatri|Read Shikshapatri, Vachnamrut|Read Vachnamrut, Dandvat|Panchang pranam|Pranam, Chandlo|Tilak chandlo|Tilak',
    'Janmangal|Janmangal Stotra, Vegetarian|No meat, Pradakshina, No TV|TV|No social media|No phone, Mansi|Mansi puja, Sabha|Weekly sabha, Donation|Dasond|Daan, Chesta, Ghar sabha',
    'Dharna Parna|Dharna, Shanti Path, Wake up early|Waking early|Early rising, Mantra writing|Mantra lekhan|Likhit jaap, Mukhpath, Chaturmas',
    'Chandrayan, Silence|Maun, Purascharan, Ektana|Ektanu|Ekashan'),
  list('satsang-role', 'community', 'Name a group or role in the satsang community',
    'Yuvak|Yuvak Mandal|Yuva Mandal|Youth, Balak|Bal Mandal|Bal|Children, Sadhu|Sant|Santo|Swami, Satsangi|Haribhakta|Bhakta|Devotee',
    'Sevak|Volunteer|Volunteers',
    'Yuvati|Yuvati Mandal, Mahila|Mahila Mandal|Ladies, Balika|Balika Mandal, Acharya, Kothari, Pujari, Kishore|Kishore Mandal',
    'Trustee|Trustees, Karyakar, Parshad|Bhagat, Mahant|Mahant Swami, President|Pramukh, Teacher, Kirtankar|Singer|Kirtan Mandal, Committee, Cook|Chef|Kitchen team',
    'Kishori|Kishori Mandal, Vakta|Kathakar, Sanchalak, Brahm-chari|Brahmachari, Treasurer, Sankhya yogi|Sankhya yogini',
    'Bhandari, Chopdar'),
  list('satsang-wear', 'community', 'Name something people wear to the mandir',
    'Sari|Saree, Jabho|Kurta|Kurto|Jhabho',
    'Punjabi suit|Salwar kameez|Punjabi dress|Punjabi',
    'Dhoti|Dhotiyu, Chaniya choli, Kanthi, Lengha|Lehenga, Chandlo|Tilak|Bindi|Tilak chandlo, Bangles|Bangdi, Socks|Mojan, Dupatta|Chundadi|Odhni',
    'Khes|Shawl, Pagdi|Pagh|Safo|Turban, Shirt|T-shirt, Trousers|Pants|Jeans, Kurti|Top, Mala, Topi|Cap|Hat, Necklace|Haar, Earrings|Butti, Shoes',
    'Waistcoat|Nehru jacket|Bandi|Koti, Kediyu, Sherwani, Anklets|Jhanjhar|Payal, Uniform|Mandal uniform, Pitambar, Coat|Jacket, Hoodie, Watch',
    'Abotiyu, Churidar, Gatariyu, Panetar'),
  list('devotion-navdha', 'devotion', 'Name one of the nine forms of bhakti',
    'Kirtan|Singing', 'Shravan|Listening', 'Smaran|Remembering|Remembrance', 'Vandan|Bowing, Dasya|Dasbhav|Dasatva|Servitude, Archan|Worship|Puja',
    'Padsevan|Pad seva|Serving the feet, Sakhya|Friendship|Friend', 'Atmanivedan|Atma nivedan|Surrender|Sharanagati'),
  list('devotion-offer', 'devotion', 'Name something you can offer to Bhagvan',
    'Flowers|Ful|Garland|Haar|Flower, Food|Thal|Bhog|Prasad, Money|Donation|Daan',
    'Fruit',
    'Water|Jal, Love|Bhakti|Prem|Devotion, Prayer|Prarthana|Prayers, Divo|Diva|Diya|Lamp|Deep, Incense|Agarbatti|Dhup, Tulsi, Sweets|Mithai, Clothes|Vastra|Vagha',
    'Aarti, Bhajan|Kirtan, Seva|Service, Coconut|Shreefal, Milk, Jewellery|Ornaments|Gharena, Chandan, Time, Mala, Gold',
    'Abhishek|Panchamrut, Mugat|Crown, Pranam|Dandvat, Mukhvas|Paan, Kumkum|Kanku, Rice|Akshat|Chokha, Leaf|Leaves, Respect',
    'Mind|Heart|Mann, Tan man dhan|Everything|Life, Attar|Perfume, Ego'),

  // --- Values -------------------------------------------------------------
  list('value-good', 'value', 'Name a quality of a good satsangi',
    'Seva|Service|Selfless, Kindness|Daya|Compassion|Kind, Honesty|Satya|Truth|Honest, Respect|Respectful',
    'Humility|Namrata|Dasbhav|Humble',
    'Love|Prem|Sneha|Loving, Patience|Dhiraj|Patient, Faith|Shraddha, Discipline|Niyam|Disciplined, Bhakti|Devotion|Devoted, Forgiveness|Kshama|Forgiving',
    'Ahinsa|Non violence, Peace|Shanti|Peaceful, Loyalty|Paksh|Loyal, Unity|Samp|Ekta, Generosity|Generous|Giving, Gratitude|Grateful|Thankful, Obedience|Agna|Obedient, Nishchay|Conviction, Courage|Brave|Bravery, Integrity, Purity|Pavitrata|Pure, Hard working|Hard work',
    'Vivek|Wisdom|Wise|Discernment, Sadachar, Santosh|Contentment|Content, Vairagya|Detachment, Self control|Sanyam, Equality|Samta, Suhradbhav, Punctuality|Punctual, Cleanliness|Clean, Vegetarian',
    'Sadhuta|Saintliness, Simplicity|Saralta|Simple, Nirmani|Nirmanipanu|Egoless, Divyabhav'),
  list('value-enemies', 'value', 'Name an inner enemy or bad habit to overcome',
    'Anger|Krodh|Gusso|Angry, Greed|Lobh|Greedy',
    'Ego|Ahankar|Abhiman|Pride|Maan',
    'Jealousy|Irshya|Envy|Jealous, Lust|Kam, Laziness|Aalas|Lazy, Attachment|Moh, Lying|Asatya|Lies',
    'Craving|Trushna, Hatred|Dvesh|Hate, Stealing|Chori, Selfishness|Swarth|Selfish, Fear|Bhay, Desire|Vasna|Ichchha, Swearing|Bad language, Smoking, Drinking|Alcohol',
    'Gossip|Avgun|Ninda|Fault finding, Taste|Svad|Overeating, Violence|Hinsa, Doubt|Shanka, Bad company|Kusang, Procrastination',
    'Matsar, Dambh|Hypocrisy, Mad'),

  // --- Gujarati -----------------------------------------------------------
  list('gujarati-family', 'gujarati', 'Give a Gujarati word for someone in the family',
    'Ba|Mummy|Maa, Bapuji|Pappa|Bapa|Bapu, Dada, Dadi, Bhai, Ben|Bahen',
    'Kaka',
    'Kaki, Mama, Mami, Nana, Nani, Masi, Masa, Foi|Fai|Faiba|Foiba',
    'Fua|Fuva, Dikro|Dikra, Dikri, Bhabhi, Didi, Vahu, Pati|Var, Patni, Sasu, Sasra',
    'Jamai, Nanand, Diyar, Bhatrijo|Bhatriji, Bhanej|Bhano|Bhani, Jeth, Jethani, Derani, Banevi|Jijaji, Salo, Sali',
    'Nandoi, Vevai|Vevan, Pautra|Potro|Potri, Dohitra|Dohitro|Dohitri'),
  list('gujarati-colour', 'gujarati', 'Name a colour in Gujarati',
    'Lal, Lilo|Leelo, Pilo|Peelo', 'Kalo', 'Dholo|Safed, Gulabi, Vadli', 'Kesari|Narangi|Kesri, Jambli|Jambudi|Jambudo, Nilo, Bhuro', 'Rakhodi, Soneri, Kathai|Badami', 'Ruperi, Asmani, Morpinch, Kirmaji'),
  list('gujarati-greeting', 'gujarati', 'Give a greeting or thank you you might hear at the mandir',
    'Jay Swaminarayan|Jai Swaminarayan|JSN|Swaminarayan, Namaste',
    'Kem cho',
    'Jay Shree Krishna|Jai Shree Krishna|JSK, Aavjo, Maja ma|Majama, Ram Ram, Jay Shree Ram|Jai Shri Ram|Jay Siyaram',
    'Aabhar|Thank you, Jay Mataji, Dhanyavad, Namaskar, Radhe Radhe, Good morning|Suprabhat, Hello',
    'Har Har Mahadev, Hari Om, Shubh ratri|Good night, Saal Mubarak|Nutan varshabhinandan|Happy New Year, Pranam',
    'Padharo|Bhale padharya, Jay Sachchidanand')
]

// ---------------------------------------------------------------------------
// Letter prompts, straight from the word bank.
// ---------------------------------------------------------------------------

type BankWord = { display: string; source: string }

/** Bank words people reach for first. Everything else is ranked by where the bank took it from. */
const OBVIOUS = new Set([
  'Aarti', 'Acharya', 'Ayodhya', 'Atma', 'Akshardham', 'Bhajan', 'Bhagvan', 'Bhakti', 'Bhuj', 'Brahma', 'Barfi', 'Darshan', 'Diwali', 'Dharma', 'Dal', 'Dhokla',
  'Ganesh', 'Ghanshyam', 'Ganga', 'Ghee', 'Guru', 'Gujarat', 'Kirtan', 'Krishna', 'Katha', 'Karma', 'Kanthi', 'Mandir', 'Murti', 'Mala', 'Mantra', 'Maharaj',
  'Navratri', 'Narayan', 'Nilkanth', 'Niyam', 'Puja', 'Prasad', 'Pedha', 'Ram', 'Radha', 'Rangoli', 'Rotli', 'Ramayan', 'Raksha Bandhan',
  'Swaminarayan', 'Satsang', 'Seva', 'Sabha', 'Shiv', 'Sita', 'Shikshapatri', 'Swami', 'Tilak', 'Tulsi', 'Thal', 'Vachnamrut', 'Vishnu', 'Vadtal'
])

/** Second spellings of a word the bank already has. */
const REPEATS = new Set(['Arti', 'Sitaji', 'Sahajanandji'])

const LETTERS = ['A', 'B', 'D', 'G', 'K', 'M', 'N', 'P', 'R', 'S', 'T', 'V']

function letterPrompt(letter: string): SagarListPrompt {
  const words = (wordBank as BankWord[]).filter(word => word.display.startsWith(letter) && !REPEATS.has(word.display))
  const from = (source: string) => words
    .filter(word => word.source.startsWith(source) && !OBVIOUS.has(word.display))
    .map(word => word.display)
    // Longest last. The bank's long words are its rarer ones.
    .sort((a, b) => a.length - b.length || a.localeCompare(b))
  const obvious = words.filter(word => OBVIOUS.has(word.display)).map(word => word.display)
  const vachnamrut = from('Vachnamrut')
  const jeevan = from('Satsangi Jeevan')
  const split = Math.ceil(vachnamrut.length * 0.6)
  const rows = [obvious, [], from('Bhaktiras curated'), vachnamrut.slice(0, split), vachnamrut.slice(split), jeevan]
  // A letter the Satsangi Jeevan gave nothing to still needs a way to the bottom.
  if (!jeevan.length) rows[5] = rows[4]!.splice(-2)
  return list(`letter-${letter.toLowerCase()}`, 'words', `Name a satsang word beginning with ${letter}`,
    ...rows.map(row => row.join(', ')) as SagarListPrompt['answers'])
}

export const SAGAR_LIST_PROMPTS: SagarListPrompt[] = [...SAGAR_NAMED_PROMPTS, ...LETTERS.map(letterPrompt)]

// ---------------------------------------------------------------------------
// Dates and numbers. Woolwich facts are from the mandir's About page
// (sksswoolwich.org/our-temple/our-temple) and the app's own Journey timeline.
// ---------------------------------------------------------------------------

const year = (id: string, ask: string, answer: number, note: string): SagarNumberPrompt =>
  ({ kind: 'number', id, category: 'mandir', ask, answer, unit: 'year', note })

/** Asked in this order, one a day, then round again. */
export const SAGAR_NUMBER_PROMPTS: SagarNumberPrompt[] = [
  year('year-first-mandir', 'In which year did the original Woolwich mandir open?', 1988,
    'It was inaugurated on 20–28 August 1988. Acharya Shree Tejendraprasadji Maharaj performed the Murti Pratishtha, with over 50 sadhus from India.'),
  year('year-aagman', 'In which year was the Ghanshyam Aagman Mahotsav, when Ghanshyam Maharaj arrived in Woolwich?', 2017,
    'Ghanshyam Maharaj was welcomed in August 2017, with a Nagar Yatra through the streets of Woolwich and the Murti Pratishtha.'),
  { kind: 'number', id: 'price-land', category: 'mandir', ask: 'How many pounds did the temple committee pay for the mandir’s land?', answer: 45_000, unit: 'pounds', steps: [2_500, 5_000, 15_000, 30_000],
    note: 'Local satsangis bought the site for £45,000. It had been an army training base.' },
  year('year-shikshapatri', 'In which year was the Shikshapatri written?', 1826,
    'Bhagvan Swaminarayan wrote the Shikshapatri in 1826, on Vasant Panchami.'),
  year('year-new-mandir', 'In which year was the rebuilt Woolwich mandir, the Nutan Mandir, finished and opened?', 2017,
    'The redevelopment was completed in 2017 and opened that August with a week of celebrations.'),
  year('year-nursery', 'In which year did Bal Krishna Nursery open?', 2019,
    'The nursery opened in 2019, taking the mandir’s work into early years education.'),
  { kind: 'number', id: 'day-first-mandir', category: 'mandir', ask: 'The first Woolwich mandir’s opening celebrations began on which day of August 1988?', answer: 20, unit: 'day', month: 'August 1988', steps: [1, 2, 4, 7],
    note: 'The celebrations ran from 20 to 28 August 1988, beginning with a recital of the Shreemad Satsangi Jeevan.' },
  year('year-pragatya', 'In which year was Bhagvan Swaminarayan born?', 1781,
    'Ghanshyam was born in Chhapaiya on Chaitra sud Nom in 1781, the same tithi as Ram Navami.'),
  year('year-works-began', 'In which year did work begin on the site of the first Woolwich mandir?', 1986,
    'Development started in 1986. What remained of the old buildings had rotted away or collapsed.'),
  year('year-mugat', 'In which year was Ghanshyam Maharaj’s golden mugat unveiled in Woolwich?', 2022,
    'The community donated towards the new gold mugat, unveiled in August 2022.'),
  { kind: 'number', id: 'count-yagna', category: 'mandir', ask: 'How many days did the yagna for Woolwich’s first Murti Pratishtha take?', answer: 3, unit: 'count', noun: 'days', steps: [1, 2, 3, 5],
    note: 'The yagna in August 1988 took three days to perform.' },
  year('year-first-swaminarayan-mandir', 'In which year did the first Swaminarayan mandir open, in Ahmedabad?', 1822,
    'Bhagvan Swaminarayan installed Nar-Narayan Dev in Ahmedabad in 1822.'),
  year('year-35th', 'In which year did Woolwich celebrate its 35th Patotsav?', 2023,
    'The 35th Patotsav was in August 2023, with eight days of celebrations.'),
  year('year-manuscript', 'In which year did the Bodleian Library’s Shikshapatri manuscript come to Woolwich?', 2026,
    'It came in January 2026, for the Shikshapatri’s 200th anniversary. Bhagvan Swaminarayan gave this manuscript to Sir John Malcolm.'),
  year('year-first-vachnamrut', 'In which year was the first Vachnamrut spoken at Gadhada?', 1819,
    'Gadhada Pratham 1 is dated Magshar sud 4, Samvat 1876, which was November 1819.'),
  year('year-premras', 'In which year was the Premras Mahotsav, for five years with Ghanshyam Maharaj?', 2022,
    'Premras was an eight-day mahotsav in August 2022.'),
  year('year-kho-kho', 'In which year did Woolwich win both the boys’ and girls’ Kho Kho at the Swaminarayan League Cup?', 2024,
    'Both teams won in July 2024 without losing a match.'),
  { kind: 'number', id: 'count-bhaktiras', category: 'mandir', ask: 'How many years with Ghanshyam Maharaj will the Bhaktiras Patotsav celebrate?', answer: 10, unit: 'count', noun: 'years', steps: [1, 2, 5, 10],
    note: 'Bhaktiras celebrates ten years, from 14 to 22 August 2027.' },
  year('year-bhuj', 'In which year did the new marble mandir in Bhuj open?', 2010,
    'It opened in May 2010, after the 2001 earthquake damaged the original.')
]
