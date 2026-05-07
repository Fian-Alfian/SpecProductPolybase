"use client";

import React, { useState, ReactNode, AnchorHTMLAttributes } from "react";
import { 
  Plus, 
  Search, 
  MoreHorizontal, 
  Edit, 
  Trash2, 
  ExternalLink,
  Building2,
  Mail,
  Phone
} from "lucide-react";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import { toast } from "@/hooks/use-toast";
import {
  AlertDialog, 
  AlertDialogContent, 
  AlertDialogHeader, 
  AlertDialogTitle, 
  AlertDialogDescription,
  AlertDialogFooter, 
  AlertDialogCancel, 
  AlertDialogAction,
} from "@/components/ui/alert-dialog";

/**
 * Fallback untuk Link dan Router agar aman di lingkungan preview yang mungkin
 * tidak memiliki akses penuh ke modul internal Next.js.
 */
interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children: ReactNode;
}

let Link: React.FC<LinkProps>;
let useRouter: any;

try {
  Link = require("next/link").default;
  useRouter = require("next/navigation").useRouter;
} catch (e) {
  Link = ({ href, children, ...props }: LinkProps) => <a href={href} {...props}>{children}</a>;
  useRouter = () => ({ 
    push: (path: string) => console.log("Navigasi ke:", path),
    back: () => console.log("Kembali"),
  });
}

interface Supplier {
  id: string; 
  name: string; 
  email: string; 
  phone: string; 
  status: string; 
  products: number;
}

const initialSuppliersData: Supplier[] = [
  { id: "SUP-001", name: "Polymer Corp", email: "contact@polymer.com", phone: "+62 811-222-333", status: "Active", products: 12 },
  { id: "SUP-002", name: "Global Resin Ltd", email: "info@globalresin.io", phone: "+62 812-444-555", status: "Active", products: 8 },
  { id: "SUP-003", name: "Indo Plastic Jaya", email: "sales@indoplastic.co.id", phone: "+62 813-666-777", status: "Inactive", products: 0 },
];

export default function AdminSuppliers() {
  // Inisialisasi router secara aman
  const router = useRouter();
  
  // State Management
  const [suppliersList, setSuppliersList] = useState<Supplier[]>(initialSuppliersData);
  const [searchTerm, setSearchTerm] = useState("");
  const [confirmId, setConfirmId] = useState("");
  const [deleteOpen, setDeleteOpen] = useState(false);
  const [selectedSupplier, setSelectedSupplier] = useState<Supplier | null>(null);

  const filteredSuppliers = suppliersList.filter(s => 
    s.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    s.id.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const openDeleteDialog = (supplier: Supplier) => {
    setSelectedSupplier(supplier);
    setDeleteOpen(true);
    setConfirmId(""); 
  };

  const handleDelete = () => {
    if (!selectedSupplier) return;

    if (confirmId !== selectedSupplier.id) {
      toast({ 
        title: "ID tidak cocok", 
        description: "Silakan masukkan ID Supplier yang benar untuk mengonfirmasi.", 
        variant: "destructive" 
      });
      return;
    }

    // Simulasi penghapusan data
    setSuppliersList(prev => prev.filter(s => s.id !== selectedSupplier.id));
    setDeleteOpen(false);
    setSelectedSupplier(null);
    setConfirmId("");
    
    toast({ 
      title: "Berhasil Dihapus", 
      description: `Supplier ${selectedSupplier.name} telah dihapus dari sistem.` 
    });
  };

  return (
    <div className="flex flex-col h-full overflow-hidden">
      {/* Header Halaman */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between px-4 sm:px-6 py-3 sm:h-14 border-b border-border bg-card shrink-0 gap-2">
        <div>
          <h1 className="text-lg font-semibold text-foreground">Supplier Management</h1>
          <p className="text-xs text-muted-foreground">Kelola daftar pemasok bahan material Anda secara efisien.</p>
        </div>
        <Button 
          onClick={() => router.push("/admin/suppliers/new")}
          className="h-8 px-3 text-xs font-medium flex items-center gap-1.5 shadow-sm"
        >
          <Plus className="h-3.5 w-3.5" /> Add New Supplier
        </Button>
      </header>

      {/* Konten Utama */}
      <div className="p-4 sm:p-6 space-y-4 flex-1 overflow-y-auto">
        <div className="relative max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
          <Input 
            placeholder="Cari berdasarkan nama atau ID..." 
            className="pl-9 h-9 text-sm bg-card"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>

        <div className="rounded-lg border bg-card shadow-sm overflow-hidden">
          <Table>
            <TableHeader className="">
              <TableRow>
                <TableHead className="text-xs uppercase font-bold">Supplier Info</TableHead>
                <TableHead className="text-xs uppercase font-bold">Contact</TableHead>
                <TableHead className="text-xs uppercase font-bold text-center">Status</TableHead>
                <TableHead className="text-xs uppercase font-bold text-center">Products</TableHead>
                <TableHead className="text-right text-xs uppercase font-bold">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredSuppliers.length > 0 ? (
                filteredSuppliers.map((supplier) => (
                  <TableRow key={supplier.id} className="transition-colors">
                    <TableCell className="py-3">
                      <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-50 dark:bg-blue-900/20 rounded-md">
                          <Building2 className="h-4 w-4 text-blue-600" />
                        </div>
                        <div className="flex flex-col">
                          <span className="font-semibold text-sm">{supplier.name}</span>
                          <span className="text-[10px] text-muted-foreground font-mono">{supplier.id}</span>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3">
                      <div className="flex flex-col gap-1">
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Mail className="h-3 w-3" /> {supplier.email}
                        </div>
                        <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
                          <Phone className="h-3 w-3" /> {supplier.phone}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="py-3 text-center">
                      <Badge 
                        variant={supplier.status === "Active" ? "default" : "secondary"}
                        className={supplier.status === "Active" ? "bg-emerald-500/15 text-emerald-500" : "bg-muted text-muted-foreground"}
                      >
                        {supplier.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="py-3 text-center font-mono text-xs">
                      {supplier.products}
                    </TableCell>
                    <TableCell className="py-3 text-right">
                      <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                          <Button variant="ghost" className="h-8 w-8 p-0 rounded-full">
                            <MoreHorizontal className="h-4 w-4" />
                          </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="end" className="w-48">
                          <DropdownMenuLabel className="text-xs text-muted-foreground uppercase">Options</DropdownMenuLabel>
                          <DropdownMenuItem 
                            className="cursor-pointer text-sm"
                            onClick={() => router.push(`/admin/suppliers/edit/${supplier.id}`)}
                          >
                            <Edit className="mr-2 h-4 w-4" /> Edit Details
                          </DropdownMenuItem>
                          <DropdownMenuItem onClick={() => window.open(`/suppliers/${supplier.id}`, "_blank")} className="cursor-pointer text-sm text-blue-600">
                            <ExternalLink className="mr-2 h-4 w-4" /> View Catalog
                          </DropdownMenuItem>
                          <DropdownMenuSeparator />
                          <DropdownMenuItem 
                            onClick={() => openDeleteDialog(supplier)} 
                            className="text-red-500 focus:text-red-600 cursor-pointer text-sm"
                          >
                            <Trash2 className="mr-2 h-4 w-4" /> Delete Supplier
                          </DropdownMenuItem>
                        </DropdownMenuContent>
                      </DropdownMenu>
                    </TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={5} className="h-32 text-center text-muted-foreground italic">
                    <div className="flex flex-col items-center gap-2">
                      <Search className="h-8 w-8 opacity-10" />
                      <span>Tidak ada supplier yang ditemukan.</span>
                    </div>
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </div>

      {/* Dialog Konfirmasi Hapus */}
      <AlertDialog open={deleteOpen} onOpenChange={setDeleteOpen}>
        <AlertDialogContent className="max-w-[400px]">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-red-600 flex items-center gap-2">
              <Trash2 className="h-5 w-5" /> Delete Supplier
            </AlertDialogTitle>
            <AlertDialogDescription className="text-xs pt-2">
              Tindakan ini permanen. Seluruh data untuk <span className="font-bold text-foreground italic">"{selectedSupplier?.name}"</span> akan dihapus.
              <br /><br />
              Ketik ID Supplier <span className="font-mono font-bold text-red-600 bg-red-50 px-1 rounded">{selectedSupplier?.id}</span> untuk mengonfirmasi.
            </AlertDialogDescription>
          </AlertDialogHeader>
          
          <div className="py-2">
            <Input
              value={confirmId}
              onChange={(e) => setConfirmId(e.target.value)}
              placeholder={`Ketik ID di sini...`}
              className="font-mono text-sm"
              autoFocus
            />
          </div>

          <AlertDialogFooter className="mt-2">
            <AlertDialogCancel className="text-xs h-8" onClick={() => setSelectedSupplier(null)}>Batal</AlertDialogCancel>
            <AlertDialogAction
              className="bg-red-600 text-white hover:bg-red-700 text-xs h-8 border-none"
              onClick={handleDelete}
              disabled={confirmId !== selectedSupplier?.id}
            >
              Hapus Permanen
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}