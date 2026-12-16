import type { Metadata } from 'next';
import { Inter, Plus_Jakarta_Sans } from 'next/font/google';
import { AuthProvider } from '@/components/AuthProvider';
import { ReduxProvider } from '@/components/ReduxProvider';
import { QueryProvider } from '@/lib/api/query-client';
import { ThemeProvider } from '@/components/ThemeProvider';
import { BrandThemeProvider } from '@/components/BrandThemeProvider';
import { Toaster } from '@/components/ui/sonner';
import { TooltipProvider } from '@/components/ui/tooltip';
import { APP_NAME } from '@/constants/app.constants';
import './globals.css';

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: '--font-plus-jakarta-sans',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

const inter = Inter({
  variable: '--font-inter',
  subsets: ['latin'],
  weight: ['400', '500', '600', '700'],
});

export const metadata: Metadata = {
  title: APP_NAME,
  description: 'Multi-tenant ticketing and status-tracking SaaS',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={`${plusJakartaSans.variable} ${inter.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <ReduxProvider>
            <QueryProvider>
              <BrandThemeProvider>
                <TooltipProvider>
                  <AuthProvider>{children}</AuthProvider>
                  <Toaster />
                </TooltipProvider>
              </BrandThemeProvider>
            </QueryProvider>
          </ReduxProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
