
/* =====================================
   ZYPHOR DASHBOARD
   SISTEMA DE TRADUÇÕES
===================================== */

const ZYPhorTranslations = {
  "pt-BR": {
    overview: "Visão geral",
    servers: "Servidores",
    moderation: "Moderação",
    security: "Segurança",
    tickets: "Tickets",
    welcome: "Boas-vindas",
    automations: "Automações",
    economy: "Economia",
    battle: "Batalhas",
    music: "Música",
    levels: "Níveis e recompensas",
    creator: "Creator",
    plans: "Planos VIP",
    store: "Loja",
    orders: "Pedidos",
    statistics: "Estatísticas",
    integrations: "Integrações",
    settings: "Configurações",
    support: "Suporte",
    owner: "Owner Panel",
    account: "Minha conta",
    dashboard: "ZYPhor Dashboard",
    welcomeTitle: "Controle seu servidor.",
    welcomeDescription: "Gerencie os recursos do Gojo em um único lugar.",
    serverCount: "Servidores",
    memberCount: "Membros",
    activeModules: "Módulos ativos",
    botStatus: "Status do Gojo",
    recentActivity: "Atividade recente",
    central: "Central do ZYPhor",
    awaitingAPI: "Aguardando integração",
    offline: "Offline",
    noActivity: "Nenhuma atividade disponível",
    activityDescription: "As atividades aparecerão aqui quando a API estiver conectada."
  },

  "en-US": {
    overview: "Overview",
    servers: "Servers",
    moderation: "Moderation",
    security: "Security",
    tickets: "Tickets",
    welcome: "Welcome",
    automations: "Automations",
    economy: "Economy",
    battle: "Battles",
    music: "Music",
    levels: "Levels and rewards",
    creator: "Creator",
    plans: "VIP Plans",
    store: "Store",
    orders: "Orders",
    statistics: "Statistics",
    integrations: "Integrations",
    settings: "Settings",
    support: "Support",
    owner: "Owner Panel",
    account: "My account",
    dashboard: "ZYPhor Dashboard",
    welcomeTitle: "Control your server.",
    welcomeDescription: "Manage Gojo features in one place.",
    serverCount: "Servers",
    memberCount: "Members",
    activeModules: "Active modules",
    botStatus: "Gojo status",
    recentActivity: "Recent activity",
    central: "ZYPhor Center",
    awaitingAPI: "Waiting for integration",
    offline: "Offline",
    noActivity: "No activity available",
    activityDescription: "Activities will appear here when the API is connected."
  },

  "es-ES": {
    overview: "Vista general",
    servers: "Servidores",
    moderation: "Moderación",
    security: "Seguridad",
    tickets: "Tickets",
    welcome: "Bienvenida",
    automations: "Automatizaciones",
    economy: "Economía",
    battle: "Batallas",
    music: "Música",
    levels: "Niveles y recompensas",
    creator: "Creator",
    plans: "Planes VIP",
    store: "Tienda",
    orders: "Pedidos",
    statistics: "Estadísticas",
    integrations: "Integraciones",
    settings: "Configuración",
    support: "Soporte",
    owner: "Owner Panel",
    account: "Mi cuenta",
    dashboard: "ZYPhor Dashboard",
    welcomeTitle: "Controla tu servidor.",
    welcomeDescription: "Administra las funciones de Gojo en un solo lugar.",
    serverCount: "Servidores",
    memberCount: "Miembros",
    activeModules: "Módulos activos",
    botStatus: "Estado de Gojo",
    recentActivity: "Actividad reciente",
    central: "Centro ZYPhor",
    awaitingAPI: "Esperando integración",
    offline: "Desconectado",
    noActivity: "No hay actividad disponible",
    activityDescription: "Las actividades aparecerán aquí cuando la API esté conectada."
  }
};

/* =====================================
   GERENCIADOR DE IDIOMAS
===================================== */

const ZYPhorLanguage = {
  current: "pt-BR",

  set(language) {
    if (!ZYPhorTranslations[language]) {
      console.warn("Idioma não disponível:", language);
      return false;
    }

    this.current = language;
    document.documentElement.lang = language;

    window.dispatchEvent(
      new CustomEvent("zyphor:languageChanged", {
        detail: { language }
      })
    );

    return true;
  },

  get(key) {
    const dictionary =
      ZYPhorTranslations[this.current] ||
      ZYPhorTranslations["pt-BR"];

    return dictionary[key] ?? key;
  },

  getAvailable() {
    return Object.keys(ZYPhorTranslations);
  }
};

window.ZYPhorTranslations = ZYPhorTranslations;
window.ZYPhorLanguage = ZYPhorLanguage;
