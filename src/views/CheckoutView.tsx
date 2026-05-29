import React from "react";
import { useSelector, useDispatch } from "react-redux";
import { CreditCard, Truck, CheckCircle, ArrowRight, ArrowLeft, ShieldCheck, ShoppingCart, Loader2 } from "lucide-react";
import { RootState, clearCart } from "../store/index.js";
import { apiFetch } from "../api.js";
import { Order } from "../types.js";

interface CheckoutViewProps {
  onNavigate: (screen: string) => void;
  onOrderPlaced: (order: Order) => void;
}

export default function CheckoutView({ onNavigate, onOrderPlaced }: CheckoutViewProps) {
  const dispatch = useDispatch();
  const { items, isCouponApplied } = useSelector((state: RootState) => state.cart);
  const { user } = useSelector((state: RootState) => state.auth);

  const [step, setStep] = React.useState<1 | 2 | 3 | 4>(1);

  // States
  const [shipping, setShipping] = React.useState({
    address: "",
    city: "",
    postalCode: "",
    country: "United States",
  });

  const [paymentMethod, setPaymentMethod] = React.useState<"Razorpay" | "Stripe" | "Cash on Delivery">("Stripe");
  const [cardName, setCardName] = React.useState("");
  const [cardNumber, setCardNumber] = React.useState("");
  const [cardExpiry, setCardExpiry] = React.useState("");
  const [cardCVC, setCardCVC] = React.useState("");

  const [isPlacing, setIsPlacing] = React.useState(false);
  const [placingError, setPlacingError] = React.useState<string | null>(null);
  const [completedOrder, setCompletedOrder] = React.useState<Order | null>(null);

  // Calculations
  const subtotal = items.reduce((sum, item) => {
    const finalPrice = item.price * (1 - item.discount / 100);
    return sum + finalPrice * item.quantity;
  }, 0);

  const tax = subtotal * 0.08;
  const shippingFee = subtotal > 150 ? 0 : 15.0;
  const discountAmount = isCouponApplied ? 10.0 : 0.0;
  const grandTotal = Math.max(0, subtotal + tax + shippingFee - discountAmount);

  // Auto-fill address for quick simulation ease
  const handleAutoFillAddress = () => {
    setShipping({
      address: "1600 Amphitheatre Pkwy",
      city: "Mountain View",
      postalCode: "94043",
      country: "United States",
    });
  };

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (step === 1) {
      if (!shipping.address || !shipping.city || !shipping.postalCode) {
        alert("Please provide complete shipping details");
        return;
      }
      setStep(2);
    } else if (step === 2) {
      if (paymentMethod === "Stripe") {
        if (!cardNumber || !cardCVC) {
          alert("Please fill simulated card details to complete payment simulation.");
          return;
        }
      }
      setStep(3);
    }
  };

  const handlePlaceOrder = async () => {
    setIsPlacing(true);
    setPlacingError(null);
    try {
      // Build order items payload
      const orderPayloadItems = items.map((i) => ({
        productId: i.productId,
        title: i.title,
        price: i.price,
        image: i.image,
        quantity: i.quantity,
      }));

      // Fire POST request to server-side Order creation API
      const res = await apiFetch<{ message: string; order: Order }>("/api/orders", {
        method: "POST",
        body: JSON.stringify({
          items: orderPayloadItems,
          shipping,
          paymentMethod,
        }),
      });

      // Clear basket locally
      dispatch(clearCart());
      setCompletedOrder(res.order);
      setStep(4);
    } catch (err: any) {
      setPlacingError(err.message || "Something went wrong placing the order.");
    } finally {
      setIsPlacing(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in text-white relative z-10 font-sans">
      
      {/* Dynamic step bar visual, hide if confirmed */}
      {step < 4 && (
        <div className="flex justify-between items-center glass p-6 rounded-3xl border border-white/10">
          {[
            { phase: 1, label: "Shipping" },
            { phase: 2, label: "Payment Info" },
            { phase: 3, label: "Order Review" },
          ].map((s) => (
            <div key={s.phase} className="flex flex-col items-center flex-grow text-center relative group">
              <div
                className={`w-9 h-9 rounded-full flex items-center justify-center font-bold text-xs transition-all duration-300 ${
                  step === s.phase
                    ? "bg-pink-500 text-white ring-4 ring-pink-500/20 scale-103"
                    : step > s.phase
                    ? "bg-[#10b981] text-white ring-4 ring-emerald-500/10"
                    : "bg-white/5 text-slate-505 border border-white/10"
                }`}
              >
                {step > s.phase ? "✓" : s.phase}
              </div>
              <span
                className={`text-[9px] tracking-wider uppercase mt-2 font-extrabold ${
                  step === s.phase ? "text-pink-400" : "text-slate-400"
                }`}
              >
                {s.label}
              </span>
            </div>
          ))}
        </div>
      )}

      {/* STEP 1: Shipping Details Form */}
      {step === 1 && (
        <form onSubmit={handleNextStep} className="glass-card p-6 sm:p-10 border-white/10 space-y-6">
          <div className="flex justify-between items-center border-b border-white/5 pb-3">
            <div>
              <h2 className="text-xl font-bold font-serif text-white">Shipping Information</h2>
              <p className="text-[10px] text-slate-400 font-light mt-1">Specify destination delivery guidelines.</p>
            </div>
            
            <button
              type="button"
              onClick={handleAutoFillAddress}
              className="text-[10px] font-bold text-pink-400 cursor-pointer bg-pink-500/10 border border-pink-500/25 px-3 py-1.5 rounded-full hover:bg-pink-505/15 hover:text-pink-350 tracking-wider uppercase transition-all"
            >
              ⚡ Autofill Test Address
            </button>
          </div>

          <div className="space-y-4">
            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Line Address</label>
              <input
                type="text"
                required
                value={shipping.address}
                onChange={(e) => setShipping({ ...shipping, address: e.target.value })}
                placeholder="Apartment code, housing number, street blvd etc"
                className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs focus:outline-none focus:border-pink-500 text-white placeholder-slate-540 font-light"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">City</label>
                <input
                  type="text"
                  required
                  value={shipping.city}
                  onChange={(e) => setShipping({ ...shipping, city: e.target.value })}
                  placeholder="e.g. San Francisco"
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs focus:outline-none focus:border-pink-500 text-white placeholder-slate-540 font-light"
                />
              </div>

              <div className="space-y-1">
                <label className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Postal ZIP Code</label>
                <input
                  type="text"
                  required
                  value={shipping.postalCode}
                  onChange={(e) => setShipping({ ...shipping, postalCode: e.target.value })}
                  placeholder="e.g. 94107"
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs focus:outline-none focus:border-pink-500 text-white placeholder-slate-540 font-light"
                />
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">Country Region</label>
              <select
                value={shipping.country}
                onChange={(e) => setShipping({ ...shipping, country: e.target.value })}
                className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-pink-500 cursor-pointer font-light"
              >
                <option value="United States" className="bg-slate-900">United States</option>
                <option value="United Kingdom" className="bg-slate-900">United Kingdom</option>
                <option value="India" className="bg-slate-900">India</option>
                <option value="Germany" className="bg-slate-900">Germany</option>
                <option value="Canada" className="bg-slate-900">Canada</option>
              </select>
            </div>
          </div>

          <div className="pt-4 flex justify-between gap-4 border-t border-white/5">
            <button
              type="button"
              onClick={() => onNavigate("cart")}
              className="px-6 py-3 border border-white/10 text-white font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-white/5 cursor-pointer"
            >
              Cancel Basket
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-95 text-white font-bold text-xs uppercase tracking-wider px-8 py-3.5 rounded-xl cursor-pointer shadow-md"
            >
              <span>Proceed to Payment</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}

      {/* STEP 2: Payment Information Panel */}
      {step === 2 && (
        <form onSubmit={handleNextStep} className="glass-card p-6 sm:p-10 border-white/10 space-y-6">
          <div>
            <h2 className="text-xl font-bold font-serif text-white">Secure Payment Gateway</h2>
            <p className="text-[10px] text-slate-450 font-light mt-1">Select simulated checkout card, razorpay modal or COD.</p>
          </div>

          {/* Payment Selection row */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { id: "Stripe", name: "Stripe (Card)", desc: "Simulated Visa, Master, Amex" },
              { id: "Razorpay", name: "Razorpay Sandbox", desc: "Instant simulated netbanking" },
              { id: "Cash on Delivery", name: "Cash on Delivery", desc: "Pay on shipping arrival" },
            ].map((p) => (
              <div
                key={p.id}
                onClick={() => setPaymentMethod(p.id as any)}
                className={`p-4 rounded-xl border cursor-pointer transition-colors ${
                  paymentMethod === p.id
                    ? "border-pink-500 bg-pink-500/10"
                    : "border-white/10 hover:border-white/20 bg-white/5"
                }`}
              >
                <p className="font-extrabold text-xs text-white uppercase tracking-wider leading-none">{p.name}</p>
                <p className="text-[9px] text-[#94a3b8] mt-1 font-light">{p.desc}</p>
              </div>
            ))}
          </div>

          {/* If Stripe is chosen, show simulated card form */}
          {paymentMethod === "Stripe" && (
            <div className="bg-slate-950/40 border border-white/5 p-6 rounded-2xl space-y-4">
              <span className="text-[10px] font-bold text-pink-400 uppercase tracking-widest block font-serif">Simulated Card Details</span>
              
              <div className="space-y-3">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Cardholder Name</span>
                  <input
                    type="text"
                    required
                    value={cardName}
                    onChange={(e) => setCardName(e.target.value)}
                    placeholder="e.g. Jane Doe"
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-505"
                  />
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Credit Card Number</span>
                  <input
                    type="text"
                    required
                    value={cardNumber}
                    onChange={(e) => setCardNumber(e.target.value)}
                    placeholder="4242 4242 4242 4242"
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-505"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">Expiration Date</span>
                    <input
                      type="text"
                      required
                      value={cardExpiry}
                      onChange={(e) => setCardExpiry(e.target.value)}
                      placeholder="MM/YY"
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-505"
                    />
                  </div>

                  <div className="space-y-1">
                    <span className="text-[10px] text-slate-400 block font-bold uppercase tracking-wider">CVC Code</span>
                    <input
                      type="password"
                      required
                      maxLength={3}
                      value={cardCVC}
                      onChange={(e) => setCardCVC(e.target.value)}
                      placeholder="123"
                      className="w-full bg-white/5 border border-white/10 rounded-xl p-2.5 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-505"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {paymentMethod === "Razorpay" && (
            <div className="p-4 rounded-xl bg-pink-500/5 text-pink-400 border border-pink-500/20 text-xxs font-bold text-center uppercase tracking-wider">
              ⚡ Razorpay sandbox API active. Payments will auto-authenticate upon review authorization.
            </div>
          )}

          <div className="pt-4 flex justify-between gap-4 border-t border-white/5">
            <button
              type="button"
              onClick={() => setStep(1)}
              className="px-6 py-3 border border-white/10 text-white font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-white/5 cursor-pointer flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Back</span>
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-95 text-white font-bold text-xs uppercase tracking-wider px-8 py-3.5 rounded-xl cursor-pointer shadow-md"
            >
              <span>Proceed to Review</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </form>
      )}

      {/* STEP 3: Order Review Panel */}
      {step === 3 && (
        <div className="glass-card p-6 sm:p-10 border-white/10 space-y-6">
          <div>
            <h2 className="text-xl font-bold font-serif text-white">Order Invoice Audit</h2>
            <p className="text-[10px] text-slate-400 font-light mt-1">Authenticate listing values, billing parameters, and destination guidelines.</p>
          </div>

          {/* Item Review list */}
          <div className="divide-y divide-white/5 py-2 border-y border-white/5 max-h-[250px] overflow-y-auto">
            {items.map((i) => (
              <div key={i.productId} className="flex justify-between items-center py-3 text-xs">
                <div className="flex gap-3 items-center">
                  <img src={i.image} alt={i.title} className="w-10 h-10 object-cover rounded-lg bg-slate-900 border border-white/5 shrink-0" referrerPolicy="no-referrer" />
                  <div>
                    <p className="font-semibold text-white truncate max-w-[200px] font-serif">{i.title}</p>
                    <p className="text-[10px] text-slate-400 mt-1">Qty: {i.quantity} × ${(i.price * (1 - i.discount / 100)).toFixed(2)}</p>
                  </div>
                </div>
                <span className="font-bold text-slate-205 font-mono">${(i.price * (1 - i.discount / 100) * i.quantity).toFixed(2)}</span>
              </div>
            ))}
          </div>

          {/* Address & Payment review logs */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 text-xs bg-slate-950/40 p-6 rounded-2xl border border-white/5">
            <div className="space-y-1.5">
              <span className="text-[10px] text-pink-400 font-bold uppercase block tracking-wider font-serif">Shipping Address</span>
              <p className="font-bold text-white leading-tight">{shipping.address}</p>
              <p className="text-slate-400">{shipping.city}, {shipping.postalCode}</p>
              <p className="text-slate-400">{shipping.country}</p>
            </div>
            
            <div className="space-y-1.5">
              <span className="text-[10px] text-pink-400 font-bold uppercase block tracking-wider font-serif">Method / Status</span>
              <p className="font-bold text-white flex items-center gap-1.5 leading-none uppercase text-xxs tracking-wider mt-1">
                <CreditCard className="w-4 h-4 text-pink-450" />
                <span>Selected: {paymentMethod}</span>
              </p>
              <p className="text-[10px] text-[#94a3b8] font-light mt-1.5">Gateway: Active Sandbox Simulation</p>
            </div>
          </div>

          <div className="space-y-3.5 text-xs text-slate-400 pl-4 border-l-2 border-pink-500 py-1 font-light">
            <div className="flex justify-between">
              <span>Selected items value</span>
              <span className="font-bold text-[#fafafa] font-mono">${subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Standard 8% Tax rates</span>
              <span className="font-bold text-[#fafafa] font-mono">${tax.toFixed(2)}</span>
            </div>
            <div className="flex justify-between">
              <span>Courier Premium Delivery</span>
              <span className="font-bold text-[#fafafa] font-mono">{shippingFee === 0 ? "FREE" : `$${shippingFee.toFixed(2)}`}</span>
            </div>
            {isCouponApplied && (
              <div className="flex justify-between text-pink-400 font-bold uppercase tracking-wider">
                <span>Coupon Applied</span>
                <span className="font-mono">-${discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="flex justify-between text-white font-black text-sm pt-2 border-t border-white/5 mt-1 font-normal">
              <span className="uppercase tracking-wider">Grand Total Amount</span>
              <span className="text-pink-450 text-lg font-mono">${grandTotal.toFixed(2)}</span>
            </div>
          </div>

          {placingError && (
            <div className="text-red-400 text-xs font-bold bg-red-950/20 px-4 py-3 rounded-xl border border-red-500/20 text-center uppercase tracking-wider">
              {placingError}
            </div>
          )}

          <div className="pt-4 flex justify-between gap-4 border-t border-white/5">
            <button
              onClick={() => setStep(2)}
              className="px-6 py-3 border border-white/10 text-white font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-white/5 cursor-pointer"
            >
              Change Payment
            </button>
            
            <button
              onClick={handlePlaceOrder}
              disabled={isPlacing}
              className="flex justify-center items-center gap-2 bg-gradient-to-r from-purple-600 via-pink-500 to-indigo-600 hover:opacity-95 text-white font-extrabold text-xs uppercase tracking-widest px-10 py-4 rounded-xl transition-all cursor-pointer disabled:bg-white/5 disabled:text-slate-500 shadow-lg"
            >
              {isPlacing ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-pink-400" />
                  <span>Authorizing checkout...</span>
                </>
              ) : (
                <>
                  <ShieldCheck className="w-4 h-4" />
                  <span>Place Order (${grandTotal.toFixed(2)})</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* STEP 4: Order Confirmation Page */}
      {step === 4 && completedOrder && (
        <div className="glass-card p-8 sm:p-12 text-center space-y-6 border-white/10 shadow-2xl">
          <div className="mx-auto w-20 h-20 rounded-full bg-emerald-500/10 flex items-center justify-center text-[#10b981] mb-6 border border-emerald-500/20 animate-pulse">
            <CheckCircle className="w-10 h-10 animate-bounce-subtle" />
          </div>

          <div className="space-y-2">
            <h1 className="text-3xl font-serif font-black text-white leading-none">Order Placed Successfully!</h1>
            <p className="text-xs text-slate-400 max-w-sm mx-auto font-light leading-relaxed">Thank you for shopping at ShopSphere. Your payment was validated and product stock levels have been updated.</p>
          </div>

          <div className="max-w-md mx-auto bg-slate-950/40 rounded-2xl border border-white/5 p-6 space-y-4 text-xs text-left">
            <div className="flex justify-between items-center text-slate-400 pb-2.5 border-b border-white/5 text-xxs uppercase tracking-wider">
              <span>Order Receipt ID</span>
              <span className="font-mono font-bold text-white selection:bg-pink-500">{completedOrder.id}</span>
            </div>
            
            <div className="space-y-2">
              <span className="text-[9px] text-pink-400 font-bold uppercase block tracking-wider font-serif">Shipping Destination</span>
              <p className="font-bold text-white leading-tight font-sans">{completedOrder.shipping.address}</p>
              <p className="text-slate-405 leading-none">{completedOrder.shipping.city}, {completedOrder.shipping.postalCode}</p>
            </div>

            <div className="pt-2 flex justify-between items-end border-t border-white/5 text-xxs uppercase tracking-wider">
              <span className="text-slate-400 font-bold">Total Charger Fee</span>
              <span className="text-[17px] font-black text-pink-450 font-mono">${completedOrder.total.toFixed(2)}</span>
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-4 pt-4">
            <button
              onClick={() => {
                onOrderPlaced(completedOrder);
                onNavigate("orders"); // Shift directly to order tracking screen!
              }}
              className="bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-95 text-white font-bold text-xs uppercase tracking-wider px-8 py-3.5 rounded-xl shadow-lg cursor-pointer flex items-center gap-1.5"
            >
              <Truck className="w-4 h-4 text-white" />
              <span>Track Live Delivery Progress</span>
            </button>

            <button
              onClick={() => onNavigate("shop")}
              className="border border-white/10 text-white font-bold text-xs uppercase tracking-wider px-8 py-3.5 rounded-xl hover:bg-white/5 cursor-pointer"
            >
              Explore and buy more
            </button>
          </div>
        </div>
      )}

    </div>
  );
}
