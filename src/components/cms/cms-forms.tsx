"use client";
import {describeImage} from "@/features/cms/documents";
import {Composer} from "./composer";

import { ConfirmButton } from "@/components/ui/confirm-button";
export { ConfirmButton as CmsConfirmButton } from "@/components/ui/confirm-button";

import { PasswordField } from "@/components/ui/password-field";

import Image from "next/image";
import { useActionState, useEffect, useRef, useState } from "react";

import {
  deleteCmsMedia,
  deleteCmsUser,
  saveCmsSettings,
  saveCmsUser,
  uploadCmsMedia,
} from "@/features/cms/account-actions";
import {
  saveCmsCategory,
  saveCmsPage,
  saveCmsPost,
  saveCmsTag,
} from "@/features/cms/content-actions";
import { initialCmsActionState } from "@/features/cms/action-state";
import { locales } from "@/lib/locales";

type CmsContentValues = {
  version?: string;
  source?: import("@/features/news/model").Source;
  featured?: boolean;
  id?: string;
  title?: string;
  slug?: string;
  locale?: string;
  excerpt?: string | null;
  content?: string;
  publishAt?:string; owner?:string;
  status?: string;
  seoTitle?: string | null;
  seoDescription?: string | null;
  featuredMediaId?: string | null;
  categoryIds?: string[];
  tags?: string;
};

function ActionNotice({
  error,
  success,
}: {
  error: string | null;
  success?: string;
}) {
  const [dismissedKey, setDismissedKey] = useState<string | null>(null);
  const key = error ? `error:${error}` : success ? `success:${success}` : null;
  useEffect(() => {
    if (!key) return;
    const timeout = window.setTimeout(() => setDismissedKey(key), 4500);
    return () => window.clearTimeout(timeout);
  }, [key]);

  if (!key || dismissedKey === key) return null;
  return (
    <div
      aria-live="polite"
      className={error ? "cms-toast cms-toast-error" : "cms-toast cms-toast-success"}
      role={error ? "alert" : "status"}
    >
      <span>{error || success}</span>
      <button aria-label="Dismiss notification" onClick={() => setDismissedKey(key)} type="button">
        <span aria-hidden="true">×</span>
      </button>
    </div>
  );
}

function MarkdownEditor({ defaultValue }: { defaultValue?: string }) {
  const [content, setContent] = useState(defaultValue ?? "");
  const textarea = useRef<HTMLTextAreaElement>(null);

  function insert(before: string, after = "") {
    const element = textarea.current;
    if (!element) return;
    const start = element.selectionStart;
    const end = element.selectionEnd;
    const selected = content.slice(start, end);
    const replacement = selected || "text";
    const next = `${content.slice(0, start)}${before}${replacement}${after}${content.slice(end)}`;
    setContent(next);
    requestAnimationFrame(() => {
      element.focus();
      const selectionStart = start + before.length;
      element.setSelectionRange(
        selectionStart,
        selectionStart + replacement.length
      );
    });
  }

  function prefixLine(prefix: string) {
    const element = textarea.current;
    if (!element) return;
    const start = element.selectionStart;
    const lineStart = content.lastIndexOf("\n", start - 1) + 1;
    setContent(`${content.slice(0, lineStart)}${prefix}${content.slice(lineStart)}`);
    requestAnimationFrame(() => {
      element.focus();
      element.setSelectionRange(start + prefix.length, start + prefix.length);
    });
  }

  return (
    <div className="cms-rich-editor">
      <div aria-label="Formatting toolbar" className="cms-editor-toolbar">
        <button onClick={() => prefixLine("## ")} type="button">H2</button>
        <button onClick={() => insert("**", "**")} type="button"><strong>B</strong></button>
        <button onClick={() => insert("*", "*")} type="button"><em>I</em></button>
        <button onClick={() => prefixLine("- ")} type="button">• List</button>
        <button onClick={() => insert("[", "](https://)")} type="button">Link</button>
      </div>
      <textarea
        aria-label="Content"
          className="cms-input cms-textarea cms-content-editor"
        maxLength={50_000}
        name="content"
        onChange={(event) => setContent(event.currentTarget.value)}
        ref={textarea}
        required
        rows={18}
        value={content}
      />
      <small>
        Formatting uses Markdown: headings, bold, italic, lists, and links.
      </small>
    </div>
  );
}

export function CmsContentForm({
  kind,
  values = {},
  categories = [],
  media = [],
}: {
  kind: "post" | "page";
  values?: CmsContentValues;
  categories?: { id: string; name: string }[];
  media?: { id: string; originalName: string; url: string }[];
}) {
  const [importing, setImporting] = useState(false);
  const [caption, setCaption] = useState("");
  const [image, setImage] = useState(values.featuredMediaId ?? "");
  const photo = media.find(item=>item.id===image);
  const saveAction = kind === "post" ? saveCmsPost : saveCmsPage;
  const [version, setVersion] = useState(values.version);
  const [dirty, setDirty] = useState(false);
  const [state, formAction, pending] = useActionState(
    async (previous: typeof initialCmsActionState, data: FormData) => {
      const result = await saveAction(previous, data);
      if (!result.error) {
        setVersion(result.version);
        setDirty(false);
      }
      return result;
    }, initialCmsActionState
  );
  useEffect(() => {
    if (!dirty) return;
    function warn(event: BeforeUnloadEvent) {
      event.preventDefault();
      event.returnValue = true;
    }
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);
  return (
    <form action={formAction} className="cms-form" aria-busy={pending}
      onChange={()=>setDirty(true)} onReset={event=>event.preventDefault()}>
      {version && <input type="hidden" name="version" value={version}/>}
      <fieldset disabled={pending} style={{display:"contents"}}>
      {values.id ? <input name="id" type="hidden" value={values.id} /> : null}
      <div className="cms-form-grid">
        {kind==="post" && <fieldset className="cms-field cms-field-wide news-import">
          <legend>News placement and source</legend>
          <label><input name="featured" type="checkbox" defaultChecked={values.featured}/> Feature in the news carousel</label>
          {!values.id && <label><input name="importInstagram" type="checkbox" checked={importing}
            onChange={event=>setImporting(event.target.checked)}/> Import an authorized Instagram post</label>}
          {importing && <>
            <p>Use an original post from @handinhandea_tz. Upload its approved photograph or video thumbnail in <a href="/admin/cms/media" target="_blank" rel="noreferrer">Media</a> before starting. Choose the file below.</p>
            <label>Original Instagram post or reel URL<input name="instagramUrl" className="cms-input" type="url" required maxLength={600}/></label>
            <label>Original publication date<input name="instagramDate" className="cms-input" type="date" required/></label>
            <label>Original caption with hashtags<textarea name="content" className="cms-input" required rows={7} maxLength={50000}
              value={caption} onChange={event=>setCaption(event.target.value)}/></label>
            <p>Write a factual headline and short excerpt below. The source, original caption, date and media reference are saved separately from later editorial changes.</p>
            <label><input name="verified" type="checkbox" required/> I checked the source, date, caption and media against the original and have permission to publish.</label>
          </>}
          {values.source && <details><summary>Instagram original &middot; {values.source.date}</summary>
            <a href={values.source.url} target="_blank" rel="noreferrer">Open original post</a>
            <p style={{whiteSpace:"pre-wrap"}}>{values.source.caption}</p>
            {media.find(m=>m.id===values.source?.mediaId) && <a href={media.find(m=>m.id===values.source?.mediaId)?.url} target="_blank" rel="noreferrer">Original media</a>}
          </details>}
        </fieldset>}
        <label className="cms-field cms-field-wide">
          Title
          <input
            autoComplete="off"
            className="cms-input"
            defaultValue={values.title}
            maxLength={160}
            name="title"
            required
          />
        </label>
        <label className="cms-field">
          URL slug
          <input
            className="cms-input"
            defaultValue={values.slug}
            maxLength={180}
            name="slug"
            placeholder="Generated from the title"
          />
        </label>
        <label className="cms-field">
          Language
          <select className="cms-input" defaultValue={values.locale ?? "en"} name="locale">
            {locales.map((locale) => (
              <option key={locale} value={locale}>{locale.toUpperCase()}</option>
            ))}
          </select>
        </label>
        <label className="cms-field">
          Status
          <select className="cms-input" defaultValue={values.status ?? "DRAFT"} name="status">
            <option value="DRAFT">Draft</option>
            <option value="PUBLISHED">Published</option>
            <option value="ARCHIVED">Archived</option><option value="REVIEW">Submit for review</option>
          </select>
        </label>
        {!importing && !values.source && <label className="cms-field">Publish at (UTC, on publication or review approval)<input className="cms-input" type="datetime-local" name="publishAt" defaultValue={values.publishAt}/></label>}
        {kind === "post" ? (
          <label className="cms-field cms-field-wide">
            Excerpt
            <textarea
              className="cms-input cms-textarea"
              defaultValue={values.excerpt ?? ""}
              maxLength={300}
              name="excerpt" required={importing || !!values.source}
              rows={3}
            />
          </label>
        ) : null}
        {kind === "post" ? (
          <>
            <label className="cms-field">
              Categories
              <select
                className="cms-input cms-multi-select"
                defaultValue={values.categoryIds ?? []}
                multiple
                name="categoryIds"
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
              <small>Use Ctrl or Command to select more than one.</small>
            </label>
            <label className="cms-field">
              Tags
              <input
                className="cms-input"
                defaultValue={values.tags}
                maxLength={1000}
                name="tags"
                placeholder="Community, education, update"
              />
              <small>Enter tags separated by commas.</small>
            </label>
          </>
        ) : null}
        <label className="cms-field cms-field-wide">
          Featured image
          <select
            className="cms-input"
            value={image} onChange={event=>setImage(event.target.value)} required={importing || !!values.source}
            name="featuredMediaId"
          >
            <option value="">No featured image</option>
            {media.map((item) => (
              <option key={item.id} value={item.id}>{item.originalName}</option>
            ))}
          </select>
        </label>
        {photo && (importing || values.source) && <Image className="news-proof" unoptimized src={photo.url} alt={photo.originalName} width={360} height={240}/>}
        {!importing && <div className="cms-field cms-field-wide">
          <span>Content</span>
          <Composer key={values.id} identity={[values.owner,kind,values.id||values.slug||"new"].join(":")} initial={values.content} media={media}><MarkdownEditor defaultValue={values.content} /></Composer>
        </div>}
        <label className="cms-field">
          SEO title
          <input
            className="cms-input"
            defaultValue={values.seoTitle ?? ""}
            maxLength={160}
            name="seoTitle"
          />
        </label>
        <label className="cms-field">
          SEO description
          <textarea
            className="cms-input cms-textarea"
            defaultValue={values.seoDescription ?? ""}
            maxLength={300}
            name="seoDescription"
            rows={3}
          />
        </label>
      </div>
      </fieldset>
      {!pending && state.error && <div role="alert" className="staff-warning">
        {state.error} {values.id && <a href={`/admin/cms/${kind}s/${values.id}`} target="_blank" rel="noreferrer">View latest version</a>}
      </div>}
      <div className="cms-form-actions">
        <span role="status">{pending ? "Saving changes" : dirty ? "Unsaved changes" : state.success}</span>
        <button className="cms-button cms-button-primary" disabled={pending} type="submit">
          {pending ? "Saving…" : values.id ? "Save changes" : `Create ${kind}`}
        </button>
      </div>
    </form>
  );
}

export function CmsTaxonomyForm({
  kind,
  values,
}: {
  kind: "category" | "tag";
  values?: { id?: string; name?: string; slug?: string; description?: string | null };
}) {
  const saveAction = kind === "category" ? saveCmsCategory : saveCmsTag;
  const [state, formAction, pending] = useActionState(
    saveAction,
    initialCmsActionState
  );
  return (
    <form action={formAction} className="cms-inline-form">
      {values?.id ? <input name="id" type="hidden" value={values.id} /> : null}
      <label className="cms-field">
        Name
        <input
          className="cms-input"
          defaultValue={values?.name}
          maxLength={kind === "category" ? 80 : 60}
          name="name"
          required
        />
      </label>
      <label className="cms-field">
        Slug
        <input
          className="cms-input"
          defaultValue={values?.slug}
          maxLength={kind === "category" ? 100 : 80}
          name="slug"
          placeholder="Generated from the name"
        />
      </label>
      {kind === "category" ? (
        <label className="cms-field">
          Description
          <input
            className="cms-input"
            defaultValue={values?.description ?? ""}
            maxLength={300}
            name="description"
          />
        </label>
      ) : null}
      <ActionNotice error={state.error} success={state.success} />
      <button className="cms-button cms-button-primary" disabled={pending} type="submit">
        {pending ? "Saving…" : values?.id ? "Save" : `Add ${kind}`}
      </button>
    </form>
  );
}

export function CmsUserForm({
  values,
}: {
  values?: {
    id?: string;
    name?: string;
    username?: string | null;
    email?: string;
    roleName?: string;
    isActive?: boolean;
  };
}) {
  const [state, formAction, pending] = useActionState(
    saveCmsUser,
    initialCmsActionState
  );
  return (
    <form action={formAction} className="cms-form">
      {values?.id ? <input name="id" type="hidden" value={values.id} /> : null}
      <div className="cms-form-grid">
        <label className="cms-field">
          Full name
          <input className="cms-input" defaultValue={values?.name} maxLength={100} name="name" required />
        </label>
        <label className="cms-field">
          Username
          <input
            autoComplete="username"
            className="cms-input"
            defaultValue={values?.username ?? ""}
            maxLength={32}
            name="username"
            pattern="[a-zA-Z0-9][a-zA-Z0-9._-]{2,31}"
            required
          />
        </label>
        <label className="cms-field">
          Email
          <input
            autoComplete="email"
            className="cms-input"
            defaultValue={values?.email}
            maxLength={254}
            name="email"
            required
            type="email"
          />
        </label>
        <label className="cms-field">
          {values?.id ? "Change password (optional)" : "Password"}
          <PasswordField
            autoComplete={values?.id ? "new-password" : "new-password"}
            className="cms-input"
            minLength={14}
            name="password"
            required={!values?.id}
            
          />
          <small>Use at least 14 characters.</small>
        </label>
        <label className="cms-field">
          Role
          <select className="cms-input" defaultValue={values?.roleName ?? "Editor"} name="roleName">
            <option>Super Admin</option>
            <option>Admin</option>
            <option>Editor</option>
          </select>
        </label>
        <label className="cms-checkbox-field">
          <input defaultChecked={values?.isActive ?? true} name="isActive" type="checkbox" />
          Active account
        </label>
      </div>
      <ActionNotice error={state.error} success={state.success} />
      <button className="cms-button cms-button-primary" disabled={pending} type="submit">
        {pending ? "Saving…" : values?.id ? "Save user" : "Create user"}
      </button>
    </form>
  );
}

type CmsSettingsValues = Record<string, string>;

export function CmsSettingsForm({
  values,
  media,
}: {
  values: CmsSettingsValues;
  media: { id: string; originalName: string }[];
}) {
  const [state, formAction, pending] = useActionState(
    saveCmsSettings,
    initialCmsActionState
  );
  const fields: { key: string; label: string; type?: string }[] = [
    { key: "websiteName", label: "Website name" },
    { key: "siteUrl", label: "Website URL", type: "url" },
    { key: "seoTitle", label: "Default SEO title" },
    { key: "seoDescription", label: "Default SEO description" },
    { key: "facebookUrl", label: "Facebook URL", type: "url" },
    { key: "instagramUrl", label: "Instagram URL", type: "url" },
    { key: "linkedinUrl", label: "LinkedIn URL", type: "url" },
  ];
  return (
    <form action={formAction} className="cms-form">
      <div className="cms-form-grid">
        {fields.map((field) => (
          <label className="cms-field" key={field.key}>
            {field.label}
            <input
              className="cms-input"
              defaultValue={values[field.key] ?? ""}
              maxLength={300}
              name={field.key}
              type={field.type ?? "text"}
            />
          </label>
        ))}
        <label className="cms-field">
          Website logo
          <select className="cms-input" defaultValue={values.logoMediaId ?? ""} name="logoMediaId">
            <option value="">Use the default logo</option>
            {media.map((item) => (
              <option key={item.id} value={item.id}>{item.originalName}</option>
            ))}
          </select>
        </label>
        <label className="cms-field">
          Homepage news title
          <input
            className="cms-input"
            defaultValue={values.newsSectionTitle || "News & Updates"}
            maxLength={100}
            name="newsSectionTitle"
          />
        </label>
        <label className="cms-field">
          Homepage news items
          <select
            className="cms-input"
            defaultValue={values.newsSectionCount || "7"}
            name="newsSectionCount"
          >
            {Array.from({ length: 10 }, (_, index) => index + 1).map((count) => (
              <option key={count} value={count}>{count}</option>
            ))}
          </select>
        </label>
        <label className="cms-checkbox-field">
          <input
            defaultChecked={values.newsSectionEnabled !== "false"}
            name="newsSectionEnabled"
            type="checkbox"
          />
          Show News & Updates on the homepage
        </label>
        <label className="cms-checkbox-field">
          <input
            defaultChecked={values.maintenanceMode === "true"}
            name="maintenanceMode"
            type="checkbox"
          />
          Enable maintenance mode
        </label>
      </div>
      <ActionNotice error={state.error} success={state.success} />
      <button className="cms-button cms-button-primary" disabled={pending} type="submit">
        {pending ? "Saving…" : "Save settings"}
      </button>
    </form>
  );
}

export function CmsMediaUploadForm() {
  const [state, formAction, pending] = useActionState(
    uploadCmsMedia,
    initialCmsActionState
  );
  return (
    <form action={formAction} className="cms-media-upload" encType="multipart/form-data">
      <label className="cms-field">
        Image
        <input accept="image/png,image/jpeg,image/webp" name="file" multiple required type="file" />
        <small>PNG, JPEG, or WebP; up to 5 MB per batch.</small>
      </label>
      <label className="cms-field">
        Folder
        <input className="cms-input" defaultValue="General" maxLength={60} name="folder" />
      </label>
      <label className="cms-field">
        Alt text
        <input className="cms-input" maxLength={180} name="altText" />
      </label>
      <ActionNotice error={state.error} success={state.success} />
      <button className="cms-button cms-button-primary" disabled={pending} type="submit">
        {pending ? "Uploading…" : "Upload image"}
      </button>
    </form>
  );
}

export function CmsMediaCard({
  media,
}: {
  media: {
    id: string;
    url: string;
    originalName: string;
    folder: string;
    altText: string | null;
    createdAt: string; manage:boolean;tags?:string;caption?:string;sizeBytes:number; _count:{featuredPages:number;featuredPosts:number};
  };
}) {
  const [state, formAction, pending] = useActionState(
    deleteCmsMedia,
    initialCmsActionState
  );
  const [dimensions,measure]=useState("");
  return (
    <article className="cms-media-card">
      <Image
        onLoad={e=>measure(e.currentTarget.naturalWidth+" × "+e.currentTarget.naturalHeight)}
        alt={media.altText ?? media.originalName}
        height={220}
        src={media.url}
        unoptimized
        width={320}
      />
      <div className="cms-media-card-info">
        <strong title={media.originalName}>{media.originalName}</strong>
        <span>{media.folder} · {Math.ceil(media.sizeBytes/1024)} KB · Featured in {media._count.featuredPages+media._count.featuredPosts}</span>
        <time dateTime={media.createdAt}>
          {new Date(media.createdAt).toLocaleDateString()}
        </time>
        <span>{dimensions}</span>{media.manage&&<details><summary>Edit details</summary><form className="studio" action={describeImage}><input type="hidden" name="id" value={media.id}/><label>Alt text<input name="alt" maxLength={180} defaultValue={media.altText||""}/></label><label>Folder<input required name="folder" defaultValue={media.folder} maxLength={60}/></label><label>Caption<input name="caption" defaultValue={media.caption}/></label><label>Tags<input name="tags" defaultValue={media.tags}/></label><button>Save details</button></form></details>}
        <a href={media.url} rel="noreferrer" target="_blank">Open image</a>
        {media.manage&&<form action={formAction}>
          <input name="id" type="hidden" value={media.id} />
          <ConfirmButton disabled={pending} message={"Delete this image?"}>{pending ? "Deleting…" : "Delete"}</ConfirmButton>
        </form>}
        <ActionNotice error={state.error} success={state.success} />
      </div>
    </article>
  );
}

export function CmsDeleteUserForm({
  id,
  name,
}: {
  id: string;
  name: string;
}) {
  const [state, formAction, pending] = useActionState(
    deleteCmsUser,
    initialCmsActionState
  );
  return (
    <form action={formAction}>
      <input name="id" type="hidden" value={id} />
      <ConfirmButton disabled={pending} message={`Delete user “${name}”?`}>{pending ? "Deleting…" : "Delete"}</ConfirmButton>
      <ActionNotice error={state.error} success={state.success} />
    </form>
  );
}

