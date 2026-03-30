function setMetaTag(name: string, content: string) {
  const attr = name.startsWith("og:") || name.startsWith("twitter:") ? "property" : "name";
  let el = document.querySelector(`meta[${attr}="${name}"]`) as HTMLMetaElement | null;
  if (el) {
    el.setAttribute("content", content);
  } else {
    el = document.createElement("meta");
    el.setAttribute(attr, name);
    el.setAttribute("content", content);
    document.head.appendChild(el);
  }
}

interface SEOConfig {
  title: string;
  description: string;
  path: string;
  image?: string;
}

const BASE_URL = "https://halogate.io";
const DEFAULT_IMAGE = `${BASE_URL}/og-image.png`;

export function applySEO({ title, description, path, image }: SEOConfig) {
  document.title = title;
  const url = `${BASE_URL}${path}`;
  const ogImage = image || DEFAULT_IMAGE;

  setMetaTag("description", description);
  setMetaTag("og:title", title);
  setMetaTag("og:description", description);
  setMetaTag("og:url", url);
  setMetaTag("og:image", ogImage);
  setMetaTag("og:type", "website");
  setMetaTag("twitter:card", "summary_large_image");
  setMetaTag("twitter:title", title);
  setMetaTag("twitter:description", description);
  setMetaTag("twitter:image", ogImage);
}

export function resetSEO() {
  document.title = "HaloGate";
}
