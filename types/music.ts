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

export interface InstrumentProps {
  tonic: number;
  sound: (notes: Notes, length?: number) => void;
}

export interface HarmonyProps extends InstrumentProps {
  event: NoteEvent;
  previous: Notes;
}
