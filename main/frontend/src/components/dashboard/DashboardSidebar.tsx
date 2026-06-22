import { useNavigate, useLocation } from "react-router-dom";
import {
  Sidebar,
  SidebarContent,
  SidebarGroup,
  SidebarGroupContent,
  SidebarGroupLabel,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
  SidebarHeader,
  SidebarFooter,
  useSidebar,
} from "@/components/ui/sidebar";
import { Button } from "@/components/ui/button";
import { UserAvatar } from "@/components/UserAvatar";
import { useAuth } from "@/hooks/useAuth";
import { useUserRole } from "@/hooks/useUserRole";
import {
  Scale,
  FileText,
  Users,
  Search,
  Home,
  LogOut,
  Shield,
  Settings,
  Calendar,
  Gavel,
  UserCog,
  Bot,
  Stethoscope,
  AlertTriangle,
  MapPin,
  Bell,
  BarChart3,
  Database,
  MessageSquare,
  Video,
  Clock,
} from "lucide-react";

const userMenuItems = [
  { title: "Home", url: "/dashboard", icon: Home },
  { title: "Emergency SOS", url: "/dashboard/sos", icon: AlertTriangle },
  { title: "My Cases", url: "/dashboard/cases", icon: Scale },
  { title: "Court Case Search", url: "/dashboard/court-search", icon: Search },
  { title: "Court Portals", url: "/dashboard/court-portals", icon: Gavel },
  { title: "Find Lawyers", url: "/dashboard/lawyers", icon: Users },
  { title: "Find Counsellors", url: "/dashboard/counsellors", icon: Stethoscope },
  { title: "Documents", url: "/dashboard/documents", icon: FileText },
  { title: "Appointments", url: "/dashboard/appointments", icon: Calendar },
  { title: "Notifications", url: "/dashboard/notifications", icon: Bell },
];

const adminMenuItems = [
  { title: "Overview", url: "/admin", icon: Shield },
  { title: "SOS Alerts", url: "/admin/sos-alerts", icon: AlertTriangle },
  { title: "Manage Users", url: "/admin/users", icon: Users },
  { title: "Manage Lawyers", url: "/admin/lawyers", icon: Scale },
  { title: "Manage Counsellors", url: "/admin/counsellors", icon: Stethoscope },
  { title: "Districts & States", url: "/admin/locations", icon: MapPin },
  { title: "Court Cases", url: "/admin/court-cases", icon: Gavel },
  { title: "User Roles", url: "/admin/roles", icon: UserCog },
  { title: "Reports & Analytics", url: "/admin/reports", icon: BarChart3 },
  { title: "Chatbot Config", url: "/admin/chatbot", icon: Bot },
  { title: "Data Explorer", url: "/admin/data-explorer", icon: Database },
  { title: "Notifications", url: "/admin/notifications", icon: Bell },
  { title: "Police Requests", url: "/admin/police-requests", icon: Shield },
  { title: "Settings", url: "/admin/settings", icon: Settings },
];

const lawyerMenuItems = [
  { title: "Overview", url: "/lawyer", icon: Scale },
  { title: "My Cases", url: "/lawyer/cases", icon: FileText },
  { title: "Client Requests", url: "/lawyer/requests", icon: Users },
  { title: "Appointments", url: "/lawyer/appointments", icon: Calendar },
  { title: "Client Details", url: "/lawyer/clients", icon: Users },
  { title: "Schedule", url: "/lawyer/schedule", icon: Clock },
  { title: "Messages", url: "/lawyer/messages", icon: MessageSquare },
  { title: "Documents", url: "/lawyer/documents", icon: FileText },
  { title: "Profile", url: "/lawyer/profile", icon: Settings },
];

const counsellorMenuItems = [
  { title: "Overview", url: "/counsellor", icon: Stethoscope },
  { title: "Appointments", url: "/counsellor/appointments", icon: Calendar },
  { title: "Requests", url: "/counsellor/requests", icon: Users },
  { title: "Messages", url: "/counsellor/messages", icon: MessageSquare },
  { title: "Session History", url: "/counsellor/sessions", icon: Video },
  { title: "Availability", url: "/counsellor/availability", icon: Clock },
  { title: "Profile", url: "/counsellor/profile", icon: Settings },
];

const policeMenuItems = [
  { title: "Overview", url: "/police", icon: Shield },
  { title: "SOS Alerts", url: "/police/sos-alerts", icon: AlertTriangle },
  { title: "Create FIR", url: "/police/create-fir", icon: FileText },
  { title: "FIR Records", url: "/police/fir-records", icon: Search },
  { title: "Reports", url: "/police/reports", icon: BarChart3 },
];

interface DashboardSidebarProps {
  variant?: "user" | "admin" | "lawyer" | "counsellor" | "police";
}

export function DashboardSidebar({ variant = "user" }: DashboardSidebarProps) {
  const { user, signOut } = useAuth();
  const { isAdmin, isLawyer, isCounsellor, isPolice } = useUserRole();
  const navigate = useNavigate();
  const location = useLocation();
  const { state } = useSidebar();
  const collapsed = state === "collapsed";

  const menuItems =
    variant === "admin"
      ? adminMenuItems
      : variant === "lawyer"
      ? lawyerMenuItems
      : variant === "counsellor"
      ? counsellorMenuItems
      : variant === "police"
      ? policeMenuItems
      : userMenuItems;

  const isActive = (path: string) => location.pathname === path;

  const getVariantColor = () => {
    switch (variant) {
      case "admin": return "text-primary";
      case "lawyer": return "text-secondary";
      case "counsellor": return "text-trust-blue";
      case "police": return "text-blue-400";
      default: return "text-secondary";
    }
  };

  const getVariantBg = () => {
    switch (variant) {
      case "admin": return "bg-primary/10";
      case "lawyer": return "bg-secondary/10";
      case "counsellor": return "bg-trust-blue/10";
      case "police": return "bg-blue-700/10";
      default: return "bg-secondary/10";
    }
  };

  return (
    <Sidebar collapsible="icon" className="border-r border-sidebar-border">
      <SidebarHeader className="p-4">
        <div className="flex items-center gap-3">
          <div className={`h-10 w-10 rounded-lg ${getVariantBg()} flex items-center justify-center shrink-0`}>
            <Shield className={`h-5 w-5 ${getVariantColor()}`} />
          </div>
          {!collapsed && (
            <div>
              <h1 className="font-bold text-lg text-sidebar-foreground">iSatark</h1>
              <p className="text-xs text-muted-foreground capitalize">{variant} Panel</p>
            </div>
          )}
        </div>
      </SidebarHeader>

      <SidebarContent>
        <SidebarGroup>
          <SidebarGroupLabel className="text-xs uppercase tracking-wider text-muted-foreground">
            {variant === "admin" ? "Administration" : variant === "lawyer" ? "Legal Practice" : variant === "counsellor" ? "Counselling" : variant === "police" ? "Police Operations" : "Navigation"}
          </SidebarGroupLabel>
          <SidebarGroupContent>
            <SidebarMenu>
              {menuItems.map((item) => (
                <SidebarMenuItem key={item.title}>
                  <SidebarMenuButton
                    onClick={() => navigate(item.url)}
                    isActive={isActive(item.url)}
                    tooltip={item.title}
                    className={isActive(item.url) ? `bg-accent ${getVariantColor()}` : ""}
                  >
                    <item.icon className="h-4 w-4" />
                    <span>{item.title}</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        {/* Switch between dashboards */}
        {(isAdmin || isLawyer || isCounsellor || isPolice) && variant === "user" && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-xs uppercase tracking-wider text-muted-foreground">Switch Dashboard</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                {isAdmin && (
                  <SidebarMenuItem>
                    <SidebarMenuButton onClick={() => navigate("/admin")} tooltip="Admin Panel">
                      <Settings className="h-4 w-4" />
                      <span>Admin Panel</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )}
                {isLawyer && (
                  <SidebarMenuItem>
                    <SidebarMenuButton onClick={() => navigate("/lawyer")} tooltip="Lawyer Panel">
                      <Gavel className="h-4 w-4" />
                      <span>Lawyer Panel</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )}
                {isCounsellor && (
                  <SidebarMenuItem>
                    <SidebarMenuButton onClick={() => navigate("/counsellor")} tooltip="Counsellor Panel">
                      <Stethoscope className="h-4 w-4" />
                      <span>Counsellor Panel</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )}
                {isPolice && (
                  <SidebarMenuItem>
                    <SidebarMenuButton onClick={() => navigate("/police")} tooltip="Police Panel">
                      <Shield className="h-4 w-4" />
                      <span>Police Panel</span>
                    </SidebarMenuButton>
                  </SidebarMenuItem>
                )}
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}

        {variant !== "user" && (
          <SidebarGroup>
            <SidebarGroupLabel className="text-xs uppercase tracking-wider text-muted-foreground">Quick Access</SidebarGroupLabel>
            <SidebarGroupContent>
              <SidebarMenu>
                <SidebarMenuItem>
                  <SidebarMenuButton onClick={() => navigate("/dashboard")} tooltip="User Dashboard">
                    <Home className="h-4 w-4" />
                    <span>User Dashboard</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
                <SidebarMenuItem>
                  <SidebarMenuButton onClick={() => navigate("/")} tooltip="Home">
                    <Home className="h-4 w-4" />
                    <span>Landing Page</span>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              </SidebarMenu>
            </SidebarGroupContent>
          </SidebarGroup>
        )}
      </SidebarContent>

      <SidebarFooter className="p-4 border-t border-sidebar-border">
        {user && (
          <div className="flex flex-col gap-3">
            {!collapsed && (
              <div className="flex items-center gap-2 px-2 py-1.5 rounded-lg bg-sidebar-accent">
                <UserAvatar user={user} size="sm" showName />
              </div>
            )}
            <Button
              variant="outline"
              size="sm"
              onClick={signOut}
              className="w-full border-sidebar-border text-muted-foreground hover:text-foreground"
            >
              <LogOut className="h-4 w-4" />
              {!collapsed && <span className="ml-2">Sign Out</span>}
            </Button>
          </div>
        )}
      </SidebarFooter>
    </Sidebar>
  );
}
