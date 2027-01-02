import type { Words } from './types';

const w = (en: string, bn: string): Words => ({ en, bn });

export const status: Record<string, Words> = {
  new: w('New', 'নতুন'), confirmed: w('Confirmed', 'নিশ্চিত'), packed: w('Packed', 'প্যাক করা'), shipped: w('Shipped', 'পাঠানো'), delivered: w('Delivered', 'পৌঁছেছে'),
  cancelled: w('Cancelled', 'বাতিল'), refused: w('Refused', 'ফেরত এসেছে'), completed: w('Sold', 'বিক্রি হয়েছে'),
};
export const method: Record<string, Words> = {
  cash: w('Cash', 'নগদ টাকা'), bkash: w('bKash', 'বিকাশ'), nagad: w('Nagad', 'নগদ অ্যাপ'), card: w('Card', 'কার্ড'), bank: w('Bank', 'ব্যাংক'), points: w('Points', 'পয়েন্ট'), exchange: w('Exchange', 'বদল'),
};
export const mailKind: Record<string, Words> = {
  received: w('Order received', 'অর্ডার পেয়েছি'), shipped: w('Order sent, with tracking number', 'অর্ডার পাঠানো হয়েছে, ট্র্যাকিং নম্বরসহ'), delivered: w('Order delivered, with points', 'অর্ডার পৌঁছেছে, পয়েন্টসহ'), cancelled: w('Order cancelled', 'অর্ডার বাতিল হয়েছে'), returned: w('Return taken', 'কাপড় ফেরত নেওয়া হয়েছে'),
  'new-order': w('New order on the website', 'ওয়েবসাইটে নতুন অর্ডার'), refused: w('Customer did not take the parcel', 'ক্রেতা কাপড় নেয়নি'), daily: w("The day's numbers", 'প্রতিদিনের হিসাব'),
};
export const mailError: Record<string, Words> = {
  ADDRESS: w('The address does not exist', 'এই ঠিকানা ঠিক নয়'), LOGIN: w('Gmail refused the App Password', 'Gmail App Password নেয়নি'), GMAIL: w('Gmail did not take it', 'Gmail মেইলটা নেয়নি'), CONNECTION: w('No connection', 'ইন্টারনেট সংযোগ নেই'),
};
export const pointKind: Record<string, Words> = {
  earn: w('From a purchase', 'কেনা থেকে'), bonus: w('Monthly bonus', 'মাসের বোনাস'), spend: w('Used', 'খরচ'), back: w('Given back', 'ফেরত পেয়েছে'), lost: w('Taken off for a return', 'কাপড় ফেরতে বাদ'), 'bonus-lost': w('Bonus taken off', 'বোনাস বাদ'),
};
export const source: Record<string, Words> = { facebook: w('Facebook', 'ফেসবুক'), whatsapp: w('WhatsApp', 'WhatsApp'), phone: w('Phone call', 'ফোন'), other: w('Other', 'অন্য') };
/** What the owner can switch on for one person; the same list as GRANTABLE in the backend. */
export const rights: Record<string, Words> = {
  'pos.sell': w('Sell in the POS', 'POS-এ বিক্রি'), 'pos.return': w('Take returns in the shop', 'দোকানে ফেরত নেওয়া'), 'pos.discount.unlimited': w('Any discount in the POS', 'POS-এ যত খুশি ছাড়'), 'due.give': w('Sell on credit', 'বাকিতে বিক্রি'),
  'customer.view': w('See customers, collect credit', 'কাস্টমার দেখা, বাকি তোলা'), 'customer.manage': w('Change and block customers', 'কাস্টমার বদলানো ও ব্লক'),
  'order.manage': w('Online orders and couriers', 'অনলাইন অর্ডার ও কুরিয়ার'), 'catalog.manage': w('Products and categories', 'পণ্য ও ক্যাটাগরি'), 'stock.manage': w('Stock', 'স্টক'), 'purchase.manage': w('Buying and suppliers', 'মাল কেনা ও সাপ্লায়ার'),
  'offer.manage': w('Offers and coupons', 'অফার ও কুপন'), 'review.manage': w('Reviews', 'রিভিউ'), 'expense.manage': w('Expenses', 'খরচ'), 'report.view': w('Reports', 'রিপোর্ট'), 'report.profit': w('See the profit', 'লাভের হিসাব দেখা'),
};
export const roleRights: Record<string, string[]> = {
  cashier: ['pos.sell', 'pos.return', 'customer.view'],
  manager: Object.keys(rights).filter((r) => r !== 'report.profit'),
};
export const moneyMethods = ['cash', 'bkash', 'nagad', 'card', 'bank'];
export const role: Record<string, Words> = { owner: w('Owner', 'মালিক'), manager: w('Manager', 'ম্যানেজার'), cashier: w('Cashier', 'ক্যাশিয়ার') };
export const channel: Record<string, Words> = { web: w('Website', 'ওয়েবসাইট'), pos: w('Shop', 'দোকান') };
export const reason: Record<string, Words> = {
  opening: w('Opening stock', 'শুরুর স্টক'), purchase: w('Bought', 'কেনা'), 'purchase-return': w('Returned to supplier', 'সাপ্লায়ারকে ফেরত'), sale: w('Sold', 'বিক্রি'), cancel: w('Order cancelled', 'অর্ডার বাতিল'),
  refused: w('Order refused', 'অর্ডার ফেরত'), return: w('Customer return', 'কাস্টমারের ফেরত'), damaged: w('Damaged', 'নষ্ট'), lost: w('Lost', 'হারানো'), found: w('Found', 'পাওয়া গেছে'), count: w('Counted', 'গুনে ঠিক করা'),
};
export const expense: Record<string, Words> = {
  rent: w('Rent', 'দোকান ভাড়া'), salary: w('Salary', 'বেতন'), utility: w('Electricity, internet', 'বিদ্যুৎ, ইন্টারনেট'), transport: w('Transport', 'যাতায়াত'), packaging: w('Packaging', 'প্যাকেজিং'),
  marketing: w('Marketing', 'প্রচার'), repair: w('Repair', 'মেরামত'), other: w('Other', 'অন্য'),
};

const errors: Record<string, Words> = {
  OFFLINE: w('No connection. Check the internet and try again.', 'সংযোগ নেই। ইন্টারনেট দেখে আবার চেষ্টা করুন।'),
  API_DOWN: w('The shop server does not answer. Start it and try again.', 'দোকানের সার্ভার চালু নেই। চালু করে আবার চেষ্টা করুন।'),
  WRONG_LOGIN: w('Wrong username or password.', 'ইউজারনেম বা পাসওয়ার্ড ভুল।'),
  WRONG_PASSWORD: w('The current password is wrong.', 'এখনকার পাসওয়ার্ড ভুল।'),
  TOO_MANY: w('Too many tries. Wait a few minutes.', 'অনেকবার চেষ্টা হয়েছে। কয়েক মিনিট পরে আবার করুন।'),
  FORBIDDEN: w('Your account may not do this.', 'এই কাজের অনুমতি আপনার নেই।'),
  DUPLICATE: w('This already exists. Use another name, number or code.', 'এটা আগে থেকেই আছে। অন্য নাম, নম্বর বা কোড দিন।'),
  NO_SHIFT: w('Open your shift in the POS first.', 'আগে POS-এ গিয়ে শিফট খুলুন।'),
  SHIFT_OPEN: w('Your shift is already open.', 'আপনার শিফট খোলা আছে।'),
  NOT_ENOUGH: w('The payment is less than the bill.', 'বিলের চেয়ে কম টাকা দেওয়া হয়েছে।'),
  TOO_MUCH: w('Only cash can be more than the bill.', 'শুধু নগদ টাকা বিলের চেয়ে বেশি হতে পারে।'),
  DISCOUNT: w('The discount is larger than the bill.', 'ছাড় বিলের চেয়ে বেশি।'),
  NEEDS_CUSTOMER: w("Add the customer's phone number first.", 'আগে কাস্টমারের ফোন নম্বর দিন।'),
  POINTS: w('Not enough points.', 'এত পয়েন্ট নেই।'),
  POINTS_OFF: w('Points are switched off in Settings.', 'সেটিংসে পয়েন্ট বন্ধ আছে।'),
  TOO_MANY_POINTS: w('Points can only pay for the clothes, not for the delivery.', 'পয়েন্ট দিয়ে শুধু কাপড়ের দাম দেওয়া যায়, ডেলিভারির নয়।'),
  POINTS_OWNER: w('This order is paid with the points of this number, so the number cannot change. Cancel it and write a new order.', 'এই অর্ডারে এই নম্বরের পয়েন্ট খরচ হয়েছে, তাই নম্বর বদলানো যাবে না। অর্ডারটা বাতিল করে নতুন করে লিখুন।'),
  COUPON: w('This coupon cannot be used.', 'এই কুপন চলবে না।'),
  COUPON_MIN: w('The bill is too small for this coupon.', 'এই কুপনের জন্য বিল কম।'),
  NOT_FOR_SALE: w('A piece in the bill is not for sale any more.', 'বিলের একটা কাপড় আর বিক্রি হচ্ছে না।'),
  SIZE_IN_STOCK: w('A size that still has stock cannot be removed.', 'স্টক আছে এমন সাইজ বাদ দেওয়া যায় না।'),
  LAST_OWNER: w('The shop needs at least one owner.', 'অন্তত একজন মালিক থাকতে হবে।'),
  MORE_THAN_DUE: w('This is more than the customer owes.', 'কাস্টমারের বাকির চেয়ে বেশি টাকা।'),
  MORE_THAN_OWED: w('This is more than the shop owes this supplier.', 'সাপ্লায়ারের পাওনার চেয়ে বেশি টাকা।'),
  DRAWER_SHORT: w('There is not enough cash in the till.', 'ক্যাশে এত টাকা নেই।'),
  COURIER_OFF: w('The keys of this courier are not filled in yet.', 'এই কুরিয়ারের API key এখনো বসানো হয়নি।'),
  COURIER_BUSY: w('This parcel is being booked right now. Wait a minute.', 'এই পার্সেল এখন কুরিয়ারে পাঠানো হচ্ছে। এক মিনিট অপেক্ষা করুন।'),
  COURIER_UNCLEAR: w("The courier gave no clear answer. Look in the courier's own panel before trying again.", 'কুরিয়ার পরিষ্কার উত্তর দেয়নি। আবার চেষ্টার আগে কুরিয়ারের নিজের প্যানেলে দেখে নিন।'),
  NEEDS_PLACE: w('Fill in the thana and district.', 'থানা ও জেলা দিন।'),
  NO_PICKUP: w('First fill in the shop phone and address in Settings.', 'আগে সেটিংসে দোকানের ফোন ও ঠিকানা দিন।'),
  WRONG_SUM: w('Received money plus courier fee must equal the order total.', 'পাওয়া টাকা আর কুরিয়ার ফি মিলে অর্ডারের মোটের সমান হতে হবে।'),
  WRONG_STEP: w('This order has already moved on. Open it again.', 'অর্ডারের অবস্থা বদলে গেছে। আবার খুলে দেখুন।'),
  NOT_RETURNABLE: w('More pieces than were bought.', 'যত কেনা হয়েছে তার চেয়ে বেশি।'),
  NOT_SETTLED: w('First record the money of this delivery.', 'আগে এই ডেলিভারির টাকা জমা দেখান।'),
  NOT_AN_IMAGE: w('This file is not a usable photo.', 'এই ফাইলটা ছবি নয়।'),
  PHOTO_CLOUD: w('The photo could not be stored. Check the internet and try again.', 'ছবিটা সেভ হয়নি। ইন্টারনেট দেখে আবার চেষ্টা করুন।'),
  UPLOAD: w('The photo is too large (10 MB at most).', 'ছবিটা বেশি বড় (সর্বোচ্চ ১০ MB)।'),
  NO_AREA: w('Choose the delivery area again.', 'ডেলিভারির এলাকা আবার বেছে নিন।'),
  CHECKOUT_CLOSED: w('First add a delivery area in Settings.', 'আগে সেটিংসে ডেলিভারির এলাকা দিন।'),
  PERIOD: w('The last day is before the first day.', 'শেষ দিন শুরুর দিনের আগে হয়ে গেছে।'),
  PERCENT: w('A percent coupon can be at most 90%.', 'শতকরা কুপন সর্বোচ্চ ৯০% হতে পারে।'),
  NOT_FOUND: w('Not found.', 'পাওয়া যায়নি।'),
  VALIDATION: w('Check these fields:', 'এই ঘরগুলো ঠিক করুন:'),
};

export function errorText(error: { code?: string; details?: any }, lang: 'en' | 'bn') {
  const { code = '', details } = error;
  if (code === 'OUT_OF_STOCK' && details) return lang === 'bn' ? `স্টক কম: ${details.productId}, সাইজ ${details.size}, আছে ${details.left}` : `Not enough stock: ${details.productId}, size ${details.size}, ${details.left} left`;
  if (code === 'NOT_BOUGHT_HERE' && details) return lang === 'bn' ? `এই সাপ্লায়ারকে ফেরত দেওয়া যাবে সর্বোচ্চ ${details.left}টি: ${details.productId}, সাইজ ${details.size}` : `At most ${details.left} can go back to this supplier: ${details.productId}, size ${details.size}`;
  if (code === 'RETURN_PRICE' && details) return lang === 'bn' ? `ফেরতের দাম কেনা দামের বেশি হতে পারে না: ${details.productId}, সর্বোচ্চ ৳${details.price}` : `The return price cannot be higher than the buying price: ${details.productId}, at most ৳${details.price}`;
  if (code === 'IMPORT_CATEGORY' && Array.isArray(details)) return `${lang === 'bn' ? 'এই ক্যাটাগরি নেই' : 'These categories do not exist'}: ${[...new Set(details.map((d) => d.category))].join(', ')}`;
  if (code === 'COURIER_REFUSED') return `${lang === 'bn' ? 'কুরিয়ার নেয়নি' : 'The courier refused'}: ${details?.reason ?? ''}`;
  if (code === 'DISCOUNT_LIMIT' && details) return lang === 'bn' ? `আপনি সর্বোচ্চ ৳${details.allowed} ছাড় দিতে পারেন।` : `You can give at most ৳${details.allowed} discount.`;
  const text = errors[code]?.[lang] ?? (lang === 'bn' ? 'কাজটা হয়নি। আবার চেষ্টা করুন।' : 'That did not work. Try again.');
  return code === 'VALIDATION' && Array.isArray(details) ? `${text} ${details.map((d) => d.field || d.message).join(', ')}` : text;
}
