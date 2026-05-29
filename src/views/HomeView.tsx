import React from "react";
import { Sparkles, ArrowRight, Zap, Star, Shield, Percent, Heart } from "lucide-react";
import { motion } from "motion/react";
import { Product } from "../types.js";

interface HomeViewProps {
  products: Product[];
  onNavigate: (screen: string) => void;
  onAddToCart: (p: Product) => void;
  onSelectProduct: (p: Product) => void;
  onToggleWishlist: (productId: string) => void;
  wishlist: string[];
}

export default function HomeView({
  products,
  onNavigate,
  onAddToCart,
  onSelectProduct,
  onToggleWishlist,
  wishlist
}: HomeViewProps) {
  // Real countdown timer
  const [timeLeft, setTimeLeft] = React.useState({ hours: 12, minutes: 34, seconds: 56 });
  const [emailSubscribed, setEmailSubscribed] = React.useState(false);

  React.useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { ...prev, hours: prev.hours - 1, minutes: 59, seconds: 59 };
        } else {
          return { hours: 24, minutes: 0, seconds: 0 }; // Loop it
        }
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  const categories = [
    { name: "Electronics", count: "124 items", image: "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=300", color: "from-purple-500 to-indigo-500" },
    { name: "Fashion", count: "480 items", image: "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=300", color: "from-pink-500 to-rose-500" },
    { name: "Shoes", count: "312 items", image: "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=300", color: "from-orange-500 to-amber-500" },
    { name: "Watches", count: "98 items", image: "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=300", color: "from-pink-500 to-purple-500" },
    { name: "Beauty", count: "215 items", image: "https://images.unsplash.com/photo-1608248597481-496100c80836?w=300", color: "from-emerald-500 to-teal-500" },
    { name: "Home Decor", count: "155 items", image: "https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?w=300", color: "from-blue-500 to-cyan-500" },
  ];

  const testimonials = [
    { name: "Sarah K.", role: "Elite Shopper", comment: "ShopSphere's delivery times are unparalleled! Plus, the AI recommendations matched my style down to a T.", rating: 5 },
    { name: "David M.", role: "Tech Enthusiast", comment: "The checkout was effortless, and the real-time order status kept me completely informed along the shipping process.", rating: 5 },
    { name: "Elena R.", role: "Fashion Blogger", comment: "Absolute industry-grade interface! The glassmorphism and motion transitions made browsing extremely satisfying.", rating: 5 },
  ];

  const featuredListings = products.slice(0, 4);

  return (
    <div className="space-y-20 pb-24 animate-fade-in text-white relative z-10">
      
      {/* 1. Hero Section */}
      <section className="relative overflow-hidden bg-slate-950/40 border border-white/5 rounded-[32px] mx-4 sm:mx-6 lg:mx-8 mt-6">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-pink-500/10 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto px-6 py-16 sm:px-12 sm:py-24 lg:px-20 lg:py-28 flex flex-col lg:flex-row items-center justify-between gap-12">
          
          <div className="flex-1 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/5 rounded-full border border-white/10 text-[10px] font-bold uppercase tracking-wider text-pink-400">
              <Sparkles className="w-3.5 h-3.5 text-pink-400" />
              <span>Explore the ShopSphere Summer Release</span>
            </div>
            
            <h1 className="text-5xl sm:text-7xl lg:text-8xl font-serif font-black tracking-tight leading-[0.9] text-white">
              Shop <span className="bg-gradient-to-r from-purple-400 to-pink-400 bg-clip-text text-transparent italic font-serif">Smarter.</span><br />
              Live <span className="text-pink-505 bg-gradient-to-r from-pink-500 to-rose-400 bg-clip-text text-transparent italic font-serif">Better.</span>
            </h1>
            
            <p className="text-sm sm:text-base text-slate-400 max-w-xl mx-auto lg:mx-0 font-light leading-relaxed">
              Curate your lifestyle with our premium, high-fidelity collections of next-generation gadgets, hand-stitched apparel, and organic wellness treats.
            </p>

            <div className="flex flex-wrap justify-center lg:justify-start gap-4 pt-4">
              <button
                onClick={() => onNavigate("shop")}
                className="btn-primary text-xs uppercase tracking-wider font-bold px-8 py-4 cursor-pointer"
              >
                <span>Shop Now</span>
                <ArrowRight className="w-4 h-4 ml-1" />
              </button>
              <button
                onClick={() => {
                  const el = document.getElementById("category-section");
                  el?.scrollIntoView({ behavior: "smooth" });
                }}
                className="btn-secondary text-xs uppercase tracking-wider font-bold px-8 py-4 cursor-pointer"
              >
                Explore Categories
              </button>
            </div>
          </div>

          <div className="flex-1 relative max-w-md lg:max-w-none flex justify-center">
            {/* Visual Abstract illustration */}
            <div className="relative w-72 h-72 sm:w-96 sm:h-96 rounded-full bg-gradient-to-tr from-purple-500 to-pink-500 opacity-20 blur-3xl absolute animate-pulse" />
            <div className="relative w-64 h-64 sm:w-80 sm:h-80 rounded-3xl glass p-6 shadow-2xl overflow-hidden self-center flex flex-col justify-between border-white/10">
              <div className="flex justify-between items-start">
                <div className="badge border-emerald-500/25 text-emerald-450 bg-emerald-500/5 text-[9px] font-bold">SALE ACTIVE</div>
                <Zap className="w-5 h-5 text-orange-400 fill-orange-400" />
              </div>
              <div className="space-y-2">
                <p className="text-2xl font-black text-white font-serif uppercase tracking-wider">20% OFF</p>
                <p className="text-[11px] text-slate-405 leading-relaxed font-light">Apply checkout coupon <span className="text-white font-mono font-bold bg-white/10 px-2.5 py-0.5 rounded">SHOPSPHERENEW</span> during transactions.</p>
              </div>
              <div className="h-1 bg-white/10 rounded-full overflow-hidden">
                <div className="h-full bg-gradient-to-r from-purple-500 to-pink-500 w-2/3" />
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 2. Categories Section */}
      <section id="category-section" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 scroll-mt-24">
        <div className="text-center md:text-left md:flex md:justify-between md:items-end">
          <div className="space-y-2 text-center md:text-left">
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">Shop by Categories</h2>
            <p className="text-xs sm:text-sm text-slate-400 font-light">Pick from our premium curated lists of trending releases</p>
          </div>
          <button onClick={() => onNavigate("shop")} className="hidden md:flex items-center gap-1.5 text-xs font-bold text-pink-400 hover:text-pink-350 cursor-pointer uppercase tracking-wider">
            <span>View All Products</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-6 gap-4">
          {categories.map((cat, idx) => (
            <div
              key={cat.name}
              onClick={() => onNavigate("shop")}
              className="group relative h-40 rounded-3xl overflow-hidden cursor-pointer shadow-md border border-white/5"
            >
              <div className="absolute inset-0 bg-slate-950/40 group-hover:bg-slate-950/50 z-10 duration-300" />
              <img
                src={cat.image}
                alt={cat.name}
                className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 duration-550 scale-101"
                loading="lazy"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950 via-slate-950/15 to-transparent z-15" />
              <div className="absolute bottom-4 left-4 right-4 z-20 text-white space-y-0.5">
                <p className="text-sm font-bold tracking-tight leading-3 font-serif">{cat.name}</p>
                <p className="text-[10px] text-slate-350 font-light">{cat.count}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 3. Featured Products */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center md:text-left md:flex md:justify-between md:items-end">
          <div className="space-y-2 text-center md:text-left">
            <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">Featured Collections</h2>
            <p className="text-xs sm:text-sm text-slate-400 font-light">Best sellers and top-rated styles, sourced directly</p>
          </div>
          <button onClick={() => onNavigate("shop")} className="text-xs font-bold text-pink-400 hover:text-pink-350 cursor-pointer uppercase tracking-wider">
            Browse full catalog →
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredListings.map((p) => {
            const hasDiscount = p.discount > 0;
            const finalPrice = p.price * (1 - p.discount / 100);
            const isWishlisted = wishlist.includes(p.id);

            return (
              <div
                key={p.id}
                className="group relative glass-card p-4 hover:shadow-2xl hover:shadow-purple-500/5 hover:-translate-y-1 transition-all duration-300 flex flex-col h-full"
              >
                {/* Image and wish button */}
                <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-white/5 mb-4 flex items-center justify-center border border-white/5">
                  {hasDiscount && (
                    <span className="absolute top-3 left-3 z-10 flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-purple-600 to-pink-500 text-white font-extrabold text-[9px] tracking-wider uppercase shadow-md">
                      <Percent className="w-3 h-3" />
                      <span>{p.discount}% OFF</span>
                    </span>
                  )}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleWishlist(p.id);
                    }}
                    className={`absolute top-3 right-3 z-10 p-2 rounded-full border shadow-md backdrop-blur-md cursor-pointer transition-colors duration-300 ${
                      isWishlisted
                        ? "bg-pink-500/20 border-pink-405 text-pink-450"
                        : "bg-slate-950/60 border-white/10 text-slate-400 hover:text-pink-400"
                    }`}
                  >
                    <Heart className={`w-3.5 h-3.5 ${isWishlisted ? "fill-pink-500 text-pink-500" : ""}`} />
                  </button>
                  <img
                    onClick={() => onSelectProduct(p)}
                    src={p.images[0]}
                    alt={p.title}
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-550 cursor-pointer scale-101"
                    loading="lazy"
                  />
                </div>

                {/* Content */}
                <div className="space-y-2 flex-grow flex flex-col justify-between">
                  <div className="space-y-1">
                    <p className="text-[9px] text-pink-400 font-bold uppercase tracking-wider">{p.category}</p>
                    <h3
                      onClick={() => onSelectProduct(p)}
                      className="text-sm font-semibold text-white line-clamp-1 hover:text-pink-400 cursor-pointer font-serif"
                    >
                      {p.title}
                    </h3>
                  </div>

                  <div className="flex items-center gap-1">
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                    <span className="text-xs font-bold text-slate-350">{p.ratingValue}</span>
                    <span className="text-[10px] text-slate-500">({p.ratingCount} reviews)</span>
                  </div>

                  <div className="pt-2.5 flex items-center justify-between gap-2 border-t border-white/5 mt-2">
                    <div className="flex flex-col">
                      {hasDiscount ? (
                        <>
                          <span className="text-[10px] text-slate-500 line-through leading-none">${p.price.toFixed(2)}</span>
                          <span className="text-sm font-extrabold text-[#11b981]">${finalPrice.toFixed(2)}</span>
                        </>
                      ) : (
                        <span className="text-sm font-semibold text-white">${p.price.toFixed(2)}</span>
                      )}
                    </div>
                    
                    <button
                      onClick={() => onAddToCart(p)}
                      className="bg-white/5 hover:bg-gradient-to-r hover:from-purple-600 hover:to-pink-500 border border-white/15 hover:border-transparent text-white px-3.5 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all active:scale-95 cursor-pointer"
                    >
                      Add To Basket
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 4. Trending Deals Banner */}
      <section className="relative overflow-hidden bg-slate-950/40 border border-white/5 rounded-[32px] mx-4 sm:mx-6 lg:mx-8 px-6 py-12 sm:px-12 sm:py-16 text-center lg:text-left flex flex-col lg:flex-row justify-between items-center gap-8 shadow-2xl">
        <div className="space-y-4 max-w-xl">
          <span className="inline-block bg-white/10 border border-white/10 uppercase tracking-widest font-extrabold text-[9px] px-3 py-1 rounded-full text-pink-400 leading-none">FLASH DEAL ACTIVATED</span>
          <h2 className="text-3xl sm:text-4xl font-serif font-black text-white leading-tight">Shop our Trending Sunset Deals before time slips away!</h2>
          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-light">Get premium luxury upgrades on classic gold chronographs and suede walking loafers with up to 30% discount off. Applies automatically at billing.</p>
        </div>

        {/* Countdown Ticker */}
        <div className="flex items-center gap-3 bg-white/5 border border-white/10 p-6 rounded-2xl shrink-0">
          <div className="flex flex-col items-center">
            <span className="text-2xl sm:text-3xl font-black text-white font-mono tracking-wider tabular-nums">{String(timeLeft.hours).padStart(2, "0")}</span>
            <span className="text-[8px] text-slate-450 font-bold tracking-wider uppercase mt-1">HOURS</span>
          </div>
          <span className="text-xl font-bold animate-pulse leading-none text-pink-500">:</span>
          <div className="flex flex-col items-center">
            <span className="text-2xl sm:text-3xl font-black text-white font-mono tracking-wider tabular-nums">{String(timeLeft.minutes).padStart(2, "0")}</span>
            <span className="text-[8px] text-slate-450 font-bold tracking-wider uppercase mt-1">MINUTES</span>
          </div>
          <span className="text-xl font-bold animate-pulse leading-none text-pink-500">:</span>
          <div className="flex flex-col items-center">
            <span className="text-2xl sm:text-3xl font-black text-white font-mono tracking-wider tabular-nums">{String(timeLeft.seconds).padStart(2, "0")}</span>
            <span className="text-[8px] text-slate-450 font-bold tracking-wider uppercase mt-1">SECONDS</span>
          </div>
        </div>
      </section>

      {/* 5. Customer Reviews Slider/Static Showcase */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        <div className="text-center space-y-2">
          <h2 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">Real Customer Feedback</h2>
          <p className="text-xs sm:text-sm text-slate-400 font-light">Read honest experiences logged across our community</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {testimonials.map((t, idx) => (
            <div
              key={idx}
              className="glass-card p-6 flex flex-col justify-between space-y-4"
            >
              <div className="space-y-3">
                <div className="flex gap-1">
                  {[...Array(t.rating)].map((_, i) => (
                    <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                  ))}
                </div>
                <p className="text-xs sm:text-sm text-slate-300 italic font-light leading-relaxed">"{t.comment}"</p>
              </div>
              <div className="border-t border-white/5 pt-3">
                <p className="text-xs font-bold text-white tracking-wider">{t.name}</p>
                <p className="text-[9px] text-pink-400 font-extrabold uppercase tracking-widest mt-0.5">{t.role}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* 6. Newsletter Subscription */}
      <section className="max-w-4xl mx-auto px-4 text-center">
        <div className="relative overflow-hidden bg-slate-950/40 rounded-[32px] p-8 sm:p-12 border border-white/5">
          <div className="absolute top-0 right-0 w-32 h-32 bg-purple-500/10 blur-2xl rounded-full" />
          <div className="absolute bottom-0 left-0 w-32 h-32 bg-pink-500/10 blur-2xl rounded-full" />
          
          <div className="max-w-xl mx-auto space-y-6 relative z-10">
            <div className="inline-flex p-3 rounded-2xl bg-white/5 border border-white/10 text-pink-400 mx-auto">
              <Shield className="w-6 h-6" />
            </div>
            
            <h2 className="text-3xl font-serif font-bold text-white tracking-tight">Never miss a catalog release.</h2>
            <p className="text-xs text-slate-400 max-w-sm mx-auto font-light leading-relaxed">
              Subscribe to the ShopSphere newsletter to receive instant coupons, low-stock alerts, and seasonal collections alerts first.
            </p>

            {emailSubscribed ? (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-450 px-5 py-3 rounded-2xl font-bold text-xs inline-block animate-pulse uppercase tracking-wider">
                ✓ Check your inbox! Your welcome coupon is processing.
              </div>
            ) : (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setEmailSubscribed(true);
                }}
                className="flex flex-col sm:flex-row gap-2 max-w-md mx-auto"
              >
                <input
                  type="email"
                  required
                  placeholder="Enter your email address"
                  className="bg-white/5 hover:bg-white/10 border border-white/10 text-white placeholder-slate-500 text-xs px-5 py-3.5 rounded-xl focus:outline-none focus:border-pink-500 transition-all flex-grow font-light"
                />
                <button
                  type="submit"
                  className="bg-gradient-to-r from-purple-600 to-pink-500 text-white font-extrabold text-[10px] uppercase tracking-wider px-6 py-3.5 rounded-xl shadow-md cursor-pointer hover:shadow-lg hover:shadow-purple-500/20 active:scale-95 transition-all shrink-0"
                >
                  Join Access
                </button>
              </form>
            )}
          </div>
        </div>
      </section>

    </div>
  );
}
