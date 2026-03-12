import React, { createContext, useContext, useState, useCallback } from "react";
import { Material } from "@/data/materials";
import { useAuth } from "@/context/AuthContext";

interface ComparisonContextType {
  selectedMaterials: Material[];
  addMaterial: (material: Material) => void;
  removeMaterial: (id: string) => void;
  clearAll: () => void;
  isSelected: (id: string) => boolean;
}

const ComparisonContext = createContext<ComparisonContextType | undefined>(undefined);

export const ComparisonProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [selectedMaterials, setSelectedMaterials] = useState<Material[]>([]);
  const { isLoggedIn, userRole } = useAuth();

  const maxMaterials = !isLoggedIn ? 2 : userRole === "member" ? 4 : 99;

  const addMaterial = useCallback((material: Material) => {
    setSelectedMaterials((prev) => {
      if (prev.find((m) => m.id === material.id)) return prev;
      if (prev.length >= maxMaterials) return prev;
      return [...prev, material];
    });
  }, [maxMaterials]);

  const removeMaterial = useCallback((id: string) => {
    setSelectedMaterials((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const clearAll = useCallback(() => setSelectedMaterials([]), []);

  const isSelected = useCallback(
    (id: string) => selectedMaterials.some((m) => m.id === id),
    [selectedMaterials]
  );

  return (
    <ComparisonContext.Provider value={{ selectedMaterials, addMaterial, removeMaterial, clearAll, isSelected }}>
      {children}
    </ComparisonContext.Provider>
  );
};

export const useComparison = () => {
  const ctx = useContext(ComparisonContext);
  if (!ctx) throw new Error("useComparison must be used within ComparisonProvider");
  return ctx;
};
