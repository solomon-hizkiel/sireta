import type { AcousticFeatures } from "@/types";

function rms(frame: Float32Array): number {
  let sum = 0;
  for (let i = 0; i < frame.length; i++) sum += frame[i] * frame[i];
  return Math.sqrt(sum / Math.max(1, frame.length));
}

function estimatePitch(frame: Float32Array, sampleRate: number): number {
  const minLag = Math.floor(sampleRate / 400);
  const maxLag = Math.min(frame.length - 1, Math.floor(sampleRate / 80));
  let bestLag = 0;
  let bestCorr = 0;
  for (let lag = minLag; lag <= maxLag; lag++) {
    let corr = 0;
    for (let i = 0; i < frame.length - lag; i++) corr += frame[i] * frame[i + lag];
    if (corr > bestCorr) {
      bestCorr = corr;
      bestLag = lag;
    }
  }
  return bestLag ? sampleRate / bestLag : 0;
}

export function featuresFromFrames(
  energies: number[],
  pitches: number[],
  sampleRate: number,
  durationSec: number,
): AcousticFeatures {
  const meanE = energies.reduce((a, b) => a + b, 0) / Math.max(1, energies.length);
  const varE =
    energies.reduce((a, b) => a + (b - meanE) ** 2, 0) / Math.max(1, energies.length);
  const voiced = pitches.filter((p) => p > 70 && p < 400);
  const meanP = voiced.reduce((a, b) => a + b, 0) / Math.max(1, voiced.length);
  const pitchVarianceHz = Math.sqrt(
    voiced.reduce((a, b) => a + (b - meanP) ** 2, 0) / Math.max(1, voiced.length),
  );
  return {
    durationSec: Number(durationSec.toFixed(2)),
    rmsEnergy: Number(meanE.toFixed(4)),
    pitchVarianceHz: Number(pitchVarianceHz.toFixed(1)),
    urgencySpike: varE > 0.004 || pitchVarianceHz > 45,
    sampleRate,
  };
}

export { rms, estimatePitch };
