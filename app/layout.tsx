import type { Metadata } from "next";
import { IBM_Plex_Mono, Nunito } from "next/font/google";
import { BytoProvider } from "@/lib/byto-context";
import { Footer, Navbar } from "@/components/Navbar";
import "./globals.css";

const nunito = Nunito({
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  variable: "--font-nunito",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-ibm-mono",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Byto Academy | Big ideas start with understanding",
  description:
    "Learn to code, design for people, and build things that help, with Byto by your side. Practical coding and Human-Computer Interaction (HCI) lessons for young minds.",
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
      className={`${nunito.variable} ${plexMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body suppressHydrationWarning className="flex min-h-screen flex-col">
        <BytoProvider>
          <Navbar />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <Footer />
        </BytoProvider>
      </body>
    </html>
  );
}
