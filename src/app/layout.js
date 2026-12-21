import { DM_Sans, Inter } from 'next/font/google';
import './globals.css';
import { MotionProvider } from '@/components/motion/MotionPrimitives';
import { AuthProvider } from '@/context/AuthContext';
import { LanguageProvider } from '@/context/LanguageContext';
import { ToastProvider } from '@/context/ToastContext';

const dmSans = DM_Sans({
  subsets: ['latin'],
  variable: '--font-dm-sans',
  display: 'swap',
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
  display: 'swap',
});

export const metadata = {
  title: 'ExportMate AI — AI-Powered Export Operations',
  description:
    'Enterprise SaaS platform for export trade documentation, OCR & AI extraction, cross-document validation, compliance intelligence, and workflow automation.',
  alternates: {
    canonical: '/',
    languages: {
      en: '/en',
      es: '/es',
      fr: '/fr',
      de: '/de',
      pt: '/pt',
      ar: '/ar',
      zh: '/zh',
      ja: '/ja',
      ko: '/ko',
      ru: '/ru',
      it: '/it',
      nl: '/nl',
      tr: '/tr',
      hi: '/hi',
      mr: '/mr',
      bn: '/bn',
      ta: '/ta',
      te: '/te',
      gu: '/gu',
      ur: '/ur',
    },
  },
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" className={`${dmSans.variable} ${inter.variable}`}>
      <body className="bg-surface-canvas font-sans text-ink-primary antialiased">
        <MotionProvider>
          <LanguageProvider>
            <ToastProvider>
              <AuthProvider>{children}</AuthProvider>
            </ToastProvider>
          </LanguageProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
