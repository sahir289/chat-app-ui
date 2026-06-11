"use client";

import React, { createContext, useContext, useState, useCallback, useMemo, ReactNode } from "react";

interface UpgradeModalContextType {
  isOpen: boolean;
  openModal: () => void;
  closeModal: () => void;
}

const defaultContext: UpgradeModalContextType = {
  isOpen: false,
  openModal: () => {},
  closeModal: () => {},
};

const UpgradeModalContext = createContext<UpgradeModalContextType>(defaultContext);

export function UpgradeModalProvider({ children }: { children: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  const openModal = useCallback(() => setIsOpen(true), []);
  const closeModal = useCallback(() => setIsOpen(false), []);

  const contextValue = useMemo(
    () => ({ isOpen, openModal, closeModal }),
    [isOpen, openModal, closeModal]
  );

  return (
    <UpgradeModalContext.Provider value={contextValue}>
      {children}
    </UpgradeModalContext.Provider>
  );
}

export function useUpgradeModal() {
  return useContext(UpgradeModalContext);
}

