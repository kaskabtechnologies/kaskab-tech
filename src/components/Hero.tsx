import React, { useState } from 'react';
import { ArrowRight, ShieldCheck, Zap, Activity, Wifi, CheckCircle2, Phone, MessageSquare, Play, RefreshCw, Sparkles } from 'lucide-react';
import { WebsiteSettings } from '../types';

interface HeroProps {
  settings: WebsiteSettings;
  onExploreServices: () => void;
  onGetQuote: () => void;
  onContactUs: () => void;
}

export const Hero: React.FC<HeroProps> = ({
  settings,
  onExploreServices,
  onGetQuote,
  onContactUs
}) => {
  const [testingSpeed, setTestingSpeed] = useState(false);
  const [speedResult, setSpeedResult] = useState<{ ping: number; download: number; upload: number; jitter: number } | null>(null);

  const runSpeedSimulation = () => {
    setTestingSpeed(true);
    setSpeedResult(null);
    setTimeout(() => {
      setSpeedResult({
        ping: Math.floor(Math.random() * 4) + 4, // 4-7 ms
        download: Math.floor(Math.random() * 30) + 185, // 185-215 Mbps
        upload: Math.floor(Math.random() * 25) + 180, // 180-205 Mbps
        jitter: 1.2
      });
      setTestingSpeed(false);
    }, 1400);
  };

  const whatsappUrl = `https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}?text=Hello%20Kaskab%20Technologies,%20I%20would%20like%20to%20inquire%20about%20your%20internet%20services%20and%20pricing.`;

  return (
    <section id="hero" className="relative pt-8 pb-20 md:pt-14 md:pb-28 overflow-hidden">
      {/* Decorative background glows & grid */}
      <div className="absolute inset-0 tech-grid-pattern opacity-40 pointer-events-none"></div>
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[500px] tech-radial-glow opacity-80 pointer-events-none"></div>
      <div className="absolute top-10 right-10 w-96 h-96 tech-radial-glow-cyan opacity-40 pointer-events-none"></div>

      <div className="relative max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Headlines & CTAs */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            {/* Pill Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-cyan-950/70 border border-cyan-500/30 text-cyan-300 text-xs font-semibold shadow-inner">
              <span className="flex h-2 w-2 rounded-full bg-cyan-400 animate-pulse"></span>
              <span>We Use Starlink • Home of IT</span>
              <span className="text-slate-500">|</span>
              <span className="text-slate-300">Accra Burma Camp &amp; Kotokrom</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold tracking-tight text-white font-heading leading-[1.12]">
              Connecting You to a{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500">
                Smarter Digital Future.
              </span>
            </h1>

            {/* Supporting Statement */}
            <p className="text-lg sm:text-xl text-slate-300 font-normal leading-relaxed max-w-2xl mx-auto lg:mx-0">
              {settings.subheadline}
            </p>

            <p className="text-sm text-slate-400 leading-relaxed max-w-2xl mx-auto lg:mx-0">
              High-uptime fiber broadband, enterprise Wi-Fi networking, proactive IT maintenance, and smart security solutions engineered for Ghanaian enterprises, schools, and modern households.
            </p>

            {/* Primary Action Buttons */}
            <div className="flex flex-wrap items-center justify-center lg:justify-start gap-3.5 pt-2">
              <button
                onClick={onGetQuote}
                className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 text-white font-semibold text-sm shadow-xl shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:scale-[1.02] active:scale-95 transition-all flex items-center gap-2"
              >
                <span>Get a Free Quote</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                onClick={onExploreServices}
                className="px-5 py-3.5 rounded-xl bg-slate-900/90 border border-slate-700/80 hover:border-cyan-500/50 text-slate-200 hover:text-white font-semibold text-sm transition-all flex items-center gap-2"
              >
                <span>Explore Our Services</span>
              </button>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-3.5 rounded-xl bg-emerald-950/60 border border-emerald-600/40 hover:border-emerald-500 text-emerald-300 hover:text-emerald-200 font-semibold text-sm transition-all flex items-center gap-2"
                title="Chat directly with our network engineers on WhatsApp"
              >
                <MessageSquare className="w-4 h-4 text-emerald-400 fill-current" />
                <span className="hidden sm:inline">WhatsApp Enquiry</span>
              </a>
            </div>

            {/* Trust bullet markers */}
            <div className="pt-4 border-t border-slate-800/80 flex flex-wrap items-center justify-center lg:justify-start gap-y-2 gap-x-6 text-xs text-slate-400">
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Zero Throttling & True Symmetrical Speeds</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>On-Site Technicians in Accra & Greater Regions</span>
              </div>
              <div className="flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>Transparent Billing in Ghanaian Cedi (GH₵)</span>
              </div>
            </div>
          </div>

          {/* Right Column: Interactive Tech Gateway Card */}
          <div className="lg:col-span-5">
            <div className="relative">
              {/* Outer Glow frame */}
              <div className="absolute -inset-1 bg-gradient-to-r from-cyan-500 to-blue-600 rounded-3xl blur-xl opacity-30"></div>

              <div className="relative glass-panel rounded-2xl p-6 border border-slate-700/80 shadow-2xl bg-slate-900/90 space-y-5">
                
                {/* Header of widget */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2.5">
                    <div className="w-8 h-8 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center">
                      <Wifi className="w-4 h-4 text-cyan-400" />
                    </div>
                    <div>
                      <h4 className="text-sm font-semibold text-white">Kaskab Fiber Core</h4>
                      <p className="text-[11px] text-slate-400">Accra Internet Exchange (AIX) Peered</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium bg-emerald-950/60 px-2.5 py-1 rounded-full border border-emerald-800/40">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    <span>99.9% Live</span>
                  </div>
                </div>

                {/* Simulated Network Diagnostic Tool */}
                <div className="bg-slate-950/80 rounded-xl p-4 border border-slate-800/80 space-y-4">
                  <div className="flex items-center justify-between text-xs">
                    <span className="text-slate-400 font-medium">Network Latency Diagnostic</span>
                    <button
                      onClick={runSpeedSimulation}
                      disabled={testingSpeed}
                      className="inline-flex items-center gap-1 text-cyan-400 hover:text-cyan-300 font-medium disabled:opacity-50"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${testingSpeed ? 'animate-spin' : ''}`} />
                      <span>{testingSpeed ? 'Pinging Node...' : 'Test Connection'}</span>
                    </button>
                  </div>

                  {/* Diagnostic stats */}
                  <div className="grid grid-cols-3 gap-2 text-center">
                    <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                      <div className="text-[10px] uppercase text-slate-500 font-semibold">Latency</div>
                      <div className="text-lg font-bold text-white font-heading">
                        {speedResult ? `${speedResult.ping} ms` : testingSpeed ? '...' : '5 ms'}
                      </div>
                      <div className="text-[9px] text-emerald-400">Ghana IXP</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                      <div className="text-[10px] uppercase text-slate-500 font-semibold">Fiber Pipe</div>
                      <div className="text-lg font-bold text-cyan-400 font-heading">
                        {speedResult ? `${speedResult.download} M` : testingSpeed ? '...' : '200 M'}
                      </div>
                      <div className="text-[9px] text-slate-400">Burst Ready</div>
                    </div>
                    <div className="p-2.5 rounded-lg bg-slate-900 border border-slate-800">
                      <div className="text-[10px] uppercase text-slate-500 font-semibold">Packet Loss</div>
                      <div className="text-lg font-bold text-emerald-400 font-heading">0.0%</div>
                      <div className="text-[9px] text-emerald-400">Zero Drop</div>
                    </div>
                  </div>

                  <div className="text-[11px] text-slate-400 flex items-center justify-between px-1">
                    <span>Target Node: Accra - Legon Gateway</span>
                    <span className="text-cyan-400 font-mono">IPv4 / IPv6 Dual Stack</span>
                  </div>
                </div>

                {/* Quick Service Highlights Pills */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-400 uppercase tracking-wider block">
                      Starlink Internet Services:
                    </span>
                    <a
                      href="#flyer"
                      className="text-cyan-400 hover:text-cyan-300 font-semibold text-[11px] underline"
                    >
                      View Full Flyer ↓
                    </a>
                  </div>
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 hover:border-cyan-500/30 transition-all text-xs">
                      <div className="flex items-center gap-2">
                        <Zap className="w-3.5 h-3.5 text-cyan-400" />
                        <span className="text-slate-200 font-medium">Schools, Universities, Hostels & Hospitals</span>
                      </div>
                      <span className="text-cyan-400 font-semibold">Starlink Core</span>
                    </div>

                    <div className="flex items-center justify-between p-2.5 rounded-lg bg-slate-950/60 border border-slate-800 hover:border-cyan-500/30 transition-all text-xs">
                      <div className="flex items-center gap-2">
                        <ShieldCheck className="w-3.5 h-3.5 text-blue-400" />
                        <span className="text-slate-200 font-medium">Accra Burma Camp &amp; Kotokrom</span>
                      </div>
                      <span className="text-emerald-400 font-semibold">24/7 Support</span>
                    </div>
                  </div>
                </div>

                {/* Direct quick call / WhatsApp banner */}
                <div className="pt-2 flex items-center justify-between text-xs text-slate-300 bg-cyan-950/40 p-3 rounded-xl border border-cyan-500/20">
                  <div className="flex items-center gap-2">
                    <Phone className="w-4 h-4 text-cyan-400 shrink-0" />
                    <div>
                      <span className="text-[10px] text-slate-400 block">Fast Direct Dispatch</span>
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5">
                        <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} className="font-bold text-white hover:text-cyan-400">
                          {settings.phone}
                        </a>
                        <span className="text-slate-600">•</span>
                        <a href="tel:0240353903" className="font-bold text-cyan-300 hover:text-cyan-200">
                          0240353903
                        </a>
                      </div>
                    </div>
                  </div>
                  <button
                    onClick={onContactUs}
                    className="px-3 py-1.5 rounded-lg bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-300 font-medium border border-cyan-500/40 transition-colors"
                  >
                    Contact Team
                  </button>
                </div>

              </div>
            </div>
          </div>

        </div>

        {/* Bottom Hero Stats Bar */}
        <div className="mt-14 pt-8 border-t border-slate-800/80 grid grid-cols-2 sm:grid-cols-4 gap-6 text-center">
          {settings.heroStats.map((stat, idx) => (
            <div key={idx} className="space-y-1">
              <div className="text-2xl sm:text-3xl font-extrabold text-white font-heading tracking-tight">
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-blue-400">
                  {stat.value}
                </span>
              </div>
              <p className="text-xs sm:text-sm text-slate-400 font-medium">{stat.label}</p>
            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
