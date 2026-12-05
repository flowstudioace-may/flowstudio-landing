import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FLOW STUDIO 견적",
  description: "몇 가지 질문에 답하면 FLOW STUDIO 견적서를 바로 받을 수 있어요.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="ko" className="h-full antialiased">
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
