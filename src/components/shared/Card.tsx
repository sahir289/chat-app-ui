"use client";

import React from "react";

interface CardProps {
  children: React.ReactNode;
  className?: string;
  hover?: boolean;
  onClick?: () => void;
}

export const Card: React.FC<CardProps> = ({ 
  children, 
  className = "", 
  hover = false,
  onClick 
}) => {
  return (
    <div
      onClick={onClick}
      className={`rounded-2xl border border-slate-100 bg-white p-6 shadow-sm ${
        hover ? "transition-all duration-300 hover:shadow-lg hover:-translate-y-1 cursor-pointer" : ""
      } ${className}`}
    >
      {children}
    </div>
  );
};