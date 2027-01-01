import React from "react";
import { interpolate, Easing } from "remotion";
import { Etiqueta, Personaje, Bobina, Impresora3D, tramos, useT, usePop } from "../lib";
import { DefVideo } from "../marco";

// Frases (diseño): 0 no se puede imprimir en el aire · 5 regla de los 45° · 7.5 hasta 45°: media capa apoyada
// 13 más inclinado: cuelga y se cae · 16.5 soportes que luego se quitan · 21.5 gira la pieza o chaflanes
// 26 menos plástico y tiempo + PETG SILBERG 7,99 € · 32 envío desde España, gratis desde 79,99 € · 36 cierre
const G = 1400;
const BX = 1150; // base de la pared de capas (vista ampliada)
const Y0 = G - 312; // superficie de la cama
const W = 80; // ancho de un cordón de plástico
const H = 40; // alto de una capa
const N = 8; // capas
const TINTA = "#2b2233";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

/** Inclinación de la pared respecto a la vertical (grados). */
const angulo = (t: number) => tramos(t, [[7.8, 0], [9.0, 45], [13.2, 45], [14.0, 65], [21.8, 65], [22.8, 45]]);
/** Cuánto se descuelgan las capas sin apoyo. */
const caida = (t: number) => interpolate(t, [14.2, 15.2, 16.55, 16.7], [0, 1, 1, 0], { ...clamp, easing: Easing.in(Easing.quad) });
const apareceSoporte = (i: number) => 17.0 + i * 0.13;
const quitaSoporte = (i: number) => 19.8 + i * 0.1;

const camara = (t: number) => {
  const x = tramos(t, [[0, 1350], [5, 1350], [7.5, 1350], [13, 1380], [16.5, 1400], [21.5, 1400], [22.3, 1560], [25.8, 1560], [26.5, 2300], [31.6, 2300], [32.4, 1900], [36, 1900]]);
  const s = tramos(t, [[0, 0.95], [4.8, 0.88], [7.3, 0.85], [13, 0.86], [16.5, 0.82], [21.5, 0.82], [22.3, 0.84], [25.8, 0.84], [26.5, 0.98], [31.6, 0.98], [32.4, 0.66], [36, 0.68]]);
  return { x, s, y: G - (1390 - 960) / s };
};

const Cordon: React.FC<{ x: number; y: number; color: string; rot?: number; escala?: number; op?: number }> = ({ x, y, color, rot = 0, escala = 1, op = 1 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${escala})`} opacity={op}>
    <rect x={-W / 2} y={-H / 2} width={W} height={H} rx={H / 2} fill={color} stroke={TINTA} strokeWidth={4} />
    <rect x={-W / 2 + 12} y={-H / 2 + 7} width={W - 34} height={8} rx={4} fill="rgba(255,255,255,0.35)" />
  </g>
);

/** Zona segura (0-45°) y zona que necesita soportes (45-90°). */
const Abanico: React.FC = () => {
  const t = useT();
  const a = interpolate(t, [5.2, 5.8, 16.4, 16.8], [0, 1, 1, 0], clamp);
  if (a <= 0) return null;
  const R = 380;
  const c = Math.SQRT1_2;
  const rojo = t > 13.2 ? 0.3 + 0.15 * Math.sin(t * 8) : 0.18;
  const ang = (angulo(t) * Math.PI) / 180;
  const guia = interpolate(t, [7.8, 8.2], [0, 1], clamp);
  return (
    <g opacity={a}>
      <path d={`M${BX},${Y0} L${BX},${Y0 - R} A${R},${R} 0 0 1 ${BX + R * c},${Y0 - R * c} Z`} fill="#51cf66" opacity={0.25} />
      <path d={`M${BX},${Y0} L${BX + R * c},${Y0 - R * c} A${R},${R} 0 0 1 ${BX + R},${Y0} Z`} fill="#ff6b6b" opacity={rojo} />
      <path d={`M${BX},${Y0 - R} A${R},${R} 0 0 1 ${BX + R},${Y0}`} fill="none" stroke={TINTA} strokeWidth={5} />
      <line x1={BX} y1={Y0} x2={BX} y2={Y0 - R - 20} stroke={TINTA} strokeWidth={4} strokeDasharray="12 10" />
      <line x1={BX} y1={Y0} x2={BX + (R + 20) * c} y2={Y0 - (R + 20) * c} stroke="#2f9e44" strokeWidth={6} strokeDasharray="14 10" />
      <g transform={`translate(${BX + 170},${Y0 - R - 46})`}>
        <rect x={-70} y={-36} width={140} height={64} rx={16} fill="#ffd43b" stroke={TINTA} strokeWidth={5} />
        <text x={0} y={12} textAnchor="middle" fontFamily="Rotulo" fontSize={44} fill={TINTA}>45°</text>
      </g>
      {guia > 0 && (
        <line x1={BX} y1={Y0} x2={BX + Math.sin(ang) * (R + 60) * guia} y2={Y0 - Math.cos(ang) * (R + 60) * guia}
          stroke={angulo(t) > 50 ? "#e03131" : "#1c7ed6"} strokeWidth={7} strokeLinecap="round" />
      )}
    </g>
  );
};

/** Pared de cordones de plástico vista de cerca. */
const Capas: React.FC = () => {
  const t = useT();
  const ang = angulo(t);
  const dx = H * Math.tan((ang * Math.PI) / 180);
  const sag = caida(t);
  const out: React.ReactNode[] = [];
  for (let i = 0; i < N; i++) {
    const nace = 0.4 + i * 0.22;
    if (t < nace) continue;
    const pop = interpolate(t, [nace, nace + 0.18], [0.3, 1], { ...clamp, easing: Easing.out(Easing.back(2)) });
    // al llegar los soportes, las capas que colgaban se vuelven a imprimir encima de ellos
    if (i >= 1 && t > 16.6 && t < apareceSoporte(i) + 0.55) continue;
    const reimp = i >= 1 && t > 16.6 ? interpolate(t, [apareceSoporte(i) + 0.55, apareceSoporte(i) + 0.8], [0.3, 1], clamp) : 1;
    const d = i >= 1 ? sag : 0;
    const x = BX + i * dx + d * i * 10;
    const y = Math.min(Y0 - H / 2, Y0 - H * (i + 0.5) + d * (20 + i * i * 7));
    const mal = d > 0.3;
    const color = mal ? "#ff8787" : t > 9.2 && t < 13 ? "#69db7c" : "#ff922b";
    out.push(<Cordon key={i} x={x} y={y} color={color} rot={d * (8 + i * 5)} escala={pop * reimp} />);
  }
  // zona de apoyo entre capas (media capa a 45°)
  const apoyo = interpolate(t, [9.3, 9.7, 12.8, 13.1], [0, 1, 1, 0], clamp);
  return (
    <g>
      {out}
      {apoyo > 0 &&
        Array.from({ length: N - 1 }, (_, k) => {
          const i = k + 1;
          const x0 = BX + i * dx - W / 2, x1 = BX + (i - 1) * dx + W / 2;
          return <line key={i} x1={x0 + 6} y1={Y0 - i * H} x2={x1 - 6} y2={Y0 - i * H} stroke="#2b8a3e" strokeWidth={9} strokeLinecap="round" opacity={apoyo} />;
        })}
    </g>
  );
};

/** Columnas de soporte bajo las capas en voladizo. */
const Soportes: React.FC = () => {
  const t = useT();
  if (t < apareceSoporte(1) || t > quitaSoporte(N) + 0.8) return null;
  const dx = H * Math.tan((angulo(t) * Math.PI) / 180);
  return (
    <g>
      {Array.from({ length: N - 1 }, (_, k) => {
        const i = k + 1;
        const p = interpolate(t, [apareceSoporte(i), apareceSoporte(i) + 0.55], [0, 1], clamp);
        if (p <= 0) return null;
        const r = interpolate(t, [quitaSoporte(i), quitaSoporte(i) + 0.6], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
        if (r >= 1) return null;
        const alto = i * H * p;
        const x = BX + i * dx;
        return (
          <g key={i} transform={`translate(${x + r * 60 * (i % 2 ? 1 : -1)},${r * 260}) rotate(${r * 25 * (i % 2 ? 1 : -1)},${0},${Y0})`} opacity={1 - r}>
            <rect x={-26} y={Y0 - alto} width={52} height={alto} fill="#e9ecef" stroke={TINTA} strokeWidth={3} />
            {Array.from({ length: Math.floor(alto / 26) }, (_, j) => (
              <path key={j} d={`M-26,${Y0 - j * 26} L26,${Y0 - j * 26 - 13} L-26,${Y0 - j * 26 - 26}`} fill="none" stroke="#adb5bd" strokeWidth={3} />
            ))}
          </g>
        );
      })}
    </g>
  );
};

/** Boquilla que dibuja las capas y luego intenta imprimir en el aire. */
const Boquilla: React.FC = () => {
  const t = useT();
  const op = interpolate(t, [4.4, 4.9], [1, 0], clamp);
  if (op <= 0) return null;
  const hechas = Math.min(N, Math.max(0, Math.floor((t - 0.4) / 0.22) + 1));
  const x = tramos(t, [[2.5, BX], [2.9, BX + 170]]);
  const y = tramos(t, [[0.3, Y0 - H], [2.2, Y0 - H * hechas], [2.5, Y0 - H * N - 10]]) - 20;
  const yFinal = t < 2.3 ? Y0 - H * hechas - 20 : y;
  const vaiven = t < 2.3 ? Math.sin(t * 20) * 6 : 0;
  return (
    <g transform={`translate(${x + vaiven},${yFinal})`} opacity={op}>
      <rect x={-50} y={-130} width={100} height={70} rx={10} fill="#f8f9fa" stroke={TINTA} strokeWidth={5} />
      <rect x={-22} y={-62} width={44} height={22} fill="#868e96" stroke={TINTA} strokeWidth={4} />
      <path d="M-24,-40 L24,-40 L8,0 L-8,0 Z" fill="#ffd43b" stroke={TINTA} strokeWidth={4} />
      <rect x={-8} y={-230} width={16} height={100} fill="#ff922b" stroke={TINTA} strokeWidth={3} />
    </g>
  );
};

/** La capa que se imprime en el aire y se cae. */
const CapaAire: React.FC = () => {
  const t = useT();
  if (t < 2.95 || t > 5.0) return null;
  const f = interpolate(t, [3.1, 3.7], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const bote = t > 3.7 ? Math.abs(Math.sin((t - 3.7) * 9)) * 18 * Math.max(0, 1 - (t - 3.7) * 2) : 0;
  const y0 = Y0 - H * N - 30;
  const y = y0 + (Y0 - H / 2 - y0) * f - bote;
  const op = interpolate(t, [4.5, 5.0], [1, 0], clamp);
  return <Cordon x={BX + 170 + f * 60} y={y} color="#ff8787" rot={f * 35} op={op} />;
};

const Cruz: React.FC<{ x: number; y: number; desde: number; hasta: number }> = ({ x, y, desde, hasta }) => {
  const t = useT();
  const p = usePop(desde);
  if (t < desde || t > hasta) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${p})`}>
      <circle r={48} fill="#fa5252" stroke={TINTA} strokeWidth={6} />
      <path d="M-18,-18 L18,18 M18,-18 L-18,18" stroke="white" strokeWidth={12} strokeLinecap="round" />
    </g>
  );
};

const Check: React.FC<{ x: number; y: number; desde: number; hasta: number }> = ({ x, y, desde, hasta }) => {
  const t = useT();
  const p = usePop(desde);
  if (t < desde || t > hasta) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${p})`}>
      <circle r={48} fill="#51cf66" stroke={TINTA} strokeWidth={6} />
      <path d="M-22,2 L-6,20 L24,-16" fill="none" stroke="white" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

/** Tarjeta: la misma pieza girada ya no necesita soportes. */
const TarjetaGiro: React.FC = () => {
  const t = useT();
  const p = usePop(22.6);
  const salida = interpolate(t, [25.8, 26.1], [1, 0], clamp);
  if (t < 22.6 || salida <= 0) return null;
  const rot = tramos(t, [[23.5, 0], [24.5, 180]]);
  const bien = rot > 90;
  return (
    <g transform={`translate(1900,${G - 640}) scale(${p * salida})`}>
      <rect x={-172} y={-160} width={360} height={340} rx={30} fill={TINTA} opacity={0.3} />
      <rect x={-180} y={-170} width={360} height={340} rx={30} fill="white" stroke={TINTA} strokeWidth={6} />
      <rect x={-140} y={122} width={280} height={14} rx={4} fill="#1f6feb" stroke={TINTA} strokeWidth={3} />
      {rot < 5 && <rect x={-40} y={-60} width={120} height={180} fill="#ff6b6b" opacity={0.25 + 0.15 * Math.sin(t * 8)} />}
      <g transform={`translate(0,10) rotate(${rot}) translate(0,-10)`}>
        <path d="M-80,120 L-40,120 L-40,-60 L80,-60 L80,-100 L-80,-100 Z" fill={bien ? "#69db7c" : "#ff922b"} stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
      </g>
      {rot > 2 && rot < 178 && (
        <path d="M120,-120 A70,70 0 0 1 150,-20" fill="none" stroke="#1c7ed6" strokeWidth={8} strokeLinecap="round" />
      )}
      {bien && (
        <g transform="translate(130,-110)">
          <circle r={30} fill="#51cf66" stroke={TINTA} strokeWidth={4} />
          <path d="M-13,1 L-4,11 L14,-10" fill="none" stroke="white" strokeWidth={8} strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};

const Mesa: React.FC<{ x0: number; x1: number; y: number }> = ({ x0, x1, y }) => (
  <g>
    <rect x={x0} y={y} width={x1 - x0} height={36} rx={8} fill="#c98b4f" stroke={TINTA} strokeWidth={6} />
    <rect x={x0 + 30} y={y + 36} width={24} height={G - y - 36} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
    <rect x={x1 - 54} y={y + 36} width={24} height={G - y - 36} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
  </g>
);

const Caja: React.FC = () => {
  const t = useT();
  const p = usePop(32.4);
  if (t < 32.4) return null;
  return (
    <g transform={`translate(1620,${G - 300}) scale(${p})`}>
      <rect x={-110} y={-150} width={220} height={150} rx={6} fill="#d8a46a" stroke={TINTA} strokeWidth={5} />
      <rect x={-110} y={-150} width={220} height={26} fill="#c08a52" stroke={TINTA} strokeWidth={4} />
      <rect x={-16} y={-150} width={32} height={150} fill="#e9cf9c" opacity={0.8} />
      <rect x={30} y={-100} width={64} height={42} rx={4} fill="white" stroke={TINTA} strokeWidth={3} />
      <rect x={34} y={-96} width={56} height={10} fill="#e03131" /><rect x={34} y={-86} width={56} height={14} fill="#ffd43b" /><rect x={34} y={-72} width={56} height={10} fill="#e03131" />
    </g>
  );
};

const Mundo: React.FC = () => {
  const t = useT();
  return (
    <g>
      {/* pared del taller maker */}
      <rect x={-400} y={0} width={3600} height={G} fill="url(#pared)" />
      {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-400 + i * 260} y={0} width={4} height={G} fill="rgba(0,0,0,0.05)" />)}
      {/* tablero de herramientas */}
      <g transform={`translate(700,${G - 1060})`}>
        <rect x={0} y={0} width={320} height={250} rx={10} fill="#e0c39a" stroke={TINTA} strokeWidth={5} />
        {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={30 + (i % 6) * 52} cy={30 + Math.floor(i / 6) * 48} r={5} fill="#a8825a" />)}
        <path d="M60,40 L60,170 M40,40 L80,40" stroke="#495057" strokeWidth={12} strokeLinecap="round" />
        <path d="M150,50 L150,190" stroke="#e03131" strokeWidth={14} strokeLinecap="round" />
        <path d="M150,50 L150,110" stroke="#868e96" strokeWidth={8} strokeLinecap="round" />
        <path d="M230,60 L260,180 M260,60 L230,180" stroke="#1c7ed6" strokeWidth={10} strokeLinecap="round" />
      </g>
      {/* ventana */}
      <g transform={`translate(1460,${G - 1120})`}>
        <rect x={0} y={0} width={280} height={300} rx={10} fill="#a5d8ff" stroke={TINTA} strokeWidth={6} />
        <line x1={140} y1={0} x2={140} y2={300} stroke={TINTA} strokeWidth={6} />
        <line x1={0} y1={150} x2={280} y2={150} stroke={TINTA} strokeWidth={6} />
        <circle cx={210} cy={70} r={30} fill="#ffe066" />
      </g>
      {/* estantería */}
      <rect x={2400} y={G - 640} width={380} height={22} rx={6} fill="#7a4a2a" stroke={TINTA} strokeWidth={5} />
      <g transform={`translate(2440,${G - 640})`}>
        <rect x={0} y={-90} width={60} height={90} rx={6} fill="#ced4da" stroke={TINTA} strokeWidth={4} />
        <rect x={250} y={-70} width={80} height={70} rx={6} fill="#ffc078" stroke={TINTA} strokeWidth={4} />
      </g>
      {/* suelo */}
      <rect x={-400} y={G} width={3600} height={1200} fill="#d9b98c" />
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-400 + i * 230} y={G} width={6} height={1200} fill="rgba(0,0,0,0.08)" />)}
      <rect x={-400} y={G} width={3600} height={18} fill="#a8825a" />
      {/* banco de trabajo con la cama ampliada */}
      <Mesa x0={950} x1={2760} y={G - 300} />
      <rect x={BX - 130} y={Y0} width={960} height={14} rx={4} fill="#1f6feb" stroke={TINTA} strokeWidth={3} />
      <Abanico />
      <Soportes />
      <Capas />
      <CapaAire />
      <Boquilla />
      <Cruz x={BX + 300} y={Y0 - H * N - 40} desde={3.5} hasta={4.9} />
      <Check x={BX + 420} y={Y0 - 260} desde={9.6} hasta={12.8} />
      <Cruz x={BX + 760} y={Y0 - 420} desde={14.6} hasta={16.5} />
      <Check x={BX + 520} y={Y0 - 300} desde={23.0} hasta={25.8} />
      <TarjetaGiro />
      {/* impresora real y bobina SILBERG */}
      <Impresora3D x={2300} y={G - 300} escala={0.85} desde={26.6} hasta={31.5} pieza="#495057" forma="figura" />
      <Bobina x={2590} y={G - 640 - 118} escala={0.75} desde={28.8} color="#212529" etiqueta="PETG negro" girar />
      <Caja />
      {/* maker */}
      <Personaje x={860} y={G + 60} tipo="nina" mira={1}
        brazo={(t > 3.2 && t < 5) || (t > 9.4 && t < 12.6) || (t > 17.2 && t < 21) ? "señalar" : t > 22.6 && t < 24.6 ? "arriba" : "abajo"}
        boca={t > 14.2 && t < 16.4 ? "o" : (t > 5.2 && t < 7.4) || (t > 21.6 && t < 24) ? "hablando" : "sonrisa"} escala={1.0} />
      <Rotulos />
    </g>
  );
};

const Rotulos: React.FC = () => (
  <g>
    <Etiqueta x={BX + 300} y={G - 140} texto="capas, vistas de cerca" desde={0.8} hasta={2.8} color="#a5d8ff" tam={44} />
    <Etiqueta x={BX + 300} y={G - 140} texto="¡EN EL AIRE!" sub="no hay nada debajo" desde={3.4} hasta={4.9} color="#ff8787" tam={58} />
    <Etiqueta x={BX + 300} y={G - 140} texto="REGLA DE LOS 45°" desde={5.3} hasta={7.4} color="#ffd43b" tam={64} />
    <Etiqueta x={BX + 300} y={G - 140} texto="½ CAPA APOYADA" sub="hasta 45°: sale bien" desde={9.4} hasta={12.8} color="#8ce99a" hacia={[BX + 20, Y0 - H]} tam={54} />
    <Etiqueta x={BX + 300} y={G - 140} texto="¡CUELGA!" sub="más de 45°" desde={14.3} hasta={16.4} color="#ff8787" tam={64} />
    <Etiqueta x={BX + 300} y={G - 140} texto="SOPORTES" sub="sujetan la pieza" desde={17.2} hasta={19.7} color="#ffc078" tam={64} />
    <Etiqueta x={BX + 300} y={G - 140} texto="se quitan después" desde={20.0} hasta={21.4} color="#a5d8ff" tam={54} />
    <Etiqueta x={BX + 250} y={G - 140} texto="CHAFLÁN 45°" sub="sin soportes" desde={22.8} hasta={25.8} color="#8ce99a" tam={58} />
    <Etiqueta x={1900} y={G - 880} texto="GIRA LA PIEZA" desde={22.8} hasta={25.8} color="#ffd43b" tam={52} />
    <Etiqueta x={2300} y={G - 140} texto="− plástico · − tiempo" desde={26.6} hasta={29.0} color="#8ce99a" tam={50} />
    <Etiqueta x={2300} y={G - 140} texto="PETG negro · 1 kg · 7,99 €" sub="silberg3d.com" desde={29.4} hasta={35.8} color="#ffd43b" tam={46} />
    <Etiqueta x={1620} y={G - 560} texto="ENVÍO DESDE ESPAÑA" sub="gratis desde 79,99 €" desde={32.6} hasta={35.8} color="#8ce99a" hacia={[1620, G - 460]} tam={50} />
  </g>
);

export const soportes_45_grados: DefVideo = {
  id: "soportes_45_grados",
  D: [0, 5.0, 7.5, 13.0, 16.5, 21.5, 26.0, 32.0, 36.0],
  destacar: ["aire", "apoyarse", "45", "grados", "mitad", "cuelga", "cae", "soportes", "quitan", "gira", "chaflanes", "silberg3d.com", "7,99", "España", "79,99"],
  fondo: () => "linear-gradient(#f1e6d2, #fdf3e1 72%)",
  camara,
  Mundo,
  defs: (
    <linearGradient id="pared" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#f3ead8" /><stop offset="1" stopColor="#e6d7bc" />
    </linearGradient>
  ),
  sonidos: [
    [0, "whoosh"], [0.4, "tic", 0.4], [0.84, "tic", 0.4], [1.28, "tic", 0.4], [1.72, "tic", 0.4], [2.16, "tic", 0.4], [0.8, "pop"],
    [3.1, "whoosh", 0.5], [3.7, "golpe"], [3.5, "pop"],
    [5.0, "whoosh"], [5.3, "ding"],
    [7.5, "whoosh"], [7.8, "whoosh", 0.5], [9.4, "pop"], [9.6, "ding"],
    [13.0, "whoosh"], [14.2, "whoosh", 0.5], [15.1, "golpe"], [14.3, "pop"],
    [16.5, "whoosh"], [17.2, "pop"], [17.6, "tic", 0.4], [18.0, "tic", 0.4], [19.8, "golpe", 0.5], [20.0, "pop"],
    [21.5, "whoosh"], [22.8, "pop"], [23.5, "whoosh", 0.6], [24.5, "ding"],
    [26.0, "whoosh"], [26.6, "pop"], [28.8, "pop"], [29.4, "ding"],
    [32.0, "whoosh"], [32.4, "golpe", 0.5], [32.6, "pop"],
  ],
};
