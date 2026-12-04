import React, { useState } from 'react';
import { InternetPackage } from '../types';
import { Check, Zap, ArrowRight, ShieldCheck, Radio, Phone, MessageSquare, Clock, Sparkles } from 'lucide-react';

interface PackagesSectionProps {
  packages: InternetPackage[];
  onRequestPackage: (packageName: string) => void;
}

export const PackagesSection: React.FC<PackagesSectionProps> = ({ packages, onRequestPackage }) => {
  const [selectedTier, setSelectedTier] = useState<string>('All');

  const tiers = ['All', ...Array.from(new Set(packages.map(p => p.tier).filter(Boolean)))];
  const activeTier = tiers.includes(selectedTier) ? selectedTier : 'All';

  const filteredPackages = activeTier === 'All'
    ? packages
    : packages.filter(p => p.tier === activeTier);

  const primaryPhone = '024 301 9935';
  const secondaryPhone = '0240353903';

  const getWhatsAppPlanUrl = (pkg: InternetPackage) => {
    const text = encodeURIComponent(
      `Hello Kaskab Technologies, I would like to subscribe to the ${pkg.name} for GH₵ ${pkg.priceGHS.toFixed(2)} (${pkg.duration || pkg.billingCycle}). Please guide me on payment and activation.`
    );
    return `https://wa.me/233243019935?text=${text}`;
  };

  return (
    <section id="packages" className="py-20 md:py-28 relative bg-slate-950/80 border-t border-slate-900 scroll-mt-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Header directly reflecting the flyer */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-12">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/90 border border-cyan-500/30 text-cyan-300 text-xs font-semibold shadow-inner">
            <Radio className="w-3.5 h-3.5 text-cyan-400 animate-pulse" />
            <span>Affordable Plans for Everyone! • Powered by Starlink</span>
          </div>

          <h2 className="text-3xl sm:text-4xl lg:text-5xl font-extrabold text-white font-heading tracking-tight">
            OUR PACKAGES &amp; PRICES
          </h2>

          <p className="text-base text-slate-300 leading-relaxed">
            Stay Connected, Stay Productive! Choose from our official ultra-affordable daily, weekly, and monthly unlimited Starlink internet plans in Ghana.
          </p>

          {/* Target Audience Bar from the flyer */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-2 text-xs">
            {['🏫 Schools', '🎓 Universities', '🏥 Hospitals', '🛏️ Hostels', '🏢 Institutions & Individuals'].map((item, idx) => (
              <span key={idx} className="px-3 py-1 rounded-full bg-slate-900 border border-slate-800 text-slate-300 font-medium">
                {item}
              </span>
            ))}
          </div>
        </div>

        {/* Category Filter Tabs */}
        <div className="flex items-center justify-center gap-2 mb-12">
          <div className="p-1 rounded-xl bg-slate-900 border border-slate-800 flex flex-wrap gap-1">
            {tiers.map(tier => (
              <button
                key={tier}
                onClick={() => setSelectedTier(tier)}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                  activeTier === tier
                    ? 'bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-md'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {tier === 'All' ? 'All Plans' : tier}
              </button>
            ))}
          </div>
        </div>

        {/* Pricing Cards Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-stretch">
          {filteredPackages.map(pkg => (
            <div
              key={pkg.id}
              className={`rounded-2xl p-6 sm:p-7 flex flex-col justify-between transition-all duration-300 relative ${
                pkg.popular
                  ? 'bg-gradient-to-b from-slate-900 via-slate-900 to-cyan-950/40 border-2 border-cyan-400 shadow-2xl shadow-cyan-500/20 lg:-translate-y-2'
                  : 'bg-slate-900/80 border border-slate-800/90 hover:border-cyan-500/40 hover:shadow-lg'
              }`}
            >
              {/* Most Popular Badge */}
              {pkg.popular && (
                <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-cyan-400 via-sky-300 to-blue-500 text-slate-950 text-xs font-black tracking-wider uppercase shadow-md flex items-center gap-1.5 whitespace-nowrap">
                  <Sparkles className="w-3.5 h-3.5 fill-current" />
                  <span>Best Value • Monthly Starlink</span>
                </div>
              )}

              <div>
                {/* Header info */}
                <div className="flex items-center justify-between mb-4">
                  <span className="text-[11px] uppercase font-bold tracking-wider px-2.5 py-1 rounded-md bg-slate-950 text-cyan-400 border border-cyan-500/30">
                    {pkg.tier}
                  </span>
                  <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-semibold bg-emerald-950/60 px-2 py-0.5 rounded-full border border-emerald-800/50">
                    <Clock className="w-3 h-3" />
                    <span>{pkg.duration || pkg.billingCycle}</span>
                  </div>
                </div>

                <h3 className="text-xl font-black text-white font-heading mb-2">
                  {pkg.name}
                </h3>

                <p className="text-xs text-slate-300 mb-5 leading-relaxed min-h-[34px]">
                  {pkg.description}
                </p>

                {/* Price Display from the flyer */}
                <div className="p-4 rounded-xl bg-slate-950/90 border border-slate-800/90 mb-6 text-center space-y-1">
                  <span className="text-[10px] text-slate-400 font-semibold uppercase tracking-wider block">
                    Official Flyer Tariff
                  </span>
                  <div className="text-3xl sm:text-4xl font-black text-cyan-400 font-heading">
                    GH₵ {pkg.priceGHS.toFixed(2)}
                  </div>
                  <div className="text-xs text-slate-400 font-medium">
                    Duration: <span className="text-white font-bold">{pkg.duration || pkg.billingCycle}</span>
                  </div>
                </div>

                {/* Data allowance pill */}
                <div className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 text-xs mb-5 flex items-center justify-between">
                  <span className="text-slate-400">Data Allowance:</span>
                  <span className="font-extrabold text-emerald-400">{pkg.dataAllowance}</span>
                </div>

                {/* Features List from flyer */}
                <div className="space-y-2 mb-6">
                  {(pkg.features || []).map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-start gap-2 text-xs text-slate-200">
                      <div className="w-4 h-4 rounded-full bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center shrink-0 mt-0.5">
                        <Check className="w-2.5 h-2.5 text-cyan-400" />
                      </div>
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2 pt-2 border-t border-slate-800">
                <button
                  onClick={() => onRequestPackage(`${pkg.name} (GH₵ ${pkg.priceGHS.toFixed(2)} - ${pkg.duration})`)}
                  className={`w-full py-2.5 px-4 rounded-xl font-bold text-xs transition-all flex items-center justify-center gap-2 ${
                    pkg.popular
                      ? 'bg-gradient-to-r from-cyan-400 to-blue-500 text-slate-950 hover:opacity-95 shadow-lg shadow-cyan-500/25'
                      : 'bg-slate-800 hover:bg-cyan-500 hover:text-slate-950 text-white'
                  }`}
                >
                  <span>Request This Plan</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>

                <a
                  href={getWhatsAppPlanUrl(pkg)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 px-3 rounded-lg bg-emerald-950/60 hover:bg-emerald-900 border border-emerald-700/60 text-emerald-300 hover:text-emerald-200 text-[11px] font-semibold flex items-center justify-center gap-1.5 transition-colors"
                >
                  <MessageSquare className="w-3.5 h-3.5 fill-current" />
                  <span>Subscribe via WhatsApp</span>
                </a>
              </div>

            </div>
          ))}
        </div>

        {/* Institutional Starlink Setup Consultation Banner */}
        <div className="mt-12 glass-panel rounded-2xl p-6 sm:p-8 border border-cyan-500/30 bg-gradient-to-r from-slate-900 via-slate-950 to-blue-950/50 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl">
          <div className="space-y-2">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5 text-cyan-400" />
              <span>Full Facility & Campus Starlink Installation</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-bold text-white font-heading">
              Need Dedicated Starlink Setup for Your School, Hostel or Hospital?
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 max-w-2xl leading-relaxed">
              We install complete commercial Starlink satellite dishes, Wi-Fi 6 mesh distribution, and campus voucher systems in Accra Burma Camp, Kotokrom, and nationwide.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center gap-3 shrink-0">
            <a
              href={`tel:${primaryPhone.replace(/\s+/g, '')}`}
              className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-500 text-white font-semibold text-xs flex items-center gap-2"
            >
              <Phone className="w-3.5 h-3.5 text-cyan-400" />
              <span>Call: {primaryPhone}</span>
            </a>

            <a
              href={`tel:${secondaryPhone}`}
              className="px-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700 hover:border-cyan-500 text-cyan-300 font-semibold text-xs flex items-center gap-2"
            >
              <Phone className="w-3.5 h-3.5 text-cyan-400" />
              <span>Call: {secondaryPhone}</span>
            </a>

            <button
              onClick={() => onRequestPackage('Starlink Dedicated Institutional Setup (Schools/Hostels/Hospitals)')}
              className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:opacity-95 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-cyan-500/25"
            >
              <span>Get Institutional Proposal</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>

      </div>
    </section>
  );
};
