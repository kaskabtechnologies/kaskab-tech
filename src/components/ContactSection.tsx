import React, { useState } from 'react';
import { WebsiteSettings, Service, InternetPackage } from '../types';
import { Phone, Mail, MessageSquare, MapPin, Clock, Send, CheckCircle2, ShieldCheck, AlertCircle } from 'lucide-react';
import { submitEnquiry } from '../services/api';

interface ContactSectionProps {
  settings: WebsiteSettings;
  services: Service[];
  packages: InternetPackage[];
  initialService?: string;
  onSuccessEnquiry?: (id: string) => void;
}

export const ContactSection: React.FC<ContactSectionProps> = ({
  settings,
  services,
  packages,
  initialService = '',
  onSuccessEnquiry
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [selectedService, setSelectedService] = useState(initialService);
  const [urgency, setUrgency] = useState<'Standard' | 'Urgent' | 'Emergency 24/7'>('Standard');
  const [message, setMessage] = useState('');
  
  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const whatsappUrl = `https://wa.me/${settings.whatsapp.replace(/[^0-9]/g, '')}?text=Hello%20Kaskab%20Technologies,%20I%20would%20like%20to%20request%20information%20about%20your%20services.`;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMessage(null);

    if (!name.trim() || !email.trim() || !phone.trim() || !message.trim()) {
      setErrorMessage('Please fill in your name, email, phone number, and enquiry details.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitEnquiry({
        name,
        email,
        phone,
        location,
        serviceId: selectedService,
        packageName: selectedService,
        subject: `Enquiry for ${selectedService || 'IT & Internet Solutions'}`,
        message,
        urgency
      });

      if (res.success) {
        setSubmittedId(res.enquiryId || 'CONFIRMED-' + Date.now().toString(36).toUpperCase());
        setName('');
        setEmail('');
        setPhone('');
        setLocation('');
        setMessage('');
        if (onSuccessEnquiry && res.enquiryId) {
          onSuccessEnquiry(res.enquiryId);
        }
      } else {
        setErrorMessage(res.message || 'Failed to submit. Please try again or WhatsApp us directly.');
      }
    } catch (err: any) {
      setErrorMessage(err.message || 'Submission error. Please call +233243019935.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section id="contact" className="py-20 md:py-28 relative bg-slate-900/30 border-t border-slate-900">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <div className="text-center max-w-3xl mx-auto space-y-3 mb-16">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-300 text-xs font-semibold">
            <Mail className="w-3.5 h-3.5 text-cyan-400" />
            <span>Connect With Our Team</span>
          </div>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-heading tracking-tight">
            Ready for Dependable Internet & IT Solutions?
          </h2>
          <p className="text-sm text-slate-300">
            Reach out today for a free on-site survey, customized corporate proposal, or rapid technical assistance in Ghana.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
          
          {/* Left Column: Direct Contact Info & Channels */}
          <div className="lg:col-span-5 space-y-6">
            
            {/* Quick Action Buttons */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <a
                href="tel:0243019935"
                className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/40 transition-all flex items-center gap-3 group"
              >
                <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Line 1 (Accra / Kotokrom)</span>
                  <span className="text-xs font-bold text-white group-hover:text-cyan-400 transition-colors">
                    024 301 9935
                  </span>
                </div>
              </a>

              <a
                href="tel:0240353903"
                className="p-4 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/40 transition-all flex items-center gap-3 group"
              >
                <div className="w-10 h-10 rounded-lg bg-cyan-500/10 border border-cyan-500/30 flex items-center justify-center text-cyan-400 group-hover:scale-105 transition-transform">
                  <Phone className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Line 2 (Inquiries)</span>
                  <span className="text-xs font-bold text-white group-hover:text-cyan-400 transition-colors">
                    0240353903
                  </span>
                </div>
              </a>
            </div>

            <a
              href={`mailto:${settings.email}`}
              className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 hover:border-cyan-500/40 transition-all flex items-center justify-between group text-xs"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-blue-500/10 border border-blue-500/30 flex items-center justify-center text-blue-400">
                  <Mail className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-bold block">Official Email</span>
                  <span className="text-xs font-bold text-white group-hover:text-cyan-400 transition-colors">
                    {settings.email}
                  </span>
                </div>
              </div>
              <span className="text-cyan-400 text-xs font-medium group-hover:underline">Send Email →</span>
            </a>

            {/* WhatsApp Highlight Card */}
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="block p-5 rounded-2xl bg-gradient-to-r from-emerald-950/80 via-slate-900 to-slate-900 border border-emerald-500/40 hover:border-emerald-400 shadow-xl transition-all group"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3.5">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/20 border border-emerald-500/50 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
                    <MessageSquare className="w-6 h-6 fill-current" />
                  </div>
                  <div>
                    <span className="text-[10px] uppercase font-bold tracking-wider text-emerald-400">
                      Instant WhatsApp Chat
                    </span>
                    <h4 className="text-base font-bold text-white">Chat with Our Engineers</h4>
                    <p className="text-xs text-slate-300">Fast answers on coverage, equipment, and tariffs</p>
                  </div>
                </div>
                <span className="px-3 py-1.5 rounded-lg bg-emerald-500 text-slate-950 font-bold text-xs shrink-0 group-hover:bg-emerald-400">
                  Chat Now
                </span>
              </div>
            </a>

            {/* Details Box */}
            <div className="glass-panel rounded-2xl p-6 border border-slate-800 bg-slate-900/70 space-y-4">
              <div className="flex items-start gap-3">
                <MapPin className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs uppercase font-bold tracking-wider text-slate-400">Primary Office & Coverage</h4>
                  <p className="text-sm font-semibold text-white">{settings.address}</p>
                  <p className="text-xs text-slate-400 mt-0.5">Serving Greater Accra, Ashanti, Western & Central Regions</p>
                </div>
              </div>

              <div className="h-px bg-slate-800"></div>

              <div className="flex items-start gap-3">
                <Clock className="w-5 h-5 text-cyan-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs uppercase font-bold tracking-wider text-slate-400">Operational Hours</h4>
                  <p className="text-sm font-semibold text-white">{settings.businessHours}</p>
                  <p className="text-xs text-emerald-400 mt-0.5">24/7 Remote NOC & Emergency Dispatch</p>
                </div>
              </div>

              <div className="h-px bg-slate-800"></div>

              <div className="flex items-start gap-3">
                <ShieldCheck className="w-5 h-5 text-blue-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="text-xs uppercase font-bold tracking-wider text-slate-400">Client Confidentiality</h4>
                  <p className="text-xs text-slate-300 mt-0.5">
                    All network diagrams, inquiries, and corporate details are protected under strict NDA standards.
                  </p>
                </div>
              </div>
            </div>

          </div>

          {/* Right Column: Contact & Enquiry Form */}
          <div className="lg:col-span-7">
            <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-slate-700/80 shadow-2xl bg-slate-900/90 relative">
              
              <div className="mb-6">
                <h3 className="text-xl font-bold text-white font-heading">
                  Submit a Service or Quote Request
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Fill in your requirements below. Our dispatch coordinator will contact you with accurate pricing in Ghanaian Cedi (GH₵).
                </p>
              </div>

              {submittedId && (
                <div className="mb-6 p-5 rounded-xl bg-emerald-950/70 border border-emerald-500/50 text-emerald-200 space-y-2">
                  <div className="flex items-center gap-2 font-bold text-sm text-emerald-300">
                    <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                    <span>Enquiry Received Successfully!</span>
                  </div>
                  <p className="text-xs leading-relaxed">
                    Thank you. Your reference ID is <span className="font-mono font-bold text-white bg-emerald-900/60 px-2 py-0.5 rounded">{submittedId}</span>. A technician has been notified and will call or message your number within 1-2 hours.
                  </p>
                  <button
                    onClick={() => setSubmittedId(null)}
                    className="mt-2 text-xs text-emerald-400 underline font-medium hover:text-white"
                  >
                    Submit another request
                  </button>
                </div>
              )}

              {errorMessage && (
                <div className="mb-6 p-4 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                  <span>{errorMessage}</span>
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Full Name / Contact Person *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Kwame Mensah"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Phone / Mobile Money Number *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. +233 24 000 0000"
                      value={phone}
                      onChange={e => setPhone(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Email Address *
                    </label>
                    <input
                      type="email"
                      required
                      placeholder="e.g. name@company.com.gh"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Location / Ghana Landmark
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Spintex Road, near Papaye, Accra"
                      value={location}
                      onChange={e => setLocation(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Service or Package of Interest
                    </label>
                    <select
                      value={selectedService}
                      onChange={e => setSelectedService(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                    >
                      <option value="">-- Choose Service or Internet Plan --</option>
                      <optgroup label="Internet Plans">
                        {packages.map(p => (
                          <option key={p.id} value={p.name}>{p.name} ({p.speed} {p.speedUnit})</option>
                        ))}
                      </optgroup>
                      <optgroup label="IT Solutions">
                        {services.map(s => (
                          <option key={s.id} value={s.title}>{s.title}</option>
                        ))}
                      </optgroup>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-medium text-slate-300 mb-1">
                      Urgency Level
                    </label>
                    <select
                      value={urgency}
                      onChange={e => setUrgency(e.target.value as any)}
                      className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                    >
                      <option value="Standard">Standard (Within 24–48 hours)</option>
                      <option value="Urgent">Urgent (Within 12 hours)</option>
                      <option value="Emergency 24/7">Emergency Network Down (Immediate)</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1">
                    Describe Your Requirements / Setup Details *
                  </label>
                  <textarea
                    rows={4}
                    required
                    placeholder="Provide details about your building type, number of computers/users, required speeds, or existing network challenges..."
                    value={message}
                    onChange={e => setMessage(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 resize-none"
                  ></textarea>
                </div>

                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full py-3.5 px-6 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-indigo-600 hover:opacity-95 text-white font-semibold text-xs tracking-wide shadow-xl shadow-cyan-500/25 active:scale-[0.99] transition-all flex items-center justify-center gap-2 disabled:opacity-50"
                  >
                    <Send className="w-4 h-4" />
                    <span>{submitting ? 'Submitting to Kaskab Desk...' : 'Send Enquiry & Get Free Quote'}</span>
                  </button>
                  <p className="text-[11px] text-center text-slate-500 mt-2">
                    Inquiries are securely archived and dispatched directly to kaskabtechnologies@gmail.com
                  </p>
                </div>

              </form>

            </div>
          </div>

        </div>

      </div>
    </section>
  );
};
