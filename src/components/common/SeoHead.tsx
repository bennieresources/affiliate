import React, { useEffect } from 'react';
import { siteConfig } from '../../config/siteConfig';
import { adminDataService } from '../../services/adminDataService';

interface SeoHeadProps {
  title?: string;
  description?: string;
  canonicalPath?: string;
  ogType?: 'website' | 'article';
  publishedTime?: string;
  modifiedTime?: string;
  authorName?: string;
  noindex?: boolean;
  schemaJson?: object | object[];
}

export const SeoHead: React.FC<SeoHeadProps> = ({
  title,
  description,
  canonicalPath = '',
  ogType = 'website',
  publishedTime,
  modifiedTime,
  authorName = siteConfig.author.name,
  schemaJson,
  noindex,
}) => {
  const settings = adminDataService.getSettings();
  const siteName = settings.siteName || siteConfig.name;
  const siteDesc = settings.siteDescription || siteConfig.tagline;
  const baseUrl = (settings.siteUrl || siteConfig.canonicalBaseUrl).replace(/\/+$/, '');

  const fullTitle = title 
    ? (title.includes(siteName) ? title : `${title} | ${siteName}`)
    : `${siteName} - ${siteDesc}`;
  
  const fullDescription = description || siteDesc;
  // Never index URL query parameters or fragments as separate pages.
  const cleanPath = (canonicalPath.startsWith('/') ? canonicalPath : `/${canonicalPath}`).split(/[?#]/)[0];
  const canonicalUrl = `${baseUrl}${cleanPath || '/'}`;

  useEffect(() => {
    // 1. Update Document Title
    document.title = fullTitle;

    // Helper to set or create meta tag
    const setMetaTag = (attr: 'name' | 'property', key: string, content: string) => {
      let element = document.querySelector(`meta[${attr}="${key}"]`);
      if (!element) {
        element = document.createElement('meta');
        element.setAttribute(attr, key);
        document.head.appendChild(element);
      }
      element.setAttribute('content', content);
    };

    // 2. Standard Meta
    setMetaTag('name', 'description', fullDescription);
    setMetaTag('name', 'author', authorName);
    if (settings.googleSearchConsoleCode) {
      setMetaTag('name', 'google-site-verification', settings.googleSearchConsoleCode);
    }

    
    setMetaTag('name', 'robots', noindex ? 'noindex,nofollow' : 'index,follow');

    // 3. Open Graph
    setMetaTag('property', 'og:title', canonicalPath === '/' ? (settings.ogTitle || fullTitle) : fullTitle);
    const socialImage = settings.ogImage || `${baseUrl}/og-image-default.png`;
    setMetaTag('property', 'og:image', socialImage);
    setMetaTag('property', 'og:description', canonicalPath === '/' ? (settings.ogDescription || fullDescription) : fullDescription);
    setMetaTag('property', 'og:type', ogType);
    setMetaTag('property', 'og:url', canonicalUrl);
    setMetaTag('property', 'og:site_name', siteName);

    // 4. Twitter Card
    setMetaTag('name', 'twitter:card', 'summary_large_image');
    setMetaTag('name', 'twitter:title', fullTitle);
    setMetaTag('name', 'twitter:description', fullDescription);
    setMetaTag('name', 'twitter:image', socialImage);

    // 5. Canonical Link
    let linkCanonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (!linkCanonical) {
      linkCanonical = document.createElement('link');
      linkCanonical.setAttribute('rel', 'canonical');
      document.head.appendChild(linkCanonical);
    }
    linkCanonical.setAttribute('href', canonicalUrl);

    // 6. Schema.org JSON-LD injection
    const existingScript = document.getElementById('structured-data-schema');
    if (existingScript) {
      existingScript.remove();
    }

    const defaultSchemas: any[] = [
      {
        '@context': 'https://schema.org',
        '@type': 'WebSite',
        name: siteName,
        url: baseUrl,
        description: siteDesc,
      },
      {
        '@context': 'https://schema.org',
        '@type': 'Organization',
        name: siteName,
        url: baseUrl,
        logo: `${baseUrl}/favicon.svg`,
      }
    ];

    if (ogType === 'article' && publishedTime) {
      defaultSchemas.push({
        '@context': 'https://schema.org',
        '@type': 'Article',
        headline: title,
        description: fullDescription,
        mainEntityOfPage: {
          '@type': 'WebPage',
          '@id': canonicalUrl,
        },
        author: {
          '@type': 'Person',
          name: authorName,
          url: siteConfig.mainBusinessUrl,
        },
        publisher: {
          '@type': 'Organization',
          name: siteName,
        },
        datePublished: publishedTime,
        dateModified: modifiedTime || publishedTime,
      });
    }

    if (schemaJson) {
      if (Array.isArray(schemaJson)) {
        defaultSchemas.push(...schemaJson);
      } else {
        defaultSchemas.push(schemaJson);
      }
    }

    const scriptElement = document.createElement('script');
    scriptElement.id = 'structured-data-schema';
    scriptElement.type = 'application/ld+json';
    scriptElement.text = JSON.stringify(defaultSchemas);
    document.head.appendChild(scriptElement);

    return () => {
      // cleanup schema on unmount if needed
    };
  }, [fullTitle, fullDescription, canonicalUrl, canonicalPath, baseUrl, siteName, siteDesc, settings.googleSearchConsoleCode, settings.ogTitle, settings.ogImage, settings.ogDescription, ogType, publishedTime, modifiedTime, authorName, schemaJson, noindex]);

  return null;
};
