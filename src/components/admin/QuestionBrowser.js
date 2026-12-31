"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Switch } from "@/components/ui/Switch";
import { TextField } from "@/components/ui/TextField";
import { searchQuestions } from "@/lib/questionTopics";
import { QuestionRow } from "./QuestionRow";

const STEP = 15;
const levels = ["All", "Easy", "Medium", "Hard"].map((level) => ({ value: level, text: level }));

// The questions that can be added. usedOn: { "1.1": 8 } says which other day has a question.
export function QuestionBrowser({ questions, usedOn, isFull, onAdd }) {
  const [text, setText] = useState("");
  const [level, setLevel] = useState("All");
  const [shown, setShown] = useState(STEP);

  const found = searchQuestions(questions, text)
    .filter((question) => level === "All" || question.level === level)
    // Questions already on another day go last.
    .toSorted((a, b) => Number(a.id in usedOn) - Number(b.id in usedOn));

  function change(setter) {
    return (value) => {
      setter(value);
      setShown(STEP);
    };
  }

  return (
    <section>
      <h2 className="font-heading text-xl font-medium">Add questions</h2>
      <TextField
        label="Search"
        type="search"
        placeholder="A word, such as Badr"
        value={text}
        onChange={(event) => change(setText)(event.target.value)}
        className="mt-3"
      />
      <Switch label="Level" tone="page" options={levels} value={level} onChange={change(setLevel)} className="mt-4 [&>button]:px-2" />
      <p role="status" className="mt-4 text-sm text-muted">
        {found.length} {found.length === 1 ? "question" : "questions"}
        {isFull && ". The day is full, so remove one before you add another."}
      </p>
      <ul>
        {found.slice(0, shown).map((question) => (
          <QuestionRow
            key={question.id}
            question={question}
            note={question.id in usedOn && `Already on day ${usedOn[question.id]}`}
            action={{ icon: "plus", label: "Add", disabled: isFull, onClick: () => onAdd(question) }}
          />
        ))}
      </ul>
      {found.length > shown && (
        <Button variant="link" className="mt-2 w-full text-sm text-link" onClick={() => setShown(shown + STEP)}>
          Show more
        </Button>
      )}
    </section>
  );
}
