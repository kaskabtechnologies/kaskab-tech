import React, { useState } from 'react';
import { Product } from '../types';
import { Search, ShoppingBag, Check, MessageSquare, ArrowRight, ShieldCheck, Tag } from 'lucide-react';

interface ProductsSectionProps {
  products: Product[];
  onOrderProduct: (productName: string) => void;
  whatsappNumber: string;
}

export const ProductsSection: React.FC<ProductsSectionProps> = ({ products, onOrderProduct, whatsappNumber }) => {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');

  const categories = ['All', 'Routers & Gateways', 'Switches & Access Points', 'CCTV & Security', 'Cabling & Accessories', 'Power & UPS'];

  const filteredProducts = products.filter(p => {
    const matchesCat = selectedCategory === 'All' || p.category === selectedCategory;
    const matchesSearch = p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          p.description.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCat && matchesSearch;
  });

  const getWhatsAppProductUrl = (prod: Product) => {
    const text = encodeURIComponent(`Hello Kaskab Technologies, I am interested in purchasing: ${prod.name} (Price: GH₵ ${prod.priceGHS.toLocaleString()}). Is it currently available for delivery in Ghana?`);
    return `https://wa.me/${whatsappNumber.replace(/[^0-9]/g, '')}?text=${text}`;
  };

  return (
    <section id="products" className="py-20 md:py-28 relative">
      <div className="max-w-7xl mx-auto px-4 sm:px-6">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
          <div className="space-y-3 max-w-2xl">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/30 text-cyan-300 text-xs font-semibold">
              <ShoppingBag className="w-3.5 h-3.5 text-cyan-400" />
              <span>Verified IT Hardware & Accessories</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white font-heading tracking-tight">
              Enterprise Networking & IT Equipment
            </h2>
            <p className="text-sm text-slate-300">
              Supply and deployment of commercial routers, Wi-Fi 6 access points, PoE switches, 4K CCTV systems, and pure copper cabling with manufacturer warranties in Ghana.
            </p>
          </div>

          {/* Search bar */}
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search equipment..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-slate-900 border border-slate-700/80 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-cyan-500"
            />
          </div>
        </div>

        {/* Categories */}
        <div className="flex items-center gap-2 overflow-x-auto pb-4 mb-8 no-scrollbar">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-cyan-500 text-slate-950 font-bold shadow'
                  : 'bg-slate-900 text-slate-400 hover:text-white border border-slate-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProducts.map(prod => (
            <div
              key={prod.id}
              className="glass-card rounded-2xl border border-slate-800 hover:border-cyan-500/40 overflow-hidden flex flex-col justify-between group transition-all"
            >
              <div>
                {/* Image */}
                <div className="relative h-48 w-full bg-slate-950 overflow-hidden">
                  <img
                    src={prod.image}
                    alt={prod.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
                  />
                  <div className="absolute top-3 left-3">
                    <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-slate-950/80 text-cyan-300 border border-slate-800 backdrop-blur-sm">
                      {prod.category}
                    </span>
                  </div>
                  {prod.inStock ? (
                    <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-0.5 rounded bg-emerald-950/90 text-emerald-300 text-[10px] font-semibold border border-emerald-800/80 backdrop-blur-sm">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                      <span>In Stock ({prod.stockCount})</span>
                    </div>
                  ) : (
                    <div className="absolute top-3 right-3 px-2 py-0.5 rounded bg-amber-950/90 text-amber-300 text-[10px] font-semibold border border-amber-800/80">
                      Pre-order Only
                    </div>
                  )}
                </div>

                {/* Body */}
                <div className="p-5 space-y-3">
                  <div className="flex items-baseline justify-between gap-2">
                    <h3 className="font-bold text-white text-base font-heading group-hover:text-cyan-300 transition-colors line-clamp-1">
                      {prod.name}
                    </h3>
                  </div>

                  <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
                    {prod.description}
                  </p>

                  {/* Specs Pills */}
                  <div className="flex flex-wrap gap-1.5 pt-1">
                    {prod.specs.slice(0, 3).map((spec, sIdx) => (
                      <span
                        key={sIdx}
                        className="text-[10px] px-2 py-0.5 rounded bg-slate-950 text-slate-400 border border-slate-800"
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Price & Action */}
              <div className="p-5 pt-0 border-t border-slate-800/60 mt-4 flex items-center justify-between gap-2">
                <div>
                  <span className="text-[10px] text-slate-500 block uppercase font-medium">Price (GHS)</span>
                  <span className="text-lg font-extrabold text-cyan-400 font-heading">
                    GH₵ {prod.priceGHS.toLocaleString()}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={getWhatsAppProductUrl(prod)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-lg bg-emerald-950/60 hover:bg-emerald-900 border border-emerald-700/60 text-emerald-400 transition-colors"
                    title="Order via WhatsApp"
                  >
                    <MessageSquare className="w-4 h-4 fill-current" />
                  </a>

                  <button
                    onClick={() => onOrderProduct(prod.name)}
                    className="px-3 py-2 rounded-lg bg-cyan-500/10 hover:bg-cyan-500 text-cyan-300 hover:text-slate-950 text-xs font-semibold border border-cyan-500/30 transition-all flex items-center gap-1"
                  >
                    <span>Request Quote</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

            </div>
          ))}
        </div>

      </div>
    </section>
  );
};
