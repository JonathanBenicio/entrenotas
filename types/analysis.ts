import type { NoteEvent } from "./music.ts";

export interface TimedNoteEvent extends NoteEvent {
  time: number;
  end: number;
  strength?: number[];
}

export interface AnalysisRequest {
  samples: Float32Array<ArrayBuffer>;
  duration: number;
}

export type AnalysisMessage =
  | { type: "progress"; stage: string; percent: number }
  | { type: "result"; events: TimedNoteEvent[]; parts: Blob[] }
  | { type: "error"; error: string };
