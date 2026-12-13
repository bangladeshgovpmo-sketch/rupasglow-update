import { Product } from '../types/store';

import handMehndiImg from '../assets/images/product_hand_mehndi_1797179136275.jpg';
import nailMehndiImg from '../assets/images/product_nail_mehndi_1797179147207.jpg';
import multaniMittiImg from '../assets/images/product_multani_mitti_1797179108591.jpg';
import rawTurmericImg from '../assets/images/product_raw_turmeric_1797179123016.jpg';
import beetrootPowderImg from '../assets/images/product_beetroot_1797179157222.jpg';
import facePackImg from '../assets/images/product_face_pack_1797179166368.jpg';
import redSandalwoodImg from '../assets/images/product_red_sandalwood_1797179175288.jpg';
import rosePowderImg from '../assets/images/product_rose_powder_1797179184781.jpg';
import hairOilImg from '../assets/images/product_hair_oil_1797179197946.jpg';
import hairPackImg from '../assets/images/product_hair_pack_1797179207294.jpg';
import hairTonerImg from '../assets/images/product_hair_toner_1797179217905.jpg';
import hairLongCapsuleImg from '../assets/images/product_hair_long_capsule_1797179598587.jpg';
import scalpMassagerImg from '../assets/images/product_scalp_massager_1797179229565.jpg';
import oilApplicatorImg from '../assets/images/product_oil_applicator_1797179608836.jpg';
import facialBrushImg from '../assets/images/product_facial_brush_1797179618372.jpg';
import sakuraMudMaskImg from '../assets/images/product_sakura_mud_mask_1797179628560.jpg';
import matchaMudMaskImg from '../assets/images/product_matcha_mud_mask_1797179638561.jpg';
import rosemaryImg from '../assets/images/product_rosemary_1797179648782.jpg';
import flaxseedImg from '../assets/images/product_flaxseed_1797179660422.jpg';
import fenugreekImg from '../assets/images/product_fenugreek_1797179670733.jpg';
import blackSeedImg from '../assets/images/product_black_seed_1797179682448.jpg';
import whiteSesameImg from '../assets/images/product_white_sesame_1797179694401.jpg';
import wholeAmlaImg from '../assets/images/product_whole_amla_1797179706144.jpg';
import sprayBottleImg from '../assets/images/product_spray_bottle_1797179717635.jpg';

import {
  CategoryMeta,
  OrderStatus,
  OrderSubmission,
  ProductItem,
  StoreConfig,
  StoreRepository,
} from '../types/store';

export const ADMIN_PRODUCTS_STORAGE_KEY = 'organic_store_products_v7';
export const ADMIN_BRAND_STORAGE_KEY = 'organic_store_brand_v1';
export const ADMIN_ORDERS_STORAGE_KEY = 'aranya_orders';

export const STORE_CONFIG: StoreConfig = {
  brandName: 'অরণ্য বোটানিক্যালস',
  brandShort: 'অরণ্য',
  tagline: 'বাংলাদেশের আবহাওয়া ও চুলের ধরন অনুযায়ী তৈরি খাঁটি অর্গানিক যত্ন।',
  currencySymbol: '৳',
  whatsappPhone: '8801975094131',
  deliveryFees: {
    inside_dhaka: 70,
    outside_dhaka: 120,
  },
  freeDeliveryThresholdBdt: 1200,
};

export const HERO_MEDIA = {
  collectionImage: handMehndiImg,
  rawBotanicalImage: rosemaryImg,
  infusedExtractImage: hairOilImg,
  bentoTonerImage: hairTonerImg,
  bentoToolsImage: scalpMassagerImg,
};

export const CATEGORIES: CategoryMeta[] = [
  {
    id: 'all',
    label: 'সব প্রোডাক্ট',
    description: 'চুল ও ত্বকের পরিপূর্ণ অর্গানিক যত্ন ও ভেষজ সম্ভার।',
  },
  {
    id: 'hair',
    label: 'হেয়ার কেয়ার',
    description: 'হেয়ার অয়েল, প্যাক, টোনার ও ক্যাপসুল।',
  },
  {
    id: 'skin',
    label: 'স্কিন কেয়ার',
    description: 'মেহেদি, মুলতানি মাটি, ফেস প্যাক ও ম্যাড মাস্ক।',
  },
  {
    id: 'raw-herbs',
    label: 'কাঁচা ও শুকনো ভেষজ',
    description: 'কাঁচা হলুদ, বিট রুট, রোজমেরি, মেথি ও তিসি।',
  },
  {
    id: 'tools',
    label: 'টুলস ও এক্সেসরিজ',
    description: 'স্ক্যাল্প ম্যাসাজার, অ্যাপলিকেটার, ব্রাশ ও স্প্রে বোতল।',
  },
  {
    id: 'combos',
    label: 'কম্বো অফার',
    description: 'সাশ্রয়ী মূল্যে সম্পূর্ণ রুটিন ও বান্ডেল প্যাক।',
  },
];

export const NEW_PRODUCTS: Product[] = [
  { id: "prod-01", name: "হাতের মেহেদি", price: 280, category: "skin", image: handMehndiImg, inStock: true, description: "খাঁটি প্রাকৃতিক উপাদানে তৈরি হাতের ভেষজ মেহেদি প্যাক।" },
  { id: "prod-02", name: "নখের মেহেদী", price: 220, category: "skin", image: nailMehndiImg, inStock: true, description: "নখে সুন্দর লাল ও প্রাকৃতিক রঙ আনতে খাঁটি মেহদি পেস্ট।" },
  { id: "prod-03", name: "মুলতানি মাটি", price: 250, category: "skin", image: multaniMittiImg, inStock: true, description: "ত্বকের অতিরিক্ত তেল ও ময়লা পরিষ্কার করে ডিপ ক্লিনজিং।" },
  { id: "prod-04", name: "কাঁচা হলুদ", price: 290, category: "raw-herbs", image: rawTurmericImg, inStock: true, description: "ত্বকের উজ্জ্বলতা ও অ্যান্টিসেপটিক যত্নে খাঁটি হলুদ গুঁড়ো।" },
  { id: "prod-05", name: "বিট রুট", price: 320, category: "raw-herbs", image: beetrootPowderImg, inStock: true, description: "প্রাকৃতিক গোলাপি আভা ও ঠোঁট-ত্বকের সতেজতার জন্য বিট রুট পাউডার।" },
  { id: "prod-06", name: "ফেস প্যাক", price: 350, category: "skin", image: facePackImg, inStock: true, description: "ত্বকের কালচে ভাব দূর করে গ্লোয়িং ও সফট রাখতে স্পেশাল ফেস প্যাক।" },
  { id: "prod-07", name: "লাল চন্দন", price: 480, category: "skin", image: redSandalwoodImg, inStock: true, description: "ব্রণ ও রোদে পোড়া দাগ দূর করতে প্রিমিয়াম লাল চন্দন গুঁড়ো।" },
  { id: "prod-08", name: "গোলাপ গুড়া", price: 310, category: "skin", image: rosePowderImg, inStock: true, description: "ত্বককে ঠান্ডা ও সতেজ রাখতে খাঁটি গোলাপ পাপড়ির গুঁড়ো।" },
  { id: "prod-09", name: "হেয়ার অয়েল", price: 380, category: "hair", image: hairOilImg, inStock: true, description: "চুল পড়া রোধ ও দ্রুত চুল বাড়াতে কোল্ড-ইনফিউজড হেয়ার অয়েল।" },
  { id: "prod-10", name: "হেয়ার প্যাক", price: 340, category: "hair", image: hairPackImg, inStock: true, description: "রুক্ষ চুল সিল্কি ও মজবুত করতে ভেষজ হেয়ার প্যাক।" },
  { id: "prod-11", name: "হেয়ার টোনার", price: 290, category: "hair", image: hairTonerImg, inStock: true, description: "স্ক্যাল্পের ফলিকল সতেজ রাখতে রোজমেরি হেয়ার টোনার।" },
  { id: "prod-12", name: "হেয়ার লং ক্যাপসুল", price: 450, category: "hair", image: hairLongCapsuleImg, inStock: true, description: "চুলের গোড়া ভেতর থেকে মজবুত ও লম্বা করতে পুষ্টিকর ক্যাপসুল।" },
  { id: "prod-13", name: "স্ক্যাল্প ম্যাসাজার", price: 280, category: "tools", image: scalpMassagerImg, inStock: true, description: "তৈল বা শ্যাম্পুর সময় রক্ত সঞ্চালন বাড়াতে সফট সিলিকন ম্যাসাজার।" },
  { id: "prod-14", name: "অয়েল অ্যাপলিকেটার", price: 260, category: "tools", image: oilApplicatorImg, inStock: true, description: "সহজে ও সমানভাবে চুলে তেল লাগানোর সুবিধাজনক অ্যাপলিকেটার বোতল।" },
  { id: "prod-15", name: "ফেশিয়াল ব্রাশ", price: 220, category: "tools", image: facialBrushImg, inStock: true, description: "ফেস প্যাক বা উবতান মুখে লাগানোর সুদৃশ্য ব্রাশ।" },
  { id: "prod-16", name: "সাকুরা ম্যাড মাস্ক", price: 420, category: "skin", image: sakuraMudMaskImg, inStock: true, description: "জাপানি সাকুরা এক্সট্র্যাক্ট সমৃদ্ধ গ্লোয়িং ফেস মাস্ক।" },
  { id: "prod-17", name: "মাচা ম্যাড মাস্ক", price: 420, category: "skin", image: matchaMudMaskImg, inStock: true, description: "গ্রিন টি মাচা এক্সট্র্যাক্টযুক্ত ডিটক্সিফাইং ফেস মাস্ক।" },
  { id: "prod-18", name: "রোজমেরি", price: 270, category: "raw-herbs", image: rosemaryImg, inStock: true, description: "ছায়ায় শুকানো খাঁটি ও সুগন্ধি রোজমেরি পাতা।" },
  { id: "prod-19", name: "তিসি", price: 240, category: "raw-herbs", image: flaxseedImg, inStock: true, description: "হেয়ার জেল ও ওমেগা-৩ পুষ্টির জন্য প্রাকৃতিক তিসি বীজ।" },
  { id: "prod-20", name: "মেথি", price: 230, category: "raw-herbs", image: fenugreekImg, inStock: true, description: "খুশকি দূর করতে ও চুল ঘন করতে খাঁটি মেথি দানা।" },
  { id: "prod-21", name: "কালো জিরা", price: 260, category: "raw-herbs", image: blackSeedImg, inStock: true, description: "চুলের পুষ্টি ও সামগ্রিক স্বাস্থ্যের জন্য খাঁটি কালোজিরা।" },
  { id: "prod-22", name: "সাদা তিল", price: 250, category: "raw-herbs", image: whiteSesameImg, inStock: true, description: "ভেষজ তেল তৈরিতে ও পুষ্টির জন্য সাদা তিল।" },
  { id: "prod-23", name: "আমলকি আস্ত", price: 280, category: "raw-herbs", image: wholeAmlaImg, inStock: true, description: "ভিটামিন সি ভরপুর আস্ত শুকনো আমলকি।" },
  { id: "prod-24", name: "স্প্রে বোতল", price: 210, category: "tools", image: sprayBottleImg, inStock: true, description: "হেয়ার টোনার বা গোলাপজল স্প্রে করার জন্য ফাইন মিস্ট বোতল।" },
];

export const INITIAL_PRODUCTS: ProductItem[] = NEW_PRODUCTS.map((p, idx) => ({
  id: p.id,
  sku: `AB-${201 + idx}`,
  name: p.name,
  category: p.category as any,
  priceBdt: p.price > 0 ? p.price : 300,
  compareAtBdt: p.price > 0 ? Math.round(p.price * 1.15) : 350,
  volumeOrWeight: p.category === 'tools' ? '১টি পিস' : p.category === 'raw-herbs' ? '১০০ গ্রাম' : '১০০ মি.লি. / গ্রাম',
  benefitNote: p.description || '১০০% প্রাকৃতিক ও ভেষজ অর্গানিক উপাদান।',
  keyIngredients: 'প্রাকৃতিক ভেষজ নির্যাস ও অর্গানিক উপাদান',
  imageUrl: p.image,
  imageAlt: p.name,
  inStock: p.inStock ?? true,
  featured: idx < 6,
}));

export const localStoreRepository: StoreRepository = {
  async getProducts() {
    try {
      ['organic_store_products_v1', 'organic_store_products_v2', 'organic_store_products_v3', 'organic_store_products_v4', 'organic_store_products_v5', 'organic_store_products_v6'].forEach(k => {
        window.localStorage.removeItem(k);
      });
      const raw = window.localStorage.getItem(ADMIN_PRODUCTS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch {
      // ignore
    }
    return INITIAL_PRODUCTS;
  },

  async saveProducts(products: ProductItem[]) {
    try {
      window.localStorage.setItem(
        ADMIN_PRODUCTS_STORAGE_KEY,
        JSON.stringify(products)
      );
    } catch {
      // ignore
    }
  },

  async resetProducts() {
    try {
      ['organic_store_products_v1', 'organic_store_products_v2', 'organic_store_products_v3', 'organic_store_products_v4', 'organic_store_products_v5', 'organic_store_products_v6', ADMIN_PRODUCTS_STORAGE_KEY].forEach(k => {
        window.localStorage.removeItem(k);
      });
    } catch {
      // ignore
    }
    return INITIAL_PRODUCTS;
  },

  async getBrandName() {
    try {
      const saved = window.localStorage.getItem(ADMIN_BRAND_STORAGE_KEY);
      if (saved && saved.trim()) return saved.trim();
    } catch {
      // ignore
    }
    return STORE_CONFIG.brandName;
  },

  async saveBrandName(name: string) {
    try {
      const clean = name.trim() || STORE_CONFIG.brandName;
      window.localStorage.setItem(ADMIN_BRAND_STORAGE_KEY, clean);
    } catch {
      // ignore
    }
  },

  async getOrders() {
    try {
      const raw = window.localStorage.getItem(ADMIN_ORDERS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore
    }
    return [];
  },

  async submitOrder(order: OrderSubmission) {
    try {
      const existingRaw = window.localStorage.getItem(ADMIN_ORDERS_STORAGE_KEY);
      const existing: OrderSubmission[] = existingRaw
        ? JSON.parse(existingRaw)
        : [];
      existing.unshift({ ...order, status: order.status ?? 'pending' });
      window.localStorage.setItem(
        ADMIN_ORDERS_STORAGE_KEY,
        JSON.stringify(existing.slice(0, 50))
      );
    } catch {
      // ignore
    }
    return { ok: true, orderNumber: order.orderNumber };
  },

  async updateOrderStatus(orderNumber: string, status: OrderStatus) {
    try {
      const raw = window.localStorage.getItem(ADMIN_ORDERS_STORAGE_KEY);
      const existing: OrderSubmission[] = raw ? JSON.parse(raw) : [];
      const updated = existing.map((o) =>
        o.orderNumber === orderNumber ? { ...o, status } : o
      );
      window.localStorage.setItem(
        ADMIN_ORDERS_STORAGE_KEY,
        JSON.stringify(updated)
      );
    } catch {
      // ignore
    }
  },
};
