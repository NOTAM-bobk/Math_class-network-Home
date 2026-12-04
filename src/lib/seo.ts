import { useEffect } from "react";
import { SITE } from "../data/site";

type JsonLd = Record<string, unknown> | Record<string, unknown>[];

type SeoInput = {
  title: string;
  description: string;
  path: string;
  /** Absolute social-share image, usually a game cover. */
  image?: string;
  /** Page-specific structured data; removed when a page does not supply it. */
  jsonLd?: JsonLd;
};

function setMeta(attr: "name" | "property", key: string, content: string) {
  let element = document.head.querySelector<HTMLMetaElement>(`meta[${attr}="${key}"]`);
  if (!element) {
    element = document.createElement("meta");
    element.setAttribute(attr, key);
    document.head.appendChild(element);
  }
  element.setAttribute("content", content);
}

function setCanonical(href: string) {
  let element = document.head.querySelector<HTMLLinkElement>('link[rel="canonical"]');
  if (!element) {
    element = document.createElement("link");
    element.setAttribute("rel", "canonical");
    document.head.appendChild(element);
  }
  element.setAttribute("href", href);
}

const STRUCTURED_DATA_ID = "page-structured-data";

/** Keeps title, description, canonical, social tags and page JSON-LD in sync with the route. */
export function useSeo({ title, description, path, image, jsonLd }: SeoInput) {
  useEffect(() => {
    const url = `${SITE.url}${path}`;

    document.title = title;
    setMeta("name", "description", description);
    setMeta("property", "og:title", title);
    setMeta("property", "og:description", description);
    setMeta("property", "og:url", url);
    setMeta("name", "twitter:title", title);
    setMeta("name", "twitter:description", description);
    if (image) {
      setMeta("property", "og:image", image);
      setMeta("name", "twitter:image", image);
      setMeta("property", "og:image:alt", title);
    }
    setCanonical(url);

    let script = document.getElementById(STRUCTURED_DATA_ID) as HTMLScriptElement | null;

    if (jsonLd) {
      if (!script) {
        script = document.createElement("script");
        script.type = "application/ld+json";
        script.id = STRUCTURED_DATA_ID;
        document.head.appendChild(script);
      }
      script.textContent = JSON.stringify(jsonLd);
    } else if (script) {
      script.remove();
    }
  }, [title, description, path, image, jsonLd]);
}
