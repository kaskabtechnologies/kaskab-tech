import React, { useState, useEffect } from 'react';
import { X, Send, CheckCircle2, AlertCircle, Phone, Sparkles } from 'lucide-react';
import { submitEnquiry } from '../services/api';
import { WebsiteSettings, Service, InternetPackage } from '../types';

interface EnquiryModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSelection?: string;
  settings: WebsiteSettings;
  services: Service[];
  packages: InternetPackage[];
}

export const EnquiryModal: React.FC<EnquiryModalProps> = ({
  isOpen,
  onClose,
  initialSelection = '',
  settings,
  services,
  packages
}) => {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [serviceOrPackage, setServiceOrPackage] = useState(initialSelection);
  const [urgency, setUrgency] = useState<'Standard' | 'Urgent' | 'Emergency 24/7'>('Standard');
  const [message, setMessage] = useState('');

  const [submitting, setSubmitting] = useState(false);
  const [submittedId, setSubmittedId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (initialSelection) {
      setServiceOrPackage(initialSelection);
    }
  }, [initialSelection]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!name || !email || !phone) {
      setError('Please provide your name, email, and telephone number.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await submitEnquiry({
        name,
        email,
        phone,
        location,
        serviceId: serviceOrPackage,
        packageName: serviceOrPackage,
        subject: `Enquiry for ${serviceOrPackage || 'Kaskab Technologies Solutions'}`,
        message: message || `Client requested a quote for ${serviceOrPackage || 'services'}.`,
        urgency
      });

      if (res.success) {
        setSubmittedId(res.enquiryId || 'CONFIRMED-' + Date.now().toString(36).toUpperCase());
      } else {
        setError(res.message || 'Submission error');
      }
    } catch (err: any) {
      setError(err.message || 'Network error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-950/85 backdrop-blur-md">
      <div className="glass-panel max-w-lg w-full rounded-2xl p-6 sm:p-8 border border-cyan-500/30 shadow-2xl bg-slate-900 relative max-h-[92vh] overflow-y-auto">
        
        <button
          onClick={onClose}
          className="absolute top-5 right-5 p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-white"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-2 text-cyan-400 text-xs font-bold uppercase tracking-wider mb-1">
          <Sparkles className="w-4 h-4" />
          <span>Instant Quote & Booking Request</span>
        </div>

        <h3 className="text-2xl font-bold text-white font-heading">
          Get in Touch with Kaskab
        </h3>
        <p className="text-xs text-slate-400 mt-1 mb-6">
          Provide your details below to receive a certified quotation and verify fiber coverage for your address in Ghana.
        </p>

        {submittedId ? (
          <div className="p-6 rounded-2xl bg-emerald-950/70 border border-emerald-500/50 text-center space-y-4">
            <div className="w-12 h-12 rounded-full bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-emerald-400 mx-auto">
              <CheckCircle2 className="w-7 h-7" />
            </div>
            <div>
              <h4 className="text-base font-bold text-white font-heading">Quotation Request Logged!</h4>
              <p className="text-xs text-emerald-200 mt-1">
                Your tracking ID is <span className="font-mono font-bold text-white bg-emerald-900/60 px-2 py-0.5 rounded">{submittedId}</span>
              </p>
            </div>
            <p className="text-xs text-slate-300">
              An engineer has received this request at {settings.email} and will follow up with you directly.
            </p>
            <button
              onClick={() => {
                setSubmittedId(null);
                onClose();
              }}
              className="px-6 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-xs"
            >
              Done
            </button>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4 text-xs">
            {error && (
              <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-200 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <div>
              <label className="block font-medium text-slate-300 mb-1">Full Name *</label>
              <input
                type="text"
                required
                placeholder="e.g. Kwame Mensah"
                value={name}
                onChange={e => setName(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-300 mb-1">Phone / MoMo Number *</label>
                <input
                  type="tel"
                  required
                  placeholder="+233 24 000 0000"
                  value={phone}
                  onChange={e => setPhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Email Address *</label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-medium text-slate-300 mb-1">Location in Ghana</label>
                <input
                  type="text"
                  placeholder="e.g. East Legon / Spintex, Accra"
                  value={location}
                  onChange={e => setLocation(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500"
                />
              </div>

              <div>
                <label className="block font-medium text-slate-300 mb-1">Required Service or Plan</label>
                <select
                  value={serviceOrPackage}
                  onChange={e => setServiceOrPackage(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
                >
                  <option value="">General Consultation</option>
                  <optgroup label="Internet Plans">
                    {packages.map(p => (
                      <option key={p.id} value={p.name}>{p.name} ({p.speed} {p.speedUnit})</option>
                    ))}
                  </optgroup>
                  <optgroup label="IT Services">
                    {services.map(s => (
                      <option key={s.id} value={s.title}>{s.title}</option>
                    ))}
                  </optgroup>
                </select>
              </div>
            </div>

            <div>
              <label className="block font-medium text-slate-300 mb-1">Timeline / Urgency</label>
              <select
                value={urgency}
                onChange={e => setUrgency(e.target.value as any)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-slate-200 focus:outline-none focus:border-cyan-500"
              >
                <option value="Standard">Standard (Within 24–48 hours)</option>
                <option value="Urgent">Urgent (Within 12 hours)</option>
                <option value="Emergency 24/7">Emergency / Immediate Dispatch</option>
              </select>
            </div>

            <div>
              <label className="block font-medium text-slate-300 mb-1">Specific Requirements or Note</label>
              <textarea
                rows={3}
                placeholder="Number of PCs, building details, or network requirements..."
                value={message}
                onChange={e => setMessage(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-700 text-white placeholder-slate-500 focus:outline-none focus:border-cyan-500 resize-none"
              ></textarea>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold flex items-center justify-center gap-2 shadow-lg shadow-cyan-500/25 disabled:opacity-50"
              >
                <Send className="w-4 h-4" />
                <span>{submitting ? 'Submitting Request...' : 'Submit Quotation Request'}</span>
              </button>
            </div>
          </form>
        )}

      </div>
    </div>
  );
};
