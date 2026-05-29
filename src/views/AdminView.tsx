import React from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Loader2, Plus, Edit2, Trash2, TrendingUp, ShoppingBag, Users, AlertTriangle, ArrowRight, ShieldCheck } from "lucide-react";
import { AdminStats, Product, Order } from "../types.js";
import { apiFetch } from "../api.js";

interface AdminViewProps {
  onNavigate: (screen: string) => void;
}

export default function AdminView({ onNavigate }: AdminViewProps) {
  const [stats, setStats] = React.useState<AdminStats | null>(null);
  const [products, setProducts] = React.useState<Product[]>([]);
  const [orders, setOrders] = React.useState<Order[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [activeTab, setActiveTab] = React.useState<"dashboard" | "products" | "orders">("dashboard");

  // Form states for product CRUD
  const [isEditing, setIsEditing] = React.useState(false);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [form, setForm] = React.useState({
    title: "",
    description: "",
    price: 0,
    discount: 0,
    category: "Electronics" as Product["category"],
    stock: 10,
    imageInput: ""
  });
  const [formError, setFormError] = React.useState<string | null>(null);
  const [formSuccess, setFormSuccess] = React.useState<string | null>(null);

  // Load all admin resources
  const loadAdminMetrics = async () => {
    setLoading(true);
    try {
      const statsData = await apiFetch<AdminStats>("/api/admin/stats");
      setStats(statsData);

      const productsData = await apiFetch<Product[]>("/api/products");
      setProducts(productsData);

      const ordersData = await apiFetch<Order[]>("/api/orders/all-orders"); // fetch full list
      setOrders(ordersData);
    } catch (err: any) {
      console.error("Failed to load admin systems:", err);
    } finally {
      setLoading(false);
    }
  };

  React.useEffect(() => {
    loadAdminMetrics();
  }, []);

  const handleCreateOrUpdateProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFormSuccess(null);

    // split image input string by commas to make array
    const imageList = form.imageInput.split(",").map((s) => s.trim()).filter((s) => s.length > 5);
    if (imageList.length === 0) {
      imageList.push("https://images.unsplash.com/photo-1523381210434-271e8be1f52b?w=400"); // default template
    }

    try {
      if (isEditing && editingId) {
        // Edit Endpoint PUT
        await apiFetch<{ message: string; product: Product }>(`/api/products/${editingId}`, {
          method: "PUT",
          body: JSON.stringify({
            title: form.title,
            description: form.description,
            price: Number(form.price),
            discount: Number(form.discount),
            category: form.category,
            stock: Number(form.stock),
            images: imageList,
          }),
        });
        setFormSuccess("Product catalog updated successfully.");
      } else {
        // Create Endpoint POST
        await apiFetch<{ message: string; product: Product }>("/api/products", {
          method: "POST",
          body: JSON.stringify({
            title: form.title,
            description: form.description,
            price: Number(form.price),
            discount: Number(form.discount),
            category: form.category,
            stock: Number(form.stock),
            images: imageList,
          }),
        });
        setFormSuccess("New product catalog created and seeded successfully.");
      }

      // Reset form variables
      setForm({
        title: "",
        description: "",
        price: 0,
        discount: 0,
        category: "Electronics",
        stock: 10,
        imageInput: "",
      });
      setIsEditing(false);
      setEditingId(null);
      await loadAdminMetrics();
    } catch (err: any) {
      setFormError(err.message || "Operation failed. Please verify admin level credentials.");
    }
  };

  const handleEditInit = (p: Product) => {
    setIsEditing(true);
    setEditingId(p.id);
    setForm({
      title: p.title,
      description: p.description,
      price: p.price,
      discount: p.discount,
      category: p.category,
      stock: p.stock,
      imageInput: p.images.join(", "),
    });
    // Scroll form into view
    document.getElementById("product-management-form")?.scrollIntoView({ behavior: "smooth" });
  };

  const handleDeleteProduct = async (id: string) => {
    if (!confirm("Are you sure you want to permanently delete this product?")) return;

    try {
      await apiFetch(`/api/products/${id}`, { method: "DELETE" });
      await loadAdminMetrics();
    } catch (err: any) {
      alert(err.message || "Failed to remove product listing.");
    }
  };

  const handleUpdateOrderStatus = async (orderId: string, status: Order["status"]) => {
    try {
      await apiFetch(`/api/orders/${orderId}/status`, {
        method: "PUT",
        body: JSON.stringify({ status }),
      });
      await loadAdminMetrics();
    } catch (err: any) {
      alert(err.message || "Failed to dispatch order update status.");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center py-24 gap-4 text-white relative z-10 font-sans">
        <Loader2 className="w-12 h-12 text-pink-550 animate-spin" />
        <p className="text-xs text-slate-400 font-light">Locking database nodes, mounting admin interface...</p>
      </div>
    );
  }

  // Visual Palette for charts
  const COLORS = ["#7C3AED", "#EC4899", "#3B82F6", "#F97316", "#10B981", "#64748B"];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-10 animate-fade-in text-white relative z-10 font-sans">
      
      {/* Title & Tabs */}
      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-6 border-b border-white/5 pb-4">
        <div className="space-y-2">
          <div className="flex items-center gap-2.5 flex-wrap">
            <h1 className="text-3xl sm:text-4xl font-serif font-bold text-white tracking-tight">Admin Command Center</h1>
            <span className="text-[9px] bg-red-500/10 text-red-400 border border-red-500/20 font-bold px-2.5 py-0.5 rounded-full uppercase tracking-wider">ADMIN ROOT SYSTEM</span>
          </div>
          <p className="text-xs sm:text-sm text-slate-400 font-light">Conduct catalog seedings, logistics audits, and income stream projections.</p>
        </div>

        {/* Action Tabs selectors */}
        <div className="flex gap-2 bg-slate-950/60 p-1 rounded-xl shrink-0 self-start border border-white/5">
          {[
            { id: "dashboard", label: "Metrics Overview" },
            { id: "products", label: "Seeding & Catalog" },
            { id: "orders", label: "Logistics Orders" },
          ].map((tb) => (
            <button
              key={tb.id}
              onClick={() => setActiveTab(tb.id as any)}
              className={`px-4 py-2 text-xs font-bold rounded-lg transition-colors cursor-pointer uppercase tracking-wider ${
                activeTab === tb.id ? "bg-white/10 text-pink-400 border border-white/10" : "text-slate-400 hover:text-white"
              }`}
            >
              {tb.label}
            </button>
          ))}
        </div>
      </div>

      {/* VIEW PANEL 1: DASHBOARD METRICS */}
      {activeTab === "dashboard" && stats && (
        <div className="space-y-10">
          
          {/* Key Metric cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            
            <div className="glass-card p-6 border-white/10 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-450 font-bold uppercase block tracking-wider font-serif">Total Revenue</span>
                <p className="text-2xl font-black text-[#10b981] font-mono">${stats.totalRevenue.toFixed(2)}</p>
              </div>
              <div className="p-3 bg-[#10b981]/10 text-[#10b981] rounded-xl border border-emerald-500/20">
                <TrendingUp className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-card p-6 border-white/10 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-450 font-bold uppercase block tracking-wider font-serif">Orders Volume</span>
                <p className="text-2xl font-black text-pink-400 font-mono">{stats.totalOrders}</p>
              </div>
              <div className="p-3 bg-pink-500/10 text-pink-400 rounded-xl border border-pink-500/20">
                <ShoppingBag className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-card p-6 border-white/10 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-450 font-bold uppercase block tracking-wider font-serif">Customer Base</span>
                <p className="text-2xl font-black text-white font-mono">{stats.customersCount}</p>
              </div>
              <div className="p-3 bg-purple-500/10 text-purple-400 rounded-xl border border-purple-500/20">
                <Users className="w-5 h-5" />
              </div>
            </div>

            <div className="glass-card p-6 border-white/10 flex items-center justify-between">
              <div className="space-y-1">
                <span className="text-[10px] text-slate-450 font-bold uppercase block tracking-wider font-serif">Low Stock Alert</span>
                <p className="text-2xl font-black text-orange-400 font-mono">{stats.lowStockCount}</p>
              </div>
              <div className="p-3 bg-orange-500/10 text-orange-450 rounded-xl border border-orange-555/20">
                <AlertTriangle className="w-5 h-5" />
              </div>
            </div>

          </div>

          {/* Visual Recharts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            
            {/* Chart A: Monthly stream */}
            <div className="glass-card p-6 sm:p-8 border-white/10 space-y-4">
              <span className="text-xs font-bold tracking-widest text-[#fafafa] uppercase block font-serif">Monthly Income Projections</span>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={stats.monthlySales}>
                    <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#1e293b" />
                    <XAxis dataKey="month" stroke="#94a3b8" fontSize={9} tickLine={false} />
                    <YAxis stroke="#94a3b8" fontSize={9} tickLine={false} />
                    <Tooltip cursor={{ fill: "rgba(255,255,255,0.03)" }} formatter={(value) => [`$${value}`, "Income"]} contentStyle={{ backgroundColor: "#0b0f19", borderColor: "#334155" }} labelStyle={{ color: "#94a3b8" }} />
                    <Bar dataKey="sales" fill="url(#adminPurpPinkGrad)" radius={[4, 4, 0, 0]}>
                      <defs>
                        <linearGradient id="adminPurpPinkGrad" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#7C3AED" />
                          <stop offset="100%" stopColor="#EC4899" />
                        </linearGradient>
                      </defs>
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart B: Category pie distribution */}
            <div className="glass-card p-6 sm:p-8 border-white/10 space-y-4">
              <span className="text-xs font-bold tracking-widest text-[#fafafa] uppercase block font-serif">Catalog Distribution Share</span>
              <div className="h-64 w-full flex flex-col sm:flex-row items-center gap-6 justify-center">
                <div className="h-44 w-44">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={stats.categoryDistribution}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={72}
                        paddingAngle={3}
                        dataKey="count"
                      >
                        {stats.categoryDistribution.map((entry, index) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip formatter={(value) => [value, "ItemsCount"]} contentStyle={{ backgroundColor: "#0b0f19", borderColor: "#334155" }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>

                <div className="space-y-2 text-xs">
                  {stats.categoryDistribution.map((entry, idx) => (
                    <div key={entry.name} className="flex items-center gap-2">
                      <div className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: COLORS[idx % COLORS.length] }} />
                      <span className="font-semibold text-slate-300">{entry.name}:</span>
                      <span className="text-slate-500 font-mono">({entry.count})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

          </div>

          {/* Warning Inventory Alert box and top Selling info grids */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            
            {/* Stock Alerts Box */}
            <div className="glass-card p-6 border-white/10 space-y-4">
              <span className="text-xs font-bold tracking-widest text-slate-450 uppercase block font-serif">Active Stock Refill Logalerts</span>
              <div className="space-y-3 max-h-[250px] overflow-y-auto pr-2">
                {stats.lowStockAlerts.length === 0 ? (
                  <p className="text-slate-500 text-xs py-10 text-center font-light">✓ Inventory check: All counts are above warning thresholds.</p>
                ) : (
                  stats.lowStockAlerts.map((node) => (
                    <div key={node.id} className="p-3 bg-orange-500/5 border border-orange-500/20 rounded-xl flex justify-between items-center text-xs">
                      <p className="font-semibold text-white truncate max-w-[200px] font-serif">{node.title}</p>
                      <span className="font-bold text-orange-400 bg-white/5 px-2.5 py-1 rounded-xl uppercase text-[9px] border border-orange-555/20 font-mono">{node.stock} units remaining</span>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Top performing grid lists */}
            <div className="glass-card p-6 border-white/10 space-y-4">
              <span className="text-xs font-bold tracking-widest text-slate-450 uppercase block font-serif">Top Catalog Performance</span>
              <div className="divide-y divide-white/5 max-h-[250px] overflow-y-auto pr-2">
                {stats.topSelling.map((node) => (
                  <div key={node.id} className="flex justify-between items-center py-2.5 text-xs text-slate-300">
                    <div>
                      <p className="font-bold text-white truncate max-w-[200px] font-serif">{node.title}</p>
                      <div className="flex items-center gap-2 mt-0.5 text-[10px] text-slate-500 font-mono">
                        <span>Price: ${node.price}</span>
                        <span>•</span>
                        <span>Rating: {node.rating}★</span>
                      </div>
                    </div>
                    <span className="text-slate-400 font-bold bg-white/5 px-2.5 py-0.5 rounded-full border border-white/5 text-[9px] uppercase tracking-wider">In Stock: {node.stock}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>

        </div>
      )}

      {/* VIEW PANEL 2: SEEDING & CATALOG MANAGEMENT */}
      {activeTab === "products" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
          
          {/* Add / edit form */}
          <div id="product-management-form" className="glass-card p-6 border-white/10 space-y-6">
            <h2 className="text-xs font-bold tracking-widest text-pink-400 uppercase leading-none pb-2.5 border-b border-white/5 font-serif">
              {isEditing ? `Modifying Listing #${editingId}` : "Seed New Product Collection"}
            </h2>

            <form onSubmit={handleCreateOrUpdateProduct} className="space-y-4">
              
              {formError && <p className="text-red-400 text-xxs font-bold animate-pulse uppercase tracking-wider text-center">{formError}</p>}
              {formSuccess && <p className="text-emerald-400 text-xxs font-bold animate-pulse uppercase tracking-wider text-center">{formSuccess}</p>}

              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Product Title</span>
                <input
                  type="text"
                  required
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Premium Leather Wallet"
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-505"
                />
              </div>

              <div className="space-y-1">
                <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Deep Description Detail</span>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Enter deep description specifics..."
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-505 font-light leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Cost Price ($)</span>
                  <input
                    type="number"
                    required
                    min="1"
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: Number(e.target.value) })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-pink-505 font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Discount Mark (%)</span>
                  <input
                    type="number"
                    min="0"
                    max="99"
                    value={form.discount}
                    onChange={(e) => setForm({ ...form, discount: Number(e.target.value) })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-pink-505 font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Category Catalog</span>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value as any })}
                    className="w-full bg-slate-950/80 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none cursor-pointer"
                  >
                    <option value="Electronics" className="bg-slate-900">Electronics</option>
                    <option value="Fashion" className="bg-slate-900">Fashion</option>
                    <option value="Shoes" className="bg-slate-900">Shoes</option>
                    <option value="Watches" className="bg-slate-900">Watches</option>
                    <option value="Beauty" className="bg-slate-900">Beauty</option>
                    <option value="Home Decor" className="bg-slate-900">Home Decor</option>
                  </select>
                </div>

                <div className="space-y-1">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">Inventory Stock</span>
                  <input
                    type="number"
                    required
                    min="0"
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: Number(e.target.value) })}
                    className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white focus:outline-none focus:border-pink-505 font-mono"
                  />
                </div>
              </div>

              <div className="space-y-1">
                <div className="flex justify-between items-center mb-0.5">
                  <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block">Unsplash Image URLs</span>
                  <span className="text-[9px] text-pink-400 font-semibold uppercase leading-none">comma separated</span>
                </div>
                <input
                  type="text"
                  value={form.imageInput}
                  onChange={(e) => setForm({ ...form, imageInput: e.target.value })}
                  placeholder="https://images.unsplash.com/photo-1, https://images.unsplash.com/photo-2"
                  className="w-full bg-white/5 border border-white/10 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-pink-505"
                />
              </div>

              <div className="pt-2 flex gap-2">
                {isEditing && (
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditing(false);
                      setEditingId(null);
                      setForm({
                        title: "",
                        description: "",
                        price: 0,
                        discount: 0,
                        category: "Electronics",
                        stock: 10,
                        imageInput: "",
                      });
                    }}
                    className="px-4 py-3 border border-white/10 text-white font-bold text-xs uppercase tracking-wider rounded-xl hover:bg-white/5 cursor-pointer"
                  >
                    Cancel
                  </button>
                )}
                
                <button
                  type="submit"
                  className="flex-grow flex justify-center items-center gap-1.5 bg-gradient-to-r from-purple-600 to-pink-500 hover:opacity-95 text-white font-bold text-xs uppercase tracking-wider py-3.5 rounded-xl cursor-pointer shadow-lg"
                >
                  <Plus className="w-4 h-4" />
                  <span>{isEditing ? "Apply Catalog Edits" : "Seed Product Collection"}</span>
                </button>
              </div>

            </form>
          </div>

          {/* Database listing */}
          <div className="lg:col-span-2 glass-card p-6 border-white/10 space-y-4">
            <h2 className="text-xs font-bold tracking-widest text-slate-450 uppercase leading-none pb-2.5 border-b border-white/5 font-serif">Seeded Database Products</h2>
            <div className="divide-y divide-white/5 max-h-[520px] overflow-y-auto pr-2 space-y-3">
              {products.map((p) => (
                <div key={p.id} className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-2.5 gap-4">
                  <div className="flex gap-3 items-center">
                    <img src={p.images[0]} alt={p.title} className="w-12 h-12 object-cover rounded-lg bg-slate-900 border border-white/5 shrink-0" referrerPolicy="no-referrer" />
                    <div>
                      <p className="font-bold text-white truncate max-w-[200px] font-serif">{p.title}</p>
                      <p className="text-[10px] text-pink-400 font-semibold uppercase tracking-wider mt-1">{p.category} • Price: ${p.price} • Stock: {p.stock} Units</p>
                    </div>
                  </div>

                  <div className="flex gap-2 self-end sm:self-auto shrink-0">
                    <button
                      onClick={() => handleEditInit(p)}
                      className="p-1.5 text-pink-400 bg-pink-500/10 border border-pink-500/20 hover:bg-pink-500/15 rounded-lg transition-colors cursor-pointer"
                      title="Edit attributes"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDeleteProduct(p.id)}
                      className="p-1.5 text-red-400 bg-red-500/10 border border-red-500/20 hover:bg-red-500/15 rounded-lg transition-colors cursor-pointer"
                      title="Permanently Delete product"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      )}

      {/* VIEW PANEL 3: LOGISTICS ORDERS */}
      {activeTab === "orders" && (
        <div className="glass-card p-6 sm:p-8 border-white/10 space-y-6">
          <h2 className="text-xs font-bold tracking-widest text-[#fafafa] uppercase leading-none font-serif">Logistics Dispatch Center</h2>

          <div className="overflow-x-auto border border-white/5 rounded-xl bg-slate-950/20">
            <table className="min-w-full text-xs text-left divide-y divide-white/5 font-light">
              <thead className="bg-[#0b0f19] text-[9px] text-slate-450 font-bold uppercase tracking-wider">
                <tr>
                  <th className="px-6 py-4 font-serif">Receipt ID</th>
                  <th className="px-6 py-4 font-serif">Buyer specs</th>
                  <th className="px-6 py-4 font-serif">Invoice Value</th>
                  <th className="px-6 py-4 font-serif">Logistics status</th>
                  <th className="px-6 py-4 text-right font-serif">status phase Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5 text-slate-300">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-12 text-center text-slate-500 font-light uppercase tracking-wider">No orders logged across active channels.</td>
                  </tr>
                ) : (
                  orders.map((or) => (
                    <tr key={or.id} className="hover:bg-white/1 transition-colors">
                      <td className="px-6 py-4 font-mono font-bold text-white">{or.id}</td>
                      <td className="px-6 py-4">
                        <p className="font-bold text-white font-serif">{or.user?.name || "Customer"}</p>
                        <p className="text-[10px] text-slate-450 leading-normal font-mono">{or.user?.email}</p>
                      </td>
                      <td className="px-6 py-4 font-extrabold text-slate-200 font-mono">${or.total.toFixed(2)}</td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-block px-2.5 py-1 text-[9px] font-bold rounded-full leading-none capitalize tracking-wider ${
                            or.status === "Delivered"
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/20"
                              : or.status === "Placed"
                              ? "bg-white/5 text-slate-405 border border-white/5"
                              : "bg-pink-500/10 text-pink-400 border border-pink-500/20"
                          }`}
                        >
                          {or.status}
                        </span>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <select
                          value={or.status}
                          onChange={(e) => handleUpdateOrderStatus(or.id, e.target.value as any)}
                          className="bg-slate-950 border border-white/10 hover:border-white/15 text-[10px] text-white rounded-lg p-1.5 focus:outline-none cursor-pointer font-bold select"
                        >
                          <option value="Placed">Placed</option>
                          <option value="Processing">Processing</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Out for Delivery">Out for Delivery</option>
                          <option value="Delivered">Delivered</option>
                        </select>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
