import { useEffect, useMemo, useState, type ChangeEvent, type FormEvent } from "react";
import { motion } from "framer-motion";
import {
  Search,
  ShoppingCart,
  UserRound,
  Heart,
  Menu,
  Globe2,
  ChevronDown,
  ArrowRight,
  Sparkles,
  SlidersHorizontal,
  Star,
  PackageCheck,
  Headphones,
  ShieldCheck,
  Zap,
  X,
  LayoutDashboard,
  Store,
  Package,
  ShoppingBag,
  DollarSign,
  TrendingUp,
  Users,
  MoreHorizontal,
  Plus,
  Bell,
  Settings,
  Camera,
  MapPin,
  Globe,
  Save,
  CheckCircle2,
  Clock3,
  Truck,
  Edit3,
  ArrowUpRight,
  ArrowDownRight,
  ExternalLink,
  RotateCcw,
  Youtube,
  Play,
  Trash2,
  Video,
} from "lucide-react";
import "./App.css";

type Product = {
  id: number;
  name: string;
  category: string;
  price: number;
  oldPrice?: number;
  rating: number;
  reviews: number;
  image: string;
  badge?: string;
};

type SellerPage = "dashboard" | "profile";
type PeriodKey = "Last 7 days" | "Last 30 days" | "Last 90 days";
type OrderStatus = "Processing" | "Shipped" | "Delivered";
type VideoCategory =
  | "Product Showcase"
  | "Unboxing & Review"
  | "How-To & Guide"
  | "Brand Story";

type SellerYouTubeVideo = {
  id: string;
  title: string;
  url: string;
  videoId: string;
  category: VideoCategory;
  featured: boolean;
  createdAt: string;
};

type OrderItem = {
  id: string;
  customer: string;
  date: string;
  item: string;
  amount: number;
  status: OrderStatus;
};

type SellerProfileData = {
  accountId: string;
  accountOwner: string;
  storeName: string;
  tagline: string;
  description: string;
  email: string;
  phone: string;
  country: string;
  city: string;
  website: string;
  instagram: string;
  facebook: string;
  tiktok: string;
  coverImage: string;
  logoImage: string;
  active: boolean;
  videos: SellerYouTubeVideo[];
};

const STORAGE_KEY = "aurexia_seller_accounts_v2";

function extractYouTubeId(rawUrl: string): string | null {
  const trimmed = rawUrl.trim();
  if (!trimmed) return null;

  // Allow direct 11-char ID input as fallback
  if (/^[a-zA-Z0-9_-]{11}$/.test(trimmed)) {
    return trimmed;
  }

  try {
    const parsed = new URL(
      trimmed.startsWith("http") ? trimmed : `https://${trimmed}`
    );
    const host = parsed.hostname.replace(/^www\./, "").toLowerCase();

    if (host === "youtu.be") {
      const id = parsed.pathname.split("/").filter(Boolean)[0];
      return id && /^[a-zA-Z0-9_-]{11}$/.test(id) ? id : null;
    }

    if (
      host === "youtube.com" ||
      host === "m.youtube.com" ||
      host === "music.youtube.com"
    ) {
      const vParam = parsed.searchParams.get("v");
      if (vParam && /^[a-zA-Z0-9_-]{11}$/.test(vParam)) {
        return vParam;
      }

      const parts = parsed.pathname.split("/").filter(Boolean);
      const embedIdx = parts.findIndex((p) =>
        ["embed", "shorts", "live", "v"].includes(p)
      );
      if (embedIdx !== -1 && parts[embedIdx + 1]) {
        const candidate = parts[embedIdx + 1];
        if (/^[a-zA-Z0-9_-]{11}$/.test(candidate)) {
          return candidate;
        }
      }
    }
  } catch {
    const match = trimmed.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/
    );
    return match ? match[1] : null;
  }

  return null;
}

function canonicalYouTubeUrl(videoId: string): string {
  return `https://www.youtube.com/watch?v=${videoId}`;
}

const DEFAULT_ACCOUNTS: SellerProfileData[] = [
  {
    accountId: "seller-aurexia",
    accountOwner: "Aurexia Official Seller",
    storeName: "Aurexia Premium Store",
    tagline: "Curated essentials. Exceptional quality.",
    description:
      "We bring thoughtfully selected products to customers around the world. Our promise is quality, reliability, and a shopping experience worth coming back to.",
    email: "hello@aurexiastore.com",
    phone: "+1 415 555 0198",
    country: "United States",
    city: "San Francisco",
    website: "https://aurexiastore.com",
    instagram: "@aurexia.store",
    facebook: "https://facebook.com/aurexiastore",
    tiktok: "https://tiktok.com/@aurexia.store",
    coverImage:
      "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1400",
    logoImage: "",
    active: true,
    videos: [
      {
        id: "vid-101",
        title: "Store Walkthrough & Featured Collection",
        url: "https://www.youtube.com/watch?v=aqz-KE-bpKQ",
        videoId: "aqz-KE-bpKQ",
        category: "Product Showcase",
        featured: true,
        createdAt: "Nov 24, 2026",
      },
      {
        id: "vid-102",
        title: "Unboxing & Quality Inspection Guide",
        url: "https://youtu.be/jNQXAC9IVRw",
        videoId: "jNQXAC9IVRw",
        category: "Unboxing & Review",
        featured: false,
        createdAt: "Nov 26, 2026",
      },
    ],
  },
  {
    accountId: "seller-apexive",
    accountOwner: "Bhone Htet Naing",
    storeName: "Apexive Smart & Tech Hub",
    tagline: "Smart tools, precision hardware & modern gear.",
    description:
      "Independent seller storefront featuring electronics, workspace gear, and practical product demos curated directly by the seller.",
    email: "seller@apexive.example",
    phone: "+95 9 555 0142",
    country: "Myanmar",
    city: "Yangon",
    website: "https://apexive.example",
    instagram: "@apexive.hub",
    facebook: "https://facebook.com/apexivehub",
    tiktok: "https://tiktok.com/@apexivehub",
    coverImage:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?w=1400",
    logoImage: "",
    active: true,
    videos: [
      {
        id: "vid-201",
        title: "Smart Setup & Hands-On Overview",
        url: "https://www.youtube.com/watch?v=dQw4w9WgXcQ",
        videoId: "dQw4w9WgXcQ",
        category: "How-To & Guide",
        featured: true,
        createdAt: "Nov 27, 2026",
      },
    ],
  },
];

const products: Product[] = [
  {
    id: 1,
    name: "Premium Wireless Headphones",
    category: "Electronics",
    price: 129.99,
    oldPrice: 179.99,
    rating: 4.9,
    reviews: 2840,
    image:
      "https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=800",
    badge: "BEST SELLER",
  },
  {
    id: 2,
    name: "Minimalist Luxury Watch",
    category: "Fashion",
    price: 189,
    rating: 4.8,
    reviews: 1250,
    image:
      "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=800",
    badge: "TRENDING",
  },
  {
    id: 3,
    name: "Professional Camera",
    category: "Electronics",
    price: 749,
    oldPrice: 899,
    rating: 4.9,
    reviews: 930,
    image:
      "https://images.unsplash.com/photo-1516035069371-29a1b244cc32?w=800",
  },
  {
    id: 4,
    name: "Designer Leather Handbag",
    category: "Fashion",
    price: 249,
    rating: 4.7,
    reviews: 780,
    image:
      "https://images.unsplash.com/photo-1584917865442-de89df76afd3?w=800",
  },
  {
    id: 5,
    name: "Modern Living Chair",
    category: "Home",
    price: 329,
    rating: 4.8,
    reviews: 560,
    image:
      "https://images.unsplash.com/photo-1503602642458-232111445657?w=800",
  },
  {
    id: 6,
    name: "Premium Running Sneakers",
    category: "Sports",
    price: 119,
    oldPrice: 149,
    rating: 4.9,
    reviews: 1900,
    image:
      "https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=800",
    badge: "HOT DEAL",
  },
  {
    id: 7,
    name: "Modern Smart Device",
    category: "Electronics",
    price: 99,
    rating: 4.6,
    reviews: 430,
    image:
      "https://images.unsplash.com/photo-1546868871-7041f2a55e12?w=800",
  },
  {
    id: 8,
    name: "Premium Skincare Collection",
    category: "Beauty",
    price: 69,
    rating: 4.8,
    reviews: 1120,
    image:
      "https://images.unsplash.com/photo-1608248543803-ba4f8c70ae0b?w=800",
  },
];

const categories = [
  "All Products",
  "Electronics",
  "Fashion",
  "Home",
  "Beauty",
  "Sports",
];

const videoCategories: VideoCategory[] = [
  "Product Showcase",
  "Unboxing & Review",
  "How-To & Guide",
  "Brand Story",
];

const money = (value: number) =>
  new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" }).format(
    value
  );

const orders: OrderItem[] = [
  {
    id: "#AX-20481",
    customer: "Olivia Martin",
    date: "Today, 10:42 AM",
    item: "Wireless Headphones",
    amount: 129.99,
    status: "Processing",
  },
  {
    id: "#AX-20480",
    customer: "Liam Johnson",
    date: "Today, 09:18 AM",
    item: "Minimalist Watch",
    amount: 189,
    status: "Shipped",
  },
  {
    id: "#AX-20479",
    customer: "Emma Williams",
    date: "Yesterday",
    item: "Running Sneakers",
    amount: 119,
    status: "Delivered",
  },
  {
    id: "#AX-20478",
    customer: "Noah Brown",
    date: "Yesterday",
    item: "Leather Handbag",
    amount: 249,
    status: "Processing",
  },
];

const periodMetrics: Record<
  PeriodKey,
  {
    revenue: number;
    revenueDelta: string;
    revenuePositive: boolean;
    ordersCount: string;
    ordersDelta: string;
    soldCount: string;
    soldDelta: string;
    visitorsCount: string;
    visitorsDelta: string;
    visitorsPositive: boolean;
    conversion: string;
    conversionPct: number;
    aov: number;
    aovPct: number;
    satisfaction: string;
    satisfactionPct: number;
    bars: { label: string; pct: number; amount: number }[];
  }
> = {
  "Last 7 days": {
    revenue: 24580.8,
    revenueDelta: "12.8%",
    revenuePositive: true,
    ordersCount: "1,284",
    ordersDelta: "8.2%",
    soldCount: "3,642",
    soldDelta: "5.4%",
    visitorsCount: "18,492",
    visitorsDelta: "2.1%",
    visitorsPositive: false,
    conversion: "3.64%",
    conversionPct: 73,
    aov: 68.4,
    aovPct: 61,
    satisfaction: "4.9/5",
    satisfactionPct: 94,
    bars: [
      { label: "Mon", pct: 46, amount: 2300 },
      { label: "Tue", pct: 64, amount: 3200 },
      { label: "Wed", pct: 52, amount: 2600 },
      { label: "Thu", pct: 78, amount: 3900 },
      { label: "Fri", pct: 69, amount: 3450 },
      { label: "Sat", pct: 92, amount: 4600 },
      { label: "Sun", pct: 84, amount: 4200 },
      { label: "M2", pct: 74, amount: 3700 },
      { label: "T2", pct: 88, amount: 4400 },
      { label: "W2", pct: 95, amount: 4750 },
      { label: "T2", pct: 81, amount: 4050 },
      { label: "F2", pct: 100, amount: 5000 },
    ],
  },
  "Last 30 days": {
    revenue: 96420.5,
    revenueDelta: "18.4%",
    revenuePositive: true,
    ordersCount: "5,190",
    ordersDelta: "14.1%",
    soldCount: "14,820",
    soldDelta: "11.6%",
    visitorsCount: "74,310",
    visitorsDelta: "6.5%",
    visitorsPositive: true,
    conversion: "4.12%",
    conversionPct: 82,
    aov: 74.2,
    aovPct: 71,
    satisfaction: "4.9/5",
    satisfactionPct: 96,
    bars: [
      { label: "W1", pct: 58, amount: 2900 },
      { label: "W2", pct: 72, amount: 3600 },
      { label: "W3", pct: 66, amount: 3300 },
      { label: "W4", pct: 85, amount: 4250 },
      { label: "W5", pct: 79, amount: 3950 },
      { label: "W6", pct: 91, amount: 4550 },
      { label: "W7", pct: 76, amount: 3800 },
      { label: "W8", pct: 94, amount: 4700 },
      { label: "W9", pct: 83, amount: 4150 },
      { label: "W10", pct: 97, amount: 4850 },
      { label: "W11", pct: 89, amount: 4450 },
      { label: "W12", pct: 100, amount: 5000 },
    ],
  },
  "Last 90 days": {
    revenue: 284950.0,
    revenueDelta: "24.6%",
    revenuePositive: true,
    ordersCount: "15,430",
    ordersDelta: "19.3%",
    soldCount: "43,910",
    soldDelta: "16.8%",
    visitorsCount: "219,840",
    visitorsDelta: "12.4%",
    visitorsPositive: true,
    conversion: "4.38%",
    conversionPct: 87,
    aov: 79.8,
    aovPct: 78,
    satisfaction: "4.9/5",
    satisfactionPct: 97,
    bars: [
      { label: "P1", pct: 62, amount: 3100 },
      { label: "P2", pct: 68, amount: 3400 },
      { label: "P3", pct: 75, amount: 3750 },
      { label: "P4", pct: 71, amount: 3550 },
      { label: "P5", pct: 84, amount: 4200 },
      { label: "P6", pct: 88, amount: 4400 },
      { label: "P7", pct: 80, amount: 4000 },
      { label: "P8", pct: 92, amount: 4600 },
      { label: "P9", pct: 87, amount: 4350 },
      { label: "P10", pct: 95, amount: 4750 },
      { label: "P11", pct: 93, amount: 4650 },
      { label: "P12", pct: 100, amount: 5000 },
    ],
  },
};

function loadSavedAccounts(): SellerProfileData[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return DEFAULT_ACCOUNTS;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return DEFAULT_ACCOUNTS;
    return parsed.map((item, idx) => ({
      ...DEFAULT_ACCOUNTS[idx % DEFAULT_ACCOUNTS.length],
      ...item,
      videos: Array.isArray(item.videos) ? item.videos : [],
    }));
  } catch {
    return DEFAULT_ACCOUNTS;
  }
}

function SellerCenter({
  page,
  setPage,
  accounts,
  activeAccountId,
  onSelectAccount,
  profile,
  onUpdateProfile,
  onReturnStore,
  notify,
}: {
  page: SellerPage;
  setPage: (p: SellerPage) => void;
  accounts: SellerProfileData[];
  activeAccountId: string;
  onSelectAccount: (id: string) => void;
  profile: SellerProfileData;
  onUpdateProfile: (next: SellerProfileData) => void;
  onReturnStore: () => void;
  notify: (s: string) => void;
}) {
  const [draft, setDraft] = useState<SellerProfileData>(profile);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [period, setPeriod] = useState<PeriodKey>("Last 7 days");
  const [orderFilter, setOrderFilter] = useState<"All" | OrderStatus>("All");
  const [profileTab, setProfileTab] = useState<
    "Store information" | "Contact details" | "Social presence" | "YouTube videos"
  >("Store information");

  // YouTube CRUD states
  const [videoTitle, setVideoTitle] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoCategory, setVideoCategory] =
    useState<VideoCategory>("Product Showcase");
  const [videoFeatured, setVideoFeatured] = useState(false);
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const [activeWatchId, setActiveWatchId] = useState<string | null>(
    profile.videos[0]?.id ?? null
  );

  useEffect(() => {
    setDraft(profile);
    setHasUnsavedChanges(false);
    setEditingVideoId(null);
    setVideoTitle("");
    setVideoUrl("");
    setVideoFeatured(false);
    setActiveWatchId(profile.videos[0]?.id ?? null);
  }, [profile]);

  const metrics = periodMetrics[period];

  const updateDraft = <K extends keyof SellerProfileData>(
    key: K,
    value: SellerProfileData[K]
  ) => {
    setDraft((prev) => ({ ...prev, [key]: value }));
    setHasUnsavedChanges(true);
  };

  const handleImageUpload = (
    e: ChangeEvent<HTMLInputElement>,
    field: "coverImage" | "logoImage"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        updateDraft(field, reader.result);
        notify(
          field === "coverImage"
            ? "Store cover updated in preview"
            : "Store logo updated in preview"
        );
      }
    };
    reader.readAsDataURL(file);
  };

  const handleSaveProfile = () => {
    const cleaned: SellerProfileData = {
      ...draft,
      storeName: draft.storeName.trim() || "Untitled Store",
      tagline: draft.tagline.trim() || "Quality products for global shoppers.",
      description: draft.description.slice(0, 500),
    };
    onUpdateProfile(cleaned);
    setDraft(cleaned);
    setHasUnsavedChanges(false);
    notify(`Saved ${cleaned.storeName} (${cleaned.accountOwner}) profile`);
  };

  const handleCancelDraft = () => {
    setDraft(profile);
    setHasUnsavedChanges(false);
    setEditingVideoId(null);
    setVideoTitle("");
    setVideoUrl("");
    notify("Reverted unsaved changes");
  };

  // Create or Update YouTube Video for current Seller Account
  const handleVideoSubmit = (e: FormEvent) => {
    e.preventDefault();
    const extractedId = extractYouTubeId(videoUrl);
    if (!extractedId) {
      notify("Valid YouTube URL သို့မဟုတ် Video ID ထည့်ပေးပါ");
      return;
    }

    const cleanTitle =
      videoTitle.trim() || `YouTube Video (${extractedId})`;
    const cleanUrl = canonicalYouTubeUrl(extractedId);

    let nextVideos: SellerYouTubeVideo[];

    if (editingVideoId) {
      nextVideos = profile.videos.map((v) => {
        if (v.id !== editingVideoId) {
          return videoFeatured ? { ...v, featured: false } : v;
        }
        return {
          ...v,
          title: cleanTitle,
          url: cleanUrl,
          videoId: extractedId,
          category: videoCategory,
          featured: videoFeatured,
        };
      });
      notify(`Updated YouTube video: "${cleanTitle}"`);
    } else {
      const newVideo: SellerYouTubeVideo = {
        id: `vid-${Date.now()}`,
        title: cleanTitle,
        url: cleanUrl,
        videoId: extractedId,
        category: videoCategory,
        featured: videoFeatured || profile.videos.length === 0,
        createdAt: "Nov 28, 2026",
      };
      nextVideos = newVideo.featured
        ? [
            newVideo,
            ...profile.videos.map((v) => ({ ...v, featured: false })),
          ]
        : [newVideo, ...profile.videos];
      setActiveWatchId(newVideo.id);
      notify(`Added YouTube video for ${profile.accountOwner}`);
    }

    const updatedAccount: SellerProfileData = {
      ...profile,
      videos: nextVideos,
    };
    onUpdateProfile(updatedAccount);
    setEditingVideoId(null);
    setVideoTitle("");
    setVideoUrl("");
    setVideoCategory("Product Showcase");
    setVideoFeatured(false);
  };

  const handleStartEditVideo = (vid: SellerYouTubeVideo) => {
    setPage("profile");
    setProfileTab("YouTube videos");
    setEditingVideoId(vid.id);
    setVideoTitle(vid.title);
    setVideoUrl(vid.url);
    setVideoCategory(vid.category);
    setVideoFeatured(vid.featured);
    notify(`Editing "${vid.title}"`);
  };

  const handleDeleteVideo = (vidId: string) => {
    const target = profile.videos.find((v) => v.id === vidId);
    const remaining = profile.videos.filter((v) => v.id !== vidId);
    if (remaining.length > 0 && !remaining.some((v) => v.featured)) {
      remaining[0] = { ...remaining[0], featured: true };
    }
    const updatedAccount: SellerProfileData = {
      ...profile,
      videos: remaining,
    };
    onUpdateProfile(updatedAccount);
    if (editingVideoId === vidId) {
      setEditingVideoId(null);
      setVideoTitle("");
      setVideoUrl("");
    }
    if (activeWatchId === vidId) {
      setActiveWatchId(remaining[0]?.id ?? null);
    }
    notify(`Deleted "${target?.title || "YouTube video"}"`);
  };

  const handleSetFeaturedVideo = (vidId: string) => {
    const updatedVideos = profile.videos.map((v) => ({
      ...v,
      featured: v.id === vidId,
    }));
    onUpdateProfile({ ...profile, videos: updatedVideos });
    setActiveWatchId(vidId);
    notify("Updated featured YouTube video on store");
  };

  const handleExportRevenueCsv = () => {
    const rows = [
      ["Seller Account", "Store", "Period", "Bar", "Estimated Revenue (USD)"],
      ...metrics.bars.map((b) => [
        profile.accountOwner,
        profile.storeName,
        period,
        b.label,
        b.amount.toFixed(2),
      ]),
    ];
    const csv = rows.map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `aurexia-revenue-${period
      .toLowerCase()
      .replace(/\s+/g, "-")}.csv`;
    link.click();
    URL.revokeObjectURL(url);
    notify(`Exported ${period} revenue report`);
  };

  const filteredOrders = useMemo(() => {
    if (orderFilter === "All") return orders;
    return orders.filter((o) => o.status === orderFilter);
  }, [orderFilter]);

  const profileCompletion = useMemo(() => {
    const checks = [
      Boolean(draft.storeName.trim()),
      Boolean(draft.tagline.trim()),
      Boolean(draft.description.trim()),
      Boolean(draft.city.trim() && draft.country.trim()),
      Boolean(draft.email.trim()),
      Boolean(draft.videos.length > 0),
    ];
    const completed = checks.filter(Boolean).length;
    return Math.round((completed / checks.length) * 100);
  }, [draft]);

  const activeWatchVideo =
    profile.videos.find((v) => v.id === activeWatchId) ||
    profile.videos.find((v) => v.featured) ||
    profile.videos[0] ||
    null;

  return (
    <div className="seller-center">
      <div className="seller-topline">
        <div>
          <span className="seller-kicker">
            AUREXIA SELLER CENTER · {profile.accountOwner.toUpperCase()}
          </span>
          <h1>
            {page === "dashboard" ? "Seller Dashboard" : "Seller Profile"}
          </h1>
          <p>
            {page === "dashboard"
              ? `${profile.storeName} (${profile.accountOwner}) · Your business & YouTube videos at a glance.`
              : `Manage ${profile.storeName} branding, contact channels, and seller YouTube video links.`}
          </p>
        </div>
        <div className="seller-top-actions">
          <div className="account-switcher-box">
            <UserRound size={14} />
            <select
              value={activeAccountId}
              onChange={(e) => {
                onSelectAccount(e.target.value);
                const chosen = accounts.find((a) => a.accountId === e.target.value);
                if (chosen) {
                  notify(`Switched to Seller Account: ${chosen.accountOwner}`);
                }
              }}
              aria-label="Switch Seller Account"
            >
              {accounts.map((acc) => (
                <option key={acc.accountId} value={acc.accountId}>
                  {acc.accountOwner} — {acc.storeName}
                </option>
              ))}
            </select>
          </div>
          <span
            className={`store-live ${profile.active ? "is-live" : "is-paused"}`}
          >
            <i /> Store {profile.active ? "Live" : "Paused"}
          </span>
          <button
            className="seller-ghost"
            onClick={() => notify("All seller notifications are up to date")}
            aria-label="Notifications"
          >
            <Bell size={16} />
          </button>
          <button
            className="seller-primary"
            onClick={() => {
              setPage("profile");
              setProfileTab("YouTube videos");
            }}
          >
            <Youtube size={16} /> Add YouTube Link
          </button>
        </div>
      </div>

      <div className="seller-nav">
        <button
          className={
            page === "dashboard"
              ? "seller-nav-item selected"
              : "seller-nav-item"
          }
          onClick={() => setPage("dashboard")}
        >
          <LayoutDashboard size={16} /> Seller Dashboard
        </button>
        <button
          className={
            page === "profile" ? "seller-nav-item selected" : "seller-nav-item"
          }
          onClick={() => setPage("profile")}
        >
          <Store size={16} /> Seller Profile
          <span className="nav-pill-badge">{profileCompletion}%</span>
        </button>
        <button
          className={
            page === "profile" && profileTab === "YouTube videos"
              ? "seller-nav-item selected"
              : "seller-nav-item"
          }
          onClick={() => {
            setPage("profile");
            setProfileTab("YouTube videos");
          }}
        >
          <Youtube size={16} /> YouTube Videos
          <span className="nav-pill-badge">{profile.videos.length}</span>
        </button>
        <button
          className="seller-nav-item"
          onClick={() => {
            setPage("dashboard");
            document
              .getElementById("recent-orders-section")
              ?.scrollIntoView({ behavior: "smooth" });
          }}
        >
          <ShoppingBag size={16} /> Orders
        </button>
        <button
          className="seller-nav-item"
          onClick={() => {
            setPage("profile");
            setProfileTab("Contact details");
          }}
        >
          <Settings size={16} /> Settings
        </button>
        <span className="seller-nav-spacer" />
        <button className="seller-view-store" onClick={onReturnStore}>
          <ExternalLink size={14} /> View Store
        </button>
      </div>

      {page === "dashboard" ? (
        <>
          <div className="seller-welcome">
            <div>
              <span>SATURDAY, NOVEMBER 28, 2026 · {profile.accountOwner}</span>
              <h2>
                Welcome back, {profile.storeName} <span>✦</span>
              </h2>
              <p>
                {profile.tagline} · {profile.videos.length} YouTube video(s)
                linked to this seller account
              </p>
            </div>
            <div className="dashboard-header-controls">
              <button
                className="seller-ghost"
                onClick={() => {
                  setPage("profile");
                  setProfileTab("YouTube videos");
                }}
              >
                <Youtube size={14} /> Manage Videos ({profile.videos.length})
              </button>
              <button
                className="seller-ghost"
                onClick={() => {
                  setPage("profile");
                  setProfileTab("Store information");
                }}
              >
                <Edit3 size={14} /> Edit Profile
              </button>
              <select
                value={period}
                onChange={(e) => setPeriod(e.target.value as PeriodKey)}
                aria-label="Select reporting period"
              >
                <option value="Last 7 days">Last 7 days</option>
                <option value="Last 30 days">Last 30 days</option>
                <option value="Last 90 days">Last 90 days</option>
              </select>
            </div>
          </div>

          <div className="seller-stat-grid">
            <div className="seller-stat-card">
              <div className="stat-icon purple">
                <DollarSign />
              </div>
              <span className="stat-label">Total Revenue</span>
              <strong>{money(metrics.revenue)}</strong>
              <small
                className={metrics.revenuePositive ? "positive" : "negative"}
              >
                {metrics.revenuePositive ? (
                  <ArrowUpRight size={13} />
                ) : (
                  <ArrowDownRight size={13} />
                )}{" "}
                {metrics.revenueDelta} <em>vs previous period</em>
              </small>
            </div>
            <div className="seller-stat-card">
              <div className="stat-icon blue">
                <ShoppingBag />
              </div>
              <span className="stat-label">Total Orders</span>
              <strong>{metrics.ordersCount}</strong>
              <small className="positive">
                <ArrowUpRight size={13} /> {metrics.ordersDelta}{" "}
                <em>vs previous period</em>
              </small>
            </div>
            <div className="seller-stat-card">
              <div className="stat-icon green">
                <Package />
              </div>
              <span className="stat-label">Products Sold</span>
              <strong>{metrics.soldCount}</strong>
              <small className="positive">
                <ArrowUpRight size={13} /> {metrics.soldDelta}{" "}
                <em>vs previous period</em>
              </small>
            </div>
            <div className="seller-stat-card">
              <div className="stat-icon orange">
                <Users />
              </div>
              <span className="stat-label">Store Visitors</span>
              <strong>{metrics.visitorsCount}</strong>
              <small
                className={metrics.visitorsPositive ? "positive" : "negative"}
              >
                {metrics.visitorsPositive ? (
                  <ArrowUpRight size={13} />
                ) : (
                  <ArrowDownRight size={13} />
                )}{" "}
                {metrics.visitorsDelta} <em>vs previous period</em>
              </small>
            </div>
          </div>

          <div className="seller-main-grid">
            <section className="seller-panel revenue-panel">
              <div className="panel-heading">
                <div>
                  <h3>Revenue Overview</h3>
                  <p>Track your store sales performance ({period})</p>
                </div>
                <button onClick={handleExportRevenueCsv}>
                  <ArrowDownRight size={14} /> Export CSV
                </button>
              </div>
              <div className="revenue-total">
                <strong>{money(metrics.revenue)}</strong>
                <span>
                  <TrendingUp size={14} /> +{metrics.revenueDelta}
                </span>
              </div>
              <div className="chart-area">
                <div className="chart-y-labels">
                  <span>$5k</span>
                  <span>$4k</span>
                  <span>$3k</span>
                  <span>$2k</span>
                  <span>$1k</span>
                </div>
                <div className="chart-bars">
                  {metrics.bars.map((bar, index) => (
                    <div
                      className="chart-column"
                      key={`${period}-${bar.label}-${index}`}
                    >
                      <div
                        className="chart-bar"
                        style={{ height: `${bar.pct}%` }}
                        title={`${bar.label}: ${money(bar.amount)}`}
                      />
                      <span>{bar.label}</span>
                    </div>
                  ))}
                </div>
              </div>
              <div className="chart-legend">
                <span>
                  <i /> Revenue ({period})
                </span>
                <span>Hover bars for interval totals</span>
              </div>
            </section>

            <section className="seller-panel performance-panel">
              <div className="panel-heading">
                <div>
                  <h3>Store Performance</h3>
                  <p>Key storefront &amp; buyer indicators</p>
                </div>
                <MoreHorizontal size={19} />
              </div>
              <div className="performance-item">
                <div>
                  <span>Conversion Rate</span>
                  <strong>{metrics.conversion}</strong>
                </div>
                <div className="progress-track">
                  <i style={{ width: `${metrics.conversionPct}%` }} />
                </div>
                <small>+0.8% from previous period</small>
              </div>
              <div className="performance-item">
                <div>
                  <span>Average Order Value</span>
                  <strong>{money(metrics.aov)}</strong>
                </div>
                <div className="progress-track">
                  <i
                    className="blue-fill"
                    style={{ width: `${metrics.aovPct}%` }}
                  />
                </div>
                <small>+4.2% from previous period</small>
              </div>
              <div className="performance-item">
                <div>
                  <span>Customer Satisfaction</span>
                  <strong>{metrics.satisfaction}</strong>
                </div>
                <div className="progress-track">
                  <i
                    className="green-fill"
                    style={{ width: `${metrics.satisfactionPct}%` }}
                  />
                </div>
                <small>Based on verified buyer reviews</small>
              </div>
              <div className="performance-tip">
                <Sparkles size={16} />
                <p>
                  <strong>Seller video tip</strong>
                  <br />
                  {profile.accountOwner} has {profile.videos.length} YouTube
                  video(s). Add or edit links anytime under{" "}
                  <strong>Seller Profile → YouTube videos</strong>.
                </p>
              </div>
            </section>
          </div>

          {/* Seller Account YouTube Videos Hub on Dashboard */}
          <section className="seller-panel yt-dashboard-panel">
            <div className="panel-heading orders-heading">
              <div>
                <h3>
                  Seller YouTube Videos ({profile.videos.length}) ·{" "}
                  {profile.accountOwner}
                </h3>
                <p>
                  Videos published and managed by this seller account for{" "}
                  {profile.storeName}
                </p>
              </div>
              <button
                className="seller-primary"
                onClick={() => {
                  setPage("profile");
                  setProfileTab("YouTube videos");
                  setEditingVideoId(null);
                  setVideoTitle("");
                  setVideoUrl("");
                }}
              >
                <Plus size={14} /> Add YouTube Video
              </button>
            </div>

            {profile.videos.length === 0 ? (
              <div className="yt-empty-box">
                <Video size={26} />
                <h4>No YouTube videos yet</h4>
                <p>
                  Add a YouTube link for {profile.accountOwner} to showcase
                  products, reviews, or guides.
                </p>
                <button
                  className="seller-primary"
                  onClick={() => {
                    setPage("profile");
                    setProfileTab("YouTube videos");
                  }}
                >
                  <Plus size={14} /> Add First YouTube Link
                </button>
              </div>
            ) : (
              <div className="yt-dashboard-grid">
                <div className="yt-player-card">
                  {activeWatchVideo ? (
                    <>
                      <div className="yt-embed-frame">
                        <iframe
                          src={`https://www.youtube.com/embed/${activeWatchVideo.videoId}?rel=0&controls=1`}
                          title={activeWatchVideo.title}
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                        />
                      </div>
                      <div className="yt-player-meta">
                        <div>
                          <span className="yt-cat-tag">
                            {activeWatchVideo.category}
                          </span>
                          <h4>{activeWatchVideo.title}</h4>
                          <small>
                            Added {activeWatchVideo.createdAt} · ID:{" "}
                            {activeWatchVideo.videoId}
                          </small>
                        </div>
                        <div className="yt-card-actions">
                          <button
                            className="yt-icon-btn"
                            onClick={() => handleStartEditVideo(activeWatchVideo)}
                            title="Edit video"
                          >
                            <Edit3 size={14} /> Edit
                          </button>
                          <button
                            className="yt-icon-btn danger"
                            onClick={() => handleDeleteVideo(activeWatchVideo.id)}
                            title="Delete video"
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </div>
                    </>
                  ) : null}
                </div>

                <div className="yt-playlist-card">
                  <div className="yt-playlist-head">
                    <span>Seller Video List</span>
                    <button
                      onClick={() => {
                        setPage("profile");
                        setProfileTab("YouTube videos");
                      }}
                    >
                      Full CRUD Manager <ArrowRight size={13} />
                    </button>
                  </div>
                  <div className="yt-playlist-items">
                    {profile.videos.map((vid) => {
                      const isSelected = activeWatchVideo?.id === vid.id;
                      return (
                        <div
                          key={vid.id}
                          className={`yt-playlist-row ${
                            isSelected ? "active" : ""
                          }`}
                        >
                          <button
                            className="yt-select-video-btn"
                            onClick={() => setActiveWatchId(vid.id)}
                          >
                            <img
                              src={`https://img.youtube.com/vi/${vid.videoId}/mqdefault.jpg`}
                              alt={vid.title}
                              className="yt-thumb-mini"
                            />
                            <div className="yt-row-info">
                              <strong>
                                {vid.title}{" "}
                                {vid.featured && (
                                  <span className="yt-featured-pill">
                                    FEATURED
                                  </span>
                                )}
                              </strong>
                              <small>
                                {vid.category} · {vid.createdAt}
                              </small>
                            </div>
                          </button>
                          <div className="yt-row-controls">
                            <button
                              onClick={() => handleStartEditVideo(vid)}
                              aria-label={`Edit ${vid.title}`}
                              title="Edit"
                            >
                              <Edit3 size={14} />
                            </button>
                            <button
                              onClick={() => handleDeleteVideo(vid.id)}
                              aria-label={`Delete ${vid.title}`}
                              title="Delete"
                              className="danger-txt"
                            >
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            )}
          </section>

          <section
            className="seller-panel orders-panel"
            id="recent-orders-section"
          >
            <div className="panel-heading orders-heading">
              <div>
                <h3>Recent Orders</h3>
                <p>Stay on top of your latest customer purchases</p>
              </div>
              <div className="order-filter-pills">
                {(["All", "Processing", "Shipped", "Delivered"] as const).map(
                  (st) => (
                    <button
                      key={st}
                      className={
                        orderFilter === st
                          ? "order-filter-btn active"
                          : "order-filter-btn"
                      }
                      onClick={() => setOrderFilter(st)}
                    >
                      {st}
                    </button>
                  )
                )}
              </div>
            </div>
            <div className="orders-table-wrap">
              <table className="orders-table">
                <thead>
                  <tr>
                    <th>ORDER ID</th>
                    <th>CUSTOMER</th>
                    <th>PRODUCT</th>
                    <th>DATE</th>
                    <th>AMOUNT</th>
                    <th>STATUS</th>
                    <th />
                  </tr>
                </thead>
                <tbody>
                  {filteredOrders.map((o) => (
                    <tr key={o.id}>
                      <td className="order-id">{o.id}</td>
                      <td>{o.customer}</td>
                      <td>{o.item}</td>
                      <td>{o.date}</td>
                      <td className="order-amount">{money(o.amount)}</td>
                      <td>
                        <span className={`order-status ${o.status.toLowerCase()}`}>
                          {o.status}
                        </span>
                      </td>
                      <td>
                        <button
                          className="table-more"
                          onClick={() =>
                            notify(
                              `${o.id} · ${o.customer} (${o.status}) — ${money(
                                o.amount
                              )}`
                            )
                          }
                        >
                          <MoreHorizontal size={17} />
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <div className="seller-bottom-grid">
            <section className="seller-panel quick-actions">
              <h3>Quick Actions</h3>
              <button
                onClick={() => {
                  setPage("profile");
                  setProfileTab("YouTube videos");
                }}
              >
                <span>
                  <Youtube />
                </span>
                <div>
                  <strong>Add / Edit YouTube Video Links</strong>
                  <small>
                    Manage {profile.videos.length} video(s) for{" "}
                    {profile.accountOwner}
                  </small>
                </div>
                <ArrowRight />
              </button>
              <button
                onClick={() => {
                  setPage("profile");
                  setProfileTab("Store information");
                }}
              >
                <span>
                  <Edit3 />
                </span>
                <div>
                  <strong>Customize Seller Profile</strong>
                  <small>
                    Update {profile.storeName} banner, logo, tagline &amp; bio
                  </small>
                </div>
                <ArrowRight />
              </button>
              <button
                onClick={() => {
                  setPage("profile");
                  setProfileTab("Contact details");
                }}
              >
                <span>
                  <Truck />
                </span>
                <div>
                  <strong>Contact &amp; fulfillment details</strong>
                  <small>
                    {profile.city}, {profile.country} · {profile.email}
                  </small>
                </div>
                <ArrowRight />
              </button>
            </section>

            <section className="seller-panel checklist">
              <h3>Store Setup Checklist ({profileCompletion}%)</h3>
              <p>Complete these steps to build buyer confidence.</p>
              <div className="check-row done">
                <CheckCircle2 />
                <span>Seller account ({profile.accountOwner}) active</span>
                <b>Done</b>
              </div>
              <div
                className={
                  profile.videos.length > 0 ? "check-row done" : "check-row"
                }
              >
                {profile.videos.length > 0 ? <CheckCircle2 /> : <Clock3 />}
                <span>YouTube video showcase linked</span>
                {profile.videos.length > 0 ? (
                  <b>{profile.videos.length} linked</b>
                ) : (
                  <button
                    onClick={() => {
                      setPage("profile");
                      setProfileTab("YouTube videos");
                    }}
                  >
                    Add Link
                  </button>
                )}
              </div>
              <div className="check-row">
                <Clock3 />
                <span>Verify payout bank details</span>
                <button
                  onClick={() =>
                    notify("Payout verification will be connected in backend phase")
                  }
                >
                  Continue
                </button>
              </div>
              <div className="check-row">
                <Clock3 />
                <span>Preview public storefront</span>
                <button onClick={onReturnStore}>View Store</button>
              </div>
            </section>
          </div>
        </>
      ) : (
        <div className="profile-layout">
          <section className="seller-panel profile-editor">
            <div className="panel-heading">
              <div>
                <h3>
                  Seller Profile · {profile.accountOwner}
                </h3>
                <p>
                  Manage {profile.storeName} branding, contact channels, and your
                  own YouTube video links.
                </p>
              </div>
              <span className="profile-save-label">
                <CheckCircle2 size={14} />{" "}
                {hasUnsavedChanges ? "Unsaved edits" : "Synced & saved"}
              </span>
            </div>

            <div className="profile-tabs">
              {(
                [
                  "Store information",
                  "YouTube videos",
                  "Contact details",
                  "Social presence",
                ] as const
              ).map((t) => (
                <button
                  className={profileTab === t ? "active" : ""}
                  key={t}
                  onClick={() => setProfileTab(t)}
                >
                  {t === "YouTube videos"
                    ? `YouTube videos (${profile.videos.length})`
                    : t}
                </button>
              ))}
            </div>

            {profileTab === "Store information" ? (
              <>
                <div className="cover-upload">
                  {draft.coverImage ? (
                    <img
                      src={draft.coverImage}
                      alt="Store cover banner"
                      className="cover-preview-img"
                    />
                  ) : (
                    <div className="cover-placeholder">
                      <Camera size={22} />
                      <span>Store cover image</span>
                      <small>Recommended size: 1600 × 500 px</small>
                    </div>
                  )}
                  <label className="upload-overlay-btn">
                    <Camera size={14} /> Upload cover
                    <input
                      type="file"
                      accept="image/*"
                      hidden
                      onChange={(e) => handleImageUpload(e, "coverImage")}
                    />
                  </label>
                </div>

                <div className="store-avatar-row">
                  <div className="store-avatar">
                    {draft.logoImage ? (
                      <img
                        src={draft.logoImage}
                        alt="Store logo"
                        className="logo-preview-img"
                      />
                    ) : (
                      <Store size={27} />
                    )}
                    <label
                      className="avatar-upload-badge"
                      aria-label="Upload logo"
                    >
                      <Camera size={12} />
                      <input
                        type="file"
                        accept="image/*"
                        hidden
                        onChange={(e) => handleImageUpload(e, "logoImage")}
                      />
                    </label>
                  </div>
                  <div>
                    <strong>Store logo</strong>
                    <span>Square image, at least 400 × 400 px</span>
                  </div>
                </div>

                <div className="profile-form-grid">
                  <label>
                    Seller account name
                    <input
                      value={draft.accountOwner}
                      onChange={(e) =>
                        updateDraft("accountOwner", e.target.value)
                      }
                      placeholder="Seller account owner"
                    />
                  </label>
                  <label>
                    Store name
                    <input
                      value={draft.storeName}
                      onChange={(e) => updateDraft("storeName", e.target.value)}
                      placeholder="Your store name"
                    />
                  </label>
                  <label className="full-field">
                    Store tagline
                    <input
                      value={draft.tagline}
                      onChange={(e) => updateDraft("tagline", e.target.value)}
                      placeholder="A short brand statement"
                    />
                  </label>
                  <label className="full-field">
                    Store description
                    <textarea
                      value={draft.description}
                      onChange={(e) =>
                        updateDraft("description", e.target.value.slice(0, 500))
                      }
                      rows={4}
                    />
                    <small>{draft.description.length}/500 characters</small>
                  </label>
                  <label>
                    Country
                    <input
                      value={draft.country}
                      onChange={(e) => updateDraft("country", e.target.value)}
                    />
                  </label>
                  <label>
                    City
                    <input
                      value={draft.city}
                      onChange={(e) => updateDraft("city", e.target.value)}
                    />
                  </label>
                </div>
              </>
            ) : profileTab === "YouTube videos" ? (
              <div className="yt-crud-section">
                <form className="yt-crud-form" onSubmit={handleVideoSubmit}>
                  <div className="yt-form-header">
                    <div>
                      <h4>
                        {editingVideoId
                          ? "Edit YouTube Video"
                          : "Add New YouTube Video Link"}
                      </h4>
                      <p>
                        Seller Account: <strong>{profile.accountOwner}</strong> ·
                        Paste any YouTube watch, share, or shorts URL
                      </p>
                    </div>
                    {editingVideoId && (
                      <button
                        type="button"
                        className="seller-ghost"
                        onClick={() => {
                          setEditingVideoId(null);
                          setVideoTitle("");
                          setVideoUrl("");
                          setVideoFeatured(false);
                        }}
                      >
                        Cancel Edit
                      </button>
                    )}
                  </div>

                  <div className="profile-form-grid">
                    <label>
                      Video title
                      <input
                        value={videoTitle}
                        onChange={(e) => setVideoTitle(e.target.value)}
                        placeholder="e.g. Product Demo or Unboxing"
                      />
                    </label>
                    <label>
                      Category
                      <select
                        value={videoCategory}
                        onChange={(e) =>
                          setVideoCategory(e.target.value as VideoCategory)
                        }
                        className="yt-select-input"
                      >
                        {videoCategories.map((cat) => (
                          <option key={cat} value={cat}>
                            {cat}
                          </option>
                        ))}
                      </select>
                    </label>
                    <label className="full-field">
                      YouTube URL or Video ID
                      <input
                        value={videoUrl}
                        onChange={(e) => setVideoUrl(e.target.value)}
                        placeholder="https://www.youtube.com/watch?v=... or https://youtu.be/..."
                      />
                      <small>
                        {extractYouTubeId(videoUrl)
                          ? `Detected YouTube ID: ${extractYouTubeId(videoUrl)}`
                          : "Supports youtube.com/watch, youtu.be, youtube.com/shorts, and 11-char IDs"}
                      </small>
                    </label>
                  </div>

                  <div className="yt-form-bottom">
                    <label className="yt-checkbox-label">
                      <input
                        type="checkbox"
                        checked={videoFeatured}
                        onChange={(e) => setVideoFeatured(e.target.checked)}
                      />
                      <span>Feature this video on Storefront</span>
                    </label>
                    <button type="submit" className="seller-primary">
                      {editingVideoId ? (
                        <>
                          <Save size={14} /> Update Video Link
                        </>
                      ) : (
                        <>
                          <Plus size={14} /> Add Video Link
                        </>
                      )}
                    </button>
                  </div>
                </form>

                <div className="yt-crud-list">
                  <div className="yt-list-heading">
                    <span>
                      Saved Videos for {profile.accountOwner} (
                      {profile.videos.length})
                    </span>
                  </div>

                  {profile.videos.length === 0 ? (
                    <div className="yt-empty-box">
                      <Youtube size={24} />
                      <h4>No YouTube links added yet</h4>
                      <p>
                        Use the form above to add your first YouTube video link.
                      </p>
                    </div>
                  ) : (
                    profile.videos.map((vid) => (
                      <div key={vid.id} className="yt-manage-item">
                        <img
                          src={`https://img.youtube.com/vi/${vid.videoId}/mqdefault.jpg`}
                          alt={vid.title}
                          className="yt-manage-thumb"
                        />
                        <div className="yt-manage-details">
                          <div className="yt-manage-title-row">
                            <strong>{vid.title}</strong>
                            <span className="yt-cat-tag">{vid.category}</span>
                            {vid.featured && (
                              <span className="yt-featured-pill">FEATURED</span>
                            )}
                          </div>
                          <a
                            href={canonicalYouTubeUrl(vid.videoId)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="yt-raw-link"
                          >
                            {canonicalYouTubeUrl(vid.videoId)}{" "}
                            <ExternalLink size={11} />
                          </a>
                          <small>
                            ID: {vid.videoId} · Added {vid.createdAt}
                          </small>
                        </div>
                        <div className="yt-manage-actions">
                          {!vid.featured && (
                            <button
                              type="button"
                              className="yt-mini-action"
                              onClick={() => handleSetFeaturedVideo(vid.id)}
                            >
                              <Play size={12} /> Feature
                            </button>
                          )}
                          <button
                            type="button"
                            className="yt-mini-action"
                            onClick={() => handleStartEditVideo(vid)}
                          >
                            <Edit3 size={12} /> Edit
                          </button>
                          <button
                            type="button"
                            className="yt-mini-action danger"
                            onClick={() => handleDeleteVideo(vid.id)}
                          >
                            <Trash2 size={12} /> Delete
                          </button>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </div>
            ) : profileTab === "Contact details" ? (
              <div className="profile-form-grid contact-form">
                <label>
                  Business email
                  <input
                    value={draft.email}
                    onChange={(e) => updateDraft("email", e.target.value)}
                    type="email"
                  />
                </label>
                <label>
                  Business phone
                  <input
                    value={draft.phone}
                    onChange={(e) => updateDraft("phone", e.target.value)}
                  />
                </label>
                <label className="full-field">
                  Website URL
                  <input
                    value={draft.website}
                    onChange={(e) => updateDraft("website", e.target.value)}
                  />
                </label>
                <div className="profile-note">
                  <ShieldCheck size={17} />
                  <span>
                    Verified contact details help buyers reach {draft.storeName}{" "}
                    for order inquiries and support.
                  </span>
                </div>
              </div>
            ) : (
              <div className="profile-form-grid">
                <label>
                  Instagram
                  <input
                    value={draft.instagram}
                    onChange={(e) => updateDraft("instagram", e.target.value)}
                  />
                </label>
                <label>
                  Facebook page
                  <input
                    value={draft.facebook}
                    onChange={(e) => updateDraft("facebook", e.target.value)}
                    placeholder="https://facebook.com/yourstore"
                  />
                </label>
                <label className="full-field">
                  TikTok profile
                  <input
                    value={draft.tiktok}
                    onChange={(e) => updateDraft("tiktok", e.target.value)}
                    placeholder="https://tiktok.com/@yourstore"
                  />
                </label>
                <div className="profile-note">
                  <Globe size={17} />
                  <span>
                    Connect your social channels so shoppers can follow{" "}
                    {draft.storeName} across platforms.
                  </span>
                </div>
              </div>
            )}

            <div className="profile-form-footer">
              <button className="seller-ghost" onClick={handleCancelDraft}>
                <RotateCcw size={14} /> Cancel
              </button>
              <button className="seller-primary" onClick={handleSaveProfile}>
                <Save size={15} /> Save Changes
              </button>
            </div>
          </section>

          <aside className="profile-side">
            <section className="seller-panel store-preview">
              <div
                className="preview-cover"
                style={
                  draft.coverImage
                    ? {
                        backgroundImage: `url(${draft.coverImage})`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }
                    : undefined
                }
              />
              <div className="preview-avatar">
                {draft.logoImage ? (
                  <img
                    src={draft.logoImage}
                    alt="Preview logo"
                    className="logo-preview-img"
                  />
                ) : (
                  <Store />
                )}
              </div>
              <div className="preview-body">
                <span className="preview-label">
                  LIVE STORE PREVIEW · {profile.videos.length} VIDEO(S)
                </span>
                <h3>{draft.storeName || "Your Store Name"}</h3>
                <p>{draft.tagline || "Your store tagline appears here"}</p>
                <div className="preview-rating">
                  <Star size={14} fill="#f5b942" color="#f5b942" /> 4.9{" "}
                  <span>· {draft.accountOwner}</span>
                </div>
                <div className="preview-location">
                  <MapPin size={13} /> {draft.city || "City"},{" "}
                  {draft.country || "Country"}
                </div>
                <button onClick={onReturnStore}>
                  Open Storefront <ExternalLink size={13} />
                </button>
              </div>
            </section>

            <section className="seller-panel store-status-panel">
              <div className="panel-heading">
                <h3>Store Status</h3>
                <span className={draft.active ? "status-active" : "status-paused"}>
                  {draft.active ? "ACTIVE" : "PAUSED"}
                </span>
              </div>
              <p>
                {draft.active
                  ? `${draft.storeName} is visible to customers.`
                  : `${draft.storeName} is currently paused from public browsing.`}
              </p>
              <button
                className="status-toggle"
                onClick={() => {
                  const nextActive = !draft.active;
                  updateDraft("active", nextActive);
                  onUpdateProfile({ ...profile, active: nextActive });
                  notify(
                    nextActive ? "Store is now ACTIVE" : "Store has been PAUSED"
                  );
                }}
              >
                {draft.active ? "Pause store" : "Activate store"}
              </button>
            </section>

            <section className="seller-panel profile-tips">
              <h3>
                <Sparkles size={16} /> Seller YouTube Tips
              </h3>
              <p>
                Each seller account stores its own YouTube video links
                independently.
              </p>
              <div>
                <CheckCircle2 /> Paste standard watch, share, or shorts links
              </div>
              <div>
                <CheckCircle2 /> Mark your top demo video as Featured
              </div>
              <div>
                <CheckCircle2 /> Edit or delete links anytime with instant sync
              </div>
            </section>
          </aside>
        </div>
      )}
    </div>
  );
}

export default function App() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Products");
  const [cart, setCart] = useState<number[]>([]);
  const [wishlist, setWishlist] = useState<number[]>([]);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [sort, setSort] = useState("featured");
  const [notice, setNotice] = useState("");
  const [section, setSection] = useState<"marketplace" | "seller">("seller");
  const [sellerPage, setSellerPage] = useState<SellerPage>("dashboard");

  const [accounts, setAccounts] = useState<SellerProfileData[]>(loadSavedAccounts);
  const [activeAccountId, setActiveAccountId] = useState<string>(
    () => loadSavedAccounts()[0]?.accountId || "seller-aurexia"
  );

  const profile = useMemo(
    () =>
      accounts.find((a) => a.accountId === activeAccountId) || accounts[0],
    [accounts, activeAccountId]
  );

  const handleUpdateAccountProfile = (updated: SellerProfileData) => {
    setAccounts((prev) => {
      const next = prev.map((acc) =>
        acc.accountId === updated.accountId ? updated : acc
      );
      try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      } catch {
        // ignore storage errors
      }
      return next;
    });
  };

  const featuredStoreVideo = useMemo(
    () => profile.videos.find((v) => v.featured) || profile.videos[0] || null,
    [profile.videos]
  );

  const filteredProducts = useMemo(() => {
    let result = products.filter(
      (p) =>
        (category === "All Products" || p.category === category) &&
        (p.name.toLowerCase().includes(search.toLowerCase()) ||
          p.category.toLowerCase().includes(search.toLowerCase()))
    );
    if (sort === "low") result = [...result].sort((a, b) => a.price - b.price);
    if (sort === "high") result = [...result].sort((a, b) => b.price - a.price);
    if (sort === "rating")
      result = [...result].sort((a, b) => b.rating - a.rating);
    return result;
  }, [category, search, sort]);

  const notify = (message: string) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2800);
  };

  const addToCart = (id: number) => {
    setCart((old) => [...old, id]);
    notify("Product added to your cart");
  };

  const toggleWishlist = (id: number) =>
    setWishlist((old) =>
      old.includes(id) ? old.filter((x) => x !== id) : [...old, id]
    );

  const returnToStore = () => {
    setSection("marketplace");
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div className="app-shell">
      <div className="announcement">
        <Sparkles size={14} />
        <span>
          <strong>{profile.storeName}</strong> ({profile.accountOwner}) ·{" "}
          {profile.videos.length} Seller YouTube Video(s)
        </span>
      </div>

      <header className="main-header">
        <div className="header-inner">
          <button
            className="mobile-menu"
            onClick={() => setMobileMenu(!mobileMenu)}
            aria-label="Toggle navigation"
          >
            {mobileMenu ? <X /> : <Menu />}
          </button>
          <button
            className="brand brand-button"
            onClick={() => {
              setSection("seller");
              setSellerPage("dashboard");
            }}
          >
            AUREXIA<span>.</span>
          </button>
          <div className="search-container">
            <Search size={19} />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search products, brands and more..."
            />
            <button
              className="search-button"
              onClick={() => {
                setSection("marketplace");
                document
                  .getElementById("products")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Search
            </button>
          </div>
          <div className="header-actions">
            <button
              className="header-action"
              onClick={() => {
                setSection("seller");
                setSellerPage("profile");
              }}
            >
              <Store size={19} />
              <span>{profile.storeName}</span>
            </button>
            <button
              className="icon-action"
              onClick={() => {
                setSection("seller");
                setSellerPage("dashboard");
              }}
            >
              <UserRound size={21} />
              <span className="action-label">Seller</span>
            </button>
            <button
              className="icon-action"
              onClick={() =>
                notify(`You have ${wishlist.length} saved products`)
              }
            >
              <Heart size={21} />
              <span className="action-label">Wishlist</span>
              {wishlist.length > 0 && (
                <span className="count-badge">{wishlist.length}</span>
              )}
            </button>
            <button
              className="icon-action"
              onClick={() =>
                notify(`Your cart contains ${cart.length} item(s)`)
              }
            >
              <ShoppingCart size={21} />
              <span className="action-label">Cart</span>
              {cart.length > 0 && (
                <span className="count-badge">{cart.length}</span>
              )}
            </button>
          </div>
        </div>

        <nav className={`category-nav ${mobileMenu ? "mobile-open" : ""}`}>
          <div className="category-nav-inner">
            <button
              className={
                section === "seller" && sellerPage === "dashboard"
                  ? "nav-category active"
                  : "nav-category"
              }
              onClick={() => {
                setSection("seller");
                setSellerPage("dashboard");
                setMobileMenu(false);
              }}
            >
              Seller Dashboard
            </button>
            <button
              className={
                section === "seller" && sellerPage === "profile"
                  ? "nav-category active"
                  : "nav-category"
              }
              onClick={() => {
                setSection("seller");
                setSellerPage("profile");
                setMobileMenu(false);
              }}
            >
              Seller Profile
            </button>
            {categories.map((item) => (
              <button
                key={item}
                className={
                  section === "marketplace" && category === item
                    ? "nav-category active"
                    : "nav-category"
                }
                onClick={() => {
                  setCategory(item);
                  setSection("marketplace");
                  setMobileMenu(false);
                }}
              >
                {item}
              </button>
            ))}
            <button
              className="nav-category special"
              onClick={() => {
                setSort("low");
                setSection("marketplace");
                document
                  .getElementById("products")
                  ?.scrollIntoView({ behavior: "smooth" });
              }}
            >
              Global Deals <Zap size={14} />
            </button>
            <button
              className="nav-category seller-entry"
              onClick={() => {
                setSection("marketplace");
                setMobileMenu(false);
              }}
            >
              <Globe2 size={14} /> Storefront
            </button>
          </div>
        </nav>
      </header>

      {section === "seller" ? (
        <SellerCenter
          page={sellerPage}
          setPage={setSellerPage}
          accounts={accounts}
          activeAccountId={activeAccountId}
          onSelectAccount={setActiveAccountId}
          profile={profile}
          onUpdateProfile={handleUpdateAccountProfile}
          onReturnStore={returnToStore}
          notify={notify}
        />
      ) : (
        <main>
          <section className="hero-section">
            <div className="hero-background">
              <div className="hero-content">
                <div className="hero-eyebrow">
                  <Sparkles size={14} /> {profile.storeName.toUpperCase()}
                </div>
                <h1>
                  Discover More.
                  <br />
                  <span>Experience Better.</span>
                </h1>
                <p>{profile.description}</p>
                <button
                  className="primary-button"
                  onClick={() =>
                    document
                      .getElementById("products")
                      ?.scrollIntoView({ behavior: "smooth" })
                  }
                >
                  Explore Store <ArrowRight size={17} />
                </button>
                <div className="hero-stats">
                  <div>
                    <strong>{profile.active ? "Live" : "Paused"}</strong>
                    <span>Store Status</span>
                  </div>
                  <div>
                    <strong>{profile.videos.length} Videos</strong>
                    <span>Seller YouTube</span>
                  </div>
                  <div>
                    <strong>
                      {profile.city}, {profile.country}
                    </strong>
                    <span>Location</span>
                  </div>
                </div>
              </div>
              <div className="hero-visual">
                <img
                  src={
                    profile.coverImage ||
                    "https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=1200"
                  }
                  alt={profile.storeName}
                />
                <div className="floating-card">
                  <Youtube size={18} />
                  <div>
                    <strong>
                      {featuredStoreVideo
                        ? featuredStoreVideo.title
                        : profile.storeName}
                    </strong>
                    <span>{profile.tagline}</span>
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="benefits">
            <div className="benefit">
              <Globe2 />
              <div>
                <strong>Global Selection</strong>
                <span>Products from around the world</span>
              </div>
            </div>
            <div className="benefit">
              <ShieldCheck />
              <div>
                <strong>Secure Shopping</strong>
                <span>Protected shopping experience</span>
              </div>
            </div>
            <div className="benefit">
              <PackageCheck />
              <div>
                <strong>Order Tracking</strong>
                <span>Follow your purchases</span>
              </div>
            </div>
            <div className="benefit">
              <Headphones />
              <div>
                <strong>Customer Support</strong>
                <span>{profile.email}</span>
              </div>
            </div>
          </section>

          <section className="products-section" id="products">
            <div className="section-heading">
              <div>
                <div className="section-eyebrow">DISCOVER THE COLLECTION</div>
                <h2>Explore Products</h2>
                <p>Handpicked products from {profile.storeName}.</p>
              </div>
              <div className="product-controls">
                <SlidersHorizontal size={17} />
                <select
                  value={sort}
                  onChange={(e) => setSort(e.target.value)}
                  aria-label="Sort products"
                >
                  <option value="featured">Featured</option>
                  <option value="low">Price: Low to High</option>
                  <option value="high">Price: High to Low</option>
                  <option value="rating">Top Rated</option>
                </select>
              </div>
            </div>

            <div className="product-category-pills">
              {categories.map((item) => (
                <button
                  key={item}
                  className={
                    category === item
                      ? "category-pill selected"
                      : "category-pill"
                  }
                  onClick={() => setCategory(item)}
                >
                  {item}
                </button>
              ))}
            </div>

            <div className="products-grid">
              {filteredProducts.map((p, i) => (
                <motion.article
                  className="product-card"
                  key={p.id}
                  initial={{ opacity: 0, y: 18 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: i * 0.04 }}
                >
                  <div className="product-image">
                    <img src={p.image} alt={p.name} loading="lazy" />
                    {p.badge && (
                      <span className="product-badge">{p.badge}</span>
                    )}
                    <button
                      className={`wishlist-button ${
                        wishlist.includes(p.id) ? "wishlisted" : ""
                      }`}
                      onClick={() => toggleWishlist(p.id)}
                      aria-label="Toggle wishlist"
                    >
                      <Heart
                        size={18}
                        fill={wishlist.includes(p.id) ? "currentColor" : "none"}
                      />
                    </button>
                  </div>
                  <div className="product-information">
                    <span className="product-category">{p.category}</span>
                    <h3>{p.name}</h3>
                    <div className="product-rating">
                      <Star size={14} fill="#f5b942" color="#f5b942" />
                      <strong>{p.rating}</strong>
                      <span>({p.reviews.toLocaleString()})</span>
                    </div>
                    <div className="product-bottom">
                      <div className="product-price">
                        <strong>{money(p.price)}</strong>
                        {p.oldPrice && <del>{money(p.oldPrice)}</del>}
                      </div>
                      <button
                        className="add-cart-button"
                        onClick={() => addToCart(p.id)}
                      >
                        <ShoppingCart size={14} /> Add
                      </button>
                    </div>
                  </div>
                </motion.article>
              ))}
            </div>

            {filteredProducts.length === 0 && (
              <div className="empty-state">
                <Search size={28} />
                <h3>No products found</h3>
                <p>Try another search or category.</p>
                <button
                  onClick={() => {
                    setSearch("");
                    setCategory("All Products");
                  }}
                >
                  Clear filters
                </button>
              </div>
            )}

            <div className="view-all-container">
              <button
                className="outline-button"
                onClick={() => {
                  setCategory("All Products");
                  setSearch("");
                }}
              >
                Explore all products <ArrowRight size={15} />
              </button>
            </div>
          </section>

          <section className="seller-banner">
            <div>
              <span>GROW WITH AUREXIA</span>
              <h2>Manage {profile.storeName} &amp; seller YouTube videos.</h2>
              <p>
                Switch to Seller Center to add, edit, or delete YouTube links
                for {profile.accountOwner}.
              </p>
            </div>
            <button
              className="seller-button"
              onClick={() => {
                setSection("seller");
                setSellerPage("dashboard");
              }}
            >
              Open Seller Dashboard <ArrowRight size={16} />
            </button>
          </section>

          <footer className="footer">
            <div className="footer-top">
              <div className="footer-brand">
                <a href="#" className="brand">
                  AUREXIA<span>.</span>
                </a>
                <p>{profile.description}</p>
              </div>
              <div className="footer-column">
                <h4>Marketplace</h4>
                <a href="#products">All Products</a>
                <a href="#products">Featured</a>
                <a href="#products">Global Deals</a>
              </div>
              <div className="footer-column">
                <h4>For Sellers</h4>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    setSection("seller");
                    setSellerPage("dashboard");
                  }}
                >
                  Seller Dashboard
                </a>
                <a
                  href="#"
                  onClick={(e) => {
                    e.preventDefault();
                    setSection("seller");
                    setSellerPage("profile");
                  }}
                >
                  Seller Profile &amp; Videos
                </a>
              </div>
              <div className="footer-column">
                <h4>Support</h4>
                <a href={`mailto:${profile.email}`}>{profile.email}</a>
                <a href="#products">
                  {profile.city}, {profile.country}
                </a>
                <a href="#">Privacy &amp; Terms</a>
              </div>
            </div>
            <div className="footer-bottom">
              <span>© 2026 AUREXIA Marketplace. All rights reserved.</span>
              <span>
                {profile.storeName} · {profile.accountOwner}
              </span>
            </div>
          </footer>
        </main>
      )}

      {notice && (
        <motion.div
          className="toast"
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <span>{notice}</span>
          <button onClick={() => setNotice("")} aria-label="Close notice">
            <X size={15} />
          </button>
        </motion.div>
      )}
    </div>
  );
}