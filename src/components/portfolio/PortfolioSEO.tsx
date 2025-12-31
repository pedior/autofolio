import { useEffect } from 'react';

interface PortfolioSEOProps {
  profile: {
    full_name: string | null;
    username: string | null;
    bio: string | null;
    avatar_url: string | null;
    isPro?: boolean;
  };
  workflowCount: number;
  integrationCount: number;
}

export function PortfolioSEO({ profile, workflowCount, integrationCount }: PortfolioSEOProps & { isPro?: boolean }) {
  const name = profile.full_name || 'Expert n8n';
  const title = `${name} - Expert Automatisation n8n | autofolio`;
  const description = profile.bio
    ? `${profile.bio.substring(0, 150)}...`
    : `Découvrez le portfolio de ${name}, expert en automatisation n8n avec ${workflowCount} workflows et ${integrationCount} intégrations maîtrisées.`;
  const url = `${window.location.origin}/portfolio/${profile.username}`;
  const image = profile.avatar_url || `${window.location.origin}/og-autofolio.png`;

  useEffect(() => {
    document.title = title;

    const updateMeta = (selector: string, attribute: string, content: string) => {
      let element = document.querySelector(selector) as HTMLMetaElement;
      if (!element) {
        element = document.createElement('meta');
        if (selector.includes('property=')) {
          element.setAttribute('property', selector.match(/property="([^"]+)"/)?.[1] || '');
        } else if (selector.includes('name=')) {
          element.setAttribute('name', selector.match(/name="([^"]+)"/)?.[1] || '');
        }
        document.head.appendChild(element);
      }
      element.setAttribute(attribute, content);
    };


    updateMeta('meta[name="description"]', 'content', description);
    updateMeta('meta[name="author"]', 'content', name);
    updateMeta('meta[name="keywords"]', 'content', `n8n, automatisation, workflow, ${name}, expert, freelance, automation`);

    updateMeta('meta[property="og:title"]', 'content', title);
    updateMeta('meta[property="og:description"]', 'content', description);
    updateMeta('meta[property="og:url"]', 'content', url);
    updateMeta('meta[property="og:image"]', 'content', image);
    updateMeta('meta[property="og:type"]', 'content', 'profile');
    updateMeta('meta[property="og:site_name"]', 'content', 'autofolio');

    updateMeta('meta[name="twitter:card"]', 'content', 'summary_large_image');
    updateMeta('meta[name="twitter:title"]', 'content', title);
    updateMeta('meta[name="twitter:description"]', 'content', description);
    updateMeta('meta[name="twitter:image"]', 'content', image);

    let canonical = document.querySelector('link[rel="canonical"]') as HTMLLinkElement;
    if (!canonical) {
      canonical = document.createElement('link');
      canonical.rel = 'canonical';
      document.head.appendChild(canonical);
    }
    canonical.href = url;

    const existingJsonLd = document.querySelector('script[data-portfolio-jsonld]');
    if (existingJsonLd) existingJsonLd.remove();

    const jsonLd = {
      '@context': 'https://schema.org',
      '@type': 'ProfilePage',
      'mainEntity': {
        '@type': 'Person',
        'name': name,
        'description': profile.bio || `Expert en automatisation n8n`,
        'image': profile.avatar_url || undefined,
        'url': url,
        'jobTitle': 'Expert Automatisation n8n',
        'knowsAbout': ['n8n', 'Automatisation', 'Workflow', 'Integration'],
      }
    };

    if (profile.isPro) {
      const script = document.createElement('script');
      script.type = 'application/ld+json';
      script.setAttribute('data-portfolio-jsonld', 'true');
      script.textContent = JSON.stringify(jsonLd);
      document.head.appendChild(script);
    }

    return () => {
      document.title = 'autofolio - Portfolio pour experts n8n';
      const jsonLdScript = document.querySelector('script[data-portfolio-jsonld]');
      if (jsonLdScript) jsonLdScript.remove();
    };
  }, [title, description, url, image, name, profile.bio, profile.avatar_url]);

  return null;
}
