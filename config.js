
/* =====================================
   ZYPHOR DASHBOARD
   CONFIGURAÇÕES CENTRAIS
===================================== */

const ZYPhorConfig = Object.freeze({

  // INFORMAÇÕES DO DASHBOARD
  app: {
    name: "ZYPhor Dashboard",
    version: "1.0.0",
    author: "ZYPhor",
    defaultLanguage: "pt-BR",
    supportedLanguages: [
      "pt-BR",
      "en-US",
      "es-ES"
    ]
  },

  // IDENTIDADE VISUAL
  theme: {
    name: "dark",
    primaryColor: "#9865ed",
    backgroundColor: "#09090d",
    sidebarColor: "#0e0e14"
  },

  // BOT
  bot: {
    name: "ZYPhor",
    prefix: "z!",
    status: "disconnected",
    platform: "Discord"
  },

  // API
  api: {
    enabled: false,
    baseURL: "",
    timeout: 15000,
    endpoints: {
      status: "/status",
      servers: "/servers",
      settings: "/settings",
      modules: "/modules",
      statistics: "/statistics",
      moderation: "/moderation",
      tickets: "/tickets"
    }
  },

  // AUTENTICAÇÃO
  authentication: {
    enabled: false,
    provider: "discord",
    loginURL: "",
    callbackURL: ""
  },

  // SUPABASE
  supabase: {
    enabled: false,
    url: "",
    anonKey: ""
  },

  // RECURSOS
  features: {
    serverManagement: true,
    moderation: true,
    security: true,
    tickets: true,
    welcome: true,
    automations: true,
    economy: true,
    battle: true,
    music: true,
    levels: true,
    creator: true,
    statistics: true,
    integrations: true,
    payments: true
  },

  // LIMITES DE INTERFACE
  interface: {
    notifications: true,
    sidebarCollapsible: true,
    animations: true,
    mobileSupport: true
  }

});


// DISPONIBILIZA A CONFIGURAÇÃO
// PARA OS OUTROS ARQUIVOS
window.ZYPhorConfig = ZYPhorConfig;
