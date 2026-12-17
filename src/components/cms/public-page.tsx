import Image from "next/image";
import { MarkdownContent } from "@/components/cms/markdown-content";
export function CmsPageContent({page}:{page:{title:string;content:string;featuredMedia:{storageKey:string;altText:string|null}|null}}){
  return (
    <article className="cms-public-page">
      <div className="site-container">
        {page.featuredMedia ? (
          <Image
            alt={page.featuredMedia.altText ?? page.title}
            className="cms-public-page-image"
            height={600}
            src={`/uploads/cms/${page.featuredMedia.storageKey}`}
            unoptimized
            width={1200}
          />
        ) : null}
        <h1>{page.title}</h1>
        <MarkdownContent content={page.content} />
      </div>
    </article>
  );
}
