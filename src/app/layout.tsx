import type { Metadata } from 'next';
import { Silkscreen, Plus_Jakarta_Sans, JetBrains_Mono } from 'next/font/google';
import './globals.css';

const pixelFont = Silkscreen({
  weight: ['400', '700'],
  variable: '--font-pixel',
  subsets: ['latin'],
});

const sansFont = Plus_Jakarta_Sans({
  variable: '--font-sans',
  subsets: ['latin'],
});

const monoFont = JetBrains_Mono({
  variable: '--font-mono',
  subsets: ['latin'],
});

export const metadata: Metadata = {
  title: 'Summit 29 • The AI Engineering Mountain Expedition',
  description:
    'Classic pixel-art mountain expedition RPG for mastering cold Python, SQL, Systems, and AI Engineering from Dec 2026 to Sep 2029.',
  robots: {
    index: false,
    follow: false,
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${pixelFont.variable} ${sansFont.variable} ${monoFont.variable} h-full antialiased`}
    >
      <body className="min-h-full">{children}</body>
    </html>
  );
}
