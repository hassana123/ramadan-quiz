import { notFound } from "next/navigation";
import { Gallery } from "./Gallery";

export const metadata = { title: "Components" };

// A page for you to see every shared component. Visitors to the live site get a 404.
export default function ComponentsPage() {
  if (process.env.NODE_ENV === "production") notFound();
  return <Gallery />;
}
