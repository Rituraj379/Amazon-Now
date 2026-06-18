# --- GROUND TRUTH PRODUCTION DATABASE ENTIRE SCHEMA ---
# Static fallback asset mirror matching the precise PostgreSQL Neon row contracts.

RAW_DATABASE_PRODUCTS = [
    {
        "_id": "prod_hp_laptop",
        "image": "https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=900&q=80",
        "name": "HP Pavilion 15 Laptop",
        "description": "A dependable everyday laptop built for browsing, office work, and entertainment, with a bright Full HD display and all-day battery life.",
        "details": "The HP Pavilion 15 pairs a responsive Intel Core i5 processor with 16 GB of RAM and a fast 512 GB SSD, so apps launch quickly and you can keep plenty of tabs and files open at once. The 15.6-inch Full HD micro-edge display keeps movies and spreadsheets crisp, while the lightweight chassis makes it easy to carry between desk and couch.",
        "category": "Laptop",
        "brand": "HP",
        "price": 62990,
        "rating": 5,
        "numRev": 11,
        "stock": 16,
        "highlights": [
            {"label": "Brand", "value": "HP"},
            {"label": "Screen Size", "value": "15.6 Inches"},
            {"label": "RAM", "value": "16 GB"},
            {"label": "Storage", "value": "512 GB SSD"},
            {"label": "Processor", "value": "Intel Core i5"},
            {"label": "Operating System", "value": "Windows 11"}
        ]
    },
    {
        "_id": "prod_lenovo_laptop",
        "image": "https://images.unsplash.com/photo-1588872657578-7efd1f1555ed?auto=format&fit=crop&w=900&q=80",
        "name": "Lenovo IdeaPad Slim 3",
        "description": "A portable laptop with solid performance for daily productivity, study sessions, and streaming on the go.",
        "details": "The Lenovo IdeaPad Slim 3 keeps things light and efficient with an Intel Core i5 processor, 8 GB of RAM, and a 512 GB SSD for quick boot times and snappy multitasking. Its 15.6-inch anti-glare display is easy on the eyes during long work days, and the slim profile slips neatly into most bags.",
        "category": "Laptop",
        "brand": "Lenovo",
        "price": 46990,
        "rating": 4.5,
        "numRev": 25,
        "stock": 20,
        "highlights": [
            {"label": "Brand", "value": "Lenovo"},
            {"label": "Screen Size", "value": "15.6 Inches"},
            {"label": "RAM", "value": "8 GB"},
            {"label": "Storage", "value": "512 GB SSD"},
            {"label": "Processor", "value": "Intel Core i5"},
            {"label": "Operating System", "value": "Windows 11"}
        ]
    },
    {
        "_id": "prod_redgear_mouse",
        "image": "https://images.unsplash.com/photo-1527814050087-3793815479db?auto=format&fit=crop&w=900&q=80",
        "name": "Redgear A-15 Wired Gaming Mouse",
        "description": "Responsive wired gaming mouse with a comfortable grip and customizable RGB lighting for long play sessions.",
        "details": "Built for gamers, the Redgear A-15 features a high-precision optical sensor with adjustable DPI up to 6400, six programmable buttons, and vibrant RGB lighting. The contoured shape and durable braided cable keep every flick and click accurate through marathon sessions.",
        "category": "Computer Accessories",
        "brand": "Redgear",
        "price": 699,
        "rating": 3,
        "numRev": 46,
        "stock": 2,
        "highlights": [
            {"label": "Brand", "value": "Redgear"},
            {"label": "Connectivity", "value": "Wired USB"},
            {"label": "Max DPI", "value": "6400 DPI"},
            {"label": "Buttons", "value": "6 Programmable"},
            {"label": "Lighting", "value": "RGB Backlit"},
            {"label": "Compatibility", "value": "Windows / macOS"}
        ]
    },
    {
        "_id": "prod_samsung_monitor",
        "image": "https://images.unsplash.com/photo-1527443224154-c4a3942d3acf?auto=format&fit=crop&w=900&q=80",
        "name": "Samsung 24\" FHD Monitor",
        "description": "Crisp Full HD display for workstations, gaming setups, and home desks, with a slim bezel and eye-comfort technology.",
        "details": "The Samsung 24-inch monitor delivers a sharp 1920x1080 resolution with a 75Hz refresh rate and AMD FreeSync for smooth motion. Eye Saver Mode and Flicker Free technology reduce strain during long sessions, while the three-sided slim bezel design looks clean on any desk.",
        "category": "Monitor",
        "brand": "Samsung",
        "price": 9499,
        "rating": 4.5,
        "numRev": 17,
        "stock": 9,
        "highlights": [
            {"label": "Brand", "value": "Samsung"},
            {"label": "Screen Size", "value": "24 Inches"},
            {"label": "Resolution", "value": "1920 x 1080 (FHD)"},
            {"label": "Refresh Rate", "value": "75 Hz"},
            {"label": "Panel Type", "value": "IPS"},
            {"label": "Ports", "value": "HDMI, VGA"}
        ]
    },
    {
        "_id": "prod_oppo_mobile",
        "image": "https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=900&q=80",
        "name": "Oppo A78 5G Smartphone",
        "description": "A modern 5G smartphone for apps, media, and everyday communication, with a large display and fast charging.",
        "details": "The Oppo A78 5G keeps you connected with a 6.56-inch 90Hz display, a 50MP dual camera, and a 5000mAh battery that supports 33W fast charging. With 8 GB RAM and 128 GB of storage, switching between apps, games, and streaming stays smooth all day.",
        "category": "Mobile & Tablets",
        "brand": "Oppo",
        "price": 18999,
        "rating": 2,
        "numRev": 33,
        "stock": 0,
        "highlights": [
            {"label": "Brand", "value": "Oppo"},
            {"label": "Display", "value": "6.56\" 90Hz"},
            {"label": "RAM", "value": "8 GB"},
            {"label": "Storage", "value": "128 GB"},
            {"label": "Rear Camera", "value": "50MP Dual"},
            {"label": "Battery", "value": "5000mAh, 33W"}
        ]
    },
    {
        "_id": "prod_hp_keyboard",
        "image": "https://images.unsplash.com/photo-1587829741301-dc798b83add3?auto=format&fit=crop&w=900&q=80",
        "name": "HP 230 Wireless Keyboard",
        "description": "Full-size wireless keyboard with a comfortable typing feel and long battery life for tidy, cable-free desks.",
        "details": "The HP 230 wireless keyboard connects over a reliable 2.4GHz USB receiver and offers a full-size layout with a dedicated number pad and low-profile keys for quiet, comfortable typing. A long-lasting battery and spill-resistant design make it a dependable everyday companion.",
        "category": "Computer Accessories",
        "brand": "HP",
        "price": 1099,
        "rating": 4,
        "numRev": 20,
        "stock": 50,
        "highlights": [
            {"label": "Brand", "value": "HP"},
            {"label": "Connectivity", "value": "2.4GHz Wireless"},
            {"label": "Layout", "value": "Full-size with Numpad"},
            {"label": "Key Type", "value": "Low-profile Membrane"},
            {"label": "Battery", "value": "Up to 16 months"},
            {"label": "Compatibility", "value": "Windows / Chrome OS"}
        ]
    },
    {
        "_id": "prod_boat_earphone",
        "image": "https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&w=900&q=80",
        "name": "boAt Bassheads 100 Earphones",
        "description": "Compact wired earphones with clear, bass-heavy sound and an in-line mic for music and calls all day.",
        "details": "The boAt Bassheads 100 deliver punchy bass through 10mm drivers, wrapped in a tangle-free cable with a sweat- and dust-resistant build. The in-line microphone and remote let you take calls and control playback without reaching for your phone.",
        "category": "Earphones",
        "brand": "boAt",
        "price": 399,
        "rating": 5,
        "numRev": 14,
        "stock": 4,
        "highlights": [
            {"label": "Brand", "value": "boAt"},
            {"label": "Type", "value": "In-ear Wired"},
            {"label": "Driver", "value": "10mm Dynamic"},
            {"label": "Connector", "value": "3.5mm Jack"},
            {"label": "Microphone", "value": "Built-in In-line"},
            {"label": "Cable", "value": "Tangle-free"}
        ]
    },
    {
        "_id": "prod_apple_mouse",
        "image": "https://images.unsplash.com/photo-1615663245857-ac93bb7c39e7?auto=format&fit=crop&w=900&q=80",
        "name": "Apple Magic Mouse",
        "description": "Minimal wireless mouse with a smooth, modern profile and a Multi-Touch surface for intuitive gestures.",
        "details": "The Apple Magic Mouse features a seamless Multi-Touch top surface for swiping and scrolling with simple gestures. Its rechargeable battery lasts weeks on a single charge, and the low-profile design pairs instantly with your Mac over Bluetooth.",
        "category": "Computer Accessories",
        "brand": "Apple",
        "price": 7499,
        "rating": 5,
        "numRev": 180,
        "stock": 80,
        "highlights": [
            {"label": "Brand", "value": "Apple"},
            {"label": "Connectivity", "value": "Bluetooth"},
            {"label": "Surface", "value": "Multi-Touch"},
            {"label": "Battery", "value": "Rechargeable (Lightning)"},
            {"label": "Compatibility", "value": "macOS / iPadOS"},
            {"label": "Color", "value": "White"}
        ]
    },
    {
        "_id": "prod_lg_ultrawide_monitor",
        "image": "https://images.unsplash.com/photo-1547082299-de196ea013d6?auto=format&fit=crop&w=900&q=80",
        "name": "LG 29\" UltraWide Monitor",
        "description": "Wide 21:9 display for multitasking and immersive desktop setups, with rich color and easy split-screen layouts.",
        "details": "The LG 29-inch UltraWide gives you a 2560x1080 21:9 canvas that's perfect for side-by-side windows, timelines, and immersive gaming. The IPS panel delivers accurate sRGB color, and LG's on-screen tools make it easy to split the display into productive zones.",
        "category": "Monitor",
        "brand": "LG",
        "price": 18999,
        "rating": 4,
        "numRev": 60,
        "stock": 14,
        "highlights": [
            {"label": "Brand", "value": "LG"},
            {"label": "Screen Size", "value": "29 Inches"},
            {"label": "Resolution", "value": "2560 x 1080 (UWFHD)"},
            {"label": "Aspect Ratio", "value": "21:9 UltraWide"},
            {"label": "Panel Type", "value": "IPS"},
            {"label": "Ports", "value": "HDMI x2"}
        ]
    },
    {
        "_id": "prod_tiitan_earphone",
        "image": "https://images.unsplash.com/photo-1606220588913-b3aacb4d2f46?auto=format&fit=crop&w=900&q=80",
        "name": "Tiitan T200 Wired Earphones",
        "description": "Lightweight earphones tuned for music, calls, and travel, with a secure fit and a handy in-line remote.",
        "details": "The Tiitan T200 earphones are tuned for balanced sound with a comfortable, lightweight fit that stays put on the move. Multiple ear-tip sizes ensure a snug seal, and the in-line mic and button make it simple to manage calls and tracks.",
        "category": "Earphones",
        "brand": "Tiitan",
        "price": 299,
        "rating": 5,
        "numRev": 14,
        "stock": 160,
        "highlights": [
            {"label": "Brand", "value": "Tiitan"},
            {"label": "Type", "value": "In-ear Wired"},
            {"label": "Driver", "value": "10mm Dynamic"},
            {"label": "Connector", "value": "3.5mm Jack"},
            {"label": "Microphone", "value": "Built-in In-line"},
            {"label": "Ear Tips", "value": "3 Sizes Included"}
        ]
    },
    {
        "_id": "prod_pampers_diapers",
        "image": "https://images.unsplash.com/photo-1544816155-12df9643f363?auto=format&fit=crop&w=900&q=80",
        "name": "Pampers Active Baby Diapers (72 Count Pack)",
        "description": "Premium baby diapers designed for complete leak protection and flexible comfort, keeping your baby dry for up to 12 hours.",
        "details": "Pampers Active Baby features an ultra-gel core that locks wetness away instantly, complete with stretchy magic side wings for an ergonomic diaper-fit chassis. The cotton-like breathable backsheet ensures continuous air ventilation to minimize skin rashes.",
        "category": "Baby Care",
        "brand": "Pampers",
        "price": 1199,
        "rating": 4.8,
        "numRev": 1240,
        "stock": 45,
        "highlights": [
            {"label": "Brand", "value": "Pampers"},
            {"label": "Size", "value": "Medium (M)"},
            {"label": "Count", "value": "72 Diapers Pack"},
            {"label": "Absorbing Core", "value": "Magic Gel Lock"},
            {"label": "Protection Time", "value": "Up to 12 Hours"}
        ]
    },
    {
        "_id": "prod_mamypoko_pants",
        "image": "https://images.unsplash.com/photo-1622273455325-1e428dfceba3?auto=format&fit=crop&w=900&q=80",
        "name": "MamyPoko Pants Extra Absorb Diaper Pants",
        "description": "Easy-to-wear pants-style diapers with a continuous cross-wave sheet for high-velocity liquid absorption.",
        "details": "MamyPoko Pants feature an advanced extra-absorb pad layout with cross-wave deep padding channels that prevent localized grouping. The soft leg-garter chassis provides comprehensive leak protection blocks against side discharges.",
        "category": "Baby Care",
        "brand": "MamyPoko",
        "price": 999,
        "rating": 4.6,
        "numRev": 982,
        "stock": 60,
        "highlights": [
            {"label": "Brand", "value": "MamyPoko"},
            {"label": "Type", "value": "Pants Style"},
            {"label": "Absorbency", "value": "Cross-Wave Sheet Layer"},
            {"label": "Fit", "value": "All-Round Elastic Band"}
        ]
    },
    {
        "_id": "prod_barilla_pasta",
        "image": "https://images.unsplash.com/photo-1551462147-ff29053bfc14?auto=format&fit=crop&w=900&q=80",
        "name": "Barilla Blue Box Penne Rigate Pasta",
        "description": "Authentic Italian semolina pasta crafted from high-quality durum wheat, perfect for picking up robust chunky sauces.",
        "details": "Barilla Penne Rigate is crafted from premium non-GMO semolina flour to deliver an optimal al dente texture structure after boiling. The deep ridge lines along the outer walls are designed to catch and hold rich sauces like marinara, pesto, or arrabbiata cleanly.",
        "category": "Grocery",
        "brand": "Barilla",
        "price": 275,
        "rating": 4.7,
        "numRev": 430,
        "stock": 120,
        "highlights": [
            {"label": "Brand", "value": "Barilla"},
            {"label": "Weight", "value": "500 Grams"},
            {"label": "Grain Type", "value": "100% Durum Wheat"},
            {"label": "Shape Format", "value": "Penne Rigate (Ridged)"},
            {"label": "Origin", "value": "Product of Italy"}
        ]
    },
    {
        "_id": "prod_borges_olive_oil",
        "image": "https://images.unsplash.com/photo-1474979266404-7eaacbcd87c5?auto=format&fit=crop&w=900&q=80",
        "name": "Borges Extra Virgin Olive Oil",
        "description": "First cold-pressed extra virgin olive oil with a rich flavor and aromatic intensity, ideal for dynamic dressings and Mediterranean sautéing.",
        "details": "Sourced from elite Mediterranean crops, Borges Extra Virgin Olive Oil is cold-pressed within hours of harvest to preserve intense anti-oxidants and an exceptionally low acidity floor. Excellent for raw drizzling over fresh pasta plates, salads, or cold dips.",
        "category": "Grocery",
        "brand": "Borges",
        "price": 849,
        "rating": 4.4,
        "numRev": 215,
        "stock": 35,
        "highlights": [
            {"label": "Brand", "value": "Borges"},
            {"label": "Volume", "value": "1 Liter Bottle"},
            {"label": "Extraction Method", "value": "First Cold Pressed"},
            {"label": "Ideal Usage", "value": "Salad Drizzling & Light Cooking"}
        ]
    },
    {
        "_id": "prod_himalaya_wipes",
        "image": "https://images.unsplash.com/photo-1563453392212-326f5e854473?auto=format&fit=crop&w=900&q=80",
        "name": "Himalaya Herbal Gentle Baby Wipes (Pack of 2)",
        "description": "Extra soft herbal baby wipes infused with Aloe Vera and Indian Lotus to shield, soothe, and hydrate delicate newborn skin channels.",
        "details": "Himalaya Gentle Baby Wipes provide alcohol-free skin management. Formulated with organic herbal ingredients, it cleanses surface dirt while sustaining standard neutral pH layers to shield infants against dryness.",
        "category": "Baby Care",
        "brand": "Himalaya",
        "price": 349,
        "rating": 4.5,
        "numRev": 840,
        "stock": 110,
        "highlights": [
            {"label": "Brand", "value": "Himalaya"},
            {"label": "Quantity", "value": "80 Wipes per Pack"},
            {"label": "Key Ingredients", "value": "Aloe Vera, Indian Lotus"},
            {"label": "Alcohol Free", "value": "Yes, 100% Hypoallergenic"}
        ]
    },
    {
        "_id": "prod_johnsons_lotion",
        "image": "https://images.unsplash.com/photo-1617897903246-719242758050?auto=format&fit=crop&w=900&q=80",
        "name": "Johnson's Baby Moisture Nourish Lotion",
        "description": "Classic fast-absorbing pediatric moisturizing body lotion providing intensive continuous 24-hour hydration balancing locks.",
        "details": "Designed specifically for sensitive epidermal tissue, Johnson's Nourish Lotion shields skin cells with a velvety micro-barrier. Completely free of parabens, phthalates, and synthetic colorants.",
        "category": "Baby Care",
        "brand": "Johnson's",
        "price": 420,
        "rating": 4.3,
        "numRev": 520,
        "stock": 95,
        "highlights": [
            {"label": "Brand", "value": "Johnson's"},
            {"label": "Volume", "value": "500 ml"},
            {"label": "Dermatologist Tested", "value": "Yes"},
            {"label": "Hydration Duration", "value": "24 Hours Continuous"}
        ]
    },
    {
        "_id": "prod_cetaphil_wash",
        "image": "https://images.unsplash.com/photo-1608248597481-496100c8c836?auto=format&fit=crop&w=900&q=80",
        "name": "Cetaphil Baby Gentle Wash & Shampoo",
        "description": "Tear-free dual action body wash and hair cleanser formulation with organic calendula flower extract matrix support.",
        "details": "Cetaphil Baby cleanses completely from head to toe without breaking down vital organic oils. Lathers gently into a soothing foam base that rims off easily, leaving a light clean scent.",
        "category": "Baby Care",
        "brand": "Cetaphil",
        "price": 699,
        "rating": 4.7,
        "numRev": 310,
        "stock": 40,
        "highlights": [
            {"label": "Brand", "value": "Cetaphil"},
            {"label": "Volume", "value": "400 ml"},
            {"label": "Tear-Free", "value": "Yes"},
            {"label": "Active Core", "value": "Organic Calendula Extract"}
        ]
    },
    {
        "_id": "prod_nestle_formula",
        "image": "https://images.unsplash.com/photo-1595079676339-1534801ad6cf?auto=format&fit=crop&w=900&q=80",
        "name": "Nestle LACTOGEN 1 Infant Formula Powder",
        "description": "Spray-dried stage 1 infant milk substitute formula enriched with probiotic L. reuteri cultures for early development.",
        "details": "A premium spray-dried nutritional powder built for infants up to 6 months. Enriched with essential minerals, iron vitamins, and standard fatty-acid blocks to optimize organic development parameters.",
        "category": "Baby Care",
        "brand": "Nestle",
        "price": 475,
        "rating": 4.6,
        "numRev": 1150,
        "stock": 70,
        "highlights": [
            {"label": "Brand", "value": "Nestle"},
            {"label": "Weight", "value": "400 Grams Box"},
            {"label": "Stage", "value": "Stage 1 (Up to 6 Months)"},
            {"label": "Nutrient Core", "value": "Iron, Whey Protein, Probiotics"}
        ]
    },
    {
        "_id": "prod_heinz_pasta_sauce",
        "image": "https://images.unsplash.com/photo-1607532941433-304659e8198a?auto=format&fit=crop&w=900&q=80",
        "name": "Heinz Classic Marinara Pasta Sauce",
        "description": "Rich Italian pasta dressing boiled down from vine-ripened red tomatoes, sweet basil herbs, and virgin olive oil flakes.",
        "details": "Heinz Marinara matches perfectly with your Barilla Penne. Simmered slow with minced garlic cloves and select Italian herbs to create a dense texture that grips noodles beautifully.",
        "category": "Grocery",
        "brand": "Heinz",
        "price": 315,
        "rating": 4.4,
        "numRev": 290,
        "stock": 85,
        "highlights": [
            {"label": "Brand", "value": "Heinz"},
            {"label": "Weight", "value": "450 Grams Jar"},
            {"label": "Flavor Profile", "value": "Classic Tomato & Basil"},
            {"label": "Preservatives", "value": "Zero Artificial Additives"}
        ]
    },
    {
        "_id": "prod_kikkoman_soy",
        "image": "https://images.unsplash.com/photo-1612531388300-fe3e3f424e6a?auto=format&fit=crop&w=900&q=80",
        "name": "Kikkoman Naturally Brewed Soy Sauce",
        "description": "Traditional naturally fermented Japanese dark soy seasoning sauce, delivering a rich umami flavor profile layer.",
        "details": "Brewed continuously over months using just four raw components: water, wheat, soybeans, and salt. Delivers a clear reddish-brown color profile that seasons stir-fries, marinades, and dumpling dips perfectly.",
        "category": "Grocery",
        "brand": "Kikkoman",
        "price": 499,
        "rating": 4.8,
        "numRev": 1430,
        "stock": 65,
        "highlights": [
            {"label": "Brand", "value": "Kikkoman"},
            {"label": "Volume", "value": "500 ml Bottle"},
            {"label": "Process", "value": "Naturally Brewed (Fermented)"},
            {"label": "Flavor", "value": "Deep Savory Umami"}
        ]
    },
    {
        "_id": "prod_ching_chilli_sauce",
        "image": "https://images.unsplash.com/photo-1588166524941-3bf61a9c41db?auto=format&fit=crop&w=900&q=80",
        "name": "Ching's Secret Secret Dark Chilli Sauce",
        "description": "Fiery Desi-Chinese fusion hot sauce blended with pungent green chillies, garlic pastes, and sour vinegar acids.",
        "details": "The definitive hot modifier tool for street-style Hakka noodles and fried rice configurations. Adds an instant spicy punch accompanied by dynamic tangy undertones.",
        "category": "Grocery",
        "brand": "Ching's Secret",
        "price": 120,
        "rating": 4.2,
        "numRev": 670,
        "stock": 200,
        "highlights": [
            {"label": "Brand", "value": "Ching's Secret"},
            {"label": "Weight", "value": "250 Grams"},
            {"label": "Spicy Index", "value": "High / Pungent"},
            {"label": "Usage Format", "value": "Cooking & Table Dipping"}
        ]
    },
    {
        "_id": "prod_maggi_noodles",
        "image": "https://images.unsplash.com/photo-1612927601601-6638404737ce?auto=format&fit=crop&w=900&q=80",
        "name": "Maggi 2-Minute Masala Noodles (Pack of 12)",
        "description": "The quintessential instant wheat noodles paired with a signature packet of roasted spice mix tastemaker.",
        "details": "India's favorite comfort food. Pre-cooked noodle cakes manufactured from refined wheat flour that cook down in exactly 2 minutes with the included spice matrix.",
        "category": "Grocery",
        "brand": "Maggi",
        "price": 192,
        "rating": 4.9,
        "numRev": 4820,
        "stock": 350,
        "highlights": [
            {"label": "Brand", "value": "Maggi"},
            {"label": "Pack Size", "value": "12 Units x 70g Packs"},
            {"label": "Flavor", "value": "Authentic Masala Spices"},
            {"label": "Cook Time", "value": "2 Minutes"}
        ]
    },
    {
        "_id": "prod_disano_pasta",
        "image": "https://images.unsplash.com/photo-1621996346565-e3bb64e0be5e?auto=format&fit=crop&w=900&q=80",
        "name": "DiSano High-Fibre Fusilli Pasta",
        "description": "Premium spiral-shaped corkscrew pasta made from premium Spanish durum wheat flour streams.",
        "details": "DiSano Fusilli brings a beautiful structural twist to your plates. The corkscrew grooves capture smaller bits of vegetables, shredded meat, and cream cheese coatings cleanly.",
        "category": "Grocery",
        "brand": "DiSano",
        "price": 245,
        "rating": 4.5,
        "numRev": 380,
        "stock": 140,
        "highlights": [
            {"label": "Brand", "value": "DiSano"},
            {"label": "Weight", "value": "500 Grams Pack"},
            {"label": "Format Shape", "value": "Fusilli (Spiral)"},
            {"label": "Composition", "value": "100% Durum Wheat Semolina"}
        ]
    },
    {
        "_id": "prod_veeba_mayo",
        "image": "https://images.unsplash.com/photo-1571244856341-4f30ddca190b?auto=format&fit=crop&w=900&q=80",
        "name": "Veeba Eggless Smart Mayonnaise",
        "description": "Rich, creamy, 100% vegetarian eggless emulsion dressing, perfect for running sandwich spreads and roll configurations.",
        "details": "Veeba Eggless Mayonnaise delivers an ultra-smooth texture layer without any animal products. Neutral flavor balance allows it to act as an awesome foundation block for custom garlic or herb dips.",
        "category": "Grocery",
        "brand": "Veeba",
        "price": 149,
        "rating": 4.3,
        "numRev": 540,
        "stock": 180,
        "highlights": [
            {"label": "Brand", "value": "Veeba"},
            {"label": "Weight", "value": "250 Grams Squeezy Bottle"},
            {"label": "Dietary Stat", "value": "100% Vegetarian (Eggless)"},
            {"label": "Fat Content", "value": "Low-Fat Formulation"}
        ]
    },
    {
        "_id": "prod_hersheys_syrup",
        "image": "https://images.unsplash.com/photo-1604152135912-04a022e23696?auto=format&fit=crop&w=900&q=80",
        "name": "Hershey's Genuine Chocolate Flavor Syrup",
        "description": "Indulgent rich dark chocolate syrup topping built for milk, ice creams, pancake stacks, and baking runs.",
        "details": "The ultimate dessert accent tool. Flows cleanly into a smooth ribbon layer that dissolves easily in hot or cold milk to create quick chocolate shakes.",
        "category": "Grocery",
        "brand": "Hershey's",
        "price": 230,
        "rating": 4.7,
        "numRev": 980,
        "stock": 90,
        "highlights": [
            {"label": "Brand", "value": "Hershey's"},
            {"label": "Weight", "value": "650 Grams Large Bottle"},
            {"label": "Flavor", "value": "Genuine Dark Cocoa Chocolate"},
            {"label": "Packaging", "value": "Flip-top Squeeze Cap"}
        ]
    },
    {
        "_id": "prod_cadbury_cookies",
        "image": "https://images.unsplash.com/photo-1558961317-1f242542a944?auto=format&fit=crop&w=900&q=80",
        "name": "Cadbury Choco Bakes Choco Filled Cookies",
        "description": "Crisp sweet chocolate baked cookies packed with a smooth liquid melt chocolate center core cushion.",
        "details": "Cadbury Choco Bakes pair a crunchy outer cookie shell with a velvety internal chocolate core. Perfectly matched when eaten alongside evening tea or coffee lines.",
        "category": "Grocery",
        "brand": "Cadbury",
        "price": 150,
        "rating": 4.6,
        "numRev": 1120,
        "stock": 160,
        "highlights": [
            {"label": "Brand", "value": "Cadbury"},
            {"label": "Weight", "value": "300 Grams Pack"},
            {"label": "Center Type", "value": "Liquid Melted Chocolate"},
            {"label": "Allergens", "value": "Contains Wheat, Milk, and Soy"}
        ]
    },
    {
        "_id": "prod_backpack",
        "image": "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=900&q=80",
        "name": "Amazon Basics Classic Tech Backpack",
        "description": "Lightweight water-resistant commuting backpack equipped with a padded tech protective chamber.",
        "details": "A durable tech backpack featuring multiple organizer dividers, side mesh pockets for water storage, and a deep anti-scratch layer specifically tailored to protect hardware and tablets during travel.",
        "category": "Computer Accessories",
        "brand": "Amazon Basics",
        "price": 1499,
        "rating": 4.5,
        "numRev": 1140,
        "stock": 85,
        "highlights": [
            {"label": "Brand", "value": "Amazon Basics"},
            {"label": "Chamber Size", "value": "Up to 15.6 inch laptops"},
            {"label": "Material", "value": "Water-Resistant Polyester"},
            {"label": "Weight", "value": "450 Grams Empty"}
        ]
    },
    {
        "_id": "prod_laptop_riser",
        "image": "https://images.unsplash.com/photo-1616440347437-b1c73416efc2?auto=format&fit=crop&w=900&q=80",
        "name": "Amazon Basics Ergonomic Laptop Riser",
        "description": "Adjustable multi-angle aluminum workstation riser with passive airflow ventilation paths.",
        "details": "Constructed out of premium anodized aerospace-grade aluminum, this laptop stand collapses down flat for transit. Features 6 distinct height-adjustment notches to elevate layout view perspectives to target eye level.",
        "category": "Computer Accessories",
        "brand": "Amazon Basics",
        "price": 1290,
        "rating": 4.6,
        "numRev": 620,
        "stock": 40,
        "highlights": [
            {"label": "Brand", "value": "Amazon Basics"},
            {"label": "Material", "value": "Anodized Aluminum Alloy"},
            {"label": "Elevation Range", "value": "2.5 to 6.1 Inches"},
            {"label": "Grips", "value": "Anti-Slip Silicone Pads"}
        ]
    },
    {
        "_id": "prod_oreo_cookies",
        "image": "https://images.unsplash.com/photo-1551024601-bec78aea704b?auto=format&fit=crop&w=900&q=80",
        "name": "Oreo Chocolate Sandwich Creme Cookies",
        "description": "Classic sweet sandwich cookies packed with a rich sweet vanilla flavor interior layer.",
        "details": "The iconic treat featuring twin crunch biscuits wrapped safely around a rich sweet vanilla filling cream block. Excellent when paired with milk dips.",
        "category": "Grocery",
        "brand": "Oreo",
        "price": 120,
        "rating": 4.8,
        "numRev": 3210,
        "stock": 250,
        "highlights": [
            {"label": "Brand", "value": "Oreo"},
            {"label": "Weight", "value": "300 Grams Multi-Pack"},
            {"label": "Flavor", "value": "Chocolate & Rich Vanilla"},
            {"label": "Style", "value": "Sandwich Biscuit"}
        ]
    },
    {
        "_id": "prod_cadbury_silk",
        "image": "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?auto=format&fit=crop&w=900&q=80",
        "name": "Cadbury Dairy Milk Silk Chocolate Bar",
        "description": "Ultra-smooth, rich premium milk chocolate bar formulated for a velvety chocolate drop mouthfeel.",
        "details": "Crafted from highly refined cocoa oil structures and premium cream parameters to deliver a rich chocolate block that melts smoothly across tastebuds.",
        "category": "Grocery",
        "brand": "Cadbury",
        "price": 175,
        "rating": 4.7,
        "numRev": 1940,
        "stock": 130,
        "highlights": [
            {"label": "Brand", "value": "Cadbury"},
            {"label": "Weight", "value": "150 Grams Bar"},
            {"label": "Type", "value": "Premium Milk Chocolate"},
            {"label": "Texture", "value": "Silky / Velvety Liquid Melt"}
        ]
    },
    {
        "_id": "prod_hersheys_kisses",
        "image": "https://images.unsplash.com/photo-1548907040-4d42b52125ca?auto=format&fit=crop&w=900&q=80",
        "name": "Hershey's Kisses Milk Chocolate Drops",
        "description": "Bite-sized iconic teardrop chocolates wrapped beautifully in detailed protective tin foils.",
        "details": "Delicious individual milk chocolate solid drops crafted into Hershey's classic teardrop geometry. Fun and easy to share for sweet pick-me-ups.",
        "category": "Grocery",
        "brand": "Hershey's",
        "price": 290,
        "rating": 4.6,
        "numRev": 850,
        "stock": 90,
        "highlights": [
            {"label": "Brand", "value": "Hershey's"},
            {"label": "Weight", "value": "200 Grams Bag"},
            {"label": "Shape", "value": "Classic Kisses Teardrop"},
            {"label": "Wrapping", "value": "Individual Aluminum Foils"}
        ]
    }
]

# 🔄 THE MASTER ADAPTER DICTIONARY REDUCER
# Safely maps relational table records into hash indexes for multi-agent retrieval compatibility.
PRODUCT_CATALOG = {}

for item in RAW_DATABASE_PRODUCTS:
    alt_field = None
    cat = item["category"].lower()
    _id = item["_id"]
    
    if cat == "laptop":
        alt_field = "prod_lenovo_laptop" if _id == "prod_hp_laptop" else "prod_hp_laptop"
    elif cat == "monitor":
        alt_field = "prod_lg_ultrawide_monitor" if _id == "prod_samsung_monitor" else "prod_samsung_monitor"
    elif cat in ["computer accessories", "accessories"]:
        if _id == "prod_backpack":
            alt_field = "prod_laptop_riser"
        elif _id == "prod_laptop_riser":
            alt_field = "prod_backpack"
        elif _id == "prod_redgear_mouse":
            alt_field = "prod_apple_mouse"
        elif _id == "prod_apple_mouse":
            alt_field = "prod_redgear_mouse"
        else:
            alt_field = "prod_hp_keyboard"
    elif cat == "baby care":
        if _id == "prod_pampers_diapers":
            alt_field = "prod_mamypoko_pants"
        elif _id == "prod_mamypoko_pants":
            alt_field = "prod_pampers_diapers"
        elif _id == "prod_himalaya_wipes":
            alt_field = "prod_johnsons_lotion"
        elif _id == "prod_johnsons_lotion":
            alt_field = "prod_himalaya_wipes"
        else:
            alt_field = "prod_cetaphil_wash"
    elif cat == "grocery":
        if _id == "prod_barilla_pasta":
            alt_field = "prod_disano_pasta"
        elif _id == "prod_disano_pasta":
            alt_field = "prod_barilla_pasta"
        elif _id == "prod_oreo_cookies":
            alt_field = "prod_cadbury_cookies"
        elif _id == "prod_cadbury_cookies":
            alt_field = "prod_oreo_cookies"
        elif _id == "prod_cadbury_silk":
            alt_field = "prod_hersheys_kisses"
        elif _id == "prod_hersheys_kisses":
            alt_field = "prod_cadbury_silk"
        elif _id == "prod_heinz_pasta_sauce":
            alt_field = "prod_kikkoman_soy"
        else:
            alt_field = "prod_borges_olive_oil"

    PRODUCT_CATALOG[_id] = {
        "name": item["name"],
        "price": item["price"],
        "category": "accessories" if cat in ["computer accessories", "accessories"] else cat,
        "alternative": alt_field,
        "img": item["image"],
        "specs": item["description"],
        "rating": item["rating"],
        "reviews": f"{item['numRev']:,}", # Formats numbers with localized Indian/Standard commas cleanly
        "delivery": "Tomorrow"
    }