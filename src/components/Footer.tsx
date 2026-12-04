import React from 'react';
import { WebsiteSettings } from '../types';
import { Phone, Mail, MapPin, Zap, MessageSquare, Shield, ArrowUp } from 'lucide-react';

interface FooterProps {
  settings: WebsiteSettings;
  onNavigate: (sectionId: string) => void;
  onOpenAdmin: () => void;
}

export const Footer: React.FC<FooterProps> = ({ settings, onNavigate, onOpenAdmin }) => {
  const whatsappUrl = `https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}?text=Hello%20Kaskab%20Technologies,%20I%20am%20contacting%20you%20via%20your%20website.`;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-slate-950 border-t border-slate-800/80 pt-16 pb-12 text-slate-400 text-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Main Footer Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-slate-800">
          
          {/* Brand info */}
          <div className="lg:col-span-2 space-y-4">
            <div className="flex items-center gap-3">
              <div className="w-11 h-11 rounded-xl p-0.5 bg-white shadow-md shadow-cyan-500/10 overflow-hidden flex items-center justify-center shrink-0">
                <img
                  src={settings.logoUrl || '/assets/aistudio/WhatsApp_Image_2026-09-12_at_02.44.50LOGO_bcc04fcc.jpeg'}
                  alt="Kaskab Technologies Logo"
                  className="w-full h-full object-contain p-0.5"
                />
              </div>
              <div>
                <div className="flex items-center gap-1.5">
                  <span className="text-lg font-extrabold text-white font-heading">
                    KASKAB
                  </span>
                  <span className="text-lg font-light text-cyan-400 font-heading">
                    TECH
                  </span>
                </div>
                <span className="text-[10px] text-cyan-400 block -mt-1 font-semibold uppercase tracking-wider">
                  Home of IT • Ghana Internet & IT
                </span>
              </div>
            </div>

            <p className="text-slate-400 leading-relaxed max-w-sm">
              {settings.subheadline} Delivering high-uptime fiber access, business networking, CCTV surveillance, and managed IT services across Ghana.
            </p>

            <div className="space-y-2 pt-1 text-slate-300">
              <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                <Phone className="w-3.5 h-3.5 text-cyan-400 shrink-0" />
                <a href={`tel:${settings.phone.replace(/\s+/g, '')}`} className="hover:text-cyan-400 font-semibold text-white">
                  {settings.phone}
                </a>
                <span className="text-slate-600">/</span>
                <a href="tel:0240353903" className="hover:text-cyan-400 font-semibold text-cyan-300">
                  0240353903
                </a>
              </div>
              <div className="flex items-center gap-2">
                <Mail className="w-3.5 h-3.5 text-cyan-400" />
                <a href={`mailto:${settings.email}`} className="hover:text-cyan-400">
                  {settings.email}
                </a>
              </div>
              <div className="flex items-center gap-2">
                <MapPin className="w-3.5 h-3.5 text-cyan-400" />
                <span>{settings.address}</span>
              </div>
            </div>
          </div>

          {/* Quick Services */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase font-bold tracking-wider text-white font-heading">
              Key Services
            </h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => onNavigate('services')} className="hover:text-cyan-400 transition-colors">
                  High-Speed Internet Access
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('services')} className="hover:text-cyan-400 transition-colors">
                  Business Wi-Fi & LAN
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('services')} className="hover:text-cyan-400 transition-colors">
                  Managed IT Support & SLA
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('services')} className="hover:text-cyan-400 transition-colors">
                  CCTV & IP Surveillance
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('services')} className="hover:text-cyan-400 transition-colors">
                  Server & Cloud Solutions
                </button>
              </li>
            </ul>
          </div>

          {/* Navigation Links */}
          <div className="space-y-3">
            <h4 className="text-xs uppercase font-bold tracking-wider text-white font-heading">
              Explore
            </h4>
            <ul className="space-y-2">
              <li>
                <button onClick={() => onNavigate('flyer')} className="hover:text-cyan-400 transition-colors">
                  Official Starlink Flyer
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('packages')} className="hover:text-cyan-400 transition-colors">
                  Packages &amp; Prices (From GH₵ 5.00)
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('products')} className="hover:text-cyan-400 transition-colors">
                  IT Hardware Catalogue
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('coverage')} className="hover:text-cyan-400 transition-colors">
                  Ghana Regional Coverage
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('about')} className="hover:text-cyan-400 transition-colors">
                  Company Mission & Values
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('blog')} className="hover:text-cyan-400 transition-colors">
                  Blog & Tech News
                </button>
              </li>
              <li>
                <button onClick={() => onNavigate('faqs')} className="hover:text-cyan-400 transition-colors">
                  FAQs & Support
                </button>
              </li>
            </ul>
          </div>

          {/* Direct Support & Admin Access */}
          <div className="space-y-4">
            <h4 className="text-xs uppercase font-bold tracking-wider text-white font-heading">
              Support & Admin
            </h4>
            <p className="text-[11px] text-slate-400">
              Need immediate technical dispatch or remote router re-configuration?
            </p>
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-3 py-2 rounded-lg bg-emerald-950/60 border border-emerald-600/50 text-emerald-300 hover:text-emerald-200 text-xs font-semibold"
            >
              <MessageSquare className="w-3.5 h-3.5 fill-current" />
              <span>WhatsApp Helpline</span>
            </a>

            <div className="pt-2">
              <button
                onClick={onOpenAdmin}
                className="flex items-center gap-1.5 text-slate-500 hover:text-cyan-400 transition-colors text-xs font-medium"
              >
                <Shield className="w-3.5 h-3.5" />
                <span>Admin Content Dashboard</span>
              </button>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-slate-500">
          <p>
            © {new Date().getFullYear()} {settings.companyName}. All rights reserved. Registered Technology Provider in Ghana.
          </p>

          <div className="flex items-center gap-4">
            <span>Primary Market: Ghana (GHS)</span>
            <span>•</span>
            <button
              onClick={scrollToTop}
              className="flex items-center gap-1 text-slate-400 hover:text-cyan-400 transition-colors"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3 h-3" />
            </button>
          </div>
        </div>

      </div>
    </footer>
  );
};
