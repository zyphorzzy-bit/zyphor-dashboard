/* =====================================
   ZYPHOR DASHBOARD
   SUPABASE + LOGIN DISCORD
===================================== */

const ZYPhorApp = {
  initialized: false,
  supabase: null,
  currentUser: null,

  async init() {
    if (this.initialized) return;

    console.log("ZYPhor Dashboard iniciando...");

    // Compatibilidade com os arquivos do Dashboard
    window.ZYPhorConfig = window.ZYPHOR_CONFIG;

    this.checkDependencies();

    if (window.ZYPhorDashboard) {
      ZYPhorDashboard.init();
    }

    if (window.ZYPhorNavigation) {
      ZYPhorNavigation.init();
    }

    this.initializeNotifications();
    this.initializeLanguage();
    this.initializeAccount();
    this.initializeServiceStatus();

    this.initialized = true;

    await this.initializeSupabase();

    console.log("ZYPhor Dashboard iniciado.");
    this.notifyReady();
  },

  checkDependencies() {
    const dependencies = [
      "ZYPhorComponents",
      "ZYPhorTranslations",
      "ZYPhorNavigation",
      "ZYPhorDashboard"
    ];

    dependencies.forEach((dependency) => {
      if (!window[dependency]) {
        console.error("Dependência não encontrada:", dependency);
      }
    });
  },

  loadSupabaseLibrary() {
    return new Promise((resolve, reject) => {
      if (window.supabase?.createClient) {
        resolve();
        return;
      }

      const existing = document.getElementById("supabase-sdk");

      if (existing) {
        existing.addEventListener("load", resolve, { once: true });
        existing.addEventListener("error", reject, { once: true });
        return;
      }

      const script = document.createElement("script");

      script.id = "supabase-sdk";
      script.src =
        "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2/dist/umd/supabase.min.js";

      script.onload = resolve;
      script.onerror = reject;

      document.head.appendChild(script);
    });
  },

  async initializeSupabase() {
    const config = window.ZYPHOR_CONFIG;

    if (!config?.SUPABASE_URL || !config?.SUPABASE_ANON_KEY) {
      console.error("Configuração do Supabase incompleta.");
      this.notify("Configuração do Supabase incompleta.", "error");
      return;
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

      console.log("Supabase conectado.");
    } catch (error) {
      console.error("Erro ao conectar Supabase:", error);
      this.notify("Não foi possível conectar ao Supabase.", "error");
    }
  },

  async loginDiscord() {
    if (!this.supabase) {
      this.notify("Aguarde a conexão com o Supabase.", "warning");
      return;
    }

    try {
      const config = window.ZYPHOR_CONFIG;

      const { error } =
        await this.supabase.auth.signInWithOAuth({
          provider: "discord",
          options: {
            redirectTo: config.DASHBOARD_URL,
            scopes: "identify email guilds"
          }
        });

      if (error) throw error;
    } catch (error) {
      console.error("Erro no login Discord:", error);
      this.notify("Erro ao iniciar login com Discord.", "error");
    }
  },

  async logout() {
    if (!this.supabase) return;

    try {
      const { error } = await this.supabase.auth.signOut();

      if (error) throw error;

      this.notify("Sessão encerrada.", "success");
    } catch (error) {
      console.error("Erro ao sair:", error);
      this.notify("Não foi possível encerrar a sessão.", "error");
    }
  },

  updateAccount(user) {
    this.currentUser = user;

    const name =
      user?.user_metadata?.full_name ||
      user?.user_metadata?.name ||
      user?.user_metadata?.preferred_username ||
      "Minha conta";

    const avatar =
      user?.user_metadata?.avatar_url ||
      user?.user_metadata?.picture ||
      "";

    document.querySelectorAll(".user-profile strong").forEach((el) => {
      el.textContent = user ? name : "Minha conta";
    });

    document.querySelectorAll(".user-profile small").forEach((el) => {
      el.textContent = user ? "Conectado pelo Discord" : "Usuário";
    });

    document.querySelectorAll(".account-button").forEach((button) => {
      const label = button.querySelector("span:last-child");

      if (label) {
        label.textContent = user ? "Sair da conta" : "Entrar com Discord";
      }

      button.title = user ? "Encerrar sessão" : "Entrar com Discord";
    });

    document.querySelectorAll(".user-avatar").forEach((el) => {
      if (user && avatar) {
        el.textContent = "";
        el.style.backgroundImage = `url("${avatar}")`;
        el.style.backgroundSize = "cover";
        el.style.backgroundPosition = "center";
      } else {
        el.style.backgroundImage = "";
        el.textContent = user ? name.charAt(0).toUpperCase() : "U";
      }
    });

    document.dispatchEvent(
      new CustomEvent("zyphor:authChanged", {
        detail: { user }
      })
    );
  },

  initializeNotifications() {
    const button = document.getElementById("notificationsButton");

    if (!button) return;

    button.addEventListener("click", () => {
      this.notify("Você não possui notificações novas.", "info");
    });
  },

  initializeLanguage() {
    if (!window.ZYPhorLanguage) return;

    ZYPhorLanguage.set("pt-BR");

    document.addEventListener(
      "zyphor:languageChanged",
      (event) => {
        console.log("Idioma alterado:", event.detail.language);
      }
    );
  },

  initializeAccount() {
    document.querySelectorAll(".account-button").forEach((button) => {
      button.addEventListener("click", () => {
        if (this.currentUser) {
          this.logout();
        } else {
          this.loginDiscord();
        }
      });
    });
  },

  initializeServiceStatus() {
    console.info("Aguardando conexão com a API do ZYPhor.");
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

/* =====================================
   INICIALIZAÇÃO
===================================== */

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
