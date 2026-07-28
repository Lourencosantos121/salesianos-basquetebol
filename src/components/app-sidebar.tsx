import { Link, useRouterState, useNavigate } from "@tanstack/react-router";
import {
  LayoutDashboard,
  Users,
  Shield,
  Calendar,
  Trophy,
  Dumbbell,
  ClipboardCheck,
  ClipboardList,
  HeartPulse,
  FileText,
  BarChart3,
  UserCog,
  LogOut,
} from "lucide-react";
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar";
import { supabase } from "@/integrations/supabase/client";
import { useCurrentUser } from "@/lib/use-current-user";
import { toast } from "sonner";

const mainItems = [
  { title: "Dashboard", url: "/dashboard", icon: LayoutDashboard },
  { title: "Atletas", url: "/atletas", icon: Users },
  { title: "Equipas", url: "/equipas", icon: Shield },
  { title: "Calendário", url: "/calendario", icon: Calendar },
  { title: "Jogos", url: "/jogos", icon: Trophy },
  { title: "Treinos", url: "/treinos", icon: Dumbbell },
  { title: "Assiduidade", url: "/assiduidade", icon: ClipboardCheck },
];

const secondary = [
  { title: "Convocações", url: "/convocacoes", icon: ClipboardList },
  { title: "Avaliações", url: "/avaliacoes", icon: BarChart3 },
  { title: "Planeamento Técnico", url: "/planeamento", icon: ClipboardList },
  { title: "Área Médica", url: "/medica", icon: HeartPulse },
  { title: "Documentos", url: "/documentos", icon: FileText },
  { title: "Relatórios", url: "/relatorios", icon: BarChart3 },
];

export function AppSidebar() {
  const currentPath = useRouterState({ select: (r) => r.location.pathname });
  const navigate = useNavigate();
  const { isAdmin, isCoordenador, nome, roles } = useCurrentUser();

  const roleLabel = roles.includes("administrador")
    ? "Administrador"
    : roles.includes("coordenador")
      ? "Coordenador"
      : roles.includes("diretor_tecnico")
        ? "Diretor Técnico"
        : roles.includes("treinador")
          ? "Treinador"
          : "Sem perfil";

  const signOut = async () => {
    await supabase.auth.signOut();
    toast.success("Sessão terminada");
    navigate({ to: "/auth", replace: true });
  };

  const isActive = (u: string) => currentPath === u || currentPath.startsWith(u + "/");

  return (
    <Sidebar collapsible="icon">
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-2 px-2 py-3">
          <div className="w-9 h-9 rounded-md bg-accent text-accent-foreground grid place-items-center font-bold shrink-0">
            SE
          </div>
          <div className="min-w-0">
            <div className="text-sm font-semibold text-sidebar-foreground truncate">
              Salesianos Estoril
            </div>
            <div className="text-[11px] text-sidebar-foreground/70">Basquetebol</div>
          </div>
        </div>
      </SidebarHeader>
      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel>Gestão</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {mainItems.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)} tooltip={item.title}>
                    <Link to={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        <SidebarGroup>
          <SidebarGroupLabel>Área técnica</SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {secondary.map((item) => (
                <SidebarMenuItem key={item.url}>
                  <SidebarMenuButton asChild isActive={isActive(item.url)} tooltip={item.title}>
                    <Link to={item.url}>
                      <item.icon />
                      <span>{item.title}</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>
        {(isAdmin || isCoordenador) && (
          <SidebarGroup>
            <SidebarGroupLabel>Administração</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton
                    asChild
                    isActive={isActive("/utilizadores")}
                    tooltip="Utilizadores"
                  >
                    <Link to="/utilizadores">
                      <UserCog />
                      <span>Utilizadores</span>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>
      <SidebarFooter className="border-t border-sidebar-border">
        <div className="px-2 py-2">
          <div className="text-sm font-medium text-sidebar-foreground truncate">{nome}</div>
          <div className="text-[11px] text-sidebar-foreground/70">{roleLabel}</div>
        </div>
        <SidebarMenu>
          <SidebarMenuItem>
            <SidebarMenuButton onClick={signOut} tooltip="Sair">
              <LogOut />
              <span>Sair</span>
            </SidebarMenuButton>
          </SidebarMenuItem>
        </SidebarMenu>
      </SidebarFooter>
    </Sidebar>
  );
}