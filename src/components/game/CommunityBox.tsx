"use client";
import { CommunityStats } from "./StatsPanel";

/** Client island for server pages. */
export function CommunityBox({ number }: { number: number }) {
  return <CommunityStats number={number} />;
}
