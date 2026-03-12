import { useAuth } from "@/context/AuthContext";
import { useRouter } from "next/navigation";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  User,
  Heart,
  History,
  Settings,
  LogOut,
  LayoutDashboard,
  Database,
  Upload,
  Wrench,
} from "lucide-react";
import { toast } from "@/hooks/use-toast";

const UserAvatarMenu = () => {
  const { userRole, userName, userEmail, logout } = useAuth();
  const router = useRouter();

  const initials = userName
    .split(" ")
    .map((n) => n[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleLogout = () => {
    logout();
    toast({ title: "Logged out", description: "You've been signed out successfully." });
    router.push("/");
  };

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button className="focus:outline-none focus:ring-2 focus:ring-ring rounded-full">
          <Avatar className="h-8 w-8 cursor-pointer">
            <AvatarFallback className="bg-primary text-primary-foreground text-xs font-semibold">
              {initials || "U"}
            </AvatarFallback>
          </Avatar>
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>
          <div className="flex flex-col">
            <span className="text-sm font-medium">{userName}</span>
            <span className="text-xs text-muted-foreground">{userEmail}</span>
            <span className="text-[10px] font-medium text-primary mt-1 uppercase">{userRole}</span>
          </div>
        </DropdownMenuLabel>
        <DropdownMenuSeparator />

        {userRole === "member" && (
          <>
            <DropdownMenuItem onClick={() => router.push("/favorites")}>
              <Heart className="mr-2 h-4 w-4" /> Saved Materials
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/comparison")}>
              <History className="mr-2 h-4 w-4" /> Comparison History
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/settings")}>
              <Settings className="mr-2 h-4 w-4" /> Settings
            </DropdownMenuItem>
          </>
        )}

        {userRole === "admin" && (
          <>
            <DropdownMenuItem onClick={() => router.push("/admin")}>
              <LayoutDashboard className="mr-2 h-4 w-4" /> Admin Dashboard
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/admin/materials")}>
              <Database className="mr-2 h-4 w-4" /> Manage Materials
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/admin/import")}>
              <Upload className="mr-2 h-4 w-4" /> Bulk Import
            </DropdownMenuItem>
            <DropdownMenuItem onClick={() => router.push("/admin/settings")}>
              <Wrench className="mr-2 h-4 w-4" /> System Settings
            </DropdownMenuItem>
          </>
        )}

        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleLogout} className="text-destructive focus:text-destructive">
          <LogOut className="mr-2 h-4 w-4" /> Log Out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};

export default UserAvatarMenu;
