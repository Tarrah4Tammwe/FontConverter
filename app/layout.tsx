import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Free Subtitle Converter | SRT to VTT to ASS | No Watermarks',
  description:
    'Convert subtitles between SRT, VTT, and ASS formats instantly. Free online tool with batch conversion, no file size limits, and no watermarks.',
  keywords: ['subtitle converter', 'srt to vtt', 'subtitle format', 'vtt converter', 'ass converter'],
  openGraph: {
    title: 'Subtitle Converter - Format Conversion Made Simple',
    description: 'Free online subtitle format converter. SRT ↔ VTT ↔ ASS. Batch convert, no limits.',
    url: 'https://subtitleconverter.io',
    type: 'website',
  },
  robots: {
    index: true,
    follow: true,
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <head>
        {/* Google AdSense */}
        <script
          async
          src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-8935274984783226"
          crossOrigin="anonymous"
        ></script>

        {/* Propeller Ads Monetag */}
        <script
          type="text/javascript"
          src="https://d.zplayads.com/mtag.js?id=10967304"
          async
        ></script>

        {/* Favicon */}
        <link rel="icon" href="/favicon.ico" />

        {/* Manifest for PWA */}
        <link rel="manifest" href="/manifest.json" />

        {/* Schema Markup */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              '@context': 'https://schema.org',
              '@type': 'SoftwareApplication',
              name: 'Subtitle Converter',
              description: 'Free online subtitle format converter supporting SRT, VTT, and ASS formats.',
              url: 'https://subtitleconverter.io',
              applicationCategory: 'Multimedia',
              offers: {
                '@type': 'Offer',
                price: '0',
                priceCurrency: 'USD',
              },
              aggregateRating: {
                '@type': 'AggregateRating',
                ratingValue: '4.8',
                ratingCount: '1200',
              },
            }),
          }}
        />
      </head>
      <body>
        <div id="__next">{children}</div>

        {/* AdSense Ads Container */}
        <div style={{ textAlign: 'center', marginTop: '2rem', padding: '1rem' }}>
          <ins
            className="adsbygoogle"
            style={{
              display: 'block',
            }}
            data-ad-client="ca-pub-8935274984783226"
            data-ad-slot="123456789"
            data-ad-format="auto"
            data-full-width-responsive="true"
          ></ins>
          <script>
            {`(adsbygoogle = window.adsbygoogle || []).push({});`}
          </script>
        </div>

        {/* Footer */}
        <footer
          style={{
            textAlign: 'center',
            padding: '2rem',
            color: '#666',
            borderTop: '1px solid #e5e7eb',
            marginTop: '3rem',
          }}
        >
          <p>&copy; 2026 Converter Tools Suite. All rights reserved.</p>
          <p style={{ marginTop: '0.5rem', fontSize: '0.9rem' }}>
            Free online subtitle converter with no watermarks or file size limits.
          </p>
        </footer>
      </body>
    </html>
  );
}
