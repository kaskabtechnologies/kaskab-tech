import {
  Service,
  InternetPackage,
  Product,
  BlogPost,
  Testimonial,
  FAQItem,
  WebsiteSettings,
  Enquiry
} from '../types';

export function cleanId(id: string | undefined, prefix: string): string {
  if (!id || id.startsWith('new-')) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
  }
  return id;
}

export function mapServiceFromSupa(s: any): Service {
  return {
    id: s.id,
    title: s.title,
    slug: s.slug,
    shortDescription: s.short_description,
    fullDescription: s.full_description,
    icon: s.icon || 'Wifi',
    category: s.category,
    features: Array.isArray(s.features) ? s.features : [],
    order: Number(s.sort_order ?? 1),
    published: s.published !== false
  };
}

export function mapServiceToSupa(s: Service) {
  return {
    id: s.id,
    title: s.title,
    slug: s.slug || s.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    short_description: s.shortDescription || s.title,
    full_description: s.fullDescription || s.shortDescription || s.title,
    icon: s.icon || 'Wifi',
    category: s.category || 'Internet & Networking',
    features: Array.isArray(s.features) ? s.features : [],
    sort_order: Number(s.order ?? 1),
    published: s.published !== false,
    updated_at: new Date().toISOString()
  };
}

export function mapPackageFromSupa(p: any): InternetPackage {
  return {
    id: p.id,
    name: p.name,
    tier: p.tier || 'Daily & Weekly',
    speed: Number(p.speed ?? 100),
    speedUnit: p.speed_unit || 'Mbps',
    dataAllowance: p.data_allowance || 'Unlimited',
    priceGHS: Number(p.price_ghs ?? 0),
    billingCycle: p.billing_cycle || 'weekly',
    duration: p.duration || p.billing_cycle || '1 Week',
    installationFeeGHS: Number(p.installation_fee_ghs ?? 0),
    popular: !!p.popular,
    coverage: p.coverage || 'Accra Burma Camp, Kotokrom & Starlink Service Zones',
    description: p.description || '',
    features: Array.isArray(p.features) ? p.features : [],
    published: p.published !== false
  };
}

function safeNum(val: any, fallback: number): number {
  if (val === '' || val === null || val === undefined) return fallback;
  const n = Number(val);
  return Number.isFinite(n) ? n : fallback;
}

export function mapPackageToSupa(pkg: InternetPackage) {
  const name = (pkg.name || 'New Internet Package').trim() || 'New Internet Package';
  const duration = (pkg.duration || pkg.billingCycle || '1 Week').toString().trim() || '1 Week';
  const dataAllowance = (pkg.dataAllowance || 'Unlimited Data (No Cap)').toString().trim() || 'Unlimited Data (No Cap)';
  return {
    id: pkg.id,
    name,
    tier: (pkg.tier || 'Daily & Weekly').toString(),
    speed: safeNum(pkg.speed, 100),
    speed_unit: (pkg.speedUnit || 'Mbps').toString(),
    data_allowance: dataAllowance,
    price_ghs: safeNum(pkg.priceGHS, 0),
    billing_cycle: (pkg.billingCycle || 'weekly').toString(),
    duration,
    installation_fee_ghs: safeNum(pkg.installationFeeGHS, 0),
    popular: !!pkg.popular,
    coverage: (pkg.coverage || 'Accra Burma Camp, Kotokrom & Starlink Service Zones').toString(),
    description: (pkg.description || `${name} powered by Kaskab Technologies.`).toString(),
    features:
      Array.isArray(pkg.features) && pkg.features.length > 0
        ? pkg.features
        : [
            dataAllowance,
            `Valid for ${duration}`,
            '24/7 Support'
          ],
    published: pkg.published !== false,
    updated_at: new Date().toISOString()
  };
}

export function mapProductFromSupa(pr: any): Product {
  return {
    id: pr.id,
    name: pr.name,
    category: pr.category,
    priceGHS: Number(pr.price_ghs ?? 0),
    description: pr.description || '',
    inStock: pr.in_stock !== false,
    stockCount: Number(pr.stock_count ?? 0),
    image: pr.image || '',
    specs: Array.isArray(pr.specs) ? pr.specs : [],
    featured: !!pr.featured
  };
}

export function mapProductToSupa(pr: Product) {
  return {
    id: pr.id,
    name: pr.name,
    category: pr.category || 'Routers & Gateways',
    price_ghs: Number(pr.priceGHS ?? 0),
    description: pr.description || pr.name,
    in_stock: pr.inStock !== false,
    stock_count: Number(pr.stockCount ?? 0),
    image:
      pr.image ||
      'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    specs: Array.isArray(pr.specs) ? pr.specs : [],
    featured: !!pr.featured,
    updated_at: new Date().toISOString()
  };
}

export function mapBlogFromSupa(b: any): BlogPost {
  return {
    id: b.id,
    title: b.title,
    slug: b.slug,
    summary: b.summary,
    content: b.content,
    category: b.category || 'Technology',
    author: b.author || 'Kaskab Team',
    date: b.published_date || '',
    readTime: b.read_time || '4 min read',
    image: b.image || '',
    published: b.published !== false
  };
}

export function mapBlogToSupa(b: BlogPost) {
  return {
    id: b.id,
    title: b.title,
    slug: b.slug || b.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    summary: b.summary || '',
    content: b.content || '',
    category: b.category || 'Technology',
    author: b.author || 'Kaskab Team',
    published_date:
      b.date ||
      new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    read_time: b.readTime || '4 min read',
    image:
      b.image ||
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
    published: b.published !== false,
    updated_at: new Date().toISOString()
  };
}

export function mapTestimonialFromSupa(t: any): Testimonial {
  return {
    id: t.id,
    clientName: t.client_name,
    role: t.role,
    company: t.company,
    location: t.location,
    comment: t.comment,
    rating: Number(t.rating ?? 5),
    avatar: t.avatar,
    verified: t.verified !== false
  };
}

export function mapTestimonialToSupa(t: Testimonial) {
  return {
    id: t.id,
    client_name: t.clientName,
    role: t.role || 'Client',
    company: t.company || '',
    location: t.location || 'Ghana',
    comment: t.comment,
    rating: Number(t.rating ?? 5),
    avatar: t.avatar || null,
    verified: t.verified !== false
  };
}

export function mapFaqFromSupa(f: any): FAQItem {
  return {
    id: f.id,
    question: f.question,
    answer: f.answer,
    category: f.category,
    order: Number(f.sort_order ?? 1)
  };
}

export function mapFaqToSupa(f: FAQItem) {
  return {
    id: f.id,
    question: f.question,
    answer: f.answer,
    category: f.category || 'Internet',
    sort_order: Number(f.order ?? 1)
  };
}

export function mapSettingsFromSupa(s: any, fallback: WebsiteSettings): WebsiteSettings {
  return {
    ...fallback,
    companyName: s.company_name || fallback.companyName,
    tagline: s.tagline || fallback.tagline,
    subheadline: s.subheadline || fallback.subheadline,
    email: s.email || fallback.email,
    phone: s.phone || fallback.phone,
    whatsapp: s.whatsapp || fallback.whatsapp,
    address: s.address || fallback.address,
    coverageAreas: s.coverage_areas || fallback.coverageAreas,
    businessHours: s.business_hours || fallback.businessHours,
    currency: s.currency || fallback.currency,
    currencySymbol: s.currency_symbol || fallback.currencySymbol,
    logoUrl: s.logo_url || fallback.logoUrl,
    heroStats: s.hero_stats || fallback.heroStats,
    announcementBar: s.announcement_bar || fallback.announcementBar,
    showAnnouncement: s.show_announcement ?? fallback.showAnnouncement,
    seoTitle: s.seo_title || fallback.seoTitle,
    seoDescription: s.seo_description || fallback.seoDescription,
    seoKeywords: s.seo_keywords || fallback.seoKeywords,
    aboutIntro: s.about_intro || fallback.aboutIntro,
    mission: s.mission || fallback.mission,
    vision: s.vision || fallback.vision,
    coreValues: s.core_values || fallback.coreValues
  };
}

export function mapSettingsToSupa(s: WebsiteSettings) {
  return {
    id: 'primary_settings',
    company_name: s.companyName,
    tagline: s.tagline,
    subheadline: s.subheadline,
    email: s.email,
    phone: s.phone,
    whatsapp: s.whatsapp,
    address: s.address,
    coverage_areas: s.coverageAreas,
    business_hours: s.businessHours,
    currency: s.currency,
    currency_symbol: s.currencySymbol,
    logo_url: s.logoUrl,
    hero_stats: s.heroStats,
    announcement_bar: s.announcementBar,
    show_announcement: s.showAnnouncement,
    seo_title: s.seoTitle,
    seo_description: s.seoDescription,
    seo_keywords: s.seoKeywords,
    about_intro: s.aboutIntro,
    mission: s.mission,
    vision: s.vision,
    core_values: s.coreValues,
    updated_at: new Date().toISOString()
  };
}

export function mapEnquiryFromSupa(e: any): Enquiry {
  return {
    id: e.id,
    name: e.name,
    email: e.email,
    phone: e.phone,
    location: e.location || '',
    serviceId: e.service_id || '',
    packageName: e.package_name || '',
    subject: e.subject || 'General Enquiry',
    message: e.message,
    urgency: e.urgency || 'Standard',
    status: e.status || 'new',
    notes: e.notes || '',
    createdAt: e.created_at || new Date().toISOString()
  };
}
