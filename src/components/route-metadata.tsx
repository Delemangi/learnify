import { useEffect } from 'react';
import { matchPath, useLocation } from 'react-router-dom';

import {
  METADATA_BY_PATH,
  NOT_FOUND_METADATA,
  SITE,
} from '@/data/route-metadata';

const setMeta = (name: string, content: string) => {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[name="${CSS.escape(name)}"]`,
  );

  if (!element) {
    element = document.createElement('meta');
    element.name = name;
    document.head.append(element);
  }

  element.content = content;
};

const setPropertyMeta = (property: string, content: string) => {
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[property="${CSS.escape(property)}"]`,
  );

  if (!element) {
    element = document.createElement('meta');
    element.setAttribute('property', property);
    document.head.append(element);
  }

  element.content = content;
};

export const RouteMetadata = () => {
  const { pathname } = useLocation();

  useEffect(() => {
    const canonicalPath = Object.keys(METADATA_BY_PATH).find((path) =>
      matchPath({ end: true, path }, pathname),
    );
    const metadata = canonicalPath
      ? METADATA_BY_PATH[canonicalPath]
      : undefined;
    const { description, title } = metadata ?? NOT_FOUND_METADATA;
    const canonical = document.head.querySelector<HTMLLinkElement>(
      'link[rel="canonical"]',
    );
    const canonicalHref = `${SITE}${canonicalPath ?? pathname}`;

    document.title = title;
    setMeta('description', description);
    setMeta('robots', metadata?.index ? 'index, follow' : 'noindex, follow');
    setPropertyMeta('og:title', title);
    setPropertyMeta('og:description', description);
    setMeta('twitter:title', title);
    setMeta('twitter:description', description);

    if (metadata) {
      setPropertyMeta('og:url', canonicalHref);
      if (canonical) canonical.href = canonicalHref;
      else {
        const link = document.createElement('link');
        link.rel = 'canonical';
        link.href = canonicalHref;
        document.head.append(link);
      }
    } else {
      canonical?.remove();
      document.head.querySelector('meta[property="og:url"]')?.remove();
    }
  }, [pathname]);

  return null;
};
