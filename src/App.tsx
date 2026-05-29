import React from "react";
import { Provider, useDispatch, useSelector } from "react-redux";
import { store, RootState, addToCart, updateWishlistSuccess, loginSuccess, logout } from "./store/index.js";
import { Product, Order, UserProfile } from "./types.js";
import { apiFetch } from "./api.js";

// Import Modular Components and Layouts
import Navbar from "./components/Navbar.jsx";
import Footer from "./components/Footer.jsx";
import AuthModal from "./components/AuthModal.jsx";

// Import Modular View panels
import HomeView from "./views/HomeView.jsx";
import ShopView from "./views/ShopView.jsx";
import ProductDetailView from "./views/ProductDetailView.jsx";
import CartView from "./views/CartView.jsx";
import CheckoutView from "./views/CheckoutView.jsx";
import OrdersView from "./views/OrdersView.jsx";
import ProfileView from "./views/ProfileView.jsx";
import AdminView from "./views/AdminView.jsx";

function ShopSphereApp() {
  const dispatch = useDispatch();
  
  // App navigation state routing
  const [currentScreen, setCurrentScreen] = React.useState<string>("home");
  const [selectedProduct, setSelectedProduct] = React.useState<Product | null>(null);
  const [selectedOrder, setSelectedOrder] = React.useState<Order | null>(null);
  
  // Auth Modal toggle
  const [isAuthOpen, setIsAuthOpen] = React.useState(false);

  // Global Products catalog cache
  const [products, setProducts] = React.useState<Product[]>([]);
  const [loadingCatalog, setLoadingCatalog] = React.useState(true);

  // Notification Toast state
  const [toast, setToast] = React.useState<{ message: string; type: "success" | "info" | "error" } | null>(null);

  const { user, token } = useSelector((state: RootState) => state.auth);
  const wishlist = user?.wishlist || [];

  // Launch visual toast alerts
  const showToast = (message: string, type: "success" | "info" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  // Fetch all initial products to seed Home screen lists
  const fetchGlobalCatalog = async () => {
    try {
      setLoadingCatalog(true);
      const data = await apiFetch<Product[]>("/api/products");
      setProducts(data);
    } catch (err: any) {
      console.error("Failed to fetch initial products cache:", err);
    } finally {
      setLoadingCatalog(false);
    }
  };

  // Refresh profile credentials (to sync wishlists or roles on reload if token exists)
  const syncProfileState = async () => {
    if (!token) return;
    try {
      const res = await apiFetch<UserProfile>("/api/auth/profile");
      dispatch(updateWishlistSuccess(res.wishlist));
    } catch {
      // Token probably expired, log out
      dispatch(logout());
    }
  };

  React.useEffect(() => {
    fetchGlobalCatalog();
    syncProfileState();
  }, [token]);

  // Handle click on specific product
  const handleSelectProduct = (p: Product) => {
    setSelectedProduct(p);
    setCurrentScreen("product-detail");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  // Handle adding product to basket (respects stock check)
  const handleAddToCart = (p: Product) => {
    if (p.stock === 0) {
      showToast(`${p.title} is currently out of stock`, "error");
      return;
    }

    dispatch(
      addToCart({
        productId: p.id,
        title: p.title,
        price: p.price,
        discount: p.discount,
        image: p.images[0],
        stock: p.stock,
      })
    );
    showToast(`✓ Added "${p.title}" to Shopping Basket`);
  };

  // Handle toggling wishlist bookmarks
  const handleToggleWishlist = async (productId: string) => {
    if (!user) {
      setIsAuthOpen(true);
      showToast("Access required: Please sign in to save wishlists", "info");
      return;
    }

    try {
      const res = await apiFetch<{ message: string; wishlist: string[] }>("/api/auth/wishlist", {
        method: "PUT",
        body: JSON.stringify({ productId }),
      });

      dispatch(updateWishlistSuccess(res.wishlist));
      
      const isNowWish = res.wishlist.includes(productId);
      showToast(isNowWish ? "❤️ Added product bookmark to Wishlist" : "Removed bookmark from Wishlist");
    } catch (err: any) {
      showToast(err.message || "Failed to update wishlist session", "error");
    }
  };

  const handleNavigate = (screen: string) => {
    setCurrentScreen(screen);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="min-h-screen bg-[#0b0f19] flex flex-col font-sans text-slate-100 relative overflow-x-hidden">
      {/* 0. Glowing Editorial Atmospheric Blobs */}
      <div className="bg-blobs">
        <div className="blob blob-1" />
        <div className="blob blob-2" />
        <div className="blob blob-3" />
      </div>

      {/* 1. Header Navigation panel */}
      <div className="relative z-50">
        <Navbar
          currentScreen={currentScreen}
          onNavigate={handleNavigate}
          onOpenAuthModal={() => setIsAuthOpen(true)}
        />
      </div>

      {/* 2. Primary Screens Routing router dispatcher */}
      <main className="flex-grow relative z-10">
        {currentScreen === "home" && (
          <HomeView
            products={products}
            onNavigate={handleNavigate}
            onAddToCart={handleAddToCart}
            onSelectProduct={handleSelectProduct}
            onToggleWishlist={handleToggleWishlist}
            wishlist={wishlist}
          />
        )}

        {currentScreen === "shop" && (
          <ShopView
            onNavigate={handleNavigate}
            onAddToCart={handleAddToCart}
            onSelectProduct={handleSelectProduct}
            onToggleWishlist={handleToggleWishlist}
            wishlist={wishlist}
          />
        )}

        {currentScreen === "product-detail" && selectedProduct && (
          <ProductDetailView
            product={selectedProduct}
            onNavigate={handleNavigate}
            onAddToCart={handleAddToCart}
            onSelectProduct={handleSelectProduct}
            onToggleWishlist={handleToggleWishlist}
            wishlist={wishlist}
          />
        )}

        {currentScreen === "cart" && (
          <CartView
            onNavigate={handleNavigate}
            onSelectProduct={handleSelectProduct}
          />
        )}

        {currentScreen === "checkout" && (
          <CheckoutView
            onNavigate={handleNavigate}
            onOrderPlaced={(order) => {
              setSelectedOrder(order);
              fetchGlobalCatalog(); // Refresh products stocks cache after placing order
            }}
          />
        )}

        {currentScreen === "orders" && (
          <OrdersView
            selectedOrder={selectedOrder}
            onNavigate={handleNavigate}
          />
        )}

        {currentScreen === "profile" && (
          <ProfileView
            onNavigate={handleNavigate}
            onSelectProduct={handleSelectProduct}
            onToggleWishlist={handleToggleWishlist}
          />
        )}

        {currentScreen === "admin" && (
          <AdminView
            onNavigate={handleNavigate}
          />
        )}
      </main>

      {/* 3. Footer Area */}
      <Footer onNavigate={handleNavigate} />

      {/* 4. Authentication modal overlay popup */}
      {isAuthOpen && (
        <AuthModal
          onClose={() => setIsAuthOpen(false)}
          onSuccess={() => {
            showToast("Session authenticated successfully! Welcome.", "success");
            fetchGlobalCatalog(); // Reload matched products recommendations
          }}
        />
      )}

      {/* 5. Fluid Toast Notification system */}
      {toast && (
        <div className="fixed bottom-6 right-6 z-150 animate-bounce-subtle max-w-sm">
          <div
            className={`px-5 py-4 rounded-2xl shadow-xl text-xs font-bold ring-4 flex items-center justify-between border ${
              toast.type === "success"
                ? "bg-slate-900 border-slate-800 text-emerald-400 ring-slate-100"
                : toast.type === "error"
                ? "bg-red-900 border-red-850 text-white ring-red-100"
                : "bg-indigo-900 border-indigo-850 text-white ring-indigo-100"
            }`}
          >
            <span>{toast.message}</span>
          </div>
        </div>
      )}

    </div>
  );
}

export default function App() {
  return (
    <Provider store={store}>
      <ShopSphereApp />
    </Provider>
  );
}
