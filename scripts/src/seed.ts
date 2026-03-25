import { db } from "@workspace/db";
import {
  categoriesTable,
  productsTable,
  testimonialsTable,
  faqsTable,
  settingsTable,
  adminsTable,
} from "@workspace/db";
import bcrypt from "bcryptjs";

async function seed() {
  console.log("Seeding database...");

  // Admin
  const existing = await db.select().from(adminsTable).limit(1);
  if (existing.length === 0) {
    const hash = await bcrypt.hash("admin123", 10);
    await db.insert(adminsTable).values({
      email: "admin@sundarbonorganic.com",
      password: hash,
      name: "Admin",
      role: "admin",
    });
    console.log("Admin created: admin@sundarbonorganic.com / admin123");
  }

  // Settings
  const existingSettings = await db.select().from(settingsTable).limit(1);
  if (existingSettings.length === 0) {
    await db.insert(settingsTable).values({
      brandName: "সুন্দরবন অর্গানিক",
      phone: "+880 1700-000000",
      whatsapp: "8801700000000",
      email: "info@sundarbonorganic.com",
      address: "ঢাকা, বাংলাদেশ",
      facebookUrl: "https://facebook.com/sundarbonorganic",
      instagramUrl: "https://instagram.com/sundarbonorganic",
      announcementText: "🍯 বিশেষ অফার: ১০০০ টাকার উপরে অর্ডারে ফ্রি ডেলিভারি!",
      announcementActive: true,
      deliveryChargeDhaka: "60",
      deliveryChargeOutside: "120",
      freeDeliveryAbove: "1000",
    });
  }

  // Categories
  const existingCats = await db.select().from(categoriesTable).limit(1);
  if (existingCats.length === 0) {
    const cats = await db.insert(categoriesTable).values([
      { name: "Honey", banglaName: "মধু", slug: "honey", description: "Pure natural honey from Sundarbans", active: true },
      { name: "Ghee & Oils", banglaName: "ঘি ও তেল", slug: "ghee-oils", description: "Pure ghee, mustard oil, and black seed oil", active: true },
      { name: "Dates & Molasses", banglaName: "খেজুর ও গুড়", slug: "dates-molasses", description: "Premium dates, date syrup, and molasses", active: true },
      { name: "Herbal Products", banglaName: "হার্বাল পণ্য", slug: "herbal", description: "Natural herbal powders and supplements", active: true },
      { name: "Combo Packs", banglaName: "কম্বো প্যাক", slug: "combo-packs", description: "Special combo and gift packs", active: true },
    ]).returning();
    console.log("Categories created");

    const catMap: Record<string, number> = {};
    for (const cat of cats) catMap[cat.slug] = cat.id;

    // Products
    await db.insert(productsTable).values([
      {
        slug: "sundarban-pure-honey-500g",
        banglaName: "সুন্দরবনের খাঁটি মধু ৫০০গ্রাম",
        englishName: "Sundarban Pure Honey 500g",
        shortDescription: "100% pure raw honey directly from the Sundarbans forest",
        description: "Our Sundarban Pure Honey is collected by experienced honey collectors from the deep forests of Sundarbans. This raw, unprocessed honey retains all its natural enzymes, antioxidants, and beneficial nutrients. Rich, dark, and naturally aromatic, it's the finest quality honey available in Bangladesh.",
        price: "650",
        discountPrice: "550",
        stock: 50,
        categoryId: catMap["honey"],
        images: ["https://placehold.co/600x600/fef3c7/92400e?text=Sundarban+Honey"],
        featured: true,
        bestSeller: true,
        active: true,
        benefits: ["Boosts immunity", "Natural antibacterial properties", "Rich in antioxidants", "Supports digestion", "Natural energy booster"],
        ingredients: "100% Raw Sundarban Honey",
        usageInstructions: "Take 1-2 teaspoons daily. Mix with warm water or milk for best results.",
        tags: ["honey", "sundarban", "raw", "organic"],
        weight: "500g",
      },
      {
        slug: "sundarban-pure-honey-1kg",
        banglaName: "সুন্দরবনের খাঁটি মধু ১কেজি",
        englishName: "Sundarban Pure Honey 1KG",
        shortDescription: "Family pack of 100% pure Sundarban honey",
        description: "Our large family pack of Sundarban Pure Honey offers the same premium quality as our 500g pack but at a better value. Perfect for families who use honey regularly.",
        price: "1200",
        discountPrice: "1050",
        stock: 30,
        categoryId: catMap["honey"],
        images: ["https://placehold.co/600x600/fef3c7/92400e?text=Sundarban+Honey+1kg"],
        featured: true,
        bestSeller: false,
        active: true,
        benefits: ["Boosts immunity", "Natural antibacterial properties", "Rich in antioxidants", "Supports digestion"],
        ingredients: "100% Raw Sundarban Honey",
        usageInstructions: "Take 1-2 teaspoons daily.",
        tags: ["honey", "sundarban", "raw", "family-pack"],
        weight: "1kg",
      },
      {
        slug: "pure-cow-ghee-500g",
        banglaName: "দেশি গাভীর খাঁটি ঘি ৫০০গ্রাম",
        englishName: "Pure Desi Cow Ghee 500g",
        shortDescription: "Traditional clarified butter made from pure desi cow milk",
        description: "Our Pure Desi Cow Ghee is made using traditional methods from the milk of grass-fed indigenous cows. Each jar is slow-cooked to perfection, giving it that rich golden color and nutty aroma. Free from additives and preservatives.",
        price: "850",
        discountPrice: "750",
        stock: 40,
        categoryId: catMap["ghee-oils"],
        images: ["https://placehold.co/600x600/fef9c3/78350f?text=Pure+Ghee"],
        featured: true,
        bestSeller: true,
        active: true,
        benefits: ["Supports brain health", "Improves digestion", "Boosts immunity", "Rich in vitamins A, E, K", "Traditional Ayurvedic benefits"],
        ingredients: "Pure desi cow milk",
        usageInstructions: "Use for cooking, drizzle over rice, or take 1 tsp daily for health benefits.",
        tags: ["ghee", "desi-cow", "clarified-butter", "organic"],
        weight: "500g",
      },
      {
        slug: "cold-pressed-mustard-oil-1L",
        banglaName: "কোল্ড প্রেসড সরিষার তেল ১লিটার",
        englishName: "Cold Pressed Mustard Oil 1L",
        shortDescription: "Traditional cold-pressed mustard oil for cooking and health",
        description: "Our cold-pressed mustard oil is extracted using traditional stone mills to preserve all natural nutrients. Pungent, flavorful, and packed with omega-3 fatty acids and antioxidants. Perfect for authentic Bengali cooking.",
        price: "380",
        discountPrice: null,
        stock: 60,
        categoryId: catMap["ghee-oils"],
        images: ["https://placehold.co/600x600/fef08a/713f12?text=Mustard+Oil"],
        featured: false,
        bestSeller: true,
        active: true,
        benefits: ["Heart health", "Anti-inflammatory", "Antibacterial", "Hair and skin nourishment", "Rich in omega-3"],
        ingredients: "100% Cold-pressed Mustard seeds",
        usageInstructions: "Use for cooking, salad dressing, or massage. Can be applied to hair and skin.",
        tags: ["mustard-oil", "cold-pressed", "organic", "cooking"],
        weight: "1 Liter",
      },
      {
        slug: "black-seed-oil-100ml",
        banglaName: "কালোজিরার তেল ১০০মিলি",
        englishName: "Black Seed Oil 100ml",
        shortDescription: "Premium cold-pressed Nigella Sativa black seed oil",
        description: "Known in Islamic tradition as a cure for everything except death, our Black Seed Oil is cold-pressed from premium Nigella Sativa seeds. Rich in thymoquinone, this powerful oil supports immunity, respiratory health, and general wellness.",
        price: "450",
        discountPrice: "400",
        stock: 45,
        categoryId: catMap["ghee-oils"],
        images: ["https://placehold.co/600x600/1c1917/fef3c7?text=Black+Seed+Oil"],
        featured: true,
        bestSeller: true,
        active: true,
        benefits: ["Boosts immunity", "Supports respiratory health", "Anti-inflammatory", "Antioxidant rich", "Supports blood pressure"],
        ingredients: "100% Cold-pressed Nigella Sativa (Black Seed)",
        usageInstructions: "Take 1 teaspoon daily mixed with honey or warm water. Can also be applied topically.",
        tags: ["black-seed", "kalojeera", "nigella", "cold-pressed"],
        weight: "100ml",
      },
      {
        slug: "medjool-dates-500g",
        banglaName: "মেডজুল খেজুর ৫০০গ্রাম",
        englishName: "Premium Medjool Dates 500g",
        shortDescription: "Soft, juicy premium Medjool dates from the Middle East",
        description: "Our premium Medjool dates are imported directly from trusted sources. Known as the 'king of dates', Medjool dates are large, soft, and naturally sweet with a rich caramel-like flavor. Perfect as a healthy snack or Ramadan staple.",
        price: "550",
        discountPrice: "480",
        stock: 35,
        categoryId: catMap["dates-molasses"],
        images: ["https://placehold.co/600x600/7c2d12/fef3c7?text=Medjool+Dates"],
        featured: true,
        bestSeller: false,
        active: true,
        benefits: ["Natural energy boost", "Rich in fiber", "High in minerals", "Supports bone health", "Natural sweetener"],
        ingredients: "100% Natural Medjool Dates",
        usageInstructions: "Eat 2-3 dates daily as a healthy snack. Perfect for breaking fast.",
        tags: ["dates", "medjool", "premium", "natural"],
        weight: "500g",
      },
      {
        slug: "date-molasses-400g",
        banglaName: "খেজুরের গুড় ৪০০গ্রাম",
        englishName: "Date Molasses (Khejur Gur) 400g",
        shortDescription: "Traditional Bangladeshi date palm molasses",
        description: "Our Date Molasses, known as 'Khejur Gur' in Bangladesh, is made from the sap of date palm trees collected during the winter season. This traditional sweetener has a unique caramel flavor and is healthier than refined sugar.",
        price: "320",
        discountPrice: null,
        stock: 25,
        categoryId: catMap["dates-molasses"],
        images: ["https://placehold.co/600x600/713f12/fef3c7?text=Date+Molasses"],
        featured: false,
        bestSeller: false,
        active: true,
        benefits: ["Natural sweetener", "Rich in minerals", "Better than refined sugar", "Traditional Bangladeshi taste"],
        ingredients: "100% Natural Date Palm Sap",
        usageInstructions: "Use as a natural sweetener in desserts, sweets, and beverages.",
        tags: ["date-molasses", "khejur-gur", "bangladeshi", "traditional"],
        weight: "400g",
      },
      {
        slug: "moringa-powder-100g",
        banglaName: "মরিঙ্গা পাউডার ১০০গ্রাম",
        englishName: "Organic Moringa Powder 100g",
        shortDescription: "Nutrient-dense moringa leaf powder - nature's superfood",
        description: "Moringa, known as the 'Miracle Tree', is one of the most nutrient-dense plants on Earth. Our organic moringa powder is made from dried and ground moringa leaves, retaining maximum nutritional value. Rich in vitamins, minerals, and amino acids.",
        price: "280",
        discountPrice: "250",
        stock: 55,
        categoryId: catMap["herbal"],
        images: ["https://placehold.co/600x600/14532d/f0fdf4?text=Moringa+Powder"],
        featured: false,
        bestSeller: false,
        active: true,
        benefits: ["Nutrient powerhouse", "Anti-inflammatory", "Blood sugar management", "Rich in vitamin C", "Supports energy levels"],
        ingredients: "100% Organic Moringa Oleifera Leaf",
        usageInstructions: "Add 1-2 teaspoons to smoothies, juices, or food. Start with small amounts.",
        tags: ["moringa", "superfood", "herbal", "organic"],
        weight: "100g",
      },
      {
        slug: "premium-combo-pack-honey-ghee",
        banglaName: "প্রিমিয়াম কম্বো প্যাক - মধু ও ঘি",
        englishName: "Premium Combo Pack - Honey & Ghee",
        shortDescription: "The perfect health duo - pure Sundarban honey and desi cow ghee",
        description: "Our most popular combo pack combines two of Bangladesh's finest natural products: Pure Sundarban Honey (500g) and Pure Desi Cow Ghee (500g). Together they offer comprehensive health benefits and make a perfect gift for loved ones.",
        price: "1400",
        discountPrice: "1150",
        stock: 20,
        categoryId: catMap["combo-packs"],
        images: ["https://placehold.co/600x600/fef3c7/78350f?text=Honey+%26+Ghee+Combo"],
        featured: true,
        bestSeller: true,
        active: true,
        benefits: ["Complete wellness package", "Save money vs individual purchase", "Perfect gift option", "Premium packaging"],
        ingredients: "Sundarban Pure Honey 500g + Pure Desi Cow Ghee 500g",
        usageInstructions: "Use honey daily with warm water. Use ghee for cooking or directly.",
        tags: ["combo", "honey", "ghee", "gift"],
        weight: "1kg",
      },
      {
        slug: "ramadan-special-gift-pack",
        banglaName: "রমজান স্পেশাল গিফট প্যাক",
        englishName: "Ramadan Special Gift Pack",
        shortDescription: "Complete Ramadan gift pack with dates, honey, and black seed oil",
        description: "Our specially curated Ramadan Gift Pack includes: Premium Medjool Dates (500g), Sundarban Pure Honey (250g), and Black Seed Oil (100ml). Beautifully packaged and perfect for gifting during the holy month.",
        price: "1200",
        discountPrice: "999",
        stock: 15,
        categoryId: catMap["combo-packs"],
        images: ["https://placehold.co/600x600/7c2d12/fef3c7?text=Ramadan+Gift+Pack"],
        featured: true,
        bestSeller: false,
        active: true,
        benefits: ["Beautiful gift packaging", "Iftar essentials", "Complete health package", "Sunnah foods included"],
        ingredients: "Medjool Dates 500g + Sundarban Honey 250g + Black Seed Oil 100ml",
        usageInstructions: "Break fast with dates, take honey and black seed oil regularly during Ramadan.",
        tags: ["ramadan", "gift", "dates", "honey", "black-seed"],
        weight: "850g",
      },
    ]);
    console.log("Products created");
  }

  // Testimonials
  const existingTestimonials = await db.select().from(testimonialsTable).limit(1);
  if (existingTestimonials.length === 0) {
    await db.insert(testimonialsTable).values([
      { name: "রহিমা বেগম", location: "ঢাকা", rating: 5, review: "সুন্দরবনের মধু সত্যিই অসাধারণ! এত খাঁটি মধু আগে কখনো পাইনি। আমার পুরো পরিবার এখন নিয়মিত ব্যবহার করছে।", active: true },
      { name: "Mohammad Karim", location: "Chittagong", rating: 5, review: "The Sundarban Organic products are genuinely pure. The honey tastes exactly like real forest honey should taste. Will definitely order again!", active: true },
      { name: "ফাতেমা খানম", location: "সিলেট", rating: 5, review: "ঘি এবং সরিষার তেল দুটোই মানের দিক থেকে অতুলনীয়। দাম একটু বেশি হলেও মানের জন্য সম্পূর্ণ সঠিক।", active: true },
      { name: "Ahmed Hossain", location: "Rajshahi", rating: 4, review: "Black seed oil is of excellent quality. I've been using it for 3 months now and can feel the difference in my health. Fast delivery too!", active: true },
      { name: "নাসরিন আক্তার", location: "খুলনা", rating: 5, review: "রমজান গিফট প্যাকটা নিয়েছিলাম। প্যাকেজিং সুন্দর, পণ্যগুলো উচ্চমানের। পরিবারের সবাই খুশি হয়েছে।", active: true },
      { name: "Tanvir Rahman", location: "Dhaka", rating: 5, review: "I gifted the combo pack to my parents and they absolutely loved it. The quality is unmatched. This is now my go-to organic store.", active: true },
    ]);
    console.log("Testimonials created");
  }

  // FAQs
  const existingFaqs = await db.select().from(faqsTable).limit(1);
  if (existingFaqs.length === 0) {
    await db.insert(faqsTable).values([
      { question: "আপনাদের মধু কি সত্যিই খাঁটি?", answer: "হ্যাঁ, আমাদের সুন্দরবনের মধু ১০০% খাঁটি এবং প্রাকৃতিক। এটি সরাসরি সুন্দরবনের অভিজ্ঞ মধু সংগ্রহকারীদের কাছ থেকে সংগ্রহ করা হয়। কোনো ভেজাল বা প্রক্রিয়াজাতকরণ ছাড়াই আপনার কাছে পৌঁছে দেওয়া হয়।", order: 1, active: true },
      { question: "ডেলিভারি কতদিনে পাব?", answer: "ঢাকার মধ্যে সাধারণত ১-২ কার্যদিবসের মধ্যে ডেলিভারি দেওয়া হয়। ঢাকার বাইরে ২-৫ কার্যদিবস লাগতে পারে। অর্ডার দেওয়ার পর আমাদের টিম আপনার সাথে যোগাযোগ করবে।", order: 2, active: true },
      { question: "ডেলিভারি চার্জ কত?", answer: "ঢাকার মধ্যে ডেলিভারি চার্জ মাত্র ৬০ টাকা। ঢাকার বাইরে ১২০ টাকা। ১০০০ টাকার উপরে অর্ডার করলে ফ্রি ডেলিভারি পাবেন!", order: 3, active: true },
      { question: "পেমেন্ট কীভাবে করব?", answer: "আমরা ক্যাশ অন ডেলিভারি (COD) পেমেন্ট গ্রহণ করি। পণ্য হাতে পাওয়ার পর পেমেন্ট করুন। আমরা শীঘ্রই অনলাইন পেমেন্টও চালু করব।", order: 4, active: true },
      { question: "প্রোডাক্ট রিটার্ন করা যাবে কি?", answer: "হ্যাঁ, পণ্য পাওয়ার ৪৮ ঘণ্টার মধ্যে যদি কোনো সমস্যা দেখা দেয়, আমরা পণ্য পরিবর্তন বা রিফান্ড দিতে প্রস্তুত। আমাদের হোয়াটসঅ্যাপে যোগাযোগ করুন।", order: 5, active: true },
      { question: "WhatsApp এ অর্ডার করা যাবে?", answer: "অবশ্যই! আপনি আমাদের ওয়েবসাইটের মাধ্যমে বা সরাসরি WhatsApp এ অর্ডার দিতে পারেন। প্রতিটি পণ্যের পেজে WhatsApp অর্ডার বাটন আছে।", order: 6, active: true },
      { question: "আপনাদের পণ্যে কি কোনো কেমিক্যাল আছে?", answer: "না, আমাদের কোনো পণ্যে কৃত্রিম রং, প্রিজার্ভেটিভ বা কেমিক্যাল নেই। সমস্ত পণ্য ১০০% প্রাকৃতিক ও অর্গানিক।", order: 7, active: true },
      { question: "বাল্ক অর্ডার বা পাইকারি মূল্যে পাওয়া যাবে?", answer: "হ্যাঁ, পাইকারি বা বড় পরিমাণ অর্ডারের জন্য আমাদের সাথে WhatsApp বা ইমেইলে যোগাযোগ করুন। বিশেষ ছাড়ের ব্যবস্থা আছে।", order: 8, active: true },
    ]);
    console.log("FAQs created");
  }

  console.log("Seeding complete!");
  process.exit(0);
}

seed().catch((err) => {
  console.error("Seed failed:", err);
  process.exit(1);
});
