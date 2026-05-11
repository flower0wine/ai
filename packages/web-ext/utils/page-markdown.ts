import MarkdownIt from 'markdown-it';
import TurndownService from 'turndown';

const turndown = new TurndownService({
  codeBlockStyle: 'fenced',
  headingStyle: 'atx',
});

const markdown = new MarkdownIt({
  breaks: true,
  html: false,
  linkify: true,
});

turndown.remove(['script', 'style', 'noscript', 'template', 'canvas']);
turndown.addRule('removeSvg', {
  filter: node => node.nodeName === 'SVG',
  replacement: () => '',
});

export function htmlToMarkdown(html: string): string {
  return turndown
    .turndown(html)
    .replace(/\n{3,}/g, '\n\n')
    .trim();
}

export function renderMarkdown(markdownText: string): string {
  return markdown.render(markdownText);
}
