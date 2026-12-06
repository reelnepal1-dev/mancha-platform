import type { Metadata } from "next";

import { PlayDetail } from "@/components/preview/PlayDetail";
import { getPlay, getPlays } from "@/lib/data";

export const dynamicParams = false;
const PLACEHOLDER = "_";

export async function generateStaticParams() {
  const plays = await getPlays();
  return plays.length ? plays.map((p) => ({ id: p.id })) : [{ id: PLACEHOLDER }];
}

export async function generateMetadata({ params }: PageProps<"/preview/play/[id]">): Promise<Metadata> {
  const { id } = await params;
  const play = id === PLACEHOLDER ? null : await getPlay(id);
  return { title: play ? play.title : "Play" };
}

export default async function PreviewPlayPage({ params }: PageProps<"/preview/play/[id]">) {
  const { id } = await params;
  const play = id === PLACEHOLDER ? null : await getPlay(id);
  return <PlayDetail play={play} />;
}
