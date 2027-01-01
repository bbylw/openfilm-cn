let docsModulePromise: Promise<typeof import("../pages/DocsPage")> | null = null;

/** Lazily load the manual page chunk once and cache the promise. */
export function loadDocsPage() {
  if (!docsModulePromise) {
    docsModulePromise = import("../pages/DocsPage").catch((error) => {
      docsModulePromise = null;
      throw error;
    });
  }
  return docsModulePromise;
}

/** Warm the manual page chunk on pointer hover or keyboard focus. */
export function prefetchDocs() {
  void loadDocsPage();
}
