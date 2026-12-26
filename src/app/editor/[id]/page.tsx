import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { EditorFallback, EditorWorkspace } from "@/components/editor";
import { formatEntryTimestamp } from "@/lib/entries/format";
import { createClient } from "@/lib/supabase/server";
import type { Entry } from "@/types";

export const metadata: Metadata = {
  title: "Edit entry · Lembar",
};

const UUID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

interface EditEntryPageProps {
  params: Promise<{ id: string }>;
}

export default function EditEntryPage({ params }: EditEntryPageProps) {
  return (
    <Suspense fallback={<EditorFallback />}>
      <EditEntryContent params={params} />
    </Suspense>
  );
}

async function EditEntryContent({ params }: EditEntryPageProps) {
  const { id } = await params;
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

  if (!UUID_PATTERN.test(id)) {
    notFound();
  }

  let entry: Entry | null = null;

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("entries")
      .select("*")
      .eq("id", id)
      .eq("user_id", userId)
      .maybeSingle();

    if (error) {
      console.error("[editor] Unable to load entry:", error.message);
    }

    entry = (data as Entry | null) ?? null;
  } catch (error) {
    console.error(
      "[editor] Unable to load entry:",
      error instanceof Error ? error.message : error,
    );
  }

  if (!entry) {
    notFound();
  }

  const timestamp = formatEntryTimestamp(entry.created_at);

  return (
    <EditorWorkspace
      key={entry.id}
      entry={{
        id: entry.id,
        title: entry.title,
        body: entry.body,
        mood: entry.mood,
        tags: entry.tags,
        entry_date: entry.entry_date,
        updatedAt: entry.updated_at,
      }}
      heading="Edit entry"
      timestampLabel={timestamp.label}
      timestampDateTime={timestamp.dateTime}
      userId={userId}
      entryDate={entry.entry_date}
    />
  );
}
