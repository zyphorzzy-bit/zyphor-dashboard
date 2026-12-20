/* =====================================
   ZYPHOR DASHBOARD
   PÁGINAS + SERVIDORES REAIS
===================================== */

const ZYPhorDashboard = {
  initialized: false,
  servers: [],
  selectedServer: null,
  isGlobalOwner: false,
  apiAvailable: false,

  modules: {
    moderation: {
      title: "Central de moderação",
      description: "Gerencie as ferramentas de moderação.",
      items: ["Histórico de punições", "Advertências", "Limpeza de mensagens", "Relatórios"]
    },
    security: {
      title: "Central de segurança",
      description: "Configure as proteções automáticas.",
      items: ["Anti-Spam", "Anti-Raid", "Anti-Link", "Anti-Flood", "Proteção de cargos"]
    },
    tickets: {
      title: "Sistema de tickets",
      description: "Configure o atendimento do seu servidor.",
      items: ["Painel de abertura", "Categorias", "Equipe de suporte", "Registros"]
    },
    welcome: {
      title: "Boas-vindas",
      description: "Configure a chegada de novos membros.",
      items: ["Mensagem de boas-vindas", "Canal de destino", "Imagem", "Cargos automáticos"]
    },
    automations: {
      title: "Automações",
      description: "Gerencie tarefas automáticas do Gojo.",
      items: ["Mensagens automáticas", "Agendamentos", "Ações programadas", "Regras"]
    },
    economy: {
      title: "ZYPhor Economy",
      description: "Gerencie a economia virtual.",
      items: ["Moedas", "Loja virtual", "Inventário", "Recompensas", "Transferências"]
    },
    battle: {
      title: "ZYPhor Battle",
      description: "Configure o sistema de batalhas.",
      items: ["Batalhas", "Forças e unidades", "Classes", "Recompensas", "Histórico"]
    },
    music: {
      title: "ZYPhor Music",
      description: "Configure o sistema musical.",
      items: ["Reprodução", "Fila", "Canais de voz", "Permissões", "Volume"]
    },
    levels: {
      title: "Níveis e recompensas",
      description: "Configure a progressão dos membros.",
      items: ["Sistema de XP", "Cargos por nível", "Ranking", "Recompensas"]
    },
    creator: {
      title: "ZYPhor Creator",
      description: "Ferramentas para criadores de conteúdo.",
      items: ["Perfil de criador", "Portfólio", "Publicações", "Calendário", "Parcerias"]
    },
    plans: {
      title: "Planos VIP",
      description: "Escolha um plano VIP para personalizar o Gojo no seu servidor.",
      message: "VIP mensal: R$ 7,90 por 30 dias. VIP anual: R$ 94,80 por 365 dias.",
      items: ["Plano mensal", "Plano anual", "Consultar assinatura"]
    },
    store: {
      title: "Loja ZYPhor",
      description: "Acesse os itens disponíveis para servidores VIP.",
      message: "A loja será conectada ao sistema de pedidos e pagamentos."
    },
    orders: {
      title: "Pedidos",
      description: "Acompanhe seus pedidos e pagamentos.",
      message: "O histórico será exibido quando o sistema de pedidos estiver conectado."
    },
    statistics: {
      title: "Estatísticas",
      description: "Acompanhe o desempenho do servidor.",
      message: "As estatísticas detalhadas ainda dependem da integração."
    },
    integrations: {
      title: "Integrações",
      description: "Gerencie as conexões da plataforma.",
      items: ["Discord", "ZYPhor API", "Serviços externos"]
    },
    settings: {
      title: "Configurações",
      description: "Personalize o funcionamento do Gojo.",
      items: ["Prefixo", "Idioma", "Canais de registro", "Permissões"]
    },
    support: {
      title: "Suporte",
      description: "Precisa de ajuda com o ZYPhor?",
      message: "Entre no servidor oficial da comunidade para receber suporte."
    },
    owner: {
      title: "Owner Panel",
      description: "Painel global de gerenciamento ZYPhor.",
      message: "Área restrita ao proprietário global."
    }
  },

  init() {
    if (this.initialized) return;

    document.addEventListener("zyphor:pageChanged", event => {
      this.render(event.detail.page);
    });

    document.addEventListener("zyphor:authChanged", event => {
      const detail = event.detail || {};

      this.servers = Array.isArray(detail.servers)
        ? detail.servers
        : this.servers;

      this.isGlobalOwner = detail.isGlobalOwner === true;
      this.apiAvailable = detail.apiAvailable === true;

      this.updateOwnerNavigation();
      this.updateServerSelector();
      this.renderCurrentPage();
    });

    document.addEventListener("zyphor:serversLoaded", event => {
      const detail = event.detail || {};

      this.servers = Array.isArray(detail.servers)
        ? detail.servers
        : [];

      this.isGlobalOwner = detail.isGlobalOwner === true;

      this.updateServerSelector();
      this.renderCurrentPage();
    });

    this.initialized = true;

    this.updateOwnerNavigation();
    this.updateServerSelector();
  },

  createElement(tag, className, content) {
    const element = document.createElement(tag);

    if (className) element.className = className;
    if (content !== undefined) element.textContent = content;

    return element;
  },

  renderCurrentPage() {
    const page = window.ZYPhorNavigation?.currentPage || "overview";
    this.render(page);
  },

  updateOwnerNavigation() {
    const ownerNavigation =
      document.getElementById("ownerPanelNavigation");

    if (ownerNavigation) {
      ownerNavigation.hidden = !this.isGlobalOwner;
    }
  },

  updateServerSelector() {
    const selector = document.querySelector(".server-selector");
    if (!selector) return;

    selector.replaceChildren();

    const avatar = this.createElement(
      "div",
      "server-avatar",
      this.selectedServer?.name?.charAt(0)?.toUpperCase() || "Z"
    );

    if (this.selectedServer?.icon) {
      avatar.textContent = "";
      avatar.style.backgroundImage =
        `url("${this.selectedServer.icon}")`;
      avatar.style.backgroundSize = "cover";
      avatar.style.backgroundPosition = "center";
    }

    const info = this.createElement("div", "server-info");

    info.appendChild(this.createElement(
      "strong",
      "",
      this.selectedServer?.name || "Selecionar servidor"
    ));

    info.appendChild(this.createElement(
      "span",
      "",
      this.selectedServer
        ? `${this.formatNumber(this.selectedServer.memberCount)} membros`
        : `${this.servers.length} servidores disponíveis`
    ));

    const arrow = this.createElement("span", "selector-arrow", "⌄");

    selector.append(avatar, info, arrow);

    selector.style.cursor = this.servers.length ? "pointer" : "default";

    selector.onclick = () => {
      if (!this.servers.length) {
        window.ZYPhorApp?.notify(
          "Nenhum servidor disponível para gerenciamento.",
          "info"
        );
        return;
      }

      this.render("servers");
      window.ZYPhorNavigation?.navigate("servers");
    };
  },

  selectServer(serverId) {
    const server = this.servers.find(item => item.id === serverId);
    if (!server) return;

    this.selectedServer = server;
    this.updateServerSelector();

    window.ZYPhorApp?.notify(
      `Servidor selecionado: ${server.name}`,
      "success"
    );

    this.render("servers");
  },

  formatNumber(value) {
    const number = Number(value);

    if (!Number.isFinite(number)) return "--";

    return new Intl.NumberFormat("pt-BR").format(number);
  },

  render(page) {
    const container = document.getElementById("pageContent");
    if (!container) return;

    if (page === "overview") {
      this.renderOverview();
      return;
    }

    if (page === "servers") {
      this.renderServers();
      return;
    }

    if (page === "owner" && !this.isGlobalOwner) {
      window.ZYPhorApp?.notify(
        "Você não tem autorização para acessar o Owner Panel.",
        "error"
      );

      window.ZYPhorNavigation?.navigate("overview");
      return;
    }

    const module = this.modules[page];
    if (!module) return;

    container.replaceChildren();

    const heading = this.createElement("div", "section-heading");
    heading.append(
      this.createElement("h2", "", module.title),
      this.createElement("p", "", module.description)
    );

    container.appendChild(heading);

    if (module.message) {
      const notice = this.createElement(
        "article",
        "dashboard-card module-notice"
      );

      notice.appendChild(
        this.createElement("p", "", module.message)
      );

      container.appendChild(notice);
    }

    if (module.items?.length) {
      const card = this.createElement(
        "article",
        "dashboard-card module-actions"
      );

      card.appendChild(
        this.createElement("h3", "", "Recursos")
      );

      const list = this.createElement("div", "quick-actions");

      module.items.forEach(item => {
        const row = this.createElement("div", "quick-action-item");

        row.appendChild(this.createElement("span", "", item));
        row.appendChild(
          this.createElement("span", "module-status", "Aguardando integração")
        );

        list.appendChild(row);
      });

      card.appendChild(list);
      container.appendChild(card);
    }

    if (page === "support") {
      const link = this.createElement(
        "a",
        "primary-button",
        "Abrir suporte oficial"
      );

      link.href = "https://discord.gg/7NMvAFPNgD";
      link.target = "_blank";
      link.rel = "noopener noreferrer";

      container.appendChild(link);
    }
  },

  renderOverview() {
    const container = document.getElementById("pageContent");
    if (!container) return;

    container.replaceChildren();

    const banner = this.createElement("section", "welcome-banner");

    banner.appendChild(
      this.createElement("h2", "", "ZYPhor Dashboard")
    );

    banner.appendChild(
      this.createElement(
        "p",
        "",
        "Gerencie seus servidores e os recursos do Gojo em um só lugar."
      )
    );

    container.appendChild(banner);

    const heading = this.createElement("div", "section-heading");

    heading.appendChild(
      this.createElement("h2", "", "Visão geral")
    );

    heading.appendChild(
      this.createElement(
        "p",
        "",
        this.apiAvailable
          ? "Dados recebidos da API do Gojo."
          : "Aguardando conexão com a API do Gojo."
      )
    );

    container.appendChild(heading);

    const totalMembers = this.servers.reduce(
      (sum, server) => sum + (Number(server.memberCount) || 0),
      0
    );

    const vipServers = this.servers.filter(
      server => String(server.plan || "").toLowerCase() === "vip"
    ).length;

    const grid = this.createElement("div", "stats-grid");

    const stats = [
      ["Servidores", this.apiAvailable ? this.formatNumber(this.servers.length) : "--"],
      ["Membros", this.apiAvailable ? this.formatNumber(totalMembers) : "--"],
      ["Servidores VIP", this.apiAvailable ? this.formatNumber(vipServers) : "--"],
      ["Status da API", this.apiAvailable ? "Conectada" : "Pendente"]
    ];

    stats.forEach(([label, value]) => {
      const card = this.createElement("article", "stat-card");

      card.appendChild(
        this.createElement("span", "stat-label", label)
      );

      card.appendChild(
        this.createElement("strong", "", value)
      );

      card.appendChild(
        this.createElement(
          "small",
          "",
          this.apiAvailable ? "Dados atualizados pela API" : "Aguardando integração"
        )
      );

      grid.appendChild(card);
    });

    container.appendChild(grid);

    const actions = this.createElement("article", "dashboard-card");
    actions.style.marginTop = "18px";

    actions.appendChild(
      this.createElement("h3", "", "Acesso rápido")
    );

    const button = this.createElement(
      "button",
      "zy-button",
      "Visualizar meus servidores"
    );

    button.type = "button";
    button.addEventListener("click", () => {
      window.ZYPhorNavigation?.navigate("servers");
    });

    actions.appendChild(button);
    container.appendChild(actions);
  },

  renderServers() {
    const container = document.getElementById("pageContent");
    if (!container) return;

    container.replaceChildren();

    const heading = this.createElement("div", "section-heading");

    heading.appendChild(
      this.createElement("h2", "", "Meus servidores")
    );

    heading.appendChild(
      this.createElement(
        "p",
        "",
        "Servidores em que você tem permissão para gerenciar o Gojo."
      )
    );

    container.appendChild(heading);

    if (!this.apiAvailable) {
      container.appendChild(
        window.ZYPhorComponents.emptyState(
          "API ainda não conectada",
          "Configure o endereço público da API para carregar seus servidores."
        )
      );
      return;
    }

    if (!this.servers.length) {
      container.appendChild(
        window.ZYPhorComponents.emptyState(
          "Nenhum servidor disponível",
          "Instale o Gojo em um servidor ou verifique suas permissões de gerenciamento."
        )
      );
      return;
    }

    const grid = this.createElement("div", "server-grid");

    this.servers.forEach(server => {
      const card = this.createElement("article", "dashboard-card server-card");

      const top = this.createElement("div", "server-card-top");

      const avatar = this.createElement(
        "div",
        "server-card-avatar",
        server.name?.charAt(0)?.toUpperCase() || "?"
      );

      if (server.icon) {
        avatar.textContent = "";
        avatar.style.backgroundImage = `url("${server.icon}")`;
        avatar.style.backgroundSize = "cover";
        avatar.style.backgroundPosition = "center";
      }

      const information = this.createElement("div", "server-card-information");

      information.appendChild(
        this.createElement("strong", "", server.name || "Servidor sem nome")
      );

      information.appendChild(
        this.createElement(
          "small",
          "",
          `${this.formatNumber(server.memberCount)} membros`
        )
      );

      top.append(avatar, information);
      card.appendChild(top);

      const planName = String(server.plan || "free").toLowerCase() === "vip"
        ? "VIP"
        : "Gratuito";

      const plan = this.createElement(
        "div",
        "server-card-plan",
        `Plano: ${planName}`
      );

      card.appendChild(plan);

      const selectButton = this.createElement(
        "button",
        "zy-button",
        this.selectedServer?.id === server.id
          ? "Servidor selecionado"
          : "Gerenciar servidor"
      );

      selectButton.type = "button";
      selectButton.addEventListener("click", () => {
        this.selectServer(server.id);
      });

      card.appendChild(selectButton);
      grid.appendChild(card);
    });

    container.appendChild(grid);
  }
};

window.ZYPhorDashboard = ZYPhorDashboard;
