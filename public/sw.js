// 早良郡志 現代語訳：ホーム画面アイコン用の最小限のサービスワーカー。
// 通信はそのままネットに流すだけで、データの保存・通知・追跡は一切行いません。
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));
self.addEventListener('fetch', () => {});
