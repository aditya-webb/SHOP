import React from "react";
import { useDispatch } from "react-redux";
import { X, Sparkles, AlertTriangle, KeyRound, Mail, User } from "lucide-react";
import { loginSuccess } from "../store/index.js";
import { apiFetch } from "../api.js";

interface AuthModalProps {
  onClose: () => void;
  onSuccess: () => void;
}

export default function AuthModal({ onClose, onSuccess }: AuthModalProps) {
  const dispatch = useDispatch();
  const [isLogin, setIsLogin] = React.useState(true);
  
  // Input fields
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  
  const [loading, setLoading] = React.useState(false);
  const [err, setErr] = React.useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr(null);

    if (!isLogin) {
      if (password !== confirmPassword) {
        setErr("Confirmation password does not match.");
        return;
      }
    }

    setLoading(true);
    try {
      if (isLogin) {
        const data = await apiFetch<{ token: string; user: any }>("/api/auth/login", {
          method: "POST",
          body: JSON.stringify({ email, password }),
        });
        dispatch(loginSuccess({ token: data.token, user: data.user }));
        onSuccess();
        onClose();
      } else {
        const data = await apiFetch<{ token: string; user: any }>("/api/auth/register", {
          method: "POST",
          body: JSON.stringify({ name, email, password }),
        });
        dispatch(loginSuccess({ token: data.token, user: data.user }));
        onSuccess();
        onClose();
      }
    } catch (error: any) {
      setErr(error.message || "Failed to log on server credentials");
    } finally {
      setLoading(false);
    }
  };

  const handleApplyAdminSeeds = () => {
    setEmail("eletro456789@gmail.com");
    setPassword("admin123");
    setIsLogin(true);
  };

  return (
    <div className="fixed inset-0 z-100 flex items-center justify-center p-4">
      {/* Backdrop blur */}
      <div onClick={onClose} className="fixed inset-0 bg-slate-900/60 backdrop-blur-md transition-opacity" />

      {/* Modal element */}
      <div className="relative bg-white max-w-md w-full rounded-[28px] overflow-hidden shadow-2xl border border-purple-50 p-6 sm:p-8 animate-fade-in z-110">
        
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-slate-100 text-slate-400 hover:text-slate-700 transition-colors cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="text-center space-y-2 mb-6">
          <div className="relative mx-auto flex items-center justify-center w-10 h-10 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 text-white shadow-lg shadow-purple-200">
            <Sparkles className="w-5 h-5 animate-pulse" />
          </div>
          <h2 className="text-lg font-black text-slate-950">
            {isLogin ? "Welcome Back to ShopSphere" : "Create Elite Account"}
          </h2>
          <p className="text-xxs text-slate-400">Standard user sessions protect sandbox testing data.</p>
        </div>

        {/* Admin Credential Helper panel */}
        <div className="bg-purple-50/50 border border-purple-150 rounded-2xl p-4 mb-4 text-xxs leading-relaxed">
          <div className="flex gap-2 items-start text-purple-800">
            <AlertTriangle className="w-4 h-4 text-purple-600 shrink-0 mt-0.5" />
            <div className="space-y-1">
              <p className="font-extrabold pb-0.5 leading-none">⚡ Seeding Admin Account Active</p>
              <p className="text-slate-500 font-semibold leading-tight">Explore Admin dashboards (revenue charts, logistics dispatch toggles) instantly.</p>
              <button
                type="button"
                onClick={handleApplyAdminSeeds}
                className="mt-1 font-bold text-purple-700 hover:underline cursor-pointer bg-white px-2 py-1 rounded border border-purple-200 shadow-xxs block"
              >
                Auto-apply Admin Seeds (`eletro456789@gmail.com`)
              </button>
            </div>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          
          {err && (
            <div className="bg-red-50 text-red-650 p-3 rounded-xl text-[10px] font-bold border border-red-100">
              {err}
            </div>
          )}

          {!isLogin && (
            <div className="space-y-1 relative">
              <span className="text-[10px] text-slate-500 font-bold uppercase block leading-none">Full Name</span>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Jane Doe"
                  className="w-full bg-slate-50 border border-slate-205 rounded-xl pl-10 pr-3 py-3 text-xs focus:outline-none"
                />
              </div>
            </div>
          )}

          <div className="space-y-1 relative">
            <span className="text-[10px] text-slate-500 font-bold uppercase block leading-none">Email Address</span>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="hello@domain.com"
                className="w-full bg-slate-50 border border-slate-205 rounded-xl pl-10 pr-3 py-3 text-xs focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-1 relative">
            <span className="text-[10px] text-slate-500 font-bold uppercase block leading-none">Secure Password</span>
            <div className="relative">
              <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="******"
                className="w-full bg-slate-50 border border-slate-205 rounded-xl pl-10 pr-3 py-3 text-xs focus:outline-none"
              />
            </div>
          </div>

          {!isLogin && (
            <div className="space-y-1 relative">
              <span className="text-[10px] text-slate-500 font-bold uppercase block leading-none">Verify Password</span>
              <div className="relative">
                <KeyRound className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                <input
                  type="password"
                  required
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  placeholder="******"
                  className="w-full bg-slate-50 border border-slate-205 rounded-xl pl-10 pr-3 py-3 text-xs focus:outline-none"
                />
              </div>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-slate-900 hover:bg-slate-800 disabled:bg-slate-100 text-white font-extrabold text-xs py-3.5 rounded-xl shadow-md transition-all active:scale-98 cursor-pointer mt-2"
          >
            {loading ? "Authorizing system logs..." : isLogin ? "Sign In Account" : "Register Credentials"}
          </button>
        </form>

        <div className="mt-4 pt-4 border-t border-slate-50 text-center text-xxs font-bold text-slate-400">
          {isLogin ? (
            <p>
              First time buying here?{" "}
              <button onClick={() => setIsLogin(false)} className="text-purple-600 hover:underline cursor-pointer">Register new customer profile</button>
            </p>
          ) : (
            <p>
              Already registered your session?{" "}
              <button onClick={() => setIsLogin(true)} className="text-purple-600 hover:underline cursor-pointer">Sign in to my account</button>
            </p>
          )}
        </div>

      </div>
    </div>
  );
}
