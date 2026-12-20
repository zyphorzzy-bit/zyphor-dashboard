/* =====================================
   ZYPHOR DASHBOARD
   SISTEMA DE NAVEGAÇÃO
===================================== */

const ZYPhorNavigation = {
  currentPage: "overview",

  supportURL: "https://discord.gg/7NMvAFPNgD",

  initialized: false,

  pages: {
    overview: {
      title: "Visão geral",
      description: "Bem-vindo ao ZYPhor Dashboard."
    },
    servers: {
      title: "Meus servidores",
      description: "Gerencie os servidores onde o Gojo está instalado."
    },
    moderation: {
      title: "Moderação",
      description: "Gerencie as ferramentas de moderação."
    },
    security: {
      title: "Segurança",
      description: "Proteja seu servidor."
    },
    tickets: {
      title: "Tickets",
      description: "Configure o atendimento do servidor."
    },
    welcome: {
      title: "Boas-vindas",
      description: "Personalize as boas-vindas."
    },
    automations: {
      title: "Automações",
      description: "Gerencie tarefas automáticas."
    },
    economy: {
      title: "Economia",
      description: "Configure o sistema econômico."
    },
    battle: {
      title: "Batalhas",
      description: "Gerencie o sistema de batalhas."
    },
    music: {
      title: "Música",
      description: "Configure o sistema musical."
    },
    levels: {
      title: "Níveis e recompensas",
      description: "Gerencie níveis e recompensas."
    },
    creator: {
      title: "Creator",
      description: "Ferramentas para criadores."
    },
    plans: {
      title: "Planos VIP",
      description: "Consulte e ative o plano VIP do Gojo."
    },
    store: {
      title: "Loja VIP",
      description: "Personalizações e produtos disponíveis."
    },
    orders: {
      title: "Meus pedidos",
      description: "Acompanhe suas compras e pagamentos."
    },
    statistics: {
      title: "Estatísticas",
      description: "Acompanhe os dados do servidor."
    },
    integrations: {
      title: "Integrações",
      description: "Gerencie serviços conectados."
    },
    settings: {
      title: "Configurações",
      description: "Configure seu ambiente ZYPhor."
    },
    support: {
      title: "Suporte",
      description: "Acesse a comunidade oficial de suporte."
    },
    owner: {
      title: "Owner Panel",
      description: "Administração global do ZYPhor."
    }
  },

  init() {
    if (this.initialized) return;
    this.initialized = true;

    document.addEventListener("click", (event) => {
      const button = event.target.closest("[data-page]");
      if (!button) return;

      const page = button.dataset.page;

      if (page === "support") {
        window.open(this.supportURL, "_blank", "noopener,noreferrer");
        return;
      }

      this.navigate(page);
    });

    const menuToggle = document.getElementById("menuToggle");

    if (menuToggle) {
      menuToggle.addEventListener("click", () => {
        this.toggleSidebar();
      });
    }

    document.addEventListener("click", (event) => {
      const sidebar = document.getElementById("sidebar");
      const toggle = document.getElementById("menuToggle");

      if (!sidebar || window.innerWidth > 760) return;

      if (
        sidebar.classList.contains("open") &&
        !sidebar.contains(event.target) &&
        !toggle?.contains(event.target)
      ) {
        sidebar.classList.remove("open");
      }
    });

    document.addEventListener("zyphor:authChanged", (event) => {
      this.updateOwnerAccess(event.detail?.isGlobalOwner === true);
    });

    document.addEventListener("zyphor:serversLoaded", (event) => {
      this.updateOwnerAccess(event.detail?.isGlobalOwner === true);
    });

    this.updateOwnerAccess(
      window.ZYPhorApp?.isGlobalOwner === true
    );

    this.navigate(this.currentPage);
  },

  updateOwnerAccess(isOwner) {
    const ownerNavigation = document.getElementById(
      "ownerPanelNavigation"
    );

    if (ownerNavigation) {
      ownerNavigation.hidden = !isOwner;
    }

    if (!isOwner && this.currentPage === "owner") {
      this.navigate("overview");
    }
  },

  navigate(page) {
    if (!this.pages[page]) {
      console.warn("Página não encontrada:", page);
      return;
    }

    if (
      page === "owner" &&
      window.ZYPhorApp?.isGlobalOwner !== true
    ) {
      console.warn("Acesso ao Owner Panel não autorizado.");
      return;
    }

    this.currentPage = page;

    document.querySelectorAll(".nav-item").forEach((item) => {
      item.classList.toggle(
        "active",
        item.dataset.page === page
      );
    });

    const pageTitle = document.getElementById("pageTitle");
    const pageDescription = document.getElementById("pageDescription");

    const information = this.pages[page];

    if (pageTitle) {
      pageTitle.textContent = information.title;
    }

    if (pageDescription) {
      pageDescription.textContent = information.description;
    }

    document.dispatchEvent(
      new CustomEvent("zyphor:pageChanged", {
        detail: {
          page,
          information
        }
      })
    );

    if (window.innerWidth <= 760) {
      document.getElementById("sidebar")?.classList.remove("open");
    }
  },

  toggleSidebar() {
    document.getElementById("sidebar")?.classList.toggle("open");
  }
};

window.ZYPhorNavigation = ZYPhorNavigation;
