"use client";

import React, { useState, ReactNode, AnchorHTMLAttributes } from "react";
import { 
  ArrowLeft, 
  Save, 
  X, 
  Building2, 
  Mail, 
  Globe, 
  MapPin,
  Truck,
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
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";

/**
 * Fallback untuk Link dan Router agar aman di preview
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
  useRouter = () => ({ push: (path: string) => console.log("Navigate to:", path) });
}

export default function NewSupplier() {
  const router = useRouter();
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    // Simulasi API call
    setTimeout(() => {
      setLoading(false);
      router.push("/admin/suppliers");
    }, 1000);
  };

  return (
    <div className="flex-1 flex flex-col overflow-hidden overflow-y-auto">
      <header className="flex items-center px-4 sm:px-6 h-14 border-b border-border bg-card shrink-0">
          <button onClick={() => router.push("/admin/suppliers")} className="text-muted-foreground hover:text-foreground transition-colors">
              <ArrowLeft className="h-4 w-4" />
          </button>
        <div className="ml-3">
          <h1 className="text-text-base font-semibold text-foreground">Add New Supplier</h1>
          <p className="text-[10px] text-muted-foreground">Daftarkan mitra pemasok baru ke dalam sistem.</p>
        </div>
      </header>

      <div className="p-4 sm:p-6 space-y-4">
        <form onSubmit={handleSubmit} className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6 mb-4">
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
                  <Input id="name" placeholder="Contoh: PT. Maju Jaya Polymer" required />
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="grid gap-2">
                    <Label htmlFor="category">Kategori Utama</Label>
                    <Select required>
                      <SelectTrigger>
                        <SelectValue placeholder="Pilih Kategori" />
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
                    <Label htmlFor="website">Website (Opsional)</Label>
                    <div className="relative">
                      <Globe className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input id="website" className="pl-9" placeholder="https://..." />
                    </div>
                  </div>
                </div>

                <div className="grid gap-2">
                  <Label htmlFor="address">Alamat Lengkap</Label>
                  <div className="relative">
                    <MapPin className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                    <Textarea id="address" className="pl-9 min-h-[100px]" placeholder="Jl. Raya Industri No. 123..." />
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
                  <Input id="email" type="email" placeholder="sales@supplier.com" required />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="phone">Nomor Telepon/WhatsApp</Label>
                  <Input id="phone" placeholder="+62 8..." required />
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
                  <Select defaultValue="active">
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
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-100 dark:border-blue-800">
                  <div className="flex items-center gap-2 mb-2 text-blue-700 dark:text-blue-300">
                    <Truck className="h-4 w-4" />
                    <span className="text-xs font-semibold uppercase tracking-wider">Logistik</span>
                  </div>
                  <p className="text-xs text-blue-600/80 dark:text-blue-400/80">
                    Pastikan data kontak benar untuk mempermudah koordinasi pengiriman barang.
                  </p>
                </div>
              </CardContent>
            </Card>

            <div className="flex flex-col gap-3">
              <Button type="submit" className="w-full gap-2" disabled={loading}>
                <Save className="h-4 w-4" /> {loading ? "Saving..." : "Save Supplier"}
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