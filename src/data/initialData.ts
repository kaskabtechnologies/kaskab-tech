import { AppDatabase } from '../types';

export const initialDatabase: AppDatabase = {
  settings: {
    companyName: 'Kaskab Technologies',
    tagline: 'Connecting You to a Smarter Digital Future.',
    subheadline: 'Reliable Internet Access. Innovative IT Solutions. Technology That Moves Your Business Forward.',
    email: 'kaskabtechnologies@gmail.com',
    phone: '+233243019935',
    whatsapp: '+233243019935',
    address: 'Accra Burma Camp & Kotokrom, Ghana',
    coverageAreas: [
      'Accra Burma Camp (Main Hub & Operations)',
      'Kotokrom Community (Open Soon & Active Rollout)',
      'Schools, Universities, Hostels & Healthcare Facilities',
      'Greater Accra & Regional Hubs Across Ghana'
    ],
    businessHours: 'Monday – Saturday: 8:00 AM – 6:00 PM | 24/7 Starlink NOC Support',
    currency: 'GHS',
    currencySymbol: 'GH₵',
    logoUrl: '/assets/aistudio/WhatsApp_Image_2026-09-12_at_02.44.50LOGO_bcc04fcc.jpeg',
    heroStats: [
      { label: 'Uptime Reliability SLA', value: '99.9%' },
      { label: 'Avg Field Response Time', value: '< 2 Hours' },
      { label: 'Fiber Speed Capability', value: 'Up to 1 Gbps' },
      { label: 'Active Business & Home Clients', value: '350+' }
    ],
    announcementBar: '⚡ Fast-track your connectivity: High-speed fiber & business networking installations available across Ghana this week. Call +233243019935',
    showAnnouncement: true,
    seoTitle: 'Kaskab Technologies | High-Speed Internet & Professional IT Solutions Ghana',
    seoDescription: 'Kaskab Technologies provides reliable internet access, business networking, IT maintenance, CCTV, and customized tech solutions across Ghana. Get a free quote today.',
    seoKeywords: 'internet service provider in Ghana, fiber internet Accra, IT support Ghana, business networking, CCTV installation Ghana, computer sales Accra',
    aboutIntro: 'Kaskab Technologies is a premier Ghanaian technology company established to eliminate connectivity barriers and empower businesses, institutions, and households with world-class digital infrastructure. Headquartered in Accra, we specialize in high-uptime internet connectivity, enterprise network architecture, proactive IT maintenance, and modern digital transformations.',
    mission: 'To deliver uncompromising, high-speed internet connectivity and intelligent IT solutions that drive operational excellence, foster digital inclusion, and accelerate economic growth across Ghana.',
    vision: 'To be Ghana’s most trusted and innovative technology partner, renowned for unyielding network dependability, rapid customer support, and transformative digital solutions.',
    coreValues: [
      { title: 'Dependability First', desc: 'We build networks with redundant links and enterprise-grade hardware to ensure seamless, always-on connectivity.' },
      { title: 'Rapid Local Support', desc: 'Our certified engineers and field support technicians in Ghana respond swiftly to prevent or eliminate downtime.' },
      { title: 'Integrity & Transparency', desc: 'No hidden caps, transparent pricing in Ghanaian Cedi (GHS), and honest technical guidance.' },
      { title: 'Continuous Innovation', desc: 'We deploy the latest Wi-Fi 6/7, fiber-optic distribution, and cloud solutions suited for the modern African digital economy.' }
    ]
  },
  services: [
    {
      id: 'srv-internet-access',
      title: 'Internet Access and Connectivity',
      slug: 'internet-access-connectivity',
      shortDescription: 'High-speed, dedicated fiber-optic and wireless broadband for residential homes, offices, commercial complexes, and educational institutions.',
      fullDescription: 'Experience true uninterrupted connectivity engineered for mission-critical video conferencing, heavy cloud uploads, real-time streaming, and uninterrupted daily operations. Our internet service features low latency, local peering in Ghana, and symmetrical high-speed fiber pipelines with proactive monitoring.',
      icon: 'Wifi',
      category: 'Internet & Networking',
      features: [
        'Dedicated and shared high-speed fiber optic connections',
        'High-capacity point-to-point wireless for remote & industrial sites',
        'Guaranteed low-latency routing for international & local traffic',
        '24/7 proactive bandwidth monitoring and automatic failover options'
      ],
      order: 1,
      published: true
    },
    {
      id: 'srv-business-networking',
      title: 'Business Networking',
      slug: 'business-networking',
      shortDescription: 'Enterprise LAN, high-density Wi-Fi design, secure multi-branch VPNs, structured cabling, and zero-dead-zone wireless architectures.',
      fullDescription: 'From startup offices to multi-story corporate headquarters and campuses, Kaskab Technologies designs, deploys, and maintains high-performance local area networks. We eliminate packet loss, optimize traffic with smart VLANs, and ensure seamless roaming across all work areas.',
      icon: 'Network',
      category: 'Internet & Networking',
      features: [
        'Structured Cat6/Cat6A & fiber optic backbone cabling',
        'Mesh Wi-Fi and high-density enterprise access point deployment',
        'VLAN segmentation for staff, guests, VoIP, and IoT security',
        'Multi-site inter-branch secure VPN tunnels and SD-WAN'
      ],
      order: 2,
      published: true
    },
    {
      id: 'srv-it-support',
      title: 'IT Support and Maintenance',
      slug: 'it-support-maintenance',
      shortDescription: 'Proactive troubleshooting, computer repair, scheduled hardware servicing, operating system optimization, and SLA-backed helpdesk.',
      fullDescription: 'Never let IT breakdowns derail your business productivity. Our IT Support agreements provide Ghanaian businesses with dedicated on-call and on-site engineering. We resolve software crashes, driver conflicts, printer networking, operating system updates, and equipment cleanups.',
      icon: 'Wrench',
      category: 'Hardware & Infrastructure',
      features: [
        'On-site emergency technician dispatch and remote helpdesk',
        'Preventive quarterly maintenance and dust/thermal cleaning',
        'OS installation, security patch audits, and malware elimination',
        'Comprehensive service level agreements (SLAs) with fast turnarounds'
      ],
      order: 3,
      published: true
    },
    {
      id: 'srv-computer-sales',
      title: 'Computer Sales and Accessories',
      slug: 'computer-sales-accessories',
      shortDescription: 'Certified laptops, commercial workstations, enterprise servers, switches, routers, UPS backups, and verified IT accessories.',
      fullDescription: 'We supply genuine, warrantied technology hardware suited for professional productivity. From rugged Dell, HP, and Lenovo work computers to enterprise networking gear from Ubiquiti, MikroTik, and Cisco, we deliver tested equipment at competitive Ghanaian Cedi rates.',
      icon: 'Monitor',
      category: 'Hardware & Infrastructure',
      features: [
        'Genuine business laptops, desktop towers, and all-in-one PCs',
        'Commercial routers, PoE switches, and wireless access points',
        'Uninterruptible Power Supply (UPS) and voltage regulators',
        'Official manufacturer warranties and pre-delivery stress testing'
      ],
      order: 4,
      published: true
    },
    {
      id: 'srv-web-design',
      title: 'Website Design and Development',
      slug: 'website-design-development',
      shortDescription: 'Custom, blazing-fast, mobile-first business websites, e-commerce storefronts, portal solutions, and ongoing content maintenance.',
      fullDescription: 'Elevate your brand with a modern web presence that converts visitors into paying customers. We build responsive, accessible, search-engine-optimized websites with integrated WhatsApp ordering, Ghanaian payment gateways (Paystack, Hubtel), and self-service admin dashboards.',
      icon: 'Globe',
      category: 'Digital & Software',
      features: [
        'Responsive mobile-first UI/UX tailored for corporate credibility',
        'Integrated WhatsApp chat, quote calculators, and lead capture forms',
        'Local SEO configuration for Google Maps & Ghanaian search presence',
        'Fast page load speeds, SSL certificates, and secure cloud hosting'
      ],
      order: 5,
      published: true
    },
    {
      id: 'srv-software-solutions',
      title: 'Software and IT Solutions',
      slug: 'software-it-solutions',
      shortDescription: 'Custom software implementations, ERP/inventory management, digital point-of-sale (POS), and automated workflow consulting.',
      fullDescription: 'Digitize your daily operations to cut manual waste and improve revenue oversight. We configure, customize, and deploy business management tools including accounting software, retail POS, school management systems, and client database software tailored to Ghanaian workflows.',
      icon: 'Layers',
      category: 'Digital & Software',
      features: [
        'Business process automation and digital workflow analysis',
        'Point of Sale (POS) and inventory tracking installations',
        'Google Workspace & Microsoft 365 migration and licensing',
        'Database design, custom reporting, and user role management'
      ],
      order: 6,
      published: true
    },
    {
      id: 'srv-cctv-security',
      title: 'CCTV and Security Systems',
      slug: 'cctv-security-systems',
      shortDescription: 'High-definition IP surveillance cameras, smart motion detection, remote smartphone viewing, NVR storage, and access control.',
      fullDescription: 'Protect your premises, inventory, and staff 24/7 with crystal-clear security cameras. We install indoor and weatherproof outdoor CCTV solutions with infrared night vision, audio recording, license plate capture, and remote live smartphone streaming from anywhere in the world.',
      icon: 'ShieldCheck',
      category: 'Security & Cloud',
      features: [
        '4K & 1080p full-color day/night vision IP and analog cameras',
        'Remote mobile phone viewing via secure encrypted apps',
        'Network Video Recorder (NVR) setup with redundant hard drive backups',
        'Biometric access control, electronic door strikes, and time attendance'
      ],
      order: 7,
      published: true
    },
    {
      id: 'srv-server-cloud',
      title: 'Server and Cloud Solutions',
      slug: 'server-cloud-solutions',
      shortDescription: 'On-premise server deployment, automated cloud backups, disaster recovery, virtualization, and enterprise file sharing.',
      fullDescription: 'Secure your corporate data against hardware crashes, accidental deletion, ransomware, and power fluctuations. We build hybrid and cloud storage architectures with automated offsite synchronization and rapid bare-metal recovery protocols.',
      icon: 'Server',
      category: 'Security & Cloud',
      features: [
        'Windows Server & Linux distribution setup and active directory',
        'Automated scheduled offsite cloud backups to encrypted repositories',
        'Network Attached Storage (NAS) centralized file collaboration',
        'Disaster recovery planning and business continuity testing'
      ],
      order: 8,
      published: true
    },
    {
      id: 'srv-network-installation',
      title: 'Network Installation and Configuration',
      slug: 'network-installation-configuration',
      shortDescription: 'Router programming, firewall hardening, wireless bridge links, server rack terminations, and bandwidth shaping.',
      fullDescription: 'Ensure every packet on your network travels with maximum security and zero friction. We configure Mikrotik, Cisco, Fortinet, and Ubiquiti gateways with custom QoS rules that prioritize video calls and accounting systems over leisure downloads.',
      icon: 'Cpu',
      category: 'Internet & Networking',
      features: [
        'Precision server rack cable management and patch panel labeling',
        'Bandwidth management and Quality of Service (QoS) rule enforcement',
        'Firewall configuration and unauthorized device blocking',
        'Long-range point-to-point wireless bridges for multi-building facilities'
      ],
      order: 9,
      published: true
    },
    {
      id: 'srv-custom-solutions',
      title: 'Customized Technology Solutions',
      slug: 'customized-technology-solutions',
      shortDescription: 'Tailored technology integrations, smart office automation, campus connectivity, and unique technical advisory services.',
      fullDescription: 'Every enterprise has distinctive hurdles. Whether you need a solar-powered wireless relay station, a secured boardroom video-conferencing setup, or an integrated hotel Wi-Fi billing voucher portal, our engineers engineer customized solutions to match your exact budget and vision.',
      icon: 'Sparkles',
      category: 'Hardware & Infrastructure',
      features: [
        'Turnkey smart office and conference room audiovisual integrations',
        'Hospitality Wi-Fi voucher systems and captive portal management',
        'Solar and battery backup integration for off-grid tech deployment',
        'Technical feasibility studies, IT audits, and compliance reviews'
      ],
      order: 10,
      published: true
    }
  ],
  packages: [
    {
      id: 'pkg-weekly-3gb',
      name: 'Weekly Bundle (3GB)',
      tier: 'Daily & Weekly',
      speed: 100,
      speedUnit: 'Mbps',
      dataAllowance: '3 GB Data Allowance',
      priceGHS: 5,
      billingCycle: 'weekly',
      duration: '1 Week',
      installationFeeGHS: 0,
      popular: false,
      coverage: 'Accra Burma Camp, Kotokrom & Starlink Service Zones',
      description: 'Super affordable 1-week data bundle for smartphones, social browsing, WhatsApp, and school research.',
      features: [
        '3 GB High-Speed Data Allowance',
        'Valid for 1 Week (7 Days)',
        'High-Speed Starlink Backbone',
        'Fast video & voice calls',
        'Instant voucher / login activation'
      ],
      published: true
    },
    {
      id: 'pkg-daily-unlimited',
      name: 'Daily Unlimited (24 Hours)',
      tier: 'Daily & Weekly',
      speed: 150,
      speedUnit: 'Mbps',
      dataAllowance: '100% Unlimited (No Cap)',
      priceGHS: 10,
      billingCycle: 'daily',
      duration: '24 Hours',
      installationFeeGHS: 0,
      popular: false,
      coverage: 'Accra Burma Camp, Kotokrom & Starlink Service Zones',
      description: '24 hours of non-stop unlimited high-speed internet. Ideal for downloads, updates, and online study days.',
      features: [
        'Unlimited Data for 24 Continuous Hours',
        'Zero throttling or data deductions',
        'High-speed Starlink low-latency pipe',
        'Seamless multi-device connectivity',
        '24/7 network uptime'
      ],
      published: true
    },
    {
      id: 'pkg-weekly-10gb',
      name: 'Weekly Bundle (10GB)',
      tier: 'Daily & Weekly',
      speed: 150,
      speedUnit: 'Mbps',
      dataAllowance: '10 GB Data Allowance',
      priceGHS: 30,
      billingCycle: 'weekly',
      duration: '1 Week',
      installationFeeGHS: 0,
      popular: false,
      coverage: 'Accra Burma Camp, Kotokrom & Starlink Service Zones',
      description: 'Generous 10GB data bundle valid for 7 days. Perfect for heavy mobile users and laptop assignments.',
      features: [
        '10 GB High-Speed Data Allowance',
        'Valid for 1 Week (7 Days)',
        'Low ping for zoom meetings and exams',
        'Starlink satellite connectivity',
        'Stable and reliable connection'
      ],
      published: true
    },
    {
      id: 'pkg-weekly-unlimited',
      name: 'Weekly Unlimited (7 Days)',
      tier: 'Daily & Weekly',
      speed: 150,
      speedUnit: 'Mbps',
      dataAllowance: '100% Unlimited (No Cap)',
      priceGHS: 30,
      billingCycle: 'weekly',
      duration: '7 Days',
      installationFeeGHS: 0,
      popular: false,
      coverage: 'Accra Burma Camp, Kotokrom & Starlink Service Zones',
      description: '7 days of completely unlimited Starlink internet. Excellent choice for hostel students and remote workers.',
      features: [
        '7 Full Days Unlimited High-Speed Data',
        'Zero data limits – download and stream freely',
        'Starlink high-speed satellite network',
        'Ideal for hostels, homes, and study pods',
        '24/7 technical assistance'
      ],
      published: true
    },
    {
      id: 'pkg-monthly-unlimited',
      name: 'Monthly Unlimited (30 Days)',
      tier: 'Monthly Unlimited',
      speed: 220,
      speedUnit: 'Mbps',
      dataAllowance: '100% Unlimited True Starlink',
      priceGHS: 150,
      billingCycle: 'monthly',
      duration: '30 Days',
      installationFeeGHS: 0,
      popular: true,
      coverage: 'Accra Burma Camp, Kotokrom & Starlink Service Zones',
      description: 'Our flagship monthly plan from the flyer! 30 full days of unlimited high-speed Starlink connection for homes, businesses, and institutions.',
      features: [
        '30 Days Unlimited High-Speed Internet',
        'Super-fast Starlink download & upload rates',
        'Connect multiple phones, laptops & smart TVs',
        'Perfect for hostels, families, and offices',
        'Priority local engineer support'
      ],
      published: true
    }
  ],
  products: [
    {
      id: 'prod-ubiquiti-u6-pro',
      name: 'Ubiquiti UniFi 6 Pro Access Point (U6-Pro)',
      category: 'Switches & Access Points',
      priceGHS: 1550,
      description: 'High-performance ceiling-mounted Wi-Fi 6 access point delivering up to 5.3 Gbps aggregate throughput over 5 GHz and 2.4 GHz bands. Ideal for high-density offices and luxury homes.',
      inStock: true,
      stockCount: 14,
      image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
      specs: ['Dual-band Wi-Fi 6 (802.11ax)', '300+ concurrent client capacity', 'Gigabit RJ45 PoE port', 'Weatherproof IP54 casing'],
      featured: true
    },
    {
      id: 'prod-mikrotik-hex',
      name: 'MikroTik hEX RB750Gr3 Gigabit Router',
      category: 'Routers & Gateways',
      priceGHS: 720,
      description: 'Compact 5-port Gigabit Ethernet router for locations where wireless is not required. Powerful dual core 880MHz CPU, 256MB RAM, and full RouterOS v7 features.',
      inStock: true,
      stockCount: 22,
      image: 'https://images.unsplash.com/photo-1606904825846-647eb07f5be2?auto=format&fit=crop&w=800&q=80',
      specs: ['5x 10/100/1000 Gigabit ports', 'Dual-core 880 MHz processor', 'Hardware IPsec encryption (~470 Mbps)', 'MicroSD slot for Dude server'],
      featured: true
    },
    {
      id: 'prod-cisco-cbs250',
      name: 'Cisco Business 250 Series 24-Port Smart PoE Switch',
      category: 'Switches & Access Points',
      priceGHS: 3100,
      description: 'Managed 24-Port Gigabit Ethernet Switch with 195W PoE+ power budget and 4x 1G SFP uplinks. Ideal for powering IP cameras, phones, and wireless APs.',
      inStock: true,
      stockCount: 8,
      image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
      specs: ['24 Gigabit PoE+ ports (195W budget)', '4x Gigabit SFP uplinks', 'Intuitive Cisco Business Dashboard', 'Layer 3 static routing & QoS'],
      featured: true
    },
    {
      id: 'prod-hikvision-4k-kit',
      name: 'Hikvision 4K Ultra-HD ColorVu IP Camera Kit (4 Cam + NVR)',
      category: 'CCTV & Security',
      priceGHS: 3850,
      description: 'Complete commercial surveillance package with 4 weatherproof 4K bullet/dome cameras with 24/7 color night vision, 4-channel PoE NVR, and 2TB surveillance hard drive.',
      inStock: true,
      stockCount: 6,
      image: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=800&q=80',
      specs: ['4x 8MP 4K ColorVu IP cameras', '24/7 Full Color in total darkness', '4-Channel PoE NVR with 2TB HDD', 'Hik-Connect smartphone live viewing app'],
      featured: true
    },
    {
      id: 'prod-cat6-cable-roll',
      name: 'D-Link Cat6 UTP 305m Pure Copper Cable Box',
      category: 'Cabling & Accessories',
      priceGHS: 890,
      description: 'Professional grade 23 AWG solid bare copper 4-pair unshielded twisted pair cable roll (305 meters / 1000 ft). Rated for Gigabit and 10-Gigabit short distance networking.',
      inStock: true,
      stockCount: 35,
      image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
      specs: ['100% Solid Annealed Bare Copper', '305m (1,000 ft) pull-box packaging', 'TIA/EIA 568-C.2 standard compliant', 'Low smoke zero halogen jacket'],
      featured: false
    },
    {
      id: 'prod-apc-ups-1500va',
      name: 'APC Smart-UPS 1500VA LCD 230V with SmartConnect',
      category: 'Power & UPS',
      priceGHS: 4400,
      description: 'Intelligent and efficient network power protection from entry level to scaleable runtime. Protects servers, switches, and network storage from Ghanaian power grid fluctuations.',
      inStock: true,
      stockCount: 9,
      image: 'https://images.unsplash.com/photo-1588508065123-287b28e013da?auto=format&fit=crop&w=800&q=80',
      specs: ['1500VA / 1000W true sine wave output', 'Automatic Voltage Regulation (AVR)', 'Cloud-enabled SmartConnect remote monitoring', '8x IEC 320 C13 battery backup outlets'],
      featured: true
    }
  ],
  blogs: [
    {
      id: 'blog-sme-fiber-ghana',
      title: 'Why Reliable Fiber Internet is the Engine of Modern Ghanaian SMEs',
      slug: 'why-reliable-fiber-internet-is-engine-of-ghanaian-smes',
      summary: 'From real-time Mobile Money reconciliations to continuous Zoom conferences with international partners, discover how Ghanaian enterprises eliminate downtime costs.',
      content: 'In today’s fast-moving Ghanaian commercial sphere, internet downtime is not simply an inconvenience—it is direct revenue loss. When an office network fails during peak business hours, POS terminals drop, client emails halt, and video sales calls stutter. This comprehensive guide outlines the difference between shared consumer bandwidth and dedicated business fiber, showing how Kaskab Technologies engineered low-latency local routing right here in Ghana to give our corporate clients an unfair productivity advantage.',
      category: 'Business Connectivity',
      author: 'Kaskab Engineering Team',
      date: 'October 15, 2026',
      readTime: '4 min read',
      image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
      published: true
    },
    {
      id: 'blog-wifi-dead-zones-office',
      title: 'How to Eliminate Office Wi-Fi Dead Zones and Signal Drops for Good',
      slug: 'how-to-eliminate-office-wifi-dead-zones',
      summary: 'Struggling with weak signal in the boardroom or second floor? Learn how structured access point layout and Wi-Fi 6 roaming solve concrete wall interference.',
      content: 'Many commercial buildings and residential compounds across Accra and Kumasi feature solid concrete and reinforced masonry walls. While durable, these architectural structures severely attenuate 5GHz and 2.4GHz wireless radio waves. Attempting to blanket a 400-square-meter facility with a single domestic consumer router guarantees dead zones and frustration. In this article, our certified network engineers explain how high-density UniFi mesh systems, PoE structured cabling, and 802.11k/v/r fast roaming create a seamless blanket of high-speed coverage.',
      category: 'Networking Advice',
      author: 'Lead Infrastructure Specialist',
      date: 'September 28, 2026',
      readTime: '5 min read',
      image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
      published: true
    },
    {
      id: 'blog-cctv-business-security',
      title: 'Smart CCTV and Cloud Surveillance: Protecting Your Commercial Facility in Ghana',
      slug: 'smart-cctv-and-cloud-surveillance-ghana',
      summary: 'Modern security is more than just recording blurry tape. Discover how AI motion alerts, 24/7 full-color night sensors, and mobile monitoring keep your investments safe.',
      content: 'Commercial security in Ghana has evolved far beyond traditional low-resolution CCTV. Modern IP surveillance cameras now deliver full 4K color vision even in pitch-black warehouses, accompanied by AI-based human and vehicle perimeter detection. Imagine receiving an instant push notification on your smartphone if someone crosses your perimeter fence after 10 PM. Here is how Kaskab Technologies installs robust, tamper-proof security systems that withstand Ghanaian weather conditions.',
      category: 'Security & Surveillance',
      author: 'Security Systems Division',
      date: 'September 10, 2026',
      readTime: '6 min read',
      image: 'https://images.unsplash.com/photo-1557597774-9d273605dfa9?auto=format&fit=crop&w=800&q=80',
      published: true
    }
  ],
  testimonials: [
    {
      id: 'test-1',
      clientName: 'Kwame Mensah',
      role: 'Operations Director',
      company: 'Apex Logistics & Freight Hub',
      location: 'Tema Harbor Industrial Area, Ghana',
      comment: 'Kaskab Technologies transformed our facility connectivity. We used to suffer intermittent drops during port logistics processing. With their 120Mbps dedicated business link and UniFi mesh setup, our operations have run at 99.9% uptime for 8 straight months without a hitch.',
      rating: 5,
      verified: true
    },
    {
      id: 'test-2',
      clientName: 'Dr. Evelyn Boateng',
      role: 'Head of ICT & Academics',
      company: 'Heritage International Academy',
      location: 'East Legon, Accra',
      comment: 'Supplying reliable internet to over 400 students and our administrative staff seemed impossible until Kaskab came in. They installed structured cabling, configured bandwidth quotas, and provided high-speed fiber that never buffers during digital exams.',
      rating: 5,
      verified: true
    },
    {
      id: 'test-3',
      clientName: 'Alhassan Abubakar',
      role: 'Managing Partner',
      company: 'Prestige Advisory & Financial Services',
      location: 'Airport Residential, Accra',
      comment: 'Their IT support technicians are exceptional. Whenever we have a server setup or networking requirement, they arrive swiftly and resolve issues before they can impact our clients. Highly recommended technology partner in Ghana!',
      rating: 5,
      verified: true
    }
  ],
  faqs: [
    {
      id: 'faq-1',
      question: 'Which areas in Ghana are currently covered by Kaskab Technologies?',
      answer: 'We provide comprehensive high-speed fiber and wireless coverage across Greater Accra (including East Legon, Spintex, Airport City, Osu, Tema, Kasoa, Adenta, Achimota), Ashanti Region (Kumasi and tech hubs), Western Region (Takoradi), and provide dedicated enterprise point-to-point and VSAT links anywhere in Ghana.',
      category: 'Internet',
      order: 1
    },
    {
      id: 'faq-2',
      question: 'How long does a new internet installation take once requested?',
      answer: 'Standard residential and commercial fiber installations in covered zones are typically completed within 24 to 48 hours following site survey and confirmation. Emergency business installations can often be scheduled within the same day.',
      category: 'Billing & Setup',
      order: 2
    },
    {
      id: 'faq-3',
      question: 'Are your residential and business internet packages truly unlimited?',
      answer: 'Yes! Our residential and business packages feature unlimited data allowances without hidden fair-usage caps or artificial throttling. You get the speed you paid for all month long.',
      category: 'Internet',
      order: 3
    },
    {
      id: 'faq-4',
      question: 'What payment methods do you accept in Ghana?',
      answer: 'We accept all major Ghanaian payment options including Mobile Money (MTN MoMo, Telecel Cash, AT Money), direct bank transfers, and corporate cheques. Monthly invoices are generated transparently in Ghanaian Cedi (GHS).',
      category: 'Billing & Setup',
      order: 4
    },
    {
      id: 'faq-5',
      question: 'Do you offer monthly IT maintenance contracts for companies?',
      answer: 'Yes. We offer tailored Service Level Agreements (SLAs) for companies of all sizes. This includes scheduled preventive computer maintenance, 24/7 network monitoring, antivirus management, and rapid on-site technician dispatches in Accra and surrounding areas.',
      category: 'IT Support',
      order: 5
    },
    {
      id: 'faq-6',
      question: 'Can you set up CCTV cameras that I can view on my phone when traveling?',
      answer: 'Absolutely. All our CCTV installations feature secure remote streaming setup. You can view live high-definition video, playback recorded events, and receive push notifications on your iPhone or Android phone from anywhere in the world.',
      category: 'Networking',
      order: 6
    }
  ],
  enquiries: [
    {
      id: 'enq-sample-101',
      name: 'Michael Addo',
      email: 'm.addo@goldcoastcapital.com.gh',
      phone: '+233244123456',
      location: 'Airport Residential Area, Accra',
      serviceId: 'srv-business-networking',
      packageName: 'Kaskab Business Sprint (120 Mbps)',
      subject: 'New Office Network Installation & 120Mbps Fiber Quote',
      message: 'We are relocating 25 staff to a new commercial building in Airport Residential. We need complete Cat6 cabling, 4 access points, and dedicated business fiber internet.',
      urgency: 'Urgent',
      status: 'in_progress',
      notes: 'Site survey conducted on Monday. Quotation sent to Kwame for GHS 4,200 hardware + GHS 980/mo fiber.',
      createdAt: '2026-10-21T14:30:00.000Z'
    },
    {
      id: 'enq-sample-102',
      name: 'Abena Serwaa',
      email: 'abena.serwaa@gmail.com',
      phone: '+233501234567',
      location: 'East Legon, Accra',
      serviceId: 'srv-internet-access',
      packageName: 'Kaskab Home Pro Turbo (60 Mbps)',
      subject: 'Residential Fiber Installation Request',
      message: 'Interested in having your 60Mbps Home Turbo package installed at my residence in East Legon near American House.',
      urgency: 'Standard',
      status: 'new',
      notes: 'Customer confirmed fiber terminal is within 40m of gate.',
      createdAt: '2026-10-22T08:15:00.000Z'
    }
  ],
  activityLogs: [
    {
      id: 'log-1',
      action: 'System Initialized',
      details: 'Kaskab Technologies website and admin content management system deployed with default seed catalog.',
      timestamp: '2026-10-22T07:30:00.000Z',
      user: 'System'
    }
  ]
};
