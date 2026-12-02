import type { Metadata } from "next";
import { BbytoProvider } from "@/lib/bbyto-context";
import { Footer, Navbar } from "@/components/Navbar";
import "./globals.css";

export const metadata: Metadata = {
  title: "Byto Academy | Big ideas start with understanding",
  description:
    "Learn to code, design for people, and build things that help—with Byto by your side. Practical coding and Human–Computer Interaction (HCI) lessons for young minds.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      dir="ltr"
      className="h-full antialiased"
      suppressHydrationWarning
    >
      <body suppressHydrationWarning className="flex min-h-screen flex-col">
        <BbytoProvider>
          <Navbar />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
        </BbytoProvider>
      </body>
    </html>
  );
}
