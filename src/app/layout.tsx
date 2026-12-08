import type { Metadata } from "next";
import { Baloo_2, Be_Vietnam_Pro } from "next/font/google";
import "./globals.css";

const beVietnam = Be_Vietnam_Pro({
  subsets: ["latin", "vietnamese"],
  weight: ["400", "500", "600", "700", "800"],
  variable: "--font-be-vietnam",
});

const baloo = Baloo_2({
  subsets: ["latin", "vietnamese"],
  weight: ["600", "700", "800"],
  variable: "--font-baloo",
});

export const metadata: Metadata = {
  title: "Giáo Lý Vui! — Đố Vui Trực Tuyến",
  description:
    "Sản phẩm thuộc Xứ Đoàn Giêrônimô - Giáo Xứ Tân Thành. Hệ thống trò chơi trắc nghiệm Giáo Lý trực tuyến.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="vi"
      className={`${beVietnam.variable} ${baloo.variable}`}
    >
      <body className="font-sans antialiased min-h-screen bg-[#FFFDF7] text-slate-800 selection:bg-amber-200 selection:text-slate-900">
        {children}
      </body>
    </html>
  );
}
