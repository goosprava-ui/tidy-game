import { defineConfig } from '@apps-in-toss/web-framework/config';

export default defineConfig({
  appName: 'momo-photo-album', // 앱인토스 콘솔에 등록한 앱 이름과 같아야 해요
  permissions: [],
  navigationBar: { withBackButton: true, withHomeButton: false, withTitle: true },
  webView: { bounces: false, pullToRefreshEnabled: false, overScrollMode: 'never', allowsBackForwardNavigationGestures: false },
  webBundleDir: 'dist',
});
