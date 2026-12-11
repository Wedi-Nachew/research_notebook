"use client";

import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { resolveQuestionText } from "@/lib/interview-language";
import {
  saveInterviewSessionAction,
  type SaveSessionInput,
} from "../../actions";

export interface SessionAnswerItem {
  id?: string;
  questionText: string;
  questionTextAm: string;
  probes: string;
  notes: string;
  keyQuote: string;
}

interface InterviewSessionClientProps {
  interviewId: number;
  participantCode: string;
  campus: string;
  participantRole: string;
  guideTitle: string;
  guideTitleAm: string;
  guideGoal: string;
  guideGoalAm: string;
  collectionMode: "in-person" | "shared";
  shareUrl: string | null;
  initialShareStatus: "open" | "closed";
  initialResponseLanguage: "en" | "am";
  initialSubmittedAt: string | null;
  initialConsentGiven: boolean;
  initialAudioRecorded: boolean;
  initialStatus: "draft" | "complete";
  initialSummary: string;
  initialAnswers: SessionAnswerItem[];
}

type SaveState = "saved" | "dirty" | "saving" | "error";

export function InterviewSessionClient({
  interviewId,
  participantCode,
  campus,
  participantRole,
  guideTitle,
  guideTitleAm,
  guideGoal,
  guideGoalAm,
  collectionMode,
  shareUrl,
  initialShareStatus,
  initialResponseLanguage,
  initialSubmittedAt,
  initialConsentGiven,
  initialAudioRecorded,
  initialStatus,
  initialSummary,
  initialAnswers,
}: InterviewSessionClientProps) {
  const [consentGiven, setConsentGiven] = useState(initialConsentGiven);
  const [audioRecorded, setAudioRecorded] = useState(initialAudioRecorded);
  const [status, setStatus] = useState<"draft" | "complete">(initialStatus);
  const [summary, setSummary] = useState(initialSummary);
  const [answers, setAnswers] = useState<SessionAnswerItem[]>(initialAnswers);
  const [questionLanguage, setQuestionLanguage] = useState<"en" | "am">(
    initialResponseLanguage,
  );
  const [currentIndex, setCurrentIndex] = useState(0);
  const [saveState, setSaveState] = useState<SaveState>("saved");
  const [saveError, setSaveError] = useState<string | null>(null);
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);
  const [shareStatus, setShareStatus] = useState<"open" | "closed">(
    initialShareStatus,
  );
  const [copyState, setCopyState] = useState<"idle" | "copied">("idle");

  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  // Saves run one at a time so a slow request can never overwrite newer notes.
  const saveChainRef = useRef<Promise<void>>(Promise.resolve());
  const queuedSaveCountRef = useRef(0);
  const latestPayloadRef = useRef<SaveSessionInput>({
    interviewId,
    consentGiven: initialConsentGiven,
    audioRecorded: initialAudioRecorded,
    status: initialStatus,
    summary: initialSummary,
    answers: initialAnswers.map(
      ({ id, questionText, questionTextAm, notes, keyQuote }) => ({
        id,
        questionText,
        questionTextAm,
        notes,
        keyQuote,
      }),
    ),
  });

  useEffect(() => {
    latestPayloadRef.current = {
      interviewId,
      consentGiven,
      audioRecorded,
      status,
      summary,
      answers: answers.map(
        ({ id, questionText, questionTextAm, notes, keyQuote }) => ({
          id,
          questionText,
          questionTextAm,
          notes,
          keyQuote,
        }),
      ),
    };
  }, [interviewId, consentGiven, audioRecorded, status, summary, answers]);

  const flushSave = useCallback((override?: SaveSessionInput) => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    const payloadToSave = override ?? latestPayloadRef.current;
    queuedSaveCountRef.current += 1;
    setSaveState("saving");
    setSaveError(null);

    saveChainRef.current = saveChainRef.current
      .then(async () => {
        const result = await saveInterviewSessionAction(payloadToSave);
        queuedSaveCountRef.current = Math.max(
          0,
          queuedSaveCountRef.current - 1,
        );

        if (result.ok) {
          if (queuedSaveCountRef.current === 0) {
            setSaveState("saved");
            if (result.savedAt) {
              setLastSavedTime(new Date(result.savedAt).toLocaleTimeString());
            }
          }
        } else {
          setSaveState("error");
          setSaveError(result.error ?? "Could not save changes.");
        }
      })
      .catch(() => {
        queuedSaveCountRef.current = Math.max(
          0,
          queuedSaveCountRef.current - 1,
        );
        setSaveState("error");
        setSaveError("Could not save changes.");
      });
  }, []);

  const scheduleAutosave = useCallback(() => {
    setSaveState("dirty");
    setSaveError(null);
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }
    timerRef.current = setTimeout(() => {
      flushSave();
    }, 700);
  }, [flushSave]);

  useEffect(() => {
    return () => {
      // Flush a pending debounced edit when the user navigates away instead of
      // silently dropping the last few keystrokes.
      if (timerRef.current) {
        clearTimeout(timerRef.current);
        timerRef.current = null;
        flushSave();
      }
    };
  }, [flushSave]);

  function updateAnswer(
    index: number,
    field: "notes" | "keyQuote",
    value: string,
  ) {
    if (!consentGiven) return;
    setAnswers((prev) => {
      const next = prev.map((item, idx) =>
        idx === index ? { ...item, [field]: value } : item,
      );
      latestPayloadRef.current = {
        ...latestPayloadRef.current,
        answers: next.map(
          ({ id, questionText, questionTextAm, notes, keyQuote }) => ({
            id,
            questionText,
            questionTextAm,
            notes,
            keyQuote,
          }),
        ),
      };
      return next;
    });
    scheduleAutosave();
  }

  function handleShareStatusChange(nextStatus: "open" | "closed") {
    setShareStatus(nextStatus);
    const nextPayload: SaveSessionInput = {
      ...latestPayloadRef.current,
      shareStatus: nextStatus,
    };
    latestPayloadRef.current = nextPayload;
    void flushSave(nextPayload);
  }

  function handleConsentChange(checked: boolean) {
    setConsentGiven(checked);
    const nextPayload: SaveSessionInput = {
      ...latestPayloadRef.current,
      consentGiven: checked,
    };
    latestPayloadRef.current = nextPayload;
    void flushSave(nextPayload);
  }

  function handleAudioChange(checked: boolean) {
    setAudioRecorded(checked);
    const nextPayload: SaveSessionInput = {
      ...latestPayloadRef.current,
      audioRecorded: checked,
    };
    latestPayloadRef.current = nextPayload;
    void flushSave(nextPayload);
  }

  function handleStatusChange(nextStatus: "draft" | "complete") {
    setStatus(nextStatus);
    const nextPayload: SaveSessionInput = {
      ...latestPayloadRef.current,
      status: nextStatus,
    };
    latestPayloadRef.current = nextPayload;
    void flushSave(nextPayload);
  }

  const currentQuestion = answers[currentIndex];
  const totalQuestions = answers.length;
  const answeredCount = answers.filter(
    (a) => a.notes.trim().length > 0 || a.keyQuote.trim().length > 0,
  ).length;
  const progressPercent =
    totalQuestions > 0
      ? Math.round(((currentIndex + 1) / totalQuestions) * 100)
      : 0;

  const displayedTitle = resolveQuestionText(
    { text: guideTitle, textAm: guideTitleAm },
    questionLanguage,
  );
  const displayedGoal = resolveQuestionText(
    { text: guideGoal, textAm: guideGoalAm },
    questionLanguage,
  );
  const displayedQuestionText = currentQuestion
    ? resolveQuestionText(
        { text: currentQuestion.questionText, textAm: currentQuestion.questionTextAm },
        questionLanguage,
      )
    : "";

  async function copyShareLink() {
    if (!shareUrl) return;
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopyState("copied");
      setTimeout(() => setCopyState("idle"), 2000);
    } catch {
      setCopyState("idle");
    }
  }

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">
      {/* Top header */}
      <div className="flex flex-col gap-4 border-b border-[var(--border)] pb-4 sm:flex-row sm:flex-wrap sm:items-start sm:justify-between">
        <div className="min-w-0">
          <Link
            href="/interviews"
            className="text-sm font-medium text-[var(--accent)] hover:underline"
          >
            &larr; Back to interviews
          </Link>
          <div className="mt-2 flex flex-wrap items-center gap-2">
            <h1 className="font-mono text-xl font-bold text-[var(--text)]">
              {participantCode}
            </h1>
            <span className="max-w-full break-words rounded-md bg-[var(--surface-2)] px-2 py-0.5 text-xs font-medium text-[var(--muted)]">
              {campus} · {participantRole}
            </span>
          </div>
          <p className="mt-1 text-sm font-medium text-[var(--text)]">
            {displayedTitle}
          </p>
          {displayedGoal && (
            <p className="mt-0.5 text-xs text-[var(--muted)]">
              Goal: {displayedGoal}
            </p>
          )}
        </div>

        <div className="flex flex-col items-start gap-2 sm:items-end">
          <div className="flex flex-wrap items-center gap-2">
            <label
              htmlFor="question-language"
              className="text-xs font-medium text-[var(--muted)]"
            >
              Questions
            </label>
            <select
              id="question-language"
              value={questionLanguage}
              onChange={(e) =>
                setQuestionLanguage(
                  e.target.value === "am" ? "am" : "en",
                )
              }
              className="max-w-full rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text)]"
            >
              <option value="en">English</option>
              <option value="am">አማርኛ</option>
            </select>
          </div>

          <div
            role="status"
            aria-live="polite"
            className={
              saveState === "saved"
                ? "rounded-full bg-emerald-100 px-3 py-1 text-xs font-semibold text-emerald-800"
                : saveState === "saving"
                  ? "rounded-full bg-blue-100 px-3 py-1 text-xs font-semibold text-blue-800"
                  : saveState === "error"
                    ? "rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-800"
                    : "rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800"
            }
          >
            {saveState === "saved" &&
              (lastSavedTime ? `Saved (${lastSavedTime})` : "Saved")}
            {saveState === "saving" && "Saving..."}
            {saveState === "dirty" && "Unsaved changes..."}
            {saveState === "error" && "Save failed"}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="session-status" className="sr-only">
              Interview status
            </label>
            <select
              id="session-status"
              value={status}
              onChange={(e) =>
                handleStatusChange(
                  e.target.value === "complete" ? "complete" : "draft",
                )
              }
              className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-2.5 py-1.5 text-xs font-medium text-[var(--text)]"
            >
              <option value="draft">Draft</option>
              <option value="complete">Complete</option>
            </select>
            <button
              type="button"
              onClick={() => void flushSave()}
              className="rounded-md border border-[var(--border)] bg-[var(--surface)] px-3 py-1.5 text-xs font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-2)]"
            >
              Save now
            </button>
          </div>
        </div>
      </div>

      {saveError && (
        <div
          role="alert"
          className="rounded-lg border border-red-200 bg-red-50 px-4 py-2.5 text-sm text-red-700"
        >
          {saveError}
        </div>
      )}

      {/* Shared-link panel for remote interviews */}
      {collectionMode === "shared" && shareUrl && (
        <section
          aria-label="Share interview link"
          className="rounded-xl border border-blue-200 bg-blue-50/70 p-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div className="flex min-w-0 flex-col gap-1">
              <h2 className="text-sm font-semibold text-slate-900">
                Remote interview — shared link
              </h2>
              <p className="text-xs text-slate-600">
                Share this link with the interviewee. They choose English or
                Amharic and type their answers themselves.
              </p>
              {shareStatus === "open" && !initialSubmittedAt && (
                <p className="text-xs font-medium text-blue-800">
                  No response submitted yet.
                </p>
              )}
              {initialSubmittedAt && (
                <p className="text-xs font-medium text-emerald-800">
                  Response submitted on{" "}
                  {new Date(initialSubmittedAt).toLocaleString()}.
                </p>
              )}
            </div>
            <label className="flex cursor-pointer items-start gap-2 text-xs">
              <input
                type="checkbox"
                checked={shareStatus === "open"}
                onChange={(e) =>
                  handleShareStatusChange(e.target.checked ? "open" : "closed")
                }
                className="mt-0.5 h-4 w-4 rounded border-slate-400"
              />
              <span className="text-slate-700">
                Accepting responses (open)
              </span>
            </label>
          </div>

          <div className="mt-3 flex flex-col gap-2 sm:flex-row">
            <code className="min-w-0 flex-1 truncate rounded-md border border-blue-200 bg-white px-3 py-2 text-xs text-slate-700">
              {shareUrl}
            </code>
            <button
              type="button"
              onClick={() => void copyShareLink()}
              className="rounded-md bg-slate-900 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-slate-800"
            >
              {copyState === "copied" ? "Copied!" : "Copy link"}
            </button>
          </div>

          <p className="mt-3 rounded-lg border border-blue-100 bg-white/70 px-3 py-2 text-xs text-slate-600">
            <span className="font-medium">How it works:</span> answers are
            recorded against the questions above (with both English and Amharic
            stored). You can review or edit them right here, just like an
            in-person session.
          </p>
        </section>
      )}

      {/* Consent Gate */}
      <section
        aria-label="Participant consent"
        className={
          consentGiven
            ? "rounded-xl border border-emerald-200 bg-emerald-50/70 p-4"
            : "rounded-xl border border-amber-300 bg-amber-50 p-4"
        }
      >
        <div className="flex flex-col gap-3">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              id="consent-given"
              type="checkbox"
              checked={consentGiven}
              onChange={(e) => handleConsentChange(e.target.checked)}
              className="mt-1 h-5 w-5 shrink-0 rounded border-slate-400"
            />
            <span className="text-sm font-medium text-slate-900">
              Participant consent confirmed (voluntary participation, right to
              skip/stop, and anonymous reporting explained).
            </span>
          </label>

          <label className="flex cursor-pointer items-start gap-3">
            <input
              id="audio-recorded"
              type="checkbox"
              checked={audioRecorded}
              onChange={(e) => handleAudioChange(e.target.checked)}
              className="mt-0.5 h-4 w-4 shrink-0 rounded border-slate-400"
            />
            <span className="text-xs text-slate-700">
              Verbal permission given for local audio recording (do not upload
              audio files to this app).
            </span>
          </label>

          {!consentGiven && (
            <p className="text-xs font-medium text-amber-900">
              Tick the consent checkbox above before entering interview notes.
            </p>
          )}
        </div>
      </section>

      {/* Progress indicator */}
      <section aria-label="Progress" className="flex flex-col gap-2">
        <div className="flex items-center justify-between text-xs font-medium text-[var(--text)]">
          <span>
            Question {totalQuestions > 0 ? currentIndex + 1 : 0} of{" "}
            {totalQuestions}
          </span>
          <span>
            {answeredCount} of {totalQuestions} answered
          </span>
        </div>
        <div
          role="progressbar"
          aria-valuenow={currentIndex + 1}
          aria-valuemin={1}
          aria-valuemax={Math.max(1, totalQuestions)}
          className="h-2 w-full overflow-hidden rounded-full bg-[var(--surface-2)]"
        >
          <div
            className="h-full bg-[var(--accent)] transition-all"
            style={{ width: `${progressPercent}%` }}
          />
        </div>

        <div className="flex flex-wrap gap-1.5 pt-1">
          {answers.map((ans, idx) => {
            const hasContent =
              ans.notes.trim().length > 0 || ans.keyQuote.trim().length > 0;
            const isCurrent = idx === currentIndex;
            return (
              <button
                key={ans.id || idx}
                type="button"
                onClick={() => setCurrentIndex(idx)}
                aria-label={`Jump to question ${idx + 1}`}
                aria-current={isCurrent ? "step" : undefined}
                className={
                  isCurrent
                    ? "h-9 min-w-9 rounded-md bg-[var(--accent)] px-2 text-xs font-bold text-white"
                    : hasContent
                      ? "h-9 min-w-9 rounded-md border border-emerald-300 bg-emerald-50 px-2 text-xs font-semibold text-emerald-900"
                      : "h-9 min-w-9 rounded-md border border-[var(--border)] bg-[var(--surface)] px-2 text-xs font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-2)]"
                }
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
      </section>

      {/* Single Question Card */}
      {currentQuestion ? (
        <section
          aria-label={`Question ${currentIndex + 1}`}
          className="flex flex-col gap-4 rounded-2xl border border-[var(--border)] bg-[var(--surface)] p-5 shadow-[0_8px_30px_-24px_rgba(0,0,0,0.35)] sm:p-6"
        >
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
              Question {currentIndex + 1}
            </p>
            <h2 className="mt-1 text-lg font-semibold leading-snug text-[var(--text)]">
              {displayedQuestionText}
            </h2>
            {currentQuestion.probes && (
              <p className="mt-2 rounded-lg bg-[var(--surface-2)] px-3 py-2 text-xs text-[var(--muted)]">
                Probes: {currentQuestion.probes}
              </p>
            )}
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="session-notes"
              className="text-sm font-medium text-[var(--text)]"
            >
              Notes
            </label>
            <textarea
              id="session-notes"
              rows={6}
              disabled={!consentGiven}
              value={currentQuestion.notes}
              onChange={(e) =>
                updateAnswer(currentIndex, "notes", e.target.value)
              }
              placeholder={
                consentGiven
                  ? "Type interview notes here (English, Tigrinya, or Amharic)..."
                  : "Confirm participant consent above to unlock notes..."
              }
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2.5 text-sm leading-relaxed text-[var(--text)] placeholder:text-[var(--muted)]/60 disabled:cursor-not-allowed disabled:bg-[var(--surface-2)] disabled:text-[var(--muted)]"
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label
              htmlFor="session-key-quote"
              className="text-sm font-medium text-[var(--text)]"
            >
              Key quote (optional)
            </label>
            <textarea
              id="session-key-quote"
              rows={2}
              disabled={!consentGiven}
              value={currentQuestion.keyQuote}
              onChange={(e) =>
                updateAnswer(currentIndex, "keyQuote", e.target.value)
              }
              placeholder={
                consentGiven
                  ? "Verbatim quote worth citing in findings..."
                  : "Confirm consent first..."
              }
              className="w-full rounded-xl border border-[var(--border)] bg-[var(--surface)] px-3.5 py-2 text-sm text-[var(--text)] placeholder:text-[var(--muted)]/60 disabled:cursor-not-allowed disabled:bg-[var(--surface-2)] disabled:text-[var(--muted)]"
            />
          </div>

          <div className="grid grid-cols-2 items-center gap-3 pt-2">
            <button
              type="button"
              disabled={currentIndex === 0}
              onClick={() => setCurrentIndex((i) => Math.max(0, i - 1))}
              className="min-h-11 rounded-lg border border-[var(--border)] bg-[var(--surface)] px-4 py-2 text-sm font-medium text-[var(--text)] transition-colors hover:bg-[var(--surface-2)] disabled:opacity-40"
            >
              &larr; Previous
            </button>

            <button
              type="button"
              disabled={currentIndex >= totalQuestions - 1}
              onClick={() =>
                setCurrentIndex((i) => Math.min(totalQuestions - 1, i + 1))
              }
              className="min-h-11 rounded-lg bg-[var(--accent)] px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-[var(--accent-strong)] disabled:opacity-40"
            >
              Next &rarr;
            </button>
          </div>
        </section>
      ) : (
        <p className="rounded-xl border border-dashed border-[var(--border)] bg-[var(--surface)] p-6 text-center text-sm text-[var(--muted)]">
          No questions found for this interview guide.
        </p>
      )}

      {/* Session summary */}
      <section className="flex flex-col gap-2 rounded-xl border border-[var(--border)] bg-[var(--surface)] p-5">
        <label
          htmlFor="session-summary"
          className="text-sm font-semibold text-[var(--text)]"
        >
          Post-interview summary &amp; closing notes
        </label>
        <textarea
          id="session-summary"
          rows={3}
          disabled={!consentGiven}
          value={summary}
          onChange={(e) => {
            const val = e.target.value;
            setSummary(val);
            latestPayloadRef.current = {
              ...latestPayloadRef.current,
              summary: val,
            };
            scheduleAutosave();
          }}
          placeholder="Key takeaways, follow-up contacts suggested, or workflow surprises..."
          className="w-full rounded-lg border border-[var(--border)] bg-[var(--surface)] px-3 py-2 text-sm text-[var(--text)] placeholder:text-[var(--muted)]/60 disabled:cursor-not-allowed disabled:bg-[var(--surface-2)]"
        />
      </section>
    </div>
  );
}
