
"use strict";

const ZYPhorDashboard = {
  initialized: false,
  servers: [],
  selectedServer: null,
  serverData: null,
  isGlobalOwner: false,
  apiAvailable: false,

  modules: {
    moderation: ["Histórico de punições", "Advertências", "Limpeza de mensagens"],
    security: ["Anti-Spam", "Anti-Raid", "Anti-Link", "Anti-Flood"],
    tickets: ["Painel de abertura", "Categorias", "Equipe de suporte"],
    welcome: ["Mensagem de boas-vindas", "Canal de destino", "Cargos automáticos"],
    automations: ["Mensagens automáticas", "Agendamentos", "Regras"],
    economy: ["Moedas", "Loja virtual", "Inventário", "Recompensas"],
    battle: ["Batalhas", "Cartas", "Recompensas"],
    music: ["Reprodução", "Fila", "Canais de voz"],
    levels: ["Sistema de XP", "Cargos por nível", "Ranking"],
    creator: ["Perfil de criador", "Publicações", "Calendário"],
    integrations: ["Discord", "ZYPhor API"],
    statistics: ["Estatísticas do servidor"],
    orders: ["Histórico de pedidos"]
  },

  init() {
    if (this.initialized) return;
    this.initialized = true;

    document.addEventListener("zyphor:pageChanged", event => {
      this.render(event.detail?.page || "overview");
    });

    document.addEventListener("zyphor:authChanged", event => {
      const detail = event.detail || {};
      this.servers = Array.isArray(detail.servers) ? detail.servers : [];
      this.isGlobalOwner = detail.isGlobalOwner === true;
      this.apiAvailable = detail.apiAvailable === true;
      this.updateOwnerNavigation();
      this.updateServerSelector();
      this.renderCurrentPage();
    });

    document.addEventListener("zyphor:serversLoaded", event => {
      const detail = event.detail || {};
      this.servers = Array.isArray(detail.servers) ? detail.servers : [];
      this.isGlobalOwner = detail.isGlobalOwner === true;
      this.apiAvailable = true;
      this.updateOwnerNavigation();
      this.updateServerSelector();
      this.renderCurrentPage();
    });

    this.updateOwnerNavigation();
    this.updateServerSelector();
  },

  el(tag, className, content) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (content !== undefined) node.textContent = content;
    return node;
  },

  button(label, action, className = "zy-button") {
    const node = this.el("button", className, label);
    node.type = "button";
    node.addEventListener("click", action);
    return node;
  },

  card(title, description) {
    const node = this.el("article", "dashboard-card");
    if (title) node.appendChild(this.el("h3", "", title));
    if (description) node.appendChild(this.el("p", "", description));
    return node;
  },

  notice(message) {
    return this.el("article", "dashboard-card module-notice", message);
  },

  notify(message, type = "info") {
    window.ZYPhorApp?.notify(message, type);
  },

  formatNumber(value) {
    const number = Number(value);
    return Number.isFinite(number)
      ? new Intl.NumberFormat("pt-BR").format(number)
      : "--";
  },

  formatMoney(value) {
    return Number(value || 0).toLocaleString("pt-BR", {
      style: "currency",
      currency: "BRL"
    });
  },

  updateOwnerNavigation() {
    const nav = document.getElementById("ownerPanelNavigation");
    if (nav) nav.hidden = !this.isGlobalOwner;
  },

  updateServerSelector() {
    const selector = document.querySelector(".server-selector");
    if (!selector) return;

    selector.replaceChildren();

    const avatar = this.el(
      "div",
      "server-avatar",
      this.selectedServer?.name?.charAt(0)?.toUpperCase() || "Z"
    );

    if (this.selectedServer?.icon) {
      avatar.textContent = "";
      avatar.style.backgroundImage = `url("${this.selectedServer.icon}")`;
      avatar.style.backgroundSize = "cover";
      avatar.style.backgroundPosition = "center";
    }

    const info = this.el("div", "server-info");
    info.append(
      this.el("strong", "", this.selectedServer?.name || "Selecionar servidor"),
      this.el(
        "span",
        "",
        this.selectedServer
          ? `${this.formatNumber(this.selectedServer.memberCount)} membros`
          : `${this.servers.length} servidores disponíveis`
      )
    );

    selector.append(
      avatar,
      info,
      this.el("span", "selector-arrow", "⌄")
    );

    selector.style.cursor = this.servers.length ? "pointer" : "default";
    selector.onclick = () => this.render("servers");
  },

  async selectServer(serverId) {
    const server = this.servers.find(item => item.id === serverId);
    if (!server) return;

    this.selectedServer = server;
    this.serverData = null;
    this.updateServerSelector();
    this.render("settings");

    try {
      const result = await window.ZYPhorApp.getServer(serverId);
      this.serverData = result.server || null;
      this.render("settings");
    } catch (error) {
      this.notify(error.message, "error");
    }
  },

  renderCurrentPage() {
    const page = window.ZYPhorNavigation?.currentPage || "overview";
    this.render(page);
  },

  render(page) {
    const container = document.getElementById("pageContent");
    if (!container) return;

    if (page === "overview") return this.renderOverview();
    if (page === "servers") return this.renderServers();
    if (page === "plans") return this.renderPlans();
    if (page === "settings") return this.renderSettings();
    if (page === "owner") return this.renderOwner();
    if (page === "support") return this.renderSupport();

    if (!this.selectedServer) {
      container.replaceChildren(
        this.notice("Selecione um servidor antes de acessar as configurações.")
      );
      container.appendChild(
        this.button("Ver servidores", () => this.render("servers"))
      );
      return;
    }

    const items = this.modules[page];
    if (!items) return;

    container.replaceChildren();
    container.appendChild(this.el("h2", "", page.toUpperCase()));
    container.appendChild(this.el(
      "p",
      "",
      `Servidor: ${this.selectedServer.name}`
    ));
    container.appendChild(this.notice(
      "Esta área ainda não possui controles conectados à API. Nenhuma alteração será simulada ou apresentada como salva."
    ));

    const list = this.card("Recursos previstos");
    items.forEach(item => list.appendChild(this.el("p", "", item)));
    container.appendChild(list);
  },

  renderOverview() {
    const container = document.getElementById("pageContent");
    if (!container) return;

    container.replaceChildren();

    const banner = this.el("section", "welcome-banner");
    banner.append(
      this.el("h2", "", "ZYPhor Dashboard"),
      this.el("p", "", "Gerencie seus servidores e os recursos do Gojo.")
    );
    container.appendChild(banner);

    const heading = this.el("div", "section-heading");
    heading.append(
      this.el("h2", "", "Visão geral"),
      this.el(
        "p",
        "",
        this.apiAvailable
          ? "Conexão com a API estabelecida."
          : "Aguardando conexão com a API do Gojo."
      )
    );
    container.appendChild(heading);

    const totalMembers = this.servers.reduce(
      (sum, server) => sum + (Number(server.memberCount) || 0),
      0
    );

    const vipCount = this.servers.filter(
      server => String(server.plan).toLowerCase() === "vip"
    ).length;

    const grid = this.el("div", "stats-grid");

    [
      ["Servidores", this.apiAvailable ? this.formatNumber(this.servers.length) : "--"],
      ["Membros", this.apiAvailable ? this.formatNumber(totalMembers) : "--"],
      ["Servidores VIP", this.apiAvailable ? this.formatNumber(vipCount) : "--"],
      ["API", this.apiAvailable ? "Conectada" : "Pendente"]
    ].forEach(([label, value]) => {
      const item = this.el("article", "stat-card");
      item.append(
        this.el("span", "stat-label", label),
        this.el("strong", "", value)
      );
      grid.appendChild(item);
    });

    container.appendChild(grid);
    container.appendChild(this.button(
      "Visualizar meus servidores",
      () => this.render("servers")
    ));
  },

  renderServers() {
    const container = document.getElementById("pageContent");
    if (!container) return;

    container.replaceChildren();
    container.appendChild(this.el("h2", "", "Meus servidores"));
    container.appendChild(this.el(
      "p",
      "",
      "Servidores em que sua conta possui permissão para gerenciar o Gojo."
    ));

    if (!this.apiAvailable) {
      container.appendChild(this.notice("A API ainda não está conectada."));
      return;
    }

    if (!this.servers.length) {
      container.appendChild(this.notice(
        "Nenhum servidor disponível. Verifique se o Gojo está no servidor e se sua conta possui permissão de gerenciamento."
      ));
      return;
    }

    const grid = this.el("div", "server-grid");

    this.servers.forEach(server => {
      const card = this.el("article", "dashboard-card server-card");
      const top = this.el("div", "server-card-top");

      const avatar = this.el(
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

      const info = this.el("div", "server-card-information");
      info.append(
        this.el("strong", "", server.name || "Servidor"),
        this.el("small", "", `${this.formatNumber(server.memberCount)} membros`)
      );

      top.append(avatar, info);
      card.appendChild(top);

      card.appendChild(this.el(
        "p",
        "server-card-plan",
        `Plano: ${String(server.plan).toLowerCase() === "vip" ? "VIP" : "Free"}`
      ));

      card.appendChild(this.button(
        this.selectedServer?.id === server.id ? "Selecionado" : "Gerenciar servidor",
        () => this.selectServer(server.id)
      ));

      grid.appendChild(card);
    });

    container.appendChild(grid);
  },

  renderPlans() {
    const container = document.getElementById("pageContent");
    if (!container) return;

    container.replaceChildren();
    container.appendChild(this.el("h2", "", "Planos do Gojo"));
    container.appendChild(this.notice(
      "O plano Free inclui as funções normais. O VIP libera personalização do Gojo e recursos adicionais."
    ));

    const free = this.card("Free", "Funções normais do Gojo.");
    free.appendChild(this.el("strong", "", "Gratuito"));
    container.appendChild(free);

    const monthly = this.card("VIP Mensal", "Personalização e recursos VIP por 30 dias.");
    monthly.appendChild(this.el("strong", "", "R$ 7,90 / mês"));
    container.appendChild(monthly);

    const yearly = this.card("VIP Anual", "Personalização e recursos VIP por 365 dias.");
    yearly.appendChild(this.el("strong", "", "R$ 90,70 / ano"));
    container.appendChild(yearly);

    container.appendChild(this.notice(
      "A contratação e a confirmação de pagamento ainda não estão conectadas. Não existe checkout ativo nesta tela."
    ));
  },

  renderSettings() {
    const container = document.getElementById("pageContent");
    if (!container) return;

    container.replaceChildren();
    container.appendChild(this.el("h2", "", "Configurações do servidor"));

    if (!this.selectedServer) {
      container.appendChild(this.notice("Selecione um servidor para continuar."));
      container.appendChild(this.button("Meus servidores", () => this.render("servers")));
      return;
    }

    container.appendChild(this.el(
      "p",
      "",
      `Servidor selecionado: ${this.selectedServer.name}`
    ));

    if (!this.serverData) {
      container.appendChild(this.notice("Carregando configurações do servidor..."));
      return;
    }

    const settings = this.serverData.settings?.settings || {};

    const prefix = this.el("input", "zy-input");
    prefix.value = settings.prefix || "z.";
    prefix.maxLength = 5;
    prefix.placeholder = "Prefixo";

    const label = this.el("label", "", "Prefixo do Gojo");
    label.appendChild(prefix);

    const language = this.el("select", "zy-input");

    [
      ["pt-BR", "Português"],
      ["en-US", "English"]
    ].forEach(([value, text]) => {
      const option = this.el("option", "", text);
      option.value = value;
      language.appendChild(option);
    });

    language.value = settings.language || "pt-BR";

    const languageLabel = this.el("label", "", "Idioma");
    languageLabel.appendChild(language);

    const save = this.button("Salvar configurações", async () => {
      try {
        await window.ZYPhorApp.saveServerSettings(
          this.selectedServer.id,
          {
            prefix: prefix.value.trim(),
            language: language.value
          }
        );

        const result = await window.ZYPhorApp.getServer(this.selectedServer.id);
        this.serverData = result.server;
        this.notify("Configurações atualizadas.", "success");
      } catch (error) {
        this.notify(error.message, "error");
      }
    });

    const card = this.card("Preferências básicas");
    card.append(label, languageLabel, save);
    container.appendChild(card);

    const plan = this.serverData.plan?.id || "free";
    container.appendChild(this.notice(`Plano atual: ${plan.toUpperCase()}.`));
  },

  async renderOwner() {
    const container = document.getElementById("pageContent");
    if (!container) return;

    if (!this.isGlobalOwner) {
      container.replaceChildren(this.notice("Acesso restrito ao proprietário global."));
      return;
    }

    container.replaceChildren();
    container.appendChild(this.el("h2", "", "Owner Panel"));
    container.appendChild(this.notice(
      "Área global. Somente o proprietário autorizado pode visualizar vendas e gerenciar planos."
    ));

    const grantCard = this.card(
      "Conceder plano a um servidor",
      "Escolha o servidor e defina o plano. Esta ação altera o plano real pela API."
    );

    const serverSelect = this.el("select", "zy-input");
    serverSelect.appendChild(this.el("option", "", "Selecione um servidor"));

    this.servers.forEach(server => {
      const option = this.el("option", "", server.name || server.id);
      option.value = server.id;
      serverSelect.appendChild(option);
    });

    const planSelect = this.el("select", "zy-input");

    [
      ["free", "Free"],
      ["vip", "VIP"]
    ].forEach(([value, label]) => {
      const option = this.el("option", "", label);
      option.value = value;
      planSelect.appendChild(option);
    });

    const durationSelect = this.el("select", "zy-input");

    [
      ["30", "30 dias"],
      ["365", "365 dias"]
    ].forEach(([value, label]) => {
      const option = this.el("option", "", label);
      option.value = value;
      durationSelect.appendChild(option);
    });

    const durationLabel = this.el("label", "", "Duração do VIP");
    durationLabel.appendChild(durationSelect);

    planSelect.addEventListener("change", () => {
      durationLabel.hidden = planSelect.value !== "vip";
    });

    durationLabel.hidden = true;

    const serverLabel = this.el("label", "", "Servidor");
    serverLabel.appendChild(serverSelect);

    const planLabel = this.el("label", "", "Plano");
    planLabel.appendChild(planSelect);

    const grantButton = this.button("Conceder plano", async () => {
      const guildId = serverSelect.value;
      const planId = planSelect.value;
      const days = Number(durationSelect.value);

      if (!guildId) {
        this.notify("Selecione um servidor.", "warning");
        return;
      }

      const server = this.servers.find(item => item.id === guildId);
      const description = planId === "vip"
        ? `Conceder VIP por ${days} dias para ${server?.name || guildId}?`
        : `Definir o plano Free para ${server?.name || guildId}?`;

      if (!window.confirm(description)) return;

      grantButton.disabled = true;
      grantButton.textContent = "Aplicando...";

      try {
        await window.ZYPhorApp.grantOwnerPlan(
          guildId,
          planId,
          planId === "vip" ? days : 30
        );

        this.notify(
          `Plano ${planId.toUpperCase()} aplicado ao servidor.`,
          "success"
        );

        await this.renderOwner();
      } catch (error) {
        this.notify(error.message, "error");
        grantButton.disabled = false;
        grantButton.textContent = "Conceder plano";
      }
    });

    grantCard.append(
      serverLabel,
      planLabel,
      durationLabel,
      grantButton
    );

    container.appendChild(grantCard);

    try {
      const [plansResult, salesResult] = await Promise.all([
        window.ZYPhorApp.getOwnerPlans(),
        window.ZYPhorApp.getOwnerSales()
      ]);

      const revenue = this.card("Receita de vendas VIP");
      revenue.appendChild(this.el(
        "strong",
        "",
        this.formatMoney(salesResult.revenue)
      ));
      container.appendChild(revenue);

      const sales = this.card("Vendas VIP");
      const saleList = Array.isArray(salesResult.sales)
        ? salesResult.sales
        : [];

      if (!saleList.length) {
        sales.appendChild(this.el("p", "", "Nenhuma venda registrada."));
      } else {
        saleList.forEach(sale => {
          sales.appendChild(this.el(
            "p",
            "",
            `${sale.customerName || sale.userId || "Cliente"} — ${this.formatMoney(sale.amount)} — ${sale.status || "Pendente"}`
          ));
        });
      }

      container.appendChild(sales);

      const planCard = this.card("Planos dos servidores");
      const serverPlans = Array.isArray(plansResult.servers)
        ? plansResult.servers
        : [];

      if (!serverPlans.length) {
        planCard.appendChild(this.el("p", "", "Nenhum plano registrado."));
      }

      serverPlans.forEach(item => {
        const row = this.el("div", "module-action-item");

        row.appendChild(this.el(
          "span",
          "",
          `${item.serverName || item.guildId} — ${String(item.plan).toUpperCase()}${item.expiresAt ? ` — expira ${new Date(item.expiresAt).toLocaleDateString("pt-BR")}` : ""}`
        ));

        if (String(item.plan).toLowerCase() === "vip") {
          row.appendChild(this.button("Remover VIP", async () => {
            if (!window.confirm(
              `Remover o VIP de ${item.serverName || item.guildId}?`
            )) return;

            try {
              await window.ZYPhorApp.removeOwnerPlan(item.guildId);
              this.notify("Plano atualizado para Free.", "success");
              await this.renderOwner();
            } catch (error) {
              this.notify(error.message, "error");
            }
          }));
        }

        planCard.appendChild(row);
      });

      container.appendChild(planCard);
    } catch (error) {
      container.appendChild(this.notice(
        `Não foi possível carregar os dados do Owner Panel: ${error.message}`
      ));
    }
  },

  renderSupport() {
    const container = document.getElementById("pageContent");
    if (!container) return;

    container.replaceChildren();
    container.appendChild(this.el("h2", "", "Suporte"));
    container.appendChild(this.notice(
      "Entre na comunidade oficial para receber ajuda com o Gojo e o ZYPhor Dashboard."
    ));

    const link = this.el("a", "primary-button", "Abrir suporte oficial");
    link.href = "https://discord.gg/7NMvAFPNgD";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    container.appendChild(link);
  }
};

window.ZYPhorDashboard = ZYPhorDashboard;
