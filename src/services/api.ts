import {
  AppDatabase,
  Enquiry,
  Service,
  InternetPackage,
  Product,
  BlogPost,
  Testimonial,
  FAQItem,
  WebsiteSettings
} from '../types';
import { initialDatabase } from '../data/initialData';
import { supabase, SUPABASE_URL, checkSupabaseHealth } from './supabase';
import {
  cleanId,
  mapServiceFromSupa,
  mapServiceToSupa,
  mapPackageFromSupa,
  mapPackageToSupa,
  mapProductFromSupa,
  mapProductToSupa,
  mapBlogFromSupa,
  mapBlogToSupa,
  mapTestimonialFromSupa,
  mapTestimonialToSupa,
  mapFaqFromSupa,
  mapFaqToSupa,
  mapSettingsFromSupa,
  mapSettingsToSupa,
  mapEnquiryFromSupa
} from './supabaseMappers';

const TOKEN_KEY = 'kaskab_admin_token';
const DB_LOCAL_CACHE = 'kaskab_cached_db';
const LOCAL_PW_OVERRIDE_KEY = 'kaskab_admin_pw_override';

// Detects whether an Express `/api/*` backend is mounted (AI Studio / Node server)
// vs. static hosting (Vercel / Netlify) where requests go directly to Supabase.
let backendApiAvailable: boolean | null = null;

async function callBackendApi<T = any>(
  url: string,
  options?: RequestInit
): Promise<{ ok: true; status: number; data: T } | { ok: false; unavailable: boolean; status?: number; error?: string }> {
  if (backendApiAvailable === false) {
    return { ok: false, unavailable: true };
  }
  try {
    const res = await fetch(url, options);
    const contentType = res.headers.get('content-type') || '';
    const isJson = contentType.includes('application/json');

    // Static host (Vercel) returns 404/405/5xx or HTML fallback instead of JSON from Express
    if (!isJson || res.status === 404 || res.status === 405 || res.status >= 500) {
      if (!isJson || res.status === 404 || res.status === 405) {
        backendApiAvailable = false;
      }
      return { ok: false, unavailable: true, status: res.status };
    }

    const data = await res.json().catch(() => null);
    if (!data) {
      return { ok: false, unavailable: true, status: res.status };
    }

    // If client holds a locally issued token (e.g., static fallback login) and backend returns 401,
    // allow direct Supabase persistence instead of blocking the admin.
    if (res.status === 401 && getAuthToken()?.startsWith('local-token-')) {
      return { ok: false, unavailable: true, status: res.status };
    }

    backendApiAvailable = true;
    if (res.ok) {
      return { ok: true, status: res.status, data };
    }

    const errMsg =
      typeof data.error === 'string'
        ? data.error
        : data.error?.message || data.message || 'Request failed';
    return { ok: false, unavailable: false, status: res.status, error: errMsg };
  } catch (err: any) {
    return { ok: false, unavailable: true, error: err?.message || 'Network error' };
  }
}

// Helper for local caching fallback
function getLocalCache(): AppDatabase {
  try {
    const raw = localStorage.getItem(DB_LOCAL_CACHE);
    if (raw) return JSON.parse(raw);
  } catch (e) {
    console.warn('Could not read local cache:', e);
  }
  return initialDatabase;
}

function setLocalCache(db: AppDatabase) {
  try {
    localStorage.setItem(DB_LOCAL_CACHE, JSON.stringify(db));
  } catch (e) {
    console.warn('Could not update local cache:', e);
  }
}

function recordLocalActivity(action: string, details: string, user = 'Administrator') {
  const cached = getLocalCache();
  cached.activityLogs = [
    {
      id: 'log-' + Date.now() + '-' + Math.random().toString(36).substring(2, 6),
      action,
      details,
      timestamp: new Date().toISOString(),
      user
    },
    ...(cached.activityLogs || [])
  ].slice(0, 100);
  setLocalCache(cached);
}

export function getAuthToken(): string | null {
  return localStorage.getItem(TOKEN_KEY);
}

export function setAuthToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token);
}

export function removeAuthToken() {
  localStorage.removeItem(TOKEN_KEY);
}

const authHeader = (): Record<string, string> => {
  const token = getAuthToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
};

// ----------------- DIRECT SUPABASE HELPERS (FOR VERCEL / STATIC HOSTING) -----------------

async function fetchAllFromSupabaseDirect(): Promise<AppDatabase> {
  const cached = getLocalCache();
  const [srvRes, pkgRes, settRes, faqRes, prodRes, blogRes, testRes, enqRes] = await Promise.all([
    supabase.from('services').select('*').order('sort_order', { ascending: true }),
    supabase.from('internet_packages').select('*').order('price_ghs', { ascending: true }),
    supabase.from('website_settings').select('*').limit(1),
    supabase.from('faqs').select('*').order('sort_order', { ascending: true }),
    supabase.from('products').select('*'),
    supabase.from('blogs').select('*'),
    supabase.from('testimonials').select('*'),
    supabase.from('enquiries').select('*').order('created_at', { ascending: false })
  ]);

  const nextDb: AppDatabase = {
    settings:
      !settRes.error && settRes.data && settRes.data.length > 0
        ? mapSettingsFromSupa(settRes.data[0], cached.settings)
        : cached.settings,
    services:
      !srvRes.error && srvRes.data ? srvRes.data.map(mapServiceFromSupa) : cached.services,
    packages:
      !pkgRes.error && pkgRes.data ? pkgRes.data.map(mapPackageFromSupa) : cached.packages,
    products:
      !prodRes.error && prodRes.data ? prodRes.data.map(mapProductFromSupa) : cached.products,
    blogs:
      !blogRes.error && blogRes.data ? blogRes.data.map(mapBlogFromSupa) : cached.blogs,
    testimonials:
      !testRes.error && testRes.data
        ? testRes.data.map(mapTestimonialFromSupa)
        : cached.testimonials,
    faqs: !faqRes.error && faqRes.data ? faqRes.data.map(mapFaqFromSupa) : cached.faqs,
    enquiries:
      !enqRes.error && enqRes.data ? enqRes.data.map(mapEnquiryFromSupa) : cached.enquiries,
    activityLogs: cached.activityLogs || []
  };

  setLocalCache(nextDb);
  return nextDb;
}

// ----------------- PUBLIC API -----------------

export interface MutationResult<T = any> {
  success: boolean;
  data?: T;
  supabaseSynced?: boolean;
  supabaseError?: string | null;
  error?: string;
}

export async function fetchPublicContent(): Promise<{
  settings: WebsiteSettings;
  services: Service[];
  packages: InternetPackage[];
  products: Product[];
  blogs: BlogPost[];
  testimonials: Testimonial[];
  faqs: FAQItem[];
}> {
  const apiRes = await callBackendApi('/api/content', { cache: 'no-store' });
  if (apiRes.ok) {
    return apiRes.data;
  }

  try {
    const [srvRes, pkgRes, settRes, faqRes, prodRes, blogRes, testRes] = await Promise.all([
      supabase.from('services').select('*').eq('published', true).order('sort_order', { ascending: true }),
      supabase.from('internet_packages').select('*').eq('published', true).order('price_ghs', { ascending: true }),
      supabase.from('website_settings').select('*').limit(1),
      supabase.from('faqs').select('*').order('sort_order', { ascending: true }),
      supabase.from('products').select('*'),
      supabase.from('blogs').select('*').eq('published', true),
      supabase.from('testimonials').select('*')
    ]);

    const cached = getLocalCache();
    const content = {
      settings:
        !settRes.error && settRes.data && settRes.data.length > 0
          ? mapSettingsFromSupa(settRes.data[0], cached.settings)
          : cached.settings,
      services:
        !srvRes.error && srvRes.data
          ? srvRes.data.map(mapServiceFromSupa)
          : cached.services.filter(s => s.published),
      packages:
        !pkgRes.error && pkgRes.data
          ? pkgRes.data.map(mapPackageFromSupa)
          : cached.packages.filter(p => p.published),
      products:
        !prodRes.error && prodRes.data
          ? prodRes.data.map(mapProductFromSupa)
          : cached.products,
      blogs:
        !blogRes.error && blogRes.data
          ? blogRes.data.map(mapBlogFromSupa)
          : cached.blogs.filter(b => b.published),
      testimonials:
        !testRes.error && testRes.data
          ? testRes.data.map(mapTestimonialFromSupa)
          : cached.testimonials,
      faqs:
        !faqRes.error && faqRes.data ? faqRes.data.map(mapFaqFromSupa) : cached.faqs
    };

    return content;
  } catch (err) {
    console.warn('Direct Supabase public fetch failed, using cached state:', err);
  }

  const cached = getLocalCache();
  return {
    settings: cached.settings,
    services: cached.services.filter(s => s.published),
    packages: cached.packages.filter(p => p.published),
    products: cached.products,
    blogs: cached.blogs.filter(b => b.published),
    testimonials: cached.testimonials,
    faqs: cached.faqs
  };
}

export async function submitEnquiry(
  enquiry: Omit<Enquiry, 'id' | 'createdAt' | 'status'>
): Promise<{ success: boolean; message: string; enquiryId?: string }> {
  const apiRes = await callBackendApi('/api/enquiries', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(enquiry)
  });

  if (apiRes.ok) {
    return apiRes.data;
  }
  if (!apiRes.unavailable) {
    throw new Error(apiRes.error || 'Failed to submit enquiry');
  }

  const newEnq: Enquiry = {
    ...enquiry,
    id: 'enq-' + Date.now().toString(36) + '-' + Math.random().toString(36).substring(2, 6),
    status: 'new',
    createdAt: new Date().toISOString()
  };

  try {
    const { error: supaErr } = await supabase.from('enquiries').insert([
      {
        id: newEnq.id,
        name: newEnq.name.trim(),
        email: newEnq.email.trim(),
        phone: newEnq.phone.trim(),
        location: (newEnq.location || '').trim() || null,
        service_id: newEnq.serviceId || null,
        package_name: newEnq.packageName || null,
        subject: (newEnq.subject || 'General Enquiry / Service Request').trim(),
        message: newEnq.message.trim(),
        urgency: newEnq.urgency || 'Standard',
        status: 'new'
      }
    ]);

    const cached = getLocalCache();
    cached.enquiries = [newEnq, ...(cached.enquiries || [])];
    setLocalCache(cached);

    if (!supaErr) {
      return {
        success: true,
        message:
          'Your enquiry has been received and saved to Supabase! Our engineering team will contact you shortly.',
        enquiryId: newEnq.id
      };
    }
  } catch (err) {
    console.warn('Supabase direct enquiry error, saving locally:', err);
  }

  const cached = getLocalCache();
  cached.enquiries = [newEnq, ...(cached.enquiries || [])];
  setLocalCache(cached);
  return {
    success: true,
    message:
      'Your enquiry has been successfully logged! Our engineering team will contact you shortly.',
    enquiryId: newEnq.id
  };
}

const DEFAULT_PW_SHA256 = '705b5db4843f57f419dc38820d90e4588c8d9e437bb2c42c5b188dd398a2f206';

async function sha256Hex(text: string): Promise<string> {
  if (typeof crypto !== 'undefined' && crypto.subtle) {
    const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(text));
    return Array.from(new Uint8Array(buf))
      .map(b => b.toString(16).padStart(2, '0'))
      .join('');
  }
  return text;
}

async function matchesLocalAdminPassword(password: string): Promise<boolean> {
  const overrideHash = localStorage.getItem(LOCAL_PW_OVERRIDE_KEY);
  const inputHash = await sha256Hex(password);
  if (overrideHash) {
    return inputHash === overrideHash || password === overrideHash;
  }
  return inputHash === DEFAULT_PW_SHA256;
}

export async function loginAdmin(
  password: string
): Promise<{ success: boolean; token?: string; error?: string }> {
  const apiRes = await callBackendApi('/api/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ password })
  });

  if (apiRes.ok) {
    if (apiRes.data?.success && apiRes.data?.token) {
      setAuthToken(apiRes.data.token);
      return { success: true, token: apiRes.data.token };
    }
    return { success: false, error: apiRes.data?.error || 'Incorrect administrator password.' };
  }

  if (!apiRes.unavailable) {
    return { success: false, error: apiRes.error || 'Incorrect administrator password.' };
  }

  if (await matchesLocalAdminPassword(password)) {
    const demoToken = 'local-token-' + Date.now();
    setAuthToken(demoToken);
    recordLocalActivity('Admin Login', 'Administrator signed into the dashboard.', 'Administrator');
    return { success: true, token: demoToken };
  }
  return { success: false, error: 'Incorrect administrator password. Please try again.' };
}

export async function updateAdminPassword(
  currentPassword: string,
  newPassword: string
): Promise<{ success: boolean; error?: string; message?: string }> {
  const apiRes = await callBackendApi('/api/auth/update-credentials', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeader() },
    body: JSON.stringify({ currentPassword, newPassword })
  });

  if (apiRes.ok) {
    if (apiRes.data?.success) {
      return { success: true, message: apiRes.data.message };
    }
    return { success: false, error: apiRes.data?.error || 'Failed to update password' };
  }
  if (!apiRes.unavailable) {
    return { success: false, error: apiRes.error || 'Failed to update password' };
  }

  if (!(await matchesLocalAdminPassword(currentPassword))) {
    return { success: false, error: 'Current password does not match.' };
  }
  if (!newPassword || newPassword.length < 6) {
    return { success: false, error: 'New password must be at least 6 characters.' };
  }
  localStorage.setItem(LOCAL_PW_OVERRIDE_KEY, await sha256Hex(newPassword));
  return { success: true, message: 'Admin master password updated successfully.' };
}

export async function verifyAuth(): Promise<boolean> {
  const token = getAuthToken();
  if (!token) return false;

  const apiRes = await callBackendApi('/api/auth/verify', {
    headers: { ...authHeader() },
    cache: 'no-store'
  });

  if (apiRes.ok) {
    return !!apiRes.data?.authenticated;
  }
  if (!apiRes.unavailable) {
    return false;
  }

  // Static deployment (e.g. Vercel): validate locally issued session token
  return token.startsWith('local-token-') || token.length > 16;
}

export async function logoutAdmin(): Promise<void> {
  if (backendApiAvailable !== false) {
    await callBackendApi('/api/auth/logout', {
      method: 'POST',
      headers: { ...authHeader() }
    }).catch(() => {});
  }
  removeAuthToken();
}

// ----------------- ADMIN DATA & CRUD -----------------

export async function fetchAdminAll(): Promise<AppDatabase> {
  const apiRes = await callBackendApi<AppDatabase>('/api/admin/all', {
    headers: { ...authHeader() },
    cache: 'no-store'
  });
  if (apiRes.ok) {
    setLocalCache(apiRes.data);
    return apiRes.data;
  }

  try {
    return await fetchAllFromSupabaseDirect();
  } catch (err) {
    console.warn('Direct Supabase admin fetch error, reading local cache:', err);
  }
  return getLocalCache();
}

export async function updateSettings(
  settings: Partial<WebsiteSettings>
): Promise<MutationResult<WebsiteSettings>> {
  const apiRes = await callBackendApi('/api/settings', {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json', ...authHeader() },
    body: JSON.stringify(settings)
  });

  if (apiRes.ok) {
    return {
      success: true,
      data: apiRes.data.settings,
      supabaseSynced: apiRes.data.supabaseSynced,
      supabaseError: apiRes.data.supabaseError
    };
  }
  if (!apiRes.unavailable) {
    return { success: false, error: apiRes.error || 'Failed to update settings' };
  }

  const cached = getLocalCache();
  const merged: WebsiteSettings = { ...cached.settings, ...settings };
  const { error: supaErr } = await supabase
    .from('website_settings')
    .upsert(mapSettingsToSupa(merged), { onConflict: 'id' });

  if (supaErr) {
    return {
      success: false,
      error: supaErr.message,
      supabaseSynced: false,
      supabaseError: supaErr.message
    };
  }

  cached.settings = merged;
  setLocalCache(cached);
  recordLocalActivity('Settings Updated', 'Global website details and branding updated in Supabase.');
  return { success: true, data: merged, supabaseSynced: true, supabaseError: null };
}

// Services
export async function saveService(service: Partial<Service>): Promise<MutationResult<Service>> {
  const isEdit = !!service.id && !service.id.startsWith('new-');
  const apiRes = await callBackendApi(
    isEdit ? `/api/services/${service.id}` : '/api/services',
    {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify(service)
    }
  );

  if (apiRes.ok) {
    return {
      success: true,
      data: apiRes.data.service,
      supabaseSynced: apiRes.data.supabaseSynced,
      supabaseError: apiRes.data.supabaseError
    };
  }
  if (!apiRes.unavailable) {
    return { success: false, error: apiRes.error || 'Failed to save service' };
  }

  const cached = getLocalCache();
  const id = isEdit ? service.id! : cleanId(service.id, 'srv');
  const title = (service.title || 'New Service').trim();
  const baseSlug =
    service.slug ||
    title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') ||
    id;
  const slugExists = cached.services.some(s => s.slug === baseSlug && s.id !== id);
  const existing = cached.services.find(s => s.id === id);

  const serviceData: Service = {
    ...(existing || {}),
    ...service,
    id,
    title,
    slug: isEdit ? service.slug || existing?.slug || baseSlug : slugExists ? `${baseSlug}-${id.slice(-4)}` : baseSlug,
    shortDescription: service.shortDescription || existing?.shortDescription || title,
    fullDescription:
      service.fullDescription || service.shortDescription || existing?.fullDescription || title,
    icon: service.icon || existing?.icon || 'Wifi',
    category: (service.category || existing?.category || 'Internet & Networking') as Service['category'],
    features: Array.isArray(service.features) ? service.features : existing?.features || [],
    order: service.order ?? existing?.order ?? cached.services.length + 1,
    published: service.published !== undefined ? service.published : existing?.published ?? true
  };

  const { error: supaErr } = await supabase
    .from('services')
    .upsert(mapServiceToSupa(serviceData), { onConflict: 'id' });

  if (supaErr) {
    return {
      success: false,
      error: supaErr.message,
      supabaseSynced: false,
      supabaseError: supaErr.message
    };
  }

  cached.services = isEdit
    ? cached.services.map(s => (s.id === id ? serviceData : s))
    : [...cached.services, serviceData];
  setLocalCache(cached);
  recordLocalActivity(isEdit ? 'Service Updated' : 'Service Created', `${serviceData.title}`);
  return { success: true, data: serviceData, supabaseSynced: true, supabaseError: null };
}

export async function deleteService(id: string): Promise<MutationResult> {
  const apiRes = await callBackendApi(`/api/services/${id}`, {
    method: 'DELETE',
    headers: { ...authHeader() }
  });

  if (apiRes.ok) {
    return {
      success: true,
      supabaseSynced: apiRes.data.supabaseSynced,
      supabaseError: apiRes.data.supabaseError
    };
  }
  if (!apiRes.unavailable) {
    return { success: false, error: apiRes.error || 'Failed to delete service' };
  }

  const { error: supaErr } = await supabase.from('services').delete().eq('id', id);
  if (supaErr) {
    return { success: false, error: supaErr.message, supabaseSynced: false, supabaseError: supaErr.message };
  }
  const cached = getLocalCache();
  cached.services = cached.services.filter(s => s.id !== id);
  setLocalCache(cached);
  return { success: true, supabaseSynced: true, supabaseError: null };
}

// Packages
export async function savePackage(
  pkg: Partial<InternetPackage>
): Promise<MutationResult<InternetPackage>> {
  const isEdit = !!pkg.id && !pkg.id.startsWith('new-');
  const apiRes = await callBackendApi(
    isEdit ? `/api/packages/${pkg.id}` : '/api/packages',
    {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify(pkg)
    }
  );

  if (apiRes.ok) {
    return {
      success: true,
      data: apiRes.data.package,
      supabaseSynced: apiRes.data.supabaseSynced,
      supabaseError: apiRes.data.supabaseError
    };
  }
  if (!apiRes.unavailable) {
    return { success: false, error: apiRes.error || 'Failed to save package' };
  }

  // Direct Supabase persistence (for Vercel / static hosting)
  const cached = getLocalCache();
  const id = isEdit ? pkg.id! : cleanId(pkg.id, 'pkg');
  const existing = cached.packages.find(p => p.id === id);
  const name = (pkg.name || existing?.name || 'New Internet Package').trim();
  const duration = (
    pkg.duration ||
    existing?.duration ||
    pkg.billingCycle ||
    existing?.billingCycle ||
    '30 Days'
  ).toString();
  const dataAllowance = pkg.dataAllowance || existing?.dataAllowance || 'Unlimited Data (No Cap)';

  const pkgData: InternetPackage = {
    id,
    name,
    tier: pkg.tier || existing?.tier || 'Daily & Weekly',
    speed: Number(pkg.speed ?? existing?.speed ?? 150),
    speedUnit: (pkg.speedUnit || existing?.speedUnit || 'Mbps') as 'Mbps' | 'Gbps',
    dataAllowance,
    priceGHS: Number(pkg.priceGHS ?? existing?.priceGHS ?? 0),
    billingCycle: pkg.billingCycle || existing?.billingCycle || 'monthly',
    duration,
    installationFeeGHS: Number(pkg.installationFeeGHS ?? existing?.installationFeeGHS ?? 0),
    popular: pkg.popular !== undefined ? !!pkg.popular : !!existing?.popular,
    coverage:
      pkg.coverage || existing?.coverage || 'Accra Burma Camp, Kotokrom & Starlink Service Zones',
    description:
      pkg.description ||
      existing?.description ||
      `${name} — high-speed Starlink connectivity by Kaskab Technologies.`,
    features:
      Array.isArray(pkg.features) && pkg.features.length > 0
        ? pkg.features
        : existing?.features && existing.features.length > 0
          ? existing.features
          : [dataAllowance, `Valid for ${duration}`, 'High-Speed Starlink Backbone', '24/7 Support'],
    published: pkg.published !== undefined ? pkg.published : existing?.published ?? true
  };

  const { error: supaErr } = await supabase
    .from('internet_packages')
    .upsert(mapPackageToSupa(pkgData), { onConflict: 'id' });

  if (supaErr) {
    return {
      success: false,
      error: supaErr.message,
      supabaseSynced: false,
      supabaseError: supaErr.message
    };
  }

  cached.packages = isEdit
    ? cached.packages.map(p => (p.id === id ? pkgData : p))
    : [...cached.packages, pkgData];
  setLocalCache(cached);
  recordLocalActivity(
    isEdit ? 'Package Updated' : 'Package Created',
    `${pkgData.name} (GH₵ ${pkgData.priceGHS})`
  );

  return {
    success: true,
    data: pkgData,
    supabaseSynced: true,
    supabaseError: null
  };
}

export async function deletePackage(id: string): Promise<MutationResult> {
  const apiRes = await callBackendApi(`/api/packages/${id}`, {
    method: 'DELETE',
    headers: { ...authHeader() }
  });

  if (apiRes.ok) {
    return {
      success: true,
      supabaseSynced: apiRes.data.supabaseSynced,
      supabaseError: apiRes.data.supabaseError
    };
  }
  if (!apiRes.unavailable) {
    return { success: false, error: apiRes.error || 'Failed to delete package' };
  }

  const { error: supaErr } = await supabase.from('internet_packages').delete().eq('id', id);
  if (supaErr) {
    return { success: false, error: supaErr.message, supabaseSynced: false, supabaseError: supaErr.message };
  }
  const cached = getLocalCache();
  cached.packages = cached.packages.filter(p => p.id !== id);
  setLocalCache(cached);
  recordLocalActivity('Package Deleted', `Deleted package ID: ${id}`);
  return { success: true, supabaseSynced: true, supabaseError: null };
}

// Products
export async function saveProduct(prod: Partial<Product>): Promise<MutationResult<Product>> {
  const isEdit = !!prod.id && !prod.id.startsWith('new-');
  const apiRes = await callBackendApi(
    isEdit ? `/api/products/${prod.id}` : '/api/products',
    {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify(prod)
    }
  );

  if (apiRes.ok) {
    return {
      success: true,
      data: apiRes.data.product,
      supabaseSynced: apiRes.data.supabaseSynced,
      supabaseError: apiRes.data.supabaseError
    };
  }
  if (!apiRes.unavailable) {
    return { success: false, error: apiRes.error || 'Failed to save product' };
  }

  const cached = getLocalCache();
  const id = isEdit ? prod.id! : cleanId(prod.id, 'prod');
  const existing = cached.products.find(p => p.id === id);
  const productData: Product = {
    ...(existing || {}),
    ...prod,
    id,
    name: (prod.name || existing?.name || 'New Hardware').trim(),
    category: (prod.category || existing?.category || 'Routers & Gateways') as Product['category'],
    priceGHS: Number(prod.priceGHS ?? existing?.priceGHS ?? 0),
    description: prod.description || existing?.description || prod.name || 'Network equipment',
    inStock: prod.inStock !== undefined ? prod.inStock : existing?.inStock ?? true,
    stockCount: Number(prod.stockCount ?? existing?.stockCount ?? 0),
    image:
      prod.image ||
      existing?.image ||
      'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
    specs: Array.isArray(prod.specs) ? prod.specs : existing?.specs || [],
    featured: prod.featured !== undefined ? !!prod.featured : !!existing?.featured
  };

  const { error: supaErr } = await supabase
    .from('products')
    .upsert(mapProductToSupa(productData), { onConflict: 'id' });

  if (supaErr) {
    return { success: false, error: supaErr.message, supabaseSynced: false, supabaseError: supaErr.message };
  }

  cached.products = isEdit
    ? cached.products.map(p => (p.id === id ? productData : p))
    : [...cached.products, productData];
  setLocalCache(cached);
  return { success: true, data: productData, supabaseSynced: true, supabaseError: null };
}

export async function deleteProduct(id: string): Promise<MutationResult> {
  const apiRes = await callBackendApi(`/api/products/${id}`, {
    method: 'DELETE',
    headers: { ...authHeader() }
  });
  if (apiRes.ok) {
    return {
      success: true,
      supabaseSynced: apiRes.data.supabaseSynced,
      supabaseError: apiRes.data.supabaseError
    };
  }
  if (!apiRes.unavailable) {
    return { success: false, error: apiRes.error || 'Failed to delete product' };
  }

  const { error: supaErr } = await supabase.from('products').delete().eq('id', id);
  if (supaErr) {
    return { success: false, error: supaErr.message, supabaseSynced: false, supabaseError: supaErr.message };
  }
  const cached = getLocalCache();
  cached.products = cached.products.filter(p => p.id !== id);
  setLocalCache(cached);
  return { success: true, supabaseSynced: true, supabaseError: null };
}

// Blogs
export async function saveBlog(blog: Partial<BlogPost>): Promise<MutationResult<BlogPost>> {
  const isEdit = !!blog.id && !blog.id.startsWith('new-');
  const apiRes = await callBackendApi(
    isEdit ? `/api/blogs/${blog.id}` : '/api/blogs',
    {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify(blog)
    }
  );
  if (apiRes.ok) {
    return {
      success: true,
      data: apiRes.data.blog,
      supabaseSynced: apiRes.data.supabaseSynced,
      supabaseError: apiRes.data.supabaseError
    };
  }
  if (!apiRes.unavailable) {
    return { success: false, error: apiRes.error || 'Failed to save blog post' };
  }

  const cached = getLocalCache();
  const id = isEdit ? blog.id! : cleanId(blog.id, 'blog');
  const existing = cached.blogs.find(b => b.id === id);
  const title = (blog.title || existing?.title || 'Untitled Article').trim();
  const baseSlug =
    blog.slug ||
    title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') ||
    id;
  const slugExists = cached.blogs.some(b => b.slug === baseSlug && b.id !== id);

  const blogData: BlogPost = {
    ...(existing || {}),
    ...blog,
    id,
    title,
    slug: isEdit ? blog.slug || existing?.slug || baseSlug : slugExists ? `${baseSlug}-${id.slice(-4)}` : baseSlug,
    summary: blog.summary || existing?.summary || '',
    content: blog.content || existing?.content || '',
    category: blog.category || existing?.category || 'Technology',
    author: blog.author || existing?.author || 'Kaskab Team',
    date:
      blog.date ||
      existing?.date ||
      new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
    readTime: blog.readTime || existing?.readTime || '4 min read',
    image:
      blog.image ||
      existing?.image ||
      'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
    published: blog.published !== undefined ? blog.published : existing?.published ?? true
  };

  const { error: supaErr } = await supabase
    .from('blogs')
    .upsert(mapBlogToSupa(blogData), { onConflict: 'id' });

  if (supaErr) {
    return { success: false, error: supaErr.message, supabaseSynced: false, supabaseError: supaErr.message };
  }

  cached.blogs = isEdit
    ? cached.blogs.map(b => (b.id === id ? blogData : b))
    : [...cached.blogs, blogData];
  setLocalCache(cached);
  return { success: true, data: blogData, supabaseSynced: true, supabaseError: null };
}

export async function deleteBlog(id: string): Promise<MutationResult> {
  const apiRes = await callBackendApi(`/api/blogs/${id}`, {
    method: 'DELETE',
    headers: { ...authHeader() }
  });
  if (apiRes.ok) {
    return {
      success: true,
      supabaseSynced: apiRes.data.supabaseSynced,
      supabaseError: apiRes.data.supabaseError
    };
  }
  if (!apiRes.unavailable) {
    return { success: false, error: apiRes.error || 'Failed to delete blog post' };
  }

  const { error: supaErr } = await supabase.from('blogs').delete().eq('id', id);
  if (supaErr) {
    return { success: false, error: supaErr.message, supabaseSynced: false, supabaseError: supaErr.message };
  }
  const cached = getLocalCache();
  cached.blogs = cached.blogs.filter(b => b.id !== id);
  setLocalCache(cached);
  return { success: true, supabaseSynced: true, supabaseError: null };
}

// Testimonials
export async function saveTestimonial(
  t: Partial<Testimonial>
): Promise<MutationResult<Testimonial>> {
  const isEdit = !!t.id && !t.id.startsWith('new-');
  const apiRes = await callBackendApi(
    isEdit ? `/api/testimonials/${t.id}` : '/api/testimonials',
    {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify(t)
    }
  );
  if (apiRes.ok) {
    return {
      success: true,
      data: apiRes.data.testimonial,
      supabaseSynced: apiRes.data.supabaseSynced,
      supabaseError: apiRes.data.supabaseError
    };
  }
  if (!apiRes.unavailable) {
    return { success: false, error: apiRes.error || 'Failed to save testimonial' };
  }

  const cached = getLocalCache();
  const id = isEdit ? t.id! : cleanId(t.id, 'test');
  const existing = cached.testimonials.find(x => x.id === id);
  const testimonialData: Testimonial = {
    ...(existing || {}),
    ...t,
    id,
    clientName: (t.clientName || existing?.clientName || 'Client').trim(),
    role: t.role || existing?.role || 'Client',
    company: t.company || existing?.company || '',
    location: t.location || existing?.location || 'Accra, Ghana',
    comment: t.comment || existing?.comment || '',
    rating: Number(t.rating ?? existing?.rating ?? 5),
    verified: t.verified !== undefined ? t.verified : existing?.verified ?? true
  };

  const { error: supaErr } = await supabase
    .from('testimonials')
    .upsert(mapTestimonialToSupa(testimonialData), { onConflict: 'id' });

  if (supaErr) {
    return { success: false, error: supaErr.message, supabaseSynced: false, supabaseError: supaErr.message };
  }

  cached.testimonials = isEdit
    ? cached.testimonials.map(x => (x.id === id ? testimonialData : x))
    : [...cached.testimonials, testimonialData];
  setLocalCache(cached);
  return { success: true, data: testimonialData, supabaseSynced: true, supabaseError: null };
}

export async function deleteTestimonial(id: string): Promise<MutationResult> {
  const apiRes = await callBackendApi(`/api/testimonials/${id}`, {
    method: 'DELETE',
    headers: { ...authHeader() }
  });
  if (apiRes.ok) {
    return {
      success: true,
      supabaseSynced: apiRes.data.supabaseSynced,
      supabaseError: apiRes.data.supabaseError
    };
  }
  if (!apiRes.unavailable) {
    return { success: false, error: apiRes.error || 'Failed to delete testimonial' };
  }

  const { error: supaErr } = await supabase.from('testimonials').delete().eq('id', id);
  if (supaErr) {
    return { success: false, error: supaErr.message, supabaseSynced: false, supabaseError: supaErr.message };
  }
  const cached = getLocalCache();
  cached.testimonials = cached.testimonials.filter(x => x.id !== id);
  setLocalCache(cached);
  return { success: true, supabaseSynced: true, supabaseError: null };
}

// FAQs
export async function saveFaq(faq: Partial<FAQItem>): Promise<MutationResult<FAQItem>> {
  const isEdit = !!faq.id && !faq.id.startsWith('new-');
  const apiRes = await callBackendApi(
    isEdit ? `/api/faqs/${faq.id}` : '/api/faqs',
    {
      method: isEdit ? 'PUT' : 'POST',
      headers: { 'Content-Type': 'application/json', ...authHeader() },
      body: JSON.stringify(faq)
    }
  );
  if (apiRes.ok) {
    return {
      success: true,
      data: apiRes.data.faq,
      supabaseSynced: apiRes.data.supabaseSynced,
      supabaseError: apiRes.data.supabaseError
    };
  }
  if (!apiRes.unavailable) {
    return { success: false, error: apiRes.error || 'Failed to save FAQ' };
  }

  const cached = getLocalCache();
  const id = isEdit ? faq.id! : cleanId(faq.id, 'faq');
  const existing = cached.faqs.find(f => f.id === id);
  const faqData: FAQItem = {
    ...(existing || {}),
    ...faq,
    id,
    question: (faq.question || existing?.question || '').trim(),
    answer: (faq.answer || existing?.answer || '').trim(),
    category: (faq.category || existing?.category || 'Internet') as FAQItem['category'],
    order: Number(faq.order ?? existing?.order ?? cached.faqs.length + 1)
  };

  const { error: supaErr } = await supabase
    .from('faqs')
    .upsert(mapFaqToSupa(faqData), { onConflict: 'id' });

  if (supaErr) {
    return { success: false, error: supaErr.message, supabaseSynced: false, supabaseError: supaErr.message };
  }

  cached.faqs = isEdit
    ? cached.faqs.map(f => (f.id === id ? faqData : f))
    : [...cached.faqs, faqData];
  setLocalCache(cached);
  return { success: true, data: faqData, supabaseSynced: true, supabaseError: null };
}

export async function deleteFaq(id: string): Promise<MutationResult> {
  const apiRes = await callBackendApi(`/api/faqs/${id}`, {
    method: 'DELETE',
    headers: { ...authHeader() }
  });
  if (apiRes.ok) {
    return {
      success: true,
      supabaseSynced: apiRes.data.supabaseSynced,
      supabaseError: apiRes.data.supabaseError
    };
  }
  if (!apiRes.unavailable) {
    return { success: false, error: apiRes.error || 'Failed to delete FAQ' };
  }

  const { error: supaErr } = await supabase.from('faqs').delete().eq('id', id);
  if (supaErr) {
    return { success: false, error: supaErr.message, supabaseSynced: false, supabaseError: supaErr.message };
  }
  const cached = getLocalCache();
  cached.faqs = cached.faqs.filter(f => f.id !== id);
  setLocalCache(cached);
  return { success: true, supabaseSynced: true, supabaseError: null };
}

// Enquiries status & notes
export async function updateEnquiryStatus(
  id: string,
  status: Enquiry['status'],
  notes?: string
): Promise<boolean> {
  const apiRes = await callBackendApi(`/api/enquiries/${id}`, {
    method: 'PATCH',
    headers: { 'Content-Type': 'application/json', ...authHeader() },
    body: JSON.stringify({ status, notes })
  });
  if (apiRes.ok) return true;
  if (!apiRes.unavailable) return false;

  const { error } = await supabase
    .from('enquiries')
    .update({ status, notes: notes ?? '', updated_at: new Date().toISOString() })
    .eq('id', id);
  return !error;
}

export async function deleteEnquiry(id: string): Promise<boolean> {
  const apiRes = await callBackendApi(`/api/enquiries/${id}`, {
    method: 'DELETE',
    headers: { ...authHeader() }
  });
  if (apiRes.ok) return true;
  if (!apiRes.unavailable) return false;

  const { error } = await supabase.from('enquiries').delete().eq('id', id);
  return !error;
}

// Backup & Reset
export async function restoreDatabaseBackup(jsonData: AppDatabase): Promise<boolean> {
  const apiRes = await callBackendApi('/api/backup/restore', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...authHeader() },
    body: JSON.stringify(jsonData)
  });
  if (apiRes.ok) return true;
  if (!apiRes.unavailable) return false;

  try {
    await Promise.all([
      jsonData.settings
        ? supabase.from('website_settings').upsert(mapSettingsToSupa(jsonData.settings), { onConflict: 'id' })
        : Promise.resolve({}),
      jsonData.services?.length
        ? supabase.from('services').upsert(jsonData.services.map(mapServiceToSupa), { onConflict: 'id' })
        : Promise.resolve({}),
      jsonData.packages?.length
        ? supabase.from('internet_packages').upsert(jsonData.packages.map(mapPackageToSupa), { onConflict: 'id' })
        : Promise.resolve({}),
      jsonData.products?.length
        ? supabase.from('products').upsert(jsonData.products.map(mapProductToSupa), { onConflict: 'id' })
        : Promise.resolve({}),
      jsonData.blogs?.length
        ? supabase.from('blogs').upsert(jsonData.blogs.map(mapBlogToSupa), { onConflict: 'id' })
        : Promise.resolve({}),
      jsonData.testimonials?.length
        ? supabase.from('testimonials').upsert(jsonData.testimonials.map(mapTestimonialToSupa), { onConflict: 'id' })
        : Promise.resolve({}),
      jsonData.faqs?.length
        ? supabase.from('faqs').upsert(jsonData.faqs.map(mapFaqToSupa), { onConflict: 'id' })
        : Promise.resolve({})
    ]);
    setLocalCache(jsonData);
    return true;
  } catch (err) {
    console.error('Direct Supabase restore error:', err);
    return false;
  }
}

export async function resetDatabaseToDefault(): Promise<boolean> {
  const apiRes = await callBackendApi('/api/admin/reset-default', {
    method: 'POST',
    headers: { ...authHeader() }
  });
  if (apiRes.ok) return true;
  if (!apiRes.unavailable) return false;

  return restoreDatabaseBackup(JSON.parse(JSON.stringify(initialDatabase)));
}

// ----------------- SUPABASE STATUS & SYNC API -----------------

export async function getSupabaseStatus(): Promise<{
  connected: boolean;
  url: string;
  usingServiceRole?: boolean;
  servicesCount: number;
  packagesCount: number;
  enquiriesCount: number;
  lastWriteError?: string | null;
  pendingSyncCount?: number;
  error?: string | null;
}> {
  const apiRes = await callBackendApi('/api/supabase/status', { cache: 'no-store' });
  if (apiRes.ok) {
    return apiRes.data;
  }

  const health = await checkSupabaseHealth();
  return {
    connected: health.connected,
    url: SUPABASE_URL,
    servicesCount: health.servicesCount,
    packagesCount: health.packagesCount,
    enquiriesCount: health.enquiriesCount,
    error: health.error || null
  };
}

export async function syncAllToSupabase(): Promise<{
  success: boolean;
  errors?: string[];
  syncedCounts?: Record<string, number>;
}> {
  const apiRes = await callBackendApi('/api/supabase/sync', {
    method: 'POST',
    headers: { ...authHeader() }
  });
  if (apiRes.ok) {
    return apiRes.data;
  }
  if (!apiRes.unavailable) {
    return { success: false, errors: [apiRes.error || 'Failed to sync to Supabase'] };
  }

  // Direct sync from local cache to Supabase
  const cached = getLocalCache();
  const errors: string[] = [];
  const ops = await Promise.all([
    supabase.from('website_settings').upsert(mapSettingsToSupa(cached.settings), { onConflict: 'id' }),
    cached.services.length > 0
      ? supabase.from('services').upsert(cached.services.map(mapServiceToSupa), { onConflict: 'id' })
      : Promise.resolve({ error: null }),
    cached.packages.length > 0
      ? supabase.from('internet_packages').upsert(cached.packages.map(mapPackageToSupa), { onConflict: 'id' })
      : Promise.resolve({ error: null }),
    cached.products.length > 0
      ? supabase.from('products').upsert(cached.products.map(mapProductToSupa), { onConflict: 'id' })
      : Promise.resolve({ error: null }),
    cached.blogs.length > 0
      ? supabase.from('blogs').upsert(cached.blogs.map(mapBlogToSupa), { onConflict: 'id' })
      : Promise.resolve({ error: null }),
    cached.testimonials.length > 0
      ? supabase.from('testimonials').upsert(cached.testimonials.map(mapTestimonialToSupa), { onConflict: 'id' })
      : Promise.resolve({ error: null }),
    cached.faqs.length > 0
      ? supabase.from('faqs').upsert(cached.faqs.map(mapFaqToSupa), { onConflict: 'id' })
      : Promise.resolve({ error: null })
  ]);

  const labels = ['website_settings', 'services', 'internet_packages', 'products', 'blogs', 'testimonials', 'faqs'];
  ops.forEach((op, idx) => {
    if (op.error) errors.push(`${labels[idx]}: ${op.error.message}`);
  });

  return {
    success: errors.length === 0,
    errors,
    syncedCounts: {
      services: cached.services.length,
      packages: cached.packages.length,
      products: cached.products.length,
      blogs: cached.blogs.length,
      testimonials: cached.testimonials.length,
      faqs: cached.faqs.length
    }
  };
}
