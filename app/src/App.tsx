import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEMO_ENERGY_DAYS,
  DEMO_FIXTURES,
  DEMO_RUNTIME,
  DEMO_SPARKLINES,
  getDemoAlerts,
  getDemoHistory,
} from './data/fixtures';
import { buildFarmerTranscript, VOICE_LANGUAGES } from './i18n/speechPacks';
import {
  computeAlarmState,
  LANG_CODES,
  TRANSLATIONS,
} from './i18n/translations';
import type {
  AlertItem,
  ChartHours,
  EnergyDay,
  HistoryPoint,
  LanguageIndex,
  PageId,
  ReadingKey,
  RuntimeBreakdown,
  ScenarioIndex,
  SourceMode,
  SpeakerStatus,
  TelemetryFrame,
  VoiceGender,
  VoiceLangCode,
  VoiceSpeedPreset,
} from './types/telemetry';
import {
  speakNeuralTts,
  speakVoiceSamplePreview,
  stopAllSpeech,
  type BackendTtsCapabilities,
} from './utils/speech';
import { Sidebar } from './components/Sidebar';
import { Header } from './components/Header';
import { SpeakerBar } from './components/SpeakerBar';
import { HeroCard } from './components/HeroCard';
import { OxygenGauge } from './components/OxygenGauge';
import { MetricTile } from './components/MetricTile';
import { OxygenTrendChart } from './components/OxygenTrendChart';
import { AeratorDonut } from './components/AeratorDonut';
import { EnergyBars } from './components/EnergyBars';
import { DetailRack } from './components/DetailRack';
import { WelcomeOverlay } from './components/WelcomeOverlay';
import { WaterQualityView } from './components/views/WaterQualityView';
import { AeratorsView } from './components/views/AeratorsView';
import { EnergyView } from './components/views/EnergyView';
import { AlertsView } from './components/views/AlertsView';
import { LanguageVoiceView } from './components/views/LanguageVoiceView';

function loadStoredUiLang(): LanguageIndex {
  try {
    const num = Number(localStorage.getItem('msui'));
    if (num === 0 || num === 1 || num === 2) return num;
  } catch {
    // ignore
  }
  return 0;
}

function loadStoredVoiceLang(): VoiceLangCode {
  try {
    const saved = localStorage.getItem('msvoicelang');
    if (saved && VOICE_LANGUAGES.some((l) => l.code === saved)) {
      return saved as VoiceLangCode;
    }
  } catch {
    // ignore
  }
  return 'kn-IN';
}

function loadStoredGender(): VoiceGender {
  try {
    const saved = localStorage.getItem('msgender');
    if (saved === 'male' || saved === 'female') return saved;
  } catch {
    // ignore
  }
  return 'female';
}

function loadStoredSpeed(): VoiceSpeedPreset {
  try {
    const saved = localStorage.getItem('msspeed');
    if (saved === 'slow' || saved === 'normal' || saved === 'fast') return saved;
  } catch {
    // ignore
  }
  return 'normal';
}

function emptyFrame(source: 'usb' | 'device'): TelemetryFrame {
  return {
    version: 1,
    source,
    pondId: 'pond-01',
    deviceId: source === 'usb' ? 'usb-bench' : 'device-unknown',
    bootId: 'none',
    seq: 0,
    measuredAt: new Date().toISOString(),
    doMgL: null,
    doQuality: 'missing',
    tempC: null,
    forecast30MgL: null,
    modelId: null,
    primary: { request: null, feedback: 'unknown' },
    backup: { request: null, feedback: 'absent' },
    currentA: null,
    load: null,
    ph: null,
    tdsMgL: null,
    energyKWh: null,
    energySource: null,
  };
}

export function App() {
  const initialUsb =
    typeof window !== 'undefined' && window.location.search === '?usb';

  const [uiLang, setUiLang] = useState<LanguageIndex>(loadStoredUiLang);
  const [voiceLang, setVoiceLang] = useState<VoiceLangCode>(loadStoredVoiceLang);
  const [voiceGender, setVoiceGender] = useState<VoiceGender>(loadStoredGender);
  const [voiceSpeed, setVoiceSpeed] = useState<VoiceSpeedPreset>(loadStoredSpeed);
  const [allowEspeakFallback, setAllowEspeakFallback] = useState<boolean>(() => {
    try {
      return localStorage.getItem('msespeakfallback') === 'true';
    } catch {
      return false;
    }
  });

  const [mode, setMode] = useState<SourceMode>(initialUsb ? 'usb' : 'demo');
  const [scenario, setScenario] = useState<ScenarioIndex>(0);
  const [page, setPage] = useState<PageId>(0);
  const [hours, setHours] = useState<ChartHours>(6);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>([]);
  const [ttsCapabilities, setTtsCapabilities] =
    useState<BackendTtsCapabilities | null>(null);
  const [speakerStatus, setSpeakerStatus] = useState<SpeakerStatus>('Ready');
  const [engineDetail, setEngineDetail] = useState<string>('');
  const [transcript, setTranscript] = useState('');
  const [lastSpeechTarget, setLastSpeechTarget] = useState<
    ReadingKey | 'summary' | 'all' | null
  >(null);

  const [usbFrame, setUsbFrame] = useState<TelemetryFrame>(() =>
    emptyFrame('usb')
  );
  const [usbAgeSec, setUsbAgeSec] = useState<number>(Infinity);

  const [liveFrame, setLiveFrame] = useState<TelemetryFrame>(() =>
    emptyFrame('device')
  );
  const [liveAgeSec, setLiveAgeSec] = useState<number>(Infinity);
  const [liveHistory, setLiveHistory] = useState<HistoryPoint[]>([]);
  const [liveAlerts, setLiveAlerts] = useState<AlertItem[]>([]);
  const [liveRuntime, setLiveRuntime] = useState<RuntimeBreakdown>({
    primaryOnlyH: 0,
    backupOnlyH: 0,
    simultaneousH: 0,
    offH: 0,
    unknownH: 24,
    windowH: 24,
  });
  const [liveEnergyDays, setLiveEnergyDays] = useState<EnergyDay[]>([]);

  const [introVisible, setIntroVisible] = useState<boolean>(() => {
    if (initialUsb) return false;
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return false;
    }
    return true;
  });

  const prevAlarmRef = useRef<string>('ok');

  useEffect(() => {
    document.documentElement.lang = LANG_CODES[uiLang];
  }, [uiLang]);

  useEffect(() => {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const synth = window.speechSynthesis;
    const refresh = () => setVoices(synth.getVoices());
    refresh();
    synth.addEventListener('voiceschanged', refresh);
    return () => synth.removeEventListener('voiceschanged', refresh);
  }, []);

  useEffect(() => {
    fetch('/api/v1/tts/capabilities', { cache: 'no-store' })
      .then((r) => (r.ok ? r.json() : null))
      .then((cap) => {
        if (cap) setTtsCapabilities(cap);
      })
      .catch(() => {
        // Backend offline
      });
  }, []);

  useEffect(() => {
    if (mode !== 'usb') return;
    let active = true;

    const pollUsb = async () => {
      try {
        let res = await fetch('/api/usb/latest', {
          cache: 'no-store',
          signal: AbortSignal.timeout(2500),
        });
        if (!res.ok) {
          res = await fetch('/latest', {
            cache: 'no-store',
            signal: AbortSignal.timeout(2500),
          });
        }
        const json = await res.json();
        if (!active) return;
        const tempVal =
          typeof json?.data?.tempC === 'number' && Number.isFinite(json.data.tempC)
            ? json.data.tempC
            : null;
        const ageVal =
          typeof json?.age === 'number' && Number.isFinite(json.age)
            ? json.age
            : Infinity;
        setUsbFrame((prev) => ({
          ...prev,
          source: 'usb',
          tempC: tempVal,
          measuredAt: new Date().toISOString(),
        }));
        setUsbAgeSec(ageVal);
      } catch {
        if (!active) return;
        setUsbAgeSec(Infinity);
      }
    };

    pollUsb();
    const id = window.setInterval(pollUsb, 1000);
    return () => {
      active = false;
      window.clearInterval(id);
    };
  }, [mode]);

  const refreshLive = useCallback(async () => {
    try {
      const [latestRes, histRes, alertsRes] = await Promise.all([
        fetch('/api/v1/ponds/pond-01/latest', {
          cache: 'no-store',
          signal: AbortSignal.timeout(3000),
        }),
        fetch(`/api/v1/ponds/pond-01/history?hours=${hours}`, {
          cache: 'no-store',
          signal: AbortSignal.timeout(3000),
        }),
        fetch('/api/v1/ponds/pond-01/alerts', {
          cache: 'no-store',
          signal: AbortSignal.timeout(3000),
        }),
      ]);

      if (latestRes.status === 204) {
        setLiveFrame(emptyFrame('device'));
        setLiveAgeSec(Infinity);
      } else if (latestRes.ok) {
        const latestJson = await latestRes.json();
        if (latestJson?.frame) {
          setLiveFrame(latestJson.frame);
          setLiveAgeSec(
            typeof latestJson.ageSec === 'number' ? latestJson.ageSec : Infinity
          );
        }
      }

      if (histRes.ok) {
        const histJson = await histRes.json();
        if (Array.isArray(histJson?.points)) setLiveHistory(histJson.points);
        if (histJson?.runtime) setLiveRuntime(histJson.runtime);
        if (Array.isArray(histJson?.energyDays)) setLiveEnergyDays(histJson.energyDays);
      }

      if (alertsRes.ok) {
        const alertsJson = await alertsRes.json();
        if (Array.isArray(alertsJson?.alerts)) setLiveAlerts(alertsJson.alerts);
      }
    } catch {
      setLiveAgeSec((prev) => (Number.isFinite(prev) ? prev + 5 : Infinity));
    }
  }, [hours]);

  useEffect(() => {
    if (mode !== 'live') return;
    refreshLive();
    const id = window.setInterval(refreshLive, 5000);
    return () => window.clearInterval(id);
  }, [mode, refreshLive]);

  const activeFrame =
    mode === 'demo'
      ? DEMO_FIXTURES[scenario]
      : mode === 'usb'
        ? usbFrame
        : liveFrame;
  const activeAgeSec =
    mode === 'demo' ? 0 : mode === 'usb' ? usbAgeSec : liveAgeSec;

  const activeHistory = useMemo(() => {
    if (mode === 'demo') return getDemoHistory(scenario);
    if (mode === 'usb') return [];
    return liveHistory;
  }, [mode, scenario, liveHistory]);

  const activeAlerts = useMemo(() => {
    if (mode === 'demo') return getDemoAlerts(scenario);
    if (mode === 'usb') {
      if (usbAgeSec > 15 || usbFrame.tempC === null) {
        return [
          {
            id: 'usb-stale',
            code: 'USB_UNAVAILABLE',
            severity: 'warning' as const,
            titleKey: 'stale',
            detail: 'USB bridge has no fresh temperature packet (>15 s).',
            openedAt: new Date().toISOString(),
            clearedAt: null,
            acknowledgedAt: null,
          },
        ];
      }
      return [];
    }
    return liveAlerts;
  }, [mode, scenario, usbAgeSec, usbFrame.tempC, liveAlerts]);

  const activeRuntime = mode === 'demo' ? DEMO_RUNTIME : liveRuntime;
  const activeEnergyDays = mode === 'demo' ? DEMO_ENERGY_DAYS : liveEnergyDays;

  const alarmState = computeAlarmState(activeFrame, mode, activeAgeSec);
  const hasActiveAlert = alarmState !== 'ok' && alarmState !== 'usb';

  const speechCallbacks = useMemo(
    () => ({
      onStatus: (status: SpeakerStatus, detail?: string) => {
        setSpeakerStatus(status);
        setEngineDetail(detail ?? '');
      },
    }),
    []
  );

  useEffect(() => {
    const prev = prevAlarmRef.current;
    if (prev !== alarmState) {
      prevAlarmRef.current = alarmState;
      stopAllSpeech(speechCallbacks);
      setTranscript('');
      setSpeakerStatus('Ready');
      if (hasActiveAlert) {
        setIntroVisible(false);
      }
    }
  }, [alarmState, hasActiveAlert, speechCallbacks]);

  const handleStopSpeech = useCallback(() => {
    stopAllSpeech(speechCallbacks);
  }, [speechCallbacks]);

  const speakTarget = useCallback(
    (target: ReadingKey | 'summary' | 'all') => {
      setLastSpeechTarget(target);
      const text = buildFarmerTranscript(
        target,
        activeFrame,
        voiceLang,
        mode,
        activeAgeSec
      );
      setTranscript(text);

      const clipKey =
        alarmState === 'low_do'
          ? 'status_low_do'
          : alarmState === 'motor_trip'
            ? 'status_motor_trip'
            : alarmState === 'probe_lost'
              ? 'status_probe_lost'
              : alarmState === 'predictive'
                ? 'status_predictive'
                : alarmState === 'stale' || alarmState === 'offline'
                  ? 'status_stale'
                  : 'status_ok';

      // Never cache dynamic sensor readings to guarantee outdated values are never replayed as current
      void speakNeuralTts({
        text,
        voiceLang,
        gender: voiceGender,
        speed: voiceSpeed,
        allowEspeakFallback,
        allowCache: false,
        clipKey,
        callbacks: speechCallbacks,
      });
    },
    [
      activeFrame,
      voiceLang,
      mode,
      activeAgeSec,
      alarmState,
      voiceGender,
      voiceSpeed,
      allowEspeakFallback,
      speechCallbacks,
    ]
  );

  const handleRepeatSpeech = useCallback(() => {
    speakTarget(lastSpeechTarget ?? 'summary');
  }, [lastSpeechTarget, speakTarget]);

  const handlePreviewVoiceSample = useCallback(
    (targetCode: VoiceLangCode) => {
      void speakVoiceSamplePreview({
        voiceLang: targetCode,
        gender: voiceGender,
        speed: voiceSpeed,
        allowEspeakFallback,
        callbacks: speechCallbacks,
      }).then((sampleText) => setTranscript(sampleText));
    },
    [voiceGender, voiceSpeed, allowEspeakFallback, speechCallbacks]
  );

  const handleChangeUiLang = (lang: LanguageIndex) => {
    handleStopSpeech();
    setSpeakerStatus('Ready');
    setUiLang(lang);
    try {
      localStorage.setItem('msui', String(lang));
    } catch {
      // ignore
    }
  };

  const handleChangeVoiceLang = (lang: VoiceLangCode) => {
    handleStopSpeech();
    setSpeakerStatus('Ready');
    setVoiceLang(lang);
    try {
      localStorage.setItem('msvoicelang', lang);
    } catch {
      // ignore
    }
  };

  const handleChangeVoiceGender = (g: VoiceGender) => {
    handleStopSpeech();
    setSpeakerStatus('Ready');
    setVoiceGender(g);
    try {
      localStorage.setItem('msgender', g);
    } catch {
      // ignore
    }
  };

  const handleChangeVoiceSpeed = (s: VoiceSpeedPreset) => {
    setVoiceSpeed(s);
    try {
      localStorage.setItem('msspeed', s);
    } catch {
      // ignore
    }
  };

  const handleChangeAllowEspeakFallback = (allow: boolean) => {
    setAllowEspeakFallback(allow);
    try {
      localStorage.setItem('msespeakfallback', String(allow));
    } catch {
      // ignore
    }
  };

  const handleSelectSourceOrScenario = (value: string) => {
    handleStopSpeech();
    setSpeakerStatus('Ready');
    if (value === 'usb') {
      setMode('usb');
      setIntroVisible(false);
      return;
    }
    if (value === 'live') {
      setMode('live');
      setIntroVisible(false);
      return;
    }
    if (value.startsWith('demo-')) {
      const idx = Number(value.replace('demo-', '')) as ScenarioIndex;
      setMode('demo');
      setScenario(idx);
      if (idx !== 0) setIntroVisible(false);
    }
  };

  const handleNavigate = (nextPage: PageId) => {
    handleStopSpeech();
    setSpeakerStatus('Ready');
    setPage(nextPage);
    setDrawerOpen(false);
    window.scrollTo(0, 0);
  };

  const handleReplayWelcome = () => {
    handleStopSpeech();
    setSpeakerStatus('Ready');
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    setIntroVisible(true);
  };

  const handleSubmitManualCheck = async (check: {
    type: 'ph' | 'tdsMgL';
    value: number;
    instrumentId: string;
    measuredAt: string;
    operatorToken?: string;
  }): Promise<string | null> => {
    try {
      const headers: Record<string, string> = {
        'Content-Type': 'application/json',
      };
      if (check.operatorToken) {
        headers.Authorization = `Bearer ${check.operatorToken}`;
      }
      const res = await fetch('/api/v1/ponds/pond-01/checks', {
        method: 'POST',
        headers,
        body: JSON.stringify({
          type: check.type,
          value: check.value,
          instrumentId: check.instrumentId,
          measuredAt: check.measuredAt,
        }),
      });
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        return err?.detail ?? `Error (${res.status})`;
      }
      await refreshLive();
      return null;
    } catch {
      return 'Backend server not reachable.';
    }
  };

  const handleAcknowledgeAlert = async (alertId: string) => {
    try {
      await fetch(`/api/v1/ponds/pond-01/alerts/${alertId}/acknowledge`, {
        method: 'POST',
      });
      await refreshLive();
    } catch {
      // ignore
    }
  };

  const t = TRANSLATIONS[uiLang];

  const metricsRow = (
    <>
      <MetricTile
        uiLang={uiLang}
        title={t.temperatureShort}
        iconName="temp"
        accentColor="#ffd081"
        value={activeFrame.tempC}
        unitSymbol={t.unitSymbols.degC}
        measuredAt={activeFrame.measuredAt}
        mode={mode}
        ageSec={activeAgeSec}
        sparkData={DEMO_SPARKLINES.tempC}
        sparkId="ov-temp"
        onSpeak={() => speakTarget('tempC')}
      />
      <MetricTile
        uiLang={uiLang}
        title={t.phShort}
        iconName="ph"
        accentColor="#86baff"
        value={activeFrame.ph?.value ?? null}
        measuredAt={activeFrame.ph?.measuredAt}
        referenceTimeIso={activeFrame.measuredAt}
        isManual
        mode={mode}
        ageSec={activeAgeSec}
        sparkData={DEMO_SPARKLINES.ph}
        sparkId="ov-ph"
        onSpeak={() => speakTarget('ph')}
      />
      <MetricTile
        uiLang={uiLang}
        title={t.dissolvedSolidsShort}
        iconName="tds"
        accentColor="#66ecd0"
        value={activeFrame.tdsMgL?.value ?? null}
        unitSymbol={t.unitSymbols.mgL}
        measuredAt={activeFrame.tdsMgL?.measuredAt}
        referenceTimeIso={activeFrame.measuredAt}
        isManual
        mode={mode}
        ageSec={activeAgeSec}
        sparkData={DEMO_SPARKLINES.tdsMgL}
        sparkId="ov-tds"
        onSpeak={() => speakTarget('tdsMgL')}
      />
      <MetricTile
        uiLang={uiLang}
        title={t.readings.currentA}
        iconName="energy"
        accentColor="#ffa697"
        value={activeFrame.currentA}
        unitSymbol={t.unitSymbols.amp}
        measuredAt={activeFrame.measuredAt}
        mode={mode}
        ageSec={activeAgeSec}
        sparkData={DEMO_SPARKLINES.currentA(activeFrame.currentA)}
        sparkId="ov-cur"
        onSpeak={() => speakTarget('currentA')}
      />
    </>
  );

  return (
    <>
      <WelcomeOverlay
        visible={introVisible}
        uiLang={uiLang}
        onClose={() => setIntroVisible(false)}
      />

      <Sidebar
        uiLang={uiLang}
        page={page}
        onNavigate={handleNavigate}
        hasActiveAlert={hasActiveAlert}
        mode={mode}
        onReplayWelcome={handleReplayWelcome}
        drawerOpen={drawerOpen}
        onCloseDrawer={() => setDrawerOpen(false)}
      />

      <main>
        <Header
          uiLang={uiLang}
          voiceLang={voiceLang}
          onChangeUiLang={handleChangeUiLang}
          onChangeVoiceLang={handleChangeVoiceLang}
          onPreviewLanguageName={handlePreviewVoiceSample}
          page={page}
          mode={mode}
          scenario={scenario}
          onSelectSourceOrScenario={handleSelectSourceOrScenario}
          onOpenMenu={() => setDrawerOpen(true)}
        />

        <SpeakerBar
          status={speakerStatus}
          engineDetail={engineDetail}
          transcript={transcript}
          voiceLang={voiceLang}
          azureConfigured={Boolean(ttsCapabilities?.azureConfigured)}
        />

        <div className="grid" id="board">
          <HeroCard
            uiLang={uiLang}
            frame={activeFrame}
            mode={mode}
            ageSec={activeAgeSec}
            onListenSummary={() => speakTarget('summary')}
            onHearAll={() => speakTarget('all')}
            onStopSpeech={handleStopSpeech}
            onRepeatSpeech={handleRepeatSpeech}
            hasSpoken={lastSpeechTarget !== null}
          />

          <OxygenGauge
            uiLang={uiLang}
            frame={activeFrame}
            mode={mode}
            ageSec={activeAgeSec}
            onSpeak={() => speakTarget('doMgL')}
          />

          {page === 0 && (
            <>
              {metricsRow}
              {mode === 'usb' ? (
                <section className="box full">
                  <h2>{t.sourceUsb}</h2>
                  <p style={{ marginTop: 8, color: '#a6bcc2' }}>
                    {t.usbBannerHint}
                  </p>
                </section>
              ) : (
                <>
                  <OxygenTrendChart
                    uiLang={uiLang}
                    history={activeHistory}
                    frame={activeFrame}
                    hours={hours}
                    onChangeHours={setHours}
                  />
                  <AeratorDonut uiLang={uiLang} runtime={activeRuntime} />
                  <EnergyBars
                    uiLang={uiLang}
                    todayKWh={activeFrame.energyKWh}
                    energySource={activeFrame.energySource}
                    days={activeEnergyDays}
                    onSpeak={() => speakTarget('energyKWh')}
                  />
                </>
              )}
              <DetailRack
                uiLang={uiLang}
                frame={activeFrame}
                mode={mode}
                ageSec={activeAgeSec}
                onSpeakReading={(k) => speakTarget(k)}
              />
            </>
          )}

          {page === 1 && (
            <WaterQualityView
              uiLang={uiLang}
              frame={activeFrame}
              mode={mode}
              ageSec={activeAgeSec}
              history={activeHistory}
              hours={hours}
              onChangeHours={setHours}
              onSpeakReading={(k) => speakTarget(k)}
              onSubmitManualCheck={handleSubmitManualCheck}
            />
          )}

          {page === 2 && (
            <AeratorsView
              uiLang={uiLang}
              frame={activeFrame}
              mode={mode}
              ageSec={activeAgeSec}
              runtime={activeRuntime}
              onSpeakReading={(k) => speakTarget(k)}
            />
          )}

          {page === 3 && (
            <EnergyView
              uiLang={uiLang}
              frame={activeFrame}
              mode={mode}
              energyDays={activeEnergyDays}
              runtime={activeRuntime}
              onSpeakReading={(k) => speakTarget(k)}
            />
          )}

          {page === 4 && (
            <AlertsView
              uiLang={uiLang}
              frame={activeFrame}
              mode={mode}
              ageSec={activeAgeSec}
              alerts={activeAlerts}
              onAcknowledge={handleAcknowledgeAlert}
              onSpeakReading={(k) => speakTarget(k)}
            />
          )}

          {page === 5 && (
            <LanguageVoiceView
              uiLang={uiLang}
              voiceLang={voiceLang}
              voiceGender={voiceGender}
              voiceSpeed={voiceSpeed}
              allowEspeakFallback={allowEspeakFallback}
              onChangeUiLang={handleChangeUiLang}
              onChangeVoiceLang={handleChangeVoiceLang}
              onChangeVoiceGender={handleChangeVoiceGender}
              onChangeVoiceSpeed={handleChangeVoiceSpeed}
              onChangeAllowEspeakFallback={handleChangeAllowEspeakFallback}
              onPreviewVoiceSample={handlePreviewVoiceSample}
              onTestVoice={() =>
                speakTarget(mode === 'usb' ? 'tempC' : 'doMgL')
              }
              onListenSummary={() => speakTarget('summary')}
              onHearAll={() => speakTarget('all')}
              onStopSpeech={handleStopSpeech}
              onRepeatSpeech={handleRepeatSpeech}
              voices={voices}
              capabilities={ttsCapabilities}
              frame={activeFrame}
              mode={mode}
              ageSec={activeAgeSec}
            />
          )}
        </div>

        <footer>
          © Nesnad ·{' '}
          <a
            href="https://commons.wikimedia.org/wiki/File:Koiinapond-swimming-fall-2011.ogv"
            target="_blank"
            rel="noreferrer"
          >
            Koiinapond-swimming-fall-2011
          </a>{' '}
          ·{' '}
          <a
            href="https://creativecommons.org/licenses/by-sa/3.0/"
            target="_blank"
            rel="noreferrer"
          >
            CC BY-SA 3.0
          </a>{' '}
          · {t.footerCredit}
        </footer>
      </main>
    </>
  );
}

export default App;
