"use client";

import React, { useState, useEffect, ReactNode, AnchorHTMLAttributes } from "react";
import { 
  ArrowLeft, 
  Save, 
  X, 
  Building2, 
  Mail, 
  Globe, 
  MapPin,
  Truck,
  Trash2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { 
  Select, 
  SelectContent, 
  SelectItem, 
  SelectTrigger, 
  SelectValue 
} from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { 
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

/**
 * Fallback untuk Link, Router, dan Params agar aman di preview
 */
interface LinkProps extends AnchorHTMLAttributes<HTMLAnchorElement> {
  href: string;
  children: ReactNode;
}

let Link: React.FC<LinkProps>;
let useRouter: any;
let useParams: any;

try {
  Link = require("next/link").default;
  useRouter = require("next/navigation").useRouter;
  useParams = require("next/navigation").useParams;
} catch (e) {
  Link = ({ href, children, ...props }: LinkProps) => <a href={href} {...props}>{children}</a>;
  useRouter = () => ({ push: (path: string) => console.log("Navigate to:", path) });
  useParams = () => ({ id: "1" });
}

export default function EditSupplier() {
  const router = useRouter();
  const params = useParams();
  const [loading, setLoading] = useState(false);
  const [supplierData, setSupplierData] = useState<any>(null);

  // Simulasi fetch data berdasarkan ID
  useEffect(() => {
    // Di aplikasi nyata, gunakan fetch(`/api/suppliers/${params.id}`)
    setSupplierData({
      id: params.id,
      name: "Polymer Corp Ltd",
      category: "raw",
      email: "contact@polymer.com",
      phone: "+62 811-222-333",
      website: "https://polymer-corp.com",
      address: "Kawasan Industri Jababeka No. 45, Cikarang",
      status: "active"
    });
  }, [params.id]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      router.push("/admin/suppliers");
    }, 1000);
  };

  if (!supplierData) return <div className="p-10 text-center">Loading supplier data...</div>;

  return (
    <div className="flex-1 flex flex-col overflow-hidden overflow-y-auto">
      <header className="flex items-center justify-between px-4 sm:px-6 h-14 border-b border-border bg-card shrink-0">
        <div className="flex items-center gap-4">
          <button onClick={() => router.push("/admin/suppliers")} className="text-muted-foreground hover:text-foreground transition-colors">
            <ArrowLeft className="h-4 w-4" />
          </button>
          <div>
            <h1 className="text-text-base font-semibold text-foreground">Edit Supplier</h1>
            <p className="text-mtext-[10px] text-muted-foreground">ID: {params.id} — Perbarui informasi mitra Anda.</p>
          </div>
        </div>
        
        <AlertDialog>
          <AlertDialogTrigger asChild>
            <Button variant="destructive" size="sm" className="gap-2">
              <Trash2 className="h-4 w-4" /> Delete
            </Button>
          </AlertDialogTrigger>
          <AlertDialogContent>
            <AlertDialogHeader>
              <AlertDialogTitle>Hapus Supplier?</AlertDialogTitle>
              <AlertDialogDescription>
                Tindakan ini tidak dapat dibatalkan. Menghapus supplier akan berdampak pada relasi produk yang terkait.
              </AlertDialogDescription>
            </AlertDialogHeader>
            <AlertDialogFooter>
              <AlertDialogCancel>Cancel</AlertDialogCancel>
              <AlertDialogAction className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
                Confirm Delete
              </AlertDialogAction>
            </AlertDialogFooter>
          </AlertDialogContent>
        </AlertDialog>
      </header>

        <div className="p-4 sm:p-6 space-y-4">
            <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="md:col-span-2 space-y-6">
                <Card>
                    <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                        <Building2 className="h-5 w-5 text-blue-500" />
                        Informasi Perusahaan
                    </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                    <div className="grid gap-2">
                        <Label htmlFor="name">Nama Supplier</Label>
                        <Input id="name" defaultValue={supplierData.name} required />
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div className="grid gap-2">
                        <Label htmlFor="category">Kategori Utama</Label>
                        <Select defaultValue={supplierData.category}>
                            <SelectTrigger>
                            <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                            <SelectItem value="raw">Raw Material</SelectItem>
                            <SelectItem value="chem">Chemicals</SelectItem>
                            <SelectItem value="add">Additives</SelectItem>
                            <SelectItem value="pack">Packaging</SelectItem>
                            </SelectContent>
                        </Select>
                        </div>
                        <div className="grid gap-2">
                        <Label htmlFor="website">Website</Label>
                        <div className="relative">
                            <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                            <Input id="website" className="pl-9" defaultValue={supplierData.website} />
                        </div>
                        </div>
                    </div>

                    <div className="grid gap-2">
                        <Label htmlFor="address">Alamat Lengkap</Label>
                        <div className="relative">
                        <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                        <Textarea id="address" className="pl-9 min-h-[100px]" defaultValue={supplierData.address} />
                        </div>
                    </div>
                    </CardContent>
                </Card>

                <Card>
                    <CardHeader>
                    <CardTitle className="text-lg flex items-center gap-2">
                        <Mail className="h-5 w-5 text-emerald-500" />
                        Kontak & Komunikasi
                    </CardTitle>
                    </CardHeader>
                    <CardContent className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="grid gap-2">
                        <Label htmlFor="email">Email Bisnis</Label>
                        <Input id="email" type="email" defaultValue={supplierData.email} required />
                    </div>
                    <div className="grid gap-2">
                        <Label htmlFor="phone">Nomor Telepon/WhatsApp</Label>
                        <Input id="phone" defaultValue={supplierData.phone} required />
                    </div>
                    </CardContent>
                </Card>
                </div>

                <div className="space-y-6">
                <Card>
                    <CardHeader>
                    <CardTitle className="text-base">Status & Logistik</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                    <div className="grid gap-2">
                        <Label htmlFor="status">Status Kemitraan</Label>
                        <Select defaultValue={supplierData.status}>
                        <SelectTrigger>
                            <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="active">Active</SelectItem>
                            <SelectItem value="inactive">Inactive</SelectItem>
                            <SelectItem value="on-review">On Review</SelectItem>
                        </SelectContent>
                        </Select>
                    </div>
                    <div className="p-4 bg-amber-50 dark:bg-amber-900/20 rounded-lg border border-amber-100 dark:border-amber-800">
                        <div className="flex items-center gap-2 mb-2 text-amber-700 dark:text-amber-300">
                        <Truck className="h-4 w-4" />
                        <span className="text-xs font-semibold uppercase tracking-wider">Pemberitahuan</span>
                        </div>
                        <p className="text-xs text-amber-600/80 dark:text-amber-400/80">
                        Perubahan pada email atau nomor telepon akan memengaruhi cara notifikasi pesanan dikirimkan.
                        </p>
                    </div>
                    </CardContent>
                </Card>

                <div className="flex flex-col gap-3">
                    <Button type="submit" className="w-full gap-2" disabled={loading}>
                    <Save className="h-4 w-4" /> {loading ? "Updating..." : "Update Supplier"}
                    </Button>
                    <Link href="/admin/suppliers" className="w-full">
                    <Button type="button" variant="ghost" className="w-full gap-2">
                        <X className="h-4 w-4" /> Cancel
                    </Button>
                    </Link>
                </div>
                </div>
            </form>
        </div>
      
    </div>
  );
}