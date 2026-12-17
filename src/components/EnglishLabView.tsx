'use client';

import React, { useEffect, useRef, useState } from 'react';
import { LIVE_HABITS } from '@/data/curriculum';
import { playClickSfx, playQuestClearSfx } from '@/lib/gameSfx';
import { todayIso } from '@/lib/storage';
import { deleteVoiceBlob, getVoiceBlob, saveVoiceBlob } from '@/lib/voiceDb';
import { SummitState, VoiceRecordingMeta } from '@/types/summit';
import { Check, Mic, Play, Square, Trash2, Volume2 } from 'lucide-react';

interface Props {
  state: SummitState;
  today: string;
  onSaveVoiceMeta: (meta: VoiceRecordingMeta) => void;
  onDeleteVoiceMeta: (id: string) => void;
  onLogHabitToday: (habitId: string) => void;
}

export default function EnglishLabView({
  state,
  today,
  onSaveVoiceMeta,
  onDeleteVoiceMeta,
  onLogHabitToday,
}: Props) {
  const [topic, setTopic] = useState<string>('Explain today’s Python/SQL edge case without notes');
  const [recording, setRecording] = useState<boolean>(false);
  const [elapsed, setElapsed] = useState<number>(0);
  const [draftBlob, setDraftBlob] = useState<Blob | null>(null);
  const [draftUrl, setDraftUrl] = useState<string | null>(null);
  const [micError, setMicError] = useState<string | null>(null);

  const [rubric, setRubric] = useState({
    noScript: true,
    conclusionFirst: false,
    pausedAtNumbers: false,
    pastTenseClean: false,
    underTwoFillers: false,
  });
  const [selfNote, setSelfNote] = useState<string>('');
  const [playingId, setPlayingId] = useState<string | null>(null);
  const [playingUrl, setPlayingUrl] = useState<string | null>(null);

  const recorderRef = useRef<MediaRecorder | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current) window.clearInterval(timerRef.current);
      streamRef.current?.getTracks().forEach((t) => t.stop());
      if (draftUrl) URL.revokeObjectURL(draftUrl);
      if (playingUrl) URL.revokeObjectURL(playingUrl);
    };
  }, [draftUrl, playingUrl]);

  async function startRecording() {
    playClickSfx();
    setMicError(null);
    if (draftUrl) {
      URL.revokeObjectURL(draftUrl);
      setDraftUrl(null);
      setDraftBlob(null);
    }
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      streamRef.current = stream;
      const rec = new MediaRecorder(stream);
      recorderRef.current = rec;
      const chunks: BlobPart[] = [];
      const startedAt = Date.now();
      setElapsed(0);

      rec.ondataavailable = (ev) => {
        if (ev.data.size > 0) chunks.push(ev.data);
      };

      rec.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        if (timerRef.current) window.clearInterval(timerRef.current);
        const blob = new Blob(chunks, { type: rec.mimeType || 'audio/webm' });
        setDraftBlob(blob);
        setDraftUrl(URL.createObjectURL(blob));
        setRecording(false);
      };

      rec.start();
      setRecording(true);
      timerRef.current = window.setInterval(() => {
        const sec = Math.floor((Date.now() - startedAt) / 1000);
        setElapsed(sec);
        if (sec >= 120 && rec.state === 'recording') {
          rec.stop();
        }
      }, 300);
    } catch {
      setMicError(
        'Microphone locked by browser. Allow mic access, or speak aloud for 90s and log your self-audit below!'
      );
    }
  }

  function stopRecording() {
    playClickSfx();
    if (recorderRef.current && recorderRef.current.state === 'recording') {
      recorderRef.current.stop();
    }
  }

  async function saveVoiceSession() {
    const id = `voice-${Date.now()}`;
    if (draftBlob) {
      try {
        await saveVoiceBlob(id, draftBlob);
      } catch {
        // Fallback if IndexedDB restricted
      }
    }
    const meta: VoiceRecordingMeta = {
      id,
      createdAt: todayIso(),
      topic: topic.trim() || 'Daily technical tale',
      durationSec: elapsed || 90,
      mimeType: draftBlob?.type || 'text/self-audit',
      rubricChecks: { ...rubric },
      selfNote: selfNote.trim(),
    };
    onSaveVoiceMeta(meta);
    onLogHabitToday('H01');
    playQuestClearSfx();
    if (draftUrl) URL.revokeObjectURL(draftUrl);
    setDraftBlob(null);
    setDraftUrl(null);
    setSelfNote('');
    setElapsed(0);
  }

  async function playSavedClip(id: string) {
    playClickSfx();
    if (playingUrl) {
      URL.revokeObjectURL(playingUrl);
      setPlayingUrl(null);
    }
    const blob = await getVoiceBlob(id);
    if (!blob) {
      setPlayingId(null);
      return;
    }
    setPlayingId(id);
    setPlayingUrl(URL.createObjectURL(blob));
  }

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
      {/* Left: Bard's Voice Tavern */}
      <div className="space-y-5 lg:col-span-6">
        <div className="rpg-card p-6 space-y-4">
          <div className="flex items-center justify-between">
            <span className="font-pixel text-[10px] text-[#5e2ca5]">
              🎙️ BARD&apos;S VOICE TAVERN • +20 XP PER RECORDING
            </span>
            <span className="rounded-lg border-2 border-[#142e32] bg-[#ffcf56] px-2.5 py-0.5 font-pixel text-[10px] font-bold">
              {state.voiceLogs.length} SAVED
            </span>
          </div>

          <h2 className="text-xl font-extrabold text-[#142e32]">
            2-Minute Unscripted Technical English
          </h2>
          <p className="text-xs font-medium text-[#4a666a]">
            Recordings persist inside your browser&apos;s IndexedDB vault so you can replay Day 1 beside Day 90 and hear your voice transform.
          </p>

          <div>
            <label className="font-pixel text-[10px] text-[#0b6b58]">QUEST TOPIC TO SPEAK</label>
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className="mt-1 w-full rounded-xl border-2 border-[#142e32] bg-[#faf7ef] px-3.5 py-2 text-xs font-semibold text-[#142e32]"
            />
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-[#142e32] bg-[#132c30] p-4 text-white">
            <div className="font-pixel text-xl text-[#ffcf56]">
              {String(Math.floor(elapsed / 60)).padStart(2, '0')}:
              {String(elapsed % 60).padStart(2, '0')}{' '}
              <span className="text-[10px] text-[#b8dad5]">/ 02:00</span>
            </div>

            {!recording ? (
              <button
                type="button"
                onClick={startRecording}
                className="rpg-btn-gold inline-flex items-center gap-1.5 px-4 py-2 text-xs"
              >
                <Mic className="h-4 w-4" />
                SPEAK WITHOUT SCRIPT
              </button>
            ) : (
              <button
                type="button"
                onClick={stopRecording}
                className="inline-flex items-center gap-1.5 rounded-xl border-2 border-[#142e32] bg-[#e63946] px-4 py-2 text-xs font-extrabold text-white shadow-[0_3px_0_#142e32]"
              >
                <Square className="h-4 w-4" />
                STOP RECORDING
              </button>
            )}
          </div>

          {micError && (
            <p className="rounded-xl border-2 border-[#9e6b00] bg-[#fff2bd] p-3 text-xs font-semibold text-[#142e32]">
              {micError}
            </p>
          )}

          {draftUrl && (
            <div className="rounded-xl border-2 border-[#142e32] bg-[#faf7ef] p-3 space-y-2">
              <div className="font-pixel text-[10px] text-[#0b6b58]">
                LISTEN BACK &amp; CHECK YOUR 5 SPEECH RUNES:
              </div>
              <audio controls src={draftUrl} className="w-full h-9" />
            </div>
          )}

          <div className="rounded-2xl border-2 border-[#c7d2c9] bg-[#faf7ef] p-4 space-y-2">
            <div className="font-pixel text-[10px] text-[#142e32]">5 SPEECH CLARITY RUNES</div>
            {(
              [
                ['noScript', 'Spoke from memory without reading a script'],
                ['conclusionFirst', 'Led with the main answer in sentence #1'],
                ['pausedAtNumbers', 'Paused cleanly around numbers & edge cases'],
                ['pastTenseClean', 'Used clean simple-past verbs ("I tested", "it failed")'],
                ['underTwoFillers', 'Paused calmly instead of Hindi-translating or fillers'],
              ] as const
            ).map(([key, label]) => (
              <label
                key={key}
                className="flex cursor-pointer items-center gap-2.5 text-xs font-semibold text-[#142e32]"
              >
                <input
                  type="checkbox"
                  checked={rubric[key]}
                  onChange={(e) =>
                    setRubric((prev) => ({ ...prev, [key]: e.target.checked }))
                  }
                  className="h-4 w-4 accent-[#0b6b58]"
                />
                {label}
              </label>
            ))}
          </div>

          <input
            type="text"
            value={selfNote}
            onChange={(e) => setSelfNote(e.target.value)}
            placeholder="One grammar or pacing improvement for tomorrow..."
            className="w-full rounded-xl border-2 border-[#c7d2c9] bg-white px-3.5 py-2 text-xs text-[#142e32]"
          />

          <button
            type="button"
            onClick={saveVoiceSession}
            disabled={!draftBlob && selfNote.trim().length < 8}
            className="rpg-btn-primary w-full py-3 text-xs"
          >
            SAVE VOICE SCROLL • +20 XP
          </button>
        </div>

        {/* Saved Voice Scrolls */}
        <div className="rpg-card p-6 space-y-3">
          <h3 className="font-pixel text-xs text-[#142e32]">
            📜 SAVED VOICE CHRONICLE (COMPARE DAY 1 VS TODAY)
          </h3>
          {state.voiceLogs.length === 0 ? (
            <p className="text-xs font-medium text-[#4a666a]">
              Record your Day-1 voice scroll above to anchor your starting English baseline!
            </p>
          ) : (
            <div className="space-y-2.5 max-h-72 overflow-y-auto pr-1">
              {state.voiceLogs.map((v) => {
                const score = Object.values(v.rubricChecks).filter(Boolean).length;
                return (
                  <div
                    key={v.id}
                    className="rounded-xl border-2 border-[#c7d2c9] bg-[#faf7ef] p-3 text-xs space-y-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div>
                        <span className="font-pixel text-[10px] text-[#0b6b58]">{v.createdAt}</span>{' '}
                        • <strong className="text-[#142e32]">{v.topic}</strong>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="rounded-md border border-[#142e32] bg-[#ffcf56] px-2 py-0.5 font-pixel text-[10px] font-bold">
                          {score}/5
                        </span>
                        {v.mimeType !== 'text/self-audit' && (
                          <button
                            type="button"
                            onClick={() => playSavedClip(v.id)}
                            className="rpg-btn-ghost inline-flex items-center gap-1 px-2 py-1 text-[11px]"
                          >
                            <Play className="h-3 w-3" />
                            Play
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={async () => {
                            playClickSfx();
                            await deleteVoiceBlob(v.id).catch(() => {});
                            onDeleteVoiceMeta(v.id);
                          }}
                          className="text-[#6c8286] hover:text-[#c0392b]"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                    {v.selfNote && <div className="text-[#355256]">Note: {v.selfNote}</div>}
                    {playingId === v.id && playingUrl && (
                      <div className="flex items-center gap-2 pt-1">
                        <Volume2 className="h-4 w-4 text-[#0b6b58]" />
                        <audio controls autoPlay src={playingUrl} className="h-8 w-full" />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Right: 10 Guild Oaths (Live Soft Skills) */}
      <div className="lg:col-span-6">
        <div className="rpg-card p-6 space-y-4">
          <div>
            <div className="font-pixel text-[10px] text-[#0b6b58]">
              🛡️ 10 GUILD OATHS (REPLACES 77 TRIVIA CARDS)
            </div>
            <h2 className="mt-1 text-xl font-extrabold text-[#142e32]">
              Live Communication &amp; Leadership Habits
            </h2>
          </div>

          <div className="space-y-2.5">
            {LIVE_HABITS.map((h) => {
              const dates = state.habitLogs[h.id] || [];
              const doneToday = dates.includes(today);
              return (
                <div
                  key={h.id}
                  className={`rounded-2xl border-2 p-3.5 transition ${
                    doneToday
                      ? 'border-[#0b6b58] bg-[#e6f5ed]'
                      : 'border-[#c7d2c9] bg-[#faf7ef]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-pixel text-[10px] text-[#0b6b58]">{h.id}</span>
                        <span className="text-xs font-extrabold text-[#142e32]">{h.title}</span>
                        <span className="rounded-md border border-[#142e32] bg-white px-2 py-0.5 font-pixel text-[9px]">
                          {h.cadence}
                        </span>
                      </div>
                      <p className="text-xs font-medium text-[#355256]">{h.rule}</p>
                      <div className="font-pixel text-[9px] text-[#6c8286]">
                        STREAK REPS: {dates.length} • COVERS {h.replaces}
                      </div>
                    </div>

                    <button
                      type="button"
                      disabled={doneToday}
                      onClick={() => {
                        playQuestClearSfx();
                        onLogHabitToday(h.id);
                      }}
                      className={
                        doneToday
                          ? 'rounded-xl border-2 border-[#142e32] bg-[#a6e22e] px-3 py-1.5 font-pixel text-[10px] font-bold text-[#142e32]'
                          : 'rpg-btn-ghost shrink-0 px-3 py-1.5 text-xs'
                      }
                    >
                      {doneToday ? (
                        <span className="inline-flex items-center gap-1">
                          <Check className="h-3.5 w-3.5 stroke-[3]" />
                          DONE
                        </span>
                      ) : (
                        '+ Rep'
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
