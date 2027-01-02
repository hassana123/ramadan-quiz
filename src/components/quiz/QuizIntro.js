import { NightScreen } from "@/components/layout/NightScreen";
import { Icon } from "@/components/ui/Icon";
import { SECONDS_BEFORE_NEXT } from "@/lib/quizRules";
import { getQuizFacts } from "./quizFacts";
import { QuizHero } from "./QuizHero";

const rules = [
  "Pick an answer and submit before time runs out.",
  "Wrong answers don't take points away.",
  "You'll see the right answer after every question.",
  `The next question then comes by itself after ${SECONDS_BEFORE_NEXT} seconds.`,
];

// The first quiz page. Put its buttons inside. picker: the button that changes the topic.
export function QuizIntro({ round, picker, children }) {
  return (
    <NightScreen hasNav className="pt-6 pb-0">
      <QuizHero
        title={round.title}
        subtitle={round.subtitle}
        note={round.isDone && round.doneNote}
        facts={getQuizFacts(round.questions)}
        home={round.home}
        picker={picker}
      />
      <ul className="mt-5 space-y-2.5">
        {rules.map((rule) => (
          <li key={rule} className="flex gap-3 font-heading text-sm leading-5.5">
            <Icon name="check" className="size-5 shrink-0 text-leaf-light [stroke-width:2.6]" />
            {rule}
          </li>
        ))}
      </ul>
      <div className="sticky bottom-(--nav-height) -mx-4 mt-auto bg-linear-to-t from-night from-70% to-transparent px-4 pb-5 flex flex-col items-center gap-4 pt-8">{children}</div>
    </NightScreen>
  );
}
