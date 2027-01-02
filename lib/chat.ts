import { count, money as cash } from './money';
import { site } from './site';
import type { ShopInfo } from './shop';
import type { Lang, Product } from './types';

/**
 * The shop assistant's answers. No AI service: it looks for known words in Bangla, Banglish or English
 * and answers from the catalogue, lib/site.ts and what the owner wrote in the dashboard (Settings). To teach it a word, add it to a list below.
 */
type Filter = { kind?: string; colour?: string; size?: string; min?: number; max?: number; words?: string[]; sort?: 'up' | 'down' };
/** What was asked before, so "in black?" or "show more" can follow. */
export type Memory = { lang: Lang; filter: Filter; shown: number };
export type Reply = { text: string; products?: Product[]; chips?: string[]; link?: { href: string; label: string }; memory: Memory };

const PAGE = 4;
export const mapLink = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(site.address.bn.lines.join(', '))}`;

const has = (p: Product, r: RegExp) => r.test(p.name);
/** Kinds of clothes: the words people use, the name in both languages, and which products belong. The first match wins. */
const kinds: Record<string, { words: string[]; en: string; bn: string; test: (p: Product) => boolean }> = {
  shorts: { words: ['shorts', 'হাফপ্যান্ট', 'halfpant', 'শর্টস'], en: 'shorts', bn: 'শর্টস', test: (p) => has(p, /shorts/i) },
  jeans: { words: ['jeans', 'jean', 'jins', 'জিন্স', 'জিনস'], en: 'jeans', bn: 'জিন্স', test: (p) => has(p, /jeans/i) },
  hoodie: { words: ['hoodie', 'hoodi', 'hudi', 'হুডি'], en: 'hoodies', bn: 'হুডি', test: (p) => has(p, /hoodie/i) },
  sweatshirt: { words: ['sweatshirt', 'সোয়েটশার্ট'], en: 'sweatshirts', bn: 'সোয়েটশার্ট', test: (p) => has(p, /sweatshirt/i) },
  poncho: { words: ['poncho', 'পঞ্চো'], en: 'ponchos', bn: 'পঞ্চো', test: (p) => has(p, /poncho/i) },
  polo: { words: ['polo', 'পোলো'], en: 'polos', bn: 'পোলো', test: (p) => has(p, /polo/i) },
  tee: { words: ['tshirt', 'tee', 'tees', 'genji', 'gengi', 'টিশার্ট', 'গেঞ্জি'], en: 'T-shirts', bn: 'টি-শার্ট', test: (p) => has(p, /\btee\b/i) },
  dress: { words: ['dress', 'gown', 'ড্রেস', 'গাউন'], en: 'dresses', bn: 'ড্রেস', test: (p) => has(p, /dress/i) },
  blazer: { words: ['blazer', 'suit', 'ব্লেজার', 'স্যুট', 'সুট'], en: 'blazers', bn: 'ব্লেজার', test: (p) => p.category === 'blazers' },
  jacket: { words: ['jacket', 'jaket', 'coat', 'জ্যাকেট', 'জেকেট', 'কোট'], en: 'jackets', bn: 'জ্যাকেট', test: (p) => p.category === 'jackets' },
  knit: { words: ['knit', 'knitwear', 'sweater', 'sweter', 'suetar', 'jumper', 'সোয়েটার', 'সুয়েটার', 'উলের', 'winter', 'shiter', 'শীতের'], en: 'knitwear', bn: 'সোয়েটার ও শীতের কাপড়', test: (p) => p.category === 'knitwear' },
  trouser: { words: ['trouser', 'pant', 'pants', 'প্যান্ট', 'পেন্ট', 'ট্রাউজার'], en: 'trousers', bn: 'প্যান্ট', test: (p) => p.category === 'trousers' },
  shirt: { words: ['shirt', 'শার্ট', 'সার্ট'], en: 'shirts', bn: 'শার্ট', test: (p) => p.category === 'shirts' && !has(p, /dress/i) },
};
const colours: Record<string, { words: string[]; en: string; bn: string; test: RegExp }> = {
  black: { words: ['black', 'kalo', 'কালো'], en: 'black', bn: 'কালো', test: /black/i },
  white: { words: ['white', 'sada', 'shada', 'সাদা'], en: 'white', bn: 'সাদা', test: /\bwhite/i },
  blue: { words: ['blue', 'navy', 'nil', 'neel', 'নীল', 'আকাশি', 'akashi'], en: 'blue', bn: 'নীল', test: /blue|navy|sky|chambray|light wash|cord collar/i },
  green: { words: ['green', 'sobuj', 'shobuj', 'সবুজ', 'teal'], en: 'green', bn: 'সবুজ', test: /green|teal/i },
  red: { words: ['red', 'lal', 'লাল', 'coral', 'orange', 'komola', 'কমলা', 'rust'], en: 'red and rust', bn: 'লাল ও কমলা', test: /coral|rust/i },
  brown: { words: ['brown', 'badami', 'বাদামি', 'বাদামী', 'খয়েরি'], en: 'brown', bn: 'বাদামি', test: /brown|rust/i },
  grey: { words: ['grey', 'gray', 'ash', 'ধূসর', 'ছাই'], en: 'grey', bn: 'ধূসর', test: /grey|stone/i },
  cream: { words: ['cream', 'beige', 'ক্রিম', 'অফহোয়াইট'], en: 'cream', bn: 'ক্রিম', test: /cream|oatmeal|stone/i },
  purple: { words: ['purple', 'plum', 'beguni', 'বেগুনি'], en: 'plum', bn: 'বেগুনি', test: /plum/i },
};
const fabrics: Record<string, string> = { suti: 'cotton', সুতি: 'cotton', কটন: 'cotton', লিনেন: 'linen', উল: 'wool', ডেনিম: 'denim' };
const sizeWords: Record<string, string> = { small: 'S', medium: 'M', large: 'L', স্মল: 'S', মিডিয়াম: 'M', লার্জ: 'L', এক্সএল: 'XL' };
const notSold = ['panjabi', 'punjabi', 'পাঞ্জাবি', 'saree', 'sari', 'shari', 'শাড়ি', 'lungi', 'লুঙ্গি', 'salwar', 'সালোয়ার', 'kameez', 'কামিজ', 'shoe', 'shoes', 'juta', 'জুতা', 'watch', 'ঘড়ি', 'borka', 'বোরকা', 'kids', 'baby', 'bacchader', 'বাচ্চা'];

const banglish = new Set('ache ase asche nai koto dam daam lagbe lagbo kothay kothai koi dekhao dekhan dekhi dekhaw ki ki? vai bhai chai apnader apnar amar ami tumi kom beshi valo bhalo kivabe kibhabe kemne kmne kinbo nibo pabo pawa jabe hobe kon kobe kokhon khola moddhe modhe niche upore sosta shosta dami aro ar jonno dorkar thikana dokan ferot bodol taka hajar kalo sada shada lal nil neel sobuj dhonnobad salam assalamu achen acho parbo diben den sathe genji'.split(' '));

const asks: { id: string; words: string[] }[] = [
  { id: 'points', words: ['point', 'points', 'bonus', 'পয়েন্ট', 'পয়েন্ট', 'বোনাস'] },
  { id: 'delivery', words: ['delivery', 'deliver', 'shipping', 'courier', 'ডেলিভারি', 'কুরিয়ার', 'পাঠা', 'pathaben', 'pathano'] },
  { id: 'pay', words: ['payment', 'pay', 'bkash', 'nagad', 'rocket', 'cod', 'cash', 'card', 'বিকাশ', 'নগদ', 'পেমেন্ট', 'ক্যাশ'] },
  { id: 'back', words: ['return', 'exchange', 'refund', 'ferot', 'bodol', 'ফেরত', 'বদল', 'এক্সচেঞ্জ'] },
  { id: 'hours', words: ['hours', 'open', 'opening', 'close', 'closed', 'kokhon', 'khola', 'bondho', 'কখন', 'খোলা', 'বন্ধ'] },
  { id: 'phone', words: ['phone', 'call', 'whatsapp', 'contact', 'mobile', 'number', 'jogajog', 'ফোন', 'নম্বর', 'নাম্বার', 'যোগাযোগ', 'মোবাইল'] },
  { id: 'offer', words: ['discount', 'offer', 'sale', 'char', 'ডিসকাউন্ট', 'অফার', 'ছাড়'] },
  { id: 'where', words: ['where', 'address', 'location', 'map', 'kothay', 'kothai', 'thikana', 'কোথায়', 'ঠিকানা', 'লোকেশন', 'ম্যাপ'] },
];
const later: { id: string; words: string[] }[] = [
  { id: 'order', words: ['order', 'buy', 'checkout', 'kinbo', 'kinte', 'অর্ডার', 'কিনবো', 'কিনব', 'কিনতে'] },
  { id: 'maker', words: ['dotskills', 'developer', 'developed', 'ডেভেলপ'] },
  { id: 'thanks', words: ['thanks', 'thank', 'thankyou', 'dhonnobad', 'ধন্যবাদ'] },
  { id: 'hello', words: ['hi', 'hello', 'hey', 'hlw', 'salam', 'assalamu', 'হাই', 'হ্যালো', 'সালাম', 'আসসালামু'] },
];

/** categories that `kinds` above already knows */
const known = new Set(['jackets', 'shirts', 'trousers', 'knitwear', 'tees', 'blazers']);
const clothes = ['clothes', 'kapor', 'কাপড়', 'all', 'sob', 'সব'];
const fabricNames: Record<string, string> = { cotton: 'সুতি', linen: 'লিনেন', wool: 'উলের', denim: 'ডেনিম' };

const tidy = (s: string) => s.normalize('NFC').toLowerCase()
  .replace(/[০-৯]/g, (d) => String('০১২৩৪৫৬৭৮৯'.indexOf(d)))
  .replace(/য়/g, 'য়').replace(/ড়/g, 'ড়').replace(/ঢ়/g, 'ঢ়')
  .replace(/\bt[\s-]*shirts?\b|\btee[\s-]*shirts?\b|টি[\s-]*শার্ট/g, 'tshirt')
  .replace(/half[\s-]*pants?/g, 'halfpant').replace(/['’]/g, '').replace(/(\d),(?=\d{3}\b)/g, '$1')
  .replace(/(\d+)\s*k\b/g, '$1000').replace(/(\d+)\s*(hajar|hazar|হাজার)/g, '$1000');
const bangla = /[\u0980-\u09ff]/;
/** Bangla words take endings (জ্যাকেটের), so those match by their beginning; Latin ones may end in -s, -er, -ta, -gulo. */
const isWord = (token: string, word: string) => {
  const w = tidy(word);
  if (token === w) return true;
  if (bangla.test(w)) return w.length > 2 && token.startsWith(w);
  return w.length > 2 && token.startsWith(w) && /^(s|es|er|r|ta|ti|gulo|gula|e|te|ke)$/.test(token.slice(w.length));
};
const any = (tokens: string[], words: string[]) => tokens.some((t) => words.some((w) => isWord(t, w)));
const find = <T extends { words: string[] }>(tokens: string[], from: Record<string, T>) => Object.keys(from).find((k) => any(tokens, from[k].words));

const search = (products: Product[], f: Filter) => {
  const list = products.filter((p) =>
    (!f.kind || kinds[f.kind].test(p)) && (!f.colour || colours[f.colour].test.test(p.name)) && (!f.size || p.sizes.includes(f.size))
    && (f.min === undefined || p.price >= f.min) && (f.max === undefined || p.price <= f.max)
    && (f.words ?? []).every((w) => `${p.name} ${p.fabric}`.toLowerCase().includes(w)));
  if (f.sort) list.sort((a, b) => (f.sort === 'up' ? a.price - b.price : b.price - a.price));
  return list;
};

/** "black jeans in 32, up to ৳2,000" in either language. */
function describe(f: Filter, lang: Lang) {
  const money = (n: number) => cash(n, lang);
  const colour = f.colour && colours[f.colour][lang], kind = f.kind ? kinds[f.kind][lang] : lang === 'bn' ? 'কাপড়' : 'pieces';
  const words = (f.words ?? []).map((w) => (lang === 'bn' && fabricNames[w]) || w).join(' ');
  const price = f.min !== undefined && f.max !== undefined ? `${money(f.min)}–${money(f.max)}` : f.max !== undefined ? (lang === 'bn' ? `${money(f.max)}-এর মধ্যে` : `up to ${money(f.max)}`) : f.min !== undefined ? (lang === 'bn' ? `${money(f.min)}-এর ওপরে` : `from ${money(f.min)}`) : '';
  return lang === 'bn'
    ? [price, f.size && `${f.size} সাইজের`, colour, words, kind].filter(Boolean).join(' ')
    : [colour, words, kind, f.size && `in size ${f.size}`, price].filter(Boolean).join(' ');
}

export const hello: Record<Lang, string[]> = {
  bn: ['জ্যাকেট দেখাও', '১০০০ টাকার মধ্যে কাপড়', 'দোকান কোথায়?', 'কীভাবে অর্ডার করব?'],
  en: ['Show me jackets', 'Clothes under ৳1,000', 'Where is the shop?', 'How do I order?'],
};

export function answer(message: string, products: Product[], memory: Memory, info?: ShopInfo): Reply {
  const text = tidy(message.replace(/৳/g, ' ')), tokens = text.split(/[^a-z0-9\u0980-\u09ff]+/).filter(Boolean);
  const lang: Lang = tokens.some((t) => bangla.test(t)) || tokens.some((t) => banglish.has(t)) ? 'bn' : tokens.some((t) => /^(the|is|are|do|does|you|have|show|me|under|how|what|where|in|any|i|want|need|can|a|hello|hi|thanks|please|more|over|with|for)$/.test(t)) ? 'en' : memory.lang;
  const t = (bn: string, en: string) => (lang === 'bn' ? bn : en);
  const say = (bn: string, en: string, more: Partial<Reply> = {}): Reply => ({ text: t(bn, en), memory: { ...memory, lang }, ...more });
  const money = (n: number) => cash(n, lang);
  const map = { href: mapLink, label: t('ম্যাপে দেখুন', 'Open the map') };
  const { shop, lines, note } = site.address[lang];
  const written = info?.contact.address[lang];
  const place = written || `${shop}, ${lines.join(', ')} (${note})`;

  // the owner's own answers come first
  const own = info?.chat.find((c) => c.words.some((word) => { const parts = tidy(word).split(/[^a-z0-9\u0980-\u09ff]+/).filter(Boolean); return parts.length > 0 && parts.every((part) => tokens.includes(part)); }));
  if (own) return say(own.answer.bn, own.answer.en);

  const ask = asks.find((a) => any(tokens, a.words))?.id, areas = info?.delivery.areas ?? [];
  const rules: Record<string, Record<Lang, string> | undefined> = info ? { delivery: info.policies.delivery, pay: info.policies.payment, back: info.policies.returns, hours: info.contact.hours } : {};
  const rule = rules[ask ?? ''];
  if (rule?.bn && rule.en) return say(rule.bn, rule.en);
  if (ask === 'points') {
    const p = info?.points;
    if (!p) return say('এখন পয়েন্টের কোনো অফার চালু নেই।', 'There are no points at the moment.');
    return say(
      [p.earnPer > 0 && `প্রতি ${money(p.earnPer)} কেনায় ১ পয়েন্ট`, p.target > 0 && `এক মাসে ${money(p.target)} কিনলে ${count(p.bonus, 'bn')} পয়েন্ট বোনাস`, `১ পয়েন্টের দাম ${money(p.value)}`].filter(Boolean).join('। ') + '। সব সময় একই মোবাইল নম্বর দেবেন।',
      [p.earnPer > 0 && `1 point for every ${money(p.earnPer)}`, p.target > 0 && `${p.bonus} bonus points when you buy for ${money(p.target)} in one month`, `1 point is worth ${money(p.value)}`].filter(Boolean).join('. ') + '. Always give the same mobile number.',
      { link: { href: '/rules#points', label: lang === 'bn' ? 'পয়েন্টের নিয়ম' : 'How points work' } },
    );
  }
  if (ask === 'phone' && (info?.contact.phone || info?.contact.whatsapp)) {
    const { phone, whatsapp } = info.contact;
    return say([phone && `দোকানের ফোন: ${phone}`, whatsapp && `WhatsApp: ${whatsapp}`].filter(Boolean).join('। '), [phone && `The shop’s phone: ${phone}`, whatsapp && `WhatsApp: ${whatsapp}`].filter(Boolean).join('. '));
  }
  if (ask === 'delivery' && areas.length) return say(`ডেলিভারি চার্জ: ${areas.map((a) => `${a.name.bn} ${money(a.charge)}`).join(', ')}।`, `Delivery charges: ${areas.map((a) => `${a.name.en} ${money(a.charge)}`).join(', ')}.`);
  if (ask === 'pay' && areas.length) return say('ক্যাশ অন ডেলিভারি: কাপড় হাতে পেয়ে টাকা দেবেন।', 'Cash on delivery: you pay when the clothes arrive.');

  switch (ask) {
    // Said only while the owner has not filled these in.
    case 'delivery': return say('অনলাইন ডেলিভারি এখনও চালু হয়নি, তাই চার্জও ঠিক হয়নি। এখন দোকানে এসে কিনতে পারবেন।', 'Online delivery has not started yet, so there is no charge to quote. For now you can buy in the shop.', { link: map });
    case 'pay': return say('অনলাইন পেমেন্ট এখনও চালু হয়নি। দোকানে কীভাবে টাকা দেওয়া যায়, সেটা দোকানেই জেনে নিন।', 'Online payment is not open yet. Please ask in the shop how you can pay there.', { link: map });
    case 'back': return say('ফেরত বা বদলের নিয়ম আমার জানা নেই। কেনার আগে দোকানে জিজ্ঞেস করে নিন।', 'I don’t have the return and exchange rules. Please ask in the shop before you buy.', { link: map });
    case 'hours': return say('দোকান কখন খোলা থাকে, সেই সময়টা আমার কাছে নেই।', 'I don’t have the opening hours yet.', { link: map });
    case 'phone': return say('ফোন নম্বর এখনও ওয়েবসাইটে দেওয়া হয়নি। দোকানের ঠিকানা: ' + place, 'There is no phone number on the website yet. The shop is at: ' + place, { link: map });
    case 'offer': return say('এখন কোনো অফারের তথ্য আমার কাছে নেই। চাইলে সবচেয়ে কম দামের কাপড়গুলো দেখাতে পারি।', 'I don’t know of any offer right now. I can show you the lowest prices.', { chips: [t('সবচেয়ে কম দামের কাপড়', 'Cheapest clothes')] });
    case 'where': return say('আমাদের দোকান: ' + place, 'You’ll find us at: ' + place, { link: map });
  }

  // a category that the owner added later: its names are the words to look for
  const same = (w: string) => w.replace(/^punjabi/, 'panjabi').replace(/^(sari|shari)/, 'saree');
  const theirs = (info?.categories ?? []).filter((c) => !known.has(c.id)).find((c) => any(tokens.map(same), [c.name, c.short, c.bn.name, c.bn.short].flatMap((n) => tidy(n).split(/[^a-z0-9\u0980-\u09ff]+/)).filter((w) => w.length > 2).map(same)));
  if (theirs) {
    const list = products.filter((p) => p.category === theirs.id);
    const link = { href: `/shop/${theirs.id}`, label: t('সব দেখুন', 'See all') };
    return list.length ? say(`${theirs.bn.name}: ${count(list.length, 'bn')}টা আছে।`, `${theirs.name}: we have ${list.length}.`, { products: list.slice(0, PAGE), link }) : say(`${theirs.bn.name} শিগগিরই আসছে।`, `${theirs.name} are coming soon.`);
  }
  const names = (info?.categories ?? []).map((c) => t(c.bn.short, c.short)).join(', ');
  if (any(tokens, notSold)) return say(`দুঃখিত, এটা আমাদের কাছে নেই। আমাদের আছে: ${names}।`, `Sorry, we don’t have that. We have: ${names}.`, { chips: hello[lang].slice(0, 2) });

  // What are they looking for?
  const found: Filter = {};
  found.kind = find(tokens, kinds);
  found.colour = find(tokens, colours);
  const all = new Set(products.flatMap((p) => p.sizes));
  const size = tokens.map((x) => sizeWords[x] ?? x.toUpperCase()).find((x) => all.has(x));
  if (size) found.size = size;
  const sums = tokens.filter((x) => /^\d+$/.test(x)).map(Number).filter((n) => n >= 100);
  if (sums.length > 1) [found.min, found.max] = [Math.min(...sums), Math.max(...sums)];
  else if (sums.length) found[any(tokens, ['over', 'above', 'upore', 'উপরে', 'ওপরে', 'beshi', 'বেশি']) ? 'min' : 'max'] = sums[0];
  if (any(tokens, ['cheap', 'cheapest', 'lowest', 'sosta', 'shosta', 'সস্তা']) || (!sums.length && any(tokens, ['kom', 'কম']))) found.sort = 'up';
  if (any(tokens, ['expensive', 'premium', 'dami', 'দামি', 'দামী'])) found.sort = 'down';
  const taken = [...Object.values(kinds), ...Object.values(colours)].flatMap((k) => k.words);
  const words = tokens.map((x) => fabrics[x] ?? x).filter((x) => x.length > 3 && !any([x], taken) && products.some((p) => `${p.name} ${p.fabric}`.toLowerCase().split(/[^a-zé]+/).includes(x)));
  if (words.length) found.words = [...new Set(words)];
  for (const k of Object.keys(found) as (keyof Filter)[]) if (found[k] === undefined) delete found[k];

  const show = (filter: Filter, from: number): Reply => {
    const list = search(products, filter), part = list.slice(from, from + PAGE), name = describe(filter, lang);
    if (!list.length) {
      const wider = filter.kind ? { kind: filter.kind } : {};
      const near = search(products, { ...wider, sort: filter.max !== undefined ? 'up' : undefined }).slice(0, PAGE);
      return { text: t(`${name} এখন নেই। কাছাকাছি এগুলো আছে:`, `No ${name} right now. The closest we have:`), products: near, memory: { lang, filter: wider, shown: PAGE } };
    }
    const prices = list.map((p) => p.price), low = money(Math.min(...prices)), high = money(Math.max(...prices)), range = low === high ? low : `${low}–${high}`;
    const left = list.length - from - part.length;
    return {
      text: from ? t('আরও কিছু:', 'Some more:') : t(`${name}: ${count(list.length, 'bn')}টা পেয়েছি, দাম ${range}।`, list.length === 1 ? `I found one: ${name}, ${range}.` : `I found ${list.length} ${name}, ${range}.`),
      products: part, chips: left > 0 ? [t('আরও দেখাও', 'Show more')] : undefined,
      memory: { lang, filter, shown: from + part.length },
    };
  };

  if (Object.keys(found).length) {
    // "in black?" adds to the last question; naming a kind, or "clothes", starts a new one. A new price replaces the old one.
    const fresh = found.kind || found.words || any(tokens, clothes);
    const { min, max, ...rest } = memory.filter;
    return show(fresh ? found : { ...(sums.length ? rest : { ...rest, min, max }), ...found }, 0);
  }
  if (any(tokens, ['more', 'aro', 'আরও', 'আরো']) && memory.shown) {
    return search(products, memory.filter).length > memory.shown ? show(memory.filter, memory.shown) : say('এগুলোই সব। অন্য কিছু খুঁজছেন?', 'That’s all of them. Looking for something else?', { chips: hello[lang].slice(0, 2) });
  }

  switch (later.find((a) => any(tokens, a.words))?.id) {
    case 'order': if (areas.length) return say('কাপড়ের পেজে সাইজ বেছে ব্যাগে রাখুন, তারপর ব্যাগ খুলে "অর্ডার করুন" চাপুন। কাপড় হাতে পেয়ে টাকা দেবেন।', 'Choose a size and add the piece to your bag, then open the bag and press “Order now”. You pay when it arrives.', { link: { href: '/checkout', label: t('অর্ডার করুন', 'Order now') } });
      return say('কাপড়ের পেজে গিয়ে সাইজ বেছে "Add to bag" চাপুন। অনলাইনে অর্ডার শেষ করার অংশটা এখনও চালু হয়নি, তাই আপাতত দোকানে এসে কিনতে হবে।', 'Open a piece, choose a size and press “Add to bag”. Online checkout is not open yet, so for now please buy in the shop.', { link: map });
    case 'maker': return say('এই ওয়েবসাইট Dotskills বানিয়েছে।', 'This website was developed by Dotskills.');
    case 'thanks': return say('আপনাকেও ধন্যবাদ!', 'You’re welcome!');
    case 'hello': return say('আসসালামু আলাইকুম! কী ধরনের কাপড় খুঁজছেন?', 'Hello! What are you looking for?', { chips: hello[lang] });
  }
  if (any(tokens, ['size', 'saiz', 'সাইজ'])) return say('টপস S থেকে XXL, প্যান্ট ২৮ থেকে ৩৬, আর ব্লেজার ৩৮ থেকে ৪৪। সাইজ লিখলে সেই সাইজের কাপড় দেখাব। নিশ্চিত না হলে দোকানে এসে পরে দেখুন।', 'Tops run S to XXL, trousers 28 to 36 and blazers 38 to 44. Type a size and I’ll show what we have. If you’re unsure, come and try it on.', { chips: ['M', 'XL', '32'] });
  if (any(tokens, ['all', 'clothes', 'collection', 'sob', 'kapor', 'কাপড়', 'সব', 'new', 'notun', 'নতুন', 'dam', 'price', 'দাম'])) return say('কোন ধরনের কাপড় দেখতে চান?', 'Which kind would you like to see?', { chips: lang === 'bn' ? ['জ্যাকেট', 'শার্ট', 'প্যান্ট', 'সোয়েটার', 'টি-শার্ট', 'ব্লেজার'] : ['Jackets', 'Shirts', 'Trousers', 'Knitwear', 'T-shirts', 'Blazers'] });
  return say('এটা ঠিক বুঝতে পারিনি। কাপড়ের নাম, রং, সাইজ বা দাম লিখে দেখুন, যেমন "কালো জিন্স ৩২"।', 'I didn’t catch that. Try a kind of clothes, a colour, a size or a price, like “black jeans 32”.', { chips: hello[lang] });
}
