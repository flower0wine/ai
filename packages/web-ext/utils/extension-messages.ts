export type PageSnapshot = {
  title: string;
  url: string;
  html: string;
  text: string;
};

export type ExtractPageRequest = {
  type: 'EXTRACT_PAGE';
};

export type ExtractPageResponse = {
  markdown: string;
  snapshot: PageSnapshot;
};

export type LocalAiRequest = {
  type: 'LOCAL_AI_REQUEST';
  prompt: string;
  pageMarkdown?: string;
};

export type LocalAiResponse = {
  content: string;
};

export type ExtensionRequest = ExtractPageRequest | LocalAiRequest;
