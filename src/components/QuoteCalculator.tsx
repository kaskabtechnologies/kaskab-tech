import React, { useState } from 'react';
import { Calculator, Check, ArrowRight, Shield, Zap, Sparkles, PhoneCall, HelpCircle } from 'lucide-react';

interface QuoteCalculatorProps {
  onQuoteReady: (details: {
    packageName: string;
    estimatedCost: string;
    details: string;
  }) => void;
}

export const QuoteCalculator: React.FC<QuoteCalculatorProps> = ({ onQuoteReady }) => {
  const [solutionType, setSolutionType] = useState<'home' | 'sme' | 'enterprise' | 'cctv' | 'itSupport'>('sme');
  const [speedTier, setSpeedTier] = useState<number>(120); // Mbps
  const [deviceCount, setDeviceCount] = useState<string>('15-30');
  const [region, setRegion] = useState<string>('Greater Accra (Accra, Tema, Spintex)');
  const [includeCCTV, setIncludeCCTV] = useState<boolean>(false);
  const [includeSLA, setIncludeSLA] = useState<boolean>(true);

  // Price calculations in GHS
  const calculateEstimate = () => {
    let monthlyGHS = 0;
    let installGHS = 350;

    if (solutionType === 'home') {
      monthlyGHS = 150; // Official Monthly Unlimited from flyer
      installGHS = 0;
    } else if (solutionType === 'sme') {
      monthlyGHS = 150; // Flyer Monthly Unlimited for hostels/small clinics
      installGHS = 250;
    } else if (solutionType === 'enterprise') {
      monthlyGHS = 450; // Multi-dish / high-density Starlink campus
      installGHS = 500;
    } else if (solutionType === 'cctv') {
      monthlyGHS = 150; // Cloud storage / maintenance
      installGHS = 2800; // 4-cam HD Kit + installation
    } else if (solutionType === 'itSupport') {
      monthlyGHS = 850; // Retainer SLA
      installGHS = 300; // Initial audit
    }

    if (includeCCTV && solutionType !== 'cctv') {
      installGHS += 2400;
      monthlyGHS += 100;
    }

    if (includeSLA && solutionType !== 'itSupport') {
      monthlyGHS += 300;
    }

    return { monthlyGHS, installGHS };
  };

  const { monthlyGHS, installGHS } = calculateEstimate();

  const handleApply = () => {
    const typeLabel =
      solutionType === 'home'
        ? `Residential Fiber (${speedTier} Mbps)`
        : solutionType === 'sme'
        ? `SME Business Fiber (${speedTier} Mbps)`
        : solutionType === 'enterprise'
        ? `Enterprise Dedicated Fiber (${speedTier} Mbps)`
        : solutionType === 'cctv'
        ? `Commercial CCTV Security System`
        : `Managed IT Support & Maintenance SLA`;

    const summary = `Location: ${region} | Devices/Users: ${deviceCount} | Speed: ${speedTier} Mbps | CCTV: ${includeCCTV ? 'Yes' : 'No'} | SLA Support: ${includeSLA ? 'Yes' : 'No'}`;

    onQuoteReady({
      packageName: typeLabel,
      estimatedCost: `GH₵ ${monthlyGHS.toLocaleString()}/month (Installation: GH₵ ${installGHS.toLocaleString()})`,
      details: summary
    });
  };

  return (
    <section className="py-12 bg-slate-900/60 border-y border-slate-800/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-slate-700/60 shadow-xl bg-gradient-to-b from-slate-900/90 to-slate-950/90">
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-800">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-500/10 border border-cyan-500/30 text-cyan-300 text-xs font-semibold mb-2">
                <Calculator className="w-3.5 h-3.5" />
                <span>Instant Cost Estimator (Ghanaian Cedi - GH₵)</span>
              </div>
              <h3 className="text-2xl font-bold text-white font-heading">
                Customize Your Connectivity & IT Package
              </h3>
              <p className="text-sm text-slate-400 mt-1">
                Configure your required speed, branch locations, and equipment for an instant transparent estimate.
              </p>
            </div>
            <div className="shrink-0 bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-right">
              <span className="text-[11px] text-slate-400 block uppercase tracking-wider font-semibold">
                Estimated Monthly
              </span>
              <div className="text-2xl sm:text-3xl font-extrabold text-cyan-400 font-heading">
                GH₵ {monthlyGHS.toLocaleString()}
                <span className="text-xs text-slate-400 font-normal"> / mo</span>
              </div>
              <div className="text-[11px] text-slate-400">
                Est. Setup & Hardware: <span className="text-slate-200 font-medium">GH₵ {installGHS.toLocaleString()}</span>
              </div>
            </div>
          </div>

          {/* Form Options */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
            
            {/* Category / Scope selector */}
            <div className="space-y-4">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                1. Select Solution Scope:
              </label>
              <div className="grid grid-cols-1 gap-2">
                {[
                  { id: 'home', title: 'Starlink Monthly Unlimited (GH₵ 150)', subtitle: 'Homes, hostels, and individuals (30 Days)' },
                  { id: 'sme', title: 'Hostel, School & SME Starlink', subtitle: 'Hostels, schools, clinics & small offices' },
                  { id: 'enterprise', title: 'Starlink Campus Deployment', subtitle: 'Commercial satellite dish & managed mesh Wi-Fi' },
                  { id: 'cctv', title: 'CCTV & Surveillance System', subtitle: '4K IP cameras & mobile phone viewing' },
                  { id: 'itSupport', title: 'Monthly IT Support & SLA', subtitle: 'Preventive maintenance & on-site technicians' },
                ].map(item => (
                  <button
                    key={item.id}
                    onClick={() => {
                      setSolutionType(item.id as any);
                      if (item.id === 'home') setSpeedTier(60);
                      if (item.id === 'sme') setSpeedTier(120);
                      if (item.id === 'enterprise') setSpeedTier(250);
                    }}
                    className={`text-left p-3 rounded-xl border transition-all text-xs ${
                      solutionType === item.id
                        ? 'bg-cyan-500/10 border-cyan-500/60 text-white shadow-md'
                        : 'bg-slate-950/50 border-slate-800 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <div className="font-semibold text-white flex items-center justify-between">
                      <span>{item.title}</span>
                      {solutionType === item.id && <Check className="w-4 h-4 text-cyan-400" />}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-0.5">{item.subtitle}</div>
                  </button>
                ))}
              </div>
            </div>

            {/* Bandwidth / Users Slider */}
            <div className="space-y-4">
              <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                2. Bandwidth & Scale:
              </label>
              
              <div className="bg-slate-950/60 p-4 rounded-xl border border-slate-800 space-y-4">
                <div>
                  <div className="flex justify-between text-xs text-slate-300 mb-2">
                    <span>Desired Bandwidth Speed:</span>
                    <span className="font-bold text-cyan-400 text-sm">{speedTier} Mbps Dedicated</span>
                  </div>
                  <input
                    type="range"
                    min="25"
                    max="500"
                    step="25"
                    value={speedTier}
                    onChange={e => setSpeedTier(parseInt(e.target.value, 10))}
                    className="w-full accent-cyan-400 cursor-pointer"
                  />
                  <div className="flex justify-between text-[10px] text-slate-500 mt-1">
                    <span>25 Mbps (Home)</span>
                    <span>120 Mbps (Office)</span>
                    <span>500 Mbps (Campus)</span>
                  </div>
                </div>

                <div>
                  <label className="text-xs text-slate-300 block mb-1.5 font-medium">
                    Concurrent Devices / Staff Count:
                  </label>
                  <select
                    value={deviceCount}
                    onChange={e => setDeviceCount(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg p-2.5 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="1-5">1 – 5 devices (Standard Family)</option>
                    <option value="6-15">6 – 15 devices (Heavy Household / Micro Office)</option>
                    <option value="15-30">15 – 30 staff (SME Business)</option>
                    <option value="30-80">30 – 80 staff (Commercial Facility)</option>
                    <option value="80+">80+ devices (High Density / School / Hotel)</option>
                  </select>
                </div>

                <div>
                  <label className="text-xs text-slate-300 block mb-1.5 font-medium">
                    Installation Region in Ghana:
                  </label>
                  <select
                    value={region}
                    onChange={e => setRegion(e.target.value)}
                    className="w-full bg-slate-900 border border-slate-700 text-slate-200 text-xs rounded-lg p-2.5 focus:outline-none focus:border-cyan-500"
                  >
                    <option value="Greater Accra (Accra, Tema, Spintex, East Legon)">Greater Accra (Accra, Tema, Spintex, East Legon)</option>
                    <option value="Greater Accra - Kasoa / Pokuase / Adenta">Greater Accra - Kasoa / Pokuase / Adenta</option>
                    <option value="Ashanti Region (Kumasi Metropolitan)">Ashanti Region (Kumasi Metropolitan)</option>
                    <option value="Western Region (Takoradi / Sekondi)">Western Region (Takoradi / Sekondi)</option>
                    <option value="Central Region (Cape Coast / Winneba)">Central Region (Cape Coast / Winneba)</option>
                    <option value="Other Regional Capital / Custom Enterprise Link">Other Regional Capital / Custom Enterprise Link</option>
                  </select>
                </div>
              </div>
            </div>

            {/* Add-ons & Submit */}
            <div className="space-y-4 flex flex-col justify-between">
              <div>
                <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider block mb-3">
                  3. Optional Technical Add-ons:
                </label>
                
                <div className="space-y-2">
                  <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={includeCCTV}
                      onChange={e => setIncludeCCTV(e.target.checked)}
                      className="accent-cyan-400 w-4 h-4 rounded"
                    />
                    <div>
                      <span className="font-semibold text-white block">Add 4-Camera HD CCTV Surveillance</span>
                      <span className="text-[11px] text-slate-400">Mobile phone viewing + 2TB recording storage</span>
                    </div>
                  </label>

                  <label className="flex items-center gap-3 p-3 rounded-xl bg-slate-950/60 border border-slate-800 hover:border-slate-700 cursor-pointer text-xs">
                    <input
                      type="checkbox"
                      checked={includeSLA}
                      onChange={e => setIncludeSLA(e.target.checked)}
                      className="accent-cyan-400 w-4 h-4 rounded"
                    />
                    <div>
                      <span className="font-semibold text-white block">Proactive Onsite IT Support Agreement (SLA)</span>
                      <span className="text-[11px] text-slate-400">Quarterly preventive servicing + 2h emergency response</span>
                    </div>
                  </label>
                </div>
              </div>

              {/* Action Button */}
              <div className="pt-4">
                <button
                  onClick={handleApply}
                  className="w-full py-3.5 px-4 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white font-semibold text-sm shadow-lg shadow-cyan-500/25 hover:shadow-cyan-500/40 hover:scale-[1.01] active:scale-95 transition-all flex items-center justify-center gap-2"
                >
                  <Sparkles className="w-4 h-4 text-cyan-200" />
                  <span>Lock In This Custom Quote</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
                <p className="text-[11px] text-center text-slate-500 mt-2">
                  Free site survey included for corporate & multi-user installations across Ghana.
                </p>
              </div>

            </div>

          </div>

        </div>
      </div>
    </section>
  );
};
