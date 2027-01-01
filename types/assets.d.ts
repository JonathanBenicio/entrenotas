/// <reference types="vite/client" />

declare module "*?url&inline" {
  const url: string;
  export default url;
}

interface Window {
  webkitOfflineAudioContext?: typeof OfflineAudioContext;
}
