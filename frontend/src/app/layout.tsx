import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Image Translator — 图片翻译工具",
  description: "识别图片文字、自动翻译、保持原始排版",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="zh-CN">
      <body>{children}</body>
    </html>
  );
}
