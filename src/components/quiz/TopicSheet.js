"use client";

import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Icon } from "@/components/ui/Icon";
import { SheetTitle } from "@/components/ui/SheetTitle";
import { useQuizTopics } from "@/hooks/useQuizTopics";
import { cn } from "@/lib/cn";

const subjectIcons = {
  "subject:Stories of the Prophets": "book",
  "subject:Hadith": "quote",
  "subject:Quran": "memory",
  "subject:Life of the Prophet ﷺ": "flag",
  "subject:Worship and rulings": "beads",
  "subject:Companions": "people",
  "subject:Beliefs and Islamic terms": "star",
  "subject:Women in Islam": "heart",
  "subject:Fasting and Ramadan": "moon",
};

const option =
  "focus-visible:outline-3 focus-visible:outline-star transition active:translate-y-0.5 aria-pressed:bg-night aria-pressed:text-white";

// A large tile for a whole subject.
function SubjectTile({ topic, ...props }) {
  return (
    <button
      type="button"
      className={cn(option, "group flex min-h-27 flex-col items-start rounded-3xl bg-mist/60 p-3.5 text-left text-night shadow-[0_4px_0_var(--color-mist)]")}
      {...props}
    >
      <Icon name={subjectIcons[topic.id] ?? "question"} className="size-6 text-leaf-dark group-aria-pressed:text-star" />
      <span className="mt-2 text-[0.95rem] leading-5 font-semibold">{topic.name}</span>
      <span className="mt-auto pt-1 text-xs opacity-75">{topic.count} questions</span>
    </button>
  );
}

// A small one for a mood or a narrower topic.
function TopicChip({ topic, ...props }) {
  return (
    <button
      type="button"
      className={cn(option, "min-h-11 rounded-full border border-line/40 bg-white px-4 text-sm font-medium text-night")}
      {...props}
    >
      {topic.name}
    </button>
  );
}

const titles = { Subjects: "Subjects", Topics: "Something narrower", Moods: "How you feel, or what you need" };
const ORDER = Object.keys(titles);

function TopicList({ groups, chosen, onChoose }) {
  return ORDER.map((name) => groups.find(({ title }) => title === name))
    .filter((group) => group?.topics.length > 0)
    .map(({ title, topics }) => {
      const isSubjects = title === "Subjects";
      const Option = isSubjects ? SubjectTile : TopicChip;
      return (
        <section key={title} className="mt-6">
          <h3 className="mb-3 text-sm font-medium text-muted">{titles[title]}</h3>
          <div className={isSubjects ? "grid grid-cols-2 gap-x-3 gap-y-4" : "flex flex-wrap gap-2"}>
            {topics.map((topic) => (
              <Option
                key={topic.id}
                topic={topic}
                aria-pressed={topic.id === chosen?.id}
                onClick={() => onChoose(topic)}
              />
            ))}
          </div>
        </section>
      );
    });
}

function SheetContent({ chosen, anyText, onChoose, onClose }) {
  const { groups, hasFailed, retry } = useQuizTopics();

  return (
    <div className="flex h-[calc(var(--screen)*0.88)] flex-col px-4 pt-5">
      <SheetTitle onClose={onClose}>Choose a topic</SheetTitle>
      <div className="-mx-4 mt-3 min-h-0 flex-1 overflow-y-auto px-4 pb-8">
        <button
          type="button"
          aria-pressed={!chosen}
          onClick={() => onChoose(null)}
          className={cn(option, "flex min-h-14 w-full items-center gap-3 rounded-3xl bg-tint-gold px-4 text-left font-semibold text-coffee shadow-[0_4px_0_var(--color-gold)]")}
        >
          <Icon name="star" className="size-6 shrink-0" />
          {anyText}
        </button>
        {groups && <TopicList groups={groups} chosen={chosen} onChoose={onChoose} />}
        {!groups && !hasFailed && (
          <p role="status" className="py-10 text-center text-muted">
            Getting the topics...
          </p>
        )}
        {hasFailed && (
          <div role="alert" className="py-8 text-center">
            <p>We couldn&apos;t load the topics. Check your connection.</p>
            <Button variant="leaf" className="mt-4" onClick={retry}>
              Try again
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}

// chosen: the topic now, or null. anyText: what playing without a topic is called.
export function TopicSheet({ isOpen, onClose, ...props }) {
  return (
    <Dialog isOpen={isOpen} onClose={onClose} label="Choose a topic" place="sheet">
      <SheetContent onClose={onClose} {...props} />
    </Dialog>
  );
}
