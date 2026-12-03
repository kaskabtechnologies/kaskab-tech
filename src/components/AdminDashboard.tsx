import React, { useState, useEffect } from 'react';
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
import {
  loginAdmin,
  verifyAuth,
  logoutAdmin,
  fetchAdminAll,
  updateSettings,
  saveService,
  deleteService,
  savePackage,
  deletePackage,
  saveProduct,
  deleteProduct,
  saveBlog,
  deleteBlog,
  saveTestimonial,
  deleteTestimonial,
  saveFaq,
  deleteFaq,
  updateEnquiryStatus,
  deleteEnquiry,
  restoreDatabaseBackup,
  resetDatabaseToDefault,
  updateAdminPassword,
  getSupabaseStatus,
  syncAllToSupabase
} from '../services/api';
import {
  LayoutDashboard,
  Inbox,
  Layers,
  Zap,
  ShoppingBag,
  BookOpen,
  Quote,
  HelpCircle,
  Settings,
  Lock,
  Key,
  Activity,
  Database,
  LogOut,
  Plus,
  Trash2,
  Edit,
  Check,
  X,
  Search,
  MessageSquare,
  Phone,
  Mail,
  Download,
  Upload,
  RefreshCw,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  ExternalLink,
  ShieldAlert,
  ArrowLeft,
  Copy
} from 'lucide-react';
import { IconRenderer } from './IconRenderer';

const SUPABASE_RLS_FIX_SQL = `DROP POLICY IF EXISTS "Admin full access internet packages" ON internet_packages;
CREATE POLICY "Admin full access internet packages" ON internet_packages FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin full access services" ON services;
CREATE POLICY "Admin full access services" ON services FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin full access settings" ON website_settings;
CREATE POLICY "Admin full access settings" ON website_settings FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin full access products" ON products;
CREATE POLICY "Admin full access products" ON products FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin full access blogs" ON blogs;
CREATE POLICY "Admin full access blogs" ON blogs FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin full access testimonials" ON testimonials;
CREATE POLICY "Admin full access testimonials" ON testimonials FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin full access faqs" ON faqs;
CREATE POLICY "Admin full access faqs" ON faqs FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);

DROP POLICY IF EXISTS "Admin full access enquiries" ON enquiries;
CREATE POLICY "Admin full access enquiries" ON enquiries FOR ALL TO anon, authenticated USING (true) WITH CHECK (true);`;

interface AdminDashboardProps {
  onBackToSite: () => void;
  onRefreshSiteData: () => void;
}

export const AdminDashboard: React.FC<AdminDashboardProps> = ({ onBackToSite, onRefreshSiteData }) => {
  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [checkingAuth, setCheckingAuth] = useState<boolean>(true);

  // Login form state (Password only)
  const [loginPassword, setLoginPassword] = useState('0243019935@Kas');
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Password change state (in Security tab)
  const [currentPassInput, setCurrentPassInput] = useState('');
  const [newPassInput, setNewPassInput] = useState('');
  const [changePassStatus, setChangePassStatus] = useState<string | null>(null);
  const [changePassLoading, setChangePassLoading] = useState(false);

  // Admin Data state
  const [dbData, setDbData] = useState<AppDatabase | null>(null);
  const [loadingData, setLoadingData] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<
    'overview' | 'enquiries' | 'services' | 'packages' | 'products' | 'blogs' | 'testimonials' | 'faqs' | 'settings' | 'security' | 'backup'
  >('overview');

  // Modals & form edit states
  const [editingService, setEditingService] = useState<Partial<Service> | null>(null);
  const [editingPackage, setEditingPackage] = useState<Partial<InternetPackage> | null>(null);
  const [editingProduct, setEditingProduct] = useState<Partial<Product> | null>(null);
  const [editingBlog, setEditingBlog] = useState<Partial<BlogPost> | null>(null);
  const [editingTestimonial, setEditingTestimonial] = useState<Partial<Testimonial> | null>(null);
  const [editingFaq, setEditingFaq] = useState<Partial<FAQItem> | null>(null);
  const [viewingEnquiry, setViewingEnquiry] = useState<Enquiry | null>(null);

  // Success / alert notifications
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [supabaseWarning, setSupabaseWarning] = useState<string | null>(null);
  const [savingItem, setSavingItem] = useState<boolean>(false);
  const [syncingSupa, setSyncingSupa] = useState<boolean>(false);
  const [modalError, setModalError] = useState<string | null>(null);
  const [showRlsSql, setShowRlsSql] = useState<boolean>(false);

  // Search & Filters
  const [enquirySearch, setEnquirySearch] = useState('');
  const [enquiryStatusFilter, setEnquiryStatusFilter] = useState<string>('all');

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 4000);
  };

  const handleSyncCheck = (res: { supabaseSynced?: boolean; supabaseError?: string | null }, successMsg: string) => {
    if (res.supabaseSynced === false) {
      const errText = res.supabaseError || 'Supabase rejected write (check RLS policies).';
      setSupabaseWarning(errText);
      showToast(`${successMsg} (Website updated; Supabase sync needs RLS policy SQL)`);
    } else {
      setSupabaseWarning(null);
      showToast(`${successMsg} Synced to Supabase & Website!`);
    }
  };

  const handleForceSyncSupabase = async () => {
    setSyncingSupa(true);
    const res = await syncAllToSupabase();
    setSyncingSupa(false);
    if (res.success) {
      setSupabaseWarning(null);
      showToast('All packages & catalog data synced to Supabase!');
      await loadAllData();
      onRefreshSiteData();
    } else {
      setSupabaseWarning(res.errors?.[0] || 'Supabase sync blocked by database RLS policy.');
    }
  };

  // Check auth on mount
  useEffect(() => {
    async function check() {
      setCheckingAuth(true);
      const authed = await verifyAuth();
      setIsAuthenticated(authed);
      if (authed) {
        await loadAllData();
      }
      setCheckingAuth(false);
    }
    check();
  }, []);

  const loadAllData = async () => {
    setLoadingData(true);
    const [data, supaStatus] = await Promise.all([
      fetchAdminAll(),
      getSupabaseStatus().catch(() => null)
    ]);
    setDbData(data);
    if (supaStatus?.lastWriteError) {
      setSupabaseWarning(supaStatus.lastWriteError);
    }
    setLoadingData(false);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);

    const res = await loginAdmin(loginPassword);
    if (res.success) {
      setIsAuthenticated(true);
      await loadAllData();
      showToast('Successfully signed in to Admin Dashboard.');
    } else {
      setLoginError(res.error || 'Incorrect administrator password. Please try again.');
    }
    setLoginLoading(false);
  };

  const handleLogout = async () => {
    await logoutAdmin();
    setIsAuthenticated(false);
    showToast('Signed out successfully.');
  };

  // ----------------- RENDER LOGIN SCREEN -----------------
  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center text-slate-300">
        <div className="flex items-center gap-3">
          <RefreshCw className="w-5 h-5 text-cyan-400 animate-spin" />
          <span>Verifying administrator authorization...</span>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-slate-950 tech-grid-pattern flex flex-col justify-center items-center p-4 relative">
        <div className="absolute top-6 left-6">
          <button
            onClick={onBackToSite}
            className="px-3.5 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-slate-300 hover:text-white flex items-center gap-2"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Return to Public Website</span>
          </button>
        </div>

        <div className="max-w-md w-full glass-panel rounded-2xl p-8 border border-slate-800 bg-slate-900/95 shadow-2xl space-y-6">
          <div className="text-center space-y-3">
            <div className="w-16 h-16 rounded-2xl bg-white p-1.5 shadow-xl shadow-cyan-500/20 flex items-center justify-center mx-auto overflow-hidden border border-cyan-500/30">
              <img
                src="/assets/aistudio/WhatsApp_Image_2026-09-12_at_02.44.50LOGO_bcc04fcc.jpeg"
                alt="Kaskab Technologies Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center justify-center gap-1.5">
                <span className="text-2xl font-extrabold text-white font-heading">KASKAB</span>
                <span className="text-2xl font-light text-cyan-400 font-heading">TECH</span>
              </div>
              <span className="text-[10px] uppercase tracking-widest text-cyan-400 font-semibold block">
                Home of IT • Admin Portal
              </span>
            </div>
            <p className="text-xs text-slate-400">
              Enter your master administrator password to access content management.
            </p>
          </div>

          {loginError && (
            <div className="p-3.5 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{loginError}</span>
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-xs">
            <div>
              <label className="block text-slate-300 font-medium mb-1.5 flex items-center justify-between">
                <span>Master Admin Password</span>
                <span className="text-[10px] text-cyan-400/80">Single-Password Access</span>
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-500">
                  <Key className="w-4 h-4 text-cyan-400" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  placeholder="Enter administrator password"
                  value={loginPassword}
                  onChange={e => setLoginPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-3 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 font-mono text-sm"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute inset-y-0 right-0 pr-3.5 flex items-center text-slate-400 hover:text-white"
                  title={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loginLoading}
              className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-slate-950 font-bold flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 disabled:opacity-50 transition-all text-sm"
            >
              <Lock className="w-4 h-4 text-slate-950" />
              <span>{loginLoading ? 'Verifying Password...' : 'Unlock Admin Dashboard'}</span>
            </button>
          </form>

          {/* Quick preset for convenience */}
          <div className="pt-4 border-t border-slate-800 space-y-2">
            <div className="flex items-center justify-between text-[11px]">
              <span className="text-slate-400">Master Password:</span>
              <button
                type="button"
                onClick={() => {
                  setLoginPassword('0243019935@Kas');
                  showToast('Password filled: 0243019935@Kas');
                }}
                className="font-mono text-cyan-400 hover:text-cyan-300 font-semibold bg-cyan-950/40 border border-cyan-800/40 px-2 py-0.5 rounded transition-colors"
                title="Click to fill password"
              >
                0243019935@Kas
              </button>
            </div>
            <p className="text-[10px] text-slate-500 text-center">
              No email required. Authenticate directly using the master admin key.
            </p>
          </div>

        </div>
      </div>
    );
  }

  // ----------------- RENDER ADMIN DASHBOARD -----------------
  const settings = dbData?.settings;
  const services = dbData?.services || [];
  const packages = dbData?.packages || [];
  const products = dbData?.products || [];
  const blogs = dbData?.blogs || [];
  const testimonials = dbData?.testimonials || [];
  const faqs = dbData?.faqs || [];
  const enquiries = dbData?.enquiries || [];
  const activityLogs = dbData?.activityLogs || [];

  const newEnquiriesCount = enquiries.filter(e => e.status === 'new').length;

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 flex flex-col">
      {/* Toast popup */}
      {toastMessage && (
        <div className="fixed top-5 right-5 z-50 px-4 py-3 rounded-xl bg-cyan-950 border border-cyan-500 text-cyan-200 text-xs font-semibold shadow-2xl flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-cyan-400" />
          <span>{toastMessage}</span>
        </div>
      )}

      {/* Admin Top Navbar */}
      <header className="bg-slate-900 border-b border-slate-800 px-4 sm:px-6 py-3 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-white p-0.5 shadow-md overflow-hidden flex items-center justify-center shrink-0">
              <img
                src={settings?.logoUrl || '/assets/aistudio/WhatsApp_Image_2026-09-12_at_02.44.50LOGO_bcc04fcc.jpeg'}
                alt="Kaskab Technologies Logo"
                className="w-full h-full object-contain"
              />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <span className="font-extrabold text-white text-sm">KASKAB TECH</span>
              </div>
              <span className="text-[10px] text-cyan-400 block -mt-1 font-semibold uppercase tracking-wider">
                Home of IT • CMS Portal
              </span>
            </div>
          </div>

          <div className="hidden sm:flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-950/60 border border-emerald-500/30 text-[11px] text-emerald-300 font-mono">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Supabase Connected</span>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={() => {
              onRefreshSiteData();
              onBackToSite();
            }}
            className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 flex items-center gap-1.5 transition-colors"
          >
            <Eye className="w-3.5 h-3.5 text-cyan-400" />
            <span className="hidden sm:inline">View Public Website</span>
          </button>

          <button
            onClick={handleLogout}
            className="px-3 py-1.5 rounded-lg bg-rose-950/60 hover:bg-rose-900 text-rose-300 text-xs flex items-center gap-1.5 transition-colors border border-rose-800/60"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Main Admin Workspace (Sidebar + Content) */}
      <div className="flex-1 flex flex-col md:flex-row">
        
        {/* Sidebar Nav */}
        <aside className="w-full md:w-64 bg-slate-900/70 border-r border-slate-800 p-4 space-y-1 shrink-0">
          <div className="text-[10px] uppercase font-bold tracking-wider text-slate-500 px-3 py-2">
            Website Sections
          </div>

          {[
            { id: 'overview', label: 'Dashboard Overview', icon: LayoutDashboard },
            { id: 'enquiries', label: 'Customer Enquiries', icon: Inbox, badge: newEnquiriesCount },
            { id: 'services', label: 'Services Manager', icon: Layers, count: services.length },
            { id: 'packages', label: 'Internet Packages', icon: Zap, count: packages.length },
            { id: 'products', label: 'Hardware Products', icon: ShoppingBag, count: products.length },
            { id: 'blogs', label: 'Blog & Articles', icon: BookOpen, count: blogs.length },
            { id: 'testimonials', label: 'Client Testimonials', icon: Quote, count: testimonials.length },
            { id: 'faqs', label: 'FAQs Management', icon: HelpCircle, count: faqs.length },
            { id: 'settings', label: 'Company & SEO Settings', icon: Settings },
            { id: 'security', label: 'Admin Security', icon: Lock },
            { id: 'backup', label: 'Backup & Factory Reset', icon: Database },
          ].map(item => {
            const Icon = item.icon;
            const isActive = activeTab === item.id;
            return (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id as any)}
                className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-cyan-500 text-slate-950 font-bold shadow-md'
                    : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <Icon className={`w-4 h-4 ${isActive ? 'text-slate-950' : 'text-slate-400'}`} />
                  <span>{item.label}</span>
                </div>
                {item.badge !== undefined && item.badge > 0 && (
                  <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                    isActive ? 'bg-slate-950 text-cyan-300' : 'bg-cyan-500 text-slate-950'
                  }`}>
                    {item.badge}
                  </span>
                )}
                {item.count !== undefined && !item.badge && (
                  <span className="text-[10px] text-slate-500 font-mono">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}

          <div className="pt-6 border-t border-slate-800/80 mt-6 px-3">
            <span className="text-[10px] text-slate-500 block uppercase font-bold mb-1">
              Live Ghana Server
            </span>
            <p className="text-[11px] text-slate-400">
              Changes reflect immediately on the public website without needing source code edits.
            </p>
          </div>
        </aside>

        {/* Content Body */}
        <main className="flex-1 p-4 sm:p-8 bg-slate-950 overflow-y-auto">

          {/* Global Supabase RLS Sync Warning Banner */}
          {supabaseWarning && (
            <div className="mb-6 max-w-6xl p-4 rounded-2xl bg-amber-950/60 border border-amber-500/50 text-amber-100 text-xs space-y-3 shadow-lg">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <AlertCircle className="w-5 h-5 text-amber-400 shrink-0 mt-0.5" />
                  <div>
                    <div className="font-bold text-amber-300 text-sm">
                      Saved to Website — Action Required in Your Supabase Dashboard
                    </div>
                    <p className="text-amber-200/90 mt-0.5">
                      Supabase returned: <span className="font-mono bg-slate-950/80 px-1.5 py-0.5 rounded text-amber-200">{supabaseWarning}</span>
                    </p>
                    <p className="text-slate-300 mt-1">
                      1) Click <strong>Copy RLS SQL</strong> below &nbsp;→&nbsp; 2) Open your{' '}
                      <a
                        href="https://supabase.com/dashboard/project/miyphgxyaqtqyyheugxr/sql/new"
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-cyan-300 underline font-semibold inline-flex items-center gap-1"
                      >
                        <span>Supabase SQL Editor</span>
                        <ExternalLink className="w-3 h-3" />
                      </a>
                      , paste &amp; click <strong>Run</strong> &nbsp;→&nbsp; 3) Click <strong>Retry Sync</strong>.
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard?.writeText(SUPABASE_RLS_FIX_SQL);
                      showToast('RLS SQL copied! Paste and Run it in your Supabase SQL Editor.');
                    }}
                    className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-amber-500/40 text-amber-200 font-semibold text-xs flex items-center gap-1.5"
                  >
                    <Copy className="w-3.5 h-3.5" />
                    <span>Copy RLS SQL</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowRlsSql(v => !v)}
                    className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-300 font-semibold text-xs"
                  >
                    {showRlsSql ? 'Hide SQL' : 'View SQL'}
                  </button>
                  <button
                    onClick={handleForceSyncSupabase}
                    disabled={syncingSupa}
                    className="px-3.5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 font-bold text-xs flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncingSupa ? 'animate-spin' : ''}`} />
                    <span>{syncingSupa ? 'Syncing...' : 'Retry Sync to Supabase'}</span>
                  </button>
                </div>
              </div>
              {showRlsSql && (
                <pre className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-[11px] font-mono text-cyan-200 overflow-x-auto max-h-48">
                  {SUPABASE_RLS_FIX_SQL}
                </pre>
              )}
            </div>
          )}

          {/* TAB 1: OVERVIEW */}
          {activeTab === 'overview' && (
            <div className="space-y-8 max-w-6xl">
              <div>
                <h1 className="text-2xl font-bold text-white font-heading">
                  Dashboard Overview
                </h1>
                <p className="text-xs text-slate-400 mt-1">
                  Welcome back. Here is an overview of enquiries, published plans, and system activity.
                </p>
              </div>

              {/* Supabase PostgreSQL Integration Banner */}
              <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950/50 via-slate-900 to-cyan-950/40 border border-emerald-500/30 flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 shrink-0">
                    <Database className="w-5 h-5" />
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-white font-bold text-sm">Supabase PostgreSQL Database Connected</span>
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40">
                        LIVE SYNC
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-0.5 font-mono">
                      https://miyphgxyaqtqyyheugxr.supabase.co
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-xs">
                  <div className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
                    <span className="text-emerald-400 font-bold font-mono">{services.length}</span> Services
                  </div>
                  <div className="px-3 py-1.5 rounded-lg bg-slate-950 border border-slate-800 text-slate-300">
                    <span className="text-cyan-400 font-bold font-mono">{packages.length}</span> Internet Plans
                  </div>
                  <button
                    onClick={handleForceSyncSupabase}
                    disabled={syncingSupa}
                    className="px-3 py-1.5 rounded-lg bg-cyan-500/15 hover:bg-cyan-500/25 border border-cyan-500/40 text-cyan-300 font-semibold flex items-center gap-1.5 disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3.5 h-3.5 ${syncingSupa ? 'animate-spin' : ''}`} />
                    <span>{syncingSupa ? 'Syncing...' : 'Sync All to Supabase'}</span>
                  </button>
                </div>
              </div>

              {/* Stats Cards Grid */}
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
                  <span className="text-xs text-slate-400 font-medium">New Enquiries</span>
                  <div className="text-3xl font-extrabold text-cyan-400 font-heading">
                    {newEnquiriesCount}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Total logged: {enquiries.length}
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
                  <span className="text-xs text-slate-400 font-medium">Active Services</span>
                  <div className="text-3xl font-extrabold text-white font-heading">
                    {services.length}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    {services.filter(s => s.published).length} published online
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
                  <span className="text-xs text-slate-400 font-medium">Internet Packages</span>
                  <div className="text-3xl font-extrabold text-white font-heading">
                    {packages.length}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Residential, SME & Enterprise
                  </div>
                </div>

                <div className="p-5 rounded-2xl bg-slate-900 border border-slate-800 space-y-1">
                  <span className="text-xs text-slate-400 font-medium">Catalog Equipment</span>
                  <div className="text-3xl font-extrabold text-white font-heading">
                    {products.length}
                  </div>
                  <div className="text-[11px] text-slate-500">
                    Hardware, Routers & CCTV
                  </div>
                </div>
              </div>

              {/* Recent Enquiries & Recent Activity */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                
                {/* Recent Customer Inquiries Box */}
                <div className="glass-panel rounded-2xl p-6 border border-slate-800 bg-slate-900/80 space-y-4">
                  <div className="flex items-center justify-between">
                    <h3 className="text-base font-bold text-white font-heading flex items-center gap-2">
                      <Inbox className="w-4 h-4 text-cyan-400" />
                      <span>Recent Customer Leads</span>
                    </h3>
                    <button
                      onClick={() => setActiveTab('enquiries')}
                      className="text-xs text-cyan-400 hover:underline font-semibold"
                    >
                      View All
                    </button>
                  </div>

                  <div className="space-y-3">
                    {enquiries.slice(0, 4).map(enq => (
                      <div
                        key={enq.id}
                        onClick={() => {
                          setViewingEnquiry(enq);
                          setActiveTab('enquiries');
                        }}
                        className="p-3.5 rounded-xl bg-slate-950 border border-slate-800/80 hover:border-cyan-500/40 cursor-pointer transition-all flex items-center justify-between"
                      >
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-semibold text-white text-xs">{enq.name}</span>
                            <span className={`text-[9px] uppercase px-2 py-0.5 rounded font-bold ${
                              enq.status === 'new' ? 'bg-cyan-500/20 text-cyan-300' : 'bg-slate-800 text-slate-400'
                            }`}>
                              {enq.status}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-400 truncate max-w-xs mt-0.5">
                            {enq.packageName || enq.subject}
                          </p>
                        </div>
                        <span className="text-[10px] text-slate-500">
                          {new Date(enq.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Audit & Activity Logs */}
                <div className="glass-panel rounded-2xl p-6 border border-slate-800 bg-slate-900/80 space-y-4">
                  <h3 className="text-base font-bold text-white font-heading flex items-center gap-2">
                    <Activity className="w-4 h-4 text-cyan-400" />
                    <span>Recent Administrative Audit Logs</span>
                  </h3>

                  <div className="space-y-3 max-h-80 overflow-y-auto">
                    {activityLogs.slice(0, 6).map(log => (
                      <div key={log.id} className="p-3 rounded-xl bg-slate-950 border border-slate-800 text-xs space-y-1">
                        <div className="flex items-center justify-between">
                          <span className="font-semibold text-cyan-300">{log.action}</span>
                          <span className="text-[10px] text-slate-500">{new Date(log.timestamp).toLocaleTimeString()}</span>
                        </div>
                        <p className="text-slate-400 text-[11px]">{log.details}</p>
                      </div>
                    ))}
                  </div>
                </div>

              </div>
            </div>
          )}

          {/* TAB 2: ENQUIRIES */}
          {activeTab === 'enquiries' && (
            <div className="space-y-6 max-w-6xl">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h1 className="text-2xl font-bold text-white font-heading">Customer Enquiries & Quotes</h1>
                  <p className="text-xs text-slate-400 mt-1">Manage, respond to, and update leads from the website contact and quote builder.</p>
                </div>
              </div>

              {/* Filters */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="relative flex-1 min-w-[220px]">
                  <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search by client name, email, phone..."
                    value={enquirySearch}
                    onChange={e => setEnquirySearch(e.target.value)}
                    className="w-full pl-9 pr-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                  />
                </div>

                <div className="flex items-center gap-1.5">
                  {['all', 'new', 'contacted', 'in_progress', 'closed'].map(st => (
                    <button
                      key={st}
                      onClick={() => setEnquiryStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition-all ${
                        enquiryStatusFilter === st
                          ? 'bg-cyan-500 text-slate-950 font-bold'
                          : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
                      }`}
                    >
                      {st.replace('_', ' ')}
                    </button>
                  ))}
                </div>
              </div>

              {/* Enquiries Table */}
              <div className="glass-panel rounded-2xl border border-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs text-slate-300">
                    <thead className="bg-slate-900/90 text-[11px] uppercase font-bold text-slate-400 border-b border-slate-800">
                      <tr>
                        <th className="p-3.5">Client & Contact</th>
                        <th className="p-3.5">Service / Subject</th>
                        <th className="p-3.5">Location</th>
                        <th className="p-3.5">Status</th>
                        <th className="p-3.5">Date</th>
                        <th className="p-3.5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800/60">
                      {enquiries
                        .filter(e => {
                          const matchesFilter = enquiryStatusFilter === 'all' || e.status === enquiryStatusFilter;
                          const matchesSearch =
                            e.name.toLowerCase().includes(enquirySearch.toLowerCase()) ||
                            e.email.toLowerCase().includes(enquirySearch.toLowerCase()) ||
                            e.phone.includes(enquirySearch);
                          return matchesFilter && matchesSearch;
                        })
                        .map(e => (
                          <tr key={e.id} className="hover:bg-slate-900/40">
                            <td className="p-3.5">
                              <div className="font-bold text-white">{e.name}</div>
                              <div className="text-[11px] text-cyan-400">{e.phone}</div>
                              <div className="text-[10px] text-slate-500">{e.email}</div>
                            </td>
                            <td className="p-3.5">
                              <div className="font-semibold text-slate-200">{e.packageName || e.subject}</div>
                              <div className="text-[11px] text-slate-400 truncate max-w-xs">{e.message}</div>
                            </td>
                            <td className="p-3.5 text-slate-300">{e.location || 'Ghana'}</td>
                            <td className="p-3.5">
                              <select
                                value={e.status}
                                onChange={async (ev) => {
                                  const newSt = ev.target.value as any;
                                  await updateEnquiryStatus(e.id, newSt, e.notes);
                                  await loadAllData();
                                  showToast(`Status updated to ${newSt}`);
                                }}
                                className="px-2 py-1 rounded bg-slate-950 border border-slate-700 text-xs text-white focus:outline-none"
                              >
                                <option value="new">New</option>
                                <option value="contacted">Contacted</option>
                                <option value="in_progress">In Progress</option>
                                <option value="closed">Closed</option>
                              </select>
                            </td>
                            <td className="p-3.5 text-[11px] text-slate-400">
                              {new Date(e.createdAt).toLocaleDateString()}
                            </td>
                            <td className="p-3.5 text-right space-x-2">
                              {/* WhatsApp Reply Button */}
                              <a
                                href={`https://wa.me/${e.phone.replace(/[^0-9]/g, '')}?text=${encodeURIComponent(`Hello ${e.name}, this is Kaskab Technologies responding to your enquiry about ${e.packageName || e.subject}.`)}`}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="p-1.5 rounded-lg bg-emerald-950 text-emerald-400 hover:bg-emerald-900 inline-flex"
                                title="Reply via WhatsApp"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                              </a>

                              {/* Call button */}
                              <a
                                href={`tel:${e.phone}`}
                                className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white inline-flex"
                                title="Call Client"
                              >
                                <Phone className="w-3.5 h-3.5" />
                              </a>

                              {/* Delete button */}
                              <button
                                onClick={async () => {
                                  if (confirm(`Delete enquiry from ${e.name}?`)) {
                                    await deleteEnquiry(e.id);
                                    await loadAllData();
                                    showToast('Enquiry deleted.');
                                  }
                                }}
                                className="p-1.5 rounded-lg bg-rose-950/40 text-rose-400 hover:bg-rose-900 inline-flex"
                                title="Delete"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </td>
                          </tr>
                        ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: SERVICES */}
          {activeTab === 'services' && (
            <div className="space-y-6 max-w-6xl">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-white font-heading">Services Management</h1>
                  <p className="text-xs text-slate-400 mt-1">Add, edit, or toggle visibility of IT & Internet services displayed on the website.</p>
                </div>
                <button
                  onClick={() => setEditingService({
                    id: 'new-' + Date.now(),
                    title: '',
                    slug: '',
                    shortDescription: '',
                    fullDescription: '',
                    icon: 'Wifi',
                    category: 'Internet & Networking',
                    features: ['High-uptime network link', 'Proactive 24/7 monitoring'],
                    published: true,
                    order: services.length + 1
                  })}
                  className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add New Service</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                {services.map(srv => (
                  <div key={srv.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <div className="w-9 h-9 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400">
                          <IconRenderer name={srv.icon} className="w-5 h-5" />
                        </div>
                        <span className={`text-[10px] px-2 py-0.5 rounded font-bold uppercase ${
                          srv.published ? 'bg-emerald-950 text-emerald-300' : 'bg-slate-800 text-slate-400'
                        }`}>
                          {srv.published ? 'Published' : 'Draft'}
                        </span>
                      </div>

                      <h3 className="font-bold text-white text-base font-heading">{srv.title}</h3>
                      <p className="text-xs text-slate-400 line-clamp-2 mt-1">{srv.shortDescription}</p>
                    </div>

                    <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                      <button
                        onClick={() => setEditingService(srv)}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-medium flex items-center gap-1"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>

                      <button
                        onClick={async () => {
                          if (confirm(`Delete service: ${srv.title}?`)) {
                            setDbData(prev => prev ? { ...prev, services: prev.services.filter(s => s.id !== srv.id) } : prev);
                            const res = await deleteService(srv.id);
                            onRefreshSiteData();
                            handleSyncCheck(res, 'Service removed.');
                          }
                        }}
                        className="p-1.5 rounded-lg bg-rose-950/40 text-rose-400 hover:bg-rose-900"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 4: PACKAGES */}
          {activeTab === 'packages' && (
            <div className="space-y-6 max-w-6xl">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-white font-heading">Internet Packages & Pricing</h1>
                  <p className="text-xs text-slate-400 mt-1">Changes added or edited here sync immediately to both Supabase and the public website.</p>
                </div>
                <button
                  onClick={() => {
                    setModalError(null);
                    setEditingPackage({
                      id: 'new-' + Date.now(),
                      name: '',
                      tier: 'Daily & Weekly',
                      speed: 150,
                      speedUnit: 'Mbps',
                      dataAllowance: 'Unlimited Data (No Cap)',
                      priceGHS: 50,
                      billingCycle: 'weekly',
                      duration: '1 Week',
                      installationFeeGHS: 0,
                      coverage: 'Accra Burma Camp, Kotokrom & Starlink Service Zones',
                      description: 'Fast high-speed Starlink internet connection powered by Kaskab Technologies.',
                      features: ['High-Speed Starlink Backbone', 'Unlimited Bandwidth', '24/7 Support'],
                      published: true
                    });
                  }}
                  className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Internet Plan</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {packages.map(pkg => (
                  <div key={pkg.id} className="p-6 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between space-y-4">
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-400 bg-slate-950 px-2 py-0.5 rounded">
                          {pkg.tier}
                        </span>
                        <div className="flex items-center gap-1.5">
                          {pkg.popular && (
                            <span className="text-[10px] font-bold bg-amber-500 text-slate-950 px-2 py-0.5 rounded">
                              Popular
                            </span>
                          )}
                          {pkg.published === false && (
                            <span className="text-[10px] font-bold bg-slate-800 text-slate-400 px-2 py-0.5 rounded">
                              Hidden
                            </span>
                          )}
                        </div>
                      </div>

                      <h3 className="font-bold text-white text-lg font-heading">{pkg.name}</h3>
                      <div className="text-2xl font-extrabold text-cyan-400 font-heading mt-1">
                        GH₵ {Number(pkg.priceGHS).toFixed(2)} <span className="text-xs text-slate-400 font-normal">/ {pkg.duration || pkg.billingCycle}</span>
                      </div>
                      <p className="text-xs text-slate-300 mt-2">
                        Data: <span className="font-bold text-emerald-400">{pkg.dataAllowance}</span>
                      </p>
                    </div>

                    <div className="pt-3 border-t border-slate-800 flex items-center justify-between">
                      <button
                        onClick={() => {
                          setModalError(null);
                          setEditingPackage(pkg);
                        }}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-medium flex items-center gap-1"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>

                      <button
                        onClick={async () => {
                          if (confirm(`Delete package: ${pkg.name}?`)) {
                            setDbData(prev => prev ? { ...prev, packages: prev.packages.filter(p => p.id !== pkg.id) } : prev);
                            const res = await deletePackage(pkg.id);
                            onRefreshSiteData();
                            handleSyncCheck(res, 'Package removed.');
                          }
                        }}
                        className="p-1.5 rounded-lg bg-rose-950/40 text-rose-400 hover:bg-rose-900"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 5: PRODUCTS */}
          {activeTab === 'products' && (
            <div className="space-y-6 max-w-6xl">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-white font-heading">Hardware Products Catalogue</h1>
                  <p className="text-xs text-slate-400 mt-1">Manage IT equipment, routers, switches, and CCTV hardware.</p>
                </div>
                <button
                  onClick={() => setEditingProduct({
                    id: 'new-' + Date.now(),
                    name: '',
                    category: 'Routers & Gateways',
                    priceGHS: 500,
                    description: '',
                    inStock: true,
                    stockCount: 10,
                    image: 'https://images.unsplash.com/photo-1544197150-b99a580bb7a8?auto=format&fit=crop&w=800&q=80',
                    specs: ['Gigabit Ports', 'Warranty Included']
                  })}
                  className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Product</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {products.map(prod => (
                  <div key={prod.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
                    <div>
                      <div className="h-36 rounded-xl overflow-hidden bg-slate-950 mb-3">
                        <img src={prod.image} alt={prod.name} className="w-full h-full object-cover" />
                      </div>
                      <span className="text-[10px] text-cyan-400 uppercase font-semibold">{prod.category}</span>
                      <h3 className="font-bold text-white text-sm line-clamp-1 mt-0.5">{prod.name}</h3>
                      <div className="text-lg font-bold text-cyan-400 font-heading mt-1">
                        GH₵ {prod.priceGHS.toLocaleString()}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">
                        Stock: {prod.inStock ? `${prod.stockCount} units` : 'Out of Stock'}
                      </div>
                    </div>

                    <div className="pt-3 border-t border-slate-800 mt-4 flex items-center justify-between">
                      <button
                        onClick={() => setEditingProduct(prod)}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200 font-medium flex items-center gap-1"
                      >
                        <Edit className="w-3.5 h-3.5" />
                        <span>Edit</span>
                      </button>

                      <button
                        onClick={async () => {
                          if (confirm(`Delete product: ${prod.name}?`)) {
                            setDbData(prev => prev ? { ...prev, products: prev.products.filter(p => p.id !== prod.id) } : prev);
                            const res = await deleteProduct(prod.id);
                            onRefreshSiteData();
                            handleSyncCheck(res, 'Product deleted.');
                          }
                        }}
                        className="p-1.5 rounded-lg bg-rose-950/40 text-rose-400 hover:bg-rose-900"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 6: BLOG */}
          {activeTab === 'blogs' && (
            <div className="space-y-6 max-w-6xl">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-white font-heading">Blog & Technology News</h1>
                  <p className="text-xs text-slate-400 mt-1">Publish articles and guides for visitors and clients.</p>
                </div>
                <button
                  onClick={() => setEditingBlog({
                    id: 'new-' + Date.now(),
                    title: '',
                    slug: '',
                    summary: '',
                    content: '',
                    category: 'Technology',
                    author: 'Kaskab Team',
                    date: new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' }),
                    readTime: '4 min read',
                    image: 'https://images.unsplash.com/photo-1558494949-ef010cbdcc31?auto=format&fit=crop&w=800&q=80',
                    published: true
                  })}
                  className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create Blog Post</span>
                </button>
              </div>

              <div className="space-y-3">
                {blogs.map(post => (
                  <div key={post.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <div className="w-16 h-14 rounded-lg overflow-hidden bg-slate-950 shrink-0">
                        <img src={post.image} alt={post.title} className="w-full h-full object-cover" />
                      </div>
                      <div>
                        <span className="text-[10px] text-cyan-400 font-bold uppercase">{post.category}</span>
                        <h3 className="font-bold text-white text-sm">{post.title}</h3>
                        <p className="text-xs text-slate-400 truncate max-w-xl">{post.summary}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setEditingBlog(post)}
                        className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-xs text-slate-200"
                      >
                        Edit
                      </button>
                      <button
                        onClick={async () => {
                          if (confirm(`Delete post: ${post.title}?`)) {
                            setDbData(prev => prev ? { ...prev, blogs: prev.blogs.filter(b => b.id !== post.id) } : prev);
                            const res = await deleteBlog(post.id);
                            onRefreshSiteData();
                            handleSyncCheck(res, 'Blog post deleted.');
                          }
                        }}
                        className="p-1.5 rounded-lg bg-rose-950/40 text-rose-400 hover:bg-rose-900"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 7: TESTIMONIALS */}
          {activeTab === 'testimonials' && (
            <div className="space-y-6 max-w-6xl">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-white font-heading">Client Testimonials</h1>
                  <p className="text-xs text-slate-400 mt-1">Add and manage client praise from Ghanaian companies and schools.</p>
                </div>
                <button
                  onClick={() => setEditingTestimonial({
                    id: 'new-' + Date.now(),
                    clientName: '',
                    role: 'IT Director',
                    company: '',
                    location: 'Accra, Ghana',
                    comment: '',
                    rating: 5,
                    verified: true
                  })}
                  className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add Testimonial</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                {testimonials.map(t => (
                  <div key={t.id} className="p-5 rounded-2xl bg-slate-900 border border-slate-800 flex flex-col justify-between">
                    <div>
                      <div className="flex text-amber-400 text-xs mb-2">
                        {'★'.repeat(t.rating)}
                      </div>
                      <p className="text-xs text-slate-300 italic mb-4">"{t.comment}"</p>
                      <h4 className="font-bold text-white text-sm">{t.clientName}</h4>
                      <p className="text-[11px] text-cyan-400">{t.role} • {t.company}</p>
                    </div>

                    <div className="pt-3 border-t border-slate-800 mt-4 flex justify-end gap-2">
                      <button
                        onClick={() => setEditingTestimonial(t)}
                        className="px-2.5 py-1 rounded bg-slate-800 text-xs text-slate-200"
                      >
                        Edit
                      </button>
                      <button
                        onClick={async () => {
                          setDbData(prev => prev ? { ...prev, testimonials: prev.testimonials.filter(x => x.id !== t.id) } : prev);
                          const res = await deleteTestimonial(t.id);
                          onRefreshSiteData();
                          handleSyncCheck(res, 'Testimonial deleted.');
                        }}
                        className="p-1 rounded bg-rose-950/40 text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 8: FAQS */}
          {activeTab === 'faqs' && (
            <div className="space-y-6 max-w-6xl">
              <div className="flex items-center justify-between">
                <div>
                  <h1 className="text-2xl font-bold text-white font-heading">Frequently Asked Questions</h1>
                  <p className="text-xs text-slate-400 mt-1">Manage public questions and answers.</p>
                </div>
                <button
                  onClick={() => setEditingFaq({
                    id: 'new-' + Date.now(),
                    question: '',
                    answer: '',
                    category: 'Internet',
                    order: faqs.length + 1
                  })}
                  className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs flex items-center gap-1.5"
                >
                  <Plus className="w-4 h-4" />
                  <span>Add FAQ Item</span>
                </button>
              </div>

              <div className="space-y-3">
                {faqs.map(faq => (
                  <div key={faq.id} className="p-4 rounded-xl bg-slate-900 border border-slate-800 flex items-start justify-between gap-4">
                    <div>
                      <span className="text-[10px] text-cyan-400 uppercase font-semibold">{faq.category}</span>
                      <h3 className="font-bold text-white text-sm mt-0.5">{faq.question}</h3>
                      <p className="text-xs text-slate-400 mt-1">{faq.answer}</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        onClick={() => setEditingFaq(faq)}
                        className="px-2.5 py-1 rounded bg-slate-800 text-xs text-slate-200"
                      >
                        Edit
                      </button>
                      <button
                        onClick={async () => {
                          setDbData(prev => prev ? { ...prev, faqs: prev.faqs.filter(x => x.id !== faq.id) } : prev);
                          const res = await deleteFaq(faq.id);
                          onRefreshSiteData();
                          handleSyncCheck(res, 'FAQ deleted.');
                        }}
                        className="p-1 rounded bg-rose-950/40 text-rose-400"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB 9: SETTINGS */}
          {activeTab === 'settings' && settings && (
            <div className="space-y-6 max-w-4xl">
              <div>
                <h1 className="text-2xl font-bold text-white font-heading">Company Information & Settings</h1>
                <p className="text-xs text-slate-400 mt-1">Update phone, email, WhatsApp, address, announcement banner, and SEO tags.</p>
              </div>

              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  const res = await updateSettings(settings);
                  onRefreshSiteData();
                  handleSyncCheck(res, 'Website settings updated.');
                }}
                className="glass-panel rounded-2xl p-6 border border-slate-800 bg-slate-900/80 space-y-5 text-xs"
              >
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Company Name</label>
                    <input
                      type="text"
                      value={settings.companyName}
                      onChange={e => setDbData({ ...dbData!, settings: { ...settings, companyName: e.target.value } })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Company Email</label>
                    <input
                      type="email"
                      value={settings.email}
                      onChange={e => setDbData({ ...dbData!, settings: { ...settings, email: e.target.value } })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Telephone Contact</label>
                    <input
                      type="text"
                      value={settings.phone}
                      onChange={e => setDbData({ ...dbData!, settings: { ...settings, phone: e.target.value } })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-medium mb-1">WhatsApp Number</label>
                    <input
                      type="text"
                      value={settings.whatsapp}
                      onChange={e => setDbData({ ...dbData!, settings: { ...settings, whatsapp: e.target.value } })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Physical Address / Headquarters</label>
                  <input
                    type="text"
                    value={settings.address}
                    onChange={e => setDbData({ ...dbData!, settings: { ...settings, address: e.target.value } })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Business Hours</label>
                  <input
                    type="text"
                    value={settings.businessHours}
                    onChange={e => setDbData({ ...dbData!, settings: { ...settings, businessHours: e.target.value } })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>

                <div className="pt-2 border-t border-slate-800">
                  <label className="block text-slate-300 font-medium mb-1.5">Company Logo</label>
                  <div className="flex items-center gap-4 p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <div className="w-14 h-14 rounded-xl bg-white p-1 border border-cyan-500/30 overflow-hidden flex items-center justify-center shrink-0">
                      <img
                        src={settings.logoUrl || '/assets/aistudio/WhatsApp_Image_2026-09-12_at_02.44.50LOGO_bcc04fcc.jpeg'}
                        alt="Company Logo Preview"
                        className="w-full h-full object-contain"
                      />
                    </div>
                    <div className="flex-1 space-y-1">
                      <input
                        type="text"
                        placeholder="e.g. /assets/aistudio/WhatsApp_Image_2026-09-12_at_02.44.50LOGO_bcc04fcc.jpeg"
                        value={settings.logoUrl || '/assets/aistudio/WhatsApp_Image_2026-09-12_at_02.44.50LOGO_bcc04fcc.jpeg'}
                        onChange={e => setDbData({ ...dbData!, settings: { ...settings, logoUrl: e.target.value } })}
                        className="w-full px-3 py-2 rounded-lg bg-slate-900 border border-slate-700 text-white text-xs"
                      />
                      <span className="text-[10px] text-slate-400 block">
                        Displays in navigation bar, footer, and admin portal beside "KASKAB TECH".
                      </span>
                    </div>
                  </div>
                </div>

                <div className="pt-2 border-t border-slate-800">
                  <label className="block text-slate-300 font-medium mb-1">Top Announcement Banner</label>
                  <input
                    type="text"
                    value={settings.announcementBar}
                    onChange={e => setDbData({ ...dbData!, settings: { ...settings, announcementBar: e.target.value } })}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                  <label className="flex items-center gap-2 mt-2 text-slate-400 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={settings.showAnnouncement}
                      onChange={e => setDbData({ ...dbData!, settings: { ...settings, showAnnouncement: e.target.checked } })}
                      className="accent-cyan-400"
                    />
                    <span>Show announcement bar on top of website</span>
                  </label>
                </div>

                <div className="pt-2 border-t border-slate-800 space-y-3">
                  <h4 className="font-bold text-white text-sm">SEO Meta Information</h4>
                  <div>
                    <label className="block text-slate-400 mb-1">SEO Title</label>
                    <input
                      type="text"
                      value={settings.seoTitle}
                      onChange={e => setDbData({ ...dbData!, settings: { ...settings, seoTitle: e.target.value } })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white"
                    />
                  </div>
                  <div>
                    <label className="block text-slate-400 mb-1">Meta Description</label>
                    <textarea
                      rows={2}
                      value={settings.seoDescription}
                      onChange={e => setDbData({ ...dbData!, settings: { ...settings, seoDescription: e.target.value } })}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white resize-none"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  className="px-6 py-3 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs"
                >
                  Save Settings
                </button>
              </form>
            </div>
          )}

          {/* TAB 10: SECURITY */}
          {activeTab === 'security' && (
            <div className="space-y-6 max-w-xl">
              <div>
                <h1 className="text-2xl font-bold text-white font-heading">Admin Security & Credentials</h1>
                <p className="text-xs text-slate-400 mt-1">Single-password access configuration for Kaskab Technologies administrator.</p>
              </div>

              <div className="glass-panel rounded-2xl p-6 border border-slate-800 bg-slate-900/80 space-y-5 text-xs">
                <div className="flex items-center gap-3 p-4 rounded-xl bg-slate-950 border border-cyan-500/30">
                  <Key className="w-6 h-6 text-cyan-400 shrink-0" />
                  <div>
                    <div className="font-bold text-white text-sm">Single-Password Protection Active</div>
                    <div className="text-slate-400 text-xs mt-0.5">
                      Email requirement is disabled. Admin login requires only the master password:
                    </div>
                    <div className="mt-2 inline-block px-3 py-1 rounded-lg bg-cyan-950 border border-cyan-500/40 font-mono text-cyan-300 font-bold text-sm">
                      0243019935@Kas
                    </div>
                  </div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 space-y-2 text-slate-300">
                  <div className="font-bold text-white flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Cryptographic Security Standards</span>
                  </div>
                  <p className="text-slate-400 leading-relaxed text-[11px]">
                    Your master key is hashed with cryptographic PBKDF2 SHA-512 with a unique random 16-byte salt. Successful authentication issues high-entropy cryptographically generated Bearer session tokens.
                  </p>
                </div>

                {/* Change Master Password Form */}
                <form
                  onSubmit={async (e) => {
                    e.preventDefault();
                    setChangePassStatus(null);
                    setChangePassLoading(true);
                    const res = await updateAdminPassword(currentPassInput, newPassInput);
                    if (res.success) {
                      setChangePassStatus('Master password updated successfully! Please remember your new password.');
                      setCurrentPassInput('');
                      setNewPassInput('');
                      showToast('Master password updated successfully.');
                    } else {
                      setChangePassStatus(res.error || 'Failed to update password.');
                    }
                    setChangePassLoading(false);
                  }}
                  className="pt-4 border-t border-slate-800 space-y-3"
                >
                  <h4 className="font-bold text-white text-sm flex items-center gap-2">
                    <Lock className="w-4 h-4 text-cyan-400" />
                    <span>Change Master Password</span>
                  </h4>

                  {changePassStatus && (
                    <div className={`p-3 rounded-xl text-xs ${
                      changePassStatus.includes('success')
                        ? 'bg-emerald-950/60 border border-emerald-500/40 text-emerald-300'
                        : 'bg-rose-950/60 border border-rose-500/40 text-rose-300'
                    }`}>
                      {changePassStatus}
                    </div>
                  )}

                  <div>
                    <label className="block text-slate-300 font-medium mb-1">Current Password</label>
                    <input
                      type="password"
                      required
                      placeholder="e.g. 0243019935@Kas"
                      value={currentPassInput}
                      onChange={e => setCurrentPassInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-slate-300 font-medium mb-1">New Master Password</label>
                    <input
                      type="password"
                      required
                      minLength={6}
                      placeholder="Minimum 6 characters"
                      value={newPassInput}
                      onChange={e => setNewPassInput(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={changePassLoading}
                    className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs disabled:opacity-50"
                  >
                    {changePassLoading ? 'Updating...' : 'Update Master Password'}
                  </button>
                </form>
              </div>
            </div>
          )}

          {/* TAB 11: BACKUP */}
          {activeTab === 'backup' && (
            <div className="space-y-6 max-w-xl">
              <div>
                <h1 className="text-2xl font-bold text-white font-heading">Database Backup & Recovery</h1>
                <p className="text-xs text-slate-400 mt-1">Export, restore, or reset the full Kaskab Technologies website database.</p>
              </div>

              <div className="glass-panel rounded-2xl p-6 border border-slate-800 bg-slate-900/80 space-y-6 text-xs">
                {/* Download Backup */}
                <div className="space-y-2">
                  <h3 className="font-bold text-white text-sm flex items-center gap-2">
                    <Download className="w-4 h-4 text-cyan-400" />
                    <span>Download Complete JSON Backup</span>
                  </h3>
                  <p className="text-slate-400">
                    Download a full snapshot of your services, internet packages, products, blog posts, and enquiries.
                  </p>
                  <button
                    onClick={() => {
                      if (!dbData) return;
                      const blob = new Blob([JSON.stringify(dbData, null, 2)], { type: 'application/json' });
                      const url = URL.createObjectURL(blob);
                      const a = document.createElement('a');
                      a.href = url;
                      a.download = `kaskab_backup_${new Date().toISOString().slice(0, 10)}.json`;
                      a.click();
                      showToast('Database exported to your downloads.');
                    }}
                    className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-semibold flex items-center gap-2"
                  >
                    <Download className="w-4 h-4" />
                    <span>Export Database (.JSON)</span>
                  </button>
                </div>

                <div className="h-px bg-slate-800"></div>

                {/* Restore Backup */}
                <div className="space-y-2">
                  <h3 className="font-bold text-white text-sm flex items-center gap-2">
                    <Upload className="w-4 h-4 text-cyan-400" />
                    <span>Restore from Backup File</span>
                  </h3>
                  <p className="text-slate-400">
                    Upload a previously saved `.json` file to restore all website content.
                  </p>
                  <input
                    type="file"
                    accept=".json"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const reader = new FileReader();
                      reader.onload = async (event) => {
                        try {
                          const parsed = JSON.parse(event.target?.result as string);
                          const ok = await restoreDatabaseBackup(parsed);
                          if (ok) {
                            await loadAllData();
                            onRefreshSiteData();
                            showToast('Database restored successfully!');
                          } else {
                            alert('Failed to restore database from file.');
                          }
                        } catch {
                          alert('Invalid JSON file format.');
                        }
                      };
                      reader.readAsText(file);
                    }}
                    className="text-xs text-slate-400 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-cyan-500 file:text-slate-950 hover:file:bg-cyan-400 cursor-pointer"
                  />
                </div>

                <div className="h-px bg-slate-800"></div>

                {/* Factory Reset */}
                <div className="space-y-2">
                  <h3 className="font-bold text-rose-400 text-sm flex items-center gap-2">
                    <ShieldAlert className="w-4 h-4" />
                    <span>Factory Reset to Default Catalog</span>
                  </h3>
                  <p className="text-slate-400">
                    Reset all content to the official Kaskab Technologies Ghanaian launch catalog.
                  </p>
                  <button
                    onClick={async () => {
                      if (confirm('Are you sure you want to restore the official default catalog? Any custom edits will be reset.')) {
                        await resetDatabaseToDefault();
                        await loadAllData();
                        onRefreshSiteData();
                        showToast('Reset to official default catalog completed.');
                      }
                    }}
                    className="px-4 py-2.5 rounded-xl bg-rose-950/60 hover:bg-rose-900 border border-rose-800 text-rose-200 font-semibold"
                  >
                    Reset to Default Catalog
                  </button>
                </div>

              </div>
            </div>
          )}

        </main>
      </div>

      {/* ----------------- EDIT MODALS ----------------- */}

      {/* SERVICE EDIT MODAL */}
      {editingService && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="glass-panel max-w-xl w-full rounded-2xl p-6 border border-slate-700 bg-slate-900 space-y-4 max-h-[90vh] overflow-y-auto text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-base font-bold text-white font-heading">
                {editingService.id?.startsWith('new-') ? 'Add New Service' : 'Edit Service'}
              </h3>
              <button onClick={() => setEditingService(null)} className="p-1 rounded bg-slate-800 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Service Title *</label>
                <input
                  type="text"
                  value={editingService.title || ''}
                  onChange={e => setEditingService({ ...editingService, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Category</label>
                <select
                  value={editingService.category || 'Internet & Networking'}
                  onChange={e => setEditingService({ ...editingService, category: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                >
                  <option value="Internet & Networking">Internet & Networking</option>
                  <option value="Hardware & Infrastructure">Hardware & Infrastructure</option>
                  <option value="Digital & Software">Digital & Software</option>
                  <option value="Security & Cloud">Security & Cloud</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Icon Name (Lucide)</label>
                <input
                  type="text"
                  placeholder="Wifi, Network, Wrench, ShieldCheck, Server, Globe..."
                  value={editingService.icon || 'Wifi'}
                  onChange={e => setEditingService({ ...editingService, icon: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Short Description (for cards)</label>
                <textarea
                  rows={2}
                  value={editingService.shortDescription || ''}
                  onChange={e => setEditingService({ ...editingService, shortDescription: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white resize-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Full Technical Description (modal)</label>
                <textarea
                  rows={3}
                  value={editingService.fullDescription || ''}
                  onChange={e => setEditingService({ ...editingService, fullDescription: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white resize-none"
                />
              </div>

              <label className="flex items-center gap-2 text-slate-300 cursor-pointer pt-2">
                <input
                  type="checkbox"
                  checked={editingService.published !== false}
                  onChange={e => setEditingService({ ...editingService, published: e.target.checked })}
                  className="accent-cyan-400"
                />
                <span>Published on live website</span>
              </label>
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
              <button onClick={() => setEditingService(null)} className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-300">
                Cancel
              </button>
              <button
                disabled={savingItem}
                onClick={async () => {
                  if (!editingService.title?.trim()) return setModalError('Service title is required.');
                  setSavingItem(true);
                  const res = await saveService(editingService);
                  setSavingItem(false);
                  if (res.success && res.data) {
                    const saved = res.data;
                    setDbData(prev => {
                      if (!prev) return prev;
                      const exists = prev.services.some(s => s.id === saved.id);
                      return {
                        ...prev,
                        services: exists ? prev.services.map(s => s.id === saved.id ? saved : s) : [...prev.services, saved]
                      };
                    });
                    setEditingService(null);
                    setModalError(null);
                    onRefreshSiteData();
                    handleSyncCheck(res, 'Service saved.');
                  } else {
                    setModalError(res.error || 'Failed to save service.');
                  }
                }}
                className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold disabled:opacity-50"
              >
                {savingItem ? 'Saving...' : 'Save Service'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PACKAGE EDIT MODAL */}
      {editingPackage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="glass-panel max-w-xl w-full rounded-2xl p-6 border border-slate-700 bg-slate-900 space-y-4 max-h-[90vh] overflow-y-auto text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-base font-bold text-white font-heading">
                {editingPackage.id?.startsWith('new-') ? 'Add Internet Plan' : 'Edit Plan'}
              </h3>
              <button onClick={() => { setEditingPackage(null); setModalError(null); }} className="p-1 rounded bg-slate-800 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            {modalError && (
              <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{modalError}</span>
              </div>
            )}

            <div className="space-y-3">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Package Name *</label>
                <input
                  type="text"
                  placeholder="e.g. Monthly Unlimited (30 Days)"
                  value={editingPackage.name || ''}
                  onChange={e => setEditingPackage({ ...editingPackage, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Tier / Category</label>
                  <select
                    value={editingPackage.tier || 'Daily & Weekly'}
                    onChange={e => setEditingPackage({ ...editingPackage, tier: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  >
                    <option value="Daily & Weekly">Daily & Weekly</option>
                    <option value="Monthly Unlimited">Monthly Unlimited</option>
                    <option value="Institutions & Business">Institutions & Business</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Duration *</label>
                  <input
                    type="text"
                    placeholder="e.g. 1 Week, 24 Hours, 30 Days"
                    value={editingPackage.duration || ''}
                    onChange={e => setEditingPackage({ ...editingPackage, duration: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Price (GH₵) *</label>
                  <input
                    type="number"
                    step="0.01"
                    value={editingPackage.priceGHS !== undefined ? editingPackage.priceGHS : 10}
                    onChange={e => setEditingPackage({ ...editingPackage, priceGHS: parseFloat(e.target.value) || 0 })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Speed (Mbps)</label>
                  <input
                    type="number"
                    value={editingPackage.speed !== undefined ? editingPackage.speed : 150}
                    onChange={e => setEditingPackage({ ...editingPackage, speed: parseInt(e.target.value, 10) || 100 })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Billing Cycle</label>
                  <select
                    value={editingPackage.billingCycle || 'weekly'}
                    onChange={e => setEditingPackage({ ...editingPackage, billingCycle: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  >
                    <option value="daily">Daily</option>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Data Allowance</label>
                <input
                  type="text"
                  value={editingPackage.dataAllowance || ''}
                  placeholder="e.g. Unlimited Data (No Cap) or 10 GB"
                  onChange={e => setEditingPackage({ ...editingPackage, dataAllowance: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Description</label>
                <textarea
                  rows={2}
                  value={editingPackage.description || ''}
                  placeholder="Short description shown on the package card..."
                  onChange={e => setEditingPackage({ ...editingPackage, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white resize-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Key Features (one per line)</label>
                <textarea
                  rows={3}
                  value={Array.isArray(editingPackage.features) ? editingPackage.features.join('\n') : ''}
                  placeholder={"High-Speed Starlink Internet\n24/7 Technical Support\nZero Throttling"}
                  onChange={e => setEditingPackage({
                    ...editingPackage,
                    features: e.target.value.split('\n').map(f => f.trim()).filter(Boolean)
                  })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white resize-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Coverage Area</label>
                <input
                  type="text"
                  value={editingPackage.coverage || 'Accra Burma Camp, Kotokrom & Starlink Service Zones'}
                  onChange={e => setEditingPackage({ ...editingPackage, coverage: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <div className="flex items-center gap-4 pt-2">
                <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingPackage.popular || false}
                    onChange={e => setEditingPackage({ ...editingPackage, popular: e.target.checked })}
                    className="accent-cyan-400"
                  />
                  <span>Mark as "Most Popular"</span>
                </label>

                <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={editingPackage.published !== false}
                    onChange={e => setEditingPackage({ ...editingPackage, published: e.target.checked })}
                    className="accent-cyan-400"
                  />
                  <span>Published on Website</span>
                </label>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
              <button onClick={() => { setEditingPackage(null); setModalError(null); }} className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-300">
                Cancel
              </button>
              <button
                disabled={savingItem}
                onClick={async () => {
                  if (!editingPackage.name?.trim()) return setModalError('Package name is required.');
                  setSavingItem(true);
                  setModalError(null);
                  try {
                    const res = await savePackage(editingPackage);
                    if (res.success && res.data) {
                      const savedPkg = res.data;
                      setDbData(prev => {
                        if (!prev) return prev;
                        const exists = prev.packages.some(p => p.id === savedPkg.id);
                        return {
                          ...prev,
                          packages: exists
                            ? prev.packages.map(p => (p.id === savedPkg.id ? savedPkg : p))
                            : [...prev.packages, savedPkg]
                        };
                      });
                      setEditingPackage(null);
                      onRefreshSiteData();
                      handleSyncCheck(res, 'Internet package saved.');
                    } else {
                      setModalError(res.error || 'Failed to save package.');
                    }
                  } catch (err: any) {
                    setModalError(err?.message || 'Failed to save package.');
                  } finally {
                    setSavingItem(false);
                  }
                }}
                className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold disabled:opacity-50"
              >
                {savingItem ? 'Saving to Supabase...' : 'Save Package'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* PRODUCT EDIT MODAL */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="glass-panel max-w-xl w-full rounded-2xl p-6 border border-slate-700 bg-slate-900 space-y-4 max-h-[90vh] overflow-y-auto text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-base font-bold text-white font-heading">
                {editingProduct.id?.startsWith('new-') ? 'Add Equipment' : 'Edit Equipment'}
              </h3>
              <button onClick={() => setEditingProduct(null)} className="p-1 rounded bg-slate-800 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Equipment Name</label>
                <input
                  type="text"
                  value={editingProduct.name || ''}
                  onChange={e => setEditingProduct({ ...editingProduct, name: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Category</label>
                  <select
                    value={editingProduct.category || 'Routers & Gateways'}
                    onChange={e => setEditingProduct({ ...editingProduct, category: e.target.value as any })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  >
                    <option value="Routers & Gateways">Routers & Gateways</option>
                    <option value="Switches & Access Points">Switches & Access Points</option>
                    <option value="CCTV & Security">CCTV & Security</option>
                    <option value="Cabling & Accessories">Cabling & Accessories</option>
                    <option value="Power & UPS">Power & UPS</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Price (GH₵)</label>
                  <input
                    type="number"
                    value={editingProduct.priceGHS || 0}
                    onChange={e => setEditingProduct({ ...editingProduct, priceGHS: parseInt(e.target.value, 10) || 0 })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Product Photo URL</label>
                <input
                  type="text"
                  value={editingProduct.image || ''}
                  onChange={e => setEditingProduct({ ...editingProduct, image: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Description</label>
                <textarea
                  rows={2}
                  value={editingProduct.description || ''}
                  onChange={e => setEditingProduct({ ...editingProduct, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Stock Count</label>
                  <input
                    type="number"
                    value={editingProduct.stockCount || 5}
                    onChange={e => setEditingProduct({ ...editingProduct, stockCount: parseInt(e.target.value, 10) || 0 })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>

                <div className="flex items-center pt-5">
                  <label className="flex items-center gap-2 text-slate-300 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={editingProduct.inStock !== false}
                      onChange={e => setEditingProduct({ ...editingProduct, inStock: e.target.checked })}
                      className="accent-cyan-400"
                    />
                    <span>Currently In Stock</span>
                  </label>
                </div>
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
              <button onClick={() => setEditingProduct(null)} className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-300">
                Cancel
              </button>
              <button
                disabled={savingItem}
                onClick={async () => {
                  if (!editingProduct.name?.trim()) return showToast('Product name is required.');
                  setSavingItem(true);
                  const res = await saveProduct(editingProduct);
                  setSavingItem(false);
                  if (res.success && res.data) {
                    const saved = res.data;
                    setDbData(prev => {
                      if (!prev) return prev;
                      const exists = prev.products.some(p => p.id === saved.id);
                      return {
                        ...prev,
                        products: exists ? prev.products.map(p => p.id === saved.id ? saved : p) : [...prev.products, saved]
                      };
                    });
                    setEditingProduct(null);
                    onRefreshSiteData();
                    handleSyncCheck(res, 'Product saved.');
                  }
                }}
                className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold disabled:opacity-50"
              >
                {savingItem ? 'Saving...' : 'Save Product'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BLOG EDIT MODAL */}
      {editingBlog && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="glass-panel max-w-xl w-full rounded-2xl p-6 border border-slate-700 bg-slate-900 space-y-4 max-h-[90vh] overflow-y-auto text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-base font-bold text-white font-heading">
                {editingBlog.id?.startsWith('new-') ? 'Create Blog Post' : 'Edit Post'}
              </h3>
              <button onClick={() => setEditingBlog(null)} className="p-1 rounded bg-slate-800 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Article Title</label>
                <input
                  type="text"
                  value={editingBlog.title || ''}
                  onChange={e => setEditingBlog({ ...editingBlog, title: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Category</label>
                  <input
                    type="text"
                    value={editingBlog.category || 'Networking'}
                    onChange={e => setEditingBlog({ ...editingBlog, category: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>

                <div>
                  <label className="block text-slate-300 font-medium mb-1">Read Time</label>
                  <input
                    type="text"
                    value={editingBlog.readTime || '4 min read'}
                    onChange={e => setEditingBlog({ ...editingBlog, readTime: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Featured Image URL</label>
                <input
                  type="text"
                  value={editingBlog.image || ''}
                  onChange={e => setEditingBlog({ ...editingBlog, image: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Summary (Excerpt)</label>
                <textarea
                  rows={2}
                  value={editingBlog.summary || ''}
                  onChange={e => setEditingBlog({ ...editingBlog, summary: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white resize-none"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Full Article Content</label>
                <textarea
                  rows={5}
                  value={editingBlog.content || ''}
                  onChange={e => setEditingBlog({ ...editingBlog, content: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white resize-none"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
              <button onClick={() => setEditingBlog(null)} className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-300">
                Cancel
              </button>
              <button
                disabled={savingItem}
                onClick={async () => {
                  if (!editingBlog.title?.trim()) return showToast('Article title is required.');
                  setSavingItem(true);
                  const res = await saveBlog(editingBlog);
                  setSavingItem(false);
                  if (res.success && res.data) {
                    const saved = res.data;
                    setDbData(prev => {
                      if (!prev) return prev;
                      const exists = prev.blogs.some(b => b.id === saved.id);
                      return {
                        ...prev,
                        blogs: exists ? prev.blogs.map(b => b.id === saved.id ? saved : b) : [...prev.blogs, saved]
                      };
                    });
                    setEditingBlog(null);
                    onRefreshSiteData();
                    handleSyncCheck(res, 'Article published.');
                  }
                }}
                className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold disabled:opacity-50"
              >
                {savingItem ? 'Saving...' : 'Save Post'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TESTIMONIAL EDIT MODAL */}
      {editingTestimonial && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="glass-panel max-w-lg w-full rounded-2xl p-6 border border-slate-700 bg-slate-900 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-base font-bold text-white font-heading">Edit Testimonial</h3>
              <button onClick={() => setEditingTestimonial(null)} className="p-1 rounded bg-slate-800 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Client Full Name</label>
                <input
                  type="text"
                  value={editingTestimonial.clientName || ''}
                  onChange={e => setEditingTestimonial({ ...editingTestimonial, clientName: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Role</label>
                  <input
                    type="text"
                    value={editingTestimonial.role || ''}
                    onChange={e => setEditingTestimonial({ ...editingTestimonial, role: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>
                <div>
                  <label className="block text-slate-300 font-medium mb-1">Company / Organization</label>
                  <input
                    type="text"
                    value={editingTestimonial.company || ''}
                    onChange={e => setEditingTestimonial({ ...editingTestimonial, company: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Location in Ghana</label>
                <input
                  type="text"
                  value={editingTestimonial.location || 'Accra, Ghana'}
                  onChange={e => setEditingTestimonial({ ...editingTestimonial, location: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Feedback Quote</label>
                <textarea
                  rows={3}
                  value={editingTestimonial.comment || ''}
                  onChange={e => setEditingTestimonial({ ...editingTestimonial, comment: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white resize-none"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
              <button onClick={() => setEditingTestimonial(null)} className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-300">
                Cancel
              </button>
              <button
                disabled={savingItem}
                onClick={async () => {
                  if (!editingTestimonial.clientName?.trim()) return showToast('Client name is required.');
                  setSavingItem(true);
                  const res = await saveTestimonial(editingTestimonial);
                  setSavingItem(false);
                  if (res.success && res.data) {
                    const saved = res.data;
                    setDbData(prev => {
                      if (!prev) return prev;
                      const exists = prev.testimonials.some(t => t.id === saved.id);
                      return {
                        ...prev,
                        testimonials: exists ? prev.testimonials.map(t => t.id === saved.id ? saved : t) : [...prev.testimonials, saved]
                      };
                    });
                    setEditingTestimonial(null);
                    onRefreshSiteData();
                    handleSyncCheck(res, 'Testimonial saved.');
                  }
                }}
                className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold disabled:opacity-50"
              >
                {savingItem ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FAQ EDIT MODAL */}
      {editingFaq && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
          <div className="glass-panel max-w-lg w-full rounded-2xl p-6 border border-slate-700 bg-slate-900 space-y-4 text-xs">
            <div className="flex items-center justify-between pb-2 border-b border-slate-800">
              <h3 className="text-base font-bold text-white font-heading">Edit FAQ</h3>
              <button onClick={() => setEditingFaq(null)} className="p-1 rounded bg-slate-800 text-slate-400">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-slate-300 font-medium mb-1">Question</label>
                <input
                  type="text"
                  value={editingFaq.question || ''}
                  onChange={e => setEditingFaq({ ...editingFaq, question: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Category</label>
                <select
                  value={editingFaq.category || 'Internet'}
                  onChange={e => setEditingFaq({ ...editingFaq, category: e.target.value as any })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white"
                >
                  <option value="Internet">Internet</option>
                  <option value="Networking">Networking</option>
                  <option value="IT Support">IT Support</option>
                  <option value="Billing & Setup">Billing & Setup</option>
                </select>
              </div>

              <div>
                <label className="block text-slate-300 font-medium mb-1">Answer</label>
                <textarea
                  rows={4}
                  value={editingFaq.answer || ''}
                  onChange={e => setEditingFaq({ ...editingFaq, answer: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-700 text-white resize-none"
                />
              </div>
            </div>

            <div className="pt-3 border-t border-slate-800 flex justify-end gap-2">
              <button onClick={() => setEditingFaq(null)} className="px-3.5 py-2 rounded-xl bg-slate-800 text-slate-300">
                Cancel
              </button>
              <button
                disabled={savingItem}
                onClick={async () => {
                  if (!editingFaq.question?.trim()) return showToast('Question is required.');
                  setSavingItem(true);
                  const res = await saveFaq(editingFaq);
                  setSavingItem(false);
                  if (res.success && res.data) {
                    const saved = res.data;
                    setDbData(prev => {
                      if (!prev) return prev;
                      const exists = prev.faqs.some(f => f.id === saved.id);
                      return {
                        ...prev,
                        faqs: exists ? prev.faqs.map(f => f.id === saved.id ? saved : f) : [...prev.faqs, saved]
                      };
                    });
                    setEditingFaq(null);
                    onRefreshSiteData();
                    handleSyncCheck(res, 'FAQ saved.');
                  }
                }}
                className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold disabled:opacity-50"
              >
                {savingItem ? 'Saving...' : 'Save'}
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
