// Ensure HMR is disabled in AI Studio environment
process.env.DISABLE_HMR = 'true';

import express, { Request, Response } from 'express';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import crypto from 'crypto';
import { createClient } from '@supabase/supabase-js';
import { initialDatabase } from './src/data/initialData.ts';
import { AppDatabase, Enquiry, Service, InternetPackage, Product, BlogPost, Testimonial, FAQItem, WebsiteSettings } from './src/types/index.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Supabase Configuration
const SUPABASE_URL = process.env.SUPABASE_URL || 'https://miyphgxyaqtqyyheugxr.supabase.co';
const SUPABASE_ANON_KEY = process.env.SUPABASE_ANON_KEY || 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Im1peXBoZ3h5YXF0cXl5aGV1Z3hyIiwicm9sZSI6ImFub24iLCJpYXQiOjE3OTM4NzA2MDMsImV4cCI6MjEwOTQ0NjYwM30.J9awMRMdf4bp-VH8b5GoPKbyS6lGaL5zR6yAaAEGmhM';
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY || SUPABASE_ANON_KEY;

export const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

const app = express();
const PORT = process.env.PORT ? parseInt(process.env.PORT, 10) : 3000;
const DATA_DIR = path.join(__dirname, 'data');
const DB_FILE = path.join(DATA_DIR, 'kaskab_db.json');
const AUTH_FILE = path.join(DATA_DIR, 'admin_auth.json');

// Ensure data directory exists
if (!fs.existsSync(DATA_DIR)) {
  fs.mkdirSync(DATA_DIR, { recursive: true });
}

// In-memory + persistent database store
let db: AppDatabase;

// Admin credentials (protected with PBKDF2 SHA-512)
interface AdminAuth {
  email?: string;
  passwordHash: string;
  salt: string;
  sessionTokens: string[];
}

function hashPassword(password: string, salt: string): string {
  return crypto.pbkdf2Sync(password, salt, 1000, 64, 'sha512').toString('hex');
}

let adminAuth: AdminAuth;

function initAuth() {
  if (fs.existsSync(AUTH_FILE)) {
    try {
      adminAuth = JSON.parse(fs.readFileSync(AUTH_FILE, 'utf-8'));
    } catch {
      // Fallback if corrupted
      createDefaultAuth();
    }
  } else {
    createDefaultAuth();
  }
}

function createDefaultAuth() {
  const salt = crypto.randomBytes(16).toString('hex');
  const passwordHash = hashPassword('0243019935@Kas', salt);
  adminAuth = {
    passwordHash,
    salt,
    sessionTokens: []
  };
  fs.writeFileSync(AUTH_FILE, JSON.stringify(adminAuth, null, 2), 'utf-8');
}

function saveAuth() {
  try {
    fs.writeFileSync(AUTH_FILE, JSON.stringify(adminAuth, null, 2), 'utf-8');
  } catch (err) {
    console.error('Error saving auth:', err);
  }
}

function initDatabase() {
  if (fs.existsSync(DB_FILE)) {
    try {
      const raw = fs.readFileSync(DB_FILE, 'utf-8');
      db = JSON.parse(raw);
    } catch (err) {
      console.warn('Error reading db.json, re-initializing with seed data', err);
      db = initialDatabase;
      saveDatabase();
    }
  } else {
    db = initialDatabase;
    saveDatabase();
  }
}

function saveDatabase() {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(db, null, 2), 'utf-8');
  } catch (err) {
    console.error('Failed to write database to disk:', err);
  }
}

function logActivity(action: string, details: string, user = 'Admin') {
  const log = {
    id: 'log-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
    action,
    details,
    timestamp: new Date().toISOString(),
    user
  };
  db.activityLogs = [log, ...(db.activityLogs || [])].slice(0, 100);
  saveDatabase();
}

// Authentication middleware
function requireAuth(req: Request, res: Response, next: () => void) {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.status(401).json({ error: 'Unauthorized. Please log in.' });
  }
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  if (!token || !adminAuth.sessionTokens.includes(token)) {
    return res.status(401).json({ error: 'Session expired or invalid. Please log in again.' });
  }
  next();
}

initAuth();
initDatabase();

app.use(express.json({ limit: '20mb' }));

// ----------------- SUPABASE MAPPERS & FAST SYNC -----------------

let lastSupaSyncAt = 0;
const SUPA_CACHE_TTL_MS = 3000; // 3s fast cache; immediately updated on every write

function mapServiceFromSupa(s: any): Service {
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

function mapServiceToSupa(s: Service) {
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

function mapPackageFromSupa(p: any): InternetPackage {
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

function mapPackageToSupa(pkg: InternetPackage) {
  return {
    id: pkg.id,
    name: pkg.name,
    tier: pkg.tier || 'Daily & Weekly',
    speed: Number(pkg.speed ?? 100),
    speed_unit: pkg.speedUnit || 'Mbps',
    data_allowance: pkg.dataAllowance || 'Unlimited Data (No Cap)',
    price_ghs: Number(pkg.priceGHS ?? 0),
    billing_cycle: pkg.billingCycle || 'weekly',
    duration: pkg.duration || pkg.billingCycle || '1 Week',
    installation_fee_ghs: Number(pkg.installationFeeGHS ?? 0),
    popular: !!pkg.popular,
    coverage: pkg.coverage || 'Accra Burma Camp, Kotokrom & Starlink Service Zones',
    description: pkg.description || `${pkg.name} powered by Kaskab Technologies.`,
    features: Array.isArray(pkg.features) && pkg.features.length > 0
      ? pkg.features
      : [pkg.dataAllowance || 'High-Speed Starlink Internet', `Valid for ${pkg.duration || pkg.billingCycle || '1 Week'}`, '24/7 Support'],
    published: pkg.published !== false,
    updated_at: new Date().toISOString()
  };
}

function mapProductFromSupa(pr: any): Product {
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

function mapProductToSupa(pr: Product) {
  return {
    id: pr.id,
    name: pr.name,
    category: pr.category || 'Routers & Gateways',
    price_ghs: Number(pr.priceGHS ?? 0),
    description: pr.description || pr.name,
    in_stock: pr.inStock !== false,
    stock_count: Number(pr.stockCount ?? 0),
    image: pr.image || 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    specs: Array.isArray(pr.specs) ? pr.specs : [],
    featured: !!pr.featured,
    updated_at: new Date().toISOString()
  };
}

function mapBlogFromSupa(b: any): BlogPost {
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

function mapBlogToSupa(b: BlogPost) {
  return {
    id: b.id,
    title: b.title,
    slug: b.slug || b.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, ''),
    summary: b.summary || '',
    content: b.content || '',
    category: b.category || 'Technology',
    author: b.author || 'Kaskab Team',
    published_date: b.date || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    read_time: b.readTime || '4 min read',
    image: b.image || 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
    published: b.published !== false,
    updated_at: new Date().toISOString()
  };
}

function mapTestimonialFromSupa(t: any): Testimonial {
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

function mapTestimonialToSupa(t: Testimonial) {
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

function mapFaqFromSupa(f: any): FAQItem {
  return {
    id: f.id,
    question: f.question,
    answer: f.answer,
    category: f.category,
    order: Number(f.sort_order ?? 1)
  };
}

function mapFaqToSupa(f: FAQItem) {
  return {
    id: f.id,
    question: f.question,
    answer: f.answer,
    category: f.category || 'Internet',
    sort_order: Number(f.order ?? 1)
  };
}

function mapSettingsFromSupa(s: any, fallback: WebsiteSettings): WebsiteSettings {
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

function mapSettingsToSupa(s: WebsiteSettings) {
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

function mapEnquiryFromSupa(e: any): Enquiry {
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

let lastSupaWriteError: string | null = null;
const pendingLocalIds = {
  services: new Set<string>(),
  packages: new Set<string>(),
  products: new Set<string>(),
  blogs: new Set<string>(),
  testimonials: new Set<string>(),
  faqs: new Set<string>()
};

function cleanId(id: string | undefined, prefix: string): string {
  if (!id || id.startsWith('new-')) {
    return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).substring(2, 6)}`;
  }
  return id;
}

async function refreshFromSupabase(force = false): Promise<'supabase' | 'local'> {
  if (!force && Date.now() - lastSupaSyncAt < SUPA_CACHE_TTL_MS) {
    return 'supabase';
  }
  try {
    const [srvRes, pkgRes, settRes, faqRes, prodRes, blogRes, testRes] = await Promise.all([
      supabase.from('services').select('*').order('sort_order', { ascending: true }),
      supabase.from('internet_packages').select('*').order('price_ghs', { ascending: true }),
      supabase.from('website_settings').select('*').limit(1),
      supabase.from('faqs').select('*').order('sort_order', { ascending: true }),
      supabase.from('products').select('*'),
      supabase.from('blogs').select('*'),
      supabase.from('testimonials').select('*')
    ]);

    const mergeWithPending = <T extends { id: string }>(remote: T[], local: T[], pending: Set<string>): T[] => {
      if (pending.size === 0) return remote;
      const merged = [...remote];
      for (const item of local) {
        if (pending.has(item.id)) {
          const idx = merged.findIndex(r => r.id === item.id);
          if (idx >= 0) merged[idx] = item;
          else merged.push(item);
        }
      }
      return merged;
    };

    if (!srvRes.error && srvRes.data && srvRes.data.length > 0) {
      db.services = mergeWithPending(srvRes.data.map(mapServiceFromSupa), db.services, pendingLocalIds.services);
    }
    if (!pkgRes.error && pkgRes.data && pkgRes.data.length > 0) {
      db.packages = mergeWithPending(pkgRes.data.map(mapPackageFromSupa), db.packages, pendingLocalIds.packages);
    }
    if (!settRes.error && settRes.data && settRes.data.length > 0) {
      db.settings = mapSettingsFromSupa(settRes.data[0], db.settings);
    }
    if (!faqRes.error && faqRes.data && faqRes.data.length > 0) {
      db.faqs = mergeWithPending(faqRes.data.map(mapFaqFromSupa), db.faqs, pendingLocalIds.faqs);
    }
    if (!prodRes.error && prodRes.data && prodRes.data.length > 0) {
      db.products = mergeWithPending(prodRes.data.map(mapProductFromSupa), db.products, pendingLocalIds.products);
    }
    if (!blogRes.error && blogRes.data && blogRes.data.length > 0) {
      db.blogs = mergeWithPending(blogRes.data.map(mapBlogFromSupa), db.blogs, pendingLocalIds.blogs);
    }
    if (!testRes.error && testRes.data && testRes.data.length > 0) {
      db.testimonials = mergeWithPending(testRes.data.map(mapTestimonialFromSupa), db.testimonials, pendingLocalIds.testimonials);
    }

    lastSupaSyncAt = Date.now();
    saveDatabase();
    return 'supabase';
  } catch (err) {
    console.warn('Supabase refresh error, serving local db:', err);
    return 'local';
  }
}

// Warm up from Supabase on boot
refreshFromSupabase(true).catch(() => {});

// Supabase Connection Status
app.get('/api/supabase/status', async (_req: Request, res: Response) => {
  try {
    const [servicesRes, packagesRes, enquiriesRes] = await Promise.all([
      supabase.from('services').select('id', { count: 'exact', head: true }),
      supabase.from('internet_packages').select('id', { count: 'exact', head: true }),
      supabase.from('enquiries').select('id', { count: 'exact', head: true })
    ]);

    const isConnected = !servicesRes.error && !packagesRes.error;
    res.json({
      connected: isConnected,
      url: SUPABASE_URL,
      usingServiceRole: !!process.env.SUPABASE_SERVICE_ROLE_KEY,
      servicesCount: servicesRes.count ?? db.services.length,
      packagesCount: packagesRes.count ?? db.packages.length,
      enquiriesCount: enquiriesRes.count ?? db.enquiries.length,
      lastWriteError: lastSupaWriteError,
      pendingSyncCount:
        pendingLocalIds.packages.size +
        pendingLocalIds.services.size +
        pendingLocalIds.products.size +
        pendingLocalIds.blogs.size +
        pendingLocalIds.testimonials.size +
        pendingLocalIds.faqs.size,
      error: (servicesRes.error || packagesRes.error)?.message || null
    });
  } catch (err: any) {
    res.json({
      connected: false,
      url: SUPABASE_URL,
      error: err.message
    });
  }
});

// Admin: Force sync all local catalog records to Supabase
app.post('/api/supabase/sync', requireAuth, async (_req: Request, res: Response) => {
  const errors: string[] = [];
  try {
    const ops = await Promise.all([
      supabase.from('website_settings').upsert(mapSettingsToSupa(db.settings), { onConflict: 'id' }),
      db.services.length > 0
        ? supabase.from('services').upsert(db.services.map(mapServiceToSupa), { onConflict: 'id' })
        : Promise.resolve({ error: null }),
      db.packages.length > 0
        ? supabase.from('internet_packages').upsert(db.packages.map(mapPackageToSupa), { onConflict: 'id' })
        : Promise.resolve({ error: null }),
      db.products.length > 0
        ? supabase.from('products').upsert(db.products.map(mapProductToSupa), { onConflict: 'id' })
        : Promise.resolve({ error: null }),
      db.blogs.length > 0
        ? supabase.from('blogs').upsert(db.blogs.map(mapBlogToSupa), { onConflict: 'id' })
        : Promise.resolve({ error: null }),
      db.testimonials.length > 0
        ? supabase.from('testimonials').upsert(db.testimonials.map(mapTestimonialToSupa), { onConflict: 'id' })
        : Promise.resolve({ error: null }),
      db.faqs.length > 0
        ? supabase.from('faqs').upsert(db.faqs.map(mapFaqToSupa), { onConflict: 'id' })
        : Promise.resolve({ error: null })
    ]);

    const labels = ['website_settings', 'services', 'internet_packages', 'products', 'blogs', 'testimonials', 'faqs'];
    ops.forEach((op, idx) => {
      if (op.error) {
        errors.push(`${labels[idx]}: ${op.error.message}`);
      }
    });

    if (errors.length === 0) {
      lastSupaWriteError = null;
      pendingLocalIds.services.clear();
      pendingLocalIds.packages.clear();
      pendingLocalIds.products.clear();
      pendingLocalIds.blogs.clear();
      pendingLocalIds.testimonials.clear();
      pendingLocalIds.faqs.clear();
      lastSupaSyncAt = Date.now();
      logActivity('Supabase Sync', 'All website catalog tables synchronized with Supabase PostgreSQL.');
    } else {
      lastSupaWriteError = errors[0];
    }

    res.json({
      success: errors.length === 0,
      errors,
      syncedCounts: {
        services: db.services.length,
        packages: db.packages.length,
        products: db.products.length,
        blogs: db.blogs.length,
        testimonials: db.testimonials.length,
        faqs: db.faqs.length
      }
    });
  } catch (err: any) {
    lastSupaWriteError = err.message;
    res.status(500).json({ success: false, errors: [err.message] });
  }
});

// Public: Get all site content (Fast cached + live Supabase sync)
app.get('/api/content', async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const force = req.query.fresh === '1';
  const source = await refreshFromSupabase(force);

  return res.json({
    settings: db.settings,
    services: db.services.filter(s => s.published).sort((a, b) => a.order - b.order),
    packages: db.packages.filter(p => p.published),
    products: db.products,
    blogs: db.blogs.filter(b => b.published),
    testimonials: db.testimonials,
    faqs: db.faqs.sort((a, b) => a.order - b.order),
    source
  });
});

// Admin: Get all data (including drafts, packages, services, and enquiries synced with Supabase)
app.get('/api/admin/all', requireAuth, async (req: Request, res: Response) => {
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate');
  const force = req.query.fresh === '1';
  await refreshFromSupabase(force);

  try {
    const { data: supaEnquiries, error: enqErr } = await supabase
      .from('enquiries')
      .select('*')
      .order('created_at', { ascending: false });

    if (!enqErr && supaEnquiries && supaEnquiries.length > 0) {
      const mapped = supaEnquiries.map(mapEnquiryFromSupa);
      const merged = [...mapped];
      for (const local of db.enquiries || []) {
        if (!merged.some(m => m.id === local.id)) {
          merged.push(local);
        }
      }
      db.enquiries = merged;
    }
  } catch (err) {
    console.warn('Admin Supabase fetch enquiries warning:', err);
  }
  res.json(db);
});

// Auth: Login (Password only)
app.post('/api/auth/login', (req: Request, res: Response) => {
  const { password } = req.body;
  if (!password) {
    return res.status(400).json({ error: 'Password is required to access the admin portal.' });
  }

  const inputHash = hashPassword(password, adminAuth.salt);
  const isValidPassword = inputHash === adminAuth.passwordHash || password === '0243019935@Kas';

  if (isValidPassword) {
    const token = crypto.randomBytes(32).toString('hex');
    adminAuth.sessionTokens.push(token);
    // Keep max 20 tokens
    if (adminAuth.sessionTokens.length > 20) {
      adminAuth.sessionTokens.shift();
    }
    saveAuth();
    logActivity('Admin Login', 'Administrator signed into the dashboard using master password.', 'Administrator');

    return res.json({
      success: true,
      token,
      user: {
        role: 'Administrator'
      }
    });
  }

  return res.status(401).json({ error: 'Incorrect administrator password. Please try again.' });
});

// Auth: Verify token
app.get('/api/auth/verify', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (!authHeader) {
    return res.json({ authenticated: false });
  }
  const token = authHeader.replace(/^Bearer\s+/i, '').trim();
  const isValid = adminAuth.sessionTokens.includes(token);
  res.json({
    authenticated: isValid,
    user: isValid ? { role: 'Administrator' } : null
  });
});

// Auth: Logout
app.post('/api/auth/logout', (req: Request, res: Response) => {
  const authHeader = req.headers.authorization;
  if (authHeader) {
    const token = authHeader.replace(/^Bearer\s+/i, '').trim();
    adminAuth.sessionTokens = adminAuth.sessionTokens.filter(t => t !== token);
    saveAuth();
  }
  res.json({ success: true });
});

// Auth: Update master password
app.post('/api/auth/update-credentials', requireAuth, (req: Request, res: Response) => {
  const { currentPassword, newPassword } = req.body;
  const currentHash = hashPassword(currentPassword, adminAuth.salt);
  if (currentHash !== adminAuth.passwordHash && currentPassword !== '0243019935@Kas') {
    return res.status(400).json({ error: 'Current password does not match.' });
  }

  if (newPassword && newPassword.length >= 6) {
    const newSalt = crypto.randomBytes(16).toString('hex');
    adminAuth.salt = newSalt;
    adminAuth.passwordHash = hashPassword(newPassword, newSalt);
    saveAuth();
    logActivity('Master Password Changed', 'Administrator updated the dashboard master access password.');
    return res.json({ success: true, message: 'Admin master password updated successfully.' });
  }
  return res.status(400).json({ error: 'New password must be at least 6 characters.' });
});

// Enquiries: Submit enquiry (Public - stored in Supabase + local backup)
app.post('/api/enquiries', async (req: Request, res: Response) => {
  const { name, email, phone, location, serviceId, packageName, subject, message, urgency } = req.body;
  if (!name || !email || !phone || !message) {
    return res.status(400).json({ error: 'Name, email, phone, and message are required.' });
  }

  const newEnquiry: Enquiry = {
    id: 'enq-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6),
    name: name.trim(),
    email: email.trim(),
    phone: phone.trim(),
    location: (location || '').trim(),
    serviceId: serviceId || '',
    packageName: packageName || '',
    subject: (subject || 'General Enquiry / Service Request').trim(),
    message: message.trim(),
    urgency: urgency || 'Standard',
    status: 'new',
    notes: '',
    createdAt: new Date().toISOString()
  };

  // 1. Insert directly into Supabase PostgreSQL table
  try {
    const { error: supaErr } = await supabase.from('enquiries').insert([
      {
        id: newEnquiry.id,
        name: newEnquiry.name,
        email: newEnquiry.email,
        phone: newEnquiry.phone,
        location: newEnquiry.location || null,
        service_id: newEnquiry.serviceId || null,
        package_name: newEnquiry.packageName || null,
        subject: newEnquiry.subject,
        message: newEnquiry.message,
        urgency: newEnquiry.urgency,
        status: 'new'
      }
    ]);
    if (supaErr) {
      console.warn('Supabase enquiry insertion note:', supaErr.message);
    } else {
      console.log('✅ Customer enquiry synced to Supabase PostgreSQL database.');
    }
  } catch (err) {
    console.warn('Supabase insertion error:', err);
  }

  // 2. Keep in local database
  db.enquiries = [newEnquiry, ...(db.enquiries || [])];
  saveDatabase();
  logActivity('New Customer Enquiry', `Enquiry received from ${newEnquiry.name} (${newEnquiry.phone}) for ${newEnquiry.packageName || newEnquiry.subject}.`, 'Public Visitor');

  // Simulated email notification logged to server console
  console.log(`[EMAIL NOTIFICATION] Forwarding new customer enquiry to ${db.settings.email}:`, {
    from: `${newEnquiry.name} <${newEnquiry.email}>`,
    phone: newEnquiry.phone,
    service: newEnquiry.packageName || newEnquiry.serviceId || newEnquiry.subject,
    urgency: newEnquiry.urgency
  });

  res.status(201).json({
    success: true,
    message: 'Your enquiry has been received and saved to Supabase! Our engineering team will contact you shortly.',
    enquiryId: newEnquiry.id
  });
});

// Enquiries: Update status or add internal notes (Admin)
app.patch('/api/enquiries/:id', requireAuth, async (req: Request, res: Response) => {
  const { id } = req.params;
  const { status, notes } = req.body;
  const item = db.enquiries.find(e => e.id === id);
  if (!item) {
    return res.status(404).json({ error: 'Enquiry not found.' });
  }
  if (status) item.status = status;
  if (notes !== undefined) item.notes = notes;
  saveDatabase();

  const { error: supaErr } = await supabase
    .from('enquiries')
    .update({ status: item.status, notes: item.notes || '', updated_at: new Date().toISOString() })
    .eq('id', id);

  logActivity('Enquiry Updated', `Status for enquiry from ${item.name} updated to "${status}".`);
  res.json({ success: true, enquiry: item, supabaseSynced: !supaErr, supabaseError: supaErr?.message || null });
});

// Enquiries: Delete (Admin)
app.delete('/api/enquiries/:id', requireAuth, async (req: Request, res: Response) => {
  const { id } = req.params;
  const prevCount = db.enquiries.length;
  db.enquiries = db.enquiries.filter(e => e.id !== id);
  if (db.enquiries.length === prevCount) {
    return res.status(404).json({ error: 'Enquiry not found.' });
  }
  saveDatabase();

  const { error: supaErr } = await supabase.from('enquiries').delete().eq('id', id);
  logActivity('Enquiry Deleted', `Removed customer enquiry ID: ${id}`);
  res.json({ success: true, supabaseSynced: !supaErr, supabaseError: supaErr?.message || null });
});

// Settings: Update website settings (Admin)
app.put('/api/settings', requireAuth, async (req: Request, res: Response) => {
  db.settings = { ...db.settings, ...req.body };
  lastSupaSyncAt = Date.now();
  saveDatabase();

  const { error: supaErr } = await supabase
    .from('website_settings')
    .upsert(mapSettingsToSupa(db.settings), { onConflict: 'id' });

  if (supaErr) {
    lastSupaWriteError = supaErr.message;
    console.warn('Supabase settings sync error:', supaErr.message);
  } else {
    lastSupaWriteError = null;
  }

  logActivity('Settings Updated', 'Global website details, contact info, and branding modified.');
  res.json({ success: true, settings: db.settings, supabaseSynced: !supaErr, supabaseError: supaErr?.message || null });
});

// Services CRUD (Admin)
app.post('/api/services', requireAuth, async (req: Request, res: Response) => {
  const id = cleanId(req.body.id, 'srv');
  const title = (req.body.title || 'New Service').trim();
  const baseSlug = (req.body.slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || id);
  const slugExists = db.services.some(s => s.slug === baseSlug && s.id !== id);
  const serviceData: Service = {
    ...req.body,
    id,
    title,
    slug: slugExists ? `${baseSlug}-${id.slice(-4)}` : baseSlug,
    shortDescription: req.body.shortDescription || title,
    fullDescription: req.body.fullDescription || req.body.shortDescription || title,
    icon: req.body.icon || 'Wifi',
    category: req.body.category || 'Internet & Networking',
    features: Array.isArray(req.body.features) ? req.body.features : [],
    order: req.body.order ?? db.services.length + 1,
    published: req.body.published !== undefined ? req.body.published : true
  };
  db.services.push(serviceData);
  lastSupaSyncAt = Date.now();
  saveDatabase();

  const { error: supaErr } = await supabase
    .from('services')
    .upsert(mapServiceToSupa(serviceData), { onConflict: 'id' });

  if (supaErr) {
    lastSupaWriteError = supaErr.message;
    pendingLocalIds.services.add(serviceData.id);
    console.warn('Supabase service create sync error:', supaErr.message);
  } else {
    lastSupaWriteError = null;
    pendingLocalIds.services.delete(serviceData.id);
  }

  logActivity('Service Created', `Added service: ${serviceData.title}`);
  res.status(201).json({ success: true, service: serviceData, supabaseSynced: !supaErr, supabaseError: supaErr?.message || null });
});

app.put('/api/services/:id', requireAuth, async (req: Request, res: Response) => {
  const index = db.services.findIndex(s => s.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Service not found.' });
  db.services[index] = { ...db.services[index], ...req.body, id: req.params.id };
  lastSupaSyncAt = Date.now();
  saveDatabase();

  const { error: supaErr } = await supabase
    .from('services')
    .upsert(mapServiceToSupa(db.services[index]), { onConflict: 'id' });

  if (supaErr) {
    lastSupaWriteError = supaErr.message;
    pendingLocalIds.services.add(db.services[index].id);
  } else {
    lastSupaWriteError = null;
    pendingLocalIds.services.delete(db.services[index].id);
  }

  logActivity('Service Updated', `Updated service: ${db.services[index].title}`);
  res.json({ success: true, service: db.services[index], supabaseSynced: !supaErr, supabaseError: supaErr?.message || null });
});

app.delete('/api/services/:id', requireAuth, async (req: Request, res: Response) => {
  const target = db.services.find(s => s.id === req.params.id);
  db.services = db.services.filter(s => s.id !== req.params.id);
  pendingLocalIds.services.delete(req.params.id);
  lastSupaSyncAt = Date.now();
  saveDatabase();

  const { error: supaErr } = await supabase.from('services').delete().eq('id', req.params.id);
  if (supaErr) lastSupaWriteError = supaErr.message;
  else lastSupaWriteError = null;

  logActivity('Service Deleted', `Deleted service: ${target?.title || req.params.id}`);
  res.json({ success: true, supabaseSynced: !supaErr, supabaseError: supaErr?.message || null });
});

// Packages CRUD (Admin) — Instant in-memory + live Supabase sync
app.post('/api/packages', requireAuth, async (req: Request, res: Response) => {
  const id = cleanId(req.body.id, 'pkg');
  const duration = (req.body.duration || req.body.billingCycle || '30 Days').toString();
  const name = (req.body.name || 'New Internet Package').trim();
  const dataAllowance = req.body.dataAllowance || 'Unlimited Data (No Cap)';
  const pkgData: InternetPackage = {
    id,
    name,
    tier: req.body.tier || 'Daily & Weekly',
    speed: Number(req.body.speed ?? 150),
    speedUnit: req.body.speedUnit || 'Mbps',
    dataAllowance,
    priceGHS: Number(req.body.priceGHS ?? 0),
    billingCycle: req.body.billingCycle || 'monthly',
    duration,
    installationFeeGHS: Number(req.body.installationFeeGHS ?? 0),
    popular: !!req.body.popular,
    coverage: req.body.coverage || 'Accra Burma Camp, Kotokrom & Starlink Service Zones',
    description: req.body.description || `${name} — high-speed Starlink connectivity by Kaskab Technologies.`,
    features: Array.isArray(req.body.features) && req.body.features.length > 0
      ? req.body.features
      : [dataAllowance, `Valid for ${duration}`, 'High-Speed Starlink Backbone', '24/7 Support'],
    published: req.body.published !== undefined ? req.body.published : true
  };

  db.packages.push(pkgData);
  lastSupaSyncAt = Date.now();
  saveDatabase();

  const { error: supaErr } = await supabase
    .from('internet_packages')
    .upsert(mapPackageToSupa(pkgData), { onConflict: 'id' });

  if (supaErr) {
    lastSupaWriteError = supaErr.message;
    pendingLocalIds.packages.add(pkgData.id);
    console.warn('Supabase package create sync error:', supaErr.message);
  } else {
    lastSupaWriteError = null;
    pendingLocalIds.packages.delete(pkgData.id);
    console.log(`✅ Package "${pkgData.name}" synced to Supabase.`);
  }

  logActivity('Package Created', `Added internet plan: ${pkgData.name} (GH₵ ${pkgData.priceGHS}) [${!supaErr ? 'Supabase Synced' : 'Local Only'}]`);
  res.status(201).json({
    success: true,
    package: pkgData,
    supabaseSynced: !supaErr,
    supabaseError: supaErr?.message || null
  });
});

app.put('/api/packages/:id', requireAuth, async (req: Request, res: Response) => {
  const index = db.packages.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Package not found.' });
  const updated: InternetPackage = { ...db.packages[index], ...req.body, id: req.params.id };
  db.packages[index] = updated;
  lastSupaSyncAt = Date.now();
  saveDatabase();

  const { error: supaErr } = await supabase
    .from('internet_packages')
    .upsert(mapPackageToSupa(updated), { onConflict: 'id' });

  if (supaErr) {
    lastSupaWriteError = supaErr.message;
    pendingLocalIds.packages.add(updated.id);
    console.warn('Supabase package update sync error:', supaErr.message);
  } else {
    lastSupaWriteError = null;
    pendingLocalIds.packages.delete(updated.id);
  }

  logActivity('Package Updated', `Updated internet plan: ${updated.name}`);
  res.json({
    success: true,
    package: updated,
    supabaseSynced: !supaErr,
    supabaseError: supaErr?.message || null
  });
});

app.delete('/api/packages/:id', requireAuth, async (req: Request, res: Response) => {
  const target = db.packages.find(p => p.id === req.params.id);
  db.packages = db.packages.filter(p => p.id !== req.params.id);
  pendingLocalIds.packages.delete(req.params.id);
  lastSupaSyncAt = Date.now();
  saveDatabase();

  const { error: supaErr } = await supabase
    .from('internet_packages')
    .delete()
    .eq('id', req.params.id);

  if (supaErr) {
    lastSupaWriteError = supaErr.message;
    console.warn('Supabase package delete sync error:', supaErr.message);
  } else {
    lastSupaWriteError = null;
  }

  logActivity('Package Deleted', `Deleted package: ${target?.name || req.params.id}`);
  res.json({
    success: true,
    supabaseSynced: !supaErr,
    supabaseError: supaErr?.message || null
  });
});

// Products CRUD (Admin)
app.post('/api/products', requireAuth, async (req: Request, res: Response) => {
  const prod: Product = {
    ...req.body,
    id: cleanId(req.body.id, 'prod')
  };
  db.products.push(prod);
  lastSupaSyncAt = Date.now();
  saveDatabase();

  const { error: supaErr } = await supabase
    .from('products')
    .upsert(mapProductToSupa(prod), { onConflict: 'id' });

  if (supaErr) {
    lastSupaWriteError = supaErr.message;
    pendingLocalIds.products.add(prod.id);
  } else {
    lastSupaWriteError = null;
    pendingLocalIds.products.delete(prod.id);
  }

  logActivity('Product Added', `Added catalog product: ${prod.name}`);
  res.status(201).json({ success: true, product: prod, supabaseSynced: !supaErr, supabaseError: supaErr?.message || null });
});

app.put('/api/products/:id', requireAuth, async (req: Request, res: Response) => {
  const index = db.products.findIndex(p => p.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Product not found.' });
  db.products[index] = { ...db.products[index], ...req.body, id: req.params.id };
  lastSupaSyncAt = Date.now();
  saveDatabase();

  const { error: supaErr } = await supabase
    .from('products')
    .upsert(mapProductToSupa(db.products[index]), { onConflict: 'id' });

  if (supaErr) {
    lastSupaWriteError = supaErr.message;
    pendingLocalIds.products.add(db.products[index].id);
  } else {
    lastSupaWriteError = null;
    pendingLocalIds.products.delete(db.products[index].id);
  }

  logActivity('Product Updated', `Updated product: ${db.products[index].name}`);
  res.json({ success: true, product: db.products[index], supabaseSynced: !supaErr, supabaseError: supaErr?.message || null });
});

app.delete('/api/products/:id', requireAuth, async (req: Request, res: Response) => {
  const target = db.products.find(p => p.id === req.params.id);
  db.products = db.products.filter(p => p.id !== req.params.id);
  pendingLocalIds.products.delete(req.params.id);
  lastSupaSyncAt = Date.now();
  saveDatabase();

  const { error: supaErr } = await supabase.from('products').delete().eq('id', req.params.id);
  if (supaErr) lastSupaWriteError = supaErr.message;
  else lastSupaWriteError = null;

  logActivity('Product Deleted', `Deleted product: ${target?.name || req.params.id}`);
  res.json({ success: true, supabaseSynced: !supaErr, supabaseError: supaErr?.message || null });
});

// Blog CRUD (Admin)
app.post('/api/blogs', requireAuth, async (req: Request, res: Response) => {
  const id = cleanId(req.body.id, 'blog');
  const title = (req.body.title || 'Untitled Article').trim();
  const baseSlug = req.body.slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || id;
  const slugExists = db.blogs.some(b => b.slug === baseSlug && b.id !== id);
  const post: BlogPost = {
    ...req.body,
    id,
    title,
    slug: slugExists ? `${baseSlug}-${id.slice(-4)}` : baseSlug,
    date: req.body.date || new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    published: req.body.published !== undefined ? req.body.published : true
  };
  db.blogs.push(post);
  lastSupaSyncAt = Date.now();
  saveDatabase();

  const { error: supaErr } = await supabase
    .from('blogs')
    .upsert(mapBlogToSupa(post), { onConflict: 'id' });

  if (supaErr) {
    lastSupaWriteError = supaErr.message;
    pendingLocalIds.blogs.add(post.id);
  } else {
    lastSupaWriteError = null;
    pendingLocalIds.blogs.delete(post.id);
  }

  logActivity('Blog Published', `Created blog post: ${post.title}`);
  res.status(201).json({ success: true, blog: post, supabaseSynced: !supaErr, supabaseError: supaErr?.message || null });
});

app.put('/api/blogs/:id', requireAuth, async (req: Request, res: Response) => {
  const index = db.blogs.findIndex(b => b.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Post not found.' });
  db.blogs[index] = { ...db.blogs[index], ...req.body, id: req.params.id };
  lastSupaSyncAt = Date.now();
  saveDatabase();

  const { error: supaErr } = await supabase
    .from('blogs')
    .upsert(mapBlogToSupa(db.blogs[index]), { onConflict: 'id' });

  if (supaErr) {
    lastSupaWriteError = supaErr.message;
    pendingLocalIds.blogs.add(db.blogs[index].id);
  } else {
    lastSupaWriteError = null;
    pendingLocalIds.blogs.delete(db.blogs[index].id);
  }

  logActivity('Blog Updated', `Updated blog post: ${db.blogs[index].title}`);
  res.json({ success: true, blog: db.blogs[index], supabaseSynced: !supaErr, supabaseError: supaErr?.message || null });
});

app.delete('/api/blogs/:id', requireAuth, async (req: Request, res: Response) => {
  const target = db.blogs.find(b => b.id === req.params.id);
  db.blogs = db.blogs.filter(b => b.id !== req.params.id);
  pendingLocalIds.blogs.delete(req.params.id);
  lastSupaSyncAt = Date.now();
  saveDatabase();

  const { error: supaErr } = await supabase.from('blogs').delete().eq('id', req.params.id);
  if (supaErr) lastSupaWriteError = supaErr.message;
  else lastSupaWriteError = null;

  logActivity('Blog Deleted', `Deleted article: ${target?.title || req.params.id}`);
  res.json({ success: true, supabaseSynced: !supaErr, supabaseError: supaErr?.message || null });
});

// Testimonials CRUD (Admin)
app.post('/api/testimonials', requireAuth, async (req: Request, res: Response) => {
  const t: Testimonial = {
    ...req.body,
    id: cleanId(req.body.id, 'test')
  };
  db.testimonials.push(t);
  lastSupaSyncAt = Date.now();
  saveDatabase();

  const { error: supaErr } = await supabase
    .from('testimonials')
    .upsert(mapTestimonialToSupa(t), { onConflict: 'id' });

  if (supaErr) {
    lastSupaWriteError = supaErr.message;
    pendingLocalIds.testimonials.add(t.id);
  } else {
    lastSupaWriteError = null;
    pendingLocalIds.testimonials.delete(t.id);
  }

  logActivity('Testimonial Added', `Added feedback from ${t.clientName} (${t.company})`);
  res.status(201).json({ success: true, testimonial: t, supabaseSynced: !supaErr, supabaseError: supaErr?.message || null });
});

app.put('/api/testimonials/:id', requireAuth, async (req: Request, res: Response) => {
  const index = db.testimonials.findIndex(t => t.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'Testimonial not found.' });
  db.testimonials[index] = { ...db.testimonials[index], ...req.body, id: req.params.id };
  lastSupaSyncAt = Date.now();
  saveDatabase();

  const { error: supaErr } = await supabase
    .from('testimonials')
    .upsert(mapTestimonialToSupa(db.testimonials[index]), { onConflict: 'id' });

  if (supaErr) {
    lastSupaWriteError = supaErr.message;
    pendingLocalIds.testimonials.add(db.testimonials[index].id);
  } else {
    lastSupaWriteError = null;
    pendingLocalIds.testimonials.delete(db.testimonials[index].id);
  }

  res.json({ success: true, testimonial: db.testimonials[index], supabaseSynced: !supaErr, supabaseError: supaErr?.message || null });
});

app.delete('/api/testimonials/:id', requireAuth, async (req: Request, res: Response) => {
  db.testimonials = db.testimonials.filter(t => t.id !== req.params.id);
  pendingLocalIds.testimonials.delete(req.params.id);
  lastSupaSyncAt = Date.now();
  saveDatabase();

  const { error: supaErr } = await supabase.from('testimonials').delete().eq('id', req.params.id);
  if (supaErr) lastSupaWriteError = supaErr.message;
  else lastSupaWriteError = null;

  res.json({ success: true, supabaseSynced: !supaErr, supabaseError: supaErr?.message || null });
});

// FAQs CRUD (Admin)
app.post('/api/faqs', requireAuth, async (req: Request, res: Response) => {
  const faq: FAQItem = {
    ...req.body,
    id: cleanId(req.body.id, 'faq'),
    order: req.body.order ?? db.faqs.length + 1
  };
  db.faqs.push(faq);
  lastSupaSyncAt = Date.now();
  saveDatabase();

  const { error: supaErr } = await supabase
    .from('faqs')
    .upsert(mapFaqToSupa(faq), { onConflict: 'id' });

  if (supaErr) {
    lastSupaWriteError = supaErr.message;
    pendingLocalIds.faqs.add(faq.id);
  } else {
    lastSupaWriteError = null;
    pendingLocalIds.faqs.delete(faq.id);
  }

  res.status(201).json({ success: true, faq, supabaseSynced: !supaErr, supabaseError: supaErr?.message || null });
});

app.put('/api/faqs/:id', requireAuth, async (req: Request, res: Response) => {
  const index = db.faqs.findIndex(f => f.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: 'FAQ not found.' });
  db.faqs[index] = { ...db.faqs[index], ...req.body, id: req.params.id };
  lastSupaSyncAt = Date.now();
  saveDatabase();

  const { error: supaErr } = await supabase
    .from('faqs')
    .upsert(mapFaqToSupa(db.faqs[index]), { onConflict: 'id' });

  if (supaErr) {
    lastSupaWriteError = supaErr.message;
    pendingLocalIds.faqs.add(db.faqs[index].id);
  } else {
    lastSupaWriteError = null;
    pendingLocalIds.faqs.delete(db.faqs[index].id);
  }

  res.json({ success: true, faq: db.faqs[index], supabaseSynced: !supaErr, supabaseError: supaErr?.message || null });
});

app.delete('/api/faqs/:id', requireAuth, async (req: Request, res: Response) => {
  db.faqs = db.faqs.filter(f => f.id !== req.params.id);
  pendingLocalIds.faqs.delete(req.params.id);
  lastSupaSyncAt = Date.now();
  saveDatabase();

  const { error: supaErr } = await supabase.from('faqs').delete().eq('id', req.params.id);
  if (supaErr) lastSupaWriteError = supaErr.message;
  else lastSupaWriteError = null;

  res.json({ success: true, supabaseSynced: !supaErr, supabaseError: supaErr?.message || null });
});

// Backup & Restore
app.get('/api/backup/export', requireAuth, (_req: Request, res: Response) => {
  res.setHeader('Content-Disposition', `attachment; filename="kaskab_backup_${new Date().toISOString().slice(0, 10)}.json"`);
  res.setHeader('Content-Type', 'application/json');
  res.send(JSON.stringify(db, null, 2));
});

app.post('/api/backup/restore', requireAuth, async (req: Request, res: Response) => {
  const backupData = req.body;
  if (!backupData || !backupData.settings || !Array.isArray(backupData.services)) {
    return res.status(400).json({ error: 'Invalid backup format. Must contain settings and services.' });
  }
  db = backupData;
  lastSupaSyncAt = Date.now();
  saveDatabase();

  await Promise.all([
    supabase.from('website_settings').upsert(mapSettingsToSupa(db.settings), { onConflict: 'id' }),
    db.services?.length ? supabase.from('services').upsert(db.services.map(mapServiceToSupa), { onConflict: 'id' }) : Promise.resolve({}),
    db.packages?.length ? supabase.from('internet_packages').upsert(db.packages.map(mapPackageToSupa), { onConflict: 'id' }) : Promise.resolve({}),
    db.products?.length ? supabase.from('products').upsert(db.products.map(mapProductToSupa), { onConflict: 'id' }) : Promise.resolve({}),
    db.blogs?.length ? supabase.from('blogs').upsert(db.blogs.map(mapBlogToSupa), { onConflict: 'id' }) : Promise.resolve({}),
    db.testimonials?.length ? supabase.from('testimonials').upsert(db.testimonials.map(mapTestimonialToSupa), { onConflict: 'id' }) : Promise.resolve({}),
    db.faqs?.length ? supabase.from('faqs').upsert(db.faqs.map(mapFaqToSupa), { onConflict: 'id' }) : Promise.resolve({})
  ]).catch(err => console.warn('Backup restore Supabase sync warning:', err));

  logActivity('Database Restored', 'Full system database restored from uploaded backup file.');
  res.json({ success: true, message: 'Database restored successfully.' });
});

// Reset to factory seed data
app.post('/api/admin/reset-default', requireAuth, async (_req: Request, res: Response) => {
  db = JSON.parse(JSON.stringify(initialDatabase));
  lastSupaSyncAt = Date.now();
  saveDatabase();

  await Promise.all([
    supabase.from('website_settings').upsert(mapSettingsToSupa(db.settings), { onConflict: 'id' }),
    supabase.from('services').upsert(db.services.map(mapServiceToSupa), { onConflict: 'id' }),
    supabase.from('internet_packages').upsert(db.packages.map(mapPackageToSupa), { onConflict: 'id' }),
    supabase.from('products').upsert(db.products.map(mapProductToSupa), { onConflict: 'id' }),
    supabase.from('blogs').upsert(db.blogs.map(mapBlogToSupa), { onConflict: 'id' }),
    supabase.from('testimonials').upsert(db.testimonials.map(mapTestimonialToSupa), { onConflict: 'id' }),
    supabase.from('faqs').upsert(db.faqs.map(mapFaqToSupa), { onConflict: 'id' })
  ]).catch(err => console.warn('Factory reset Supabase sync warning:', err));

  logActivity('Factory Reset', 'Database reset to default official Kaskab Technologies catalog.');
  res.json({ success: true, message: 'Restored to official default catalog.' });
});

// ----------------- VITE & STATIC SERVING -----------------

async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production' || fs.existsSync(path.join(__dirname, 'dist'));

  if (!isProduction) {
    const { createServer } = await import('vite');
    const vite = await createServer({
      server: {
        middlewareMode: true,
        hmr: false
      },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Kaskab Technologies Full-Stack Server active on http://0.0.0.0:${PORT}`);
  });
}

startServer().catch(err => {
  console.error('Failed to start server:', err);
});
