import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { User, Shield, Heart, Trash2, Edit2, Loader2, Sparkles } from "lucide-react";
import { RootState, updateProfileSuccess } from "../store/index.js";
import { Product } from "../types.js";
import { apiFetch } from "../api.js";

interface ProfileViewProps {
  onNavigate: (screen: string) => void;
  onSelectProduct: (p: Product) => void;
  onToggleWishlist: (productId: string) => void;
}

export default function ProfileView({ onNavigate, onSelectProduct, onToggleWishlist }: ProfileViewProps) {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);

  const [wishlistProducts, setWishlistProducts] = React.useState<Product[]>([]);
  const [loadingWish, setLoadingWish] = React.useState(false);

  // Form states
  const [name, setName] = React.useState(user?.name || "");
  const [password, setPassword] = React.useState("");
  const [profileSuccess, setProfileSuccess] = React.useState<string | null>(null);
  const [profileError, setProfileError] = React.useState<string | null>(null);
  const [updating, setUpdating] = React.useState(false);

  const fetchWishlistProducts = async () => {
    if (!user || user.wishlist.length === 0) {
      setWishlistProducts([]);
      return;
    }

    setLoadingWish(true);
    try {
      const all = await apiFetch<Product[]>("/api/products");
      const filtered = all.filter((p) => user.wishlist.includes(p.id));
      setWishlistProducts(filtered);
    } catch (err) {
      console.error("Failed to load wishlist details:", err);
    } finally {
      setLoadingWish(false);
    }
  };

  React.useEffect(() => {
    fetchWishlistProducts();
  }, [user?.wishlist]);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess(null);
    setProfileError(null);
    setUpdating(true);
    try {
      const res = await apiFetch<{ message: string; user: any }>("/api/auth/profile", {
        method: "PUT",
        body: JSON.stringify({ name, password: password || undefined }),
      });

      dispatch(updateProfileSuccess(res.user));
      setPassword("");
      setProfileSuccess(res.message || "Profile credentials updated successfully.");
    } catch (err: any) {
      setProfileError(err.message || "Something went wrong updating files.");
    } finally {
      setUpdating(false);
    }
  };

  if (!user) {
    return (
      <div className="max-w-md mx-auto py-20 px-4 text-center space-y-4 text-slate-400 font-light relative z-10 font-sans">
        Please sign in or register to access personal profile configurations.
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-12 animate-fade-in text-white relative z-10 font-sans">
      
      {/* Title block */}
      <div className="space-y-2 text-center sm:text-left">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">My Profile Settings</h1>
        <p className="text-xs sm:text-sm text-slate-400 font-light">Configure credentials, review account ranks, and check wishlist bookmarks.</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left pane: Profile editing cards */}
        <div className="space-y-6">
          
          {/* Overview summary */}
          <div className="bg-gradient-to-tr from-[#160e2b] via-[#1d123b] to-pink-905/40 text-white p-6 rounded-2xl shadow-xl border border-white/10 flex items-center gap-4">
            <div className="w-16 h-16 rounded-full bg-pink-500/10 border border-pink-500/30 flex items-center justify-center font-serif font-black text-2xl text-pink-400 shadow-inner shrink-0 leading-none">
              {user.name[0].toUpperCase()}
            </div>
            <div>
              <h2 className="font-bold text-lg leading-tight font-serif text-white">{user.name}</h2>
              <p className="text-xs text-slate-400 leading-tight mt-1 font-mono">{user.email}</p>
              
              <span className="inline-flex items-center gap-1.5 bg-pink-500/10 border border-pink-550/20 text-[#f43f5e] text-[9px] px-2.5 py-1 rounded-full font-bold uppercase mt-2.5 tracking-wider">
                <Shield className="w-3 h-3 text-pink-450" />
                <span className="capitalize">{user.role} Account Rank</span>
              </span>
            </div>
          </div>

          <form onSubmit={handleUpdateProfile} className="glass-card p-6 border-white/10 space-y-4">
            <h3 className="text-xs font-bold tracking-widest text-slate-450 uppercase leading-none border-b border-white/5 pb-3 font-serif">Config credentials</h3>
            
            {profileSuccess && (
              <div className="bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 p-3 rounded-lg text-xxs font-bold text-center uppercase tracking-wider">
                {profileSuccess}
              </div>
            )}
            {profileError && (
              <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-3 rounded-lg text-xxs font-bold text-center uppercase tracking-wider">
                {profileError}
              </div>
            )}

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Display Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-pink-500"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400 tracking-wider block">Change Password</label>
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Leave blank to preserve current"
                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-505"
              />
            </div>

            <button
              type="submit"
              disabled={updating}
              className="w-full btn-primary font-bold text-xs uppercase tracking-wider py-3 rounded-xl disabled:bg-white/5 transition-all cursor-pointer shadow-lg"
            >
              {updating ? "Saving Records..." : "Update Credentials"}
            </button>
          </form>

        </div>

        {/* Right pane: Wishlist Products */}
        <div className="lg:col-span-2 glass-card p-6 sm:p-10 border-white/10 space-y-6">
          <div className="flex justify-between items-center border-b border-white/5 pb-3">
            <h2 className="text-base font-bold font-serif text-white tracking-tight">Saved Wishlist Bookmarks</h2>
            <span className="text-[10px] font-bold uppercase tracking-wider bg-pink-500/10 border border-pink-500/20 text-pink-400 px-3 py-1 rounded-full">{wishlistProducts.length} items saved</span>
          </div>

          {loadingWish ? (
            <div className="flex flex-col items-center justify-center py-12 gap-2">
              <Loader2 className="w-5 h-5 animate-spin text-pink-500" />
              <p className="text-[10px] text-slate-500 uppercase tracking-widest font-light">Loading catalog bookmarks...</p>
            </div>
          ) : wishlistProducts.length === 0 ? (
            <div className="py-16 text-center text-slate-500 border border-dashed border-white/10 rounded-2xl text-xs space-y-3">
              <p className="font-light">No products bookmarked yet.</p>
              <button
                onClick={() => onNavigate("shop")}
                className="text-xs font-bold text-pink-400 hover:text-pink-350 cursor-pointer uppercase tracking-wider"
              >
                Browse Catalog
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
              {wishlistProducts.map((p) => {
                const discountedPrice = p.price * (1 - p.discount / 100);
                return (
                  <div
                    key={p.id}
                    className="p-3.5 rounded-xl border border-white/5 bg-white/2 flex items-center justify-between gap-4 group hover:border-white/15 transition-all shadow-md"
                  >
                    <div className="flex gap-3 items-center min-w-0" onClick={() => onSelectProduct(p)}>
                      <img src={p.images[0]} alt={p.title} className="w-16 h-16 object-cover rounded-xl bg-slate-900 border border-white/5 shrink-0 cursor-pointer hover:opacity-90" referrerPolicy="no-referrer" />
                      <div className="min-w-0">
                        <h3 className="font-bold text-xs text-white truncate hover:text-pink-400 cursor-pointer font-serif">{p.title}</h3>
                        <p className="text-[9px] text-pink-400 font-bold uppercase tracking-wider mt-0.5">{p.category}</p>
                        <p className="text-xs font-bold text-slate-250 mt-1 font-mono">${discountedPrice.toFixed(2)}</p>
                      </div>
                    </div>

                    <button
                      onClick={() => onToggleWishlist(p.id)}
                      className="p-2 text-slate-400 hover:text-red-400 hover:bg-white/5 rounded-lg transition-colors cursor-pointer shrink-0"
                      title="Delete bookmark"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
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
