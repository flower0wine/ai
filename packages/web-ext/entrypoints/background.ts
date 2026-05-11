import type {
  ExtensionRequest,
  ExtractPageResponse,
} from '../utils/extension-messages';
import { requestLocalAi } from '../utils/native-client';

type ChromeWithSidePanel = typeof globalThis & {
  chrome?: {
    sidePanel?: {
      setPanelBehavior(options: {
        openPanelOnActionClick: boolean;
      }): Promise<void>;
    };
  };
};

export default defineBackground(() => {
  browser.runtime.onInstalled.addListener(() => {
    const chromeApi = (globalThis as ChromeWithSidePanel).chrome;

    void chromeApi?.sidePanel?.setPanelBehavior({
      openPanelOnActionClick: true,
    });
  });

  browser.runtime.onMessage.addListener(
    async (request: ExtensionRequest): Promise<unknown> => {
      if (request.type === 'EXTRACT_PAGE') {
        const [tab] = await browser.tabs.query({
          active: true,
          currentWindow: true,
        });

        if (tab.id == null) {
          throw new Error('No active tab found.');
        }

        return (await browser.tabs.sendMessage(tab.id, {
          type: 'GET_PAGE_MARKDOWN',
        })) as ExtractPageResponse;
      }

      if (request.type === 'LOCAL_AI_REQUEST') {
        return requestLocalAi({
          prompt: request.prompt,
          pageMarkdown: request.pageMarkdown,
        });
      }
    },
  );
});
