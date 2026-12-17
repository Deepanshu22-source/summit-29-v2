'use client';

import React, { useEffect, useRef, useState } from 'react';
import { LIVE_HABITS } from '@/data/curriculum';
import { todayIso } from '@/lib/storage';
import { deleteVoiceBlob, getVoiceBlob, saveVoiceBlob } from '@/lib/voiceDb';
import { SummitState, VoiceRecordingMeta } from '@/types/summit';
import {
  CheckCircle2,
  Mic,
  Play,
  Square,
  Trash2,
  Volume2,
} from 'lucide-react';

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
        'Microphone permission unavailable. Allow microphone access in your browser, or speak aloud for 90s and save your self-audit below.'
      );
    }
  }

  function stopRecording() {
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
        // Fallback to metadata-only if private browsing restricts IndexedDB
      }
    }
    const meta: VoiceRecordingMeta = {
      id,
      createdAt: todayIso(),
      topic: topic.trim() || 'Daily technical explanation',
      durationSec: elapsed || 90,
      mimeType: draftBlob?.type || 'text/self-audit',
      rubricChecks: { ...rubric },
      selfNote: selfNote.trim(),
    };
    onSaveVoiceMeta(meta);
    onLogHabitToday('H01');
    if (draftUrl) URL.revokeObjectURL(draftUrl);
    setDraftBlob(null);
    setDraftUrl(null);
    setSelfNote('');
    setElapsed(0);
  }

  async function playSavedClip(id: string) {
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
    <div className="space-y-6">
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Left: Persistent Voice Studio */}
        <div className="space-y-4 lg:col-span-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <div className="flex items-center justify-between">
              <span className="text-xs font-mono uppercase tracking-wider text-purple-300">
                Persistent English Voice Studio (Saved Across Sessions)
              </span>
              <span className="text-xs font-mono text-slate-400">
                {state.voiceLogs.length} saved clips
              </span>
            </div>

            <h2 className="mt-1.5 text-lg font-semibold text-white">
              2-Minute Unscripted Technical Explanation
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Unlike v1 (which deleted audio on close), clips save in your browser&apos;s IndexedDB so you can compare Day 1 vs Day 90 fluency.
            </p>

            <div className="mt-4 space-y-3">
              <div>
                <label className="text-xs font-medium text-slate-300">
                  Prompt / Topic to Explain Aloud
                </label>
                <input
                  type="text"
                  value={topic}
                  onChange={(e) => setTopic(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-white focus:border-purple-400 focus:outline-none"
                />
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-800 bg-slate-950 p-4">
                <div className="font-mono text-xl font-bold text-white">
                  {String(Math.floor(elapsed / 60)).padStart(2, '0')}:
                  {String(elapsed % 60).padStart(2, '0')}{' '}
                  <span className="text-xs font-normal text-slate-400">/ 02:00 max</span>
                </div>

                {!recording ? (
                  <button
                    onClick={startRecording}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-purple-500 px-4 py-2 text-xs font-semibold text-white hover:bg-purple-400"
                  >
                    <Mic className="h-4 w-4" />
                    Record Unscripted (No Notes)
                  </button>
                ) : (
                  <button
                    onClick={stopRecording}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-rose-500 px-4 py-2 text-xs font-semibold text-white hover:bg-rose-400"
                  >
                    <Square className="h-4 w-4" />
                    Stop Recording
                  </button>
                )}
              </div>

              {micError && (
                <p className="rounded-xl border border-amber-500/30 bg-amber-950/20 p-3 text-xs text-amber-200">
                  {micError}
                </p>
              )}

              {draftUrl && (
                <div className="rounded-xl border border-purple-500/30 bg-purple-950/15 p-3 space-y-2">
                  <div className="text-xs font-medium text-purple-200">
                    Listen Back &amp; Score Honestly Before Saving:
                  </div>
                  <audio controls src={draftUrl} className="w-full h-9" />
                </div>
              )}

              {/* 5-Point Clarity Rubric */}
              <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-950/70 p-4">
                <div className="text-xs font-mono uppercase tracking-wider text-slate-400">
                  5-Point Spoken Clarity Self-Audit
                </div>
                {(
                  [
                    ['noScript', 'Spoke from understanding without reading a written script'],
                    ['conclusionFirst', 'Stated the main answer/conclusion in the first sentence'],
                    ['pausedAtNumbers', 'Slowed down and paused cleanly around numbers & edge cases'],
                    ['pastTenseClean', 'Used clean simple-past verbs ("I tested", "it failed")'],
                    ['underTwoFillers', 'Recovered from blanks by pausing instead of repeating Hindi/fillers'],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="flex cursor-pointer items-center gap-2.5 text-xs text-slate-200">
                    <input
                      type="checkbox"
                      checked={rubric[key]}
                      onChange={(e) =>
                        setRubric((prev) => ({ ...prev, [key]: e.target.checked }))
                      }
                      className="h-4 w-4 rounded border-slate-600 accent-emerald-500"
                    />
                    {label}
                  </label>
                ))}
              </div>

              <input
                type="text"
                value={selfNote}
                onChange={(e) => setSelfNote(e.target.value)}
                placeholder="1 sentence to fix tomorrow (e.g. 'Say it returned None, not it is return None')..."
                className="w-full rounded-xl border border-slate-700 bg-slate-950 px-3.5 py-2 text-xs text-white placeholder-slate-500"
              />

              <button
                onClick={saveVoiceSession}
                disabled={!draftBlob && selfNote.trim().length < 8}
                className="w-full rounded-xl bg-emerald-500 py-2.5 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-40"
              >
                Save Voice Log &amp; Mark Daily English Done
              </button>
            </div>
          </div>

          {/* Saved Audio Timeline */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <h3 className="text-sm font-semibold text-white">
              Fluency Timeline (Compare Earliest vs Latest)
            </h3>
            {state.voiceLogs.length === 0 ? (
              <p className="mt-2 text-xs text-slate-400">
                Record your first 90-second clip above to anchor your Day-1 baseline.
              </p>
            ) : (
              <div className="mt-3 space-y-2.5 max-h-80 overflow-y-auto pr-1">
                {state.voiceLogs.map((v) => {
                  const score = Object.values(v.rubricChecks).filter(Boolean).length;
                  return (
                    <div
                      key={v.id}
                      className="rounded-xl border border-slate-800 bg-slate-950 p-3 text-xs space-y-2"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <span className="font-mono text-purple-300">{v.createdAt}</span> •{' '}
                          <span className="font-medium text-white">{v.topic}</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-emerald-300">
                            {score}/5
                          </span>
                          {v.mimeType !== 'text/self-audit' && (
                            <button
                              onClick={() => playSavedClip(v.id)}
                              className="inline-flex items-center gap-1 rounded-md border border-slate-700 px-2 py-1 text-slate-200 hover:bg-slate-800"
                            >
                              <Play className="h-3 w-3" />
                              Play
                            </button>
                          )}
                          <button
                            onClick={async () => {
                              await deleteVoiceBlob(v.id).catch(() => {});
                              onDeleteVoiceMeta(v.id);
                            }}
                            className="text-slate-500 hover:text-rose-400"
                            title="Delete clip"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>
                      {v.selfNote && (
                        <div className="text-slate-400">Fix note: {v.selfNote}</div>
                      )}
                      {playingId === v.id && playingUrl && (
                        <div className="flex items-center gap-2 pt-1">
                          <Volume2 className="h-4 w-4 text-purple-300" />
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

        {/* Right: The 10 Live Soft-Skill Habits (Replaces 77 Fragmented Trivia Cards) */}
        <div className="space-y-3 lg:col-span-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
            <div className="text-xs font-mono uppercase tracking-wider text-emerald-400">
              10 Live Behavioral Moats (Consolidates All 77 Soft Skills)
            </div>
            <h2 className="mt-1 text-lg font-semibold text-white">
              Practice in Real Situations — Zero Trivia Quizzes
            </h2>
            <p className="mt-1 text-xs text-slate-400">
              Log a habit only when you actually performed the behavior aloud, on paper, or with a peer/customer today.
            </p>

            <div className="mt-4 space-y-2.5">
              {LIVE_HABITS.map((h) => {
                const dates = state.habitLogs[h.id] || [];
                const doneToday = dates.includes(today);
                return (
                  <div
                    key={h.id}
                    className={`rounded-xl border p-3.5 transition ${
                      doneToday
                        ? 'border-emerald-500/40 bg-emerald-950/15'
                        : 'border-slate-800 bg-slate-950/70'
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-xs text-emerald-400">{h.id}</span>
                          <span className="text-xs font-semibold text-white">{h.title}</span>
                          <span className="rounded-full border border-slate-700 px-2 py-0.5 text-[10px] font-mono text-slate-300">
                            {h.cadence}
                          </span>
                        </div>
                        <p className="text-xs leading-relaxed text-slate-300">{h.rule}</p>
                        <div className="text-[11px] font-mono text-slate-500">
                          Total reps: {dates.length} • Covers: {h.replaces}
                        </div>
                      </div>

                      <button
                        onClick={() => onLogHabitToday(h.id)}
                        disabled={doneToday}
                        className={`shrink-0 rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                          doneToday
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : 'bg-slate-800 text-slate-200 hover:bg-emerald-500 hover:text-slate-950'
                        }`}
                      >
                        {doneToday ? (
                          <span className="inline-flex items-center gap-1">
                            <CheckCircle2 className="h-3.5 w-3.5" />
                            Logged
                          </span>
                        ) : (
                          'Log Rep'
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
    </div>
  );
}
