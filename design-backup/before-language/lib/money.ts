const taka = new Intl.NumberFormat('en-IN');
/** Prices are whole taka everywhere in the app. */
export const money = (amount: number) => `৳${taka.format(amount)}`;
