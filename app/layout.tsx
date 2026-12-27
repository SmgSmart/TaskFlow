import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "TaskFlow",
  description:
    "Organize your lists and tasks securely across devices with TaskFlow.",
  icons: {
    icon: "/favicon.svg",
  },
};

const themeInitScript = `
(function() {
  try {
    var saved = localStorage.getItem('taskflow-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (saved === 'dark' || (!saved && prefersDark)) {
      document.documentElement.classList.add('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen bg-white text-apple-label antialiased selection:bg-apple-blue/15 selection:text-apple-label dark:bg-black dark:text-[#F5F5F7]">
        {children}
      </body>
    </html>
  );
}
