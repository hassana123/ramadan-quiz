"use client";

import Link from "next/link";
import { SheetScreen } from "@/components/layout/SheetScreen";
import { TopBar } from "@/components/layout/TopBar";
import { Button } from "@/components/ui/Button";
import { Icon } from "@/components/ui/Icon";
import { useQuranSearch } from "@/hooks/useQuranSearch";
import { useQueryParam } from "@/hooks/useQueryParam";
import { markWords, SEARCH_IDEAS } from "@/lib/quranSearch";
import { Sources } from "./Sources";
import { VerseNotes } from "./VerseNotes";

function SearchBox({ value, onChange }) {
  return (
    <div className="relative">
      <Icon name="search" className="pointer-events-none absolute top-4 left-4.5 size-6 text-leaf-dark" />
      <input
        type="search"
        aria-label="Search the meaning of the Qur'an"
        placeholder="Mercy, or 2:255"
        enterKeyHint="search"
        autoComplete="off"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        className="h-14 w-full rounded-full bg-white pr-5 pl-13 text-base text-ink placeholder:text-muted focus-visible:outline-3 focus-visible:outline-offset-2 focus-visible:outline-star"
      />
    </div>
  );
}

function Ideas({ onChoose }) {
  return (
    <div className="py-4 text-center">
      <h2 className="font-heading text-xl font-medium">What is on your mind?</h2>
      <p className="mt-2 text-sm leading-6 text-muted">Find the verses that speak about it.</p>
      <ul className="mt-5 flex flex-wrap justify-center gap-2.5">
        {SEARCH_IDEAS.map((idea) => (
          <li key={idea}>
            <button
              type="button"
              onClick={() => onChoose(idea)}
              className="min-h-11 rounded-full bg-mist/70 px-5 font-medium text-night transition focus-visible:outline-3 focus-visible:outline-star active:scale-95"
            >
              {idea}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Result({ result, words }) {
  const { surah, verse, page, meaning, notes } = result;
  return (
    <li className="rounded-3xl border border-mist p-4">
      <Link
        href={`/quran/read?page=${page}&surah=${surah.number}&verse=${verse}`}
        className="block rounded-2xl focus-visible:outline-3 focus-visible:outline-offset-4 focus-visible:outline-star"
      >
        <span className="flex items-center justify-between gap-3 text-sm font-semibold text-leaf-dark">
          {surah.name} {surah.number}:{verse}
          <Icon name="right" className="size-4.5" />
        </span>
        <span className="mt-1.5 block leading-6.5">
          {markWords(meaning, words).map(({ text, isMatch }, index) =>
            isMatch ? (
              <mark key={index} className="rounded bg-tint-gold text-inherit">
                {text}
              </mark>
            ) : (
              text
            ),
          )}
        </span>
      </Link>
      {notes && <VerseNotes notes={notes} />}
    </li>
  );
}

function Results({ search }) {
  const { status, total, results, words, showMore, retry } = search;
  if (status === "loading") {
    return (
      <p role="status" className="py-10 text-center">
        Searching...
      </p>
    );
  }
  if (status !== "ready") {
    return (
      <div className="py-10 text-center">
        <p role="alert" className="mb-5">
          We couldn&apos;t search. Check your internet and try again.
        </p>
        <Button variant="dark" onClick={retry}>
          Try again
        </Button>
      </div>
    );
  }
  return (
    <>
      <p role="status" className="text-sm text-muted">
        {total === 0 ? "No verses found. Try another word, or fewer words." : `${total} ${total === 1 ? "verse" : "verses"}`}
      </p>
      <ul className="space-y-3">
        {results.map((result) => (
          <Result key={result.id} result={result} words={words} />
        ))}
      </ul>
      {showMore && (
        <Button variant="plain" fullWidth onClick={showMore}>
          Show more
        </Button>
      )}
    </>
  );
}

function Search({ firstText }) {
  const search = useQuranSearch(firstText);
  return (
    <SheetScreen
      className="gap-4 pt-9 pb-10"
      art={<div className="absolute inset-0 bg-star-tiles opacity-40" />}
      header={
        <div className="w-full space-y-5 pt-6 pb-7">
          <TopBar title="Search the Qur'an" href="/quran" />
          <SearchBox value={search.text} onChange={search.change} />
        </div>
      }
    >
      {search.status === "idle" ? <Ideas onChoose={search.change} /> : <Results search={search} />}
      <div className="mt-auto pt-4">
        <Sources hasAudio={false} />
      </div>
    </SheetScreen>
  );
}

// Searches the English meaning. /quran/search?for=mercy starts with a word.
export function QuranSearch() {
  const firstText = useQueryParam("for") ?? "";
  return <Search key={firstText} firstText={firstText} />;
}
