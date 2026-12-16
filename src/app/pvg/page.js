import { SITE_URL } from "@/lib/siteMetadata";
import { getActivities, getPvgPageSettings } from "@/lib/sanity/content";
import { STATIC_ACTIVITIES } from "@/data/activities";
import { PVG_PAGE_DEFAULTS } from "@/data/pvg-defaults";
import HeroImage from "@/components/hero-image";
import { PVG_I18N } from "@/data/pvg-i18n";
import { resolveCopy } from "@/lib/cms-field";
import HeroText from "./hero-text";
import styles from "./pvg.module.css";
import PvgClient from "./pvg-client";

const url = `${SITE_URL}/pvg`;
const image = `${SITE_URL}/pvg-share.jpg`;
const title = "Puerto Viejo Groups | Blessed House";
const description =
  "Private estate buyouts in Puerto Viejo, Costa Rica for leadership teams, churches, sports groups, and company offsites of 20 to 45 guests.";

const lodging = {
  "@context": "https://schema.org",
  "@type": "LodgingBusiness",
  name: "Blessed House Villas – Puerto Viejo Group Buyouts",
  url,
  image,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Puerto Viejo",
    addressRegion: "Limón",
    addressCountry: "CR",
  },
  telephone: "+506 8926 2630",
  email: "contact@blessedhouse.info",
};

export const metadata = {
  title: "Puerto Viejo Groups",
  description,
  openGraph: {
    type: "website",
    title,
    description,
    url,
    images: [
      {
        url: image,
        width: 1200,
        height: 630,
        alt: PVG_PAGE_DEFAULTS.heroImageAlt,
      },
    ],
  },
  twitter: { card: "summary_large_image", title, description, images: [image] },
  alternates: {
    canonical: "/pvg",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const revalidate = 3600;

const TRANSLATION_KEY_BY_SLUG = Object.fromEntries(
  STATIC_ACTIVITIES.filter((item) => item.slug && item.translationKey).map(
    (item) => [item.slug, item.translationKey]
  )
);

function isTennisNearPlayaNegra(activity) {
  const slug = String(activity?.slug || "").toLowerCase();
  const raw = String(activity?.title || activity?.name || "")
    .trim()
    .toLowerCase();
  if (
    slug.includes("tennis") &&
    (slug.includes("negra") || slug.includes("playa"))
  ) {
    return true;
  }
  return raw.includes("tennis") && raw.includes("negra");
}

const LOCALE_SUFFIXES = ["Es", "De", "Nl", "Fr", "Ja", "Pt", "Ar"];

function localeCopy(activity) {
  const out = {};
  for (const suffix of LOCALE_SUFFIXES) {
    for (const field of ["title", "description"]) {
      const value = activity?.[`${field}${suffix}`];
      if (value) out[`${field}${suffix}`] = String(value).trim();
    }
  }
  return out;
}

function galleryLabelKey(activity) {
  if (isTennisNearPlayaNegra(activity)) return "tennisNearPlayaNegra";
  return "";
}

function Hero({ copy }) {
  const text = (field) => (
    <HeroText field={field}>
      {resolveCopy(copy?.[field], PVG_I18N.en[field]).value}
    </HeroText>
  );

  return (
    <section className={styles.hero}>
      <div className={styles.heroMedia}>
        <div className={styles.heroImageWrap}>
          <HeroImage
            className={styles.heroImage}
            src={copy?.heroImage?.value || PVG_PAGE_DEFAULTS.heroImage}
            alt={copy?.heroImageAlt?.value || PVG_PAGE_DEFAULTS.heroImageAlt}
          />
        </div>
        <div className={styles.heroShade} />
      </div>
      <div className={styles.heroInner}>
        <p className={styles.brandName}>{text("heroBrandLine")}</p>
        <h1 className={styles.headline}>{text("heroHeadline")}</h1>
        <a className={styles.cta} href="#inquiry">{text("heroCta")}</a>
      </div>
    </section>
  );
}

export default async function PvgPage() {
  let activities = STATIC_ACTIVITIES;
  let copy = null;
  try {
    const [cmsActivities, settings] = await Promise.all([
      getActivities({ includeGroupOnly: true }),
      getPvgPageSettings(),
    ]);
    if (Array.isArray(cmsActivities) && cmsActivities.length) {
      activities = cmsActivities;
    }
    copy = settings;
  } catch {
    activities = STATIC_ACTIVITIES;
    copy = null;
  }

  const lat = Number(copy?.locationLat?.value ?? PVG_PAGE_DEFAULTS.locationLat);
  const lng = Number(copy?.locationLng?.value ?? PVG_PAGE_DEFAULTS.locationLng);

  const mapPin = {
    number: 1,
    slug: "blessed-house",
    title: "Blessed House",
    name: "Blessed House",
    category: "Blessed House",
    coordinates: {
      lat: Number.isFinite(lat) ? lat : PVG_PAGE_DEFAULTS.locationLat,
      lng: Number.isFinite(lng) ? lng : PVG_PAGE_DEFAULTS.locationLng,
    },
    pinColor: "#0a4c3a",
  };

  const galleryImages = [
    ...new Map(
      activities
        .filter((activity) => activity?.image)
        .map((activity) => {
          const isPuntaMona =
            activity.slug === "punta-mona" ||
            activity.translationKey === "puntaMona";
          const src = isPuntaMona
            ? "/activities/all/puntaMona.jpg"
            : activity.image;
          const labelKey = galleryLabelKey(activity);
          const fallbackTitle = String(
            activity?.title || activity?.name || ""
          ).trim();
          return [
            src,
            {
              src,
              slug: activity.slug || "",
              translationKey:
                activity.translationKey ||
                TRANSLATION_KEY_BY_SLUG[activity.slug] ||
                "",
              labelKey,
              title: labelKey ? "" : fallbackTitle,
              description: String(
                activity.description || activity.fullDescription || ""
              ).trim(),
              ...localeCopy(activity),
              alt:
                fallbackTitle ||
                activity.title ||
                activity.name ||
                "Blessed House activity",
            },
          ];
        })
    ).values(),
  ];

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(lodging) }}
      />
      <main id="main-content" tabIndex={-1} className={styles.page}>
        <Hero copy={copy} />
        <PvgClient mapPin={mapPin} galleryImages={galleryImages} copy={copy} />
      </main>
    </>
  );
}
