"""Regenerate the two original chord diagrams with PyGuitarPro."""
from pathlib import Path
import guitarpro as gp
from guitarpro.models import Song, Beat, Note, BeatStatus, NoteType, Duration

song = Song()
song.title = "Duas formas"
track = song.tracks[0]
track.name = "Violão"
voice = track.measures[0].voices[0]
for chord in [(0, 1, 0, 2, 3), (0, 1, 2, 2, 0)]:
    beat = Beat(voice, status=BeatStatus.normal, duration=Duration(value=2))
    for string, fret in enumerate(chord, 1):
        beat.notes.append(Note(beat, value=fret, string=string, type=NoteType.normal))
    voice.beats.append(beat)
gp.write(song, str(Path(__file__).with_name("formas.gp5")))
