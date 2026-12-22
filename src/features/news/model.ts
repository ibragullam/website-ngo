import { z } from "zod";

// Source metadata is separate from editable CMS copy and survives status changes.
export const sourceKey = (id: string) => "news:source:" + id;
export const featureKey = (id: string) => "news:featured:" + id;
export const instagramUrl = /^https:\/\/(?:www\.)?instagram\.com\/(?:handinhandea_tz\/)?(?:p|reel|tv)\/([A-Za-z0-9_-]{3,64})\/?(?:\?[^\s#]*)?$/;
export const sourceSchema = z.object({
  url: z.string().max(600).regex(instagramUrl),
  date: z.iso.date(),
  caption: z.string().max(50000).refine(value => !!value.trim()),
  mediaId: z.string().uuid(),
});

export type Source = z.infer<typeof sourceSchema>;
export function sourceDate(source: Source) {
  // Use the displayed calendar day. Do not infer a posting time from the import.
  return new Date(source.date + "T00:00:00Z");
}

export function hashtags(caption: string) {
  return [...new Set(caption.match(/#[\p{L}\p{M}\p{N}_]+/gu) ?? [])];
}

export type Story = {
  title: string;
  excerpt: string | null;
  slug: string;
  date: string;
  category: string;
  imageUrl: string | null;
  imageAlt: string;
  sourceUrl: string | null;
  featured: boolean;
};

export const labels = {
  en: {news:"News & Updates", read:"Read more", all:"View all news & updates", previous:"Previous story", next:"Next story", source:"View on Instagram", caption:"Original Instagram caption", loading:"Loading news", latest:"Latest stories"},
  sw: {news:"Habari na taarifa", read:"Soma zaidi", all:"Tazama habari na taarifa zote", previous:"Habari iliyotangulia", next:"Habari inayofuata", source:"Tazama kwenye Instagram", caption:"Maelezo ya awali ya Instagram", loading:"Inapakia habari", latest:"Habari mpya"},
  fr: {news:"Actualités", read:"Lire la suite", all:"Voir toutes les actualités", previous:"Article précédent", next:"Article suivant", source:"Voir sur Instagram", caption:"Légende Instagram originale", loading:"Chargement des actualités", latest:"Derniers articles"},
};

export function storyPhoto(slug:string, media:{storageKey:string}|null) {
  if(media) return "/uploads/cms/"+media.storageKey;
  return slug==="tackling-malnutrition-champs-data-to-action" ? "/news-champs-malnutrition.jpg" : null;
}
