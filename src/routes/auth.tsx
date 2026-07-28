import { createFileRoute, useNavigate, redirect } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";
import { Mail, Lock, Eye, EyeOff, User } from "lucide-react";
import { AuthLogo } from "@/components/auth-logo";

export const Route = createFileRoute("/auth")({
  ssr: false,
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (data.user) throw redirect({ to: "/dashboard" });
  },
  head: () => ({
    meta: [
      { title: "Entrar — Basquetebol Salesianos do Estoril" },
      { name: "description", content: "Acesso restrito à plataforma de gestão do clube." },
      { name: "robots", content: "noindex" },
    ],
  }),
  component: AuthPage,
});

function AuthPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nome, setNome] = useState("");
  const [loading, setLoading] = useState(false);
  const [hasAdmin, setHasAdmin] = useState<boolean | null>(null);
  const [showPassword, setShowPassword] = useState(false);
  const [activeTab, setActiveTab] = useState("signin");
  const currentYear = new Date().getFullYear();

  useEffect(() => {
    void (async () => {
      const { count } = await supabase
        .from("user_roles")
        .select("*", { count: "exact", head: true })
        .eq("role", "administrador");
      setHasAdmin((count ?? 0) > 0);
    })();
  }, []);

  const signIn = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    setLoading(false);
    if (error) return toast.error("Não foi possível entrar", { description: error.message });
    toast.success("Sessão iniciada com sucesso");
    navigate({ to: "/dashboard" });
  };

  const signUp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${window.location.origin}/dashboard`,
        data: { nome },
      },
    });
    if (error) {
      setLoading(false);
      return toast.error("Registo falhou", { description: error.message });
    }
    if (data.session && hasAdmin === false) {
      await supabase.rpc("claim_first_admin");
      toast.success("Conta criada. Foi promovido a Administrador.");
      setLoading(false);
      navigate({ to: "/dashboard" });
      return;
    }
    toast.success("Conta criada. Aguarde ativação por um administrador.");
    setLoading(false);
  };

  return (
    <div className="min-h-screen w-full overflow-hidden relative bg-[#002B6C]">
      {/* Background com padrão sutil */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-[#F6C431] rounded-full blur-3xl"></div>
          <div className="absolute bottom-0 right-0 w-96 h-96 bg-gradient-to-tl from-[#F6C431] rounded-full blur-3xl"></div>
        </div>
        {/* Imagem de fundo com overlay */}
        <div 
          className="absolute inset-0 opacity-15"
          style={{
            backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 1200 800'%3E%3Ctext x='50%' y='50%' text-anchor='middle' font-size='120' fill='%23F6C431' opacity='0.1' font-weight='bold'%3E🏀%3C/text%3E%3Ccircle cx='100' cy='100' r='50' fill='none' stroke='%23F6C431' stroke-width='2' opacity='0.1'/%3E%3C/svg%3E")`,
            backgroundSize: 'cover',
            backgroundPosition: 'center',
          }}
        ></div>
      </div>

      {/* Conteúdo */}
      <div className="relative z-10 min-h-screen flex flex-col items-center justify-center px-4 py-8">
        {/* Header com Logo e Títulos */}
        <div className="text-center mb-12 animate-fade-in">
          <div className="flex justify-center mb-6">
            <AuthLogo />
          </div>
          <h1 className="text-4xl md:text-5xl font-bold text-white mb-3 tracking-tight">
            Basquetebol
          </h1>
          <h2 className="text-2xl md:text-3xl font-bold text-[#F6C431] mb-2">
            Salesianos do Estoril
          </h2>
          <p className="text-base md:text-lg text-white/80">Plataforma de Gestão Desportiva</p>
          <p className="text-sm text-white/60 mt-3">Secção de Basquetebol</p>
        </div>

        {/* Card de Autenticação */}
        <Card className="w-full max-w-md border-0 shadow-2xl bg-white/95 backdrop-blur-sm animate-slide-up">
          <CardContent className="p-8">
            <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
              <TabsList className="grid w-full grid-cols-2 mb-8 bg-gray-100">
                <TabsTrigger value="signin" className="data-[state=active]:bg-[#002B6C] data-[state=active]:text-white">
                  Entrar
                </TabsTrigger>
                {hasAdmin === false ? (
                  <TabsTrigger value="signup" className="data-[state=active]:bg-[#002B6C] data-[state=active]:text-white">
                    Criar Admin
                  </TabsTrigger>
                ) : (
                  <TabsTrigger value="signup" disabled title="O registo é feito pelo administrador" className="opacity-50">
                    Registar
                  </TabsTrigger>
                )}
              </TabsList>

              {/* Aba de Entrar */}
              <TabsContent value="signin">
                <form onSubmit={signIn} className="space-y-5">
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-[#002B6C] font-semibold">
                      Email
                    </Label>
                    <div className="relative">
                      <Mail className="absolute left-3 top-3 h-5 w-5 text-[#F6C431] pointer-events-none" />
                      <Input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="seu.email@exemplo.com"
                        className="pl-10 h-11 border-gray-300 focus:border-[#002B6C] focus:ring-[#002B6C] rounded-lg"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="password" className="text-[#002B6C] font-semibold">
                      Palavra-passe
                    </Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-3 h-5 w-5 text-[#F6C431] pointer-events-none" />
                      <Input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        value={password}
                        onChange={(e) => setPassword(e.target.value)}
                        placeholder="••••••••"
                        className="pl-10 pr-10 h-11 border-gray-300 focus:border-[#002B6C] focus:ring-[#002B6C] rounded-lg"
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3 top-3 text-gray-500 hover:text-[#002B6C] transition-colors"
                      >
                        {showPassword ? (
                          <EyeOff className="h-5 w-5" />
                        ) : (
                          <Eye className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    disabled={loading}
                    className="w-full h-11 bg-gradient-to-r from-[#002B6C] to-[#004BAC] hover:shadow-lg text-white font-semibold rounded-lg transition-all duration-200"
                  >
                    {loading ? "A entrar..." : "Entrar na Plataforma"}
                  </Button>

                  <p className="text-xs text-center text-gray-500 mt-4">
                    Acesso restrito a treinadores, coordenadores e direção técnica.
                  </p>
                </form>
              </TabsContent>

              {/* Aba de Registo */}
              <TabsContent value="signup">
                {hasAdmin ? (
                  <div className="py-6 text-center">
                    <div className="rounded-lg bg-amber-50 border border-amber-200 p-4 mb-4">
                      <p className="text-sm text-amber-900">
                        O registo é restrito. Contacte o administrador do clube para obter uma conta.
                      </p>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={signUp} className="space-y-5">
                    <div className="rounded-lg bg-blue-50 border border-blue-200 p-4 mb-4">
                      <p className="text-sm text-blue-900 font-medium">
                        Primeira conta criada será Administrador do clube automaticamente.
                      </p>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="signup-name" className="text-[#002B6C] font-semibold">
                        Nome Completo
                      </Label>
                      <div className="relative">
                        <User className="absolute left-3 top-3 h-5 w-5 text-[#F6C431] pointer-events-none" />
                        <Input
                          id="signup-name"
                          value={nome}
                          onChange={(e) => setNome(e.target.value)}
                          placeholder="Seu nome completo"
                          className="pl-10 h-11 border-gray-300 focus:border-[#002B6C] focus:ring-[#002B6C] rounded-lg"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="signup-email" className="text-[#002B6C] font-semibold">
                        Email
                      </Label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-3 h-5 w-5 text-[#F6C431] pointer-events-none" />
                        <Input
                          id="signup-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="seu.email@exemplo.com"
                          className="pl-10 h-11 border-gray-300 focus:border-[#002B6C] focus:ring-[#002B6C] rounded-lg"
                          required
                        />
                      </div>
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="signup-password" className="text-[#002B6C] font-semibold">
                        Palavra-passe
                      </Label>
                      <div className="relative">
                        <Lock className="absolute left-3 top-3 h-5 w-5 text-[#F6C431] pointer-events-none" />
                        <Input
                          id="signup-password"
                          type={showPassword ? "text" : "password"}
                          value={password}
                          onChange={(e) => setPassword(e.target.value)}
                          placeholder="Mínimo 6 caracteres"
                          minLength={6}
                          className="pl-10 pr-10 h-11 border-gray-300 focus:border-[#002B6C] focus:ring-[#002B6C] rounded-lg"
                          required
                        />
                        <button
                          type="button"
                          onClick={() => setShowPassword(!showPassword)}
                          className="absolute right-3 top-3 text-gray-500 hover:text-[#002B6C] transition-colors"
                        >
                          {showPassword ? (
                            <EyeOff className="h-5 w-5" />
                          ) : (
                            <Eye className="h-5 w-5" />
                          )}
                        </button>
                      </div>
                    </div>

                    <Button
                      type="submit"
                      disabled={loading}
                      className="w-full h-11 bg-gradient-to-r from-[#F6C431] to-[#FFD700] hover:shadow-lg text-[#002B6C] font-semibold rounded-lg transition-all duration-200"
                    >
                      {loading ? "A criar conta..." : "Criar Primeira Conta"}
                    </Button>
                  </form>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>

        {/* Footer */}
        <div className="mt-12 text-center">
          <p className="text-sm text-white/70">
            Salesianos do Estoril - Secção de Basquetebol
          </p>
          <p className="text-xs text-white/50 mt-2">
            © {currentYear} Plataforma de Gestão Desportiva. Todos os direitos reservados.
          </p>
        </div>
      </div>

      {/* Estilos CSS personalizados */}
      <style>{`
        @keyframes fade-in {
          from {
            opacity: 0;
          }
          to {
            opacity: 1;
          }
        }
        
        @keyframes slide-up {
          from {
            opacity: 0;
            transform: translateY(20px);
          }
          to {
            opacity: 1;
            transform: translateY(0);
          }
        }
        
        .animate-fade-in {
          animation: fade-in 0.6s ease-out;
        }
        
        .animate-slide-up {
          animation: slide-up 0.6s ease-out;
        }

        /* Input focus personalizado */
        input:focus {
          outline: none;
          box-shadow: 0 0 0 3px rgba(0, 43, 108, 0.1);
        }
      `}</style>
    </div>
  );
}
