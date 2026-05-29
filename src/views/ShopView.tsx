import React from "react";
import { Search, SlidersHorizontal, Star, Heart, Percent, Loader2, RefreshCw } from "lucide-react";
import { Product } from "../types.js";
import { apiFetch } from "../api.js";

interface ShopViewProps {
  onNavigate: (screen: string) => void;
  onAddToCart: (p: Product) => void;
  onSelectProduct: (p: Product) => void;
  onToggleWishlist: (productId: string) => void;
  wishlist: string[];
}

export default function ShopView({
  onNavigate,
  onAddToCart,
  onSelectProduct,
  onToggleWishlist,
  wishlist
}: ShopViewProps) {
  const [products, setProducts] = React.useState<Product[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState<string | null>(null);

  // Filter & Search states
  const [search, setSearch] = React.useState("");
  const [selectedCategory, setSelectedCategory] = React.useState<string>("All");
  const [priceMax, setPriceMax] = React.useState<number>(400);
  const [minRating, setMinRating] = React.useState<number>(0);
  const [sortBy, setSortBy] = React.useState<string>("newest");

  const categories = ["All", "Electronics", "Fashion", "Shoes", "Watches", "Beauty", "Home Decor"];

  // Fetch products with current filters
  const fetchProducts = async () => {
    setLoading(true);
    setError(null);
    try {
      const query = new URLSearchParams();
      if (search) query.append("search", search);
      if (selectedCategory && selectedCategory !== "All") query.append("category", selectedCategory);
      query.append("maxPrice", String(priceMax));
      if (minRating > 0) query.append("rating", String(minRating));
      query.append("sortBy", sortBy);

      const data = await apiFetch<Product[]>(`/api/products?${query.toString()}`);
      setProducts(data);
    } catch (err: any) {
      setError(err.message || "Failed to catalog products");
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchProducts();
  }, [search, selectedCategory, priceMax, minRating, sortBy]);

  const handleResetFilters = () => {
    setSearch("");
    setSelectedCategory("All");
    setPriceMax(400);
    setMinRating(0);
    setSortBy("newest");
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in text-white relative z-10">
      
      {/* Title & Desc */}
      <div className="space-y-2 text-center sm:text-left">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">Active Catalog Studio</h1>
        <p className="text-xs sm:text-sm text-slate-400 font-light">Discover premium releases optimized for elite lifestyles.</p>
      </div>

      {/* Primary search row */}
      <div className="relative glass-card p-4 flex flex-col md:flex-row gap-4 items-center border-white/10">
        <div className="relative w-full md:flex-grow">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search products by title, details or descriptions..."
            className="w-full bg-white/5 border border-white/10 text-white placeholder-slate-500 rounded-xl pl-11 pr-4 py-3.5 focus:outline-none focus:border-pink-500 transition-colors text-xs font-light"
          />
        </div>
        
        <div className="flex gap-2 w-full md:w-auto shrink-0">
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-slate-950/80 border border-white/10 text-xs text-white rounded-xl px-4 py-3.5 focus:outline-none focus:border-pink-500 cursor-pointer w-full md:w-auto font-medium"
          >
            <option value="newest" className="bg-[#0f172a] text-white">Sort: Newest First</option>
            <option value="priceLowHigh" className="bg-[#0f172a] text-white">Sort: Price (Low → High)</option>
            <option value="priceHighLow" className="bg-[#0f172a] text-white">Sort: Price (High → Low)</option>
            <option value="rating" className="bg-[#0f172a] text-white">Sort: Rating</option>
          </select>
          
          <button
            onClick={handleResetFilters}
            className="p-3.5 bg-red-500/10 hover:bg-red-550/20 text-red-400 border border-red-500/20 rounded-xl transition-colors cursor-pointer"
            title="Reset All Filters"
          >
            <RefreshCw className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Category Horizontal list */}
      <div className="flex gap-2 overflow-x-auto pb-2 scrollbar-none">
        {categories.map((cat) => (
          <button
            key={cat}
            onClick={() => setSelectedCategory(cat)}
            className={`px-5 py-2.5 text-xs font-bold whitespace-nowrap rounded-full transition-all cursor-pointer uppercase tracking-wider ${
              selectedCategory === cat
                ? "bg-gradient-to-r from-purple-600 to-pink-500 text-white shadow-lg border border-transparent"
                : "bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:border-white/20"
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      {/* Sidebar Filters + Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8 items-start">
        
        {/* Side Panel Filters */}
        <div className="glass-card p-6 space-y-6 border-white/10">
          <div className="flex items-center gap-2 border-b border-white/5 pb-3">
            <SlidersHorizontal className="w-4 h-4 text-pink-400" />
            <h2 className="text-xs font-bold text-white uppercase tracking-wider font-serif">Custom Filter Suite</h2>
          </div>

          {/* Pricing slider */}
          <div className="space-y-3">
            <div className="flex justify-between items-center text-xs text-slate-305">
              <span className="font-light">Max Price Threshold</span>
              <span className="font-bold text-pink-400 font-mono">${priceMax}</span>
            </div>
            <input
              type="range"
              min="10"
              max="400"
              step="10"
              value={priceMax}
              onChange={(e) => setPriceMax(Number(e.target.value))}
              className="w-full accent-pink-500 h-1 bg-white/10 rounded-lg cursor-pointer"
            />
            <div className="flex justify-between text-[10px] text-slate-500 font-mono">
              <span>$10</span>
              <span>$400</span>
            </div>
          </div>

          {/* Quality Rating filters */}
          <div className="space-y-3">
            <span className="text-xs font-light text-slate-305 block">Minimum Rating</span>
            <div className="grid grid-cols-4 gap-1.5 animate-pulse-slow">
              {[0, 3, 4, 4.5].map((val) => (
                <button
                  key={val}
                  onClick={() => setMinRating(val)}
                  className={`py-2 rounded-xl text-[10px] font-bold border transition-all cursor-pointer ${
                    minRating === val
                      ? "bg-pink-500/10 border-pink-500/40 text-pink-400 font-bold"
                      : "bg-white/5 border-white/5 text-slate-405 hover:bg-white/10"
                  }`}
                >
                  {val === 0 ? "All" : `${val}★`}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Catalog Grid Area */}
        <div className="lg:col-span-3 space-y-6">
          {loading ? (
            <div className="flex flex-col items-center justify-center py-20 gap-4">
              <Loader2 className="w-10 h-10 text-pink-500 animate-spin" />
              <p className="text-xs text-slate-400 font-light">Fetching catalog specifications...</p>
            </div>
          ) : error ? (
            <div className="bg-red-950/30 text-red-400 p-6 rounded-2xl border border-red-550/20 text-xs font-bold text-center">
              {error}
            </div>
          ) : products.length === 0 ? (
            <div className="glass-card p-12 text-center space-y-4 border-white/10">
              <p className="text-xs text-slate-400 font-light">No products match your specified search keywords or filter scales.</p>
              <button
                onClick={handleResetFilters}
                className="btn-primary text-[10px] font-bold uppercase tracking-wider px-6 py-3 cursor-pointer"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-fade-in">
              {products.map((p) => {
                const hasDiscount = p.discount > 0;
                const finalPrice = p.price * (1 - p.discount / 100);
                const isWishlisted = wishlist.includes(p.id);

                return (
                  <div
                    key={p.id}
                    className="group relative glass-card p-4 hover:shadow-2xl hover:shadow-purple-500/5 hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between h-full border-white/5"
                  >
                    {/* Media frame */}
                    <div className="relative aspect-square w-full rounded-2xl overflow-hidden bg-white/5 mb-4 flex items-center justify-center border border-white/5">
                      {hasDiscount && (
                        <span className="absolute top-3 left-3 z-10 flex items-center gap-1 px-2.5 py-1 rounded-full bg-gradient-to-r from-purple-600 to-pink-500 text-white font-extrabold text-[9px] tracking-wider uppercase shadow-md animate-pulse">
                          <Percent className="w-3 h-3" />
                          <span>{p.discount}% OFF</span>
                        </span>
                      )}
                      
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          onToggleWishlist(p.id);
                        }}
                        className={`absolute top-3 right-3 z-10 p-2 rounded-full border shadow-md backdrop-blur-md cursor-pointer transition-all duration-300 ${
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
                        className="w-full h-full object-cover group-hover:scale-103 duration-550 transition-transform cursor-pointer scale-101"
                        loading="lazy"
                      />
                    </div>

                    {/* Meta info */}
                    <div className="space-y-2 flex-grow flex flex-col justify-between">
                      <div className="space-y-1">
                        <p className="text-[9px] text-pink-400 font-extrabold uppercase tracking-widest leading-none">{p.category}</p>
                        <h3
                          onClick={() => onSelectProduct(p)}
                          className="text-sm font-semibold text-white line-clamp-1 hover:text-pink-400 cursor-pointer font-serif"
                        >
                          {p.title}
                        </h3>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                        <span className="text-xs font-medium text-slate-300">{p.ratingValue}</span>
                        <span className="text-[10px] text-slate-500">({p.ratingCount})</span>
                        
                        {p.stock === 0 ? (
                          <span className="text-[8px] font-bold text-red-400 ml-auto uppercase bg-red-950/30 border border-red-500/20 px-2 py-0.5 rounded-full tracking-wider leading-none">OUT OF STOCK</span>
                        ) : p.stock < 10 ? (
                          <span className="text-[8px] font-bold text-orange-400 ml-auto uppercase bg-orange-950/30 border border-orange-500/20 px-2 py-0.5 rounded-full tracking-wider leading-none">ONLY {p.stock} LEFT</span>
                        ) : (
                          <span className="text-[8px] font-bold text-slate-500 ml-auto uppercase tracking-wide">{p.stock} units</span>
                        )}
                      </div>

                      <div className="pt-2.5 flex items-center justify-between gap-2 border-t border-white/5 mt-2">
                        <div className="flex flex-col font-mono">
                          {hasDiscount ? (
                            <>
                              <span className="text-[9px] text-slate-550 line-through leading-none">${p.price.toFixed(2)}</span>
                              <span className="text-sm font-extrabold text-[#11b981]">${finalPrice.toFixed(2)}</span>
                            </>
                          ) : (
                            <span className="text-sm font-semibold text-white">${p.price.toFixed(2)}</span>
                          )}
                        </div>
                        
                        <button
                          onClick={() => onAddToCart(p)}
                          disabled={p.stock === 0}
                          className="bg-white/5 hover:bg-gradient-to-r hover:from-purple-600 hover:to-pink-500 border border-white/10 hover:border-transparent disabled:bg-white/5 disabled:border-white/5 disabled:text-slate-600 disabled:cursor-not-allowed text-white px-3.5 py-2 rounded-xl text-[10px] font-bold uppercase tracking-wider transition-all active:scale-95 cursor-pointer"
                        >
                          Add To Basket
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
