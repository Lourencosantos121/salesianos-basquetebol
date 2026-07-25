import { createFileRoute, useNavigate, redirect } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { supabase } from "@/integrations/supabase/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { toast } from "sonner";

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
    toast.success("Sessão iniciada");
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
    <div className="min-h-screen flex items-center justify-center bg-primary p-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-6 text-primary-foreground">
          <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-accent text-accent-foreground text-2xl font-bold mb-3">
            SE
          </div>
          <h1 className="text-2xl font-bold">Basquetebol Salesianos do Estoril</h1>
          <p className="text-sm opacity-80 mt-1">Plataforma de gestão do clube</p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Acesso restrito</CardTitle>
            <CardDescription>Reservado a treinadores, coordenadores e direção técnica.</CardDescription>
          </CardHeader>
          <CardContent>
            <Tabs defaultValue="signin">
              <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="signin">Entrar</TabsTrigger>
                {hasAdmin === false ? (
                  <TabsTrigger value="signup">Criar 1º administrador</TabsTrigger>
                ) : (
                  <TabsTrigger value="signup" disabled title="O registo é feito pelo administrador">
                    Registar
                  </TabsTrigger>
                )}
              </TabsList>
              <TabsContent value="signin">
                <form onSubmit={signIn} className="space-y-3 mt-2">
                  <div>
                    <Label>Email</Label>
                    <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                  </div>
                  <div>
                    <Label>Palavra-passe</Label>
                    <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} required />
                  </div>
                  <Button className="w-full" disabled={loading} type="submit">
                    Entrar
                  </Button>
                </form>
              </TabsContent>
              <TabsContent value="signup">
                {hasAdmin ? (
                  <p className="text-sm text-muted-foreground mt-2">
                    O registo é restrito. Contacte o administrador do clube para obter uma conta.
                  </p>
                ) : (
                <form onSubmit={signUp} className="space-y-3 mt-2">
                  <div className="rounded-md bg-accent/20 border border-accent p-3 text-xs">
                    Ainda não existe nenhum administrador. A primeira conta criada será promovida
                    automaticamente a Administrador do clube.
                  </div>
                  <div>
                    <Label>Nome</Label>
                    <Input value={nome} onChange={(e) => setNome(e.target.value)} required />
                  </div>
                  <div>
                    <Label>Email</Label>
                    <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required />
                  </div>
                  <div>
                    <Label>Palavra-passe</Label>
                    <Input
                      type="password"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      minLength={6}
                      required
                    />
                  </div>
                  <Button className="w-full" disabled={loading} type="submit">
                    Criar conta
                  </Button>
                </form>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}