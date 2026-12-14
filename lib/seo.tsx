import 'server-only';

// The one address search engines should treat as the real site.
// Must match the domain Vercel serves as primary (the other one redirects to it).
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://www.saravanaraja.in').replace(/\/$/, '');
export const abs = (path = '/') => `${SITE_URL}${path.startsWith('/') ? path : `/${path}`}`;

export const PERSON_ID = abs('/#person');
export const WEBSITE_ID = abs('/#website');

type Site = {
  name: string;
  role: string;
  location: string;
  seoDescription?: string;
  socials: Record<string, string | null>;
};

export function personJsonLd(site: Site, skills: string[] = []) {
  const [jobTitle, employer] = site.role.split('@').map((s) => s.trim());
  return {
    '@type': 'Person',
    '@id': PERSON_ID,
    name: site.name,
    // Other names and handles people search for
    alternateName: ['Saravana Raja P P', 'saravanaraja', 'saravanarajapp', 'saravanaraja25'],
    url: abs('/'),
    image: abs('/images/site/saravana-portrait.jpg'),
    description: site.seoDescription || undefined,
    jobTitle: jobTitle || undefined,
    worksFor: employer ? { '@type': 'Organization', name: employer } : undefined,
    alumniOf: { '@type': 'CollegeOrUniversity', name: 'Kongu Engineering College' },
    address: { '@type': 'PostalAddress', addressLocality: site.location, addressRegion: 'Tamil Nadu', addressCountry: 'IN' },
    knowsAbout: skills.length ? skills : undefined,
    sameAs: [...Object.values(site.socials).filter(Boolean), 'https://blog.saravanaraja.in'],
  };
}

export function websiteJsonLd(site: Site) {
  return {
    '@type': 'WebSite',
    '@id': WEBSITE_ID,
    url: abs('/'),
    name: site.name,
    // Helps Google show "Saravana Raja" as the site name instead of the host
    alternateName: ['Saravana Raja P P', 'saravanaraja.in'],
    inLanguage: 'en',
    publisher: { '@id': PERSON_ID },
  };
}

export function JsonLd({ data }: { data: object | object[] }) {
  const graph = { '@context': 'https://schema.org', '@graph': Array.isArray(data) ? data : [data] };
  return (
    <script
      type="application/ld+json"
      // JSON-LD must be raw JSON; escape "<" so content can't close the tag.
      dangerouslySetInnerHTML={{ __html: JSON.stringify(graph).replace(/</g, '\\u003c') }}
    />
  );
}
