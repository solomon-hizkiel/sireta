"use client";

import { Mic, Square } from "lucide-react";
import { useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { useI18n } from "@/components/language-provider";
import { estimatePitch, featuresFromFrames, rms } from "@sireta/ai/acoustic";
import { SAMPLE_PROMPTS } from "@sireta/ai/samples";
import type { AcousticFeatures } from "@/types";

interface Props {
  value: string;
  onChange: (value: string) => void;
  acoustic: AcousticFeatures | null;
  onAcoustic: (value: AcousticFeatures | null) => void;
}

export function ScannerInput({ value, onChange, acoustic, onAcoustic }: Props) {
  const { language, t } = useI18n();
  const [recording, setRecording] = useState(false);
  const [transcribing, setTranscribing] = useState(false);
  const mediaRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);
  const stopAudioRef = useRef<(() => void) | null>(null);

  const start = async () => {
    const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
    const context = new AudioContext();
    const source = context.createMediaStreamSource(stream);
    const analyser = context.createAnalyser();
    analyser.fftSize = 2048;
    source.connect(analyser);
    const frame = new Float32Array(analyser.fftSize);
    const energies: number[] = [];
    const pitches: number[] = [];
    const started = performance.now();
    let raf = 0;
    const tick = () => {
      analyser.getFloatTimeDomainData(frame);
      energies.push(rms(frame));
      pitches.push(estimatePitch(frame, context.sampleRate));
      raf = requestAnimationFrame(tick);
    };
    tick();
    stopAudioRef.current = () => {
      cancelAnimationFrame(raf);
      const durationSec = (performance.now() - started) / 1000;
      onAcoustic(featuresFromFrames(energies, pitches, context.sampleRate, durationSec));
      void context.close();
      stream.getTracks().forEach((track) => track.stop());
    };

    const recorder = new MediaRecorder(stream);
    chunksRef.current = [];
    recorder.ondataavailable = (event) => {
      if (event.data.size) chunksRef.current.push(event.data);
    };
    recorder.onstop = async () => {
      stopAudioRef.current?.();
      stopAudioRef.current = null;
      setRecording(false);
      const blob = new Blob(chunksRef.current, { type: recorder.mimeType || "audio/webm" });
      const file = new File([blob], "voice-note.webm", { type: blob.type });
      setTranscribing(true);
      try {
        const form = new FormData();
        form.set("audio", file);
        const res = await fetch("/api/voice-analyze", { method: "POST", body: form });
        const data = (await res.json()) as { transcript?: string | null };
        if (data.transcript) {
          onChange(value ? `${value.trim()}\n\n${data.transcript}` : data.transcript);
        }
      } finally {
        setTranscribing(false);
      }
    };
    mediaRef.current = recorder;
    recorder.start();
    setRecording(true);
  };

  const stop = () => {
    mediaRef.current?.stop();
    mediaRef.current = null;
  };

  return (
    <div className="space-y-4">
      <textarea
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={t("inputPlaceholder")}
        rows={9}
        className="w-full resize-y rounded-lg border border-slate-800 bg-slate-950 px-4 py-3 text-sm leading-6 text-slate-100 outline-none placeholder:text-slate-600 focus:border-blue-600"
      />
      <p className="text-xs text-slate-500">{t("inputUrlHint")}</p>
      <div className="flex flex-wrap items-center gap-2">
        <Button type="button" variant={recording ? "danger" : "outline"} onClick={() => (recording ? stop() : void start())}>
          {recording ? <Square className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          {recording ? t("stop") : t("record")}
        </Button>
        {transcribing && <span className="text-xs text-slate-400">{t("transcribing")}</span>}
        {acoustic && (
          <span className="text-xs text-slate-400">
            {t("acousticLabel")}: {acoustic.urgencySpike ? t("spikeYes") : t("spikeNo")} · {acoustic.pitchVarianceHz} Hz
          </span>
        )}
      </div>
      <div>
        <p className="mb-2 text-xs uppercase tracking-wide text-slate-500">{t("samples")}</p>
        <div className="flex flex-wrap gap-2">
          {SAMPLE_PROMPTS[language].map((sample) => (
            <button
              key={sample.id}
              type="button"
              onClick={() => onChange(sample.text)}
              className="rounded-lg border border-slate-800 px-3 py-1.5 text-xs text-slate-300 hover:border-slate-600 hover:text-white"
            >
              {sample.title}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
