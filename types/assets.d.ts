/// <reference types="vite/client" />

declare module "*?url&inline" {
  const url: string;
  export default url;
}

interface Window {
  webkitOfflineAudioContext?: typeof OfflineAudioContext;
}

declare const __LOCAL__: boolean;
