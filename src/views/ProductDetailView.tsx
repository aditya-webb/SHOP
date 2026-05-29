import React from "react";
import { Star, Heart, ArrowLeft, Percent, Sparkles, Loader2, MessageSquare, ShieldCheck, ShoppingCart } from "lucide-react";
import { Product } from "../types.js";
import { apiFetch } from "../api.js";

interface ProductDetailViewProps {
  product: Product;
  onNavigate: (screen: string) => void;
  onAddToCart: (p: Product) => void;
  onSelectProduct: (p: Product) => void;
  onToggleWishlist: (productId: string) => void;
  wishlist: string[];
}

export default function ProductDetailView({
  product: initialProduct,
  onNavigate,
  onAddToCart,
  onSelectProduct,
  onToggleWishlist,
  wishlist
}: ProductDetailViewProps) {
  const [product, setProduct] = React.useState<Product>(initialProduct);
  const [selectedImage, setSelectedImage] = React.useState(initialProduct.images[0]);
  const [reviewRating, setReviewRating] = React.useState(5);
  const [reviewComment, setReviewComment] = React.useState("");
  const [reviewLoading, setReviewLoading] = React.useState(false);
  const [reviewSuccess, setReviewSuccess] = React.useState<string | null>(null);
  
  // Related and AI Recommendations states
  const [related, setRelated] = React.useState<Product[]>([]);
  const [aiRecs, setAiRecs] = React.useState<Product[]>([]);
  const [aiRationale, setAiRationale] = React.useState("");
  const [recsLoading, setRecsLoading] = React.useState(false);

  // Zoom effect coordinates
  const [zoomStyle, setZoomStyle] = React.useState<React.CSSProperties>({});

  const loadDetails = async () => {
    setRecsLoading(true);
    try {
      // 1. Fetch main detail + standard related
      const detailRes = await apiFetch<{ product: Product; related: Product[] }>(`/api/products/${initialProduct.id}`);
      setProduct(detailRes.product);
      setRelated(detailRes.related);
      setSelectedImage(detailRes.product.images[0]);

      // 2. Fetch AI Recommendations from server
      const aiRes = await apiFetch<{ recommendations: string[]; rationale: string }>("/api/ai/recommendations", {
        method: "POST",
        body: JSON.stringify({
          wishlist,
          cart: [{ productId: initialProduct.id, title: initialProduct.title }]
        })
      });

      const allProducts = await apiFetch<Product[]>("/api/products");
      const matched = allProducts.filter((p) => aiRes.recommendations.includes(p.id) && p.id !== initialProduct.id);
      
      setAiRecs(matched.length > 0 ? matched.slice(0, 3) : allProducts.filter(p => p.id !== initialProduct.id).slice(0, 3));
      setAiRationale(aiRes.rationale || "In harmony with your interest in this category.");
    } catch (err) {
      console.error("Detail fetching error:", err);
    } finally {
      setRecsLoading(false);
    }
  };

  React.useEffect(() => {
    loadDetails();
  }, [initialProduct.id]);

  const handleZoom = (e: React.MouseEvent<HTMLDivElement>) => {
    const { left, top, width, height } = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - left) / width) * 100;
    const y = ((e.clientY - top) / height) * 100;
    setZoomStyle({
      transform: "scale(1.8)",
      transformOrigin: `${x}% ${y}%`,
    });
  };

  const handleMouseLeave = () => {
    setZoomStyle({
      transform: "scale(1)",
    });
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reviewComment.trim()) return;

    setReviewLoading(true);
    setReviewSuccess(null);
    try {
      const data = await apiFetch<{ message: string; product: Product }>(`/api/products/${product.id}/reviews`, {
        method: "POST",
        body: JSON.stringify({ rating: reviewRating, comment: reviewComment }),
      });
      setProduct(data.product);
      setReviewComment("");
      setReviewRating(5);
      setReviewSuccess(data.message || "Feedback logged successfully.");
    } catch (err: any) {
      alert(err.message || "Authentication required to log reviews. Please sign in.");
    } finally {
      setReviewLoading(false);
    }
  };

  const hasDiscount = product.discount > 0;
  const finalPrice = product.price * (1 - product.discount / 100);
  const isWishlisted = wishlist.includes(product.id);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12 animate-fade-in text-white relative z-10 font-sans">
      
      {/* Back to Shop */}
      <button
        onClick={() => onNavigate("shop")}
        className="inline-flex items-center gap-2 text-xs font-bold text-slate-300 hover:text-pink-400 transition-colors cursor-pointer uppercase tracking-wider"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Return to Catalog</span>
      </button>

      {/* Main Container */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-start">
        
        {/* Left Side: Images */}
        <div className="space-y-4">
          <div
            className="relative aspect-square w-full rounded-2xl overflow-hidden bg-white/5 border border-white/5 flex items-center justify-center cursor-zoom-in"
            onMouseMove={handleZoom}
            onMouseLeave={handleMouseLeave}
          >
            {hasDiscount && (
              <span className="absolute top-4 left-4 z-10 flex items-center gap-1 px-3 py-1.5 rounded-full bg-gradient-to-r from-purple-600 to-pink-500 text-white font-extrabold text-[9px] tracking-wider uppercase shadow-md animate-pulse">
                <Percent className="w-3.5 h-3.5" />
                <span>SAVE {product.discount}% TODAY</span>
              </span>
            )}
            
            <img
              src={selectedImage}
              alt={product.title}
              style={zoomStyle}
              className="w-full h-full object-cover transition-transform duration-100 origin-center scale-101"
              referrerPolicy="no-referrer"
            />
          </div>

          {/* Thumbnails */}
          <div className="flex gap-3">
            {product.images.map((img, idx) => (
              <button
                key={idx}
                onClick={() => setSelectedImage(img)}
                className={`w-20 h-20 rounded-xl overflow-hidden border cursor-pointer transition-all ${
                  selectedImage === img
                    ? "border-pink-500 ring-2 ring-pink-550/20"
                    : "border-white/10 hover:border-white/20 bg-white/5"
                }`}
              >
                <img src={img} alt={`Thumb ${idx}`} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
              </button>
            ))}
          </div>
        </div>

        {/* Right Side: Product Bio */}
        <div className="space-y-6">
          <div className="space-y-2">
            <span className="text-[10px] font-extrabold text-[#94a3b8] bg-white/5 px-3 py-1 rounded-full border border-white/10 uppercase tracking-widest">{product.category}</span>
            <h1 className="text-3xl sm:text-4xl font-serif font-black text-white leading-tight mt-2">{product.title}</h1>
            
            <div className="flex items-center gap-4 flex-wrap pt-1">
              <div className="flex items-center gap-1.5">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span className="text-xs font-bold text-slate-200">{product.ratingValue}</span>
                <span className="text-[10px] text-slate-500">({product.ratingCount} reviews)</span>
              </div>
              <span className="text-white/10">|</span>
              <span className="text-[10px] font-bold text-emerald-400 bg-emerald-500/5 border border-emerald-500/20 px-2.5 py-1 rounded-full flex items-center gap-1 uppercase tracking-wide">
                <ShieldCheck className="w-3.5 h-3.5" />
                <span>100% Authentic Quality</span>
              </span>
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-light">{product.description}</p>

          <div className="glass-card p-6 border-white/10 flex items-center justify-between gap-4">
            <div className="flex flex-col">
              {hasDiscount ? (
                <>
                  <span className="text-[10px] text-slate-500 line-through font-mono">${product.price.toFixed(2)}</span>
                  <div className="flex items-baseline gap-2">
                    <span className="text-2xl font-black text-[#11b981] font-mono">${finalPrice.toFixed(2)}</span>
                    <span className="text-[10px] font-bold text-pink-400 font-mono tracking-wider">({product.discount}% OFF)</span>
                  </div>
                </>
              ) : (
                <span className="text-2xl font-black text-white font-mono">${product.price.toFixed(2)}</span>
              )}
            </div>

            <div className="text-right">
              {product.stock === 0 ? (
                <span className="inline-block px-3 py-1.5 rounded-xl bg-red-950/30 border border-red-500/20 text-red-450 font-bold text-[9px] uppercase tracking-wider">OUT OF STOCK</span>
              ) : product.stock < 10 ? (
                <span className="inline-block px-3 py-1.5 rounded-xl bg-orange-950/30 border border-orange-500/20 text-orange-400 font-bold text-[9px] uppercase tracking-wider">ONLY {product.stock} REMAIN</span>
              ) : (
                <span className="inline-block px-3 py-1.5 rounded-xl bg-emerald-950/30 border border-emerald-555/20 text-emerald-400 font-bold text-[9px] uppercase tracking-wider">IN STOCK ({product.stock})</span>
              )}
            </div>
          </div>

          {/* Action Row */}
          <div className="flex gap-4">
            <button
              onClick={() => onAddToCart(product)}
              disabled={product.stock === 0}
              className="flex-grow flex justify-center items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-95 disabled:bg-white/5 disabled:from-white/5 disabled:to-white/5 disabled:border-white/5 disabled:cursor-not-allowed disabled:text-slate-500 text-white font-bold text-xs uppercase tracking-wider py-4 rounded-xl shadow-lg cursor-pointer transition-all hover:scale-101 active:scale-98"
            >
              <ShoppingCart className="w-3.5 h-3.5" />
              <span>Add to Shopping Bag</span>
            </button>

            <button
              onClick={() => onToggleWishlist(product.id)}
              className={`p-4 rounded-xl border shadow-md backdrop-blur-md cursor-pointer transition-colors duration-300 ${
                isWishlisted
                  ? "bg-pink-500/20 border-pink-405 text-pink-450"
                  : "bg-slate-950/60 border-white/10 text-slate-400 hover:text-pink-400"
              }`}
            >
              <Heart className={`w-4 h-4 ${isWishlisted ? "fill-pink-500 text-pink-500" : ""}`} />
            </button>
          </div>
        </div>

      </div>

      {/* 5. AI Recommendations Module */}
      <section className="bg-gradient-to-tr from-[#160e2b] via-slate-950 to-[#0e162b] border border-white/5 rounded-[24px] p-8 text-white relative overflow-hidden shadow-2xl">
        <div className="absolute top-0 right-0 w-64 h-64 bg-pink-500/10 blur-3xl pointer-events-none rounded-full" />
        <div className="absolute bottom-0 left-0 w-64 h-64 bg-purple-500/10 blur-3xl pointer-events-none rounded-full" />
        
        <div className="relative z-10 space-y-6">
          <div className="flex flex-col sm:flex-row sm:justify-between items-center gap-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 rounded-xl bg-purple-500/15 border border-purple-500/25 text-pink-400">
                <Sparkles className="w-4 h-4 animate-pulse" />
              </div>
              <div>
                <h2 className="text-base font-bold uppercase tracking-wider font-serif">AI Recommendation Engine</h2>
                <p className="text-[10px] text-slate-400 font-light">Dynamic affinity matching powered by server-side Gemini intelligence</p>
              </div>
            </div>
            
            {aiRationale && (
              <span className="text-[10px] bg-white/5 border border-white/10 px-3 py-1.5 rounded-full font-bold uppercase tracking-wider text-pink-400">
                {aiRationale}
              </span>
            )}
          </div>

          {recsLoading ? (
            <div className="flex flex-col items-center justify-center py-12 gap-2 text-slate-400">
              <Loader2 className="w-5 h-5 animate-spin text-pink-550" />
              <p className="text-[10px] tracking-wider uppercase font-light text-slate-500">Evaluating affinity indices...</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {aiRecs.map((rec) => (
                <div
                  key={rec.id}
                  onClick={() => onSelectProduct(rec)}
                  className="bg-white/5 border border-white/5 hover:border-white/15 rounded-xl p-4 cursor-pointer hover:-translate-y-1 transition-all duration-300 flex items-center gap-4 group"
                >
                  <img src={rec.images[0]} alt={rec.title} className="w-16 h-16 object-cover rounded-lg bg-slate-900 border border-white/5 shrink-0" referrerPolicy="no-referrer" />
                  <div className="min-w-0 flex-grow space-y-1">
                    <h3 className="text-xs font-semibold truncate text-[13px] text-white group-hover:text-pink-400 font-serif leading-tight">{rec.title}</h3>
                    <p className="text-[9px] text-pink-400 font-bold uppercase tracking-wider">{rec.category}</p>
                    <div className="flex items-center gap-2 font-mono">
                      <span className="text-xs font-bold text-[#11b981]">${(rec.price * (1 - rec.discount / 100)).toFixed(2)}</span>
                      {rec.discount > 0 && <span className="text-[9px] text-slate-500 line-through">${rec.price.toFixed(2)}</span>}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* 6. Review Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-12 border-t border-white/5 pt-12 items-start">
        
        {/* Left Col: Review aggregator / stats */}
        <div className="space-y-6">
          <div className="space-y-1">
            <h2 className="text-xl sm:text-2xl font-serif font-bold text-white tracking-tight">Verified Buyer Logs</h2>
            <p className="text-xs text-slate-400 font-light">Every comment is verified against historical purchases.</p>
          </div>

          <div className="glass-card p-6 border-white/10 space-y-4">
            <div className="flex items-center gap-4">
              <span className="text-5xl font-black text-white font-mono">{product.ratingValue}</span>
              <div className="space-y-1">
                <div className="flex gap-0.5">
                  {[...Array(5)].map((_, i) => (
                    <Star
                      key={i}
                      className={`w-3.5 h-3.5 ${
                        i < Math.round(product.ratingValue) ? "text-amber-400 fill-amber-400" : "text-slate-700"
                      }`}
                    />
                  ))}
                </div>
                <p className="text-[10px] text-slate-500 font-bold uppercase tracking-wider">{product.ratingCount} total purchases verified</p>
              </div>
            </div>
          </div>

          {/* Form to log a Review */}
          <form onSubmit={handleAddReview} className="glass-card p-6 border-white/10 space-y-4">
            <h3 className="text-xs font-bold tracking-widest text-white uppercase font-serif">Log Feedback Entry</h3>
            
            {reviewSuccess && (
              <div className="bg-emerald-500/10 border border-emerald-555/20 text-emerald-400 p-3 rounded-lg text-xxs font-bold uppercase tracking-wider text-center">
                {reviewSuccess}
              </div>
            )}

            <div className="space-y-1">
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Quality Stars Rating</span>
              <div className="flex gap-1.5 pt-1">
                {[1, 2, 3, 4, 5].map((stars) => (
                  <button
                    key={stars}
                    type="button"
                    onClick={() => setReviewRating(stars)}
                    className="p-1 cursor-pointer hover:scale-110 active:scale-95 transition-transform"
                  >
                    <Star
                      className={`w-6 h-6 transition-colors ${
                        stars <= reviewRating ? "text-amber-400 fill-amber-400" : "text-slate-700"
                      }`}
                    />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Comment Log</span>
              <textarea
                value={reviewComment}
                onChange={(e) => setReviewComment(e.target.value)}
                required
                rows={3}
                placeholder="Share your genuine purchase and lifestyle review..."
                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-pink-500 font-light"
              />
            </div>

            <button
              type="submit"
              disabled={reviewLoading}
              className="w-full btn-primary font-bold text-xs uppercase tracking-wider py-3.5 rounded-xl disabled:bg-white/5 disabled:text-slate-500 transition-all cursor-pointer hover:shadow-lg"
            >
              {reviewLoading ? "Submitting Log..." : "Submit Verified Review"}
            </button>
          </form>
        </div>

        {/* Right Col: Review listing */}
        <div className="lg:col-span-2 space-y-4">
          <h3 className="text-xs font-bold tracking-widest text-slate-400 uppercase font-serif">Chronological Feedback Feed ({product.reviews?.length || 0})</h3>
          
          {(!product.reviews || product.reviews.length === 0) ? (
            <div className="text-slate-500 py-12 text-center text-xs font-light border border-dashed border-white/10 rounded-3xl bg-white/1">
              No product reviews logged yet. Be the first to provide feedback!
            </div>
          ) : (
            <div className="space-y-4 max-h-[520px] overflow-y-auto pr-2">
              {product.reviews.map((r) => (
                <div key={r.id} className="glass-card p-5 border-white/5 hover:border-white/10 transition-colors flex flex-col gap-3">
                  <div className="flex justify-between items-start gap-4">
                    <div>
                      <p className="font-bold text-xs text-white tracking-wider font-serif">{r.userName}</p>
                      <p className="text-[9px] text-[#94a3b8] leading-none mt-1 font-mono">{r.userEmail}</p>
                    </div>
                    <div className="flex gap-0.5 shrink-0 bg-white/5 p-1.5 rounded-xl border border-white/5">
                      {[...Array(5)].map((_, i) => (
                        <Star key={i} className={`w-3 h-3 ${i < r.rating ? "text-amber-400 fill-amber-400" : "text-slate-700"}`} />
                      ))}
                    </div>
                  </div>
                  <p className="text-xs text-slate-350 font-light leading-relaxed">"{r.comment}"</p>
                  <p className="text-[9px] text-slate-500 self-end font-mono mt-1">{new Date(r.createdAt).toLocaleDateString()}</p>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
