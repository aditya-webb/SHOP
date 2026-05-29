import fs from "fs";
import path from "path";
import bcrypt from "bcryptjs";

export interface User {
  id: string;
  name: string;
  email: string;
  passwordHash: string;
  role: "customer" | "admin";
  wishlist: string[]; // product IDs
  createdAt: string;
}

export interface Review {
  id: string;
  productId: string;
  userName: string;
  userEmail: string;
  rating: number;
  comment: string;
  createdAt: string;
}

export interface Product {
  id: string;
  title: string;
  description: string;
  images: string[];
  price: number;
  discount: number; // percentage (e.g. 15 for 15% off)
  category: "Electronics" | "Fashion" | "Shoes" | "Watches" | "Beauty" | "Home Decor";
  stock: number;
  ratingValue: number;
  ratingCount: number;
  reviews: Review[];
  createdAt: string;
}

export interface OrderItem {
  productId: string;
  title: string;
  price: number;
  image: string;
  quantity: number;
}

export interface Order {
  id: string;
  userId: string;
  user: {
    name: string;
    email: string;
  };
  products: OrderItem[];
  payment: {
    method: "Razorpay" | "Stripe" | "Cash on Delivery";
    status: "Pending" | "Paid" | "Failed";
    id?: string;
  };
  shipping: {
    address: string;
    city: string;
    postalCode: string;
    country: string;
  };
  status: "Placed" | "Processing" | "Shipped" | "Out for Delivery" | "Delivered";
  subtotal: number;
  tax: number;
  shippingFee: number;
  discountAmount: number;
  total: number;
  createdAt: string;
}

interface DatabaseStructure {
  users: User[];
  products: Product[];
  orders: Order[];
}

const DB_FILE = path.join(process.cwd(), "db.json");

// Helper to write to JSON safely
function saveDB(data: DatabaseStructure) {
  try {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2), "utf8");
  } catch (err) {
    console.error("Database writing failed:", err);
  }
}

// Initial default database state
export function getDB(): DatabaseStructure {
  if (fs.existsSync(DB_FILE)) {
    try {
      const parsed = JSON.parse(fs.readFileSync(DB_FILE, "utf8")) as DatabaseStructure;
      // Ensure reviews are coupled correctly if missing
      parsed.products.forEach(p => {
        if (!p.reviews) p.reviews = [];
      });
      return parsed;
    } catch {
      // If broken, recreate below
    }
  }

  // Generate initial database
  const salt = bcrypt.genSaltSync(10);
  const defaultAdminPassword = bcrypt.hashSync("admin123", salt);
  const defaultCustomerPassword = bcrypt.hashSync("customer123", salt);

  const initialUsers: User[] = [
    {
      id: "u_admin",
      name: "ShopSphere Admin",
      email: "eletro456789@gmail.com",
      passwordHash: defaultAdminPassword,
      role: "admin",
      wishlist: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: "u_customer",
      name: "Jane Customer",
      email: "customer@shopsphere.com",
      passwordHash: defaultCustomerPassword,
      role: "customer",
      wishlist: ["p_headphones"],
      createdAt: new Date().toISOString(),
    }
  ];

  const initialProducts: Product[] = [
    {
      id: "p_headphones",
      title: "SphereBass wireless ANC Headphones",
      description: "Immersive active noise cancelling audio experience with 40-hour long playback batterylife, super plush memory foam cushions, and masterfully balanced rich deep acoustics.",
      images: [
        "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1484704849700-f032a568e944?w=800&auto=format&fit=crop&q=80"
      ],
      price: 199.99,
      discount: 20,
      category: "Electronics",
      stock: 45,
      ratingValue: 4.8,
      ratingCount: 154,
      reviews: [
        {
          id: "r1",
          productId: "p_headphones",
          userName: "Alice Smith",
          userEmail: "alice@gmail.com",
          rating: 5,
          comment: "Best headphones I have bought all year! The noise cancelation is sublime.",
          createdAt: "2026-05-10T12:00:00Z"
        },
        {
          id: "r2",
          productId: "p_headphones",
          userName: "Bob Jones",
          userEmail: "bob@gmail.com",
          rating: 4,
          comment: "Comfortable and clear bass response. Slightly bulky but sounds incredible.",
          createdAt: "2026-05-20T15:30:00Z"
        }
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: "p_fitnessband",
      title: "PulseFlow OLED Fitness Band",
      description: "Sleek biometric activity wristband with continuous blood oxygen monitoring, heart rate alert, elegant water-resistant lightweight body, and customizable color face layouts.",
      images: [
        "https://images.unsplash.com/photo-1575311373937-040b8e1fd5b6?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1543163521-1bf539c55dd2?w=800&auto=format&fit=crop&q=80"
      ],
      price: 89.99,
      discount: 10,
      category: "Electronics",
      stock: 5, // low stock for low-stock warnings
      ratingValue: 4.2,
      ratingCount: 68,
      reviews: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: "p_leather_jacket",
      title: "UrbanEdge Classic Leather Jacket",
      description: "Made from premium top-grain cowhide leather, featuring strong stainless steel zippers, fully satin lined interior chambers, and highly classic rock biker shoulders.",
      images: [
        "https://images.unsplash.com/photo-1551028719-00167b16eac5?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1521223890158-f9f7c3d5bab3?w=800&auto=format&fit=crop&q=80"
      ],
      price: 249.99,
      discount: 15,
      category: "Fashion",
      stock: 18,
      ratingValue: 4.7,
      ratingCount: 92,
      reviews: [
        {
          id: "r3",
          productId: "p_leather_jacket",
          userName: "Marc Johnson",
          userEmail: "marc@yahoo.com",
          rating: 5,
          comment: "Pure visual masterpiece. Smells amazing and the fit is incredibly snug.",
          createdAt: "2026-04-15T09:42:00Z"
        }
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: "p_silk_dress",
      title: "Midnight Silk Flowing Gown",
      description: "Breathable 100% natural Mulberry silk evening dress features side slits, elegant drapes that sweep elegantly, and custom tie-straps designed to fit perfectly.",
      images: [
        "https://images.unsplash.com/photo-1496747611176-843222e1e57c?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1539008835151-34322964731b?w=800&auto=format&fit=crop&q=80"
      ],
      price: 310.00,
      discount: 30,
      category: "Fashion",
      stock: 12,
      ratingValue: 4.9,
      ratingCount: 37,
      reviews: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: "p_running_shoes",
      title: "HyperNimbus Air Running Shoes",
      description: "Engineering-grade mesh knit design with adaptive cloud foam sole technology that softens every footstrike. Ideal for long marathons and everyday cardio training.",
      images: [
        "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?w=800&auto=format&fit=crop&q=80"
      ],
      price: 139.99,
      discount: 25,
      category: "Shoes",
      stock: 65,
      ratingValue: 4.6,
      ratingCount: 220,
      reviews: [
        {
          id: "r4",
          productId: "p_running_shoes",
          userName: "Dina Runner",
          userEmail: "dina@run.com",
          rating: 5,
          comment: "I cut 2 minutes off my 5k time! Unbelievable arch support.",
          createdAt: "2026-05-18T18:12:00Z"
        }
      ],
      createdAt: new Date().toISOString(),
    },
    {
      id: "p_suede_loafers",
      title: "Classic Earth Italian Suede Loafers",
      description: "Crafted in Milan using premium brushed soft suede leather. Features double dynamic hand-stitches and supportive natural rubber heels to make walking incredibly elegant.",
      images: [
        "https://images.unsplash.com/photo-1533867617858-e7b97e060509?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1626379616494-b16c5e84a51e?w=800&auto=format&fit=crop&q=80"
      ],
      price: 180.00,
      discount: 10,
      category: "Shoes",
      stock: 3, // low stock item
      ratingValue: 4.4,
      ratingCount: 45,
      reviews: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: "p_sports_watch",
      title: "Apex Chronograph Sports Watch",
      description: "Sturdy aluminum housing equipped with sub-dial timer rings, tachymeter scale outer ring, fully luminous night glow pointers, and premium rubber dustproof wrist straps.",
      images: [
        "https://images.unsplash.com/photo-1522312346375-d1a52e2b99b3?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1524805444758-089113d48a6d?w=800&auto=format&fit=crop&q=80"
      ],
      price: 160.00,
      discount: 15,
      category: "Watches",
      stock: 22,
      ratingValue: 4.5,
      ratingCount: 110,
      reviews: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: "p_gold_watch",
      title: "Aurelia Minimalist Mesh Gold Watch",
      description: "Ultra-thin, 24k yellow gold-plated steel watch face framed by matching stainless steel interwoven mesh bands. Minimalist elegance that sits beautifully on any wrist.",
      images: [
        "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1609350306493-b90aa5ded397?w=800&auto=format&fit=crop&q=80"
      ],
      price: 299.99,
      discount: 5,
      category: "Watches",
      stock: 14,
      ratingValue: 4.9,
      ratingCount: 78,
      reviews: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: "p_facial_oil",
      title: "NectarGlow Organic Rosehip Facial Oil",
      description: "Cold-pressed organic seeds infused with essential oils providing potent high levels of Vitamins A & C. Highly nourishing formula designed to repair texture naturally.",
      images: [
        "https://images.unsplash.com/photo-1608248597481-496100c80836?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&auto=format&fit=crop&q=80"
      ],
      price: 49.99,
      discount: 10,
      category: "Beauty",
      stock: 80,
      ratingValue: 4.6,
      ratingCount: 204,
      reviews: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: "p_rose_cream",
      title: "DewyPetal Rose Infused Moisture Cream",
      description: "A decadent whipped botanical moisturizing cream that locks skin hydration for 48-hours using advanced hyaluronic acid and standard organic Bulgarian damask water.",
      images: [
        "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1617897903246-719242758050?w=800&auto=format&fit=crop&q=80"
      ],
      price: 34.99,
      discount: 15,
      category: "Beauty",
      stock: 55,
      ratingValue: 4.4,
      ratingCount: 88,
      reviews: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: "p_ceramic_vases",
      title: "Artisanal Textured Ceramic Vases",
      description: "Set of three earth-colored ceramic minimalist vases with a textured surface. Perfect accents for displaying dried pampas or as beautiful standalone shelf pieces.",
      images: [
        "https://images.unsplash.com/photo-1612196808214-b8e1d6145a8c?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1578500494198-246f612d3b3d?w=800&auto=format&fit=crop&q=80"
      ],
      price: 65.00,
      discount: 25,
      category: "Home Decor",
      stock: 25,
      ratingValue: 4.8,
      ratingCount: 41,
      reviews: [],
      createdAt: new Date().toISOString(),
    },
    {
      id: "p_throw_blanket",
      title: "Woven Diamond Nordic Throw Blanket",
      description: "Beautiful geometric pattern throw blanket made from 100% natural soft cotton. Rich, thick dual-knit weaves bordered by thick braided warm rustic fringes.",
      images: [
        "https://images.unsplash.com/photo-1580301762395-21ce84d00bc6?w=800&auto=format&fit=crop&q=80",
        "https://images.unsplash.com/photo-1543294001-f7cbfe92237e?w=800&auto=format&fit=crop&q=80"
      ],
      price: 45.00,
      discount: 10,
      category: "Home Decor",
      stock: 30,
      ratingValue: 4.5,
      ratingCount: 59,
      reviews: [],
      createdAt: new Date().toISOString(),
    }
  ];

  const initialOrders: Order[] = [];

  const initialDB = {
    users: initialUsers,
    products: initialProducts,
    orders: initialOrders,
  };

  saveDB(initialDB);
  return initialDB;
}

export function saveUsers(users: User[]) {
  const current = getDB();
  current.users = users;
  saveDB(current);
}

export function saveProducts(products: Product[]) {
  const current = getDB();
  current.products = products;
  saveDB(current);
}

export function saveOrders(orders: Order[]) {
  const current = getDB();
  current.orders = orders;
  saveDB(current);
}
