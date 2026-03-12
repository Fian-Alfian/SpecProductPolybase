import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ExternalLink, Edit3, Copy, FileText, Trash2, MoreHorizontal, Eye,
} from "lucide-react";
import {
  DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription,
  AlertDialogFooter, AlertDialogCancel, AlertDialogAction,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { toast } from "@/hooks/use-toast";
import { useAuth } from "@/context/AuthContext";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";

interface Material {
  id: string; name: string; polymer: string; density: string; updated: string; status: string; note: string;
}

interface Props {
  material: Material;
  onDuplicate: (m: Material) => void;
  onDelete: (id: string) => void;
  onUpdate: (id: string, updates: Partial<Material>) => void;
}

const MaterialRowActions = ({ material, onDuplicate, onDelete, onUpdate }: Props) => {
  const router = useRouter();
  const { userRole } = useAuth();
  const isAdmin = userRole === "admin";
  const [quickEditOpen, setQuickEditOpen] = useState(false);
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [docOpen, setDocOpen] = useState(false);
  const [confirmId, setConfirmId] = useState("");

  // Quick edit state
  const [editStatus, setEditStatus] = useState(material.status === "Published");
  const [editDensity, setEditDensity] = useState(material.density.replace(" g/cm³", ""));

  const handleQuickSave = () => {
    onUpdate(material.id, {
      status: editStatus ? "Published" : "Draft",
      density: `${editDensity} g/cm³`,
      updated: "Just now",
    });
    setQuickEditOpen(false);
    toast({ title: "Updated", description: `Material ${material.id} has been updated.` });
  };

  const handleDuplicate = () => {
    onDuplicate(material);
    toast({ title: "Cloned", description: `Material ${material.id} duplicated as draft.` });
  };

  const handleDelete = () => {
    if (confirmId !== material.id) {
      toast({ title: "ID mismatch", description: "Please type the correct material ID to confirm.", variant: "destructive" });
      return;
    }
    onDelete(material.id);
    setDeleteOpen(false);
    setConfirmId("");
    toast({ title: "Deleted", description: `Material ${material.id} permanently removed.` });
  };

  const DisabledWrapper = ({ children, allowed }: { children: React.ReactNode; allowed: boolean }) => {
    if (allowed) return <>{children}</>;
    return (
      <Tooltip>
        <TooltipTrigger asChild>
          <div className="opacity-40 pointer-events-none">{children}</div>
        </TooltipTrigger>
        <TooltipContent>Admin rights required</TooltipContent>
      </Tooltip>
    );
  };

  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button className="text-muted-foreground hover:text-foreground transition-colors p-1 rounded-md hover:bg-secondary">
            <MoreHorizontal className="h-4 w-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-48">
          <DropdownMenuItem onClick={() => window.open(`/material/${material.id}`, "_blank")}>
            <ExternalLink className="h-3.5 w-3.5 mr-2" /> View on Site
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => setQuickEditOpen(true)}>
            <Edit3 className="h-3.5 w-3.5 mr-2" /> Quick Edit
          </DropdownMenuItem>
          <DropdownMenuItem onClick={() => router.push(`/admin/materials/edit/${material.id}`)}>
            <Edit3 className="h-3.5 w-3.5 mr-2" /> Technical Editor
          </DropdownMenuItem>
          <DropdownMenuItem onClick={handleDuplicate}>
            <Copy className="h-3.5 w-3.5 mr-2" /> Duplicate
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DropdownMenuItem onClick={() => setDocOpen(true)}>
            <FileText className="h-3.5 w-3.5 mr-2" /> Documents
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          <DisabledWrapper allowed={isAdmin}>
            <DropdownMenuItem
              className="text-destructive focus:text-destructive"
              onClick={() => { if (isAdmin) setDeleteOpen(true); }}
            >
              <Trash2 className="h-3.5 w-3.5 mr-2" /> Delete
            </DropdownMenuItem>
          </DisabledWrapper>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Quick Edit */}
      <Dialog open={quickEditOpen} onOpenChange={setQuickEditOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-sm">Quick Edit — #{material.id}</DialogTitle>
            <DialogDescription className="text-xs">{material.name}</DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-2">
            <div className="flex items-center justify-between">
              <Label className="text-xs">Status</Label>
              <div className="flex items-center gap-2">
                <span className="text-[10px] text-muted-foreground">{editStatus ? "Published" : "Draft"}</span>
                <Switch checked={editStatus} onCheckedChange={setEditStatus} className="scale-75" />
              </div>
            </div>
            <div className="space-y-1.5">
              <Label className="text-xs">Density (g/cm³)</Label>
              <Input type="number" step="any" value={editDensity} onChange={(e) => setEditDensity(e.target.value)} className="h-8 text-sm" />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" size="sm" onClick={() => setQuickEditOpen(false)}>Cancel</Button>
            <Button size="sm" onClick={handleQuickSave}>Save</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Document Management */}
      <Dialog open={docOpen} onOpenChange={setDocOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle className="text-sm">Documents — #{material.id}</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 py-2">
            <button className="w-full flex items-center gap-3 p-3 rounded-md border border-border hover:bg-secondary/50 transition-colors text-left">
              <Eye className="h-4 w-4 text-primary shrink-0" />
              <div>
                <p className="text-xs font-medium text-foreground">View Current TDS</p>
                <p className="text-[10px] text-muted-foreground">Open Technical Data Sheet</p>
              </div>
            </button>
            <button
              className="w-full flex items-center gap-3 p-3 rounded-md border border-border hover:bg-secondary/50 transition-colors text-left"
              onClick={() => document.getElementById(`replace-pdf-${material.id}`)?.click()}
            >
              <FileText className="h-4 w-4 text-primary shrink-0" />
              <div>
                <p className="text-xs font-medium text-foreground">Replace PDF</p>
                <p className="text-[10px] text-muted-foreground">Upload new version</p>
              </div>
            </button>
            <input id={`replace-pdf-${material.id}`} type="file" accept=".pdf" className="hidden" onChange={() => {
              toast({ title: "PDF Updated", description: `TDS for ${material.id} has been replaced.` });
              setDocOpen(false);
            }} />
          </div>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle className="text-destructive">Delete Material</AlertDialogTitle>
            <AlertDialogDescription>
              This will permanently remove <span className="font-semibold text-foreground">{material.name}</span>. Type <span className="font-mono font-semibold text-foreground">{material.id}</span> to confirm.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <Input
            value={confirmId}
            onChange={(e) => setConfirmId(e.target.value)}
            placeholder={`Type "${material.id}" to confirm`}
            className="font-mono text-sm"
          />
          <AlertDialogFooter>
            <AlertDialogCancel onClick={() => setConfirmId("")}>Cancel</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={handleDelete}
              disabled={confirmId !== material.id}
            >
              Delete Permanently
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};

export default MaterialRowActions;
