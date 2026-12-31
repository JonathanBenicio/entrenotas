import type { triadTypes } from "../music.js";

export type Notes = readonly number[];

export interface NoteEvent {
  notes: Notes;
  label?: string;
}

export interface Triad {
  root: number;
  quality: keyof typeof triadTypes;
  spelling?: string;
  manual?: boolean;
}

export interface VoiceMovement {
  from: number;
  to: number;
  delta: number;
}
