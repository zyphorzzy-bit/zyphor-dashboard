"use strict";

const ZYPhorApp = {
  initialized: false,
  supabase: null,
  currentUser: null,
  currentSession: null,
  supabasePromise: null,
  isGlobalOwner: false,
  servers: [],
  apiAvailable: false,
  sessionVersion: 0,

  async init() {
    if (this.initialized) return;
    this.initialized = true;

    this.checkDependencies();

    window.ZYPhorDashboard?.init();
    window.ZYPhorNavigation?.init();

    this.initializeNotifications();
    this.initializeLanguage();
    this.initializeAccount();

    await this.initializeSupabase();
    this.notifyReady();
  },

  checkDependencies() {
    [
      "ZYPhorComponents",
      "ZYPhorTranslations",
      "ZYPhorNavigation",
      "ZYPhorDashboard"
    ].forEach(name => {
      if (!window[name]) {
        console.error("Dependência não encontrada:", name);
      }
    });
  },

  loadSupabaseLibrary() {
    if (window.supabase?.createClient) {
      return Promise.resolve();
    }

    if (this.supabasePromise) {
      return this.supabasePromise;
    }

    this.supabasePromise = new Promise((resolve, reject) => {
      const script = document.createElement("script");

      script.src =
        "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js";

      script.async = true;

      script.onload = () => {
        if (window.supabase?.createClient) {
          resolve();
        } else {
          reject(
            new Error("Biblioteca Supabase indisponível.")
          );
        }
      };

      script.onerror = () => {
        reject(
          new Error("Falha ao carregar a biblioteca Supabase.")
        );
      };

      document.head.appendChild(script);
    }).catch(error => {
      this.supabasePromise = null;
      throw error;
    });

    return this.supabasePromise;
  },

  async initializeSupabase() {
    if (this.supabase) return this.supabase;

    const config = window.ZYPHOR_CONFIG;

    if (
      !config?.SUPABASE_URL ||
      !config?.SUPABASE_ANON_KEY
    ) {
      this.notify(
        "Configuração do login indisponível.",
        "error"
      );
      return null;
    }

    try {
      await this.loadSupabaseLibrary();

      this.supabase = window.supabase.createClient(
        config.SUPABASE_URL,
        config.SUPABASE_ANON_KEY,
        {
          auth: {
            persistSession: true,
            autoRefreshToken: true,
            detectSessionInUrl: true
          }
        }
      );

      const { data, error } =
        await this.supabase.auth.getSession();

      if (error) throw error;

      await this.updateSession(data.session || null);

      this.supabase.auth.onAuthStateChange(
        (_event, session) => {
          this.updateSession(session || null);
        }
      );

      return this.supabase;
    } catch (error) {
      console.error(
        "Erro ao inicializar login:",
        error
      );

      this.notify(
        "Não foi possível conectar ao login.",
        "error"
      );

      return null;
    }
  },

  async loginDiscord() {
    const client =
      this.supabase || await this.initializeSupabase();

    if (!client) {
      this.notify(
        "Login indisponível no momento.",
        "error"
      );
      return;
    }

    try {
      const config = window.ZYPHOR_CONFIG;

      const { error } =
        await client.auth.signInWithOAuth({
          provider: "discord",
          options: {
            redirectTo: config.DASHBOARD_URL,
            scopes: "identify guilds"
          }
        });

      if (error) throw error;
    } catch (error) {
      console.error(
        "Erro no login Discord:",
        error
      );

      this.notify(
        "Não foi possível iniciar o login pelo Discord.",
        "error"
      );
    }
  },

  async logout() {
    if (!this.supabase) return;

    try {
      const { error } =
        await this.supabase.auth.signOut();

      if (error) throw error;

      await this.updateSession(null);

      this.notify(
        "Você saiu da sua conta.",
        "success"
      );
    } catch (error) {
      console.error(
        "Erro ao sair:",
        error
      );

      this.notify(
        "Não foi possível encerrar a sessão.",
        "error"
      );
    }
  },

  async updateSession(session) {
    const version = ++this.sessionVersion;

    this.currentSession = session;
    this.currentUser = session?.user || null;

    this.isGlobalOwner = false;
    this.servers = [];
    this.apiAvailable = false;

    this.updateAccount(this.currentUser);

    if (session?.access_token) {
      await this.loadDashboardData(version);
    }

    if (version !== this.sessionVersion) return;

    document.dispatchEvent(
      new CustomEvent("zyphor:authChanged", {
        detail: {
          user: this.currentUser,
          servers: this.servers,
          isGlobalOwner: this.isGlobalOwner,
          apiAvailable: this.apiAvailable
        }
      })
    );
  },

  async apiRequest(path, options = {}) {
    const config = window.ZYPHOR_CONFIG;

    const baseURL = String(
      config?.API_URL || ""
    ).replace(/\/+$/, "");

    if (!baseURL) {
      throw new Error(
        "Endereço da API não configurado."
      );
    }

    const token = this.currentSession?.access_token;

    if (!token) {
      throw new Error(
        "Sessão Discord não encontrada."
      );
    }

    const method = String(
      options.method || "GET"
    ).toUpperCase();

    const headers = {
      Authorization: `Bearer ${token}`,
      Accept: "application/json"
    };

    const request = {
      method,
      headers,
      cache: "no-store"
    };

    if (options.body !== undefined) {
      headers["Content-Type"] = "application/json";
      request.body = JSON.stringify(options.body);
    }

    let response;

    try {
      response = await fetch(
        `${baseURL}/api${path}`,
        request
      );
    } catch (error) {
      throw new Error(
        "Não foi possível conectar à API do Gojo."
      );
    }

    let result;

    try {
      result = await response.json();
    } catch {
      throw new Error(
        "Resposta inválida da API."
      );
    }

    if (!response.ok || result.success === false) {
      throw new Error(
        result.error ||
        `Erro na API (${response.status}).`
      );
    }

    return result;
  },

  async loadDashboardData(version = this.sessionVersion) {
    try {
      const result = await this.apiRequest("/servers");

      if (version !== this.sessionVersion) return;

      this.servers = Array.isArray(result.servers)
        ? result.servers
        : [];

      this.apiAvailable = true;
    } catch (error) {
      if (version !== this.sessionVersion) return;

      console.error(
        "Erro ao carregar servidores:",
        error
      );

      this.servers = [];
      this.apiAvailable = false;

      this.notify(
        error.message ||
        "Não foi possível carregar os servidores do Gojo.",
        "error"
      );

      return;
    }

    if (version !== this.sessionVersion) return;

    try {
      const ownerResult =
        await this.apiRequest("/owner/status");

      if (version !== this.sessionVersion) return;

      this.isGlobalOwner =
        ownerResult.owner === true;
    } catch {
      this.isGlobalOwner = false;
    }

    if (version !== this.sessionVersion) return;

    document.dispatchEvent(
      new CustomEvent("zyphor:serversLoaded", {
        detail: {
          servers: this.servers,
          isGlobalOwner: this.isGlobalOwner
        }
      })
    );
  },

  async getServer(serverId) {
    if (!serverId) {
      throw new Error("Selecione um servidor.");
    }

    return this.apiRequest(
      `/servers/${encodeURIComponent(serverId)}`
    );
  },

  async saveServerSettings(serverId, settings) {
    if (!serverId) {
      throw new Error("Selecione um servidor.");
    }

    if (
      !settings ||
      typeof settings !== "object" ||
      Array.isArray(settings)
    ) {
      throw new Error("Configurações inválidas.");
    }

    const result = await this.apiRequest(
      `/servers/${encodeURIComponent(serverId)}/settings`,
      {
        method: "PUT",
        body: { ...settings }
      }
    );

    this.notify(
      "Configurações salvas.",
      "success"
    );

    return result;
  },

  async setServerManager(
    serverId,
    managerUserId = null,
    managerRoleId = null
  ) {
    if (!serverId) {
      throw new Error("Selecione um servidor.");
    }

    return this.apiRequest(
      `/servers/${encodeURIComponent(serverId)}/settings`,
      {
        method: "PUT",
        body: {
          managerUserId,
          managerRoleId
        }
      }
    );
  },

  async getOwnerPlans() {
    return this.apiRequest("/owner/plans");
  },

  async grantOwnerPlan(
    guildId,
    planId,
    days = 30
  ) {
    return this.apiRequest(
      `/owner/plans/${encodeURIComponent(guildId)}`,
      {
        method: "POST",
        body: {
          planId,
          days
        }
      }
    );
  },

  async removeOwnerPlan(guildId) {
    return this.apiRequest(
      `/owner/plans/${encodeURIComponent(guildId)}`,
      {
        method: "DELETE"
      }
    );
  },

  async getOwnerSales() {
    return this.apiRequest("/owner/sales");
  },

  updateAccount(user) {
    const metadata = user?.user_metadata || {};

    const name =
      metadata.full_name ||
      metadata.global_name ||
      metadata.name ||
      metadata.preferred_username ||
      "Minha conta";

    const avatar =
      metadata.avatar_url ||
      metadata.picture ||
      "";

    document
      .querySelectorAll(".user-profile strong")
      .forEach(element => {
        element.textContent = user
          ? name
          : "Minha conta";
      });

    document
      .querySelectorAll(".user-profile small")
      .forEach(element => {
        element.textContent = user
          ? "Conectado pelo Discord"
          : "Usuário";
      });

    document
      .querySelectorAll(".account-button")
      .forEach(button => {
        const label =
          button.querySelector("span:last-child");

        if (label) {
          label.textContent = user
            ? "Sair da conta"
            : "Entrar com Discord";
        }

        button.title = user
          ? "Encerrar sessão"
          : "Entrar com Discord";
      });

    document
      .querySelectorAll(".user-avatar")
      .forEach(element => {
        if (user && avatar) {
          element.textContent = "";
          element.style.backgroundImage =
            `url("${avatar}")`;
          element.style.backgroundSize = "cover";
          element.style.backgroundPosition = "center";
        } else {
          element.style.backgroundImage = "";
          element.textContent = user
            ? name.charAt(0).toUpperCase()
            : "U";
        }
      });
  },

  initializeNotifications() {
    const button = document.getElementById(
      "notificationsButton"
    );

    if (!button) return;

    button.addEventListener("click", () => {
      this.notify(
        "Você não possui notificações novas.",
        "info"
      );
    });
  },

  initializeLanguage() {
    window.ZYPhorLanguage?.set("pt-BR");
  },

  initializeAccount() {
    document
      .querySelectorAll(".account-button")
      .forEach(button => {
        if (
          button.dataset.zyphorAccountReady === "true"
        ) {
          return;
        }

        button.dataset.zyphorAccountReady = "true";

        button.addEventListener("click", async () => {
          button.disabled = true;

          try {
            if (this.currentUser) {
              await this.logout();
            } else {
              await this.loginDiscord();
            }
          } finally {
            button.disabled = false;
          }
        });
      });
  },

  notify(message, type = "info") {
    if (window.ZYPhorComponents?.notify) {
      window.ZYPhorComponents.notify(
        message,
        type
      );
    } else {
      console.log(message);
    }
  },

  notifyReady() {
    this.notify(
      "ZYPhor Dashboard carregado.",
      "success"
    );
  }
};

window.ZYPhorApp = ZYPhorApp;

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    () => ZYPhorApp.init(),
    { once: true }
  );
} else {
  ZYPhorApp.init();
}
