import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, Easing, useCurrentFrame } from "remotion";
import { FPS, Reloj, Subtitulos, FraseVoz, fuentes, mapa, s2f, useT } from "./lib";

/**
 * Definición de un vídeo. Todo se anima en "tiempo de diseño": D[i] es el segundo (de diseño) en que empieza la
 * frase i del guion de voz, y D[n] el final de la última. El marco estira/encoge cada tramo para que coincida con
 * la voz real de ElevenLabs. El cierre (silberg3d.com) empieza en D[n] y dura 3,5 s.
 */
export type DefVideo = {
  id: string; // = nombre del guion en voz/guiones (sin .json)
  D: number[];
  destacar: string[]; // palabras que salen en amarillo en los subtítulos
  fondo: (t: number) => string; // fondo CSS (cielo) según el tiempo
  camara: (t: number) => { x: number; y: number; s: number }; // punto del mundo en el centro de la pantalla y zoom
  Mundo: React.FC; // contenido SVG en coordenadas del mundo (usa useT() para el tiempo de diseño)
  defs?: React.ReactNode; // <defs> SVG (degradados…)
  sonidos: [number, string, number?][]; // [segundo de diseño, efecto (pop, whoosh, ding, golpe, tic, paso), volumen]
  pasos?: [number, number][]; // tramos de diseño con pasos
};

export type Voz = { duracion: number; frases: FraseVoz[] };

export const tiemposVideo = (def: DefVideo, voz: Voz) => {
  const n = voz.frases.length;
  if (def.D.length !== n + 1) throw new Error(`${def.id}: D tiene ${def.D.length} valores y la voz ${n} frases (deben ser ${n + 1})`);
  const R = [0, ...voz.frases.slice(1).map((f) => f.desde - 0.15), voz.frases[n - 1].hasta + 0.5];
  const m = mapa(def.D, R);
  return { ...m, duracion: m.aReal(def.D[n] + 3.5) };
};

const Cierre: React.FC<{ d: number }> = ({ d }) => {
  const t = useT();
  if (t < d) return null;
  const e = t - d;
  const p = interpolate(e, [0, 0.45], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const p2 = interpolate(e, [0.4, 0.9], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.back(2)) });
  const latido = 1 + 0.04 * Math.sin(e * 6);
  const brillo = ((e * 0.8) % 1.4) - 0.2; // barrido de brillo sobre la URL
  const ICONOS = [
    // bobina de filamento
    <g fill="none" stroke="white" strokeWidth={8}><circle cx={50} cy={50} r={40} /><circle cx={50} cy={50} r={12} fill="white" /><path d="M50,10 C70,25 70,75 50,90" /></g>,
    // boquilla
    <g><rect x={25} y={5} width={50} height={40} fill="white" /><path d="M35,45 L65,45 L55,75 L45,75 Z" fill="white" /><rect x={47} y={78} width={6} height={14} fill="white" /></g>,
    // cubo impreso por capas
    <g>{[10, 28, 46, 64].map((y) => <rect key={y} x={15} y={y} width={70} height={14} rx={3} fill="white" />)}</g>,
    // estrella / pieza
    <path d="M50,5 L61,38 L95,38 L67,58 L78,92 L50,72 L22,92 L33,58 L5,38 L39,38 Z" fill="white" />,
  ];  return (
    <AbsoluteFill style={{ background: "#1f6feb", transform: `translateY(${(1 - p) * 1920}px)`, justifyContent: "center", alignItems: "center", flexDirection: "column", overflow: "hidden" }}>
      {Array.from({ length: 8 }, (_, i) => (
        <svg key={i} width={110} height={110} viewBox="0 0 100 100" style={{ position: "absolute", left: 80 + (i % 4) * 250, top: (((i * 410 + e * 160) % 2200) - 200), opacity: 0.22, transform: `rotate(${Math.sin(e * 2 + i) * 20}deg)` }}>{ICONOS[i % 4]}</svg>
      ))}
      <div style={{ fontFamily: "Rotulo", fontSize: 76, color: "white", textAlign: "center", padding: "0 80px", lineHeight: 1.15, transform: `translateY(${Math.sin(e * 3) * 6}px)` }}>¿Imprimes en 3D?</div>
      <div style={{ position: "relative", overflow: "hidden", marginTop: 60, transform: `scale(${p2 * latido})`, background: "#ffd43b", border: "8px solid #2b2233", borderRadius: 36, padding: "26px 54px", fontFamily: "Rotulo", fontSize: 96, color: "#2b2233", boxShadow: "14px 14px 0 #2b2233" }}>
        silberg3d.com
        <div style={{ position: "absolute", top: 0, bottom: 0, left: `${brillo * 100}%`, width: 90, background: "rgba(255,255,255,0.55)", transform: "skewX(-20deg)" }} />
      </div>
      <svg width={90} height={110} viewBox="0 0 90 110" style={{ marginTop: 30, transform: `translateY(${Math.abs(Math.sin(e * 5)) * -24}px)` }}>
        <path d="M45,5 L85,55 L60,55 L60,105 L30,105 L30,55 L5,55 Z" fill="#ffd43b" stroke="#2b2233" strokeWidth={7} strokeLinejoin="round" />
      </svg>
      <div style={{ marginTop: 10, fontFamily: "Sans800", fontSize: 46, color: "#dbeafe" }}>Filamento PLA y PETG · 1 kg desde 7,99 €</div>
    </AbsoluteFill>
  );
};

export const MarcoVideo: React.FC<{ def: DefVideo; voz: Voz }> = ({ def, voz }) => {
  const frame = useCurrentFrame();
  const { aDiseno, aReal } = tiemposVideo(def, voz);
  const t = aDiseno(frame / FPS);
  const c = def.camara(t);
  const fin = def.D[def.D.length - 1];
  const tr = `translate(540px,960px) scale(${c.s}) translate(${-c.x}px,${-c.y}px)`;
  const pasos: number[] = [];
  (def.pasos || []).forEach(([a, b]) => { for (let s = a; s < b; s += 0.35) pasos.push(s); });
  const Mundo = def.Mundo;
  return (
    <Reloj.Provider value={aDiseno}>
      <AbsoluteFill style={{ background: def.fondo(t) }}>
        <style>{fuentes}</style>
        <svg width={1080} height={1920} style={{ position: "absolute" }}>
          <defs>{def.defs}</defs>
          <g style={{ transform: tr }}><Mundo /></g>
        </svg>
        <div style={{ position: "absolute", top: 0, left: 0, right: 0, height: 700, background: "linear-gradient(rgba(20,10,30,0.35), rgba(20,10,30,0))" }} />
        <Subtitulos frases={voz.frases} destacar={def.destacar} />
        <Cierre d={fin} />
        <Audio src={staticFile("sfx/musica.wav")} volume={0.16} />
        <Audio src={staticFile(`voz/${def.id}.mp3`)} volume={1} />
        {[...def.sonidos, [fin, "whoosh"] as [number, string], [fin + 0.5, "pop"] as [number, string]].map(([s, n, v], i) => (
          <Sequence key={i} from={Math.max(0, s2f(aReal(s)))} durationInFrames={s2f(1.5)}><Audio src={staticFile(`sfx/${n}.wav`)} volume={(v ?? 0.9) * 0.6} /></Sequence>
        ))}
        {pasos.map((s, i) => (
          <Sequence key={`p${i}`} from={s2f(aReal(s))} durationInFrames={s2f(0.2)}><Audio src={staticFile("sfx/paso.wav")} volume={0.4} /></Sequence>
        ))}
      </AbsoluteFill>
    </Reloj.Provider>
  );
};
