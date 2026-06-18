-- Clean up existing legacy constraints if any exist
DROP TABLE IF EXISTS order_items;
DROP TABLE IF EXISTS orders;
DROP TABLE IF EXISTS cart_items;
DROP TABLE IF EXISTS products;
DROP TABLE IF EXISTS users;

-- 1. Create Core Application Tables
CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL,
    email VARCHAR(100) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE products (
    id VARCHAR(50) PRIMARY KEY,
    name VARCHAR(150) NOT NULL,
    brand VARCHAR(100) NOT NULL,
    category VARCHAR(100) NOT NULL,
    price DECIMAL(10, 2) NOT NULL,
    stock INT NOT NULL,
    description TEXT NOT NULL
);

-- 2. Seed Structured Scenario Inventory
INSERT INTO products (id, name, brand, category, price, stock, description) VALUES
-- --- CLUSTER 1: WORK FROM HOME DEVELOPER WORKSPACE ---
('prod_hp_laptop', 'HP Pavilion 14" Slim Laptop', 'HP', 'Laptop', 600.00, 8, 'Intel Core i5, 16GB DDR4 RAM, 512GB NVMe SSD, perfect lightweight workstation for remote software engineers.'),
('prod_lg_monitor', 'LG 29" Ultrawide IPS Monitor', 'LG', 'Monitor', 320.00, 15, '21:9 aspect ratio multi-tasking display screen with dual-window window split execution layout supports long coding sessions.'),
('prod_hp_keyboard', 'HP Mechanical Backlit Keyboard', 'HP', 'Computer Accessories', 120.00, 25, 'Tactile blue switches with structural mechanical rebound response feedback to maximize line-of-code engineering speeds.'),
('prod_logitech_mouse', 'Logitech Silent Wireless Mouse', 'Logitech', 'Computer Accessories', 20.00, 40, 'Ergonomic contours matched with complete dampening silence click actuators preserves concentration tracks flawlessly.'),
('prod_laptop_riser', 'Adjustable Aluminum Laptop Stand', 'Generic', 'Office Logistics', 30.00, 30, 'Ventilated structural layout raises screens to custom eye lines eliminating chronic workstation posture strain.'),
('prod_study_lamp', 'LED Desk Organizer Task Lamp', 'Philips', 'Office Logistics', 25.00, 50, 'Configurable color warmth emitting zero blue flicker built-in device storage container tray.'),

-- --- CLUSTER 2: HEALTHCARE & NEWBORN BABY UTILITIES ---
('prod_baby_monitor', 'Smart Wi-Fi Video Baby Monitor', 'InfantBrain', 'Baby Care', 85.00, 12, '1080p stream logging telemetry containing infrared high-definition night vision and remote structural room atmosphere thermostats.'),
('prod_baby_carrier', 'Ergonomic 4-in-1 Baby Carrier', 'InfantBrain', 'Baby Care', 55.00, 18, 'Breathable mesh weave structural seating distributes weight symmetrically across lumbar spine support channels.'),
('prod_bottle_warmer', 'Ultra-Quiet Digital Bottle Warmer', 'InfantBrain', 'Baby Care', 40.00, 22, 'Automated water bath thermal regulator safely brings milk metrics to internal biological standards in under 120 seconds.'),
('prod_diaper_bag', 'Premium Travel Diaper Backpack', 'Generic', 'Baby Care', 35.00, 35, 'Waterproof internal insulation layers segmented with quick access pockets handles severe logistics needs out in fields.'),
('prod_pacifier_set', 'Medical-Grade Silicone Pacifier Twinset', 'Philips', 'Baby Care', 10.00, 100, 'Orthodontic flexible mouthpieces promote organic palate growth and clean dental health tracks seamlessly.'),

-- --- CLUSTER 3: THE HIGH-FIDELITY SOCIAL AUDIO PARTY ---
('prod_jbl_speaker', 'JBL PartyBox Portable Bluetooth Speaker', 'JBL', 'Audio Systems', 299.00, 10, 'High-fidelity audio framework pounding out massive 100W signature thump matched with rhythmic reactive structural LED ring animations.'),
('prod_anker_flare', 'Anker Soundcore Flare 2 Waterproof Speaker', 'Anker', 'Audio Systems', 70.00, 25, '360-degree acoustic displacement with complete IPX7 immersion defense handles pool party environments cleanly.'),
('prod_audio_stands', 'Heavy-Gauge Studio Speaker Floor Stands', 'Generic', 'Audio Systems', 45.00, 14, 'All-steel isolation pillars eliminate structural vibration feedback distortion to lock down crisp directional acoustic projections.'),
('prod_rgb_lights', 'Smart App-Synced Dynamic RGB Lightbars', 'Govee', 'Home Ambiance', 40.00, 60, 'Ambient wall lighting bars responding to live audio signals with multi-million color matrix automation settings.'),
('prod_party_cooler', 'Insulated Heavy-Duty Rolling Tailgate Cooler', 'Generic', 'Home Ambiance', 65.00, 20, 'Double-wall structural vacuum casing traps ice arrays up to three complete summer calendar days built-in mechanical bottle extractors.');

RAISE NOTICE '✅ [SUCCESS] Neon Core Relational Tables and 16 Scenario Products initialized.';