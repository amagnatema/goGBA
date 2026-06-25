export function createAudioContext(): AudioContext {
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) {
    throw new Error("WebAudio is unavailable in this browser.");
  }

  return new AudioContextClass();
}

declare global {
  interface Window {
    webkitAudioContext?: new () => AudioContext;
  }
}
