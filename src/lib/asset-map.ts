// src/lib/asset-map.ts — CE EMPIRE Canonical 56-File / 6-Group Zero-Duplicate Asset Registry
export const CE_CANONICAL_ASSETS = {
  'nav-overview-chart': '/assets/ui/nav/nav-overview-chart.png',
  'nav-portfolio-emerald': '/assets/ui/nav/nav-portfolio-emerald.png',
  'nav-goals-trophy': '/assets/ui/nav/nav-goals-trophy.png',
  'nav-ai-robot': '/assets/ui/nav/nav-ai-robot.png',
  'hdr-eye-aqua': '/assets/ui/nav/hdr-eye-aqua.png',
  'hdr-theme-coral': '/assets/ui/nav/hdr-theme-coral.png',
  'act-add-plus': '/assets/ui/actions/act-add-plus.png',
  'act-income-in': '/assets/ui/actions/act-income-in.png',
  'act-expense-out': '/assets/ui/actions/act-expense-out.png',
  'act-scan-slip': '/assets/ui/actions/act-scan-slip.png',
  'act-transfer': '/assets/ui/actions/act-transfer.png',
  'act-voice-mic': '/assets/ui/actions/act-voice-mic.png',
  'act-bolt-fast': '/assets/ui/actions/act-bolt-fast.png',
  'act-cloud-sync': '/assets/ui/actions/act-cloud-sync.png',
  'act-biometric-lock': '/assets/ui/actions/act-biometric-lock.png',
  'act-budget-target': '/assets/ui/actions/act-budget-target.png',
  'act-calendar-bills': '/assets/ui/actions/act-calendar-bills.png',
  'act-search': '/assets/ui/actions/act-search.png',
  'act-settings': '/assets/ui/actions/act-settings.png',
  'cat-coffee-cup': '/assets/ui/categories/cat-coffee-cup.png',
  'cat-food-meal': '/assets/ui/categories/cat-food-meal.png',
  'cat-fuel-pump': '/assets/ui/categories/cat-fuel-pump.png',
  'cat-transport-cyan': '/assets/ui/categories/cat-transport-cyan.png',
  'cat-bills-utility': '/assets/ui/categories/cat-bills-utility.png',
  'cat-housing-cobalt': '/assets/ui/categories/cat-housing-cobalt.png',
  'cat-shopping-magenta': '/assets/ui/categories/cat-shopping-magenta.png',
  'cat-subscription-repeat': '/assets/ui/categories/cat-subscription-repeat.png',
  'cat-health-mint': '/assets/ui/categories/cat-health-mint.png',
  'cat-entertainment-violet': '/assets/ui/categories/cat-entertainment-violet.png',
  'cat-business-gold': '/assets/ui/categories/cat-business-gold.png',
  'cat-salary-emerald': '/assets/ui/categories/cat-salary-emerald.png',
  'cat-misc-box': '/assets/ui/categories/cat-misc-box.png',
  'wallet-mobile-app': '/assets/ui/wallets/wallet-mobile-app.png',
  'wallet-promptpay-qr': '/assets/ui/wallets/wallet-promptpay-qr.png',
  'wallet-bank-cobalt': '/assets/ui/wallets/wallet-bank-cobalt.png',
  'wallet-credit-obsidian': '/assets/ui/wallets/wallet-credit-obsidian.png',
  'wallet-cash-emerald': '/assets/ui/wallets/wallet-cash-emerald.png',
  'wallet-crypto-cyan': '/assets/ui/wallets/wallet-crypto-cyan.png',
  'wallet-gold-bullion': '/assets/ui/wallets/wallet-gold-bullion.png',
  'empty-transactions': '/assets/ui/badges/empty-transactions.png',
  'empty-wallets': '/assets/ui/badges/empty-wallets.png',
  'empty-bills-search': '/assets/ui/badges/empty-bills-search.png',
  'empty-ai-chat': '/assets/ui/badges/empty-ai-chat.png',
  'stat-budget-ring': '/assets/ui/badges/stat-budget-ring.png',
  'stat-cashflow-bars': '/assets/ui/badges/stat-cashflow-bars.png',
  'stat-alert-bell': '/assets/ui/badges/stat-alert-bell.png',
  'badge-streak-flame': '/assets/ui/badges/badge-streak-flame.png',
  'badge-goal-diamond': '/assets/ui/badges/badge-goal-diamond.png',
  'badge-sovereign-crest': '/assets/ui/badges/badge-sovereign-crest.png',
  'mini-check-green': '/assets/ui/badges/mini-check-green.png',
  'mini-clock-orange': '/assets/ui/badges/mini-clock-orange.png',
  'mini-lock-gold': '/assets/ui/badges/mini-lock-gold.png',
  'bg-overview-cyan': '/assets/ui/backgrounds/bg-overview-cyan.jpg',
  'bg-portfolio-emerald': '/assets/ui/backgrounds/bg-portfolio-emerald.jpg',
  'bg-life-gold': '/assets/ui/backgrounds/bg-life-gold.jpg',
  'bg-ai-violet': '/assets/ui/backgrounds/bg-ai-violet.jpg'
} as const;

export type CeAssetKey = keyof typeof CE_CANONICAL_ASSETS;

export const CE_LEGACY_ALIASES: Record<string, CeAssetKey> = {
  // v6-v9 & menu26 Navigation aliases -> literal v17 canonical icons
  'nav-overview-cyan': 'nav-overview-chart',
  'nav-overview-on': 'nav-overview-chart',
  'nav-overview-off': 'nav-overview-chart',
  'menu-runway': 'nav-overview-chart',
  'nav-wallet-on': 'nav-portfolio-emerald',
  'nav-wallet-off': 'nav-portfolio-emerald',
  'menu-wallets': 'nav-portfolio-emerald',
  'nav-life-gold': 'nav-goals-trophy',
  'nav-life-on': 'nav-goals-trophy',
  'nav-life-off': 'nav-goals-trophy',
  'nav-life-ic-on': 'nav-goals-trophy',
  'menu-life': 'nav-goals-trophy',
  'life-crown-gold': 'nav-goals-trophy',
  'nav-ai-violet': 'nav-ai-robot',
  'menu-ai': 'nav-ai-robot',
  'menu-privacy': 'hdr-eye-aqua',
  'hdr-sun': 'hdr-theme-coral',
  'hdr-moon': 'hdr-theme-coral',

  // Action & Onboarding aliases -> literal actions
  'nav-plus': 'act-add-plus',
  'nav-plus-orb': 'act-add-plus',
  'act-income': 'act-income-in',
  'act-expense': 'act-expense-out',
  'act-scan': 'act-scan-slip',
  'act-ai-scan': 'act-scan-slip',
  'onboard-slip-scanner': 'act-scan-slip',
  'act-scan-qr': 'wallet-promptpay-qr',
  'onboard-cloud-sync': 'act-cloud-sync',
  'onboard-vault-biometric': 'act-biometric-lock',
  'menu-security': 'act-biometric-lock',
  'menu-budgets': 'act-budget-target',
  'act-calendar': 'act-calendar-bills',
  'hdr-search': 'act-search',
  'nav-settings-on': 'act-settings',

  // Category & Wallet aliases -> literal categories/wallets
  'cat-food-amber': 'cat-food-meal',
  'cat-misc-pearl': 'cat-misc-box',
  'menu-recurring': 'cat-subscription-repeat',
  'wallet-ewallet-coral': 'wallet-mobile-app',
  'life-flame-crimson': 'badge-streak-flame',
  'mini-fire-crimson': 'badge-streak-flame',
  'onboard-wealth-crown': 'badge-sovereign-crest',
};

export const CE_SPACE_ASSETS = {
  'island-ce': '/assets/ui/islands/island-ce.webp',
  'island-drive': '/assets/ui/islands/island-drive.webp',
  'island-jaguar': '/assets/ui/islands/island-jaguar.webp',
  'island-lab': '/assets/ui/islands/island-lab.webp',
  'space-command-desk': '/assets/ui/png/space/space-command-desk.png',
  'space-milestone-compass': '/assets/ui/png/space/space-milestone-compass.png',
  'space-treasury-citadel': '/assets/ui/png/space/space-treasury-citadel.png',
  'space-vault-monolith': '/assets/ui/png/space/space-vault-monolith.png',
} as const;

export const CE_JAGUAR_ASSETS = {
  'fab-staff-pos-orb': '/assets/ui/nav/fab-staff-pos-orb.webp',
  'fab-member-cart-orb': '/assets/ui/nav/fab-member-cart-orb.webp',
  'sales-overview': '/assets/ui/nav/sales-overview.webp',
  'delivery-scooter': '/assets/ui/nav/delivery-scooter.webp',
  'vip-crown': '/assets/ui/nav/vip-crown.webp',
  'pos-terminal': '/assets/ui/actions/pos-terminal.webp',
  'qr-slip-scanner': '/assets/ui/actions/qr-slip-scanner.webp',
  'history-9cats': '/assets/ui/actions/history-9cats.webp',
  'expense-log': '/assets/ui/actions/expense-log.webp',
  'telegram-dispatch': '/assets/ui/actions/telegram-dispatch.webp',
  'export-csv': '/assets/ui/actions/export-csv.webp',
  'data-refresh': '/assets/ui/actions/data-refresh.webp',
  'sound-alert': '/assets/ui/actions/sound-alert.webp',
  'return-10-bottles': '/assets/ui/actions/return-10-bottles.webp',
  'stock-inventory': '/assets/ui/actions/stock-inventory.webp',
  'jg01-brewing-pot': '/assets/ui/actions/jg01-brewing-pot.webp',
  'shift-lock': '/assets/ui/actions/shift-lock.webp',
  'formula-red-1l': '/assets/ui/categories/formula-red-1l.webp',
  'formula-gold-1l': '/assets/ui/categories/formula-gold-1l.webp',
  'herbal-signature-1l': '/assets/ui/categories/herbal-signature-1l.webp',
  'fresh-palm-sugar': '/assets/ui/categories/fresh-palm-sugar.webp',
  'combo-3bottles': '/assets/ui/categories/combo-3bottles.webp',
  'late-night-promo': '/assets/ui/categories/late-night-promo.webp',
  'craft-flower': '/assets/ui/categories/craft-flower.webp',
  'jar-3g-bundle': '/assets/ui/categories/jar-3g-bundle.webp',
  'safe-vault': '/assets/ui/wallets/safe-vault.webp',
  'cash-drawer': '/assets/ui/wallets/cash-drawer.webp',
  'promptpay-qr-mobile': '/assets/ui/wallets/promptpay-qr-mobile.webp',
  'vip-crown-card': '/assets/ui/badges/vip-crown-card.webp',
  'qr-verified-badge': '/assets/ui/badges/qr-verified-badge.webp',
  'age-20plus-badge': '/assets/ui/badges/age-20plus-badge.webp',
  'free-1bottle-voucher': '/assets/ui/badges/free-1bottle-voucher.webp',
} as const;

/**
 * Resolves either a canonical key ('cat-coffee-cup'), a legacy key ('nav-ai-violet'),
 * or an old versioned URL ('/assets/ui/png/v7/menu/nav-overview-cyan.png')
 * to its single zero-duplicate canonical path under /assets/ui/<group>/<file>.
 */
export function resolveCeAsset(keyOrPath: string): string {
  const cleaned = keyOrPath.split('/').pop()?.replace(/\.(png|jpg|jpeg|webp)$/i, '') ?? keyOrPath;
  if (cleaned in CE_CANONICAL_ASSETS) {
    return CE_CANONICAL_ASSETS[cleaned as CeAssetKey];
  }
  if (cleaned in CE_SPACE_ASSETS) {
    return CE_SPACE_ASSETS[cleaned as keyof typeof CE_SPACE_ASSETS];
  }
  if (cleaned in CE_JAGUAR_ASSETS) {
    return CE_JAGUAR_ASSETS[cleaned as keyof typeof CE_JAGUAR_ASSETS];
  }
  const aliased = CE_LEGACY_ALIASES[cleaned];
  if (aliased) {
    return CE_CANONICAL_ASSETS[aliased];
  }
  return CE_CANONICAL_ASSETS['cat-misc-box'];
}


// v19.0 Extended Canonical Assets: Empty States (6), Payment Cards (6), Widgets (6), SVGs (3)
export const CE_EXTENDED_V19_ASSETS = {
  'empty-ai-cfo-welcome': '/assets/ui/empty-states/empty-ai-cfo-welcome.webp',
  'empty-no-goals': '/assets/ui/empty-states/empty-no-goals.webp',
  'empty-no-pending-bills': '/assets/ui/empty-states/empty-no-pending-bills.webp',
  'empty-no-search-results': '/assets/ui/empty-states/empty-no-search-results.webp',
  'empty-no-transactions': '/assets/ui/empty-states/empty-no-transactions.webp',
  'empty-no-wallets': '/assets/ui/empty-states/empty-no-wallets.webp',
  'card-cobalt-circuit-visa': '/assets/ui/payment-cards/card-cobalt-circuit-visa.webp',
  'card-emerald-bank-debit': '/assets/ui/payment-cards/card-emerald-bank-debit.webp',
  'card-promptpay-qr-pass': '/assets/ui/payment-cards/card-promptpay-qr-pass.webp',
  'card-sovereign-black-gold': '/assets/ui/payment-cards/card-sovereign-black-gold.webp',
  'card-titanium-dual-master': '/assets/ui/payment-cards/card-titanium-dual-master.webp',
  'card-truemoney-ewallet': '/assets/ui/payment-cards/card-truemoney-ewallet.webp',
  'widget-budget-donut': '/assets/ui/widgets/widget-budget-donut.webp',
  'widget-cashflow-bars': '/assets/ui/widgets/widget-cashflow-bars.webp',
  'widget-quick-capture-pill': '/assets/ui/widgets/widget-quick-capture-pill.webp',
  'widget-runway-gauge': '/assets/ui/widgets/widget-runway-gauge.webp',
  'widget-streak-calendar': '/assets/ui/widgets/widget-streak-calendar.webp',
  'widget-wealth-vault': '/assets/ui/widgets/widget-wealth-vault.webp',
  'svg-loader-3tier': '/assets/ui/svg/loader-3tier-sovereign.svg',
  'svg-card-circuit-gold': '/assets/ui/svg/card-circuit-gold-traces.svg',
  'svg-dock-obsidian': '/assets/ui/svg/dock-obsidian-capsule.svg',
  'island-ce': '/assets/ui/islands/island-ce.webp',
  'island-drive': '/assets/ui/islands/island-drive.webp',
  'island-jaguar': '/assets/ui/islands/island-jaguar.webp',
  'island-lab': '/assets/ui/islands/island-lab.webp',
  'space-treasury-citadel': '/assets/ui/png/space/space-treasury-citadel.png',
  'space-vault-monolith': '/assets/ui/png/space/space-vault-monolith.png',
  'space-milestone-compass': '/assets/ui/png/space/space-milestone-compass.png',
  'space-command-desk': '/assets/ui/png/space/space-command-desk.png',
} as const;

export function toCeWebp(assetPath: string): string {
  return assetPath.replace(/\.(png|jpe?g)$/i, '.webp');
}
