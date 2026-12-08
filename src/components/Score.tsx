'use client';
import { useEffect, useSyncExternalStore, useState } from 'react';
import { LoaderCircle, Music2, Pause, Play, Volume2, VolumeX } from 'lucide-react';
import { score } from '@/lib/audioEngine';
import type { RoomState } from '@/lib/content';

export function useScoreStatus() {
  return useSyncExternalStore(score.subscribe, score.getStatus, score.getStatus);
}

export function SoundToggle({ compact = false }: { compact?: boolean }) {
  const status = useScoreStatus();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const active = status.audible;

  async function toggle() {
    setBusy(true);
    setError('');
    try {
      if (!status.unlocked) await score.unlock();
      else await score.setLocalMuted(!status.localMuted);
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Audio could not start.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <button className={`sound-btn ${active ? 'sound-on' : ''}`} onClick={() => void toggle()} aria-label={active ? 'Mute cinematic score' : 'Play original cinematic score'} aria-pressed={active}>
      {busy ? <LoaderCircle size={14} className="spin" /> : active ? <Volume2 size={14} /> : <VolumeX size={14} />}
      <span>{error || (compact ? (!status.unlocked ? 'Enable score' : active ? 'Score on' : 'Score muted') : (!status.unlocked ? 'Play original score' : active ? 'Original score on' : 'Original score muted'))}</span>
    </button>
  );
}

export function ProjectorAudio({ state }: { state: RoomState }) {
  const status = useScoreStatus();
  useEffect(() => { score.setRemote(state.audioEnabled, state.audioVolume); }, [state.audioEnabled, state.audioVolume]);
  useEffect(() => {
    document.documentElement.dataset.scoreState = status.audible ? 'audible' : status.unlocked ? 'unlocked' : 'locked';
  }, [status]);
  const active = status.audible;
  const label = !status.unlocked ? 'Enable score' : !state.audioEnabled ? 'Presenter paused score' : status.localMuted ? 'Display muted' : active ? 'Original score' : 'Score paused';

  async function toggle() {
    try {
      if (!status.unlocked) await score.unlock();
      else await score.setLocalMuted(!status.localMuted);
    } catch {
      /* The projector toolbar remains usable if Web Audio is unavailable. */
    }
  }

  return (
    <button className={`projector-sound ${active ? 'sound-on' : ''}`} onClick={() => void toggle()} aria-pressed={active} title="Unlock or locally mute this projector. The presenter controls the shared score power and volume.">
      {active ? <Volume2 size={14} /> : <VolumeX size={14} />}
      <span>{label}</span>
    </button>
  );
}

export function AudioDeck({ state, disabled, onCommand }: {
  state: RoomState;
  disabled: boolean;
  onCommand: (action: string, extra?: Record<string, unknown>) => Promise<void>;
}) {
  const [volume, setVolume] = useState(state.audioVolume);
  const [dirty, setDirty] = useState(false);

  useEffect(() => { if (!dirty) setVolume(state.audioVolume); }, [state.audioVolume, dirty]);
  useEffect(() => {
    if (!dirty) return;
    const timer = setTimeout(() => {
      void onCommand('audio', { volume }).then(() => setDirty(false));
    }, 260);
    return () => clearTimeout(timer);
  }, [volume, dirty, onCommand]);

  const on = state.audioEnabled;
  return (
    <section className="audio-deck soft-panel" aria-label="Presentation audio controls">
      <div className="audio-deck-info">
        <span className="audio-icon"><Music2 size={18} /></span>
        <div>
          <span className="eyebrow">PRESENTER AUDIO</span>
          <h2>Original generative score</h2>
          <p>Deep cinematic drones · distant glass tones · seamless atmospheric bed</p>
        </div>
      </div>
      <div className="audio-controls">
        <button type="button" className={`btn audio-power ${on ? '' : 'primary'}`} disabled={disabled} onClick={() => void onCommand('audio', { enabled: !on })} aria-pressed={on}>
          {on ? <Pause size={15} /> : <Play size={15} />}
          {on ? 'Pause score' : 'Play score'}
        </button>
        <label className="volume-control">
          <VolumeX size={14} aria-hidden="true" />
          <input type="range" min="0" max="100" step="1" value={volume} disabled={disabled} aria-label="Projector score volume" onChange={e => { setDirty(true); setVolume(Number(e.target.value)); }} />
          <Volume2 size={15} aria-hidden="true" />
          <b>{volume}%</b>
        </label>
      </div>
    </section>
  );
}
