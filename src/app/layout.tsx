import type { Metadata, Viewport } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'AuraCivic — Winter Smog & Community Clean Air Assistant',
  description:
    'Location- and lifestyle-tailored winter smog mitigation, diurnal thermal inversion tracking, DIY indoor IAQ physics hacks, and statutory CAQM GRAP scenario simulator for Delhi NCR.',
  keywords: [
    'Delhi Smog',
    'CPCB AQI',
    'CAQM GRAP Stage IV',
    'Thermal Inversion',
    'Corsi Rosenthal Box',
    'PM2.5 Mitigation',
    'Clean Air Assistant',
  ],
};

export const viewport: Viewport = {
  themeColor: '#030712',
  width: 'device-width',
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className="dark" suppressHydrationWarning>
      <body className="min-h-screen bg-background text-foreground font-sans antialiased selection:bg-primary/20 selection:text-primary">
        {children}
      </body>
    </html>
  );
}
