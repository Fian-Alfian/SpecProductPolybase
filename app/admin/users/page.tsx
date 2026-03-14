"use client";

import { useState, useMemo } from "react";
import {
  Search, MoreHorizontal, Shield, User, ChevronLeft, ChevronRight,
  UserPlus, Mail, Pencil, ToggleLeft, ToggleRight, KeyRound, Trash2, UserCog,
} from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { toast } from "@/hooks/use-toast";
import { cn } from "@/lib/utils";

interface UserRecord {
  id: string;
  name: string;
  email: string;
  role: "Admin" | "Editor" | "Member";
  status: "Active" | "Inactive" | "Pending";
  lastLogin: string;
  materials: number;
}

const initialUsers: UserRecord[] = [
  { id: "USR-001", name: "Dr. Sarah Chen", email: "s.chen@dutabudi.com", role: "Admin", status: "Active", lastLogin: "2 min ago", materials: 245 },
  { id: "USR-002", name: "James Rodriguez", email: "j.rodriguez@dutabudi.com", role: "Editor", status: "Active", lastLogin: "1h ago", materials: 128 },
  { id: "USR-003", name: "Emily Watson", email: "e.watson@basf.com", role: "Member", status: "Active", lastLogin: "3h ago", materials: 56 },
  { id: "USR-004", name: "Michael Park", email: "m.park@dupont.com", role: "Member", status: "Inactive", lastLogin: "2w ago", materials: 12 },
  { id: "USR-005", name: "Lisa Tanaka", email: "l.tanaka@dutabudi.com", role: "Editor", status: "Active", lastLogin: "30 min ago", materials: 189 },
  { id: "USR-006", name: "Robert Kim", email: "r.kim@sabic.com", role: "Member", status: "Pending", lastLogin: "Never", materials: 0 },
  { id: "USR-007", name: "Anna Müller", email: "a.muller@covestro.com", role: "Member", status: "Active", lastLogin: "5h ago", materials: 34 },
];

const roleOptions = ["All Roles", "Admin", "Editor", "Member"];
const statusOptions = ["All Status", "Active", "Inactive", "Pending"];
const roleValues: UserRecord["role"][] = ["Admin", "Editor", "Member"];

const roleIcon = (role: string) => {
  if (role === "Admin") return <Shield className="h-3 w-3" />;
  if (role === "Editor") return <UserCog className="h-3 w-3" />;
  return <User className="h-3 w-3" />;
};

const statusColor = (status: string) => {
  if (status === "Active") return "bg-emerald-500/15 text-emerald-500";
  if (status === "Inactive") return "bg-muted text-muted-foreground";
  return "bg-amber-500/15 text-amber-500";
};

const roleColor = (role: string) => {
  if (role === "Admin") return "bg-primary/15 text-primary";
  if (role === "Editor") return "bg-amber-500/15 text-amber-500";
  return "bg-muted text-muted-foreground";
};

let nextId = 8;
function generateId() {
  return `USR-${String(nextId++).padStart(3, "0")}`;
}

export default function AdminUsersPage() {
  const [users, setUsers] = useState<UserRecord[]>(initialUsers);
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("All Roles");
  const [statusFilter, setStatusFilter] = useState("All Status");

  // Modal states
  const [inviteOpen, setInviteOpen] = useState(false);
  const [inviteEmail, setInviteEmail] = useState("");

  const [addOpen, setAddOpen] = useState(false);
  const [addForm, setAddForm] = useState({ name: "", email: "", role: "Member" as UserRecord["role"], password: "" });
  const [addErrors, setAddErrors] = useState<Record<string, string>>({});

  const [editOpen, setEditOpen] = useState(false);
  const [editUser, setEditUser] = useState<UserRecord | null>(null);
  const [editForm, setEditForm] = useState({ name: "", email: "", role: "Member" as UserRecord["role"] });

  const [deleteOpen, setDeleteOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<UserRecord | null>(null);

  const filtered = useMemo(() => users.filter((u) => {
    const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchesRole = roleFilter === "All Roles" || u.role === roleFilter;
    const matchesStatus = statusFilter === "All Status" || u.status === statusFilter;
    return matchesSearch && matchesRole && matchesStatus;
  }), [users, search, roleFilter, statusFilter]);

  // --- Invite ---
  const handleInvite = () => {
    if (!inviteEmail.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inviteEmail)) {
      toast({ title: "Invalid email", description: "Please enter a valid email address.", variant: "destructive" });
      return;
    }
    if (users.some((u) => u.email.toLowerCase() === inviteEmail.toLowerCase())) {
      toast({ title: "Duplicate email", description: "A user with this email already exists.", variant: "destructive" });
      return;
    }
    const newUser: UserRecord = {
      id: generateId(), name: inviteEmail.split("@")[0], email: inviteEmail,
      role: "Member", status: "Pending", lastLogin: "Never", materials: 0,
    };
    setUsers((prev) => [...prev, newUser]);
    toast({ title: "Invitation sent", description: `Invite sent to ${inviteEmail}` });
    setInviteEmail("");
    setInviteOpen(false);
  };

  // --- Add User ---
  const handleAddUser = () => {
    const errors: Record<string, string> = {};
    if (!addForm.name.trim()) errors.name = "Name is required";
    if (!addForm.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(addForm.email)) errors.email = "Valid email required";
    else if (users.some((u) => u.email.toLowerCase() === addForm.email.toLowerCase())) errors.email = "Email already exists";
    if (!addForm.password || addForm.password.length < 6) errors.password = "Min 6 characters";
    setAddErrors(errors);
    if (Object.keys(errors).length > 0) return;
    const newUser: UserRecord = {
      id: generateId(), name: addForm.name.trim(), email: addForm.email.trim(),
      role: addForm.role, status: "Active", lastLogin: "Just now", materials: 0,
    };
    setUsers((prev) => [...prev, newUser]);
    toast({ title: "User created", description: `${newUser.name} added as ${newUser.role}` });
    setAddForm({ name: "", email: "", role: "Member", password: "" });
    setAddErrors({});
    setAddOpen(false);
  };

  // --- Edit ---
  const openEdit = (u: UserRecord) => {
    setEditUser(u);
    setEditForm({ name: u.name, email: u.email, role: u.role });
    setEditOpen(true);
  };
  const handleEditSave = () => {
    if (!editUser) return;
    setUsers((prev) => prev.map((u) => u.id === editUser.id ? { ...u, name: editForm.name, email: editForm.email, role: editForm.role } : u));
    toast({ title: "Profile updated", description: `${editForm.name}'s profile saved.` });
    setEditOpen(false);
  };

  // --- Status toggle ---
  const toggleStatus = (u: UserRecord) => {
    const next = u.status === "Active" ? "Inactive" : "Active";
    setUsers((prev) => prev.map((x) => x.id === u.id ? { ...x, status: next } : x));
    toast({ title: "User status updated", description: `${u.name} is now ${next}.` });
  };

  // --- Reset password ---
  const resetPassword = (u: UserRecord) => {
    toast({ title: "Password reset link sent", description: `Sent to ${u.email}` });
  };

  // --- Delete ---
  const confirmDelete = () => {
    if (!deleteTarget) return;
    setUsers((prev) => prev.filter((u) => u.id !== deleteTarget.id));
    toast({ title: "User deleted", description: `${deleteTarget.name} has been removed.` });
    setDeleteOpen(false);
    setDeleteTarget(null);
  };

  // Stats from live state
  const stats = [
    { label: "Total Users", value: users.length },
    { label: "Active", value: users.filter((u) => u.status === "Active").length },
    { label: "Admins", value: users.filter((u) => u.role === "Admin").length },
    { label: "Pending", value: users.filter((u) => u.status === "Pending").length },
  ];

  return (
    <div className="flex-1 overflow-y-auto">
      <header className="flex flex-col sm:flex-row sm:items-center justify-between px-4 sm:px-6 py-3 sm:h-14 border-b border-border bg-card shrink-0 gap-2">
        <div>
          <h1 className="text-lg font-semibold text-foreground">User Management</h1>
          <p className="text-xs text-muted-foreground">{users.length} registered users</p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" className="text-xs h-8 gap-1.5" onClick={() => setInviteOpen(true)}>
            <Mail className="h-3.5 w-3.5" /> <span className="hidden sm:inline">Invite</span>
          </Button>
          <Button size="sm" className="text-xs h-8 gap-1.5" onClick={() => setAddOpen(true)}>
            <UserPlus className="h-3.5 w-3.5" /> Add User
          </Button>
        </div>
      </header>

      <div className="p-4 sm:p-6 space-y-4">
        {/* Stat cards */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {stats.map((s) => (
            <div key={s.label} className="rounded-lg border border-border bg-card p-4">
              <p className="text-2xl font-bold text-foreground">{s.value}</p>
              <p className="text-xs text-muted-foreground mt-0.5">{s.label}</p>
            </div>
          ))}
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-muted-foreground" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search users..."
              className="w-full h-9 pl-9 pr-3 text-sm rounded-md bg-background border border-border text-foreground placeholder:text-muted-foreground/60 focus:outline-none focus:ring-1 focus:ring-primary"
            />
          </div>
          <select value={roleFilter} onChange={(e) => setRoleFilter(e.target.value)} className="h-9 px-3 text-xs rounded-md bg-background border border-border text-muted-foreground focus:outline-none">
            {roleOptions.map((r) => <option key={r}>{r}</option>)}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className="h-9 px-3 text-xs rounded-md bg-background border border-border text-muted-foreground focus:outline-none">
            {statusOptions.map((s) => <option key={s}>{s}</option>)}
          </select>
        </div>

        {/* Table */}
        <div className="rounded-lg border border-border bg-card overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border">
                  {["User", "Role", "Status", "Last Login", "Materials", "Actions"].map((h) => (
                    <th key={h} className="text-left px-4 sm:px-5 py-3 text-[10px] uppercase tracking-wider text-muted-foreground/70 font-semibold whitespace-nowrap">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.length === 0 ? (
                  <tr><td colSpan={6} className="px-5 py-12 text-center text-sm text-muted-foreground">No users match your filters.</td></tr>
                ) : (
                  filtered.map((u) => (
                    <tr key={u.id} className="border-b border-border/50 hover:bg-secondary/30 transition-colors">
                      <td className="px-4 sm:px-5 py-3">
                        <div className="flex items-center gap-3">
                          <div className="h-8 w-8 rounded-full bg-primary/15 flex items-center justify-center text-xs font-semibold text-primary shrink-0">
                            {u.name.split(" ").map((n) => n[0]).join("").slice(0, 2)}
                          </div>
                          <div className="min-w-0">
                            <p className="font-medium text-foreground truncate">{u.name}</p>
                            <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 sm:px-5 py-3">
                        <span className={cn("inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded font-medium", roleColor(u.role))}>
                          {roleIcon(u.role)} {u.role}
                        </span>
                      </td>
                      <td className="px-4 sm:px-5 py-3">
                        <span className={cn("text-xs px-2.5 py-1 rounded-full font-medium", statusColor(u.status))}>{u.status}</span>
                      </td>
                      <td className="px-4 sm:px-5 py-3 text-xs text-muted-foreground whitespace-nowrap">{u.lastLogin}</td>
                      <td className="px-4 sm:px-5 py-3 text-xs text-muted-foreground font-mono">{u.materials}</td>
                      <td className="px-4 sm:px-5 py-3">
                        <DropdownMenu>
                          <DropdownMenuTrigger asChild>
                            <button className="text-muted-foreground hover:text-foreground transition-colors">
                              <MoreHorizontal className="h-4 w-4" />
                            </button>
                          </DropdownMenuTrigger>
                          <DropdownMenuContent align="end" className="w-48">
                            <DropdownMenuItem onClick={() => openEdit(u)} className="gap-2 text-xs cursor-pointer">
                              <Pencil className="h-3.5 w-3.5" /> Edit Profile
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => toggleStatus(u)} className="gap-2 text-xs cursor-pointer">
                              {u.status === "Active" ? (
                                <><ToggleLeft className="h-3.5 w-3.5" /> Deactivate</>
                              ) : (
                                <><ToggleRight className="h-3.5 w-3.5" /> Activate</>
                              )}
                            </DropdownMenuItem>
                            <DropdownMenuItem onClick={() => resetPassword(u)} className="gap-2 text-xs cursor-pointer">
                              <KeyRound className="h-3.5 w-3.5" /> Reset Password
                            </DropdownMenuItem>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem
                              onClick={() => { setDeleteTarget(u); setDeleteOpen(true); }}
                              className="gap-2 text-xs cursor-pointer text-destructive focus:text-destructive"
                            >
                              <Trash2 className="h-3.5 w-3.5" /> Delete User
                            </DropdownMenuItem>
                          </DropdownMenuContent>
                        </DropdownMenu>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
          <div className="flex items-center justify-between px-5 py-3 border-t border-border">
            <p className="text-xs text-muted-foreground">{filtered.length} users</p>
            <div className="flex items-center gap-1">
              <button className="h-7 px-2.5 text-xs rounded-md text-muted-foreground hover:bg-secondary transition-colors flex items-center gap-1">
                <ChevronLeft className="h-3.5 w-3.5" /> Prev
              </button>
              <button className="h-7 w-7 text-xs rounded-md bg-primary text-primary-foreground">1</button>
              <button className="h-7 px-2.5 text-xs rounded-md text-muted-foreground hover:bg-secondary transition-colors flex items-center gap-1">
                Next <ChevronRight className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Invite Modal */}
      <Dialog open={inviteOpen} onOpenChange={setInviteOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Invite User</DialogTitle>
            <DialogDescription>Send an invitation email to join Dutabudi.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Email Address</Label>
              <Input value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} placeholder="user@company.com" className="h-9 text-sm" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setInviteOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleInvite} className="gap-1.5"><Mail className="h-3.5 w-3.5" /> Send Invite</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add User Modal */}
      <Dialog open={addOpen} onOpenChange={setAddOpen}>
        <DialogContent className="sm:max-w-lg">
          <DialogHeader>
            <DialogTitle>Add New User</DialogTitle>
            <DialogDescription>Create a user account with an initial role and password.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Full Name</Label>
              <Input value={addForm.name} onChange={(e) => setAddForm((f) => ({ ...f, name: e.target.value }))} placeholder="John Doe" className="h-9 text-sm" />
              {addErrors.name && <p className="text-[10px] text-destructive">{addErrors.name}</p>}
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Email</Label>
              <Input value={addForm.email} onChange={(e) => setAddForm((f) => ({ ...f, email: e.target.value }))} placeholder="user@company.com" className="h-9 text-sm" />
              {addErrors.email && <p className="text-[10px] text-destructive">{addErrors.email}</p>}
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Role</Label>
              <select value={addForm.role} onChange={(e) => setAddForm((f) => ({ ...f, role: e.target.value as UserRecord["role"] }))} className="h-9 w-full px-3 text-sm rounded-md bg-background border border-input text-foreground focus:outline-none focus:ring-1 focus:ring-ring">
                {roleValues.map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Initial Password</Label>
              <Input type="password" value={addForm.password} onChange={(e) => setAddForm((f) => ({ ...f, password: e.target.value }))} placeholder="Min 6 characters" className="h-9 text-sm" />
              {addErrors.password && <p className="text-[10px] text-destructive">{addErrors.password}</p>}
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleAddUser} className="gap-1.5"><UserPlus className="h-3.5 w-3.5" /> Create User</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Profile Modal */}
      <Dialog open={editOpen} onOpenChange={setEditOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Edit Profile</DialogTitle>
            <DialogDescription>Update user details and role assignment.</DialogDescription>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <div className="space-y-1.5">
              <Label className="text-xs">Full Name</Label>
              <Input value={editForm.name} onChange={(e) => setEditForm((f) => ({ ...f, name: e.target.value }))} className="h-9 text-sm" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Email</Label>
              <Input value={editForm.email} onChange={(e) => setEditForm((f) => ({ ...f, email: e.target.value }))} className="h-9 text-sm" />
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Role</Label>
              <select value={editForm.role} onChange={(e) => setEditForm((f) => ({ ...f, role: e.target.value as UserRecord["role"] }))} className="h-9 w-full px-3 text-sm rounded-md bg-background border border-input text-foreground focus:outline-none focus:ring-1 focus:ring-ring">
                {roleValues.map((r) => <option key={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setEditOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleEditSave}>Save Changes</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete User</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to permanently delete <span className="font-semibold text-foreground">{deleteTarget?.name}</span> ({deleteTarget?.email})? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete User
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
