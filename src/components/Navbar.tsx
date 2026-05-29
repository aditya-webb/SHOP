import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { ShoppingCart, Heart, User, Sparkles, LogOut, Package, BarChart3, Menu, X } from "lucide-react";
import { RootState, logout } from "../store/index.js";

interface NavbarProps {
  currentScreen: string;
  onNavigate: (screen: string) => void;
  onOpenAuthModal: () => void;
}

export default function Navbar({ currentScreen, onNavigate, onOpenAuthModal }: NavbarProps) {
  const dispatch = useDispatch();
  const { user } = useSelector((state: RootState) => state.auth);
  const { items } = useSelector((state: RootState) => state.cart);
  const [mobileOpen, setMobileOpen] = React.useState(false);

  const totalCartQty = items.reduce((acc, item) => acc + item.quantity, 0);
  const wishlistCount = user?.wishlist?.length || 0;

  const handleLogout = () => {
    dispatch(logout());
    onNavigate("home");
  };

  const navItems = [
    { name: "Home", screen: "home" },
    { name: "Shop All", screen: "shop" },
  ];

  return (
    <nav className="sticky top-0 z-50 backdrop-blur-md bg-[#0a0f1d]/75 border-b border-white/10 text-white transition-all duration-300">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16 items-center">
          {/* Logo */}
          <div 
            onClick={() => { onNavigate("home"); }} 
            className="flex items-center gap-2.5 cursor-pointer group"
          >
            <div className="relative flex items-center justify-center w-9 h-9 rounded-full bg-gradient-to-tr from-purple-600 to-pink-500 text-white shadow-lg shadow-purple-500/20">
              <Sparkles className="w-5 h-5 animate-pulse" />
            </div>
            <span className="font-extrabold text-xl tracking-tight uppercase bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent group-hover:scale-102 transition-transform">
              SHOPSPHERE.
            </span>
          </div>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center space-x-6">
            {navItems.map((item) => (
              <button
                key={item.screen}
                onClick={() => { onNavigate(item.screen); }}
                className={`font-semibold text-xs tracking-wider uppercase transition-all duration-300 cursor-pointer px-4 py-2 rounded-full ${
                  currentScreen === item.screen
                    ? "text-white bg-white/10 border border-white/10"
                    : "text-slate-350 hover:text-white border border-transparent"
                }`}
              >
                {item.name}
              </button>
            ))}

            {user?.role === "admin" && (
              <button
                onClick={() => { onNavigate("admin"); }}
                className={`font-semibold text-xs tracking-wider uppercase flex items-center gap-1 transition-all duration-300 cursor-pointer px-4 py-2 rounded-full ${
                  currentScreen === "admin"
                    ? "text-orange-400 bg-orange-450/10 border border-orange-450/25"
                    : "text-slate-355 hover:text-orange-400 border border-transparent"
                }`}
              >
                <BarChart3 className="w-3.5 h-3.5" />
                Admin Panel
              </button>
            )}
          </div>

          {/* Right Actions */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Wishlist */}
            <button
              onClick={() => {
                if (!user) onOpenAuthModal();
                else onNavigate("profile");
              }}
              className="relative p-2 text-slate-305 hover:text-pink-400 hover:bg-white/5 rounded-full transition-all cursor-pointer"
              title="My Wishlist"
            >
              <Heart className="w-5 h-5" />
              {wishlistCount > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-pink-500 text-[9px] font-bold text-white ring-2 ring-[#0a0f1d]">
                  {wishlistCount}
                </span>
              )}
            </button>

            {/* Cart */}
            <button
              onClick={() => { onNavigate("cart"); }}
              className="relative p-2 text-slate-305 hover:text-purple-400 hover:bg-white/5 rounded-full transition-all cursor-pointer"
              title="Shopping Bag"
            >
              <ShoppingCart className="w-5 h-5" />
              {totalCartQty > 0 && (
                <span className="absolute -top-1 -right-1 flex h-4.5 w-4.5 items-center justify-center rounded-full bg-gradient-to-r from-purple-500 to-pink-500 text-[9px] font-bold text-white ring-2 ring-[#0a0f1d] animate-bounce-subtle">
                  {totalCartQty}
                </span>
              )}
            </button>

            {/* Profile / Login */}
            {user ? (
              <div className="flex items-center gap-3">
                <button
                  onClick={() => { onNavigate("profile"); }}
                  className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 hover:bg-white/10 transition-colors text-white cursor-pointer text-xs font-semibold uppercase tracking-wider"
                >
                  <User className="w-4 h-4 text-purple-400" />
                  <span>{user.name.split(" ")[0]}</span>
                </button>
                
                <button
                  onClick={handleLogout}
                  className="p-2 text-slate-400 hover:text-red-400 hover:bg-white/5 rounded-full transition-colors cursor-pointer"
                  title="Log out"
                >
                  <LogOut className="w-4.5 h-4.5" />
                </button>
              </div>
            ) : (
              <button
                onClick={onOpenAuthModal}
                className="btn-primary font-semibold text-xs uppercase tracking-wider px-5 py-2 cursor-pointer"
              >
                <User className="w-3.5 h-3.5 mr-1" />
                Sign In
              </button>
            )}
          </div>

          {/* Mobile hamburger menu */}
          <div className="md:hidden flex items-center gap-3">
            {/* Cart Mini for mobile header */}
            <button
              onClick={() => { onNavigate("cart"); }}
              className="relative p-2 text-slate-300"
            >
              <ShoppingCart className="w-5 h-5" />
              {totalCartQty > 0 && (
                <span className="absolute top-0 right-0 flex h-4 w-4 items-center justify-center rounded-full bg-purple-500 text-[8px] font-bold text-white">
                  {totalCartQty}
                </span>
              )}
            </button>

            <button
              onClick={() => { setMobileOpen(!mobileOpen); }}
              className="p-2 rounded-md hover:bg-white/10 text-slate-100 cursor-pointer"
            >
              {mobileOpen ? <X className="w-5.5 h-5.5" /> : <Menu className="w-5.5 h-5.5" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer menu */}
      {mobileOpen && (
        <div className="md:hidden border-t border-white/10 bg-[#0a0f1d] shadow-2xl animate-fade-in divide-y divide-white/5 pb-4 text-white">
          <div className="px-3 pt-3 pb-3 space-y-1">
            {navItems.map((item) => (
              <button
                key={item.screen}
                onClick={() => {
                  onNavigate(item.screen);
                  setMobileOpen(false);
                }}
                className={`block w-full text-left px-4 py-2.5 text-xs font-bold tracking-wider uppercase rounded-lg ${
                  currentScreen === item.screen
                    ? "text-pink-400 bg-white/5 border-l-2 border-pink-500"
                    : "text-slate-300 hover:bg-white/5"
                }`}
              >
                {item.name}
              </button>
            ))}
            
            {user?.role === "admin" && (
              <button
                onClick={() => {
                  onNavigate("admin");
                  setMobileOpen(false);
                }}
                className="block w-full text-left px-4 py-2.5 text-xs font-bold tracking-wider uppercase text-orange-400 bg-[#ea580c]/10 border-l-2 border-orange-500 rounded-lg"
              >
                Admin Panel Dashboard
              </button>
            )}
          </div>

          <div className="pt-4 pb-2 px-6">
            {user ? (
              <div className="space-y-3">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-pink-550/25 flex items-center justify-center text-pink-405 border border-pink-500/30 font-bold">
                    {user.name[0].toUpperCase()}
                  </div>
                  <div>
                    <p className="font-bold text-white text-xs tracking-wider leading-none">{user.name}</p>
                    <p className="text-[10px] text-slate-400 mt-1">{user.email}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 pt-2">
                  <button
                    onClick={() => {
                      onNavigate("profile");
                      setMobileOpen(false);
                    }}
                    className="flex justify-center items-center gap-2 py-2 px-4 rounded-xl border border-white/10 text-white font-semibold text-xs uppercase tracking-wider hover:bg-white/5"
                  >
                    My Profile
                  </button>
                  <button
                    onClick={() => {
                      handleLogout();
                      setMobileOpen(false);
                    }}
                    className="flex justify-center items-center gap-2 py-2 px-4 rounded-xl border border-red-500/20 text-red-400 font-semibold text-xs uppercase tracking-wider hover:bg-red-500/5"
                  >
                    Logout
                  </button>
                </div>
              </div>
            ) : (
              <button
                onClick={() => {
                  onOpenAuthModal();
                  setMobileOpen(false);
                }}
                className="w-full flex justify-center items-center gap-2 bg-gradient-to-r from-purple-600 to-pink-500 text-white font-bold text-xs uppercase tracking-wider py-3 rounded-xl shadow-lg"
              >
                <User className="w-3.5 h-3.5" />
                Sign In / Register
              </button>
            )}
          </div>
        </div>
      )}
    </nav>
  );
}
