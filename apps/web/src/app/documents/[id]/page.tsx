"use client";

import { useParams } from "next/navigation";
import Inspector from "@/components/Inspector";

export default function DocumentPage() {
  const params = useParams<{ id: string }>();
  const id = params?.id ?? "";

  return (
    <main className="mx-auto max-w-5xl px-5 py-10 sm:px-8 sm:py-14">
      <Inspector id={id} />
    </main>
  );
}
