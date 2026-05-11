import { htmlToMarkdown } from '../utils/page-markdown';

export default defineContentScript({
  matches: ['<all_urls>'],
  main() {
    browser.runtime.onMessage.addListener(request => {
      if (request?.type !== 'GET_PAGE_MARKDOWN') {
        return;
      }

      const html =
        document.body?.innerHTML ?? document.documentElement.outerHTML;
      const snapshot = {
        title: document.title,
        url: location.href,
        html,
        text: document.body?.textContent ?? '',
      };

      return Promise.resolve({
        snapshot,
        markdown: htmlToMarkdown(html),
      });
    });
  },
});
