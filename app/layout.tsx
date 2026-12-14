import type { Metadata } from 'next';
import { Archivo } from 'next/font/google';
import './globals.css';
import { portfolioCopy } from '@/data/portfolio';
import { PortfolioShell } from '@/components/portfolio-shell';
import { CircuitBackdrop } from '@/components/circuit-backdrop';
import { ThemeProvider } from '@/components/theme-provider';
import { THEME_INIT_SCRIPT } from '@/lib/theme';

// Variable weight + width: the width axis slightly widens display type (see .w-display in globals.css).
const archivo = Archivo({
  subsets: ['latin'],
  axes: ['wdth'],
  variable: '--font-archivo',
  display: 'swap'
});

export const metadata: Metadata = {
  title: 'Melchizedek Joshua Lozano | Portfolio',
  description: 'Professional portfolio for Melchizedek Joshua Lozano built with Next.js and Tailwind CSS.'
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={archivo.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body>
        <CircuitBackdrop />
        <ThemeProvider>
          <PortfolioShell copy={portfolioCopy}>{children}</PortfolioShell>
        </ThemeProvider>
      </body>
    </html>
  );
}
