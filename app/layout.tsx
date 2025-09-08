export const metadata = {
  title: "CANONIER — Agenda inteligente + IA para estudios contables",
  description: "SaaS contable con vencimientos, clientes, alertas e IA",
  icons: { icon: "/favicon.svg" },
};

import "./globals.css";
import React from "react";

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body>{children}</body>
    </html>
  );
}
