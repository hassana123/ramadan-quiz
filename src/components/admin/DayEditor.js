"use client";

import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { useAdminDays } from "@/hooks/useAdminDays";
import { TITLE_MAX, useDayEditor } from "@/hooks/useDayEditor";
import { useRamadanQuiz } from "@/hooks/useRamadanQuiz";
import { RAMADAN_QUESTIONS } from "@/lib/quizRules";
import { formatShortDate } from "@/lib/dates";
import { isRamadanDay, RAMADAN_DAYS } from "@/lib/ramadanQuiz";
import { LoadState } from "./LoadState";
import { PageHeader } from "./PageHeader";
import { Panel } from "./Panel";
import { QuestionBrowser } from "./QuestionBrowser";
import { QuestionRow } from "./QuestionRow";
import { TopicPicker } from "./TopicPicker";

function getHint(editor) {
  if (editor.message) return editor.message;
  return editor.picked.length === RAMADAN_QUESTIONS
    ? "Not saved yet"
    : `Choose ${RAMADAN_QUESTIONS} questions to save`;
}

// Previous and next day. They wait while there are changes, so nothing is lost by accident.
function DayLinks({ number, isChanged }) {
  if (isChanged) return null;
  return (
    <nav aria-label="Other days" className="flex gap-2">
      {number > 1 && (
        <Button variant="plain" href={`/admin/day?day=${number - 1}`}>
          Day {number - 1}
        </Button>
      )}
      {number < RAMADAN_DAYS.length && (
        <Button variant="plain" href={`/admin/day?day=${number + 1}`}>
          Day {number + 1}
        </Button>
      )}
    </nav>
  );
}

function EditorForm({ admin, number, onReset }) {
  const editor = useDayEditor(admin, number);
  const { today, days, isTest } = useRamadanQuiz();
  const hasOpened = today !== null && number <= today;

  async function reset() {
    if (await editor.reset()) onReset();
  }

  return (
    <>
      <PageHeader
        title={`Day ${number}`}
        text={`${hasOpened ? "Open now" : `Opens on ${formatShortDate(days[number - 1].opensOn)}`} · ${editor.isChosen ? "Chosen by you" : "Suggested by the app"}`}
        back={{ href: "/admin/days", text: "All days" }}
      >
        <DayLinks number={number} isChanged={editor.isChanged} />
      </PageHeader>
      {hasOpened && (
        <p className="mb-5 rounded-2xl bg-tint-gold px-4 py-3 text-sm leading-5.5">
          This day is already open, so some people may have played it. Changes only reach people who
          play from now on.
        </p>
      )}
      <div className="grid items-start gap-4 md:gap-5 xl:grid-cols-2">
        <div className="grid min-w-0 gap-4 md:gap-5">
          <Panel className="space-y-5">
            <TopicPicker
              groups={editor.groups}
              value={editor.topicId}
              onChange={editor.setTopicId}
              onFill={editor.fill}
            />
            <TextField
              label="Title"
              hint={`Players see "Day ${number}: ${editor.title.trim() || "..."}"`}
              maxLength={TITLE_MAX}
              value={editor.title}
              onChange={(event) => editor.setTitle(event.target.value)}
            />
          </Panel>
          <Panel>
            <section>
              <h2 className="font-heading text-xl font-medium">
                Questions{" "}
                <span className="text-base text-muted">
                  {editor.picked.length} of {RAMADAN_QUESTIONS}
                </span>
              </h2>
              <ol>
                {editor.picked.map((question) => (
                  <QuestionRow
                    key={question.id}
                    question={question}
                    note={question.id in editor.usedOn && `Also on day ${editor.usedOn[question.id]}`}
                    action={{ icon: "cross", label: "Remove", onClick: () => editor.remove(question) }}
                  />
                ))}
              </ol>
              <div className="mt-2 flex flex-wrap justify-center gap-x-4">
                {editor.isChosen && (
                  <Button variant="link" className="text-sm text-link normal-case" disabled={editor.isSaving} onClick={reset}>
                    Use the app&apos;s suggestion
                  </Button>
                )}
                {isTest && !editor.isChanged && (
                  <Button variant="link" className="text-sm text-link normal-case" href={`/quiz/ramadan/play?day=${number}`}>
                    Try this quiz
                  </Button>
                )}
              </div>
            </section>
          </Panel>
        </div>
        <Panel>
          <QuestionBrowser
            key={editor.topicId}
            questions={editor.available}
            usedOn={editor.usedOn}
            isFull={editor.isFull}
            onAdd={editor.add}
          />
        </Panel>
      </div>
      {(editor.isChanged || editor.message) && (
        <div className="sticky bottom-[calc(var(--nav-height)+0.75rem)] z-10 mt-5 rounded-3xl border border-line/30 bg-white p-3 shadow-[0_6px_24px_rgb(11_58_27/0.16)] sm:flex sm:items-center sm:justify-between sm:gap-4 sm:pl-6 md:bottom-4">
          <p role="status" className="text-sm max-sm:mb-2 max-sm:text-center">
            {getHint(editor)}
          </p>
          <Button
            variant="leaf"
            className="max-sm:w-full"
            disabled={!editor.canSave || !editor.isChanged}
            isLoading={editor.isSaving}
            onClick={editor.save}
          >
            Save day {number}
          </Button>
        </div>
      )}
    </>
  );
}

function LoadedDay({ number }) {
  const admin = useAdminDays();
  const [round, setRound] = useState(0); // starts the form again after going back to the suggestion

  if (admin.status !== "ready") return <LoadState status={admin.status} onRetry={admin.retry} />;
  return (
    <EditorForm
      key={`${number}-${round}`}
      admin={admin}
      number={number}
      onReset={() => setRound(round + 1)}
    />
  );
}

// The address says which day: /admin/day?day=5
export function DayEditor() {
  const number = Number(useSearchParams().get("day"));
  if (isRamadanDay(number)) return <LoadedDay number={number} />;
  return (
    <PageHeader
      title="We couldn't find that day"
      text="Choose one of the 30 days."
      back={{ href: "/admin/days", text: "All days" }}
    />
  );
}
