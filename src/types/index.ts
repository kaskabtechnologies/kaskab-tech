export interface Service {
  id: string;
  title: string;
  slug: string;
  shortDescription: string;
  fullDescription: string;
  icon: string;
  category: 'Internet & Networking' | 'Hardware & Infrastructure' | 'Digital & Software' | 'Security & Cloud';
  features: string[];
  order: number;
  published: boolean;
}

export interface InternetPackage {
  id: string;
  name: string;
  tier: 'Daily & Weekly' | 'Monthly Unlimited' | 'Institutions & Business' | string;
  speed: number;
  speedUnit: 'Mbps' | 'Gbps';
  dataAllowance: string; // e.g. "3 GB (1 Week)", "Unlimited 24 Hours", "10 GB", "Unlimited (30 Days)"
  priceGHS: number;
  billingCycle: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'annual' | string;
  installationFeeGHS: number;
  duration?: string; // e.g. "1 Week", "24 Hours", "7 Days", "30 Days"
  popular?: boolean;
  coverage: string;
  description: string;
  features: string[];
  published: boolean;
}

export interface Product {
  id: string;
  name: string;
  category: 'Routers & Gateways' | 'Switches & Access Points' | 'CCTV & Security' | 'Cabling & Accessories' | 'Power & UPS';
  priceGHS: number;
  description: string;
  inStock: boolean;
  stockCount: number;
  image: string;
  specs: string[];
  featured?: boolean;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  summary: string;
  content: string;
  category: string;
  author: string;
  date: string;
  readTime: string;
  image: string;
  published: boolean;
}

export interface Testimonial {
  id: string;
  clientName: string;
  role: string;
  company: string;
  location: string;
  comment: string;
  rating: number;
  avatar?: string;
  verified: boolean;
}

export interface FAQItem {
  id: string;
  question: string;
  answer: string;
  category: 'Internet' | 'Networking' | 'IT Support' | 'Billing & Setup';
  order: number;
}

export interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  location?: string;
  serviceId?: string;
  packageName?: string;
  subject: string;
  message: string;
  urgency: 'Standard' | 'Urgent' | 'Emergency 24/7';
  status: 'new' | 'contacted' | 'in_progress' | 'closed';
  notes?: string;
  createdAt: string;
}

export interface HeroStat {
  label: string;
  value: string;
}

export interface WebsiteSettings {
  companyName: string;
  tagline: string;
  subheadline: string;
  email: string;
  phone: string;
  whatsapp: string;
  address: string;
  coverageAreas: string[];
  businessHours: string;
  currency: string;
  currencySymbol: string;
  logoUrl?: string;
  heroStats: HeroStat[];
  announcementBar: string;
  showAnnouncement: boolean;
  seoTitle: string;
  seoDescription: string;
  seoKeywords: string;
  aboutIntro: string;
  mission: string;
  vision: string;
  coreValues: { title: string; desc: string }[];
}

export interface ActivityLog {
  id: string;
  action: string;
  details: string;
  timestamp: string;
  user: string;
}

export interface AppDatabase {
  settings: WebsiteSettings;
  services: Service[];
  packages: InternetPackage[];
  products: Product[];
  blogs: BlogPost[];
  testimonials: Testimonial[];
  faqs: FAQItem[];
  enquiries: Enquiry[];
  activityLogs: ActivityLog[];
}
