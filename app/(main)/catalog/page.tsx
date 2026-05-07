"use client";

import { useState, useMemo, useEffect, Suspense } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Search, X, Plus, Check, SlidersHorizontal, Lock, Filter } from "lucide-react";
import { materials } from "@/data/materials";
import { useComparison } from "@/context/ComparisonContext";
import { useAuth } from "@/context/AuthContext";
import { motion, AnimatePresence } from "framer-motion";
import { Skeleton } from "@/components/ui/skeleton";

const categories = ["All", "Polypropylene (PP)", "ABS", "Polyamide (Nylon)", "Polycarbonate (PC)", "Bio-plastics", "Polyphenylene Sulfide", "PEEK"];

const GUEST_LIMIT = 50;

const manufacturers = ["All Manufacturers", ...Array.from(new Set(materials.map((m) => m.manufacturer)))];

const CatalogContent = () => {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [search, setSearch] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [densityRange] = useState<[number, number]>([0.5, 2.0]);
  const [showFilters, setShowFilters] = useState(false);
  const [manufacturerFilter, setManufacturerFilter] = useState("All Manufacturers");
  const [isLoading, setIsLoading] = useState(false);
  const { addMaterial, removeMaterial, isSelected } = useComparison();
  const { isLoggedIn, userRole } = useAuth();

  // Auto-filter from URL query params
  useEffect(() => {
    const supplierParam = searchParams.get("manufacturer") || searchParams.get("supplier");
      const categoryParam = searchParams.get("category");

    if (categoryParam) {
      setSelectedCategory(categoryParam);
    }
    
    if (supplierParam) {
      setIsLoading(true);
      setManufacturerFilter(supplierParam);
      setSelectedCategory("All");
      setSearch("");
      const timer = setTimeout(() => setIsLoading(false), 600);
      return () => clearTimeout(timer);
    }
  }, [searchParams]);

  const clearManufacturerFilter = () => {
    setManufacturerFilter("All Manufacturers");
  };

  const handleManufacturerChange = (val: string) => {
    setManufacturerFilter(val);
  };

  const isAdmin = isLoggedIn && userRole === "admin";

  const filtered = useMemo(() => {
    return materials.filter((m) => {
      // Draft protection: only show Published to non-admins
      if (!isAdmin && m.status !== "Published") return false;

      const matchesSearch =
        !search ||
        m.designation.toLowerCase().includes(search.toLowerCase()) ||
        m.manufacturer.toLowerCase().includes(search.toLowerCase()) ||
        m.category.toLowerCase().includes(search.toLowerCase());
      const matchesCategory =
        selectedCategory === "All" || m.familyCategory === selectedCategory;
      const matchesDensity =
        m.density >= densityRange[0] && m.density <= densityRange[1];
      const matchesManufacturer =
        manufacturerFilter === "All Manufacturers" || m.manufacturer === manufacturerFilter;
      return matchesSearch && matchesCategory && matchesDensity && matchesManufacturer;
    });
  }, [search, selectedCategory, densityRange, manufacturerFilter, isAdmin]);

  const displayedMaterials = isLoggedIn ? filtered : filtered.slice(0, GUEST_LIMIT);
  const hasMore = !isLoggedIn && filtered.length > GUEST_LIMIT;
  const hasActiveSupplierFilter = manufacturerFilter !== "All Manufacturers";

  return (
    <div className="min-h-screen">
      <div className="section-container py-8">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-bold text-brand-navy">Material Catalog</h1>
            <p className="text-muted-foreground mt-1">
              Showing {displayedMaterials.length}{!isLoggedIn && filtered.length > GUEST_LIMIT ? ` of ${filtered.length}` : ""} results
              {selectedCategory !== "All" && (
                <> for &quot;<span className="font-medium text-foreground">{selectedCategory}</span>&quot;</>
              )}
            </p>
          </div>
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="btn-outline text-sm md:hidden"
          >
            <SlidersHorizontal className="h-4 w-4" /> Filters
          </button>
        </div>

        {/* Active supplier filter chip */}
        <AnimatePresence>
          {hasActiveSupplierFilter && (
            <motion.div
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mb-4 flex items-center gap-2"
            >
              <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20 text-sm">
                <Filter className="h-3.5 w-3.5 text-primary" />
                <span className="text-foreground">Filtering by: <span className="font-semibold text-primary">{manufacturerFilter}</span></span>
                <button
                  onClick={clearManufacturerFilter}
                  className="ml-1 p-0.5 rounded-full hover:bg-primary/20 transition-colors"
                >
                  <X className="h-3.5 w-3.5 text-primary" />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <div className="flex gap-6">
          {/* Sidebar filters */}
          <aside className={`${showFilters ? "block" : "hidden"} md:block w-full md:w-64 shrink-0`}>
            <div className="card-surface p-5 sticky top-20 space-y-6">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-sm text-brand-navy">Filters</h3>
                <button
                  onClick={() => {
                    setSelectedCategory("All");
                    clearManufacturerFilter();
                  }}
                  className="text-xs text-primary hover:underline"
                >
                  Reset All
                </button>
              </div>

              {/* Search */}
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search materials..."
                  className="w-full bg-muted/50 border border-border rounded-lg pl-10 pr-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
              </div>

              {/* Manufacturer filter */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Manufacturer</h4>
                <select
                  value={manufacturerFilter}
                  onChange={(e) => handleManufacturerChange(e.target.value)}
                  className="w-full bg-muted/50 border border-border rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                >
                  {manufacturers.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>

              {/* Categories */}
              <div>
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-3">Material Categories</h4>
                <div className="space-y-1">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => {
                        setSelectedCategory(cat);

                        const params = new URLSearchParams(searchParams.toString());

                        if (cat === "All") {
                          params.delete("category");
                        } else {
                          params.set("category", cat);
                        }

                        router.push(`/catalog?${params.toString()}`);
                      }}
                      className={`w-full text-left px-3 py-2 rounded-md text-sm transition-colors ${
                        selectedCategory === cat
                          ? "bg-primary/10 text-primary font-medium"
                          : "text-muted-foreground hover:bg-muted"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              {/* Active filters */}
              {(selectedCategory !== "All" || hasActiveSupplierFilter) && (
                <div className="flex flex-wrap gap-2">
                  {selectedCategory !== "All" && (
                    <span className="tag-primary flex items-center gap-1">
                      {selectedCategory}
                      <button onClick={() => setSelectedCategory("All")}>
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  )}
                  {hasActiveSupplierFilter && (
                    <span className="tag-primary flex items-center gap-1">
                      {manufacturerFilter}
                      <button onClick={clearManufacturerFilter}>
                        <X className="h-3 w-3" />
                      </button>
                    </span>
                  )}
                </div>
              )}
            </div>
          </aside>

          {/* Table */}
          <div className="flex-1 min-w-0">
            {isLoading ? (
              <div className="card-surface p-6 space-y-4">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="flex gap-4 items-center">
                    <Skeleton className="h-6 w-6 rounded" />
                    <Skeleton className="h-4 flex-1" />
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-4 w-16" />
                    <Skeleton className="h-4 w-16" />
                  </div>
                ))}
              </div>
            ) : (
              <div className="card-surface overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th className="w-10"></th>
                        <th>Designation</th>
                        <th>Manufacturer</th>
                        <th>Category</th>
                        <th>Density (g/cm³)</th>
                        <th>Tensile (MPa)</th>
                        <th></th>
                      </tr>
                    </thead>
                    <tbody>
                      {displayedMaterials.map((m, i) => {
                        const selected = isSelected(m.id);
                        return (
                          <motion.tr
                            key={m.id}
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            transition={{ delay: i * 0.03 }}
                            className={selected ? "!bg-primary/5" : ""}
                          >
                            <td>
                              <button
                                onClick={() => selected ? removeMaterial(m.id) : addMaterial(m)}
                                className={`w-6 h-6 rounded border flex items-center justify-center transition-colors ${
                                  selected
                                    ? "bg-primary border-primary text-primary-foreground"
                                    : "border-border hover:border-primary/50"
                                }`}
                              >
                                {selected ? <Check className="h-3.5 w-3.5" /> : <Plus className="h-3.5 w-3.5 text-muted-foreground" />}
                              </button>
                            </td>
                            <td>
                              <Link href={`/material/${m.id}`} className="font-medium text-primary hover:underline">
                                {m.designation}
                              </Link>
                            </td>
                            <td className="text-muted-foreground">{m.manufacturer}</td>
                            <td>
                              <span className="tag">{m.category}</span>
                            </td>
                            <td className="font-mono text-sm">{m.density.toFixed(2)}</td>
                            <td className="font-mono text-sm">{m.tensileStrength}</td>
                            <td>
                              <Link href={`/material/${m.id}`} className="text-xs text-primary hover:underline">
                                View
                              </Link>
                            </td>
                          </motion.tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
                {filtered.length === 0 && (
                  <div className="p-12 text-center text-muted-foreground">
                    No materials found matching your criteria.
                  </div>
                )}
              </div>
            )}

            {/* Guest limit banner */}
            {hasMore && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="mt-6 card-surface p-6 text-center border-primary/30"
              >
                <Lock className="h-8 w-8 text-primary mx-auto mb-3" />
                <h3 className="font-semibold text-brand-navy mb-1">Login to see 12k+ more materials</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  You&apos;re viewing a limited preview. Sign in to access our full catalog of {filtered.length}+ engineering plastics.
                </p>
                <Link href="/login" className="btn-primary text-sm">
                  Sign In to Unlock
                </Link>
              </motion.div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

const Catalog = () => {
  return (
    <Suspense fallback={<div className="p-12 text-center text-muted-foreground">Loading catalog...</div>}>
      <CatalogContent />
    </Suspense>
  );
};

export default Catalog;
