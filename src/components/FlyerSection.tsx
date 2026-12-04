import React, { useState } from 'react';
import { Download, Maximize2, X, Phone, MessageSquare, MapPin, Sparkles, CheckCircle2, ShieldCheck, Radio } from 'lucide-react';
import { WebsiteSettings } from '../types';

interface FlyerSectionProps {
  settings: WebsiteSettings;
  onRequestService: (topic: string) => void;
}

export const FlyerSection: React.FC<FlyerSectionProps> = ({ settings, onRequestService }) => {
  const [selectedFlyer, setSelectedFlyer] = useState<'main' | 'kotokrom'>('main');
  const [lightboxOpen, setLightboxOpen] = useState(false);

  const flyers = {
    main: {
      id: 'main',
      title: 'Accra Burma Camp — Starlink Internet Service',
      tagline: 'Fast & Reliable Internet Service • Powered by Starlink',
      location: 'Accra Burma Camp, Ghana',
      image: '/assets/aistudio/WhatsApp_Image_2026-10-17_at_10.45.36__1__8f4bafe3.jpeg',
      badge: 'Main Headquarters Flyer',
      description: 'Official internet service flyer for schools, universities, hospitals, hostels, and individuals in Accra Burma Camp & nationwide.'
    },
    kotokrom: {
      id: 'kotokrom',
      title: 'Kotokrom Community — Open Soon Flyer',
      tagline: 'We Are Open Soon in Kotokrom • Our Community, Our Home',
      location: 'Kotokrom, Ghana',
      image: '/assets/aistudio/WhatsApp_Image_2026-10-17_at_10.45.36_9fcf73d9.jpeg',
      badge: 'Kotokrom Expansion',
      description: 'Super-fast and reliable Starlink internet service connecting Kotokrom to a brighter digital future.'
    }
  };

  const currentFlyer = flyers[selectedFlyer];

  const primaryPhone = '024 301 9935';
  const secondaryPhone = '0240353903';

  const whatsappUrl = (phone: string) =>
    `https://wa.me/${phone.replace(/[^0-9]/g, '').replace(/^0/, '233')}?text=${encodeURIComponent(
      'Hello Kaskab Technologies, I saw your official Starlink Internet flyer and would like to connect!'
    )}`;

  return (
    <section id="flyer" className="py-20 md:py-28 relative bg-slate-950/70 border-t border-slate-900 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Section Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/90 border border-cyan-500/40 text-cyan-300 text-xs font-semibold shadow-inner">
            <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>Official Company Flyer • Powered by Starlink</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white font-heading tracking-tight leading-tight">
            Fast & Reliable{' '}
            <span className="text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500">
              Starlink Internet Service
            </span>
          </h2>

          <p className="text-base text-slate-300 leading-relaxed">
            Stay Connected, Stay Productive! We deploy cutting-edge Starlink technology for wider coverage, higher speeds, and unmatched reliability across Ghana.
          </p>
        </div>

        {/* Tab Switcher between Flyers */}
        <div className="flex items-center justify-center gap-3 mb-10">
          <button
            onClick={() => setSelectedFlyer('main')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              selectedFlyer === 'main'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25 scale-[1.02]'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <MapPin className="w-3.5 h-3.5 text-cyan-300" />
            <span>Accra Burma Camp Flyer</span>
          </button>

          <button
            onClick={() => setSelectedFlyer('kotokrom')}
            className={`px-5 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 ${
              selectedFlyer === 'kotokrom'
                ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/25 scale-[1.02]'
                : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 text-cyan-300" />
            <span>Kotokrom Open Soon Flyer</span>
          </button>
        </div>

        {/* Main Flyer Display Area */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          
          {/* Left Column: Visual Flyer Card */}
          <div className="lg:col-span-7 flex flex-col items-center">
            <div className="relative group max-w-lg w-full">
              {/* Outer atmospheric cyan/blue glow */}
              <div className="absolute -inset-1.5 bg-gradient-to-r from-cyan-500 via-sky-400 to-blue-600 rounded-3xl blur-xl opacity-40 group-hover:opacity-65 transition-opacity duration-500"></div>

              {/* Flyer Container */}
              <div className="relative rounded-2xl overflow-hidden border-2 border-cyan-400/50 bg-slate-900 shadow-2xl">
                <img
                  src={currentFlyer.image}
                  alt={currentFlyer.title}
                  className="w-full h-auto object-cover cursor-pointer transition-transform duration-300 group-hover:scale-[1.01]"
                  onClick={() => setLightboxOpen(true)}
                />

                {/* Hover overlay with action */}
                <div
                  onClick={() => setLightboxOpen(true)}
                  className="absolute inset-0 bg-slate-950/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center cursor-pointer backdrop-blur-[2px]"
                >
                  <span className="px-4 py-2 rounded-xl bg-slate-900/90 text-cyan-300 border border-cyan-500/50 text-xs font-bold flex items-center gap-2 shadow-xl">
                    <Maximize2 className="w-4 h-4" />
                    <span>Click to View Full Size</span>
                  </span>
                </div>
              </div>

              {/* Bottom utility bar */}
              <div className="mt-3 flex items-center justify-between w-full px-2 text-xs text-slate-400">
                <span className="flex items-center gap-1.5 font-medium text-slate-300">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400" />
                  <span>Official Kaskab Technologies Asset</span>
                </span>
                <div className="flex items-center gap-3">
                  <button
                    onClick={() => setLightboxOpen(true)}
                    className="hover:text-cyan-400 flex items-center gap-1 font-semibold text-cyan-300"
                  >
                    <Maximize2 className="w-3.5 h-3.5" />
                    <span>Full Screen</span>
                  </button>
                  <a
                    href={currentFlyer.image}
                    download="Kaskab_Technologies_Official_Flyer.jpeg"
                    className="hover:text-cyan-400 flex items-center gap-1 font-semibold"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download</span>
                  </a>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Key Flyer Highlights & Direct Contact */}
          <div className="lg:col-span-5 space-y-6">
            
            <div className="space-y-3">
              <span className="text-xs uppercase font-extrabold tracking-wider px-3 py-1 rounded-full bg-cyan-950 text-cyan-400 border border-cyan-500/30">
                {currentFlyer.badge}
              </span>
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
                {currentFlyer.title}
              </h3>
              <p className="text-sm text-slate-300 leading-relaxed">
                {currentFlyer.description}
              </p>
            </div>

            {/* Target Sectors Showcase */}
            <div className="bg-slate-900/90 rounded-2xl p-5 border border-slate-800 space-y-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-400 block">
                Target Sectors We Connect:
              </span>
              <div className="grid grid-cols-2 gap-2 text-xs">
                {[
                  '🏫 Schools & Colleges',
                  '🎓 Universities',
                  '🏥 Hospitals & Clinics',
                  '🛏️ Student Hostels',
                  '🏢 Corporate Institutions',
                  '🏡 Residential Homes'
                ].map((sector, idx) => (
                  <div
                    key={idx}
                    className="p-2.5 rounded-xl bg-slate-950 border border-slate-800/80 text-slate-200 font-medium flex items-center gap-1.5"
                  >
                    <span>{sector}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Core Value Pillars */}
            <div className="space-y-2.5">
              {[
                { title: 'High-Speed Starlink Integration', desc: 'Low-latency satellite & high-bandwidth wireless distribution.' },
                { title: '24/7 Dedicated Technical Support', desc: 'Active monitoring and prompt onsite assistance in Ghana.' },
                { title: 'Unmatched Coverage & Uptime', desc: 'Continuous uninterrupted connection for work, schooling, and healthcare.' }
              ].map((pill, idx) => (
                <div key={idx} className="flex items-start gap-3 p-3 rounded-xl bg-slate-950/60 border border-slate-800 text-xs">
                  <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                  <div>
                    <span className="font-bold text-white block">{pill.title}</span>
                    <span className="text-slate-400 text-[11px]">{pill.desc}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Direct Contact & Locations Box */}
            <div className="glass-panel rounded-2xl p-5 border border-cyan-500/30 bg-slate-900/90 space-y-4">
              <div className="flex items-center justify-between text-xs pb-3 border-b border-slate-800">
                <span className="font-bold text-white uppercase tracking-wider">Official Inquiries & Bookings</span>
                <span className="text-cyan-400 font-bold">Your Connectivity, Our Priority</span>
              </div>

              {/* Telephone Numbers on Flyer */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-slate-950 border border-slate-800 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Line 1 (WhatsApp/Call)</span>
                  <a href={`tel:${primaryPhone.replace(/\s+/g, '')}`} className="font-extrabold text-white text-sm hover:text-cyan-400 block">
                    {primaryPhone}
                  </a>
                  <a
                    href={whatsappUrl(primaryPhone)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-emerald-400 hover:underline font-semibold"
                  >
                    <MessageSquare className="w-3 h-3 fill-current" />
                    <span>WhatsApp Chat</span>
                  </a>
                </div>

                <div className="p-3 rounded-xl bg-slate-950 border border-cyan-500/30 space-y-1">
                  <span className="text-[10px] uppercase font-bold text-slate-500 block">Line 2 (Call/Inquiry)</span>
                  <a href={`tel:${secondaryPhone.replace(/\s+/g, '')}`} className="font-extrabold text-cyan-300 text-sm hover:text-cyan-200 block">
                    {secondaryPhone}
                  </a>
                  <a
                    href={whatsappUrl(secondaryPhone)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-[11px] text-emerald-400 hover:underline font-semibold"
                  >
                    <MessageSquare className="w-3 h-3 fill-current" />
                    <span>WhatsApp Chat</span>
                  </a>
                </div>
              </div>

              {/* Location Pill */}
              <div className="flex items-center gap-2 text-xs text-slate-300 bg-slate-950/70 p-2.5 rounded-xl border border-slate-800">
                <MapPin className="w-4 h-4 text-cyan-400 shrink-0" />
                <span>
                  Primary Hubs: <strong className="text-white">Accra Burma Camp</strong> &amp; <strong className="text-white">Kotokrom</strong>
                </span>
              </div>

              {/* Call to action */}
              <button
                onClick={() => onRequestService(`Starlink Internet Request (${currentFlyer.title})`)}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-bold text-xs tracking-wide shadow-lg shadow-cyan-500/25 flex items-center justify-center gap-2 transition-all"
              >
                <span>Request Starlink Installation for Your Facility</span>
              </button>

            </div>

          </div>

        </div>

      </div>

      {/* Lightbox Modal for Full Size Flyer View */}
      {lightboxOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-6 bg-slate-950/90 backdrop-blur-md">
          <div className="relative max-w-3xl w-full max-h-[95vh] flex flex-col items-center">
            <button
              onClick={() => setLightboxOpen(false)}
              className="absolute -top-12 right-0 p-2 rounded-xl bg-slate-800 text-slate-200 hover:text-white hover:bg-slate-700 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            <div className="rounded-2xl overflow-hidden border border-cyan-500/50 shadow-2xl max-h-[85vh] overflow-y-auto">
              <img
                src={currentFlyer.image}
                alt={currentFlyer.title}
                className="w-full h-auto object-contain"
              />
            </div>

            <div className="mt-4 flex items-center gap-4">
              <a
                href={currentFlyer.image}
                download="Kaskab_Technologies_Starlink_Flyer.jpeg"
                className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs flex items-center gap-2 hover:bg-cyan-400"
              >
                <Download className="w-4 h-4" />
                <span>Download High-Resolution Flyer</span>
              </a>

              <a
                href={whatsappUrl(primaryPhone)}
                target="_blank"
                rel="noopener noreferrer"
                className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-bold text-xs flex items-center gap-2 hover:bg-emerald-500"
              >
                <MessageSquare className="w-4 h-4 fill-current" />
                <span>WhatsApp Regarding This Flyer</span>
              </a>
            </div>
          </div>
        </div>
      )}

    </section>
  );
};
