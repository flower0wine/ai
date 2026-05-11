import { defineConfig } from 'wxt';

// See https://wxt.dev/api/config.html
export default defineConfig({
  modules: ['@wxt-dev/module-react'],
  manifest: {
    name: 'AI SDK Web Extension',
    description: 'Extract page context and connect it to local AI workflows.',
    permissions: ['activeTab', 'nativeMessaging', 'sidePanel'],
    host_permissions: [
      '<all_urls>',
      'http://127.0.0.1/*',
      'http://localhost/*',
    ],
    action: {
      default_title: 'AI SDK Web Extension',
    },
  },
});
