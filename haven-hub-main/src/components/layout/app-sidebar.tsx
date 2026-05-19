import { NavLink } from "@/components/NavLink";
import {
  LayoutDashboard,
  DoorOpen,
  Users,
  Wallet,
  MessageSquare,
  Bell,
  FileBarChart,
  Settings,
  Building2,
  LogOut,
  UserCircle,
  Compass,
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
  useSidebar,
} from "@/components/ui/sidebar";
import { Role, useRole } from "@/components/role-provider";
import { Badge } from "@/components/ui/badge";

type Item = { title: string; url: string; icon: any; roles: Role[] };

const ALL_STAFF: Role[] = ["Owner", "Staff"];
const OWNER_ONLY: Role[] = ["Owner"];

const mainItems: Item[] = [
  { title: "Dashboard", url: "/", icon: LayoutDashboard, roles: ["Owner"] },
  { title: "Rooms", url: "/rooms", icon: DoorOpen, roles: ["Owner"] },
  { title: "Tenants", url: "/tenants", icon: Users, roles: ["Owner"] },
  { title: "Rent", url: "/rent", icon: Wallet, roles: OWNER_ONLY },
];

const tenantItems: Item[] = [
  { title: "My Portal", url: "/my", icon: UserCircle, roles: ["Tenant"] },
];

const guestItems: Item[] = [
  { title: "Browse Rooms", url: "/explore", icon: Compass, roles: ["Guest"] },
];

const communicationItems: Item[] = [
  { title: "Issues", url: "/issues", icon: MessageSquare, roles: ["Owner", "Staff", "Tenant"] },
  { title: "Notifications", url: "/notifications", icon: Bell, roles: ["Owner", "Staff", "Tenant"] },
];

const systemItems: Item[] = [
  { title: "Reports", url: "/reports", icon: FileBarChart, roles: OWNER_ONLY },
  { title: "Settings", url: "/settings", icon: Settings, roles: ["Owner", "Tenant"] },
];

export function AppSidebar() {
  const { state } = useSidebar();
  const { role } = useRole();
  const collapsed = state === "collapsed";

  const linkClass =
    "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground transition-colors";
  const activeClass =
    "bg-sidebar-primary text-sidebar-primary-foreground hover:bg-sidebar-primary hover:text-sidebar-primary-foreground shadow-soft";

  const filter = (items: Item[]) => items.filter((i) => i.roles.includes(role));

  const main = filter([...mainItems, ...tenantItems, ...guestItems]);
  const comm = filter(communicationItems);
  const sys = filter(systemItems);

  const renderItem = (item: Item) => (
    <SidebarMenuItem key={item.title}>
      <SidebarMenuButton asChild>
        <NavLink to={item.url} end={item.url === "/"} className={linkClass} activeClassName={activeClass}>
          <item.icon className="h-4 w-4 shrink-0" />
          {!collapsed && <span>{item.title}</span>}
        </NavLink>
      </SidebarMenuButton>
    </SidebarMenuItem>
  );

  return (
    <Sidebar collapsible="icon" className="border-sidebar-border">
      <SidebarHeader className="border-b border-sidebar-border">
        <div className="flex items-center gap-2.5 px-2 py-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sidebar-primary text-sidebar-primary-foreground shadow-soft">
            <Building2 className="h-5 w-5" />
          </div>
          {!collapsed && (
            <div className="flex flex-col leading-tight">
              <span className="text-sm font-bold text-sidebar-foreground">BHMS</span>
              <Badge variant="secondary" className="mt-0.5 h-4 w-fit px-1.5 text-[10px]">{role}</Badge>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent className="px-2 py-3">
        {main.length > 0 && (
          <SidebarGroup>
            {!collapsed && <SidebarGroupLabel className="text-sidebar-foreground/50">Manage</SidebarGroupLabel>}
            <SidebarGroupContent>
              <SidebarMenu>{main.map(renderItem)}</SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {comm.length > 0 && (
          <SidebarGroup>
            {!collapsed && <SidebarGroupLabel className="text-sidebar-foreground/50">Communication</SidebarGroupLabel>}
            <SidebarGroupContent>
              <SidebarMenu>{comm.map(renderItem)}</SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {sys.length > 0 && (
          <SidebarGroup>
            {!collapsed && <SidebarGroupLabel className="text-sidebar-foreground/50">System</SidebarGroupLabel>}
            <SidebarGroupContent>
              <SidebarMenu>{sys.map(renderItem)}</SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="border-t border-sidebar-border p-2">
        <NavLink to="/login" className={linkClass} activeClassName={activeClass}>
          <LogOut className="h-4 w-4 shrink-0" />
          {!collapsed && <span>Sign out</span>}
        </NavLink>
      </SidebarFooter>
    </Sidebar>
  );
}
