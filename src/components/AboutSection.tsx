import React from 'react';
import { WebsiteSettings } from '../types';
import { ShieldCheck, Target, Eye, Award, MapPin, CheckCircle2, Globe2, Cpu, Users } from 'lucide-react';

interface AboutSectionProps {
  settings: WebsiteSettings;
  onContactClick: () => void;
}

export const AboutSection: React.FC<AboutSectionProps> = ({ settings, onContactClick }) => {
  return (
    <section id="about" className="py-20 md:py-28 relative bg-slate-900/40 border-t border-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Top Tag & Main Heading */}
        <div className="text-center max-w-3xl mx-auto space-y-4 mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-300 text-xs font-semibold">
            <Globe2 className="w-3.5 h-3.5" />
            <span>About Kaskab Technologies</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-heading tracking-tight">
            Building Ghana's Resilient Digital Backbone
          </h2>
          <p className="text-base text-slate-300 leading-relaxed">
            {settings.aboutIntro}
          </p>
        </div>

        {/* Mission & Vision Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-16">
          
          {/* Mission */}
          <div className="glass-panel rounded-2xl p-8 border border-slate-800 bg-slate-900/80 relative overflow-hidden group">
            <div className="w-12 h-12 rounded-xl bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 mb-6">
              <Target className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white font-heading mb-3">Our Mission</h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              {settings.mission}
            </p>
          </div>

          {/* Vision */}
          <div className="glass-panel rounded-2xl p-8 border border-slate-800 bg-slate-900/80 relative overflow-hidden group">
            <div className="w-12 h-12 rounded-xl bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400 mb-6">
              <Eye className="w-6 h-6" />
            </div>
            <h3 className="text-xl font-bold text-white font-heading mb-3">Our Vision</h3>
            <p className="text-sm text-slate-300 leading-relaxed">
              {settings.vision}
            </p>
          </div>

        </div>

        {/* Core Values Grid */}
        <div className="mb-20">
          <div className="text-center mb-10">
            <h3 className="text-2xl font-bold text-white font-heading">Our Core Values</h3>
            <p className="text-xs text-slate-400 mt-1">The principles guiding every installation and client interaction</p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {settings.coreValues.map((val, idx) => (
              <div
                key={idx}
                className="p-6 rounded-2xl bg-slate-950/60 border border-slate-800 hover:border-cyan-500/30 transition-all space-y-3"
              >
                <div className="w-8 h-8 rounded-lg bg-cyan-500/10 text-cyan-400 flex items-center justify-center font-bold text-sm">
                  0{idx + 1}
                </div>
                <h4 className="font-bold text-white text-base font-heading">{val.title}</h4>
                <p className="text-xs text-slate-400 leading-relaxed">{val.desc}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Coverage Areas Section (id="coverage") */}
        <div id="coverage" className="glass-panel rounded-3xl p-8 sm:p-10 border border-slate-800 bg-gradient-to-br from-slate-900 via-slate-950 to-slate-900 shadow-2xl">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            
            <div className="lg:col-span-6 space-y-4">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-cyan-500/10 text-cyan-300 text-xs font-semibold border border-cyan-500/20">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                <span>Service Coverage Across Ghana</span>
              </div>
              
              <h3 className="text-2xl sm:text-3xl font-extrabold text-white font-heading">
                Rapid On-Site Deployment & Multi-Regional Presence
              </h3>

              <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
                We maintain active engineering hubs and dispatch crews across primary Ghanaian commercial and residential sectors. Our network leverages local peering exchanges to deliver sub-10ms response times.
              </p>

              <div className="space-y-2.5 pt-2">
                {settings.coverageAreas.map((area, idx) => (
                  <div key={idx} className="flex items-start gap-2.5 text-xs text-slate-200">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>{area}</span>
                  </div>
                ))}
              </div>

              <div className="pt-4 flex flex-wrap gap-4 items-center">
                <button
                  onClick={onContactClick}
                  className="px-5 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition-colors"
                >
                  Check Your Address Coverage
                </button>
                <div className="text-xs text-slate-400">
                  Business Hours: <span className="text-slate-200 font-medium">{settings.businessHours}</span>
                </div>
              </div>
            </div>

            {/* Stylized Ghana Coverage Hubs Card */}
            <div className="lg:col-span-6 bg-slate-950/90 rounded-2xl p-6 border border-slate-800 space-y-4">
              <div className="flex items-center justify-between pb-3 border-b border-slate-800 text-xs">
                <span className="font-semibold text-slate-300">Regional Network Hubs</span>
                <span className="text-emerald-400 font-mono text-[11px] flex items-center gap-1">
                  <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  All Nodes Active
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="p-3.5 rounded-xl bg-slate-900 border border-cyan-500/40 space-y-1">
                  <div className="text-cyan-400 text-xs font-bold">Accra Burma Camp</div>
                  <div className="text-[11px] text-slate-300 font-semibold">Headquarters & NOC</div>
                  <div className="text-[10px] text-slate-400">Starlink & High-Speed Wireless</div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900 border border-emerald-500/40 space-y-1">
                  <div className="text-emerald-400 text-xs font-bold">Kotokrom Community</div>
                  <div className="text-[11px] text-slate-300 font-semibold">Open Soon Hub</div>
                  <div className="text-[10px] text-slate-400">Starlink Broadband Deployment</div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800/80 space-y-1">
                  <div className="text-cyan-400 text-xs font-bold">Kumasi Hub</div>
                  <div className="text-[11px] text-slate-400">Ashanti Region Center</div>
                  <div className="text-[10px] text-slate-500">Campus & Retail Broadband</div>
                </div>

                <div className="p-3.5 rounded-xl bg-slate-900 border border-slate-800/80 space-y-1">
                  <div className="text-cyan-400 text-xs font-bold">Takoradi Corridor</div>
                  <div className="text-[11px] text-slate-400">Western Maritime Hub</div>
                  <div className="text-[10px] text-slate-500">Offsite & Oil/Gas IT Support</div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-cyan-950/40 border border-cyan-500/20 text-[11px] text-slate-300 flex items-center justify-between">
                <span>Direct Engineering Dispatch Line:</span>
                <a href={`tel:${settings.phone}`} className="font-bold text-cyan-300 hover:underline">
                  {settings.phone}
                </a>
              </div>

            </div>

          </div>
        </div>

      </div>
    </section>
  );
};
