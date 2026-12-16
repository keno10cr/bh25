import { LanguageProvider } from "@/contexts/LanguageContext";
import PostHogProvider from "@/components/posthog-provider";
import ClarityProvider from "@/components/clarity-provider";
import SiteChrome from "@/components/site-chrome";
import { Analytics } from "@vercel/analytics/react";
import { getFooterSettings, getNavSettings } from "@/lib/sanity/content";
import {
  SITE_DESCRIPTION,
  SITE_URL,
  defaultOpenGraph,
  defaultTwitter,
  siteIcons,
} from "@/lib/siteMetadata";
import "./globals.css";

export const metadata = {
  metadataBase: new URL(SITE_URL),
  title: {
    default: "Blessed House Villas, Puerto Viejo, Costa Rica",
    template: "%s | Blessed House",
  },
  description: SITE_DESCRIPTION,
  applicationName: "Blessed House",
  icons: siteIcons,
  manifest: "/favicon/site.webmanifest",
  appleWebApp: {
    capable: true,
    statusBarStyle: "default",
    title: "Blessed House",
  },
  openGraph: defaultOpenGraph,
  twitter: defaultTwitter,
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport = {
  themeColor: "#0a4c3a",
};

export default async function RootLayout({ children }) {
  const cmsDebug = process.env.NODE_ENV === "development" ? "true" : undefined;
  const [nav, footer] = await Promise.all([
    getNavSettings(),
    getFooterSettings(),
  ]);

  return (
    <html lang="en" data-cms-debug={cmsDebug}>
      <body>
        {/* Google Tag Manager (noscript) Fallback */}
        <noscript>
          <iframe
            src="https://www.googletagmanager.com/ns.html?id=GTM-W68VV7M3"
            height="0"
            width="0"
            style={{ display: "none", visibility: "hidden" }}
          />
        </noscript>

        <LanguageProvider>
          <PostHogProvider>
            <ClarityProvider>
              <SiteChrome nav={nav} footer={footer}>
                {children}
              </SiteChrome>
            </ClarityProvider>
          </PostHogProvider>
        </LanguageProvider>

        <Analytics />
      </body>
    </html>
  );
}
