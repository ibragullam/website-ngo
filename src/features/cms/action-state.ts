export type CmsActionState = {
  error: string | null;
  success?: string;
  version?: string;
};

export const initialCmsActionState: CmsActionState = { error: null };
