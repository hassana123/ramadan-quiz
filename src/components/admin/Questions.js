"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { useAdminDays } from "@/hooks/useAdminDays";
import { cn } from "@/lib/cn";
import { getTopicGroups, searchQuestions } from "@/lib/questionTopics";
import { Badge } from "./Badge";
import { LoadState } from "./LoadState";
import { PageHeader } from "./PageHeader";
import { Panel } from "./Panel";
import { TopicOptions } from "./TopicOptions";

const STEP = 20;
const LEVELS = ["Easy", "Medium", "Hard"];

function QuestionCard({ question, days }) {
  return (
    <li>
      <details className="group border-b border-line/20">
        <summary className="flex cursor-pointer list-none items-start gap-4 rounded-xl py-4 focus-visible:outline-3 focus-visible:outline-star [&::-webkit-details-marker]:hidden">
          <span className="min-w-0 flex-1">
            <span className="block leading-5.5 font-medium">{question.question}</span>
            <span className="mt-2 flex flex-wrap items-center gap-1.5 text-[0.8125rem] text-muted">
              <Badge>{question.level}</Badge>
              {days && <Badge tone="good">Day {days.join(", ")}</Badge>}
              <span>{question.topic}</span>
            </span>
          </span>
          <Icon name="down" className="mt-0.5 size-5 shrink-0 text-muted transition-transform group-open:rotate-180" />
        </summary>
        <div className="pb-5 text-sm leading-5.5">
          <ul className="grid gap-2 md:grid-cols-2">
            {question.options.map((option) => {
              const isRight = option === question.answer;
              return (
                <li
                  key={option}
                  className={cn(
                    "flex items-start gap-2 rounded-xl border px-3 py-2.5",
                    isRight ? "border-leaf-dark bg-selected font-semibold" : "border-line/30",
                  )}
                >
                  {isRight && <Icon name="check" className="mt-0.5 size-4.5 shrink-0 text-leaf-dark [stroke-width:2.6]" />}
                  <span>
                    {option}
                    {isRight && <span className="sr-only"> (right answer)</span>}
                  </span>
                </li>
              );
            })}
          </ul>
          {question.explanation && <p className="mt-3">{question.explanation}</p>}
          <p className="mt-2 text-muted">Source: {question.source}</p>
        </div>
      </details>
    </li>
  );
}

export function Questions() {
  const { status, questions, days, retry } = useAdminDays();
  const [text, setText] = useState("");
  const [topicId, setTopicId] = useState("");
  const [level, setLevel] = useState("");
  const [use, setUse] = useState("");
  const [shown, setShown] = useState(STEP);

  if (status !== "ready") return <LoadState status={status} onRetry={retry} />;

  const groups = getTopicGroups(questions);
  const topic = groups.flatMap(({ topics }) => topics).find(({ id }) => id === topicId);
  const daysOf = {};
  days.forEach(({ day, questionIds }) =>
    questionIds.forEach((id) => {
      daysOf[id] = [...(daysOf[id] ?? []), day];
    }),
  );
  const found = searchQuestions(questions, text).filter(
    (question) =>
      (!topic || topic.matches(question)) &&
      (!level || question.level === level) &&
      (!use || Boolean(daysOf[question.id]) === (use === "ramadan")),
  );

  const change = (setter) => (event) => {
    setter(event.target.value);
    setShown(STEP);
  };

  return (
    <>
      <PageHeader
        title="Questions"
        text={`All ${questions.length.toLocaleString("en")} questions in the app, with their answers. Tap one to see its options and source.`}
      />
      <Panel>
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <TextField label="Search" type="search" placeholder="A word, such as Badr" value={text} onChange={change(setText)} />
          <SelectField label="Topic or mood" value={topicId} onChange={change(setTopicId)}>
            <TopicOptions groups={groups} />
          </SelectField>
          <SelectField label="Level" value={level} onChange={change(setLevel)}>
            <option value="">All levels</option>
            {LEVELS.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </SelectField>
          <SelectField label="Used in" value={use} onChange={change(setUse)}>
            <option value="">Any quiz</option>
            <option value="ramadan">A Ramadan day</option>
            <option value="normal">No Ramadan day</option>
          </SelectField>
        </div>
        <p role="status" className="mt-5 border-b border-line/20 pb-3 text-sm text-muted">
          {found.length.toLocaleString("en")} {found.length === 1 ? "question" : "questions"}
        </p>
        <ul>
          {found.slice(0, shown).map((question) => (
            <QuestionCard key={question.id} question={question} days={daysOf[question.id]} />
          ))}
        </ul>
        {found.length > shown && (
          <Button variant="plain" className="mt-5 w-full" onClick={() => setShown(shown + STEP)}>
            Show more
          </Button>
        )}
      </Panel>
    </>
  );
}
