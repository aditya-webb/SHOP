import React from "react";
import { Sparkles, Heart } from "lucide-react";

interface FooterProps {
  onNavigate: (screen: string) => void;
}

export default function Footer({ onNavigate }: FooterProps) {
  return (
    <footer className="bg-[#050914]/80 text-[#94a3b8] mt-auto border-t border-white/5 relative z-10 font-sans">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand Col */}
          <div className="space-y-4">
            <div className="flex items-center gap-2 cursor-pointer" onClick={() => onNavigate("home")}>
              <div className="relative flex items-center justify-center w-8 h-8 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 text-white shadow-md">
                <Sparkles className="w-4 h-4" />
              </div>
              <span className="font-extrabold text-lg tracking-tight uppercase bg-gradient-to-r from-purple-400 to-pink-450 bg-clip-text text-transparent">
                SHOPSPHERE.
              </span>
            </div>
            <p className="text-xs text-slate-400 leading-relaxed font-light">
              Your ultimate center for modern, beautiful, and secure e-commerce shopping. Built with absolute visual design craft and full-stack reliability.
            </p>
            <div className="flex space-x-4 pt-2">
              <span className="text-slate-500 hover:text-white cursor-pointer transition-colors text-xs font-semibold">Twitter</span>
              <span className="text-slate-500 hover:text-white cursor-pointer transition-colors text-xs font-semibold">Instagram</span>
              <span className="text-slate-500 hover:text-white cursor-pointer transition-colors text-xs font-semibold">YouTube</span>
            </div>
          </div>

          {/* Quick Links Col */}
          <div>
            <h3 className="text-xs font-bold tracking-widest text-white uppercase mb-4 font-serif">Shop Catalogs</h3>
            <ul className="space-y-2 text-xs font-light">
              {["Electronics", "Fashion", "Shoes", "Watches", "Beauty", "Home Decor"].map((cat) => (
                <li key={cat}>
                  <button 
                    onClick={() => onNavigate("shop")}
                    className="hover:text-pink-400 transition-colors cursor-pointer text-left"
                  >
                    {cat}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies Col */}
          <div>
            <h3 className="text-xs font-bold tracking-widest text-white uppercase mb-4 font-serif">Customer Care</h3>
            <ul className="space-y-2 text-xs font-light">
              <li><span className="hover:text-pink-400 transition-colors cursor-pointer">Track Ordering</span></li>
              <li><span className="hover:text-pink-400 transition-colors cursor-pointer">Return Policy</span></li>
              <li><span className="hover:text-pink-400 transition-colors cursor-pointer">Gift Coupons</span></li>
              <li><span className="hover:text-pink-400 transition-colors cursor-pointer">Contact Support</span></li>
              <li><span className="hover:text-pink-400 transition-colors cursor-pointer">FAQ Desk</span></li>
            </ul>
          </div>

          {/* Contact Col */}
          <div className="space-y-4">
            <h3 className="text-xs font-bold tracking-widest text-white uppercase mb-4 font-serif">Location Headquarters</h3>
            <p className="text-xs text-slate-400 leading-relaxed font-light">
              100 Silicon Blvd, Suite 2026<br />
              San Francisco, CA 94107
            </p>
            <p className="text-xs text-slate-400 font-light">
              Email: hello@shopsphere.io<br />
              Phone: +1 (555) 746-7743
            </p>
          </div>

        </div>

        {/* Bottom Banner */}
        <div className="mt-12 pt-8 border-t border-white/5 flex flex-col sm:flex-row justify-between items-center text-[10px] text-slate-500 gap-4 uppercase tracking-wider">
          <p>© 2026 ShopSphere Inc. All rights reserved.</p>
          <p className="flex items-center gap-1 font-light">
            Made with <Heart className="w-3 h-3 text-pink-500 fill-pink-500" /> on Google Cloud Run containers
          </p>
        </div>
      </div>
    </footer>
  );
}
