import {
  BLOG_POSTS,
  type BlogPostMeta,
  type BreadcrumbItem,
  CONTACT,
  type FaqItem,
  SERVICES_CATALOG,
  SITE,
  pageUrl,
} from '../site';

export type JsonLdNode = Record<string, unknown>;

export const SCHEMA_IDS = {
  website: `${SITE.url}/#website`,
  service: `${SITE.url}/#service`,
  person: `${SITE.url}/o-mnie-psychoterapia-online#person`,
} as const;

export function serializeJsonLd(data: JsonLdNode | readonly JsonLdNode[]): string {
  const payload = Array.isArray(data)
    ? data.length === 1
      ? data[0]
      : { '@context': 'https://schema.org', '@graph': data.map(stripContext) }
    : data;

  return JSON.stringify(payload).replaceAll('</', '<\\/');
}

function stripContext(node: JsonLdNode): JsonLdNode {
  if (!('@context' in node)) return node;
  return Object.fromEntries(Object.entries(node).filter(([key]) => key !== '@context'));
}

export function buildPersonNode(portraitUrl?: string): JsonLdNode {
  const person: JsonLdNode = {
    '@type': 'Person',
    '@id': SCHEMA_IDS.person,
    name: SITE.person,
    honorificPrefix: 'mgr',
    jobTitle: 'Psycholożka, psychoterapeutka poznawczo-behawioralna (CBT) w trakcie szkolenia',
    url: pageUrl('/o-mnie-psychoterapia-online'),
    email: CONTACT.email,
    telephone: CONTACT.phone,
    alumniOf: [
      {
        '@type': 'CollegeOrUniversity',
        name: 'Uniwersytet Ignatianum w Krakowie',
      },
      {
        '@type': 'CollegeOrUniversity',
        name: 'Uniwersytet SWPS',
      },
    ],
    knowsAbout: [
      'Psychoterapia poznawczo-behawioralna (CBT)',
      'Terapia akceptacji i zaangażowania (ACT)',
      'Terapia dialektyczno-behawioralna (DBT)',
      'Terapia schematów',
      'Coaching ADHD',
      'Konsultacje rodzicielskie',
      'Wsparcie psychologiczne online',
    ],
    knowsLanguage: 'pl',
    worksFor: { '@id': SCHEMA_IDS.service },
  };

  if (portraitUrl) {
    person.image = portraitUrl;
  }

  if (SITE.sameAs.length > 0) {
    person.sameAs = [...SITE.sameAs];
  }

  return person;
}

export function buildSiteGraph(portraitUrl?: string): JsonLdNode {
  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebSite',
        '@id': SCHEMA_IDS.website,
        url: `${SITE.url}/`,
        name: SITE.name,
        alternateName: SITE.ogSiteName,
        description: SITE.description,
        inLanguage: 'pl-PL',
        publisher: { '@id': SCHEMA_IDS.service },
      },
      {
        '@type': 'ProfessionalService',
        '@id': SCHEMA_IDS.service,
        name: `${SITE.name} – Psychoterapia CBT online (${SITE.person})`,
        url: `${SITE.url}/`,
        description: SITE.description,
        telephone: CONTACT.phone,
        email: CONTACT.email,
        priceRange: '100–200 PLN',
        areaServed: [
          { '@type': 'Country', name: 'Polska' },
          { '@type': 'Place', name: 'Online (Polska i zagranica)' },
        ],
        availableLanguage: {
          '@type': 'Language',
          name: 'Polski',
          alternateName: 'pl',
        },
        founder: { '@id': SCHEMA_IDS.person },
        ...(portraitUrl ? { image: portraitUrl } : {}),
        ...(SITE.sameAs.length > 0 ? { sameAs: [...SITE.sameAs] } : {}),
      },
      buildPersonNode(portraitUrl),
    ],
  };
}

export function buildProfilePageSchema(portraitUrl?: string): JsonLdNode {
  return {
    '@context': 'https://schema.org',
    '@type': 'ProfilePage',
    url: pageUrl('/o-mnie-psychoterapia-online'),
    name: `O mnie – ${SITE.personTitle}, psychoterapeutka CBT`,
    inLanguage: 'pl-PL',
    mainEntity: buildPersonNode(portraitUrl),
  };
}

export function buildOfferCatalogSchema(): JsonLdNode {
  return {
    '@context': 'https://schema.org',
    '@type': 'OfferCatalog',
    name: 'Cennik psychoterapii i konsultacji online – Spokojnie',
    url: pageUrl('/cennik-psychoterapii'),
    itemListElement: SERVICES_CATALOG.map((service, index) => ({
      '@type': 'Offer',
      position: index + 1,
      price: String(service.pricePln),
      priceCurrency: 'PLN',
      availability: 'https://schema.org/OnlineOnly',
      url: pageUrl('/cennik-psychoterapii'),
      itemOffered: {
        '@type': 'Service',
        name: service.title,
        description: service.description,
        provider: { '@id': SCHEMA_IDS.service },
        serviceType: 'Psychoterapia i wsparcie psychologiczne online',
      },
    })),
  };
}

export function buildBlogSchema(): JsonLdNode {
  return {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    name: 'Blog o psychoterapii CBT online – Spokojnie',
    url: pageUrl('/blog-psychoterapia'),
    inLanguage: 'pl-PL',
    publisher: { '@id': SCHEMA_IDS.service },
    blogPost: BLOG_POSTS.map((post) => ({
      '@type': 'BlogPosting',
      headline: post.title,
      description: post.description,
      url: pageUrl(`/${post.slug}`),
      datePublished: post.publishedAt,
      dateModified: post.updatedAt ?? post.publishedAt,
      author: { '@id': SCHEMA_IDS.person },
    })),
  };
}

export function buildBlogPostingSchema(params: { post: BlogPostMeta; url: string; imageUrl?: string }): JsonLdNode {
  const { post, url, imageUrl } = params;
  return {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: post.title,
    description: post.description,
    url,
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': url,
    },
    inLanguage: 'pl-PL',
    datePublished: post.publishedAt,
    dateModified: post.updatedAt ?? post.publishedAt,
    timeRequired: `PT${post.minutesToRead}M`,
    author: {
      '@type': 'Person',
      '@id': SCHEMA_IDS.person,
      name: post.author,
      url: pageUrl('/o-mnie-psychoterapia-online'),
    },
    publisher: {
      '@type': 'Organization',
      '@id': SCHEMA_IDS.service,
      name: SITE.name,
      url: `${SITE.url}/`,
    },
    ...(imageUrl ? { image: [imageUrl] } : {}),
    ...(post.category ? { articleSection: post.category } : {}),
  };
}

export function buildBreadcrumbSchema(items: readonly BreadcrumbItem[]): JsonLdNode {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.name,
      item: pageUrl(item.href),
    })),
  };
}

export function buildFaqSchema(items: readonly FaqItem[]): JsonLdNode {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: items.map((item) => ({
      '@type': 'Question',
      name: item.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: item.answer,
      },
    })),
  };
}
