import React, { createContext, useContext, useState, useCallback } from "react";
import { Material } from "@/data/materials";

interface FavoritesContextType {
  favorites: Material[];
  addFavorite: (material: Material) => void;
  removeFavorite: (id: string) => void;
  isFavorite: (id: string) => boolean;
  toggleFavorite: (material: Material) => void;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [favorites, setFavorites] = useState<Material[]>([]);

  const addFavorite = useCallback((material: Material) => {
    setFavorites((prev) => {
      if (prev.find((m) => m.id === material.id)) return prev;
      return [...prev, material];
    });
  }, []);

  const removeFavorite = useCallback((id: string) => {
    setFavorites((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const isFavorite = useCallback(
    (id: string) => favorites.some((m) => m.id === id),
    [favorites]
  );

  const toggleFavorite = useCallback((material: Material) => {
    setFavorites((prev) =>
      prev.find((m) => m.id === material.id)
        ? prev.filter((m) => m.id !== material.id)
        : [...prev, material]
    );
  }, []);

  return (
    <FavoritesContext.Provider value={{ favorites, addFavorite, removeFavorite, isFavorite, toggleFavorite }}>
      {children}
    </FavoritesContext.Provider>
  );
};

export const useFavorites = () => {
  const ctx = useContext(FavoritesContext);
  if (!ctx) throw new Error("useFavorites must be used within FavoritesProvider");
  return ctx;
};
