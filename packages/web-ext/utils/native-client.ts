import type { LocalAiResponse } from './extension-messages';

const nativeHostName = 'ai_sdk_web_ext_host';

export function requestLocalAi({
  prompt,
  pageMarkdown,
}: {
  prompt: string;
  pageMarkdown?: string;
}): Promise<LocalAiResponse> {
  return new Promise((resolve, reject) => {
    const port = browser.runtime.connectNative(nativeHostName);

    port.onMessage.addListener(message => {
      resolve(message as LocalAiResponse);
      port.disconnect();
    });

    port.onDisconnect.addListener(() => {
      const message = browser.runtime.lastError?.message;

      if (message != null) {
        reject(new Error(message));
      }
    });

    port.postMessage({
      type: 'chat',
      prompt,
      pageMarkdown,
    });
  });
}
