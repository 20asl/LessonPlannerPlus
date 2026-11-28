import type { Metadata } from "next";
import Link from "next/link";
import "./globals.css";

export const metadata: Metadata = {
  title: "Lesson Planner+",
  description: "Year 6 English planning built on the National Curriculum for England.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-GB">
      <body>
        <header className="topbar">
          <div className="topbar-inner">
            <Link href="/" className="brand">
              Lesson Planner<span>+</span>
            </Link>
            <nav>
              <Link href="/">Units</Link>
              <Link href="/units/new">New unit</Link>
              <Link href="/coverage">Coverage</Link>
              <Link href="/profile">My class</Link>
            </nav>
          </div>
        </header>
        <main>{children}</main>
      </body>
    </html>
  );
}
