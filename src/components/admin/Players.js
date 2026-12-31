"use client";

import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { SelectField } from "@/components/ui/SelectField";
import { TextField } from "@/components/ui/TextField";
import { usePlayers } from "@/hooks/usePlayers";
import { formatShortDate } from "@/lib/dates";
import { Badge } from "./Badge";
import { LoadState } from "./LoadState";
import { PageHeader } from "./PageHeader";
import { Panel } from "./Panel";

const show = (number) => number.toLocaleString("en");
const head = "py-3 pr-4 font-medium";
const cell = "py-3 pr-4";
const wide = "max-md:hidden"; // columns that phones show under the name

function PlayerRow({ player, isSaving, onChange }) {
  const { username, joinedAt, quizzes, points, lastPlayed, isHidden, isGuest } = player;
  const played = lastPlayed ? formatShortDate(lastPlayed) : "Never";

  return (
    <tr className="border-t border-line/20">
      <th scope="row" className={`${cell} w-full text-left font-normal md:w-auto`}>
        <span className="flex items-center gap-3">
          <Avatar name={username || "?"} className="size-10 text-sm max-[22.5rem]:hidden" />
          <span className="min-w-0">
            <span className="block font-semibold wrap-anywhere">{username || "No name yet"}</span>
            {(isGuest || isHidden) && (
              <span className="mt-1 flex gap-1.5">
                {isGuest && <Badge>Guest</Badge>}
                {isHidden && <Badge tone="waiting">Hidden</Badge>}
              </span>
            )}
            <span className="mt-0.5 block text-[0.8125rem] leading-5 text-muted md:hidden">
              {lastPlayed ? `Played ${played}` : "Never played"}
            </span>
          </span>
        </span>
      </th>
      <td className={`${cell} ${wide}`}>{formatShortDate(joinedAt)}</td>
      <td className={`${cell} ${wide} text-right tabular-nums`}>{show(quizzes)}</td>
      <td className={`${cell} text-right font-semibold tabular-nums`}>{show(points)}</td>
      <td className={`${cell} ${wide} pl-6`}>{played}</td>
      <td className="py-3 text-right">
        {username && (
          <Button
            variant="plain"
            className="px-3.5"
            isLoading={isSaving}
            aria-label={`${isHidden ? "Show" : "Hide"} ${username} on the leaderboard`}
            onClick={() => onChange(player, !isHidden)}
          >
            {isHidden ? "Show" : "Hide"}
          </Button>
        )}
      </td>
    </tr>
  );
}

export function Players() {
  const list = usePlayers();
  const { status, players, total, page, pages } = list;
  const isShown = status === "ready" || (status === "loading" && list.hasLoaded);

  return (
    <>
      <PageHeader
        title="Players"
        text="Everyone with an account, and guests who have played. Hide someone if their name is rude: they can still play, but the leaderboard won't show them."
      />
      <Panel>
        <div className="grid gap-4 sm:grid-cols-2 xl:max-w-2xl">
          <TextField
            label="Search"
            type="search"
            placeholder="Part of a name"
            value={list.text}
            onChange={(event) => list.setText(event.target.value)}
          />
          <SelectField label="Sort by" value={list.sortBy} onChange={(event) => list.setSortBy(event.target.value)}>
            <option value="newest">Newest first</option>
            <option value="points">Most points</option>
            <option value="recent">Played most recently</option>
          </SelectField>
        </div>
        <p role="status" className="mt-5 min-h-5 text-sm text-muted">
          {list.message || (isShown && `${show(total)} ${total === 1 ? "player" : "players"}`)}
        </p>
        {!isShown && <LoadState status={status} onRetry={list.reload} />}
        {isShown && total === 0 && (
          <p className="py-10 text-center text-sm">
            {list.search ? "No player has that name." : "No players yet."}
          </p>
        )}
        {isShown && total > 0 && (
          <table aria-busy={status === "loading"} className="mt-2 w-full text-sm aria-busy:opacity-60">
            <thead className="text-[0.8125rem] text-muted">
              <tr>
                <th scope="col" className={`${head} text-left`}>Player</th>
                <th scope="col" className={`${head} ${wide} text-left`}>Joined</th>
                <th scope="col" className={`${head} ${wide} text-right`}>Quizzes</th>
                <th scope="col" className={`${head} text-right`}>Points</th>
                <th scope="col" className={`${head} ${wide} pl-6 text-left`}>Last played</th>
                <th scope="col" className="py-3 text-right font-medium">
                  <span className="max-md:sr-only">Leaderboard</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {players.map((player) => (
                <PlayerRow
                  key={player.id}
                  player={player}
                  isSaving={list.savingId === player.id}
                  onChange={list.setHidden}
                />
              ))}
            </tbody>
          </table>
        )}
        {isShown && pages > 1 && (
          <nav aria-label="Pages" className="mt-4 flex items-center justify-between gap-3 border-t border-line/20 pt-4">
            <Button variant="plain" disabled={page === 0} onClick={() => list.setPage(page - 1)}>
              Previous
            </Button>
            <span className="text-sm">
              Page {page + 1} of {pages}
            </span>
            <Button variant="plain" disabled={page + 1 >= pages} onClick={() => list.setPage(page + 1)}>
              Next
            </Button>
          </nav>
        )}
      </Panel>
    </>
  );
}
