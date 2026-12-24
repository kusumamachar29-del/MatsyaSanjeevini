import { VOICE_LANGUAGES } from '../i18n/speechPacks';
import type {
  SpeakerStatus,
  VoiceGender,
  VoiceLangCode,
  VoiceSpeedPreset,
} from '../types/telemetry';

export interface BackendLanguageCap {
  name: string;
  nativeName: string;
  azureConfigured: boolean;
  femaleVoice: string;
  maleVoice: string;
  offlineClipsCount: number;
  offlineClipKeys: string[];
  espeakFallbackAvailable: boolean;
}

export interface BackendTtsCapabilities {
  defaultEngine: string;
  azureConfigured: boolean;
  azureRegion: string | null;
  outputFormat: string;
  cacheEnabled: boolean;
  espeakFallbackInstalled: boolean;
  languages: Record<string, BackendLanguageCap>;
}

export interface SpeakCallbacks {
  onStatus: (status: SpeakerStatus, engineDetail?: string) => void;
}

let activeTicket = 0;
let activeAudio: HTMLAudioElement | null = null;
let activeObjectUrl: string | null = null;
let activeAbort: AbortController | null = null;

export function findLocalBrowserVoice(
  voices: SpeechSynthesisVoice[],
  bcp47: VoiceLangCode
): SpeechSynthesisVoice | null {
  const norm = bcp47.replace('_', '-').toLowerCase();
  const base = norm.split('-')[0];
  const localPool = voices.filter((v) => v.localService);

  const exact = localPool.find((v) => v.lang.replace('_', '-').toLowerCase() === norm);
  if (exact) return exact;

  const sameLang = localPool.find(
    (v) => v.lang.replace('_', '-').toLowerCase().split('-')[0] === base
  );
  return sameLang ?? null;
}

export function stopAllSpeech(callbacks?: SpeakCallbacks): void {
  activeTicket++;
  if (activeAbort) {
    activeAbort.abort();
    activeAbort = null;
  }
  if (activeAudio) {
    activeAudio.pause();
    activeAudio.src = '';
    activeAudio = null;
  }
  if (activeObjectUrl) {
    URL.revokeObjectURL(activeObjectUrl);
    activeObjectUrl = null;
  }
  if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
    window.speechSynthesis.cancel();
  }
  callbacks?.onStatus('Stopped');
}

export async function speakNeuralTts(options: {
  text: string;
  voiceLang: VoiceLangCode;
  gender: VoiceGender;
  speed: VoiceSpeedPreset;
  allowEspeakFallback: boolean;
  allowCache: boolean;
  clipKey?: string;
  callbacks: SpeakCallbacks;
}): Promise<void> {
  const {
    text,
    voiceLang,
    gender,
    speed,
    allowEspeakFallback,
    allowCache,
    clipKey,
    callbacks,
  } = options;

  stopAllSpeech();
  const token = activeTicket;
  const abort = new AbortController();
  activeAbort = abort;

  const meta = VOICE_LANGUAGES.find((l) => l.code === voiceLang);
  const expectedVoice = gender === 'male' ? meta?.maleVoice : meta?.femaleVoice;
  callbacks.onStatus('Generating audio', expectedVoice ?? voiceLang);

  try {
    const res = await fetch('/api/v1/tts', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        text,
        lang: voiceLang,
        gender,
        speed,
        allowEspeakFallback,
        allowCache,
        clipKey: clipKey ?? null,
      }),
      signal: abort.signal,
    });

    if (token !== activeTicket) return;

    if (!res.ok) {
      const errBody = await res.json().catch(() => ({}));
      const detail =
        typeof errBody?.detail === 'string' && errBody.detail
          ? errBody.detail
          : 'Azure Speech credentials not configured';
      callbacks.onStatus('Voice unavailable', detail);
      return;
    }

    const engineHeader = res.headers.get('X-TTS-Engine') || 'azure-neural';
    const voiceHeader = res.headers.get('X-TTS-Voice') || expectedVoice || voiceLang;
    const sampleRate = res.headers.get('X-TTS-Sample-Rate');
    const cachedTag = res.headers.get('X-TTS-Cached') === 'true' ? ' · cached' : '';
    const srTag = sampleRate ? ` · ${Math.round(Number(sampleRate) / 1000)} kHz` : '';
    const detailLabel = `${engineHeader} · ${voiceHeader}${srTag}${cachedTag}`;

    const blob = await res.blob();
    if (token !== activeTicket || blob.size === 0) return;

    const url = URL.createObjectURL(blob);
    activeObjectUrl = url;
    const audio = new Audio(url);
    activeAudio = audio;

    await new Promise<void>((resolve, reject) => {
      audio.onplaying = () => {
        if (token === activeTicket) {
          callbacks.onStatus('Speaking', detailLabel);
        }
      };
      audio.onended = () => {
        if (token === activeTicket) {
          callbacks.onStatus('Ready', detailLabel);
        }
        resolve();
      };
      audio.onerror = () => reject(new Error('Audio playback failed'));
      audio.play().catch(reject);
    });

    if (activeObjectUrl === url) {
      URL.revokeObjectURL(url);
      activeObjectUrl = null;
    }
    if (activeAudio === audio) {
      activeAudio = null;
    }
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      return;
    }
    if (token === activeTicket) {
      callbacks.onStatus('Voice unavailable', 'Unable to reach TTS backend or play audio');
    }
  } finally {
    if (activeAbort === abort) {
      activeAbort = null;
    }
  }
}

export async function speakVoiceSamplePreview(options: {
  voiceLang: VoiceLangCode;
  gender: VoiceGender;
  speed: VoiceSpeedPreset;
  allowEspeakFallback: boolean;
  callbacks: SpeakCallbacks;
}): Promise<string> {
  const meta =
    VOICE_LANGUAGES.find((l) => l.code === options.voiceLang) ?? VOICE_LANGUAGES[0];
  await speakNeuralTts({
    text: meta.samplePreview,
    voiceLang: options.voiceLang,
    gender: options.gender,
    speed: options.speed,
    allowEspeakFallback: options.allowEspeakFallback,
    // Static non-sensor preview samples may be cached locally
    allowCache: true,
    clipKey: 'greeting',
    callbacks: options.callbacks,
  });
  return meta.samplePreview;
}
