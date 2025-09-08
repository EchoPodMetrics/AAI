import React from 'react';
import { Helmet } from 'react-helmet-async';

interface SEOProps {
  title?: string;
  description?: string;
  keywords?: string;
  image?: string;
  url?: string;
  type?: string;
  siteName?: string;
  locale?: string;
  twitterHandle?: string;
  structuredData?: object;
}

export const SEOHead: React.FC<SEOProps> = ({
  title = 'AmorifyAI - AI-Powered Dating Platform',
  description = 'Find meaningful connections with AmorifyAI\'s advanced AI matching technology. Authentic profiles, smart compatibility analysis, and personalized concierge services.',
  keywords = 'dating app, AI dating, smart matching, relationships, love, dating platform, compatibility, personalized dating',
  image = '/og-image.jpg',
  url = 'https://amorifyai.com',
  type = 'website',
  siteName = 'AmorifyAI',
  locale = 'en_US',
  twitterHandle = '@AmorifyAI',
  structuredData
}) => {
  const fullTitle = title.includes('AmorifyAI') ? title : `${title} | AmorifyAI`;
  const fullUrl = url.startsWith('http') ? url : `https://amorifyai.com${url}`;
  const fullImage = image.startsWith('http') ? image : `https://amorifyai.com${image}`;

  return (
    <Helmet>
      {/* Basic Meta Tags */}
      <title>{fullTitle}</title>
      <meta name="description" content={description} />
      <meta name="keywords" content={keywords} />
      <meta name="robots" content="index, follow" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <meta name="theme-color" content="#d946ef" />
      
      {/* Canonical URL */}
      <link rel="canonical" href={fullUrl} />
      
      {/* Open Graph Tags */}
      <meta property="og:title" content={fullTitle} />
      <meta property="og:description" content={description} />
      <meta property="og:image" content={fullImage} />
      <meta property="og:url" content={fullUrl} />
      <meta property="og:type" content={type} />
      <meta property="og:site_name" content={siteName} />
      <meta property="og:locale" content={locale} />
      
      {/* Twitter Card Tags */}
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:site" content={twitterHandle} />
      <meta name="twitter:creator" content={twitterHandle} />
      <meta name="twitter:title" content={fullTitle} />
      <meta name="twitter:description" content={description} />
      <meta name="twitter:image" content={fullImage} />
      
      {/* Additional Meta Tags */}
      <meta name="author" content="AmorifyAI Team" />
      <meta name="copyright" content="© 2024 AmorifyAI. All rights reserved." />
      <meta name="rating" content="General" />
      <meta name="distribution" content="global" />
      <meta name="language" content="en" />
      
      {/* Preconnect to External Domains */}
      <link rel="preconnect" href="https://fonts.googleapis.com" />
      <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
      <link rel="preconnect" href="https://nqadaptftvvociylxznw.supabase.co" />
      
      {/* Structured Data */}
      {structuredData && (
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      )}
    </Helmet>
  );
};

// Predefined structured data schemas
export const getWebsiteSchema = (url: string) => ({
  "@context": "https://schema.org",
  "@type": "WebSite",
  "name": "AmorifyAI",
  "url": url,
  "description": "AI-powered dating platform for meaningful connections",
  "potentialAction": {
    "@type": "SearchAction",
    "target": `${url}/search?q={search_term_string}`,
    "query-input": "required name=search_term_string"
  }
});

export const getOrganizationSchema = () => ({
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "AmorifyAI",
  "url": "https://amorifyai.com",
  "logo": "https://amorifyai.com/logo.png",
  "description": "AI-powered dating platform helping people find meaningful connections",
  "contactPoint": {
    "@type": "ContactPoint",
    "telephone": "+1-800-AMORIFY",
    "contactType": "Customer Service",
    "availableLanguage": "English"
  },
  "sameAs": [
    "https://twitter.com/AmorifyAI",
    "https://facebook.com/AmorifyAI",
    "https://instagram.com/AmorifyAI"
  ]
});

export const getAppSchema = () => ({
  "@context": "https://schema.org",
  "@type": "SoftwareApplication",
  "name": "AmorifyAI",
  "operatingSystem": "Web Browser",
  "applicationCategory": "Dating & Social",
  "description": "AI-powered dating platform with advanced compatibility matching",
  "url": "https://amorifyai.com",
  "offers": {
    "@type": "Offer",
    "price": "0",
    "priceCurrency": "USD",
    "description": "Free to join with premium features available"
  },
  "aggregateRating": {
    "@type": "AggregateRating",
    "ratingValue": "4.8",
    "reviewCount": "1250",
    "bestRating": "5",
    "worstRating": "1"
  }
});

export const getBreadcrumbSchema = (items: Array<{name: string, url: string}>) => ({
  "@context": "https://schema.org",
  "@type": "BreadcrumbList",
  "itemListElement": items.map((item, index) => ({
    "@type": "ListItem",
    "position": index + 1,
    "name": item.name,
    "item": item.url
  }))
});

export const getFAQSchema = (faqs: Array<{question: string, answer: string}>) => ({
  "@context": "https://schema.org",
  "@type": "FAQPage",
  "mainEntity": faqs.map(faq => ({
    "@type": "Question",
    "name": faq.question,
    "acceptedAnswer": {
      "@type": "Answer",
      "text": faq.answer
    }
  }))
});