"use client";

import { useFavorites } from "@/context/FavoritesContext";
import { useComparison } from "@/context/ComparisonContext";
import Link from "next/link";
import { Heart, Plus, Check, Trash2, ArrowRight } from "lucide-react";
import { motion } from "framer-motion";
import { toast } from "@/hooks/use-toast";

const Favorites = () => {
  const { favorites, removeFavorite } = useFavorites();
  const { addMaterial, isSelected } = useComparison();

  const handleAddToCompare = (material: typeof favorites[0]) => {
    addMaterial(material);
    toast({ title: "Added to comparison", description: `${material.designation} added to tray.` });
  };

  return (
    <div className="min-h-screen">
      <div className="section-container py-8">
        <div className="flex items-center gap-2 text-sm text-muted-foreground mb-6">
          <Link href="/" className="hover:text-foreground">Home</Link>
          <span>/</span>
          <span className="text-foreground font-medium">Saved Materials</span>
        </div>

        <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}>
          <h1 className="text-3xl font-bold text-brand-navy mb-1">Saved Materials</h1>
          <p className="text-muted-foreground mb-8">
            {favorites.length > 0
              ? `You have ${favorites.length} bookmarked material${favorites.length > 1 ? "s" : ""}.`
              : "Your bookmarks will appear here."}
          </p>
        </motion.div>

        {favorites.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="card-surface p-16 text-center"
          >
            <Heart className="h-12 w-12 text-muted-foreground/30 mx-auto mb-4" />
            <h3 className="text-lg font-semibold text-brand-navy mb-2">No saved materials yet</h3>
            <p className="text-muted-foreground mb-6">
              Browse the catalog and click the heart icon to save materials for quick access.
            </p>
            <Link href="/catalog" className="btn-primary">
              Browse Catalog <ArrowRight className="h-4 w-4" />
            </Link>
          </motion.div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {favorites.map((m, i) => {
              const inComparison = isSelected(m.id);
              return (
                <motion.div
                  key={m.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                  className="card-surface-hover p-5 flex flex-col"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div>
                      <span className="text-xs text-primary font-medium">{m.manufacturer}</span>
                      <h3 className="font-semibold text-brand-navy leading-tight">
                        <Link href={`/material/${m.id}`} className="hover:text-primary transition-colors">
                          {m.designation}
                        </Link>
                      </h3>
                    </div>
                    <span className="tag text-[10px]">{m.category}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-x-4 gap-y-1 text-sm mb-4 flex-1">
                    <span className="text-muted-foreground">Density</span>
                    <span className="font-mono text-right">{m.density.toFixed(2)} g/cm³</span>
                    <span className="text-muted-foreground">Tensile</span>
                    <span className="font-mono text-right">{m.tensileStrength} MPa</span>
                    <span className="text-muted-foreground">Cost</span>
                    <span className="font-mono text-right text-xs">{m.costRange}</span>
                  </div>

                  <div className="flex items-center gap-2 mt-auto pt-3 border-t border-border">
                    <button
                      onClick={() => handleAddToCompare(m)}
                      disabled={inComparison}
                      className={`btn-outline text-xs flex-1 justify-center ${
                        inComparison ? "opacity-50 cursor-default" : ""
                      }`}
                    >
                      {inComparison ? (
                        <><Check className="h-3.5 w-3.5" /> In Tray</>
                      ) : (
                        <><Plus className="h-3.5 w-3.5" /> Compare</>
                      )}
                    </button>
                    <button
                      onClick={() => {
                        removeFavorite(m.id);
                        toast({ title: "Removed", description: `${m.designation} removed from favorites.` });
                      }}
                      className="btn-outline text-xs text-destructive hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </motion.div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;
