
/* =====================================
   ZYPHOR DASHBOARD
   LOGIN DISCORD + SESSÃO
===================================== */

const ZYPhorApp = {
  initialized: false,
  supabase: null,
  currentUser: null,
  supabasePromise: null,

  async init() {
    if (this.initialized) return;

    this.initialized = true;

    this.checkDependencies();

    if (window.ZYPhorDashboard) ZYPhorDashboard.init();
    if (window.ZYPhorNavigation) ZYPhorNavigation.init();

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
    ].forEach((name) => {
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
          reject(new Error("Biblioteca Supabase indisponível."));
        }
      };

      script.onerror = () => {
        reject(new Error("Falha ao carregar a biblioteca Supabase."));
      };

      document.head.appendChild(script);
    }).catch((error) => {
      this.supabasePromise = null;
      throw error;
    });

    return this.supabasePromise;
  },

  async initializeSupabase() {
    if (this.supabase) return this.supabase;

    const config = window.ZYPHOR_CONFIG;

    if (!config?.SUPABASE_URL || !config?.SUPABASE_ANON_KEY) {
      this.notify("Configuração do login indisponível.", "error");
      return null;
    }

    try {
      await this.loadSupabaseLibrary();

      this.supabase = window.supabase.createClient(
        config.SUPABASE_URL,
        config.SUPABASE_ANON_KEY
      );

      const { data, error } =
        await this.supabase.auth.getSession();

      if (error) throw error;

      this.updateAccount(data.session?.user || null);

      this.supabase.auth.onAuthStateChange(
        (_event, session) => {
          this.updateAccount(session?.user || null);
        }
      );

      console.info("Login Supabase inicializado.");

      return this.supabase;
    } catch (error) {
      console.error("Erro ao inicializar login:", error);
      this.notify("Não foi possível conectar ao login.", "error");
      return null;
    }
  },

  async loginDiscord() {
    const client =
      this.supabase || await this.initializeSupabase();

    if (!client) {
      this.notify("Login indisponível no momento.", "error");
      return;
    }

    try {
      const config = window.ZYPHOR_CONFIG;

      const { error } = await client.auth.signInWithOAuth({
        provider: "discord",
        options: {
          redirectTo: config.DASHBOARD_URL,
          scopes: "identify guilds"
        }
      });

      if (error) throw error;
    } catch (error) {
      console.error("Erro no login Discord:", error);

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

      this.updateAccount(null);
      this.notify("Você saiu da sua conta.", "success");
    } catch (error) {
      console.error("Erro ao sair:", error);
      this.notify("Não foi possível encerrar a sessão.", "error");
    }
  },

  updateAccount(user) {
    this.currentUser = user;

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

    document.querySelectorAll(".user-profile strong").forEach((el) => {
      el.textContent = user ? name : "Minha conta";
    });

    document.querySelectorAll(".user-profile small").forEach((el) => {
      el.textContent = user
        ? "Conectado pelo Discord"
        : "Usuário";
    });

    document.querySelectorAll(".account-button").forEach((button) => {
      const label = button.querySelector("span:last-child");

      if (label) {
        label.textContent = user
          ? "Sair da conta"
          : "Entrar com Discord";
      }

      button.title = user
        ? "Encerrar sessão"
        : "Entrar com Discord";
    });

    document.querySelectorAll(".user-avatar").forEach((el) => {
      if (user && avatar) {
        el.textContent = "";
        el.style.backgroundImage = `url("${avatar}")`;
        el.style.backgroundSize = "cover";
        el.style.backgroundPosition = "center";
      } else {
        el.style.backgroundImage = "";
        el.textContent = user
          ? name.charAt(0).toUpperCase()
          : "U";
      }
    });

    document.dispatchEvent(
      new CustomEvent("zyphor:authChanged", {
        detail: { user }
      })
    );
  },

  initializeNotifications() {
    const button =
      document.getElementById("notificationsButton");

    if (!button) return;

    button.addEventListener("click", () => {
      this.notify(
        "Você não possui notificações novas.",
        "info"
      );
    });
  },

  initializeLanguage() {
    if (!window.ZYPhorLanguage) return;

    ZYPhorLanguage.set("pt-BR");
  },

  initializeAccount() {
    document.querySelectorAll(".account-button").forEach((button) => {
      if (button.dataset.zyphorAccountReady === "true") return;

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
      ZYPhorComponents.notify(message, type);
    } else {
      console.log(message);
    }
  },

  notifyReady() {
    this.notify("ZYPhor Dashboard carregado.", "success");
  }
};

if (document.readyState === "loading") {
  document.addEventListener(
    "DOMContentLoaded",
    () => ZYPhorApp.init(),
    { once: true }
  );
} else {
  ZYPhorApp.init();
}

window.ZYPhorApp = ZYPhorApp;
