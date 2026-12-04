"use client";

import { MediaDetailPage } from "@/components/MediaDetailPage";
import { use } from "react";

/** Detail page for a movie. The Title detail module does the work. */
export default function MovieDetailPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  return <MediaDetailPage id={Number(id)} mediaType="movie" />;
}
