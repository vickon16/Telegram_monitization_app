import React from "react";
import RTQProvider from "./rtq-provider";
import { Toaster as Sonner } from "@/components/ui/sonner";

interface Props {
  children: React.ReactNode;
}

const Provider = ({ children }: Props) => {
  return (
    <RTQProvider>
      <Sonner />
      {children}
    </RTQProvider>
  );
};

export default Provider;
