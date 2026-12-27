import React from "react";
import { interpolate, Easing } from "remotion";
import { Etiqueta, Personaje, Bobina, Impresora3D, tramos, useT, usePop } from "../lib";
import { DefVideo } from "../marco";

// Frases (diseño): 0 gancho: el plástico encoge, se levantan las esquinas · 6 warping, piezas largas y planas
// 10 cada capa encoge y tira · 15 limpiar y calentar la cama (PLA ~60 °C) · 19 brim · 23.5 corrientes de aire
// 27 piezas planas + PLA SILBERG 8,99 € · 33 pedidos en 72 h, envío desde España · 37 cierre
const G = 1400;
const PX = 1200; // centro de la pieza / cama
const PY = G - 290; // superficie de la cama
const HW = 360; // media anchura de la pieza
const VX = 2250; // ventana
const TINTA = "#2b2233";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

/** Cuánto se levantan las esquinas (0 = plana, 1 = muy levantada). */
const warp = (t: number) =>
  tramos(t, [[1.4, 0], [5.0, 1], [10.6, 1], [12.8, 1.15], [16.6, 1.15], [18.4, 0.55], [20.0, 0.55], [21.6, 0], [24.0, 0], [25.2, 0.4], [25.8, 0.4], [26.8, 0], [37, 0]]);
const calor = (t: number) => interpolate(t, [16.4, 17.6], [0, 1], clamp);
const viento = (t: number) => interpolate(t, [23.8, 24.3, 25.5, 25.9], [0, 1, 1, 0], clamp);

const camara = (t: number) => {
  const x = tramos(t, [[0, 1100], [3.0, 1150], [5.4, 1200], [9.6, 1200], [10.4, 1200], [14.6, 1200], [15.4, 1200], [18.8, 1200], [19.4, 1200], [23.0, 1200], [23.9, 1720], [26.6, 1720], [27.4, 1250], [32.6, 1250], [33.4, 1250]]);
  const s = tramos(t, [[0, 0.72], [3.0, 0.76], [5.4, 1.1], [9.6, 1.0], [10.4, 1.25], [14.6, 1.25], [15.4, 1.05], [18.8, 1.05], [19.4, 1.2], [23.0, 1.2], [23.9, 0.72], [26.6, 0.72], [27.4, 0.82], [32.6, 0.84], [33.4, 0.8], [37, 0.82]]);
  return { x, s, y: G - (1390 - 960) / s };
};

/** Pieza larga y plana, capa a capa, cuyas esquinas se curvan hacia arriba. */
const Pieza: React.FC = () => {
  const t = useT();
  const L = warp(t) * 80;
  const capas = 5;
  const pasos = 18;
  const curva = (x: number) => -L * Math.pow(x / HW, 2);
  const brim = usePop(19.8);
  const capasDib: React.ReactNode[] = [];
  for (let i = 0; i < capas; i++) {
    const arriba: string[] = [];
    const abajo: string[] = [];
    for (let k = 0; k <= pasos; k++) {
      const x = -HW + (2 * HW * k) / pasos;
      arriba.push(`${x},${curva(x) - i * 13 - 12}`);
      abajo.unshift(`${x},${curva(x) - i * 13}`);
    }
    capasDib.push(<path key={i} d={`M${arriba.join(" L")} L${abajo.join(" L")} Z`} fill={i % 2 ? "#ff922b" : "#fd7e14"} stroke={TINTA} strokeWidth={3} strokeLinejoin="round" />);
  }
  return (
    <g transform={`translate(${PX},${PY})`}>
      {t > 19.8 && (
        <g transform={`scale(${brim},1)`}>
          <rect x={-HW - 60} y={-5} width={2 * HW + 120} height={6} rx={3} fill="#ffc078" stroke={TINTA} strokeWidth={2.5} />
        </g>
      )}
      {capasDib}
      {/* sombra bajo las esquinas levantadas */}
      {L > 4 && [-1, 1].map((l) => (
        <path key={l} d={`M${l * HW},0 L${l * HW},${-L} L${l * (HW - 120)},${-L * 0.11} Z`} fill="rgba(0,0,0,0.18)" />
      ))}
    </g>
  );
};

/** Cama de impresión que pasa de fría (gris azulado) a caliente (rojo). */
const Cama: React.FC = () => {
  const t = useT();
  const c = calor(t);
  const col = `rgb(${Math.round(110 + 120 * c)},${Math.round(130 - 60 * c)},${Math.round(160 - 110 * c)})`;
  return (
    <g>
      <rect x={PX - 440} y={PY} width={880} height={26} rx={6} fill={col} stroke={TINTA} strokeWidth={5} />
      <rect x={PX - 400} y={PY + 26} width={800} height={22} fill="#495057" stroke={TINTA} strokeWidth={4} />
      {c > 0.05 && [-1, 0, 1].map((i) => {
        const y = PY - 30 - ((t * 90 + i * 60) % 160);
        const x = PX + i * 300 + (i === 0 ? 120 : 0);
        return <path key={i} d={`M${x},${y} q14,-18 0,-36 q-14,-18 0,-36`} fill="none" stroke="#ff8787" strokeWidth={6} strokeLinecap="round" opacity={c * 0.75} />;
      })}
    </g>
  );
};

/** Trapo que limpia la cama. */
const Trapo: React.FC = () => {
  const t = useT();
  if (t < 15.2 || t > 16.8) return null;
  const x = PX + Math.sin((t - 15.2) * 9) * 330;
  return (
    <g transform={`translate(${x},${PY - 40}) rotate(${Math.sin(t * 9) * 8})`}>
      <rect x={-60} y={-30} width={120} height={50} rx={14} fill="#74c0fc" stroke={TINTA} strokeWidth={4} />
      <path d="M-40,-10 L40,-10 M-40,5 L40,5" stroke="white" strokeWidth={4} />
      {[0, 1, 2].map((i) => <circle key={i} cx={-70 + i * 70} cy={-60 - ((t * 3 + i) % 1) * 40} r={7} fill="white" stroke="#74c0fc" strokeWidth={3} />)}
    </g>
  );
};

/** Flechas de contracción: la capa de arriba encoge y tira de las esquinas. */
const Flechas: React.FC = () => {
  const t = useT();
  const a = interpolate(t, [10.6, 11.0, 14.6, 15.0], [0, 1, 1, 0], clamp);
  if (a <= 0) return null;
  const pulso = 1 + Math.sin(t * 6) * 0.06;
  const L = warp(t) * 80;
  return (
    <g opacity={a}>
      {[-1, 1].map((l) => (
        <g key={l}>
          <g transform={`translate(${PX + l * 220},${PY - 150}) scale(${l * pulso},1)`}>
            <path d="M80,0 L-60,0 M-30,-26 L-62,0 L-30,26" fill="none" stroke="#e03131" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
          </g>
          <g transform={`translate(${PX + l * (HW + 50)},${PY - L - 40})`}>
            <path d={`M${-l * 10},60 Q${l * 40},20 ${l * 10},-40 M${l * -14},-26 L${l * 10},-42 L${l * 30},-18`} fill="none" stroke="#e03131" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        </g>
      ))}
    </g>
  );
};

/** Ventana: abierta con corriente de aire, luego se cierra. */
const Ventana: React.FC = () => {
  const t = useT();
  const cerrada = t < 23.6 || t > 25.6;
  return (
    <g transform={`translate(${VX},${G - 960})`}>
      <rect x={-150} y={0} width={300} height={430} rx={10} fill="#a5d8ff" stroke={TINTA} strokeWidth={8} />
      <circle cx={70} cy={90} r={40} fill="#ffe066" opacity={0.8} />
      <path d="M-150,330 Q-60,280 20,330 Q90,370 150,320 L150,430 L-150,430 Z" fill="#8ce99a" opacity={0.8} />
      {cerrada ? (
        <g>
          <rect x={-150} y={0} width={150} height={430} fill="rgba(255,255,255,0.18)" stroke={TINTA} strokeWidth={8} />
          <rect x={0} y={0} width={150} height={430} fill="rgba(255,255,255,0.18)" stroke={TINTA} strokeWidth={8} />
        </g>
      ) : (
        <g>
          <path d="M-150,0 L-230,-30 L-230,460 L-150,430 Z" fill="rgba(255,255,255,0.35)" stroke={TINTA} strokeWidth={8} />
          <path d="M150,0 L230,-30 L230,460 L150,430 Z" fill="rgba(255,255,255,0.35)" stroke={TINTA} strokeWidth={8} />
        </g>
      )}
      <rect x={-175} y={430} width={350} height={26} rx={6} fill="#f1e3c8" stroke={TINTA} strokeWidth={6} />
      {/* cortinas que se mueven con el viento */}
      {[-1, 1].map((l) => {
        const v = viento(t);
        return <path key={l} d={`M${l * 170},-20 Q${l * (200 + v * 60)},200 ${l * (180 - v * 120)},440 L${l * 250},440 L${l * 250},-20 Z`} fill="#f783ac" stroke={TINTA} strokeWidth={5} />;
      })}
      <rect x={-270} y={-40} width={540} height={20} rx={8} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
    </g>
  );
};

const Viento: React.FC = () => {
  const t = useT();
  const v = viento(t);
  if (v <= 0) return null;
  return (
    <g opacity={v}>
      {Array.from({ length: 7 }, (_, i) => {
        const f = ((t * 0.9 + i * 0.17) % 1);
        const x = VX - 160 - f * 900;
        const y = G - 820 + i * 70 + f * 260;
        return <path key={i} d={`M${x},${y} q40,-24 80,0 t80,0 t80,0`} fill="none" stroke="white" strokeWidth={9} strokeLinecap="round" opacity={1 - f} />;
      })}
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

const Check: React.FC<{ x: number; y: number; desde: number; hasta: number }> = ({ x, y, desde, hasta }) => {
  const t = useT();
  const p = usePop(desde);
  if (t < desde || t > hasta) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${p})`}>
      <circle r={52} fill="#51cf66" stroke={TINTA} strokeWidth={6} />
      <path d="M-24,2 L-6,22 L26,-18" fill="none" stroke="white" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

const Mundo: React.FC = () => {
  const t = useT();
  const xMaker = tramos(t, [[23.9, 1880], [24.9, 2040], [26.0, 2040], [27.2, 1800]]);
  const andando = (t > 23.9 && t < 24.9) || (t > 26.0 && t < 27.2);
  return (
    <g>
      {/* pared del taller maker */}
      <rect x={-400} y={0} width={3600} height={G} fill="url(#pared)" />
      {Array.from({ length: 14 }, (_, i) => <rect key={i} x={-400 + i * 260} y={0} width={4} height={G} fill="rgba(0,0,0,0.05)" />)}
      {/* póster de una pieza */}
      <g transform={`translate(${-80},${G - 900})`}>
        <rect x={-110} y={0} width={220} height={290} rx={8} fill="white" stroke={TINTA} strokeWidth={6} />
        <path d="M-60,220 L-60,120 L0,70 L60,120 L60,220 Z" fill="#74c0fc" stroke={TINTA} strokeWidth={5} />
        {[0, 1, 2, 3, 4].map((i) => <line key={i} x1={-60} y1={200 - i * 20} x2={60} y2={200 - i * 20} stroke={TINTA} strokeWidth={2} />)}
      </g>
      {/* estantería con bobinas */}
      <rect x={880} y={G - 770} width={720} height={22} rx={6} fill="#7a4a2a" stroke={TINTA} strokeWidth={5} />
      <Ventana />
      <Viento />
      {/* suelo */}
      <rect x={-400} y={G} width={3600} height={1200} fill="#d9b98c" />
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-400 + i * 230} y={G} width={6} height={1200} fill="rgba(0,0,0,0.08)" />)}
      <rect x={-400} y={G} width={3600} height={18} fill="#a8825a" />
      {/* mesa pequeña con la impresora */}
      <Mesa x0={100} x1={600} y={G - 260} />
      <Impresora3D x={350} y={G - 320} escala={0.8} desde={0.4} hasta={5.6} pieza="#fd7e14" forma="cubo" />
      {/* mesa grande con la cama de impresión en primer plano */}
      <Mesa x0={680} x1={1720} y={G - 220} />
      <Cama />
      <Pieza />
      <Trapo />
      <Flechas />
      {/* bobinas de SILBERG en la estantería */}
      <Bobina x={1060} y={G - 770 - 95} escala={0.62} desde={28.6} color="#212529" etiqueta="PLA negro" />
      <Bobina x={1420} y={G - 770 - 95} escala={0.62} desde={29.1} color="#f8f9fa" etiqueta="PLA blanco" />
      {/* maker */}
      <Personaje x={xMaker} y={G + 20} tipo="ingeniero" mira={xMaker > 2000 || (t > 23.9 && t < 24.9) ? 1 : -1} andando={andando}
        brazo={t > 24.9 && t < 26.0 ? "arriba" : (t > 15.0 && t < 19.0) || t > 27.2 ? "señalar" : t > 1.5 && t < 6 ? "señalar" : "abajo"}
        boca={t > 3 && t < 6 ? "o" : t > 21.6 && t < 23.5 ? "sonrisa" : t > 27.4 ? "hablando" : "cerrada"} escala={1.05} />
      <Rotulos />
    </g>
  );
};

const Rotulos: React.FC = () => (
  <g>
    <Etiqueta x={PX} y={G - 620} texto="¡SE LEVANTAN!" sub="las esquinas" desde={3.4} hasta={5.9} color="#ff8787" hacia={[PX + HW - 10, PY - 90]} tam={56} />
    <Etiqueta x={PX} y={G - 640} texto="WARPING" sub="(alabeo)" desde={6.2} hasta={9.8} color="#ffd43b" tam={70} />
    <Etiqueta x={PX} y={G + 120} texto="piezas largas y planas" desde={7.6} hasta={9.8} color="#a5d8ff" tam={46} />
    <Etiqueta x={PX} y={G - 610} texto="EL PLÁSTICO ENCOGE" sub="al enfriarse" desde={10.8} hasta={14.6} color="#ff8787" tam={50} />
    <Etiqueta x={PX - 230} y={G - 640} texto="1 · LIMPIA" desde={15.3} hasta={18.8} color="#a5d8ff" tam={46} />
    <Etiqueta x={PX + 230} y={G - 560} texto="2 · CALIENTA" sub="PLA ≈ 60 °C" desde={16.6} hasta={18.8} color="#ff8787" tam={46} />
    <Etiqueta x={PX} y={G - 620} texto="BRIM" sub="borde fino que agarra" desde={20.0} hasta={23.0} color="#ffc078" hacia={[PX - HW - 40, PY - 4]} tam={64} />
    <Check x={PX + 330} y={G - 470} desde={21.8} hasta={23.2} />
    <Etiqueta x={1900} y={G - 340} texto="¡CORRIENTE!" desde={24.2} hasta={25.6} color="#a5d8ff" tam={54} />
    <Etiqueta x={1900} y={G - 340} texto="ventana cerrada" desde={25.8} hasta={26.9} color="#8ce99a" tam={48} />
    <Etiqueta x={PX} y={G + 120} texto="¡PIEZA PLANA!" desde={27.4} hasta={32.8} color="#8ce99a" tam={60} />
    <Etiqueta x={1240} y={G - 500} texto="PLA · 1 kg · 8,99 €" sub="silberg3d.com" desde={30.0} hasta={36.8} color="#ffd43b" tam={50} />
    <Etiqueta x={PX} y={G + 120} texto="pedidos en 72 h" sub="envío desde España" desde={33.2} hasta={36.8} color="#8ce99a" tam={54} />
  </g>
);

export const esquinas_warping: DefVideo = {
  id: "esquinas_warping",
  D: [0, 6.0, 10.0, 15.0, 19.0, 23.5, 27.0, 33.0, 37.0],
  destacar: ["encoge", "esquinas", "warping", "planas", "capa", "enfría", "limpia", "caliéntala", "60", "brim", "borde", "ventanas", "aire", "silberg3d.com", "8,99", "72"],
  fondo: (t) => {
    const v = viento(t);
    return `linear-gradient(rgb(${Math.round(240 - 20 * v)},${Math.round(230 - 5 * v)},${Math.round(214 + 20 * v)}), #fdf3e1 72%)`;
  },
  camara,
  Mundo,
  defs: (
    <linearGradient id="pared" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#e9f0e4" /><stop offset="1" stopColor="#cfe0c8" />
    </linearGradient>
  ),
  sonidos: [
    [0, "whoosh"], [0.4, "pop"], [1.0, "tic", 0.4], [2.0, "tic", 0.4], [3.0, "tic", 0.4], [3.4, "pop"], [4.6, "golpe", 0.5],
    [6.0, "whoosh"], [6.2, "ding"], [7.6, "pop"],
    [10.0, "whoosh"], [10.8, "pop"], [12.0, "golpe", 0.4],
    [15.0, "whoosh"], [15.3, "pop"], [16.6, "pop"], [17.6, "ding", 0.6],
    [19.0, "whoosh"], [19.8, "pop"], [20.0, "pop"], [21.8, "ding"],
    [23.5, "whoosh"], [24.2, "whoosh", 0.7], [25.6, "golpe"], [25.8, "pop"],
    [27.0, "whoosh"], [27.4, "ding"], [28.6, "pop"], [29.1, "pop"], [30.0, "ding"],
    [33.0, "whoosh"], [33.2, "pop"],
  ],
  pasos: [[23.9, 24.9], [26.0, 27.2]],
};
