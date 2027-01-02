import React, { useState } from "react";
import { ArrowRight, Download, RotateCcw, Undo2 } from "lucide-react";
import { material } from "./examples/material";
import { readTabs } from "./GuitarPro.tsx";
import { readSheet, validateSheet } from "./Sheet.tsx";
import { readChart } from "./charts.ts";
import { exercise } from "./music";
import { readFile } from "./sound";

const groups = [
  [
    "Importar",
    [
      [
        "Áudio WAV",
        "wav",
        "Reproduza e alterne entre Notas e Acordes. Procure duas tríades separadas em 0:02. A detecção é uma estimativa.",
      ],
      [
        "Arquivo MIDI",
        "mid",
        "Toque no segundo evento. Dó e Mi permanecem acesos e Lá substitui Sol.",
      ],
      [
        "Cifra e capotraste",
        "cho",
        "Escolha capotraste 2. A forma muda para preservar a altura do acorde. Compare com Tom original.",
      ],
      [
        "Partitura MusicXML",
        "musicxml",
        "Avance um compasso. Observe que Dó e Mi mantêm as posições na pauta.",
      ],
      [
        "Partitura compactada",
        "mxl",
        "Abra a partitura e siga o cursor. O arquivo MXL contém o mesmo exercício do MusicXML.",
      ],
      [
        "Guitar Pro",
        "gp5",
        "Clique nas duas colunas. A terceira corda passa de solta para a segunda casa.",
      ],
      [
        "Digitalização",
        "musicxml",
        "Simulação com MusicXML já convertido. Confira se há dois compassos de quatro tempos. Para converter uma imagem própria, use Audiveris no servidor local.",
      ],
    ],
  ],
  [
    "Praticar",
    [
      [
        "Instrumentos",
        "mid",
        "Troque Violão por Piano e clique no segundo evento. Localize Lá, Dó e Mi nas teclas.",
      ],
      [
        "Repetição A–B",
        "mid",
        "Pressione Reproduzir. O primeiro acorde se repete de 0 a 2 segundos. Limpe o trecho para ouvir o segundo.",
        "range",
      ],
      [
        "Sincronização",
        "cho",
        "Toque o estudo e observe a marca mudar em 0:02. Em Sincronizar cifra, ajuste a entrada com +50 ms ou peça uma sugestão DTW.",
        "sync",
      ],
      [
        "Revisar notas",
        "mid",
        "O primeiro acorde tem uma nota alterada de propósito. Use Restaurar evento para recuperar Dó maior.",
        "review",
      ],
      [
        "Mixagem",
        "wav",
        "Ative a mixagem, use Solo em Graves e compare com o original. As camadas são estimadas. Demucs exige servidor ou pistas importadas.",
        "mixer",
      ],
      [
        "Dó maior e menor",
        "mid",
        "Ouça Dó, Mi e Sol. Qual nota precisa descer um semitom para formar Dó menor?",
        "triads",
      ],
      [
        "Círculo das quintas",
        "mid",
        "Escolha Sol maior no círculo e encontre sua relativa menor, Mi menor.",
        "circle",
      ],
      [
        "Mapa CAGED",
        "mid",
        "Selecione a forma E em Dó maior. Confira a fundamental na sexta corda, casa 8.",
        "map",
      ],
      [
        "Professor musical",
        "mid",
        "Em Pergunta, escolha quais notas permanecem entre os acordes. A regra local identifica Dó e Mi.",
        "teacher",
      ],
      [
        "Professor com IA",
        "mid",
        "Demonstração sem envio. Dó e Mi permanecem em C e Am, então procure mover apenas um dedo. Compare com a regra local. Para consultar um modelo, abra Configurações de IA. OpenRouter exige internet e chave.",
        "teacher",
      ],
    ],
  ],
  [
    "Organizar",
    [
      [
        "Biblioteca e busca",
        "mid",
        "Na biblioteca, salve este estudo como Duas formas e filtre por esse título. O filtro local dispensa internet. A pesquisa de metadados precisa de servidor local e rede.",
        "library",
      ],
      [
        "Identificação musical",
        "wav",
        "Simulação sem consulta externa. Este áudio didático não pertence a um álbum. Se a busca não encontrar correspondência, preencha o título Duas formas e o artista EntreNotas. A identificação real requer servidor local e AcoustID.",
        "library",
      ],
      [
        "Estudo offline",
        "mid",
        "No build instalável, abra o painel offline no fim da página e aguarde a confirmação do cache. Desative a rede e reabra este MIDI pela galeria.",
        "offline",
      ],
      [
        "Teoria e prática",
        "mid",
        "Abra Aprender para ouvir intervalos ou Laboratório para montar Dó maior. Em Praticar, o microfone requer permissão. Sem ele, confira Dó, Mi e Sol no fluxo.",
      ],
    ],
  ],
];
export function toolExample(id) {
  return groups[1][1].find((item) => item[3] === id);
}
export function formatExample(format) {
  const ext = { Cifra: "cho", Partitura: "musicxml", Tablatura: "gp5" }[format];
  return groups[0][1].find((item) => item[1] === ext);
}
function download([, ext, , tool]) {
  const file = material(ext, tool),
    url = URL.createObjectURL(file),
    a = document.createElement("a");
  a.href = url;
  a.download = file.name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
export function Gallery({ start }) {
  const [group, set] = useState(0);
  return (
    <div className="gallery">
      <p>
        Experimente com Dó maior e Lá menor. Seu estudo fica pausado enquanto
        você explora.
      </p>
      <div className="galleryNav">
        {groups.map(([title], i) => (
          <button key={title} aria-pressed={group === i} onClick={() => set(i)}>
            {title}
          </button>
        ))}
      </div>
      <div className="galleryList">
        {groups[group][1].map((item) => (
          <div key={item[0]}>
            <button className="startSample" onClick={() => start(item)}>
              <span>
                <b>{item[0]}</b>
                <small>{item[1].toUpperCase()}</small>
              </span>
              <ArrowRight size={17} />
            </button>
            <button
              aria-label={"Baixar " + item[0]}
              title={"Baixar ." + item[1]}
              onClick={() => download(item)}
            >
              <Download size={17} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
export function SampleBar({ item, start, exit, open }) {
  return (
    <section className="sampleBar">
      <small>EXEMPLO GUIADO</small>
      <h2>{item[0]}</h2>
      <p>{item[2]}</p>
      <div>
        {item[3] === "library" && (
          <button onClick={() => open("Minha biblioteca")}>
            Abrir biblioteca
          </button>
        )}
        {item[3] === "offline" &&
          import.meta.env.PROD &&
          import.meta.env.MODE !== "standalone" && (
            <button
              onClick={() => {
                const panel = document.querySelector(".offline");
                if (panel) {
                  panel.open = true;
                  panel.scrollIntoView({ block: "center" });
                }
              }}
            >
              Ver estado offline
            </button>
          )}
        <button onClick={() => start(item)}>
          <RotateCcw size={15} />
          Reiniciar
        </button>
        <button onClick={() => download(item)}>
          <Download size={15} />
          Baixar .{item[1]}
        </button>
        <button onClick={exit}>
          <Undo2 size={15} />
          Retomar estudo
        </button>
      </div>
    </section>
  );
}
export async function sampleSong([title, ext, , tool], signal, progress) {
  const file = material(ext, tool);
  const song = ["wav", "mid"].includes(ext)
    ? await readFile(file, signal, progress)
    : exercise(title, "C Am", 120);
  song.title = "Duas formas · " + title;
  song.key = 0;
  song.imported = false;
  if (song.audio) {
    song.file = file;
    song.recording = true;
  }
  if (ext === "gp5") song.tabs = await readTabs(file);
  if (ext === "mxl" || ext === "musicxml") {
    song.sheet = await readSheet(file);
    validateSheet(song.sheet);
    song.offset = 0;
  }
  if (ext === "cho") {
    const text = await file.text();
    song.chart = readChart({
      text,
      original: text,
      times: [0, 2],
      follow: true,
    });
  }
  if (tool === "review")
    song.corrections = { Notas: { 0: { time: 0, value: "=Cm" } } };
  if (tool === "range") song.range = { a: 0, b: 2 };
  if (tool === "teacher") song.position = 2;
  return song;
}
