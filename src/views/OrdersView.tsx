import React from "react";
import { useSelector } from "react-redux";
import { Clock, Truck, ShieldCheck, Package, Navigation, Loader2 } from "lucide-react";
import { Order } from "../types.js";
import { apiFetch } from "../api.js";
import { RootState } from "../store/index.js";

interface OrdersViewProps {
  selectedOrder: Order | null;
  onNavigate: (screen: string) => void;
}

export default function OrdersView({ selectedOrder: initialSelectedOrder, onNavigate }: OrdersViewProps) {
  const { user } = useSelector((state: RootState) => state.auth);
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [selectedOrder, setSelectedOrder] = React.useState<Order | null>(initialSelectedOrder);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const data = await apiFetch<Order[]>("/api/orders/my-orders");
      setOrders(data);
      if (!selectedOrder && data.length > 0) {
        setSelectedOrder(data[0]); // Default to first order in history
      }
    } catch (err) {
      console.error("Order history loading failed:", err);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    fetchOrders();
  }, []);

  const getStatusStep = (status: Order["status"]): number => {
    switch (status) {
      case "Placed": return 1;
      case "Processing": return 2;
      case "Shipped": return 3;
      case "Out for Delivery": return 4;
      case "Delivered": return 5;
      default: return 1;
    }
  };

  const steps = [
    { name: "Placed", desc: "Your order has been registered securely in our database.", icon: Clock },
    { name: "Processing", desc: "Warehouse staff are packaging and sealing your items.", icon: Package },
    { name: "Shipped", desc: "Courier has received the package and dispatched to logistic hub.", icon: Navigation },
    { name: "Out for Delivery", desc: "Local courier has picked up the parcels and is en route.", icon: Truck },
    { name: "Delivered", desc: "Delivered safely at your destination address.", icon: ShieldCheck },
  ];

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-20 gap-4 text-white relative z-10 font-sans">
        <Loader2 className="w-10 h-10 text-pink-500 animate-spin" />
        <p className="text-xs text-slate-400 font-light">Retrieving active logistics logs...</p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8 animate-fade-in text-white relative z-10 font-sans">
      <div className="space-y-2 text-center sm:text-left">
        <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">Order Tracking Hub</h1>
        <p className="text-xs sm:text-sm text-slate-400 font-light">Track delivery streams, checkout receipts, and transit timelines.</p>
      </div>

      {orders.length === 0 ? (
        <div className="glass-card p-12 text-center space-y-4 border-white/10">
          <p className="text-xs text-slate-400 font-light">You have not submitted any orders on ShopSphere yet.</p>
          <button
            onClick={() => onNavigate("shop")}
            className="btn-primary text-[10px] font-bold uppercase tracking-wider px-6 py-3 cursor-pointer"
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Left panel: list of orders */}
          <div className="glass-card p-6 border-white/10 space-y-4">
            <h2 className="text-xs font-bold tracking-widest text-slate-450 uppercase leading-none font-serif">Purchase Loghistory</h2>
            <div className="divide-y divide-white/5 max-h-[450px] overflow-y-auto pr-2 space-y-3 pt-2">
              {orders.map((o) => {
                const isSelected = selectedOrder?.id === o.id;
                return (
                  <div
                    key={o.id}
                    onClick={() => setSelectedOrder(o)}
                    className={`p-4 rounded-xl border text-xs cursor-pointer transition-all ${
                      isSelected
                        ? "border-pink-500/40 bg-pink-500/10 shadow-lg"
                        : "border-white/5 hover:border-white/15 bg-white/2"
                    }`}
                  >
                    <div className="flex justify-between items-center pb-2">
                      <span className="font-mono font-bold text-white tracking-wide">{o.id}</span>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-bold leading-none uppercase tracking-wider ${
                          o.status === "Delivered"
                            ? "bg-emerald-500/10 border border-emerald-500/20 text-emerald-400"
                            : "bg-pink-500/10 border border-pink-500/20 text-pink-400"
                        }`}
                      >
                        {o.status}
                      </span>
                    </div>

                    <div className="flex justify-between items-center pt-2.5 border-t border-dashed border-white/5 font-light">
                      <span className="text-slate-400">{o.products.length} item(s) purchased</span>
                      <span className="font-extrabold text-white font-mono">${o.total.toFixed(2)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Right panel: Active selected order timeline tracking */}
          {selectedOrder && (
            <div className="lg:col-span-2 glass-card p-6 sm:p-10 border-white/10 space-y-8">
              
              {/* Header block */}
              <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-white/5">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-450 font-bold uppercase block leading-none font-serif">Awaiting Delivery ID</span>
                  <div className="flex items-center gap-2 flex-wrap pt-1">
                    <span className="text-sm font-mono font-bold text-white tracking-wider">{selectedOrder.id}</span>
                    <span className="text-white/10">|</span>
                    <span className="text-xs font-bold text-pink-400 font-mono">Invoice Amount: ${selectedOrder.total.toFixed(2)}</span>
                  </div>
                </div>

                <div className="text-left sm:text-right">
                  <p className="text-[10px] text-slate-450 font-bold uppercase leading-none font-serif">Transaction Date</p>
                  <p className="text-xs text-white mt-1.5 font-bold font-mono">{new Date(selectedOrder.createdAt).toLocaleString()}</p>
                </div>
              </div>

              {/* Graphical Progress Step Line */}
              <div className="space-y-6">
                <h3 className="text-xs font-bold tracking-widest text-slate-450 uppercase font-serif">Transit Roadmap timeline</h3>

                <div className="relative pl-8 space-y-8 border-l border-white/10 ml-4">
                  {steps.map((st, index) => {
                    const stepNumber = index + 1;
                    const activeStepNum = getStatusStep(selectedOrder.status);
                    
                    const isPassed = stepNumber <= activeStepNum;
                    const isCurrent = stepNumber === activeStepNum;

                    const Icon = st.icon;

                    return (
                      <div key={st.name} className="relative group">
                        
                        {/* Node bullet */}
                        <div
                          className={`absolute -left-12 top-0.5 w-8 h-8 rounded-full flex items-center justify-center border transition-transform ${
                            isCurrent
                              ? "bg-pink-500 border-pink-400 text-white scale-115 ring-4 ring-pink-500/20 animate-pulse"
                              : isPassed
                              ? "bg-[#10b981] border-emerald-500 text-white"
                              : "bg-white/5 border-white/10 text-slate-500"
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                        </div>

                        {/* Node details */}
                        <div className="space-y-1">
                          <p
                            className={`text-sm font-bold tracking-wider uppercase font-serif pb-0.5 ${
                              isCurrent ? "text-pink-400" : isPassed ? "text-emerald-450" : "text-slate-500"
                            }`}
                          >
                            {st.name} {isCurrent && <span className="text-[8px] font-bold tracking-widest text-[#10b981] bg-emerald-500/10 border border-emerald-500/20 px-2 py-0.5 rounded-full ml-1.5 uppercase leading-none">transit hub active</span>}
                          </p>
                          <p className="text-xs text-slate-400 leading-relaxed font-light">{st.desc}</p>
                        </div>

                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Order Items & Shipping review lists */}
              <div className="border-t border-white/5 pt-8 grid grid-cols-1 md:grid-cols-2 gap-8 text-xs">
                <div className="space-y-3">
                  <span className="text-[10px] text-slate-450 font-bold uppercase block leading-none font-serif">Itemized Listing Packaging</span>
                  <div className="divide-y divide-white/5 max-h-[180px] overflow-y-auto pr-2">
                    {selectedOrder.products.map((p) => (
                      <div key={p.productId} className="flex justify-between items-center py-2.5">
                        <div className="flex gap-2.5 items-center">
                          <img src={p.image} alt={p.title} className="w-8 h-8 object-cover rounded-lg bg-slate-900 border border-white/5" referrerPolicy="no-referrer" />
                          <p className="font-semibold text-white truncate max-w-[140px] font-serif">{p.title}</p>
                        </div>
                        <span className="text-slate-450 font-medium">{p.quantity} unit(s)</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="space-y-3">
                  <span className="text-[10px] text-slate-450 font-bold uppercase block leading-none font-serif">Courier Dispatch Address</span>
                  <div className="bg-slate-950/40 p-4 rounded-xl space-y-1 my-1 leading-relaxed border border-white/5 font-light">
                    <p className="font-bold text-white pb-1 font-serif leading-none">{user?.name}</p>
                    <p className="text-slate-300">{selectedOrder.shipping.address}</p>
                    <p className="text-slate-400">{selectedOrder.shipping.city}, {selectedOrder.shipping.postalCode}</p>
                    <p className="text-slate-400">{selectedOrder.shipping.country}</p>
                  </div>
                </div>
              </div>

            </div>
          )}
        </div>
      )}

    </div>
  );
}
