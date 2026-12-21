import { description, personId, title, websiteId } from "./meta";
import { site } from "./site";

export const homeJsonLd = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": websiteId,
      url: site.url,
      name: site.name,
      description,
      inLanguage: "en",
      publisher: { "@id": personId },
    },
    {
      "@type": "ProfilePage",
      "@id": `${site.url}/#profilepage`,
      url: site.url,
      name: title,
      isPartOf: { "@id": websiteId },
      mainEntity: { "@id": personId },
    },
    {
      "@type": "Person",
      "@id": personId,
      name: site.name,
      url: site.url,
      jobTitle: "Software & AI Engineer",
      worksFor: { "@type": "Organization", name: "CloudMetic" },
      alumniOf: [{ "@type": "CollegeOrUniversity", name: "ABES Engineering College" }],
      homeLocation: {
        "@type": "Place",
        address: { "@type": "PostalAddress", addressLocality: "Greater Noida", addressCountry: "IN" },
      },
      sameAs: [site.linkedin, site.github, site.x],
      knowsAbout: ["Large Language Models", "Retrieval-Augmented Generation", "AI Agents", "Machine Learning", "Backend Engineering", "Google Cloud"],
    },
  ],
};
