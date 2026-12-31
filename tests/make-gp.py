import guitarpro as gp
from guitarpro.models import Song,Beat,Note,BeatStatus,NoteType
s=Song()
s.title='Teste da afinação'
t=s.tracks[0]
t.strings[-1].value=38
v=t.measures[0].voices[0]
b=Beat(v,status=BeatStatus.normal)
b.notes.append(Note(b,value=3,string=6,type=NoteType.normal))
v.beats.append(b)
for num in [3,4,5]:
 gp.write(s,'test.gp'+str(num))
