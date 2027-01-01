import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { getReadingList } from "@/lib/learnMore";

const FIRST_LINKS = 3;

// On the results screen: the verse or hadith behind each question, to read on a trusted site.
export function LearnMore({ lessons }) {
  const [showsAll, setShowsAll] = useState(false);
  const list = getReadingList(lessons);
  if (list.length === 0) return null;
  const hasMissed = list.some(({ isCorrect }) => !isCorrect);

  return (
    <section className="mt-5 rounded-3xl bg-page p-4 text-left text-ink">
      <h2 className="flex items-center gap-2 font-heading text-lg font-medium">
        <Icon name="memory" className="size-6 text-leaf-dark" />
        Learn more
      </h2>
      <p className="mt-1 text-sm text-muted">
        {hasMissed ? "Start with the ones you missed." : "Read where the answers come from."}
      </p>
      <ul className="mt-1 divide-y divide-line/20">
        {(showsAll ? list : list.slice(0, FIRST_LINKS)).map(({ id, question, isCorrect, link }) => (
          <li key={id}>
            <a
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-3 py-3 focus-visible:outline-3 focus-visible:outline-star"
            >
              <Icon
                name={isCorrect ? "check" : "cross"}
                className={`size-5 shrink-0 ${isCorrect ? "text-correct" : "text-wrong"}`}
              />
              <span className="min-w-0 flex-1">
                <span className="sr-only">{isCorrect ? "You got this right: " : "You missed this: "}</span>
                <span className="line-clamp-2 text-sm leading-5">{question}</span>
                <span className="mt-1 block text-sm font-semibold text-leaf-dark underline underline-offset-2">
                  {link.name}
                </span>
                <span className="sr-only"> (opens in a new tab)</span>
              </span>
              <Icon name="open" className="size-4.5 shrink-0 text-muted" />
            </a>
          </li>
        ))}
      </ul>
      {list.length > FIRST_LINKS && (
        <Button variant="link" className="mx-auto mt-1 flex text-sm text-link" onClick={() => setShowsAll(!showsAll)}>
          {showsAll ? "Show less" : `Show all ${list.length}`}
        </Button>
      )}
    </section>
  );
}
