import type { ImageMetadata } from 'astro';

import blogDlaczegoOnlineBody from './blog-dlaczego-online-body.jpg';
import blogDlaczegoOnlineCover from './blog-dlaczego-online-cover.jpg';
import blogJakWybracBody from './blog-jak-wybrac-body.jpg';
import blogJakWybracCover from './blog-jak-wybrac-cover.jpg';
import blogPierwszaSesjaBody from './blog-pierwsza-sesja-body.jpg';
import blogPierwszaSesjaCover from './blog-pierwsza-sesja-cover.jpg';
import contactAboutBg from './contact-about-bg.jpg';
import contactBlogBg from './contact-blog-bg.jpg';
import heroBg from './hero-bg.jpg';
import heroCorner from './hero-corner.jpg';
import katarzynaKoziol from './katarzyna-koziol.jpg';
import logo from './logo.png';
import serviceIndywidualna from './service-indywidualna.jpg';
import serviceRodzicielskie from './service-rodzicielskie.jpg';
import serviceWsparcie from './service-wsparcie.jpg';

export const SITE_MEDIA = {
  logo,
  portrait: katarzynaKoziol,
  heroBg,
  heroCorner,
  serviceIndywidualna,
  serviceWsparcie,
  serviceRodzicielskie,
  contactAboutBg,
  contactBlogBg,
} as const;

export interface BlogPostMedia {
  cover: ImageMetadata;
  body: ImageMetadata;
}

export const BLOG_MEDIA: Record<string, BlogPostMedia> = {
  'dlaczego-online-o-psychoterapii-cbt-w-formie-zdalnej': {
    cover: blogDlaczegoOnlineCover,
    body: blogDlaczegoOnlineBody,
  },
  'jak-wybrac-psychoterapeute-na-co-zwrocic-uwage': {
    cover: blogJakWybracCover,
    body: blogJakWybracBody,
  },
  'jak-wyglada-pierwsza-sesja-terapii-cbt-online-czego-sie-spodziewac': {
    cover: blogPierwszaSesjaCover,
    body: blogPierwszaSesjaBody,
  },
};
