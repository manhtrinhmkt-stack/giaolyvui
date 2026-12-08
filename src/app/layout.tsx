import type { Metadata } from "next";
import { Baloo_2, Nunito } from "next/font/google";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin", "vietnamese"],
  weight: ["500", "600", "700", "800", "900"],
  variable: "--font-nunito",
});

const baloo = Baloo_2({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700", "800"],
  variable: "--font-baloo",
});

export const metadata: Metadata = {
  title: "Giáo Lý Vui! — Trò Chơi Trắc Nghiệm Thiếu Nhi",
  description:
    "Hệ thống trò chơi trắc nghiệm Giáo Lý trực tiếp theo mã phòng dành cho Thiếu Nhi Thánh Thể.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="vi" className={`${nunito.variable} ${baloo.variable}`}>
      <body className="font-sans antialiased min-h-screen bg-[#FFFDF7] text-slate-800 selection:bg-amber-200 selection:text-slate-900">
        {children}
      </body>
    </html>
  );
}
