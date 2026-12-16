"use client";

import Script from "next/script";
import { useEffect } from "react";
import { usePathname } from "next/navigation";
import Navigation from "@/components/navigation";
import Footer from "@/components/footer";
import { useLanguage } from "@/contexts/LanguageContext";
import { useTranslation } from "@/lib/translations";

export default function SiteChrome({ children, nav, footer }) {
  const pathname = usePathname();
  const { language } = useLanguage();
  const t = useTranslation(language);
  const isAdmin = pathname?.startsWith("/admin");
  const isProposalTool =
    pathname === "/ccen" ||
    pathname === "/cces" ||
    pathname === "/bhgr" ||
    pathname === "/tool-access" ||
    pathname === "/tools" ||
    pathname?.startsWith("/tools/");
  const isBusinessCard = pathname === "/bc" || pathname === "/t";
  const hideChrome = isAdmin || isProposalTool || isBusinessCard;

  useEffect(() => {
    const root = document.documentElement;
    const wasDebug = root.getAttribute("data-cms-debug");
    if (isAdmin) {
      root.setAttribute("data-cms-debug", "true");
    }
    return () => {
      if (isAdmin) {
        if (wasDebug) root.setAttribute("data-cms-debug", wasDebug);
        else root.removeAttribute("data-cms-debug");
      }
    };
  }, [isAdmin]);

  const tagManager = (
    <Script
      id="google-tag-manager"
      strategy={pathname === "/" || pathname === "/pvg" ? "lazyOnload" : "afterInteractive"}
    >
      {`
            (function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':
            new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],
            j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src=
            'https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);
            })(window,document,'script','dataLayer','GTM-W68VV7M3');
          `}
    </Script>
  );

  if (hideChrome) {
    return (
      <>
        {tagManager}
        {children}
      </>
    );
  }

  return (
    <>
      {tagManager}
      <a href="#main-content" className="skip-link">
        {t("a11y.skipToContent")}
      </a>
      {pathname === "/pvg" ? (
        <>
          <header style={{ position: "sticky", top: 0, zIndex: 100 }}>
            <Navigation nav={nav} />
          </header>
          {children}
        </>
      ) : (
        <>
          <Navigation nav={nav} />
          <div id="main-content" tabIndex={-1} className="main-content-anchor">
            {children}
          </div>
        </>
      )}
      <Footer footer={footer} />
    </>
  );
}
