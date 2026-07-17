import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import { sql } from "drizzle-orm";
import { categories, products, reviews } from "../src/db/schema";

const img = (id: number, h = 900, w = 1200) =>
  `https://images.pexels.com/photos/${id}/pexels-photo-${id}.jpeg?auto=compress&cs=tinysrgb&dpr=2&h=${h}&w=${w}`;

// ————— CATEGORIES —————
// Add a row here (or directly in the `categories` table) and it instantly
// appears in the nav, shop filters, footer and homepage.
const CATEGORIES = [
  { slug: "fashion", name: "Fashion & Apparel", blurb: "Wardrobe staples in honest fabrics, cut to outlast the season.", image: img(8483478, 800, 1000), accent: "clay", featured: true, position: 1 },
  { slug: "electronics", name: "Electronics & Gadgets", blurb: "Sound, light and tech that earns its place on your desk.", image: img(3394656, 800, 1000), accent: "sky", featured: true, position: 2 },
  { slug: "home", name: "Home & Living", blurb: "Candles, ceramics and textures that make a house a home.", image: img(26939371, 800, 1000), accent: "sage", featured: true, position: 3 },
  { slug: "toys", name: "Toys & Games", blurb: "Open-ended play and wooden wonders, made to be handed down.", image: img(6693300, 800, 1000), accent: "butter", featured: true, position: 4 },
  { slug: "beauty", name: "Beauty & Wellness", blurb: "Small-batch skincare and slow-down rituals for busy weeks.", image: img(6167444, 800, 1000), accent: "rose", featured: false, position: 5 },
  { slug: "sports", name: "Sports & Outdoors", blurb: "Gear for slow mornings, stretch breaks and long weekends.", image: img(4793328, 800, 1000), accent: "clay", featured: false, position: 6 },
  { slug: "kids", name: "Kids & Baby", blurb: "Soft-organic layers and nursery treasures for the little ones.", image: img(12603180, 800, 1000), accent: "sky", featured: false, position: 7 },
];

type SeedProduct = {
  slug: string;
  name: string;
  tagline: string;
  description: string;
  details: string[];
  priceCents: number;
  compareAtCents: number | null;
  collection: string;
  category: string;
  images: string[];
  badge: string | null;
  ages: string | null;
  stock: number;
  featured: boolean;
};

const catalog: SeedProduct[] = [
  // ———— FASHION & APPAREL ————
  {
    slug: "essential-organic-tee",
    name: "Essential Organic Tee",
    tagline: "The heavyweight tee that ends the search",
    description:
      "Cut from 220 gsm organic cotton with a structured drape that doesn't cling or sag, this is the white tee you'll reorder in every color. Pre-washed so the fit you buy is the fit you keep.",
    details: ["220 gsm GOTS-certified organic cotton", "Pre-shrunk, garment-washed", "Ribbed collar with reinforced stitching", "Relaxed but tailored cut", "Machine washable"],
    priceCents: 2800, compareAtCents: null, collection: "fashion", category: "T-Shirts",
    images: [img(8532638), img(8532611), img(8346028)], badge: "Bestseller", ages: null, stock: 120, featured: true,
  },
  {
    slug: "linen-weekend-shirt",
    name: "Linen Weekend Shirt",
    tagline: "European flax, weekend attitude",
    description:
      "Breezy European flax with a camp collar and a slightly dropped shoulder. The kind of shirt that looks intentional with everything from chinos to swim shorts.",
    details: ["100% European flax linen", "Corozo nut buttons", "Camp collar, clean hem", "Gets softer with every wash", "Sizes XS–XXL"],
    priceCents: 6400, compareAtCents: null, collection: "fashion", category: "Shirts",
    images: [img(8483478), img(8483487), img(7671168)], badge: "New in", ages: null, stock: 64, featured: false,
  },
  {
    slug: "folded-earth-knit-sweater",
    name: "Folded Earth Knit Sweater",
    tagline: "Muted tones, maximum comfort",
    description:
      "A mid-weight knit spun from recycled wool blend yarns in easy, earth-toned colorways. Warm without bulk, structured without stiffness.",
    details: ["Recycled wool & cotton blend", "Flat-lock seams, no itch", "Ribbed cuffs and hem", "Unisex relaxed fit", "Hand wash cold"],
    priceCents: 7200, compareAtCents: 8800, collection: "fashion", category: "Knitwear",
    images: [img(8346226), img(7671168), img(8483487)], badge: null, ages: null, stock: 47, featured: false,
  },
  {
    slug: "city-chino-trousers",
    name: "City Chino Trousers",
    tagline: "Office-ready, weekend-comfortable",
    description:
      "A modern tapered chino in stretch-cotton twill that moves through commute, desk and dinner without a wrinkle apology. Partially elastic waistband because Fridays exist.",
    details: ["Stretch organic cotton twill", "Tapered modern fit", "Hidden comfort waistband", "Two secure back pockets", "Machine washable"],
    priceCents: 5800, compareAtCents: null, collection: "fashion", category: "Trousers",
    images: [img(7705920), img(8346028), img(8532611)], badge: null, ages: null, stock: 82, featured: false,
  },

  // ———— ELECTRONICS & GADGETS ————
  {
    slug: "aria-wireless-headphones",
    name: "Aria Wireless Headphones",
    tagline: "Silence, then everything else",
    description:
      "Adaptive noise cancelling, 40-hour battery and a sound signature tuned for warmth over hype. The Aria folds flat, remembers two devices, and disappears into long workdays.",
    details: ["Adaptive ANC with transparency mode", "40-hour battery, 10 min charge = 5 hrs", "Custom 40 mm drivers, warm tuning", "Multipoint Bluetooth 5.3", "Travel case included"],
    priceCents: 12900, compareAtCents: 15900, collection: "electronics", category: "Audio",
    images: [img(3394656), img(3394666), img(8414344)], badge: "Bestseller", ages: null, stock: 55, featured: true,
  },
  {
    slug: "tempo-studio-headphones",
    name: "Tempo Studio Headphones",
    tagline: "Built for deep work",
    description:
      "Closed-back studio cans with a flat-ish response and memory foam earcups that stay comfortable past hour four. Includes a coiled cable for desk setups and a straight one for the commute.",
    details: ["50 mm neodymium drivers", "Replaceable memory-foam earcups", "2 detachable cables included", "Foldable steel headband", "2-year warranty"],
    priceCents: 14900, compareAtCents: null, collection: "electronics", category: "Audio",
    images: [img(8414344), img(13106284), img(3394656)], badge: null, ages: null, stock: 31, featured: false,
  },
  {
    slug: "pulse-bluetooth-speaker",
    name: "Pulse Bluetooth Speaker",
    tagline: "Small box, room-filling sound",
    description:
      "A pocket-sized speaker with a surprisingly grown-up soundstage, 18 hours of playtime and an IPX7 rating that shrugs off pool splashes and kitchen steam alike.",
    details: ["20 W output, passive bass radiator", "IPX7 fully waterproof", "18-hour battery life", "Pair two for true stereo", "USB-C fast charging"],
    priceCents: 8900, compareAtCents: null, collection: "electronics", category: "Audio",
    images: [img(12021852), img(18542241), img(18542240)], badge: "New in", ages: null, stock: 73, featured: false,
  },
  {
    slug: "orbit-true-wireless-earbuds",
    name: "Orbit True Wireless Earbuds",
    tagline: "Six hours on bud, thirty in the case",
    description:
      "Featherweight earbuds with punchy sound, wireless charging and a fit tested on 400+ ear shapes. Commute calls come through clear thanks to a triple-mic array.",
    details: ["6 + 24 hours total playtime", "Wireless + USB-C charging case", "Triple-mic call clarity", "IPX5 sweat-resistant", "Three ear tip sizes included"],
    priceCents: 7900, compareAtCents: 9900, collection: "electronics", category: "Audio",
    images: [img(18542240), img(18542241), img(3394666)], badge: null, ages: null, stock: 88, featured: false,
  },

  // ———— HOME & LIVING ————
  {
    slug: "dreamland-knit-blanket",
    name: "Dreamland Knit Blanket",
    tagline: "One blanket, a thousand naps",
    description:
      "A generous 100 × 130 cm of breathable organic knit that graduates from sofa fort to reading chair without asking. Soft from day one; somehow softer by day one hundred.",
    details: ["100% GOTS-certified organic cotton", "Generous 100 × 130 cm size", "Breathable, all-season weight", "Jacquard border in oatmeal & clay", "Machine washable at 30°C"],
    priceCents: 4900, compareAtCents: null, collection: "home", category: "Textiles",
    images: [img(4964488), img(30631384), img(4964233)], badge: "Gift pick", ages: null, stock: 52, featured: false,
  },
  {
    slug: "stoneware-vase-duo",
    name: "Stoneware Vase Duo",
    tagline: "Two shapes, endless stems",
    description:
      "A tall-and-small hand-thrown pair in speckled oat glaze. Each vase is finished by hand, so no two duos are identical — that's the point.",
    details: ["Hand-thrown stoneware", "Speckled oat reactive glaze", "Heights: 24 cm & 14 cm", "Watertight for fresh flowers", "Each pair unique"],
    priceCents: 4600, compareAtCents: null, collection: "home", category: "Decor",
    images: [img(26939371), img(6920417), img(8285751)], badge: null, ages: null, stock: 38, featured: true,
  },
  {
    slug: "amber-fig-candle-trio",
    name: "Amber & Fig Candle Trio",
    tagline: "Golden hour, bottled",
    description:
      "Three 25-hour soy candles in complementary warm scents — amber, fig leaf and cedar. Poured into reusable amber glass vessels with wooden lids.",
    details: ["3 × 120 g natural soy candles", "Cotton wicks, clean burn", "~25 hours per candle", "Reusable amber glass + wood lid", "Phthalate-free fragrance"],
    priceCents: 3800, compareAtCents: null, collection: "home", category: "Candles & Scents",
    images: [img(6920417), img(35585255), img(19512084)], badge: "Gift pick", ages: null, stock: 96, featured: false,
  },
  {
    slug: "atelier-wall-mirror",
    name: "Atelier Wall Mirror",
    tagline: "Bounced light, doubled room",
    description:
      "A soft-arched mirror with a slim brushed-brass frame that leans or hangs. It turns narrow hallways into galleries and small rooms into big ones.",
    details: ["Arch silhouette, 90 × 50 cm", "Brushed brass-tone frame", "Hangs or leans — hardware included", "Copper-free glass", "Ships in protective crate"],
    priceCents: 9800, compareAtCents: null, collection: "home", category: "Decor",
    images: [img(30890921), img(20559481), img(6794901)], badge: null, ages: null, stock: 17, featured: false,
  },
  {
    slug: "mesa-ceramic-serveware-set",
    name: "Mesa Ceramic Serveware Set",
    tagline: "Four pieces for slow dinners",
    description:
      "A stoneware serving bowl, two plates and a dips dish in a matte sand finish. Oven, microwave and dishwasher safe — made for Tuesday pasta as much as Saturday hosting.",
    details: ["4-piece hand-glazed stoneware set", "Matte sand finish", "Oven & dishwasher safe", "Chip-resistant reinforced rims", "Stacks compactly"],
    priceCents: 7600, compareAtCents: 9000, collection: "home", category: "Kitchen & Dining",
    images: [img(8285751), img(6794901), img(26939371)], badge: null, ages: null, stock: 29, featured: false,
  },

  // ———— BEAUTY & WELLNESS ————
  {
    slug: "glow-routine-skincare-set",
    name: "Glow Routine Skincare Set",
    tagline: "Three minutes, three steps, done",
    description:
      "A cleanser, vitamin C serum and ceramide moisturizer that cover the entire routine without a twelve-step spreadsheet. Fragrance-free and suitable for sensitive skin.",
    details: ["3 full-size products: cleanse, treat, seal", "10% vitamin C derivative, gentle & stable", "Fragrance-free, dermatologist tested", "Glass packaging, refill program", "8-week supply"],
    priceCents: 5800, compareAtCents: null, collection: "beauty", category: "Skincare",
    images: [img(6167444), img(7691162), img(7691159)], badge: "New in", ages: null, stock: 61, featured: true,
  },
  {
    slug: "botanical-hand-cream-trio",
    name: "Botanical Hand Cream Trio",
    tagline: "Pocket-sized rescue for winter hands",
    description:
      "Almond, fig and unscented-shea in 30 ml tubes that live in coat pockets and desk drawers. Absorbs in twenty seconds — no keyboard grease, promise.",
    details: ["3 × 30 ml tubes", "Shea butter + squalane base", "Fast-absorbing, non-greasy", "Cruelty-free & vegan", "Recyclable aluminum tubes"],
    priceCents: 3200, compareAtCents: null, collection: "beauty", category: "Hands & Body",
    images: [img(7038196), img(8015482), img(6690232)], badge: "Bestseller", ages: null, stock: 110, featured: false,
  },
  {
    slug: "lavender-sleep-ritual-kit",
    name: "Lavender Sleep Ritual Kit",
    tagline: "A power-down sequence, in a box",
    description:
      "Pillow mist, bath soak and a lavender balm that turn ten pm into a small ceremony. Genuinely the bestselling gift we stock every holiday season.",
    details: ["Pillow mist, bath soak, temple balm", "Real lavender essential oil", "No synthetic fragrance", "Gift box included", "6+ weeks of nightly rituals"],
    priceCents: 4400, compareAtCents: null, collection: "beauty", category: "Wellness",
    images: [img(6634681), img(6167444), img(6690232)], badge: "Gift pick", ages: null, stock: 44, featured: false,
  },
  {
    slug: "minimalist-grooming-essentials",
    name: "Minimalist Grooming Essentials",
    tagline: "Five unglamorous things done brilliantly",
    description:
      "A daily kit of the boring-but-essential stuff: gentle face wash, moisturizer, lip balm, hand cream and a boar-bristle brush. No gimmicks, just the good versions.",
    details: ["5-piece everyday kit", "Gentle, pH-balanced formulas", "Unisex scents", "Travel-friendly sizing", "Subscription refills available"],
    priceCents: 3600, compareAtCents: 4200, collection: "beauty", category: "Grooming",
    images: [img(7670737), img(8015482), img(6634681)], badge: null, ages: null, stock: 57, featured: false,
  },

  // ———— SPORTS & OUTDOORS ————
  {
    slug: "everyday-yoga-mat",
    name: "Everyday Yoga Mat",
    tagline: "Grip that outlasts savasana",
    description:
      "A 5 mm natural rubber mat with a micro-textured top that stays put through hot flows. Rolls flat instantly and weighs less than your water bottle.",
    details: ["5 mm natural rubber base", "Micro-textured dry-grip surface", "183 × 66 cm, 2.4 kg", "Latex-smell dissipates in 48 hrs", "Carry strap included"],
    priceCents: 4200, compareAtCents: null, collection: "sports", category: "Yoga & Training",
    images: [img(4793328), img(4498578), img(8939881)], badge: null, ages: null, stock: 69, featured: true,
  },
  {
    slug: "insulated-trail-bottle",
    name: "Insulated Trail Bottle 750 ml",
    tagline: "Cold at 7 am, still cold at 7 pm",
    description:
      "Double-walled steel that keeps drinks cold 24 hours or hot for 12, with a one-hand flip cap that has never once leaked in a bag. Fits bike cages and car holders.",
    details: ["750 ml, 18/8 stainless steel", "24 h cold / 12 h hot", "Leakproof one-hand cap", "BPA-free, dishwasher safe", "Powder-coat grip finish"],
    priceCents: 2800, compareAtCents: null, collection: "sports", category: "Hydration",
    images: [img(8939881), img(7879923), img(4793328)], badge: "Bestseller", ages: null, stock: 134, featured: false,
  },
  {
    slug: "home-gym-starter-set",
    name: "Home Gym Starter Set",
    tagline: "Everything, in one tidy corner",
    description:
      "A mat, two coated dumbbells, three resistance bands and a door-anchor in one box. Enough for a genuine full-body routine without converting the garage.",
    details: ["2 × 4 kg coated dumbbells", "3 loop resistance bands", "6 mm training mat", "Door anchor + carry bag", "QR access to 20 guided sessions"],
    priceCents: 8600, compareAtCents: 9900, collection: "sports", category: "Yoga & Training",
    images: [img(4379317), img(4379318), img(7879929)], badge: null, ages: null, stock: 23, featured: false,
  },
  {
    slug: "park-sessions-flow-kit",
    name: "Park Sessions Flow Kit",
    tagline: "Mat, strap, bottle — go",
    description:
      "Our Everyday Mat bundled with the Trail Bottle and a two-way carry strap sized for park lawns and rooftop decks. Ten out of ten Sunday mornings.",
    details: ["Everyday Yoga Mat (5 mm)", "Trail Bottle 750 ml", "Two-way carry strap", "Bundle saves $12 vs. separate", "Weather-ready materials"],
    priceCents: 6800, compareAtCents: null, collection: "sports", category: "Bundles",
    images: [img(4971799), img(4379318), img(7879923)], badge: null, ages: null, stock: 36, featured: false,
  },

  // ———— TOYS & GAMES ————
  {
    slug: "woodland-express-train-set",
    name: "Woodland Express Train Set",
    tagline: "A 42-piece wooden railway for big little adventures",
    description:
      "Choo-choo, here comes afternoon number one. The Woodland Express is a hand-finished beechwood railway with gentle curves, a little bridge, two engines and three cargo cars. Sanded silk-smooth and painted with water-based, toy-safe colors.",
    details: ["42 pieces: track, bridge, 2 engines, 3 cargo cars", "Sustainably harvested European beechwood", "Water-based, certified toy-safe paints", "Compatible with most wooden rail brands", "Wipe clean with a damp cloth"],
    priceCents: 6800, compareAtCents: 8200, collection: "toys", category: "Wooden Toys",
    images: [img(15250000), img(8612915), img(7310138)], badge: "Bestseller", ages: "3+", stock: 34, featured: true,
  },
  {
    slug: "sunny-rainbow-stacker",
    name: "Sunny Rainbow Stacker",
    tagline: "Seven arches of open-ended possibility",
    description:
      "It is a tunnel, a bridge, a cradle, a sculpture — and occasionally a very ambitious hat. Cut from a single linden tree so the grain flows through every arch.",
    details: ["7 nesting arches in the sunrise palette", "Single-piece linden wood, natural grain", "Non-toxic matte grip finish", "Approx. 26 cm wide when nested", "Wipe clean"],
    priceCents: 3400, compareAtCents: null, collection: "toys", category: "Montessori",
    images: [img(6219104), img(6219099), img(8923962)], badge: "New in", ages: "18m+", stock: 58, featured: true,
  },
  {
    slug: "constructa-blocks-100",
    name: "Constructa Blocks — 100 pc",
    tagline: "One hundred ways to say 'look what I built!'",
    description:
      "A hundred precision-cut maple blocks in ten shapes, weighted just right for small hands and tall towers. Ships in a canvas drawstring sack so tidy-up takes ninety seconds.",
    details: ["100 blocks in 10 classic shapes", "Hard maple, unfinished and splinter-free", "Canvas storage sack included", "EN71 & ASTM certified", "Ages 3 and up"],
    priceCents: 5900, compareAtCents: 6900, collection: "toys", category: "Wooden Toys",
    images: [img(7269700), img(31061855), img(7269689)], badge: null, ages: "3+", stock: 41, featured: false,
  },
  {
    slug: "buddy-the-big-soft-bear",
    name: "Buddy — the Big Soft Bear",
    tagline: "A 60 cm hug that never ends",
    description:
      "Buddy shows up to every picnic, car ride and bedtime without being asked twice. Stuffed with recycled cloud-fill, covered in impossibly soft caramel fur, and fully machine washable.",
    details: ["60 cm seated height, 480 g recycled fill", "Embroidered eyes & nose (no hard parts)", "Machine washable at 30°C", "OEKO-TEX certified fabrics", "Suitable from birth"],
    priceCents: 4600, compareAtCents: null, collection: "toys", category: "Plush Friends",
    images: [img(20692469), img(29279957), img(35172082)], badge: "Bestseller", ages: "0+", stock: 63, featured: true,
  },
  {
    slug: "explorer-puzzle-duo",
    name: "Explorer Puzzle Duo",
    tagline: "Two chunky floor puzzles, one very proud face",
    description:
      "A safari on one side, the deep blue sea on the other. Twenty-four extra-thick pieces per puzzle with warm illustrations by the Khoofa studio.",
    details: ["2 puzzles × 24 chunky pieces", "Finished size: 60 × 40 cm each", "90% recycled greyboard", "Wipeable matte laminate", "Ages 3 and up"],
    priceCents: 2600, compareAtCents: null, collection: "toys", category: "Puzzles & Games",
    images: [img(7296367), img(7269444), img(6216441)], badge: null, ages: "3+", stock: 72, featured: false,
  },
  {
    slug: "storytime-favorites-box-set",
    name: "Storytime Favorites — Box Set",
    tagline: "Four bedtime classics in a keepsake slipcase",
    description:
      "Four beloved picture books in a sturdy slipcase that looks at home on any shelf. Gentle rhymes, warm illustrations and endings that land softly right at lights-out.",
    details: ["4 hardcover picture books (32 pages each)", "FSC-certified paper", "Keepsake slipcase with ribbon pull", "Reading age: 2–6 years", "Gift wrap free"],
    priceCents: 3800, compareAtCents: 4400, collection: "toys", category: "Books",
    images: [img(31024471), img(4887203), img(4966473)], badge: "Gift pick", ages: "2+", stock: 45, featured: false,
  },
  {
    slug: "hugs-and-stripes-plush-duo",
    name: "Hugs & Stripes Plush Duo",
    tagline: "Two bears in matching jerseys. Double the troupe",
    description:
      "Why adopt one bear when two travel as a troupe? Hugs and Stripes wear hand-knit removable jerseys and arrive in a gift-ready cotton bag.",
    details: ["2 plush bears, 35 cm each", "Removable hand-knit jerseys", "Embroidered features — safe from birth", "Gift cotton bag included", "Surface wash only"],
    priceCents: 3200, compareAtCents: 3900, collection: "toys", category: "Plush Friends",
    images: [img(35514507), img(20665610), img(29279957)], badge: null, ages: "0+", stock: 40, featured: false,
  },
  {
    slug: "mini-maker-sketch-kit",
    name: "Mini Maker Sketch Kit",
    tagline: "24 plant-based crayons & a sketchbook that keeps up",
    description:
      "Restaurant tables, train journeys, rainy Sundays — handled. Twenty-four silky, plant-based crayons and a 120-page sketchbook with paper thick enough for enthusiastic coloring.",
    details: ["24 plant-based, washable crayons", "120-page sketchbook, 100 gsm paper", "Cotton roll-up case included", "Break-resistant ergonomic shape", "Ages 3 and up"],
    priceCents: 2400, compareAtCents: null, collection: "toys", category: "Creative",
    images: [img(6182559), img(6692871), img(6692962)], badge: null, ages: "3+", stock: 66, featured: false,
  },

  // ———— KIDS & BABY ————
  {
    slug: "sunshine-raincoat",
    name: "The Sunshine Raincoat (Kids)",
    tagline: "Puddles, consider yourselves warned",
    description:
      "Fully waterproof, fleece-lined and roomy enough for a jumper underneath. Reflective star trims on the back glow at dusk — because the best puddles happen on the walk home.",
    details: ["5,000 mm waterproof shell, taped seams", "Soft recycled-fleece lining", "Reflective star details", "Snap + zip front, detachable hood", "Sizes 2–8 years"],
    priceCents: 5800, compareAtCents: 7200, collection: "kids", category: "Kids Outerwear",
    images: [img(14753790), img(13729856), img(7880411)], badge: "Bestseller", ages: "2–8y", stock: 27, featured: false,
  },
  {
    slug: "cool-bear-denim-overalls",
    name: "Cool Bear Denim Overalls (Kids)",
    tagline: "Tough enough for the playground, cute enough for photos",
    description:
      "Soft-washed organic denim with adjustable straps, a kangaroo pocket for treasures, and knees that can take another slide down the climbing frame.",
    details: ["Organic cotton denim, softened wash", "Grow-with-me adjustable straps", "Reinforced knees & side snaps", "Embroidered Cool Bear badge", "Sizes 1–6 years"],
    priceCents: 5200, compareAtCents: null, collection: "kids", category: "Kids Everyday",
    images: [img(33123753), img(32994781), img(33018404)], badge: "New in", ages: "1–6y", stock: 38, featured: false,
  },
  {
    slug: "cloud-knit-cardigan",
    name: "Cloud Knit Cardigan (Kids)",
    tagline: "The mustard knit everyone's asking about",
    description:
      "Chunky-knit, cloud-soft and dyed the exact color of late afternoon. A merino-cotton blend that breathes in spring and warms in autumn.",
    details: ["Merino wool & organic cotton blend", "Wooden button front", "Ribbed stay-put cuffs", "Temperature regulating", "Sizes 0–4 years"],
    priceCents: 4400, compareAtCents: null, collection: "kids", category: "Kids Knitwear",
    images: [img(4964290), img(4964275), img(4964215)], badge: null, ages: "0–4y", stock: 31, featured: false,
  },
  {
    slug: "sticker-me-canvas-sneakers",
    name: "Sticker-Me Canvas Sneakers (Kids)",
    tagline: "Blank canvases for very small designers",
    description:
      "Every pair ships with 40 waterproof stickers, so no two pairs ever look the same. Tough canvas, bendy sole, independent-dresser-approved Velcro.",
    details: ["Organic cotton canvas", "Flexible natural rubber sole", "Double Velcro, no laces", "40 repositionable stickers included", "Sizes EU 20–31"],
    priceCents: 4800, compareAtCents: null, collection: "kids", category: "Kids Footwear",
    images: [img(5275375), img(8457630), img(8466010)], badge: null, ages: "2–7y", stock: 44, featured: false,
  },
  {
    slug: "teddy-sky-crib-mobile",
    name: "Teddy Sky Crib Mobile",
    tagline: "Hand-crocheted bears drifting over dreamland",
    description:
      "Five crocheted teddy clouds circle slowly above the crib, catching light and tiny newborn gazes. Each mobile is crocheted by hand from organic cotton yarn — no two skies alike.",
    details: ["Hand-crocheted organic cotton on beechwood", "Soft neutral palette", "Adjustable drop up to 45 cm", "Crib rail or ceiling mount", "For decoration — keep out of reach"],
    priceCents: 4200, compareAtCents: null, collection: "kids", category: "Nursery Decor",
    images: [img(30161670), img(36276507), img(11369154)], badge: "Handmade", ages: "0+", stock: 19, featured: false,
  },
  {
    slug: "calm-cub-nursery-set",
    name: "Calm Cub Nursery Set",
    tagline: "Fitted sheet, quilt cover & bumper in dreamy neutrals",
    description:
      "Everything you need to turn a crib into the calmest corner of the house. Brushed organic cotton in cloud and oat tones, with stitching that survives the weekly wash marathon.",
    details: ["3 pieces: sheet, quilt cover, bumper", "300-thread brushed organic cotton", "Hypoallergenic & OEKO-TEX certified", "Fits standard 120 × 60 cm cribs", "Machine washable"],
    priceCents: 12900, compareAtCents: 14900, collection: "kids", category: "Nursery Sleep",
    images: [img(37185810), img(37185821), img(7167058)], badge: null, ages: "0+", stock: 14, featured: false,
  },
  {
    slug: "little-nest-wardrobe-set",
    name: "Little Nest Keepsake Wardrobe",
    tagline: "Five tiny hangers for very important outfits",
    description:
      "A miniature wardrobe rail with five wooden hangers, sized for the outfits you'll never be able to give away. Hangs in the nursery for now; lives in the memory box later.",
    details: ["Beechwood rail with cotton rope hangs", "5 wooden baby hangers included", "Wall fixings included, holds 3 kg", "Approx. 45 cm wide", "A keepsake, not a toy"],
    priceCents: 8900, compareAtCents: null, collection: "kids", category: "Nursery Decor",
    images: [img(4964280), img(12603180), img(36276505)], badge: null, ages: "0+", stock: 21, featured: false,
  },
  {
    slug: "dino-trail-backpack",
    name: "Dino Trail Backpack (Kids)",
    tagline: "Big adventures, snack-sized pockets",
    description:
      "Nine litres of pure expedition: padded back panel, a chest strap that stays done up, and a secret snack pocket guarded by dinosaurs. Sized for explorers aged two to six.",
    details: ["9 L — fits A5 folders & lunchbox", "Padded straps + chest strap", "Insulated snack pocket", "Water-repellent recycled polyester", "Ages 2–6 years"],
    priceCents: 5400, compareAtCents: null, collection: "kids", category: "Kids Bags",
    images: [img(13198542), img(12960435), img(8423896)], badge: "Bestseller", ages: "2–6y", stock: 49, featured: false,
  },
  {
    slug: "ready-set-go-rucksack",
    name: "Ready-Set-Go Rucksack (Kids)",
    tagline: "The first-day-of-school bag, minus the wobble",
    description:
      "Structured and seriously organized: a big main compartment, a reading-book sleeve, and reflective trims for darker mornings. Opens wide so everything is findable before the bell.",
    details: ["12 L — fits A4 folders", "Wide U-shaped zip opening", "Reflective trims front & back", "Reinforced base, wipe-clean lining", "Ages 4–8 years"],
    priceCents: 4900, compareAtCents: 5900, collection: "kids", category: "Kids Bags",
    images: [img(8423896), img(13198542), img(8466008)], badge: null, ages: "4–8y", stock: 36, featured: false,
  },
];

// ————— REVIEWS —————

type SeedReview = { author: string; rating: number; title: string; body: string; days: number };

const reviewPool: Record<string, SeedReview[]> = {
  "woodland-express-train-set": [
    { author: "Mariam B.", rating: 5, title: "The 4.30pm train is never late", body: "My son has built and rebuilt this track every single day for a month. The wood quality is gorgeous — no rough edges at all, and the bridge survived being stepped on twice.", days: 6 },
    { author: "Daniel K.", rating: 5, title: "Bought for my nephew, played with it myself", body: "Beautifully made. The engines connect magnetically and actually stay connected on the slopes. Packaging was plastic-free too.", days: 14 },
    { author: "Sofia R.", rating: 4, title: "Lovely, wish there were expansion packs", body: "Endless fun and looks beautiful on the shelf. Docking one star only because we immediately want MORE track and it isn't sold separately yet.", days: 23 },
    { author: "Jonas P.", rating: 5, title: "Grandparent win", body: "Gave this to my granddaughter for her third birthday. The train was out of the box and running before the cake was cut.", days: 31 },
  ],
  "sunny-rainbow-stacker": [
    { author: "Aïcha L.", rating: 5, title: "The colors are even better in person", body: "It sits on our shelf like a little sculpture when not in use — then becomes tunnels, bridges and a doll's bed by evening.", days: 4 },
    { author: "Emily T.", rating: 5, title: "Instant heirloom", body: "You can see the wood grain flowing through each arch. My 2-year-old and my 6-year-old fight over it, which is its own review.", days: 11 },
    { author: "Petra W.", rating: 4, title: "Beautiful, smaller than expected", body: "Gorgeous craftsmanship. Just check the dimensions — it's table-top sized. Kids don't care at all, they love it.", days: 19 },
  ],
  "buddy-the-big-soft-bear": [
    { author: "Nina S.", rating: 5, title: "Buddy is family now", body: "He has a seat at the breakfast table and a seatbelt in the car. The fur is unbelievably soft and has survived three washes with zero matting.", days: 3 },
    { author: "Omar H.", rating: 5, title: "The midnight-meltdown bear", body: "Whatever they stuffed this with, it is the exact softness of a cloud. Bedtime improved noticeably. Buy the bear.", days: 16 },
    { author: "Grace M.", rating: 4, title: "Huge and huggable", body: "Bigger than expected — a proper 60cm. Embroidered face is sweet and safe. Took two days to fully fluff up after shipping; now perfect.", days: 22 },
  ],
};

const GENERIC: Omit<SeedReview, "author" | "days">[] = [
  { rating: 5, title: "How shopping should feel", body: "Ordered Monday, on my doorstep Wednesday, gift-wrapped like they actually care. This is how online shopping should feel." },
  { rating: 5, title: "Zero-waste packaging", body: "The packaging was entirely plastic-free and the product matched the photos exactly. Rare these days." },
  { rating: 5, title: "Third order, same standard", body: "This is my third order from Khoofa and the quality has been consistent every single time. Solid shop." },
  { rating: 4, title: "Better than expected", body: "Slightly smaller than I pictured, but the quality is far better than expected for the price. Keeping it." },
  { rating: 5, title: "The details are right", body: "You can tell someone at this company actually uses the stuff they sell. All the small details are just right." },
  { rating: 5, title: "Real humans answer", body: "Customer service replied within an hour when I had a question before ordering. Genuine people, fast delivery." },
  { rating: 5, title: "Gift turned self-purchase", body: "Bought it as a gift and ended up ordering one for myself a week later. Enough said." },
  { rating: 4, title: "Would buy again", body: "Arrived fast and the unboxing genuinely felt special. One tiny scuff on the box, product itself flawless." },
];

const POOLS: Record<string, Omit<SeedReview, "author" | "days">[]> = {
  fashion: [
    { rating: 5, title: "Finally, real fabric weight", body: "Fits true to size and the fabric has real weight to it — not that flimsy fast-fashion feel. Washed twice already, zero shrink." },
    { rating: 5, title: "Goes with everything", body: "The cut is relaxed without being baggy and it works with basically every bottom I own. Instant favorite." },
    { rating: 5, title: "Color true to photos", body: "The color is exactly like the photos, which honestly never happens when shopping online. Very happy." },
    { rating: 4, title: "Order your usual size", body: "Fabric breathes well — wore it through a full travel day. I sized up for an oversized fit and the size chart was accurate." },
    { rating: 5, title: "Quality you notice daily", body: "Clean stitching, no loose threads, hardware feels solid. This is the kind of quality you notice every morning." },
  ],
  electronics: [
    { rating: 5, title: "Warm, honest sound", body: "Sound is warm and detailed, and the battery genuinely lasts the advertised hours. Out-of-box setup took two minutes." },
    { rating: 5, title: "Feels premium", body: "Build quality feels premium — metal where it matters, no creaky plastic anywhere. Instantly paired with phone and laptop." },
    { rating: 5, title: "Comfort for hours", body: "Bass without muddiness, and comfortable after a three-hour stretch. Worth the price, easily." },
    { rating: 4, title: "Better than my old flagship", body: "My previous set cost twice as much and honestly this performs better in daily use. The app could be prettier, that's my only gripe." },
    { rating: 5, title: "Commute transformed", body: "Call quality is shockingly clear even on a windy street, and the case disappears into a jacket pocket." },
  ],
  home: [
    { rating: 5, title: "Better in person", body: "Looks even better in person — photos don't capture the texture. Guests keep asking where it's from." },
    { rating: 5, title: "Magazine shelf energy", body: "Subtle, warm, and it made my shelf look like a design magazine spread. Zero complaints." },
    { rating: 5, title: "Subtle, in the best way", body: "The scent and quality are subtle in the best way — present but never overwhelming. Will absolutely repurchase." },
    { rating: 5, title: "Bought one, came back for two", body: "Bought one for the living room and came back for two more. They work in literally every room." },
    { rating: 4, title: "Handmade charm", body: "Craftsmanship is obvious up close — no two pieces identical, which I love. One level bubble-prone glaze spot, barely visible." },
  ],
  beauty: [
    { rating: 5, title: "Saved my winter hands", body: "Absorbs fast, no greasy film, and the scent is natural rather than perfume-y. My hands are officially saved this winter." },
    { rating: 5, title: "Skin looks calmer", body: "Two weeks in and my skin genuinely looks calmer. The routine takes three minutes, which is exactly my level of commitment." },
    { rating: 5, title: "Clean ingredient list", body: "Full ingredient list on the site and nothing sketchy in it. Feels soft without any residue." },
    { rating: 5, title: "Glass, not plastic", body: "The packaging is glass — feels like a spa shelf at home. Product itself works beautifully." },
    { rating: 4, title: "Sensitive-skin approved", body: "Sensitive skin here: zero irritation after daily use. Docking one star because I want a bigger size option." },
  ],
  sports: [
    { rating: 5, title: "Grip for days", body: "Grip stays grippy even during sweaty sessions and it rolls out flat instantly. Exactly what I needed." },
    { rating: 5, title: "Cold water all day", body: "Solid, doesn't smell like chemicals after day one, and cleans with a single wipe. Carries lighter than it looks." },
    { rating: 5, title: "A month of daily use", body: "Used it daily for a month now — still looks brand new. Materials are clearly chosen well." },
    { rating: 4, title: "Great balance", body: "Lightweight enough to actually carry, sturdy enough to trust. Wish it came in more colors." },
    { rating: 5, title: "Complete starter", body: "Started my home routine with this and genuinely didn't need to buy anything else." },
  ],
};

const AUTHORS = [
  "Anita R.", "Marco P.", "Fatiha K.", "James W.", "Louise D.", "Ravi S.",
  "Carmen L.", "Tobias H.", "Naomi B.", "Elias G.", "Priscilla M.", "Omar S.",
];

function hash(s: string) {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0;
  return h;
}

function reviewsFor(p: SeedProduct): SeedReview[] {
  if (reviewPool[p.slug]) return reviewPool[p.slug];
  const pool = [...(POOLS[p.collection] ?? []), ...GENERIC];
  const seed = hash(p.slug);
  const n = 2 + (seed % 2); // 2–3 reviews each
  const out: SeedReview[] = [];
  for (let i = 0; i < n; i++) {
    const src = pool[(seed + i * 3) % pool.length];
    out.push({
      ...src,
      author: AUTHORS[(seed + i * 5) % AUTHORS.length],
      days: 3 + ((seed + i * 11) % 38),
    });
  }
  return out;
}

async function main() {
  const url = process.env.DATABASE_URL;
  if (!url) throw new Error("DATABASE_URL is required");
  const db = drizzle(new Pool({ connectionString: url, max: 2 }));

  console.log("Clearing existing demo data…");
  await db.execute(
    sql`TRUNCATE TABLE reviews, orders, products, categories RESTART IDENTITY CASCADE`
  );

  console.log(`Seeding ${CATEGORIES.length} categories…`);
  for (const c of CATEGORIES) {
    await db.insert(categories).values(c);
  }

  console.log(`Seeding ${catalog.length} products…`);
  let reviewCount = 0;
  for (const p of catalog) {
    const [inserted] = await db
      .insert(products)
      .values({
        slug: p.slug,
        name: p.name,
        tagline: p.tagline,
        description: p.description,
        details: p.details,
        priceCents: p.priceCents,
        compareAtCents: p.compareAtCents,
        collection: p.collection,
        category: p.category,
        images: p.images,
        badge: p.badge,
        ages: p.ages,
        stock: p.stock,
        featured: p.featured,
      })
      .returning({ id: products.id });

    for (const r of reviewsFor(p)) {
      await db.insert(reviews).values({
        productId: inserted.id,
        author: r.author,
        rating: r.rating,
        title: r.title,
        body: r.body,
        verified: true,
        createdAt: new Date(Date.now() - r.days * 24 * 60 * 60 * 1000),
      });
      reviewCount++;
    }
  }

  console.log(
    `Done: ${CATEGORIES.length} categories, ${catalog.length} products, ${reviewCount} reviews.`
  );
  process.exit(0);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
