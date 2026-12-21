import { useEffect, useState } from "react";
import { createClient, type Session } from "@supabase/supabase-js";
import {
  Activity,
  ArrowUpRight,
  Bot,
  CheckCircle2,
  ChevronRight,
  CircleHelp,
  Command,
  CreditCard,
  LayoutDashboard,
  LogOut,
  Menu,
  RefreshCw,
  Server,
  Settings,
  Shield,
  ShieldCheck,
  Sparkles,
  Users,
  X,
} from "lucide-react";

const SUPABASE_URL = "https://jeroibymnfywfosihilh.supabase.co";
const SUPABASE_KEY = "sb_publishable_rUZMY2pM6d-jjYhVTiSQUg_7AfhBl1y";
const DASHBOARD_URL = "https://zyphorzzy-bit.github.io/zyphor-dashboard/";
const API_URL = "https://gojo-zyphor.fadehost.app";
const SUPPORT_URL = "https://discord.gg/7NMvAFPNgD";

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

type DiscordUser = {
  id: string;
  user_metadata?: {
    full_name?: string;
    name?: string;
    avatar_url?: string;
    picture?: string;
  };
};

type ServerInfo = {
  id: string;
  name: string;
  icon?: string | null;
  owner?: boolean;
  permissions?: string;
  features?: string[];
};

type Page = "overview" | "servers" | "plans" | "settings" | "owner";

async function apiRequest<T>(
  path: string,
  token: string,
  options: RequestInit = {},
): Promise<T> {
  const response = await fetch(`${API_URL}/api${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`,
      ...options.headers,
    },
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || data.error || "Não foi possível carregar os dados.");
  }

  return data as T;
}

function getAvatar(user: DiscordUser | null) {
  return (
    user?.user_metadata?.avatar_url ||
    user?.user_metadata?.picture ||
    "https://cdn.discordapp.com/embed/avatars/0.png"
  );
}

function getUsername(user: DiscordUser | null) {
  return (
    user?.user_metadata?.full_name ||
    user?.user_metadata?.name ||
    "Usuário"
  );
}

function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [servers, setServers] = useState<ServerInfo[]>([]);
  const [isOwner, setIsOwner] = useState(false);
  const [page, setPage] = useState<Page>("overview");
  const [loading, setLoading] = useState(true);
  const [loadingServers, setLoadingServers] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);
  const [error, setError] = useState("");

  const user = session?.user as DiscordUser | undefined;

  async function loadDashboard(currentSession: Session) {
    setLoadingServers(true);
    setError("");

    try {
      const [serverResult, ownerResult] = await Promise.allSettled([
        apiRequest<ServerInfo[]>("/servers", currentSession.access_token),
        apiRequest<{ owner?: boolean; isOwner?: boolean }>(
          "/owner/status",
          currentSession.access_token,
        ),
      ]);

      if (serverResult.status === "fulfilled") {
        const result = serverResult.value;
        setServers(Array.isArray(result) ? result : []);
      } else {
        setServers([]);
        setError("Não foi possível carregar os servidores. Verifique a conexão com o Gojo.");
      }

      if (ownerResult.status === "fulfilled") {
        setIsOwner(
          Boolean(
            ownerResult.value.owner ||
            ownerResult.value.isOwner,
          ),
        );
      } else {
        setIsOwner(false);
      }
    } finally {
      setLoadingServers(false);
    }
  }

  useEffect(() => {
    let active = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!active) return;

      setSession(data.session);
      setLoading(false);

      if (data.session) {
        void loadDashboard(data.session);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, newSession) => {
      if (!active) return;

      setSession(newSession);

      if (newSession) {
        void loadDashboard(newSession);
      } else {
        setServers([]);
        setIsOwner(false);
      }
    });

    return () => {
      active = false;
      subscription.unsubscribe();
    };
  }, []);

  async function login() {
    setLoginLoading(true);
    setError("");

    const { error: authError } = await supabase.auth.signInWithOAuth({
      provider: "discord",
      options: {
        redirectTo: DASHBOARD_URL,
        scopes:
          "identify gdm.join guilds.join connections email guilds guilds.members.read",
      },
    });

    if (authError) {
      setError(authError.message);
      setLoginLoading(false);
    }
  }

  async function logout() {
    await supabase.auth.signOut();
    setSession(null);
    setServers([]);
    setIsOwner(false);
    setPage("overview");
  }

  function navigate(nextPage: Page) {
    setPage(nextPage);
    setMobileMenu(false);
  }

  const navigation = [
    { id: "overview" as Page, label: "Visão geral", icon: LayoutDashboard },
    { id: "servers" as Page, label: "Meus servidores", icon: Server },
    { id: "plans" as Page, label: "Planos e recursos", icon: CreditCard },
    { id: "settings" as Page, label: "Configurações", icon: Settings },
  ];

  const pageTitles: Record<Page, string> = {
    overview: "Visão geral",
    servers: "Meus servidores",
    plans: "Planos e recursos",
    settings: "Configurações",
    owner: "Owner Panel",
  };

  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-zyphor-background">
        <div className="text-center">
          <div className="mx-auto mb-4 h-10 w-10 animate-spin rounded-full border-2 border-zyphor-border border-t-cyan-400" />
          <p className="text-sm text-zyphor-muted">Carregando ZYPhor...</p>
        </div>
      </div>
    );
  }

  if (!session) {
    return (
      <main className="flex min-h-screen items-center justify-center px-5 py-12">
        <div className="w-full max-w-md">
          <div className="mb-10 text-center">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-cyan-400/20 bg-cyan-400/10 shadow-glow">
              <Bot size={34} className="text-cyan-300" />
            </div>

            <p className="mb-2 text-xs font-bold uppercase tracking-[0.35em] text-cyan-300">
              ZYPhor Network
            </p>

            <h1 className="text-4xl font-extrabold tracking-tight text-white">
              Dashboard
            </h1>

            <p className="mt-3 text-sm leading-6 text-zyphor-muted">
              Sua central de controle do Gojo.
              Gerencie seus servidores e recursos em um só lugar.
            </p>
          </div>

          <div className="panel p-7 shadow-2xl">
            <div className="mb-6">
              <h2 className="text-xl font-bold text-white">Bem-vindo!</h2>
              <p className="mt-1 text-sm text-zyphor-muted">
                Entre com sua conta Discord para continuar.
              </p>
            </div>

            <button
              onClick={login}
              disabled={loginLoading}
              className="flex w-full items-center justify-center gap-3 rounded-xl bg-cyan-400 px-5 py-3.5 font-bold text-slate-950 transition hover:bg-cyan-300 disabled:opacity-60"
            >
              {loginLoading ? (
                <RefreshCw size={19} className="animate-spin" />
              ) : (
                <Command size={19} />
              )}
              {loginLoading ? "Conectando..." : "Entrar com Discord"}
            </button>

            {error && (
              <p className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-300">
                {error}
              </p>
            )}

            <div className="mt-6 flex items-center justify-center gap-2 text-xs text-zyphor-muted">
              <ShieldCheck size={14} className="text-cyan-300" />
              Login protegido pelo Discord e Supabase
            </div>
          </div>

          <p className="mt-7 text-center text-xs text-slate-600">
            ZYPhor Dashboard · Central oficial do Gojo
          </p>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-zyphor-background">
      {mobileMenu && (
        <button
          aria-label="Fechar menu"
          onClick={() => setMobileMenu(false)}
          className="fixed inset-0 z-40 bg-black/70 lg:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-zyphor-border bg-[#0d1116] transition-transform duration-200 lg:translate-x-0 ${
          mobileMenu ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="flex h-20 items-center justify-between border-b border-zyphor-border px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cyan-400/10 text-cyan-300">
              <Bot size={23} />
            </div>
            <div>
              <p className="font-extrabold tracking-wide text-white">ZYPhor</p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-zyphor-muted">
                Dashboard
              </p>
            </div>
          </div>

          <button
            onClick={() => setMobileMenu(false)}
            className="text-zyphor-muted lg:hidden"
            aria-label="Fechar menu"
          >
            <X size={20} />
          </button>
        </div>

        <div className="px-4 pt-7">
          <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">
            Menu principal
          </p>

          <nav className="space-y-1">
            {navigation.map((item) => {
              const Icon = item.icon;
              const selected = page === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => navigate(item.id)}
                  className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${
                    selected
                      ? "bg-cyan-400/10 text-cyan-300"
                      : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
                  }`}
                >
                  <Icon size={18} />
                  {item.label}
                  {selected && (
                    <span className="ml-auto h-1.5 w-1.5 rounded-full bg-cyan-300" />
                  )}
                </button>
              );
            })}
          </nav>
        </div>

        {isOwner && (
          <div className="px-4 pt-8">
            <p className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-slate-600">
              Administração
            </p>

            <button
              onClick={() => navigate("owner")}
              className={`flex w-full items-center gap-3 rounded-xl px-3 py-3 text-left text-sm font-semibold transition ${
                page === "owner"
                  ? "bg-cyan-400/10 text-cyan-300"
                  : "text-slate-400 hover:bg-white/[0.04] hover:text-white"
              }`}
            >
              <Shield size={18} />
              Owner Panel
              <Sparkles size={14} className="ml-auto text-cyan-300" />
            </button>
          </div>
        )}

        <div className="mt-auto p-4">
          <a
            href={SUPPORT_URL}
            target="_blank"
            rel="noreferrer"
            className="mb-3 flex items-center gap-3 rounded-xl border border-zyphor-border bg-zyphor-card p-3 text-sm text-slate-300 transition hover:border-cyan-400/30"
          >
            <CircleHelp size={19} className="text-cyan-300" />
            <span className="flex-1 font-semibold">Central de suporte</span>
            <ArrowUpRight size={15} className="text-zyphor-muted" />
          </a>

          <button
            onClick={logout}
            className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-slate-400 transition hover:bg-red-500/10 hover:text-red-300"
          >
            <LogOut size={18} />
            Sair da conta
          </button>
        </div>
      </aside>

      <div className="min-h-screen lg:pl-64">
        <header className="sticky top-0 z-30 flex h-20 items-center justify-between border-b border-zyphor-border bg-zyphor-background/90 px-5 backdrop-blur-xl sm:px-8">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setMobileMenu(true)}
              className="rounded-lg p-2 text-slate-300 hover:bg-white/5 lg:hidden"
              aria-label="Abrir menu"
            >
              <Menu size={22} />
            </button>

            <div>
              <h1 className="text-lg font-bold text-white">
                {pageTitles[page]}
              </h1>
              <p className="hidden text-xs text-zyphor-muted sm:block">
                Central de controle ZYPhor
              </p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-bold text-white">{getUsername(user || null)}</p>
              <p className="text-[11px] text-zyphor-muted">
                {isOwner ? "Proprietário" : "Conta conectada"}
              </p>
            </div>

            <img
              src={getAvatar(user || null)}
              alt="Avatar Discord"
              className="h-10 w-10 rounded-xl border border-zyphor-border object-cover"
            />
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-5 py-8 sm:px-8">
          {error && (
            <div className="mb-6 flex items-start gap-3 rounded-xl border border-amber-400/20 bg-amber-400/5 p-4 text-sm text-amber-200">
              <Activity size={18} className="mt-0.5 shrink-0" />
              <p>{error}</p>
            </div>
          )}

          {page === "overview" && (
            <>
              <section className="mb-8">
                <div className="relative overflow-hidden rounded-2xl border border-cyan-400/15 bg-gradient-to-br from-[#14232a] via-[#111920] to-[#11151a] p-6 sm:p-8">
                  <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full bg-cyan-400/10 blur-3xl" />

                  <div className="relative max-w-2xl">
                    <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-cyan-400/20 bg-cyan-400/10 px-3 py-1.5 text-xs font-bold text-cyan-300">
                      <Sparkles size={13} />
                      ZYPhor Dashboard
                    </div>

                    <h2 className="text-2xl font-extrabold leading-tight text-white sm:text-3xl">
                      Olá, {getUsername(user || null)}!
                    </h2>

                    <p className="mt-3 max-w-xl text-sm leading-6 text-slate-400">
                      Gerencie o Gojo, acompanhe seus servidores e controle
                      os recursos da sua conta.
                    </p>

                    <button
                      onClick={() => navigate("servers")}
                      className="cyan-button mt-6"
                    >
                      Ver meus servidores
                      <ChevronRight size={17} />
                    </button>
                  </div>
                </div>
              </section>

              <section className="mb-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <div className="panel panel-hover p-5">
                  <div className="mb-5 flex items-center justify-between">
                    <div className="rounded-xl bg-cyan-400/10 p-3 text-cyan-300">
                      <Server size={21} />
                    </div>
                    <span className="text-xs text-zyphor-muted">Sua conta</span>
                  </div>
                  <p className="text-3xl font-extrabold text-white">
                    {servers.length}
                  </p>
                  <p className="mt-1 text-sm text-zyphor-muted">
                    Servidores disponíveis
                  </p>
                </div>

                <div className="panel panel-hover p-5">
                  <div className="mb-5 flex items-center justify-between">
                    <div className="rounded-xl bg-emerald-400/10 p-3 text-emerald-300">
                      <ShieldCheck size={21} />
                    </div>
                    <span className="text-xs text-zyphor-muted">Acesso</span>
                  </div>
                  <p className="text-xl font-extrabold text-white">
                    {isOwner ? "Proprietário" : "Usuário"}
                  </p>
                  <p className="mt-1 text-sm text-zyphor-muted">
                    Nível de acesso à dashboard
                  </p>
                </div>

                <div className="panel panel-hover p-5 sm:col-span-2 xl:col-span-1">
                  <div className="mb-5 flex items-center justify-between">
                    <div className="rounded-xl bg-blue-400/10 p-3 text-blue-300">
                      <Bot size={21} />
                    </div>
                    <span className="text-xs text-zyphor-muted">Sistema</span>
                  </div>
                  <p className="text-xl font-extrabold text-white">Gojo</p>
                  <p className="mt-1 text-sm text-zyphor-muted">
                    Central de gerenciamento do bot
                  </p>
                </div>
              </section>

              <section>
                <div className="mb-4 flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-bold text-white">
                      Seus servidores
                    </h2>
                    <p className="mt-1 text-sm text-zyphor-muted">
                      Servidores que sua conta pode gerenciar.
                    </p>
                  </div>

                  <button
                    onClick={() => void loadDashboard(session)}
                    disabled={loadingServers}
                    className="secondary-button px-3 py-2"
                    aria-label="Atualizar servidores"
                  >
                    <RefreshCw
                      size={16}
                      className={loadingServers ? "animate-spin" : ""}
                    />
                    <span className="hidden sm:inline">Atualizar</span>
                  </button>
                </div>

                {loadingServers ? (
                  <div className="panel flex items-center justify-center gap-3 p-10 text-sm text-zyphor-muted">
                    <RefreshCw size={18} className="animate-spin" />
                    Carregando servidores...
                  </div>
                ) : servers.length === 0 ? (
                  <div className="panel p-8 text-center">
                    <Server size={30} className="mx-auto mb-3 text-slate-600" />
                    <h3 className="font-bold text-white">
                      Nenhum servidor encontrado
                    </h3>
                    <p className="mt-2 text-sm text-zyphor-muted">
                      Verifique se sua conta Discord tem acesso aos servidores.
                    </p>
                  </div>
                ) : (
                  <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                    {servers.slice(0, 6).map((server) => (
                      <div
                        key={server.id}
                        className="panel panel-hover flex items-center gap-4 p-4"
                      >
                        {server.icon ? (
                          <img
                            src={`https://cdn.discordapp.com/icons/${server.id}/${server.icon}.png?size=96`}
                            alt=""
                            className="h-12 w-12 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-zyphor-card text-cyan-300">
                            <Users size={21} />
                          </div>
                        )}

                        <div className="min-w-0 flex-1">
                          <p className="truncate text-sm font-bold text-white">
                            {server.name}
                          </p>
                          <p className="mt-1 text-xs text-zyphor-muted">
                            ID: {server.id}
                          </p>
                        </div>

                        <CheckCircle2
                          size={18}
                          className="shrink-0 text-emerald-400"
                        />
                      </div>
                    ))}
                  </div>
                )}
              </section>
            </>
          )}

          {page === "servers" && (
            <section>
              <div className="mb-6">
                <h2 className="text-xl font-bold text-white">
                  Gerenciamento de servidores
                </h2>
                <p className="mt-2 text-sm text-zyphor-muted">
                  Selecione um servidor para acessar suas configurações.
                </p>
              </div>

              {loadingServers ? (
                <div className="panel p-8 text-center text-zyphor-muted">
                  Carregando servidores...
                </div>
              ) : servers.length === 0 ? (
                <div className="panel p-8 text-center text-zyphor-muted">
                  Nenhum servidor disponível no momento.
                </div>
              ) : (
                <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
                  {servers.map((server) => (
                    <div key={server.id} className="panel panel-hover p-5">
                      <div className="mb-4 flex items-center gap-3">
                        {server.icon ? (
                          <img
                            src={`https://cdn.discordapp.com/icons/${server.id}/${server.icon}.png?size=96`}
                            alt=""
                            className="h-12 w-12 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-zyphor-card text-cyan-300">
                            <Server size={22} />
                          </div>
                        )}
                        <div className="min-w-0">
                          <h3 className="truncate font-bold text-white">
                            {server.name}
                          </h3>
                          <p className="text-xs text-zyphor-muted">
                            Servidor Discord
                          </p>
                        </div>
                      </div>

                      <button
                        onClick={() =>
                          setError(
                            `A tela de configurações de ${server.name} será conectada ao módulo de gerenciamento do Gojo.`,
                          )
                        }
                        className="secondary-button w-full"
                      >
                        Gerenciar servidor
                        <ChevronRight size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {page === "plans" && (
            <section className="panel p-7">
              <CreditCard size={28} className="mb-4 text-cyan-300" />
              <h2 className="text-xl font-bold text-white">
                Planos e recursos
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-zyphor-muted">
                Esta área será conectada ao sistema de planos, ferramentas,
                checkout e pagamentos do ZYPhor.
              </p>
            </section>
          )}

          {page === "settings" && (
            <section className="panel p-7">
              <Settings size={28} className="mb-4 text-cyan-300" />
              <h2 className="text-xl font-bold text-white">
                Configurações da conta
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-zyphor-muted">
                Aqui ficarão as preferências da conta e as opções de perfil
                disponíveis para o seu plano.
              </p>
            </section>
          )}

          {page === "owner" && isOwner && (
            <section className="panel p-7">
              <Shield size={28} className="mb-4 text-cyan-300" />
              <h2 className="text-xl font-bold text-white">
                Owner Panel
              </h2>
              <p className="mt-2 max-w-xl text-sm leading-6 text-zyphor-muted">
                Área administrativa global. As funções de planos, usuários,
                vendas e permissões serão conectadas às rotas do Gojo.
              </p>
            </section>
          )}
        </main>
      </div>
    </div>
  );
}

export default App;
