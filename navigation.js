
/* =====================================
   ZYPHOR DASHBOARD
   SISTEMA DE NAVEGAÇÃO
===================================== */

const ZYPhorNavigation = {

  currentPage: "overview",

  pages: {
    overview: {
      title: "Visão geral",
      description: "Bem-vindo ao ZYPhor Dashboard."
    },
    servers: {
      title: "Servidores",
      description: "Gerencie seus servidores Discord."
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
      description: "Configure a economia do servidor."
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
    }
  },

  init() {
    document.addEventListener("click", (event) => {
      const button = event.target.closest("[data-page]");

      if (!button) return;

      const page = button.dataset.page;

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

    this.navigate(this.currentPage);
  },

  navigate(page) {
    if (!this.pages[page]) {
      console.warn("Página não encontrada:", page);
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


/* =====================================
   DISPONIBILIZA GLOBALMENTE
===================================== */

window.ZYPhorNavigation = ZYPhorNavigation;
