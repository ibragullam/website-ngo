export type CmsActionState = {
  error: string | null;
  success?: string;
};

export const initialCmsActionState: CmsActionState = { error: null };
