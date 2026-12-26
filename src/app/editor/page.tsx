import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { EditorFallback, EditorWorkspace } from "@/components/editor";
import { formatEntryTimestamp } from "@/lib/entries/format";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Write entry · Lembar",
};

export default function NewEntryPage() {
  return (
    <Suspense fallback={<EditorFallback />}>
      <NewEntryContent />
    </Suspense>
  );
}

async function NewEntryContent() {
  let userId: string | null = null;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();

    if (error) {
      console.error("[editor] Unable to verify session:", error.message);
    }

    userId = data.user?.id ?? null;
  } catch (error) {
    console.error(
      "[editor] Unable to verify session:",
      error instanceof Error ? error.message : error,
    );
  }

  if (!userId) {
    redirect("/login");
  }

  const timestamp = formatEntryTimestamp(new Date());
  const entryDate = new Date().toISOString().slice(0, 10);

  return (
    <EditorWorkspace
      heading="Write entry"
      timestampLabel={timestamp.label}
      timestampDateTime={timestamp.dateTime}
      userId={userId}
      entryDate={entryDate}
    />
  );
}
