import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { ShoppingCart, Trash2, ArrowRight, ArrowLeft, Ticket } from "lucide-react";
import { RootState, changeQuantity, removeFromCart, applyCoupon, removeCoupon } from "../store/index.js";
import { Product } from "../types.js";

interface CartViewProps {
  onNavigate: (screen: string) => void;
  onSelectProduct: (p: Product) => void;
}

export default function CartView({ onNavigate, onSelectProduct }: CartViewProps) {
  const dispatch = useDispatch();
  const { items, couponCode, isCouponApplied } = useSelector((state: RootState) => state.cart);
  const [couponInput, setCouponInput] = React.useState("");
  const [couponError, setCouponError] = React.useState<string | null>(null);

  // Cart math conversions
  const subtotal = items.reduce((sum, item) => {
    const discountedPrice = item.price * (1 - item.discount / 100);
    return sum + discountedPrice * item.quantity;
  }, 0);

  const tax = subtotal * 0.08; // 8% state sales tax
  const shipping = subtotal > 150 || subtotal === 0 ? 0 : 15.0; // Free shipping above $150
  
  // Coupon deduction
  const discountAmount = isCouponApplied ? 10.0 : 0.0;
  
  const grandTotal = Math.max(0, subtotal + tax + shipping - discountAmount);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    setCouponError(null);
    const code = couponInput.trim().toUpperCase();

    if (code === "SHOPSPHERENEW") {
      dispatch(applyCoupon(code));
    } else {
      setCouponError("Invalid coupon code. Try SHOPSPHERENEW for $10 off.");
    }
  };

  const handleRemoveCoupon = () => {
    dispatch(removeCoupon());
    setCouponInput("");
    setCouponError(null);
  };

  if (items.length === 0) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-20 text-center space-y-6 animate-fade-in text-white relative z-10 font-sans">
        <div className="mx-auto w-16 h-16 rounded-full bg-white/5 border border-white/10 flex items-center justify-center text-pink-400">
          <ShoppingCart className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h1 className="text-2xl sm:text-3xl font-serif font-bold text-white">Your shopping bag is empty</h1>
          <p className="text-xs text-slate-400 max-w-sm mx-auto font-light leading-relaxed">Browse our collections and discover premium items designed to elevate your lifestyle.</p>
        </div>
        <button
          onClick={() => onNavigate("shop")}
          className="btn-primary text-xs uppercase tracking-wider px-8 py-3.5 cursor-pointer font-bold inline-block"
        >
          Return to Catalog
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in text-white relative z-10 font-sans">
      <h1 className="text-3xl sm:text-4xl font-serif font-black text-white leading-none">My Shopping Basket</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        
        {/* Left Side: Basket item list row */}
        <div className="lg:col-span-2 space-y-4">
          {items.map((item) => {
            const finalPrice = item.price * (1 - item.discount / 100);
            
            return (
              <div
                key={item.productId}
                className="glass-card p-5 border-white/5 flex flex-col sm:flex-row gap-5 items-center justify-between"
              >
                <div className="flex gap-4 items-center w-full sm:w-auto">
                  <img
                    src={item.image}
                    alt={item.title}
                    className="w-20 h-20 object-cover rounded-xl bg-slate-900 shrink-0 border border-white/10 cursor-pointer hover:opacity-90"
                    onClick={() => onSelectProduct({ id: item.productId } as Product)}
                    referrerPolicy="no-referrer"
                  />
                  <div className="space-y-1 min-w-0">
                    <h3
                      onClick={() => onSelectProduct({ id: item.productId } as Product)}
                      className="font-bold text-sm text-white hover:text-pink-400 cursor-pointer truncate font-serif"
                    >
                      {item.title}
                    </h3>
                    <p className="text-xs text-slate-400 font-light">Unit Price: <span className="font-bold text-slate-205 font-mono">${finalPrice.toFixed(2)}</span></p>
                    
                    {item.discount > 0 && (
                      <span className="inline-block px-2 py-0.5 rounded bg-pink-500/15 border border-pink-500/25 text-[9px] font-bold text-pink-400 uppercase tracking-wider">
                        {item.discount}% off promo discount
                      </span>
                    )}
                  </div>
                </div>

                {/* Adjusting Qty & Trash bin */}
                <div className="flex items-center gap-6 justify-between w-full sm:w-auto shrink-0 border-t sm:border-0 border-white/5 pt-3 sm:pt-0">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => dispatch(changeQuantity({ productId: item.productId, quantity: item.quantity - 1 }))}
                      className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-white border border-white/10 font-bold text-sm flex items-center justify-center cursor-pointer transition-colors"
                    >
                      -
                    </button>
                    <span className="w-8 text-center text-xs font-bold font-mono text-white">{item.quantity}</span>
                    <button
                      onClick={() => dispatch(changeQuantity({ productId: item.productId, quantity: item.quantity + 1 }))}
                      className="w-8 h-8 rounded-lg bg-white/5 hover:bg-white/10 text-white border border-white/10 font-bold text-sm flex items-center justify-center cursor-pointer transition-colors"
                    >
                      +
                    </button>
                  </div>

                  <span className="font-extrabold text-sm text-white font-mono shrink-0 w-20 text-right">
                    ${(finalPrice * item.quantity).toFixed(2)}
                  </span>

                  <button
                    onClick={() => dispatch(removeFromCart(item.productId))}
                    className="p-2 text-slate-400 hover:text-red-400 hover:bg-white/5 rounded-lg transition-colors cursor-pointer"
                    title="Remove item"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            );
          })}

          <button
            onClick={() => onNavigate("shop")}
            className="inline-flex items-center gap-2 text-xs font-bold text-pink-400 hover:text-pink-350 cursor-pointer uppercase tracking-wider"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Continue shopping & browsing</span>
          </button>
        </div>

        {/* Right Side: Billing calculations */}
        <div className="space-y-6">
          <div className="glass-card p-6 border-white/10 space-y-6">
            <h2 className="text-xs font-bold text-white uppercase tracking-widest font-serif border-b border-white/5 pb-3">Billing Invoice Summary</h2>
            
            <div className="space-y-3.5 text-xs font-light">
              <div className="flex justify-between items-center text-slate-400">
                <span>Total Items Value</span>
                <span className="font-semibold text-white font-mono">${subtotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-slate-400">
                <span>State Tax (8%)</span>
                <span className="font-semibold text-white font-mono">${tax.toFixed(2)}</span>
              </div>
              <div className="flex justify-between items-center text-slate-400">
                <span>Courier Delivery Price</span>
                <span className="font-semibold text-white font-mono">
                  {shipping === 0 ? <span className="text-[#10b981] font-bold">FREE PROMO</span> : <span className="font-mono">${shipping.toFixed(2)}</span>}
                </span>
              </div>

              {isCouponApplied && (
                <div className="flex justify-between items-center text-pink-400 font-bold uppercase tracking-wider">
                  <span>Welcome Coupon Deduction</span>
                  <span className="font-mono">-${discountAmount.toFixed(2)}</span>
                </div>
              )}

              <div className="border-t border-white/5 pt-4 flex justify-between items-end text-white">
                <span className="text-xs font-bold uppercase tracking-wider">Grand Total Amount</span>
                <span className="text-2xl font-black text-pink-400 font-mono">${grandTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Coupon field */}
            <div className="border-t border-white/5 pt-4 mt-2">
              {isCouponApplied ? (
                <div className="flex items-center justify-between p-3.5 rounded-xl bg-pink-500/5 border border-pink-500/20 text-pink-400 text-xxs font-bold uppercase tracking-wider">
                  <div className="flex items-center gap-1.5ClassName">
                    <Ticket className="w-4 h-4 text-pink-500" />
                    <span>Applied: {couponCode}</span>
                  </div>
                  <button onClick={handleRemoveCoupon} className="text-red-400 cursor-pointer font-bold hover:underline">Remove</button>
                </div>
              ) : (
                <form onSubmit={handleApplyCoupon} className="space-y-2">
                  <span className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Apply Coupon Discount</span>
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={couponInput}
                      onChange={(e) => setCouponInput(e.target.value)}
                      placeholder="e.g. SHOPSPHERENEW"
                      className="bg-white/5 border border-white/10 rounded-lg px-3 py-2 text-xxs text-white w-full focus:outline-none focus:border-pink-500 uppercase font-mono font-bold"
                    />
                    <button
                      type="submit"
                      className="bg-white/10 hover:bg-white/15 border border-white/10 text-white font-bold text-xxs px-4 py-2 rounded-lg shrink-0 cursor-pointer uppercase tracking-wider"
                    >
                      Apply
                    </button>
                  </div>
                  {couponError && (
                    <p className="text-[10px] text-red-400 font-medium leading-none font-mono">{couponError}</p>
                  )}
                </form>
              )}
            </div>

            <button
              onClick={() => onNavigate("checkout")}
              className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-95 text-white font-bold text-xs uppercase tracking-wider py-4 rounded-xl shadow-lg cursor-pointer transition-all hover:scale-101 active:scale-98"
            >
              <span>Secure checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
          
          {/* Coupon alert */}
          <div className="rounded-xl border border-dashed border-pink-500/10 p-4 bg-white/1 text-center text-xxs space-y-1">
            <p className="font-bold text-pink-400 uppercase tracking-widest animate-pulse">✓ Free Courier Premium Delivery</p>
            <p className="text-slate-400 font-light">Spend over $150 to waive shipping fees automatically inside your billing invoice.</p>
          </div>
        </div>

      </div>
    </div>
  );
}
