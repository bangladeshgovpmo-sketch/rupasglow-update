import { STORE_CONFIG } from '../data/catalog';
import { BagItem, DeliveryZone, OrderDraft, ProductItem } from '../types/store';

export function formatBdt(amount: number): string {
  return `${STORE_CONFIG.currencySymbol} ${amount.toLocaleString('en-BD')}`;
}

export function calculateDeliveryFee(
  subtotalBdt: number,
  zone: DeliveryZone
): number {
  if (subtotalBdt <= 0) return 0;
  if (subtotalBdt >= STORE_CONFIG.freeDeliveryThresholdBdt) return 0;
  return STORE_CONFIG.deliveryFees[zone];
}

export function buildWhatsAppProductUrl(
  product: ProductItem,
  brandName: string = STORE_CONFIG.brandName
): string {
  const lines = [
    `আসসালামু আলাইকুম ${brandName}, আমি নিচের প্রোডাক্টটি অর্ডার করতে চাই:`,
    `• প্রোডাক্ট: ${product.name} (${product.volumeOrWeight})`,
    `• মূল্য: ${formatBdt(product.priceBdt)}`,
    `দয়া করে ডেলিভারি সম্পর্কে জানান।`,
  ];
  const encoded = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${STORE_CONFIG.whatsappPhone}?text=${encoded}`;
}

export function buildWhatsAppOrderUrl(params: {
  items: BagItem[];
  customer: OrderDraft;
  subtotalBdt: number;
  deliveryFeeBdt: number;
  totalBdt: number;
  brandName?: string;
}): string {
  const {
    items,
    customer,
    subtotalBdt,
    deliveryFeeBdt,
    totalBdt,
    brandName = STORE_CONFIG.brandName,
  } = params;
  const zoneLabel =
    customer.deliveryZone === 'inside_dhaka'
      ? 'ঢাকার ভেতরে'
      : 'ঢাকার বাইরে';

  const itemLines = items.map(
    (entry) =>
      `• ${entry.product.name} (${entry.product.volumeOrWeight}) × ${entry.qty} = ${formatBdt(
        entry.product.priceBdt * entry.qty
      )}`
  );

  const lines = [
    `নতুন অর্ডার — ${brandName}`,
    ``,
    `অর্ডারকৃত আইটেম:`,
    ...itemLines,
    ``,
    `সাবটোটাল: ${formatBdt(subtotalBdt)}`,
    `ডেলিভারি চার্জ (${zoneLabel}): ${
      deliveryFeeBdt === 0 ? 'ফ্রি' : formatBdt(deliveryFeeBdt)
    }`,
    `সর্বমোট (ক্যাশ অন ডেলিভারি): ${formatBdt(totalBdt)}`,
    ``,
    `কাস্টমারের তথ্য:`,
    `নাম: ${customer.customerName.trim() || 'উল্লেখ করা হয়নি'}`,
    `ফোন: ${customer.phone.trim() || 'উল্লেখ করা হয়নি'}`,
    `ঠিকানা: ${customer.address.trim() || 'উল্লেখ করা হয়নি'}`,
    ...(customer.notes?.trim() ? [`নোট: ${customer.notes.trim()}`] : []),
  ];

  const encoded = encodeURIComponent(lines.join('\n'));
  return `https://wa.me/${STORE_CONFIG.whatsappPhone}?text=${encoded}`;
}
