import type { Metadata } from "next";
import "./globals.css";
import { Providers } from "./providers";
import Header from "@/components/layout/Header";
import LayoutClient from "@/components/layout/LayoutClient";

export const metadata: Metadata = {
  title: "GameStats - ゲーム統計＆ソーシャルプラットフォーム",
  description: "Steamのゲーム同接数、統計情報を検索し、ゲームの推薦を共有できるソーシャルプラットフォーム",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja">
      <body className="font-sans antialiased">
        <Providers>
          <div className="min-h-screen flex flex-col">
            <Header />
            <main className="flex-1">
              {children}
            </main>
            <LayoutClient />
          </div>
        </Providers>
      </body>
    </html>
  );
}
