/* =====================================
   ZYPHOR DASHBOARD
   CONFIGURAÇÕES GERAIS
===================================== */

const ZYPHOR_CONFIG = Object.freeze({
  APP_NAME: "ZYPhor Dashboard",

  DASHBOARD_URL:
    "https://zyphorzzy-bit.github.io/zyphor-dashboard/",

  SUPABASE_URL:
    "https://jeroibymnfywfosihilh.supabase.co",

  SUPABASE_ANON_KEY:
    "sb_publishable_rUZMY2pM6d-jjYhVTiSQUg_7AfhBl1y",

  API_URL:
    "https://gojo-zyphor.fadehost.app",

  SUPPORT_URL:
    "https://discord.gg/7NMvAFPNgD",

  VERSION: "1.0.0",

  DEFAULT_LANGUAGE: "pt-BR",

  PLANS: {
    FREE: {
      name: "Free",
      price: 0,
      durationDays: null
    },

    MONTHLY: {
      name: "VIP Mensal",
      price: 7.90,
      durationDays: 30
    },

    YEARLY: {
      name: "VIP Anual",
      price: 90.70,
      durationDays: 365
    }
  },

  FEATURES: {
    SERVER_AVATAR: true,
    SERVER_BANNER: true,
    SERVER_NAME: true,
    SERVER_BIO: true,
    SERVER_PREFIX: true,
    VIP_STORE: true
  },

  OWNER_ID: "1533306874513068093"
});

window.ZYPHOR_CONFIG = ZYPHOR_CONFIG;
