/**
 * Authoritative credit packs for Qnext billing.
 * Prices and credit amounts are always resolved server-side by `id`.
 */
export const CREDIT_PACKS = [
  {
    id: 'starter',
    name: 'Starter Pack',
    credits: 250,
    priceInr: 99,
    amountPaise: 9900,
    perTokenText: '~₹0.40 / token',
    description: 'Great for small counters and weekly walk-ins.',
    popular: false,
  },
  {
    id: 'growth',
    name: 'Growth Pack',
    credits: 1000,
    priceInr: 249,
    amountPaise: 24900,
    perTokenText: '~₹0.25 / token',
    description: 'Best value for busy salons, clinics, and cafes.',
    popular: true,
  },
  {
    id: 'pro',
    name: 'Pro Pack',
    credits: 3000,
    priceInr: 499,
    amountPaise: 49900,
    perTokenText: '~₹0.17 / token',
    description: 'High-volume counter pack that never expires.',
    popular: false,
  },
];

export function getCreditPackById(packId) {
  return CREDIT_PACKS.find((p) => p.id === packId) || null;
}
