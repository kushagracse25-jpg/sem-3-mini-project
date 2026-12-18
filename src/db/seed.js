import fs from 'fs';
import path from 'path';
import bcrypt from 'bcryptjs';
import { initDb, get, run, saveDb } from './database.js';
import { config } from '../config.js';

function createDemoAssetSvgs() {
  const demoDir = path.join(config.uploadDir, 'demo');
  fs.mkdirSync(demoDir, { recursive: true });

  const palettes = [
    ['#FF6A1A', '#2B1408'],
    ['#3DDC97', '#0A291E'],
    ['#FFC145', '#2B2006'],
    ['#FF8A3D', '#2D1609'],
    ['#5B8DEF', '#0C1A33'],
  ];

  for (let i = 1; i <= 10; i++) {
    const [accent, bg] = palettes[(i - 1) % palettes.length];
    const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="240" height="240" viewBox="0 0 240 240">
      <defs>
        <linearGradient id="g${i}" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="${accent}" stop-opacity="0.38"/>
          <stop offset="100%" stop-color="${bg}"/>
        </linearGradient>
      </defs>
      <rect width="240" height="240" rx="28" fill="url(#g${i})"/>
      <circle cx="120" cy="88" r="42" fill="${accent}" fill-opacity="0.85"/>
      <path d="M46 216c8-44 36-68 74-68s66 24 74 68" fill="${accent}" fill-opacity="0.55"/>
      <rect x="14" y="14" width="212" height="212" rx="22" fill="none" stroke="rgba(255,255,255,0.22)" stroke-width="2"/>
    </svg>`;
    fs.writeFileSync(path.join(demoDir, `avatar-${i}.svg`), svg);
  }

  const idSvg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="360" viewBox="0 0 600 360">
    <rect width="600" height="360" rx="20" fill="#151517"/>
    <rect x="16" y="16" width="568" height="328" rx="14" fill="none" stroke="#FF6A1A" stroke-opacity="0.5" stroke-width="2"/>
    <rect x="34" y="34" width="532" height="44" rx="8" fill="#FF6A1A" fill-opacity="0.18"/>
    <text x="52" y="62" fill="#FFFFFF" font-family="sans-serif" font-size="18" font-weight="bold">GOVERNMENT IDENTITY DOCUMENT (VERIFIED SAMPLE)</text>
    <rect x="40" y="102" width="120" height="145" rx="12" fill="#27272B" stroke="rgba(255,255,255,0.2)"/>
    <circle cx="100" cy="154" r="28" fill="#FF6A1A" fill-opacity="0.7"/>
    <path d="M56 232c6-26 22-40 44-40s38 14 44 40" fill="#FF6A1A" fill-opacity="0.45"/>
    <rect x="184" y="110" width="260" height="18" rx="6" fill="rgba(255,255,255,0.28)"/>
    <rect x="184" y="146" width="210" height="14" rx="5" fill="rgba(255,255,255,0.16)"/>
    <rect x="184" y="176" width="290" height="14" rx="5" fill="rgba(255,255,255,0.16)"/>
    <rect x="184" y="206" width="170" height="14" rx="5" fill="rgba(255,255,255,0.16)"/>
    <text x="40" y="305" fill="#3DDC97" font-family="monospace" font-size="22" font-weight="bold">XXXX - XXXX - 4829</text>
    <text x="420" y="305" fill="rgba(255,255,255,0.5)" font-family="sans-serif" font-size="12">KYC VERIFIED</text>
  </svg>`;
  fs.writeFileSync(path.join(demoDir, 'id-proof-sample.svg'), idSvg);
}

export async function seedDatabase({ force = false } = {}) {
  await initDb();
  createDemoAssetSvgs();

  const existing = get('SELECT COUNT(*) AS count FROM users');
  if (existing && existing.count > 0 && !force) {
    return { seeded: false, reason: 'Database already populated' };
  }

  if (force) {
    const tables = ['notifications', 'announcements', 'complaints', 'vendors', 'zones', 'schemes', 'otp_codes', 'users'];
    for (const t of tables) {
      run(`DELETE FROM ${t}`, [], { persist: false });
    }
  }

  const now = new Date();
  const isoDaysAgo = (days) => new Date(now.getTime() - days * 86400000).toISOString();
  const isoDaysAhead = (days) => new Date(now.getTime() + days * 86400000).toISOString();

  // 1. Admin & Officer accounts
  const adminHash = bcrypt.hashSync('Admin@123', 10);
  const officerHash = bcrypt.hashSync('Officer@123', 10);

  const adminRes = run(
    `INSERT INTO users (role, phone, email, password_hash, full_name, preferred_lang, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ['admin', '9000000001', 'admin@vendorportal.gov.in', adminHash, 'Dr. Ananya Rao (TVC Commissioner)', 'en', isoDaysAgo(180)],
    { persist: false }
  );
  const adminId = adminRes.lastInsertRowid;

  const officerRes = run(
    `INSERT INTO users (role, phone, email, password_hash, full_name, preferred_lang, created_at)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    ['officer', '9000000002', 'officer@vendorportal.gov.in', officerHash, 'Vikram Shetty (Ward Inspector)', 'en', isoDaysAgo(160)],
    { persist: false }
  );
  const officerId = officerRes.lastInsertRowid;

  // 2. Vending Zones (Bengaluru Urban Wards)
  const zonesData = [
    {
      name: 'Malleshwaram 8th Cross Heritage Market',
      area: 'Malleshwaram',
      zone_type: 'vending',
      capacity: 120,
      timings: '06:00 AM - 09:30 PM',
      description: 'Designated pedestrian-friendly flower, produce, and artisan stall corridor.',
      center_lat: 13.0031,
      center_lng: 77.5643,
      radius_meters: 260,
      polygon_coords: JSON.stringify([[13.0045, 77.5625], [13.0045, 77.5661], [13.0017, 77.5661], [13.0017, 77.5625]]),
    },
    {
      name: 'Jayanagar 4th Block Shopping Complex Plaza',
      area: 'Jayanagar',
      zone_type: 'vending',
      capacity: 150,
      timings: '07:00 AM - 10:00 PM',
      description: 'High-footfall municipal vending plaza with drinking water and solar lighting.',
      center_lat: 12.9299,
      center_lng: 77.5824,
      radius_meters: 300,
      polygon_coords: JSON.stringify([[12.9316, 77.5805], [12.9316, 77.5844], [12.9282, 77.5844], [12.9282, 77.5805]]),
    },
    {
      name: 'KR Market Outer Flower & Produce Deck',
      area: 'KR Market',
      zone_type: 'vending',
      capacity: 220,
      timings: '04:30 AM - 08:30 PM',
      description: 'Early morning wholesale & retail vending zone for farmers and florists.',
      center_lat: 12.9634,
      center_lng: 77.5772,
      radius_meters: 340,
      polygon_coords: JSON.stringify([[12.9652, 77.5750], [12.9652, 77.5794], [12.9616, 77.5794], [12.9616, 77.5750]]),
    },
    {
      name: 'Indiranagar 100ft Road Metro Buffer',
      area: 'Indiranagar',
      zone_type: 'restricted',
      capacity: 45,
      timings: '04:00 PM - 10:00 PM (Evening Only)',
      description: 'Time-restricted evening food & craft carts allowed outside peak rush hours.',
      center_lat: 12.9784,
      center_lng: 77.6408,
      radius_meters: 240,
      polygon_coords: JSON.stringify([[12.9799, 77.6391], [12.9799, 77.6425], [12.9769, 77.6425], [12.9769, 77.6391]]),
    },
    {
      name: 'Koramangala BDA Complex Lane',
      area: 'Koramangala',
      zone_type: 'vending',
      capacity: 95,
      timings: '07:00 AM - 10:00 PM',
      description: 'Approved neighbourhood vending street with waste-sorting kiosks.',
      center_lat: 12.9352,
      center_lng: 77.6245,
      radius_meters: 250,
      polygon_coords: JSON.stringify([[12.9367, 77.6227], [12.9367, 77.6263], [12.9337, 77.6263], [12.9337, 77.6227]]),
    },
    {
      name: 'Shivajinagar Russell Market Square',
      area: 'Shivajinagar',
      zone_type: 'vending',
      capacity: 130,
      timings: '06:00 AM - 09:30 PM',
      description: 'Heritage market periphery designated for stationary textile and spice stalls.',
      center_lat: 12.9857,
      center_lng: 77.6057,
      radius_meters: 260,
      polygon_coords: JSON.stringify([[12.9873, 77.6038], [12.9873, 77.6076], [12.9841, 77.6076], [12.9841, 77.6038]]),
    },
    {
      name: 'Basavanagudi Gandhi Bazaar Strip',
      area: 'Basavanagudi',
      zone_type: 'vending',
      capacity: 110,
      timings: '06:00 AM - 09:00 PM',
      description: 'Cultural market lane supporting traditional flower, fruit, and condiment stalls.',
      center_lat: 12.9447,
      center_lng: 77.5714,
      radius_meters: 230,
      polygon_coords: JSON.stringify([[12.9461, 77.5697], [12.9461, 77.5731], [12.9433, 77.5731], [12.9433, 77.5697]]),
    },
    {
      name: 'Rajajinagar Navrang Junction Buffer',
      area: 'Rajajinagar',
      zone_type: 'restricted',
      capacity: 40,
      timings: '07:00 AM - 11:00 AM & 05:00 PM - 09:00 PM',
      description: 'Restricted to mobile push-carts during non-peak traffic windows.',
      center_lat: 12.9982,
      center_lng: 77.5530,
      radius_meters: 210,
      polygon_coords: JSON.stringify([[12.9995, 77.5515], [12.9995, 77.5545], [12.9969, 77.5545], [12.9969, 77.5515]]),
    },
    {
      name: 'Majestic Bus & Rail Transit Forecourt',
      area: 'Majestic',
      zone_type: 'no_vending',
      capacity: 0,
      timings: 'No Vending Permitted (24x7)',
      description: 'Emergency & commuter clearance corridor; vending strictly prohibited under TVC order.',
      center_lat: 12.9767,
      center_lng: 77.5713,
      radius_meters: 280,
      polygon_coords: JSON.stringify([[12.9784, 77.5693], [12.9784, 77.5733], [12.9750, 77.5733], [12.9750, 77.5693]]),
    },
    {
      name: 'Vidhana Soudha & High Court Perimeter',
      area: 'Central',
      zone_type: 'no_vending',
      capacity: 0,
      timings: 'No Vending Permitted (24x7)',
      description: 'High-security civic heritage zone protected under municipal regulations.',
      center_lat: 12.9796,
      center_lng: 77.5912,
      radius_meters: 320,
      polygon_coords: JSON.stringify([[12.9815, 77.5890], [12.9815, 77.5934], [12.9777, 77.5934], [12.9777, 77.5890]]),
    },
  ];

  const zoneIdsByArea = {};
  for (const z of zonesData) {
    const res = run(
      `INSERT INTO zones (name, area, zone_type, capacity, timings, description, center_lat, center_lng, radius_meters, polygon_coords, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [z.name, z.area, z.zone_type, z.capacity, z.timings, z.description, z.center_lat, z.center_lng, z.radius_meters, z.polygon_coords, isoDaysAgo(120)],
      { persist: false }
    );
    zoneIdsByArea[z.area] = { id: res.lastInsertRowid, lat: z.center_lat, lng: z.center_lng };
  }

  // 3. Vendors (35 realistic vendors across statuses, areas, categories)
  const vendorTemplates = [
    { name: 'Ramesh Kumar', phone: '9876543210', age: 38, gender: 'Male', area: 'Malleshwaram', loc: '8th Cross near Temple Arch', type: 'stationary', cat: 'Fruits & Vegetables', goods: 'Fresh organic farm vegetables & seasonal mangoes', years: 9, status: 'approved', upi: 'rameshkumar@okicici' },
    { name: 'Lakshmi Devi', phone: '9876543211', age: 44, gender: 'Female', area: 'KR Market', loc: 'Outer Gate 2 Flower Deck', type: 'stationary', cat: 'Flowers & Pooja', goods: 'Jasmine garlands, lotus, pooja items', years: 14, status: 'approved', upi: 'lakshmiflowers@ybl' },
    { name: 'Mohammed Irfan', phone: '9876543212', age: 32, gender: 'Male', area: 'Shivajinagar', loc: 'Russell Market East Lane', type: 'stationary', cat: 'Textiles & Apparel', goods: 'Cotton dupattas, scarves, handloom stoles', years: 6, status: 'approved', upi: 'irfantextiles@paytm' },
    { name: 'Savitha Gowda', phone: '9876543213', age: 29, gender: 'Female', area: 'Jayanagar', loc: '4th Block Fountain Plaza', type: 'mobile', cat: 'Street Food & Tea', goods: 'Masala chai, filter coffee, steamed idli', years: 4, status: 'approved', upi: 'savithachai@okaxis' },
    { name: 'Venkatesh Murthy', phone: '9876543214', age: 51, gender: 'Male', area: 'Basavanagudi', loc: 'Gandhi Bazaar Corner', type: 'stationary', cat: 'Footwear & Repairs', goods: 'Leather sandal repair & polish stall', years: 18, status: 'approved', upi: 'venkateshrepair@ybl' },
    { name: 'Anitha Kumari', phone: '9876543215', age: 35, gender: 'Female', area: 'Koramangala', loc: 'BDA Complex West Entry', type: 'mobile', cat: 'Fruits & Vegetables', goods: 'Cut fruits, tender coconut & sprouts', years: 5, status: 'under_review', upi: 'anithafruits@okicici' },
    { name: 'Suresh Babu', phone: '9876543216', age: 41, gender: 'Male', area: 'Indiranagar', loc: '100ft Road Metro Pillar 64', type: 'mobile', cat: 'Street Food & Tea', goods: 'Evening bajji, bonda & masala corn', years: 7, status: 'approved', upi: 'sureshsnacks@paytm' },
    { name: 'Kavitha Nayak', phone: '9876543217', age: 36, gender: 'Female', area: 'Malleshwaram', loc: 'Sampige Road 11th Cross', type: 'stationary', cat: 'Handicrafts & Toys', goods: 'Channapatna wooden toys & clay diyas', years: 8, status: 'approved', upi: 'kavithacrafts@ybl' },
    { name: 'Raju Yadav', phone: '9876543218', age: 27, gender: 'Male', area: 'Rajajinagar', loc: 'Navrang Theatre Sidewalk', type: 'mobile', cat: 'Electronics & Accessories', goods: 'Phone covers, tempered glass, cables', years: 3, status: 'submitted', upi: 'rajumobile@okaxis' },
    { name: 'Meenakshi Sundaram', phone: '9876543219', age: 48, gender: 'Female', area: 'Jayanagar', loc: '3rd Block Library Lane', type: 'stationary', cat: 'Flowers & Pooja', goods: 'Banana leaves, betel leaves & marigold', years: 12, status: 'approved', upi: 'meenakshipooja@ybl' },
    { name: 'Abdul Rahim', phone: '9876543220', age: 39, gender: 'Male', area: 'KR Market', loc: 'Bamboo Bazaar Extension', type: 'stationary', cat: 'Fruits & Vegetables', goods: 'Onions, potatoes, ginger & garlic sacks', years: 11, status: 'approved', upi: 'rahimproduce@okicici' },
    { name: 'Pushpa Rani', phone: '9876543221', age: 33, gender: 'Female', area: 'Koramangala', loc: '4th Block Park Edge', type: 'mobile', cat: 'Street Food & Tea', goods: 'Home-style ragi mudde & millet meals', years: 4, status: 'approved', upi: 'pushpamillets@paytm' },
    { name: 'Manjunath Hegde', phone: '9876543222', age: 45, gender: 'Male', area: 'Basavanagudi', loc: 'Bugle Rock Gate', type: 'mobile', cat: 'Fruits & Vegetables', goods: 'Tender coconuts & sugarcane juice', years: 10, status: 'approved', upi: 'manjucoconut@ybl' },
    { name: 'Fathima Begum', phone: '9876543223', age: 40, gender: 'Female', area: 'Shivajinagar', loc: 'Broadway Road Kiosk 9', type: 'stationary', cat: 'Textiles & Apparel', goods: 'Kids ethnic wear & cotton kurtis', years: 9, status: 'approved', upi: 'fathimawear@okaxis' },
    { name: 'Prakash Naik', phone: '9876543224', age: 30, gender: 'Male', area: 'Indiranagar', loc: '12th Main Evening Cart', type: 'mobile', cat: 'Street Food & Tea', goods: 'Pani puri, bhel & chaat counter', years: 5, status: 'under_review', upi: 'prakashchaat@ybl' },
    { name: 'Geethaamma S', phone: '9876543225', age: 54, gender: 'Female', area: 'Malleshwaram', loc: 'Margosa Road 15th Cross', type: 'stationary', cat: 'Flowers & Pooja', goods: 'Tulsi garlands & brass lamps', years: 20, status: 'approved', upi: 'geethaflowers@okicici' },
    { name: 'Dinesh Verma', phone: '9876543226', age: '26', gender: 'Male', area: 'Majestic', loc: 'Platform Road Bus Bay', type: 'mobile', cat: 'Electronics & Accessories', goods: 'Earphones, power banks & chargers', years: 2, status: 'rejected', rejection: 'Requested location falls inside Majestic 24x7 No-Vending Transit Corridor. Please reapply for an approved vending zone.', upi: 'dineshacc@paytm' },
    { name: 'Shobha Kulkarni', phone: '9876543227', age: 42, gender: 'Female', area: 'Jayanagar', loc: '9th Block Market Edge', type: 'stationary', cat: 'Handicrafts & Toys', goods: 'Handmade jute bags & bamboo baskets', years: 7, status: 'approved', upi: 'shobhajute@ybl' },
    { name: 'Nagaraj Acharya', phone: '9876543228', age: 49, gender: 'Male', area: 'Rajajinagar', loc: '1st Block ESI Road', type: 'stationary', cat: 'Footwear & Repairs', goods: 'Umbrella, bag zip & shoe stitching', years: 15, status: 'approved', upi: 'nagarajcraft@okaxis' },
    { name: 'Zoya Khan', phone: '9876543229', age: 28, gender: 'Female', area: 'Shivajinagar', loc: 'Commercial Street End', type: 'mobile', cat: 'Textiles & Apparel', goods: 'Hair accessories, bangles & stoles', years: 3, status: 'under_review', upi: 'zoyabangles@paytm' },
    { name: 'Karthik Reddy', phone: '9876543230', age: 31, gender: 'Male', area: 'Koramangala', loc: 'Sony Signal Service Lane', type: 'mobile', cat: 'Street Food & Tea', goods: 'Steamed momos & lemon soda cart', years: 4, status: 'submitted', upi: 'karthikmomos@ybl' },
    { name: 'Bhavani Prasad', phone: '9876543231', age: 46, gender: 'Male', area: 'KR Market', loc: 'Avenue Road Corner', type: 'stationary', cat: 'Handicrafts & Toys', goods: 'Notebooks, pens & school stationery', years: 13, status: 'approved', upi: 'bhavanibooks@okicici' },
    { name: 'Roopa Shetty', phone: '9876543232', age: 37, gender: 'Female', area: 'Basavanagudi', loc: 'DVG Road North End', type: 'stationary', cat: 'Fruits & Vegetables', goods: 'Greens, curry leaves & drumsticks', years: 8, status: 'approved', upi: 'roopagreens@ybl' },
    { name: 'Harish Gowda', phone: '9876543233', age: 34, gender: 'Male', area: 'Malleshwaram', loc: '18th Cross Bus Stand', type: 'mobile', cat: 'Street Food & Tea', goods: 'Roasted peanuts, corn & puffed rice', years: 6, status: 'approved', upi: 'harishsnacks@okaxis' },
    { name: 'Padma Bai', phone: '9876543234', age: 57, gender: 'Female', area: 'Jayanagar', loc: '4th T Block Corner', type: 'stationary', cat: 'Flowers & Pooja', goods: 'Fresh rose petals & incense sticks', years: 22, status: 'approved', upi: 'padmabai@ybl' },
    { name: 'Imran Pasha', phone: '9876543235', age: 29, gender: 'Male', area: 'Shivajinagar', loc: 'Meenakshi Koil Street', type: 'mobile', cat: 'Fruits & Vegetables', goods: 'Pomegranates, guavas & bananas', years: 5, status: 'submitted', upi: 'imranfruits@paytm' },
    { name: 'Nandini Rao', phone: '9876543236', age: 31, gender: 'Female', area: 'Indiranagar', loc: 'CMH Road Metro Exit', type: 'mobile', cat: 'Handicrafts & Toys', goods: 'Terracotta planters & indoor herbs', years: 2, status: 'rejected', rejection: 'ID proof image was illegible/blurred. Please re-upload a clear Aadhaar or Voter ID scan.', upi: 'nandiniplants@okicici' },
    { name: 'Basavaraj Patil', phone: '9876543237', age: 43, gender: 'Male', area: 'Rajajinagar', loc: 'Bashyam Circle Walkway', type: 'stationary', cat: 'Fruits & Vegetables', goods: 'Dharwad pedha & dry fruits cart', years: 9, status: 'approved', upi: 'basavarajdry@ybl' },
    { name: 'Deepa Krishnan', phone: '9876543238', age: 36, gender: 'Female', area: 'Koramangala', loc: '80ft Road Post Office', type: 'stationary', cat: 'Textiles & Apparel', goods: 'Cotton sarees & blouse pieces', years: 7, status: 'under_review', upi: 'deepacotton@okaxis' },
    { name: 'Santosh Kumar', phone: '9876543239', age: 33, gender: 'Male', area: 'KR Market', loc: 'Kalasipalya Gate 3', type: 'mobile', cat: 'Electronics & Accessories', goods: 'Torchlights, batteries & radio sets', years: 4, status: 'approved', upi: 'santoshtech@paytm' },
    { name: 'Vimala Devi', phone: '9876543240', age: 47, gender: 'Female', area: 'Basavanagudi', loc: 'Bull Temple Road Steps', type: 'stationary', cat: 'Flowers & Pooja', goods: 'Coconut, camphor & temple offerings', years: 16, status: 'approved', upi: 'vimalapooja@ybl' },
    { name: 'Chetan Raj', phone: '9876543241', age: 25, gender: 'Male', area: 'Malleshwaram', loc: 'Sankey Tank Gate 2', type: 'mobile', cat: 'Street Food & Tea', goods: 'Fresh fruit juices & buttermilk', years: 2, status: 'submitted', upi: 'chetanjuice@okicici' },
    { name: 'Asha Latha', phone: '9876543242', age: 39, gender: 'Female', area: 'Jayanagar', loc: 'East End Circle Lane', type: 'stationary', cat: 'Footwear & Repairs', goods: 'Canvas shoes & school footwear', years: 6, status: 'under_review', upi: 'ashashoes@ybl' },
    { name: 'Rizwan Ahmed', phone: '9876543243', age: 34, gender: 'Male', area: 'Central', loc: 'High Court Gate Avenue', type: 'mobile', cat: 'Street Food & Tea', goods: 'Cold coffee & sandwiches', years: 3, status: 'rejected', rejection: 'High Court perimeter is a protected No-Vending Heritage Zone. Select an alternate ward zone.', upi: 'rizwancart@paytm' },
    { name: 'Sumathi Narayan', phone: '9876543244', age: 50, gender: 'Female', area: 'Koramangala', loc: '1st Block Market Lane', type: 'stationary', cat: 'Fruits & Vegetables', goods: 'Organic millets, pulses & farm veggies', years: 11, status: 'submitted', upi: 'sumathiorganic@okaxis' },
  ];

  const insertedVendors = [];
  for (let i = 0; i < vendorTemplates.length; i++) {
    const v = vendorTemplates[i];
    const num = String(i + 1).padStart(4, '0');
    const vendorUid = `SV-BLR-2026-${num}`;
    const certNo = v.status === 'approved' ? `COV-2026-${num}` : null;
    const zoneInfo = zoneIdsByArea[v.area] || zoneIdsByArea['Malleshwaram'];
    const jitterLat = zoneInfo.lat + ((i % 7) - 3) * 0.0006;
    const jitterLng = zoneInfo.lng + ((i % 5) - 2) * 0.0006;
    const submittedDaysAgo = 60 - (i % 45);
    const avatarIdx = (i % 10) + 1;

    const uRes = run(
      `INSERT INTO users (role, phone, full_name, preferred_lang, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      ['vendor', v.phone, v.name, i === 0 ? 'en' : 'en', isoDaysAgo(submittedDaysAgo + 1)],
      { persist: false }
    );

    const vRes = run(
      `INSERT INTO vendors (
        user_id, vendor_uid, certificate_no, full_name, phone, age, gender,
        aadhaar_last4, id_proof_type, photo_url, id_proof_url,
        vending_type, goods_category, goods_description, area, vending_location,
        zone_id, lat, lng, years_of_vending, upi_id, status,
        rejection_reason, admin_remarks, reviewed_by, reviewed_at,
        valid_from, valid_until, submitted_at, updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        uRes.lastInsertRowid,
        vendorUid,
        certNo,
        v.name,
        v.phone,
        Number(v.age),
        v.gender,
        String(4100 + i * 73).slice(0, 4),
        i % 3 === 0 ? 'Voter ID' : 'Aadhaar Card',
        `/uploads/demo/avatar-${avatarIdx}.svg`,
        `/uploads/demo/id-proof-sample.svg`,
        v.type,
        v.cat,
        v.goods,
        v.area,
        v.loc,
        zoneInfo.id,
        jitterLat,
        jitterLng,
        v.years,
        v.upi,
        v.status,
        v.rejection || null,
        v.status === 'approved'
          ? 'Verified under Street Vendors (Protection of Livelihood) Act 2014. TVC approved.'
          : v.status === 'under_review'
            ? 'Field inspector assigned for spot verification.'
            : null,
        v.status === 'approved' || v.status === 'rejected' ? adminId : null,
        v.status === 'approved' || v.status === 'rejected' ? isoDaysAgo(Math.max(1, submittedDaysAgo - 4)) : null,
        v.status === 'approved' ? isoDaysAgo(Math.max(1, submittedDaysAgo - 4)) : null,
        v.status === 'approved' ? isoDaysAhead(365 * 2) : null,
        isoDaysAgo(submittedDaysAgo),
        isoDaysAgo(Math.max(1, submittedDaysAgo - 3)),
      ],
      { persist: false }
    );

    insertedVendors.push({ id: vRes.lastInsertRowid, userId: uRes.lastInsertRowid, ...v, vendorUid });
  }

  // 4. Complaints (14 realistic grievances)
  const complaintsData = [
    { vendorIdx: 0, cat: 'fee_issue', subject: 'Unauthorized daily collection receipt', desc: 'An unbadged person demanded ₹100 cash receipt instead of the official ₹20 digital municipal vending fee.', loc: 'Malleshwaram 8th Cross', status: 'in_progress', priority: 'high', assigned: 'Vikram Shetty (Ward Inspector)', notes: 'CCTV footage requested from 8th Cross junction; ward patrol alerted.' },
    { vendorIdx: 0, cat: 'eviction_threat', subject: 'Storefront owner threatening cart removal', desc: 'Adjacent commercial complex security asked me to shift despite valid Certificate of Vending.', loc: 'Malleshwaram Temple Arch', status: 'resolved', priority: 'high', assigned: 'Dr. Ananya Rao (TVC Commissioner)', notes: 'TVC notice issued to complex association confirming vendor protection under Section 3(3).' },
    { vendorIdx: 1, cat: 'other', subject: 'Broken solar streetlamp near flower deck', desc: 'Two solar lamps at Gate 2 have been non-functional for 5 days, making early 5 AM sales unsafe.', loc: 'KR Market Gate 2', status: 'open', priority: 'medium', assigned: 'Municipal Electrical Cell', notes: 'Work order logged.' },
    { vendorIdx: 3, cat: 'harassment', subject: 'Verbal harassment during evening setup', desc: 'Private parking attendants blocking pushcart entry into marked vending bay.', loc: 'Jayanagar 4th Block', status: 'in_progress', priority: 'high', assigned: 'Vikram Shetty (Ward Inspector)', notes: 'Joint inspection scheduled tomorrow at 5 PM.' },
    { vendorIdx: 4, cat: 'fee_issue', subject: 'Duplicate QR fee deduction', desc: 'Monthly vending pass fee debited twice via UPI on 2nd of this month.', loc: 'Basavanagudi', status: 'resolved', priority: 'low', assigned: 'Accounts Officer', notes: 'Excess ₹150 refunded to bank account.' },
    { vendorIdx: 6, cat: 'eviction_threat', subject: 'Metro feeder bus lane confusion', desc: 'Traffic marshals unclear about evening 4 PM–10 PM restricted zone boundary.', loc: 'Indiranagar 100ft Rd', status: 'open', priority: 'high', assigned: 'Vikram Shetty (Ward Inspector)', notes: 'Boundary signboards ordered for Pillar 64.' },
    { vendorIdx: 7, cat: 'other', subject: 'Need waste bin near toy stall', desc: 'Requesting dry/wet segregated municipal bin at Sampige 11th Cross.', loc: 'Malleshwaram', status: 'closed', priority: 'low', assigned: 'SWM Ward Supervisor', notes: 'Twin-bin unit installed and verified.' },
    { vendorIdx: 10, cat: 'harassment', subject: 'Confiscation threat without seizure memo', desc: 'Threatened with goods seizure without written notice or panchanama.', loc: 'KR Market Bamboo Bazaar', status: 'open', priority: 'high', assigned: 'TVC Grievance Cell', notes: 'Urgent escalation to Zonal Officer.' },
    { vendorIdx: 11, cat: 'fee_issue', subject: 'Water kiosk overcharging vendors', desc: 'Private tanker charging ₹30 per pot inside BDA complex lane.', loc: 'Koramangala', status: 'in_progress', priority: 'medium', assigned: 'Ward Health Inspector', notes: 'Municipal free drinking water tap repair underway.' },
    { vendorIdx: 13, cat: 'other', subject: 'Rain shelter tarpaulin permit', desc: 'Requesting uniform monsoon canopy specification approval for stationary stalls.', loc: 'Shivajinagar', status: 'resolved', priority: 'low', assigned: 'TVC Engineering Wing', notes: 'Standard 6x6ft orange-white modular canopy approved.' },
    { vendorIdx: 17, cat: 'eviction_threat', subject: 'Road widening marking overlap', desc: 'White line markings overlap 1.5 ft into approved Jayanagar vending bay.', loc: 'Jayanagar 9th Block', status: 'open', priority: 'medium', assigned: 'Town Planning Desk', notes: 'Site survey pending.' },
    { vendorIdx: 18, cat: 'harassment', subject: 'Night security demanding free repairs', desc: 'Local beat staff pressuring for free bag/shoe fixes.', loc: 'Rajajinagar ESI Road', status: 'in_progress', priority: 'medium', assigned: 'Vikram Shetty (Ward Inspector)', notes: 'Statement recorded; warning issued.' },
    { vendorIdx: 22, cat: 'other', subject: 'Need QR badge reprint', desc: 'Laminated badge damaged in rain; requesting duplicate download link.', loc: 'Basavanagudi DVG Road', status: 'closed', priority: 'low', assigned: 'Registry Helpdesk', notes: 'Vendor guided to Digital ID PDF export on dashboard.' },
    { vendorIdx: 29, cat: 'fee_issue', subject: 'Delay in SVANidhi LoR verification', desc: 'Bank asked for fresh TVC Letter of Recommendation stamp.', loc: 'KR Market Kalasipalya', status: 'resolved', priority: 'medium', assigned: 'NULM Nodal Officer', notes: 'Digital COV QR verified directly by bank branch.' },
  ];

  complaintsData.forEach((c, idx) => {
    const v = insertedVendors[c.vendorIdx];
    const ticket = `CMP-2026-${String(idx + 1).padStart(3, '0')}`;
    run(
      `INSERT INTO complaints (ticket_no, vendor_id, category, subject, description, location, status, priority, assigned_to, officer_notes, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [ticket, v.id, c.cat, c.subject, c.desc, c.loc, c.status, c.priority, c.assigned, c.notes, isoDaysAgo(25 - idx), isoDaysAgo(Math.max(1, 10 - idx))],
      { persist: false }
    );
  });

  // 5. Government Schemes (6 comprehensive schemes)
  const schemesData = [
    {
      slug: 'pm-svanidhi-microcredit',
      title: 'PM SVANidhi — Micro-Credit Working Capital Loan',
      ministry: 'Ministry of Housing & Urban Affairs (MoHUA)',
      category: 'credit',
      benefit_summary: 'Collateral-free working capital loan starting at ₹10,000 (then ₹20,000 & ₹50,000) with 7% interest subsidy.',
      description: 'PM Street Vendor’s AtmaNirbhar Nidhi (PM SVANidhi) empowers street vendors to resume and expand their livelihoods through affordable collateral-free working capital loans, 7% p.a. interest subsidy, and up to ₹1,200/year cashback on digital UPI transactions.',
      eligibility_rules: JSON.stringify({ minAge: 18, maxAge: 70, requiresApprovedCov: true, minYearsVending: 0, vendingTypes: ['stationary', 'mobile'] }),
      documents_required: JSON.stringify(['Certificate of Vending (COV) / Letter of Recommendation', 'Aadhaar Card linked with Mobile', 'Active Bank Account & UPI ID', 'Passport Photo']),
      apply_url: 'https://pmsvanidhi.mohua.gov.in/',
      max_benefit_amount: '₹50,000 + 7% Subsidy',
    },
    {
      slug: 'pmsby-accident-insurance',
      title: 'Pradhan Mantri Suraksha Bima Yojana (PMSBY)',
      ministry: 'Ministry of Finance (DFS)',
      category: 'insurance',
      benefit_summary: '₹2 Lakh accidental death & full disability cover for just ₹20 per year.',
      description: 'Comprehensive accidental insurance protection for street vendors exposed to daily roadside risks. Auto-debited annually from any savings bank account.',
      eligibility_rules: JSON.stringify({ minAge: 18, maxAge: 70, requiresApprovedCov: false, minYearsVending: 0, vendingTypes: ['stationary', 'mobile'] }),
      documents_required: JSON.stringify(['Aadhaar Card', 'Savings Bank Account with Auto-Debit Consent']),
      apply_url: 'https://jansuraksha.gov.in/',
      max_benefit_amount: '₹2,00,000 Cover',
    },
    {
      slug: 'pmjjby-life-insurance',
      title: 'Pradhan Mantri Jeevan Jyoti Bima Yojana (PMJJBY)',
      ministry: 'Ministry of Finance (DFS)',
      category: 'insurance',
      benefit_summary: '₹2 Lakh term life insurance protection for family security at ₹436/year.',
      description: 'Provides financial security to the street vendor’s family in case of unforeseen demise due to any cause, linked directly with PM SVANidhi beneficiary profiling.',
      eligibility_rules: JSON.stringify({ minAge: 18, maxAge: 50, requiresApprovedCov: false, minYearsVending: 0, vendingTypes: ['stationary', 'mobile'] }),
      documents_required: JSON.stringify(['Aadhaar Card', 'Bank Account Passbook', 'Nominee Details']),
      apply_url: 'https://jansuraksha.gov.in/',
      max_benefit_amount: '₹2,00,000 Life Cover',
    },
    {
      slug: 'pm-sym-pension',
      title: 'PM Shram Yogi Maandhan (PM-SYM) Pension',
      ministry: 'Ministry of Labour & Employment',
      category: 'pension',
      benefit_summary: 'Assured ₹3,000/month lifelong pension after age 60 with 50% government co-contribution.',
      description: 'Voluntary and contributory old-age pension scheme specifically for unorganized workers and street vendors earning up to ₹15,000/month.',
      eligibility_rules: JSON.stringify({ minAge: 18, maxAge: 40, requiresApprovedCov: false, minYearsVending: 1, vendingTypes: ['stationary', 'mobile'] }),
      documents_required: JSON.stringify(['Aadhaar Card', 'Savings Bank / Jan Dhan Account', 'e-SHRAM or Vendor ID']),
      apply_url: 'https://maandhan.in/',
      max_benefit_amount: '₹3,000 / month Pension',
    },
    {
      slug: 'svanidhi-digital-cashback',
      title: 'Main Bhi Digital — UPI Cashback & Solar Cart Subsidy',
      ministry: 'MoHUA & Municipal Urban Livelihood Mission',
      category: 'subsidy',
      benefit_summary: 'Up to ₹100/month UPI cashback plus 50% subsidy on solar-lit vending carts for stationary/mobile vendors.',
      description: 'Encourages cashless street commerce and clean energy stalls. Vendors completing 50+ monthly UPI transactions receive tiered cashback and priority solar cart grants.',
      eligibility_rules: JSON.stringify({ minAge: 18, maxAge: 65, requiresApprovedCov: true, minYearsVending: 2, vendingTypes: ['stationary', 'mobile'] }),
      documents_required: JSON.stringify(['Approved Digital Vendor ID', 'Active Merchant UPI QR', '2+ Years Vending Proof']),
      apply_url: 'https://pmsvanidhi.mohua.gov.in/',
      max_benefit_amount: '₹1,200/yr + Cart Grant',
    },
    {
      slug: 'fssai-street-food-hygiene',
      title: 'Clean Street Food Hub & Hygiene Kit Grant',
      ministry: 'FSSAI & State Urban Development Dept.',
      category: 'skill',
      benefit_summary: 'Free FoSTaC hygiene training, FSSAI registration fee waiver & ₹5,000 stainless steel food-grade kit.',
      description: 'Designed for stationary and mobile food/tea vendors to upgrade food safety, gain customer trust via verified hygiene badges, and boost sales.',
      eligibility_rules: JSON.stringify({ minAge: 18, maxAge: 65, requiresApprovedCov: true, minYearsVending: 1, vendingTypes: ['stationary', 'mobile'] }),
      documents_required: JSON.stringify(['Approved COV', 'Aadhaar Card', 'Stall Photograph']),
      apply_url: 'https://foscos.fssai.gov.in/',
      max_benefit_amount: '₹5,000 Kit + FSSAI Badge',
    },
  ];

  for (const s of schemesData) {
    run(
      `INSERT INTO schemes (slug, title, ministry, category, benefit_summary, description, eligibility_rules, documents_required, apply_url, max_benefit_amount, active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, 1)`,
      [s.slug, s.title, s.ministry, s.category, s.benefit_summary, s.description, s.eligibility_rules, s.documents_required, s.apply_url, s.max_benefit_amount],
      { persist: false }
    );
  }

  // 6. Announcements & Vendor Notifications
  const announcementsData = [
    {
      title: 'PM SVANidhi Tier-2 & Digital Cashback Camp',
      message: 'Special municipal facilitation camp on Saturday 10 AM – 4 PM at Jayanagar 4th Block & Malleshwaram TVC offices. Bring your Digital Vendor ID QR.',
      category: 'scheme',
    },
    {
      title: 'Monsoon Canopy & Solar Light Distribution',
      message: 'Approved vendors in KR Market and Malleshwaram zones can collect free weatherproof QR standees and apply for solar stall lighting.',
      category: 'general',
    },
    {
      title: 'Important: Majestic Transit Corridor Clearance',
      message: 'Reminder that Majestic Bus/Rail Forecourt remains a 24x7 No-Vending Zone. Displaced vendors are offered priority bays in Malleshwaram & Rajajinagar.',
      category: 'zone',
    },
  ];

  for (let i = 0; i < announcementsData.length; i++) {
    const a = announcementsData[i];
    run(
      `INSERT INTO announcements (title, message, category, created_by, created_at)
       VALUES (?, ?, ?, ?, ?)`,
      [a.title, a.message, a.category, adminId, isoDaysAgo(12 - i * 4)],
      { persist: false }
    );
  }

  // Notifications for demo vendor #1 (Ramesh Kumar) and others
  const demoUserId = insertedVendors[0].userId;
  const demoNotifications = [
    {
      title: 'Certificate of Vending Approved!',
      message: 'Your application SV-BLR-2026-0001 has been approved by TVC Commissioner. Certificate COV-2026-0001 is ready to download.',
      type: 'approval',
      is_read: 0,
      link: '/vendor/dashboard',
      daysAgo: 5,
    },
    {
      title: 'Complaint CMP-2026-001 Updated',
      message: 'Ward Inspector Vikram Shetty added a note: "CCTV footage requested from 8th Cross junction; ward patrol alerted."',
      type: 'complaint',
      is_read: 0,
      link: '/vendor/complaints',
      daysAgo: 3,
    },
    {
      title: 'Eligible for PM SVANidhi ₹20,000 Tier-2 Loan',
      message: 'Based on your approved COV and UPI activity, you qualify for 7% interest subsidy working capital.',
      type: 'scheme',
      is_read: 0,
      link: '/vendor/schemes',
      daysAgo: 2,
    },
    {
      title: 'Annual ID Verification Reminder',
      message: 'Keep your QR badge displayed on your cart for quick public & inspector verification. Valid until 2028.',
      type: 'renewal',
      is_read: 1,
      link: '/vendor/dashboard',
      daysAgo: 8,
    },
  ];

  for (const n of demoNotifications) {
    run(
      `INSERT INTO notifications (user_id, title, message, type, is_read, link, created_at)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [demoUserId, n.title, n.message, n.type, n.is_read, n.link, isoDaysAgo(n.daysAgo)],
      { persist: false }
    );
  }

  // Broadcast announcement notifications to all vendors
  for (const v of insertedVendors) {
    run(
      `INSERT INTO notifications (user_id, title, message, type, is_read, link, created_at)
       VALUES (?, ?, ?, ?, 0, ?, ?)`,
      [v.userId, announcementsData[0].title, announcementsData[0].message, 'announcement', '/vendor/schemes', isoDaysAgo(4)],
      { persist: false }
    );
  }

  saveDb();
  return { seeded: true, vendorsCount: insertedVendors.length, zonesCount: zonesData.length, complaintsCount: complaintsData.length };
}

// Allow running directly via `npm run seed`
const isDirectRun = process.argv[1] && path.resolve(process.argv[1]).endsWith('seed.js');
if (isDirectRun) {
  seedDatabase({ force: true })
    .then((res) => {
      console.log('Seed complete:', res);
      process.exit(0);
    })
    .catch((err) => {
      console.error('Seed failed:', err);
      process.exit(1);
    });
}
