import { notFound } from "next/navigation";
import { DuaGate } from "@/components/duas/DuaGate";
import { DuaSession } from "@/components/duas/DuaSession";
import { DUA_GROUPS, getDuaGroup } from "@/lib/duas";

export const generateStaticParams = () => DUA_GROUPS.map(({ id }) => ({ group: id }));

export async function generateMetadata({ params }) {
  const group = getDuaGroup((await params).group);
  return { title: group ? `${group.title} duas` : "Duas" };
}

export default async function DuaGroupPage({ params }) {
  const { group } = await params;
  if (!getDuaGroup(group)) notFound();
  return (
    <DuaGate>
      <DuaSession groupId={group} />
    </DuaGate>
  );
}
