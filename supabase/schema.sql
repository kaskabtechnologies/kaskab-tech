-- ============================================================================
-- KASKAB TECHNOLOGIES ("HOME OF IT") - SUPABASE POSTGRESQL SCHEMA & SEED DATA
-- Primary Market: Ghana (Accra Burma Camp & Kotokrom)
-- Currency: Ghanaian Cedi (GHS / GH₵)
-- Contact: kaskabtechnologies@gmail.com | 024 301 9935 / 0240353903
-- ============================================================================

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. CLEANUP (IF RE-RUNNING)
DROP TABLE IF EXISTS activity_logs CASCADE;
DROP TABLE IF EXISTS enquiries CASCADE;
DROP TABLE IF EXISTS faqs CASCADE;
DROP TABLE IF EXISTS testimonials CASCADE;
DROP TABLE IF EXISTS blogs CASCADE;
DROP TABLE IF EXISTS products CASCADE;
DROP TABLE IF EXISTS internet_packages CASCADE;
DROP TABLE IF EXISTS services CASCADE;
DROP TABLE IF EXISTS website_settings CASCADE;

-- ============================================================================
-- 3. TABLES DEFINITION
-- ============================================================================

-- WEBSITE SETTINGS
CREATE TABLE website_settings (
    id TEXT PRIMARY KEY DEFAULT 'primary_settings',
    company_name TEXT NOT NULL DEFAULT 'Kaskab Technologies',
    tagline TEXT NOT NULL DEFAULT 'Connecting You to a Smarter Digital Future.',
    subheadline TEXT NOT NULL DEFAULT 'Reliable Internet Access. Innovative IT Solutions. Technology That Moves Your Business Forward.',
    email TEXT NOT NULL DEFAULT 'kaskabtechnologies@gmail.com',
    phone TEXT NOT NULL DEFAULT '+233243019935',
    whatsapp TEXT NOT NULL DEFAULT '+233243019935',
    address TEXT NOT NULL DEFAULT 'Accra Burma Camp & Kotokrom, Ghana',
    coverage_areas JSONB NOT NULL DEFAULT '["Accra Burma Camp (Main Hub & Operations)", "Kotokrom Community (Open Soon & Active Rollout)", "Schools, Universities, Hostels & Healthcare Facilities", "Greater Accra & Regional Hubs Across Ghana"]'::jsonb,
    business_hours TEXT NOT NULL DEFAULT 'Monday – Saturday: 8:00 AM – 6:00 PM | 24/7 Starlink NOC Support',
    currency TEXT NOT NULL DEFAULT 'GHS',
    currency_symbol TEXT NOT NULL DEFAULT 'GH₵',
    logo_url TEXT DEFAULT '/assets/aistudio/WhatsApp_Image_2026-09-12_at_02.44.50LOGO_bcc04fcc.jpeg',
    hero_stats JSONB NOT NULL DEFAULT '[{"label": "Uptime Reliability SLA", "value": "99.9%"}, {"label": "Avg Field Response Time", "value": "< 2 Hours"}, {"label": "Fiber Speed Capability", "value": "Up to 1 Gbps"}, {"label": "Active Business & Home Clients", "value": "350+"}]'::jsonb,
    announcement_bar TEXT DEFAULT '⚡ Fast-track your connectivity: High-speed Starlink & business networking installations available across Ghana this week. Call +233243019935',
    show_announcement BOOLEAN NOT NULL DEFAULT true,
    seo_title TEXT NOT NULL DEFAULT 'Kaskab Technologies | High-Speed Internet & Professional IT Solutions Ghana',
    seo_description TEXT NOT NULL DEFAULT 'Kaskab Technologies provides reliable internet access, business networking, IT maintenance, CCTV, and customized tech solutions across Ghana.',
    seo_keywords TEXT NOT NULL DEFAULT 'internet service provider in Ghana, Starlink Ghana, fiber internet Accra, IT support Ghana, business networking, CCTV installation Ghana',
    about_intro TEXT NOT NULL DEFAULT 'Kaskab Technologies is a premier Ghanaian technology company established to eliminate connectivity barriers and empower businesses, institutions, and households with world-class digital infrastructure.',
    mission TEXT NOT NULL DEFAULT 'To deliver uncompromising, high-speed internet connectivity and intelligent IT solutions that drive operational excellence, foster digital inclusion, and accelerate economic growth across Ghana.',
    vision TEXT NOT NULL DEFAULT 'To be Ghana’s most trusted and innovative technology partner, renowned for unyielding network dependability, rapid customer support, and transformative digital solutions.',
    core_values JSONB NOT NULL DEFAULT '[{"title": "Dependability First", "desc": "We build networks with redundant links and enterprise-grade hardware to ensure seamless, always-on connectivity."}, {"title": "Rapid Local Support", "desc": "Our certified engineers and field technicians in Ghana respond swiftly to prevent or eliminate downtime."}, {"title": "Integrity & Transparency", "desc": "No hidden caps, transparent pricing in Ghanaian Cedi (GHS), and honest technical guidance."}, {"title": "Continuous Innovation", "desc": "We deploy the latest Wi-Fi 6, Starlink satellite distribution, and cloud solutions suited for the modern African digital economy."}]'::jsonb,
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- SERVICES
CREATE TABLE services (
    id TEXT PRIMARY KEY DEFAULT ('srv-' || uuid_generate_v4()),
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    short_description TEXT NOT NULL,
    full_description TEXT NOT NULL,
    icon TEXT NOT NULL DEFAULT 'Wifi',
    category TEXT NOT NULL CHECK (category IN ('Internet & Networking', 'Hardware & Infrastructure', 'Digital & Software', 'Security & Cloud')),
    features JSONB NOT NULL DEFAULT '[]'::jsonb,
    sort_order INT NOT NULL DEFAULT 1,
    published BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- INTERNET PACKAGES (FLYER & STARLINK BUNDLES)
CREATE TABLE internet_packages (
    id TEXT PRIMARY KEY DEFAULT ('pkg-' || uuid_generate_v4()),
    name TEXT NOT NULL,
    tier TEXT NOT NULL DEFAULT 'Daily & Weekly',
    speed NUMERIC NOT NULL,
    speed_unit TEXT NOT NULL DEFAULT 'Mbps',
    data_allowance TEXT NOT NULL,
    price_ghs NUMERIC(10, 2) NOT NULL,
    billing_cycle TEXT NOT NULL DEFAULT 'weekly',
    duration TEXT NOT NULL,
    installation_fee_ghs NUMERIC(10, 2) NOT NULL DEFAULT 0.00,
    popular BOOLEAN NOT NULL DEFAULT false,
    coverage TEXT NOT NULL DEFAULT 'Accra Burma Camp, Kotokrom & Starlink Service Zones',
    description TEXT NOT NULL,
    features JSONB NOT NULL DEFAULT '[]'::jsonb,
    published BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- HARDWARE PRODUCTS
CREATE TABLE products (
    id TEXT PRIMARY KEY DEFAULT ('prod-' || uuid_generate_v4()),
    name TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('Routers & Gateways', 'Switches & Access Points', 'CCTV & Security', 'Cabling & Accessories', 'Power & UPS')),
    price_ghs NUMERIC(10, 2) NOT NULL,
    description TEXT NOT NULL,
    in_stock BOOLEAN NOT NULL DEFAULT true,
    stock_count INT NOT NULL DEFAULT 0,
    image TEXT NOT NULL,
    specs JSONB NOT NULL DEFAULT '[]'::jsonb,
    featured BOOLEAN NOT NULL DEFAULT false,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- BLOGS & ARTICLES
CREATE TABLE blogs (
    id TEXT PRIMARY KEY DEFAULT ('blog-' || uuid_generate_v4()),
    title TEXT NOT NULL,
    slug TEXT NOT NULL UNIQUE,
    summary TEXT NOT NULL,
    content TEXT NOT NULL,
    category TEXT NOT NULL DEFAULT 'Technology',
    author TEXT NOT NULL DEFAULT 'Kaskab Team',
    published_date TEXT NOT NULL,
    read_time TEXT NOT NULL DEFAULT '4 min read',
    image TEXT NOT NULL,
    published BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- TESTIMONIALS
CREATE TABLE testimonials (
    id TEXT PRIMARY KEY DEFAULT ('test-' || uuid_generate_v4()),
    client_name TEXT NOT NULL,
    role TEXT NOT NULL,
    company TEXT NOT NULL,
    location TEXT NOT NULL,
    comment TEXT NOT NULL,
    rating INT NOT NULL CHECK (rating BETWEEN 1 AND 5) DEFAULT 5,
    avatar TEXT,
    verified BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- FREQUENTLY ASKED QUESTIONS (FAQS)
CREATE TABLE faqs (
    id TEXT PRIMARY KEY DEFAULT ('faq-' || uuid_generate_v4()),
    question TEXT NOT NULL,
    answer TEXT NOT NULL,
    category TEXT NOT NULL CHECK (category IN ('Internet', 'Networking', 'IT Support', 'Billing & Setup')),
    sort_order INT NOT NULL DEFAULT 1,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- CUSTOMER ENQUIRIES & QUOTE REQUESTS
CREATE TABLE enquiries (
    id TEXT PRIMARY KEY DEFAULT ('enq-' || uuid_generate_v4()),
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    location TEXT,
    service_id TEXT,
    package_name TEXT,
    subject TEXT NOT NULL DEFAULT 'General Enquiry',
    message TEXT NOT NULL,
    urgency TEXT NOT NULL DEFAULT 'Standard' CHECK (urgency IN ('Standard', 'Urgent', 'Emergency 24/7')),
    status TEXT NOT NULL DEFAULT 'new' CHECK (status IN ('new', 'contacted', 'in_progress', 'closed')),
    notes TEXT DEFAULT '',
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- AUDIT ACTIVITY LOGS
CREATE TABLE activity_logs (
    id TEXT PRIMARY KEY DEFAULT ('log-' || uuid_generate_v4()),
    action TEXT NOT NULL,
    details TEXT NOT NULL,
    user_name TEXT NOT NULL DEFAULT 'Administrator',
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================================================
-- 4. ROW LEVEL SECURITY (RLS) POLICIES
-- ============================================================================

-- Enable RLS on all tables
ALTER TABLE website_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE services ENABLE ROW LEVEL SECURITY;
ALTER TABLE internet_packages ENABLE ROW LEVEL SECURITY;
ALTER TABLE products ENABLE ROW LEVEL SECURITY;
ALTER TABLE blogs ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE faqs ENABLE ROW LEVEL SECURITY;
ALTER TABLE enquiries ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_logs ENABLE ROW LEVEL SECURITY;

-- PUBLIC READ ACCESS (Catalog & Settings)
CREATE POLICY "Public can read website settings" ON website_settings FOR SELECT USING (true);
CREATE POLICY "Public can read published services" ON services FOR SELECT USING (published = true);
CREATE POLICY "Public can read published internet packages" ON internet_packages FOR SELECT USING (published = true);
CREATE POLICY "Public can read products" ON products FOR SELECT USING (true);
CREATE POLICY "Public can read published blogs" ON blogs FOR SELECT USING (published = true);
CREATE POLICY "Public can read testimonials" ON testimonials FOR SELECT USING (true);
CREATE POLICY "Public can read faqs" ON faqs FOR SELECT USING (true);

-- PUBLIC SUBMISSIONS (Contact form & quote builder)
CREATE POLICY "Public can insert enquiries" ON enquiries FOR INSERT WITH CHECK (true);

-- FULL MANAGEMENT ACCESS FOR BACKEND / ADMIN PORTAL
CREATE POLICY "Admin full access settings" ON website_settings FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access services" ON services FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access internet packages" ON internet_packages FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access products" ON products FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access blogs" ON blogs FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access testimonials" ON testimonials FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access faqs" ON faqs FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access enquiries" ON enquiries FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);
CREATE POLICY "Admin full access activity logs" ON activity_logs FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

-- ============================================================================
-- 5. INITIAL SEED DATA INSERTION
-- ============================================================================

-- 5.1 Insert Website Settings
INSERT INTO website_settings (
    id, company_name, tagline, subheadline, email, phone, whatsapp, address, 
    business_hours, currency, currency_symbol, logo_url
) VALUES (
    'primary_settings',
    'Kaskab Technologies',
    'Connecting You to a Smarter Digital Future.',
    'Reliable Internet Access. Innovative IT Solutions. Technology That Moves Your Business Forward.',
    'kaskabtechnologies@gmail.com',
    '+233243019935',
    '+233243019935',
    'Accra Burma Camp & Kotokrom, Ghana',
    'Monday – Saturday: 8:00 AM – 6:00 PM | 24/7 Starlink NOC Support',
    'GHS',
    'GH₵',
    '/assets/aistudio/WhatsApp_Image_2026-09-12_at_02.44.50LOGO_bcc04fcc.jpeg'
) ON CONFLICT (id) DO NOTHING;

-- 5.2 Insert 10 Core Services
INSERT INTO services (id, title, slug, short_description, full_description, icon, category, features, sort_order, published)
VALUES
(
    'srv-internet-access',
    'Internet Access and Connectivity',
    'internet-access-connectivity',
    'High-speed, dedicated fiber-optic and wireless broadband for residential homes, offices, commercial complexes, and educational institutions.',
    'Experience true uninterrupted connectivity engineered for mission-critical video conferencing, heavy cloud uploads, real-time streaming, and uninterrupted daily operations.',
    'Wifi',
    'Internet & Networking',
    '["Dedicated and shared high-speed connections", "High-capacity wireless for remote sites", "Guaranteed low-latency routing in Ghana", "24/7 proactive bandwidth monitoring"]'::jsonb,
    1,
    true
),
(
    'srv-business-networking',
    'Business Networking',
    'business-networking',
    'Enterprise LAN, high-density Wi-Fi design, secure multi-branch VPNs, structured cabling, and zero-dead-zone wireless architectures.',
    'From startup offices to multi-story corporate headquarters and campuses, Kaskab Technologies designs, deploys, and maintains high-performance local area networks.',
    'Network',
    'Internet & Networking',
    '["Structured Cat6/Cat6A & fiber optic cabling", "Mesh Wi-Fi and high-density enterprise APs", "VLAN segmentation for staff and guest security", "Multi-site secure VPN inter-branch tunnels"]'::jsonb,
    2,
    true
),
(
    'srv-it-support',
    'IT Support and Maintenance',
    'it-support-maintenance',
    'Proactive troubleshooting, computer repair, scheduled hardware servicing, operating system optimization, and SLA-backed helpdesk.',
    'Never let IT breakdowns derail your business productivity. Our IT Support agreements provide Ghanaian businesses with dedicated on-call and on-site engineering.',
    'Wrench',
    'Hardware & Infrastructure',
    '["On-site emergency technician dispatch", "Preventive quarterly maintenance and servicing", "OS installation, security audits & malware removal", "Comprehensive SLAs with fast response times"]'::jsonb,
    3,
    true
),
(
    'srv-computer-sales',
    'Computer Sales and Accessories',
    'computer-sales-accessories',
    'Certified laptops, commercial workstations, enterprise servers, switches, routers, UPS backups, and verified IT accessories.',
    'We supply genuine, warrantied technology hardware suited for professional productivity from leading manufacturers at competitive Ghanaian Cedi rates.',
    'Monitor',
    'Hardware & Infrastructure',
    '["Genuine business laptops and desktop towers", "Commercial routers, PoE switches & access points", "Uninterruptible Power Supply (UPS) units", "Official warranties and pre-delivery testing"]'::jsonb,
    4,
    true
),
(
    'srv-web-design',
    'Website Design and Development',
    'website-design-development',
    'Custom, blazing-fast, mobile-first business websites, e-commerce storefronts, portal solutions, and ongoing content maintenance.',
    'Elevate your brand with a modern web presence that converts visitors into paying customers, with integrated WhatsApp ordering and self-service admin dashboards.',
    'Globe',
    'Digital & Software',
    '["Responsive mobile-first UI/UX for corporate credibility", "Integrated WhatsApp chat and quote forms", "Local SEO for Google Maps & Ghanaian search", "Fast page speeds and secure SSL certificates"]'::jsonb,
    5,
    true
),
(
    'srv-software-solutions',
    'Software and IT Solutions',
    'software-it-solutions',
    'Custom software implementations, ERP/inventory management, digital point-of-sale (POS), and automated workflow consulting.',
    'Digitize your daily operations to cut manual waste and improve revenue oversight with point-of-sale systems, accounting software, and digital workflow tools.',
    'Layers',
    'Digital & Software',
    '["Business process automation & workflow analysis", "Point of Sale (POS) & inventory tracking", "Google Workspace & Microsoft 365 licensing", "Custom database design & reporting"]'::jsonb,
    6,
    true
),
(
    'srv-cctv-security',
    'CCTV and Security Systems',
    'cctv-security-systems',
    'High-definition IP surveillance cameras, smart motion detection, remote smartphone viewing, NVR storage, and access control.',
    'Protect your premises, inventory, and staff 24/7 with crystal-clear security cameras featuring night vision, audio recording, and remote mobile viewing.',
    'ShieldCheck',
    'Security & Cloud',
    '["4K & 1080p full-color day/night vision IP cameras", "Remote mobile phone viewing via encrypted apps", "NVR storage with redundant hard drive backups", "Biometric access control & time attendance"]'::jsonb,
    7,
    true
),
(
    'srv-server-cloud',
    'Server and Cloud Solutions',
    'server-cloud-solutions',
    'On-premise server deployment, automated cloud backups, disaster recovery, virtualization, and enterprise file sharing.',
    'Secure your corporate data against hardware crashes, accidental deletion, ransomware, and power fluctuations with redundant cloud storage architectures.',
    'Server',
    'Security & Cloud',
    '["Windows Server & Linux Active Directory setup", "Automated scheduled offsite cloud backups", "Network Attached Storage (NAS) centralization", "Disaster recovery planning & business continuity"]'::jsonb,
    8,
    true
),
(
    'srv-network-installation',
    'Network Installation and Configuration',
    'network-installation-configuration',
    'Router programming, firewall hardening, wireless bridge links, server rack terminations, and bandwidth shaping.',
    'Ensure every packet on your network travels with maximum security and zero friction with custom QoS rules that prioritize video calls and core business software.',
    'Cpu',
    'Internet & Networking',
    '["Server rack cable management & patch labeling", "Bandwidth management & Quality of Service (QoS)", "Firewall configuration & device security", "Long-range point-to-point wireless links"]'::jsonb,
    9,
    true
),
(
    'srv-custom-solutions',
    'Customized Technology Solutions',
    'customized-technology-solutions',
    'Tailored technology integrations, smart office automation, campus connectivity, and unique technical advisory services.',
    'Every organization has distinctive requirements. We engineer turnkey customized setups to match your exact budget and vision across Ghana.',
    'Sparkles',
    'Hardware & Infrastructure',
    '["Smart office and conference room audiovisuals", "Hospitality Wi-Fi voucher captive portals", "Solar and battery backup for off-grid sites", "Technical audits and IT feasibility studies"]'::jsonb,
    10,
    true
)
ON CONFLICT (id) DO NOTHING;

-- 5.3 Insert Flyer Internet Packages (Official Burma Camp & Kotokrom Flyer)
INSERT INTO internet_packages (id, name, tier, speed, speed_unit, data_allowance, price_ghs, billing_cycle, duration, installation_fee_ghs, popular, coverage, description, features, published)
VALUES
(
    'pkg-weekly-3gb',
    'Weekly Bundle (3GB)',
    'Daily & Weekly',
    100,
    'Mbps',
    '3 GB Data Allowance',
    5.00,
    'weekly',
    '1 Week',
    0.00,
    false,
    'Accra Burma Camp, Kotokrom & Starlink Service Zones',
    'Super affordable 1-week data bundle for smartphones, social browsing, WhatsApp, and school research.',
    '["3 GB High-Speed Data Allowance", "Valid for 1 Week (7 Days)", "High-Speed Starlink Backbone", "Fast video & voice calls", "Instant voucher / login activation"]'::jsonb,
    true
),
(
    'pkg-daily-unlimited',
    'Daily Unlimited (24 Hours)',
    'Daily & Weekly',
    150,
    'Mbps',
    '100% Unlimited (No Cap)',
    10.00,
    'daily',
    '24 Hours',
    0.00,
    false,
    'Accra Burma Camp, Kotokrom & Starlink Service Zones',
    '24 hours of non-stop unlimited high-speed internet. Ideal for heavy downloads, software updates, and exam study days.',
    '["Unlimited Data for 24 Continuous Hours", "Zero throttling or data deductions", "High-speed Starlink low-latency pipe", "Seamless multi-device connectivity", "24/7 network uptime"]'::jsonb,
    true
),
(
    'pkg-weekly-10gb',
    'Weekly Bundle (10GB)',
    'Daily & Weekly',
    150,
    'Mbps',
    '10 GB Data Allowance',
    30.00,
    'weekly',
    '1 Week',
    0.00,
    false,
    'Accra Burma Camp, Kotokrom & Starlink Service Zones',
    'Generous 10GB data bundle valid for 7 days. Perfect for heavy mobile users and laptop assignments.',
    '["10 GB High-Speed Data Allowance", "Valid for 1 Week (7 Days)", "Low ping for Zoom meetings and exams", "Starlink satellite connectivity", "Stable and reliable connection"]'::jsonb,
    true
),
(
    'pkg-weekly-unlimited',
    'Weekly Unlimited (7 Days)',
    'Daily & Weekly',
    150,
    'Mbps',
    '100% Unlimited (No Cap)',
    30.00,
    'weekly',
    '7 Days',
    0.00,
    false,
    'Accra Burma Camp, Kotokrom & Starlink Service Zones',
    '7 days of completely unlimited Starlink internet. Excellent choice for hostel students and remote workers.',
    '["7 Full Days Unlimited High-Speed Data", "Zero data limits – download and stream freely", "Starlink high-speed satellite network", "Ideal for hostels, homes, and study pods", "24/7 technical assistance"]'::jsonb,
    true
),
(
    'pkg-monthly-unlimited',
    'Monthly Unlimited (30 Days)',
    'Monthly Unlimited',
    220,
    'Mbps',
    '100% Unlimited True Starlink',
    150.00,
    'monthly',
    '30 Days',
    0.00,
    true,
    'Accra Burma Camp, Kotokrom & Starlink Service Zones',
    'Our flagship monthly plan from the flyer! 30 full days of unlimited high-speed Starlink connection for homes, businesses, and institutions.',
    '["30 Days Unlimited High-Speed Internet", "Super-fast Starlink download & upload rates", "Connect multiple phones, laptops & smart TVs", "Perfect for hostels, families, and offices", "Priority local engineer support"]'::jsonb,
    true
)
ON CONFLICT (id) DO NOTHING;

-- 5.4 Insert Hardware Products
INSERT INTO products (id, name, category, price_ghs, description, in_stock, stock_count, image, specs, featured)
VALUES
(
    'prod-ubiquiti-u6-pro',
    'Ubiquiti UniFi 6 Pro Access Point (U6-Pro)',
    'Switches & Access Points',
    1550.00,
    'High-performance ceiling-mounted Wi-Fi 6 access point delivering up to 5.3 Gbps aggregate throughput over 5 GHz and 2.4 GHz bands.',
    true,
    14,
    'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    '["Dual-band Wi-Fi 6 (802.11ax)", "300+ concurrent client capacity", "Gigabit RJ45 PoE port", "Weatherproof IP54 casing"]'::jsonb,
    true
),
(
    'prod-mikrotik-hex',
    'MikroTik hEX RB750Gr3 Gigabit Router',
    'Routers & Gateways',
    720.00,
    'Compact 5-port Gigabit Ethernet router with dual-core 880MHz CPU, 256MB RAM, and full RouterOS v7 features.',
    true,
    22,
    'https://images.unsplash.com/photo-1606904825846-647eb07f5be2?auto=format&fit=crop&w=800&q=80',
    '["5x Gigabit Ethernet ports", "Dual-core 880 MHz processor", "Hardware IPsec encryption (~470 Mbps)", "MicroSD slot for Dude server"]'::jsonb,
    true
),
(
    'prod-cisco-cbs250',
    'Cisco Business 250 Series 24-Port Smart PoE Switch',
    'Switches & Access Points',
    3100.00,
    'Managed 24-Port Gigabit Ethernet Switch with 195W PoE+ power budget and 4x 1G SFP uplinks.',
    true,
    8,
    'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
    '["24 Gigabit PoE+ ports (195W budget)", "4x Gigabit SFP uplinks", "Intuitive Cisco Business Dashboard", "Layer 3 static routing & QoS"]'::jsonb,
    true
),
(
    'prod-hikvision-4k-kit',
    'Hikvision 4K Ultra-HD ColorVu IP Camera Kit (4 Cam + NVR)',
    'CCTV & Security',
    3850.00,
    'Complete commercial surveillance package with 4 weatherproof 4K cameras with 24/7 color night vision, 4-channel PoE NVR, and 2TB hard drive.',
    true,
    6,
    'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=800&q=80',
    '["4x 8MP 4K ColorVu IP cameras", "24/7 Full Color in total darkness", "4-Channel PoE NVR with 2TB HDD", "Hik-Connect smartphone viewing app"]'::jsonb,
    true
)
ON CONFLICT (id) DO NOTHING;

-- 5.5 Insert FAQs
INSERT INTO faqs (id, question, answer, category, sort_order)
VALUES
(
    'faq-1',
    'Which areas in Ghana are currently covered by Kaskab Technologies?',
    'We provide comprehensive high-speed fiber, wireless, and Starlink coverage across Accra Burma Camp, Kotokrom, Greater Accra, and deliver dedicated enterprise links and installations anywhere in Ghana.',
    'Internet',
    1
),
(
    'faq-2',
    'How long does a new internet installation take once requested?',
    'Standard residential and institutional installations in covered zones are typically completed within 24 to 48 hours following survey and confirmation. Emergency installations can often be scheduled on the same day.',
    'Billing & Setup',
    2
),
(
    'faq-3',
    'What packages are available on your official flyer?',
    'Our flyer offers 5 budget-friendly Starlink plans: Weekly 3GB for GH₵ 5.00, Daily Unlimited (24 Hrs) for GH₵ 10.00, Weekly 10GB for GH₵ 30.00, Weekly Unlimited (7 Days) for GH₵ 30.00, and Monthly Unlimited (30 Days) for GH₵ 150.00.',
    'Internet',
    3
),
(
    'faq-4',
    'What payment methods do you accept in Ghana?',
    'We accept all major Ghanaian payment options including Mobile Money (MTN MoMo, Telecel Cash, AT Money), direct bank transfers, and corporate cheques. Invoices are generated transparently in Ghanaian Cedi (GHS).',
    'Billing & Setup',
    4
)
ON CONFLICT (id) DO NOTHING;

-- 5.6 Insert Sample Testimonials
INSERT INTO testimonials (id, client_name, role, company, location, comment, rating, verified)
VALUES
(
    'test-1',
    'Kwame Mensah',
    'Operations Director',
    'Apex Logistics & Freight Hub',
    'Tema Harbor Industrial Area, Ghana',
    'Kaskab Technologies transformed our facility connectivity with their Starlink and UniFi mesh setup. Our operations have run at 99.9% uptime without a hitch.',
    5,
    true
),
(
    'test-2',
    'Dr. Evelyn Boateng',
    'Head of ICT & Academics',
    'Heritage International Academy',
    'East Legon, Accra',
    'Supplying reliable internet to over 400 students seemed impossible until Kaskab came in. Their Starlink setup never buffers during digital exams.',
    5,
    true
)
ON CONFLICT (id) DO NOTHING;

-- ============================================================================
-- 6. VERIFICATION QUERY
-- ============================================================================
SELECT 'website_settings' AS table_name, count(*) AS total_rows FROM website_settings
UNION ALL SELECT 'services', count(*) FROM services
UNION ALL SELECT 'internet_packages', count(*) FROM internet_packages
UNION ALL SELECT 'products', count(*) FROM products
UNION ALL SELECT 'faqs', count(*) FROM faqs
UNION ALL SELECT 'testimonials', count(*) FROM testimonials;
