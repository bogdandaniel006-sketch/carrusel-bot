import React from "react";
import { interpolate, Easing } from "remotion";
import { Etiqueta, Personaje, Impresora3D, tramos, useT, usePop } from "../lib";
import { DefVideo } from "../marco";

// Frases (diseño): 0 gancho barquito · 3.8 3DBenchy, Suecia 2015 · 8.2 prueba para la impresora · 11.6 casco = voladizos
// 15.6 ventanas y techo = puentes · 20.2 chimenea = hilos y precisión · 24.4 gratis, todo el mundo lo usa · 28.8 lista para todo · 33 cierre
const G = 1400;
const BT = G - 200; // tablero del banco de trabajo
const BX = 1350; // Benchy grande
const PX = 470; // impresora
const TINTA = "#2b2233";
const ROJO = "#e8484f";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };
const ventana = (t: number, a: number, b: number) => interpolate(t, [a, a + 0.4, b - 0.3, b], [0, 1, 1, 0], clamp);

const camara = (t: number) => {
  const x = tramos(t, [[0, BX], [3.6, BX], [4.4, 1100], [7.9, 1100], [8.7, PX + 20], [11.3, PX + 20], [12.1, 1350], [15.3, 1350], [16.1, 1330], [19.9, 1330], [20.7, 1300], [24.1, 1300], [24.9, 1380], [28.5, 1380], [29.3, 1300]]);
  const s = tramos(t, [[0, 1.0], [3.6, 1.05], [4.4, 0.8], [7.9, 0.82], [8.7, 1.1], [11.3, 1.12], [12.1, 1.15], [15.3, 1.15], [16.1, 1.1], [19.9, 1.12], [20.7, 1.35], [24.1, 1.38], [24.9, 0.78], [28.5, 0.8], [29.3, 0.85], [33, 0.88]]);
  const cy = tramos(t, [[0, G - 520], [3.6, G - 520], [4.4, G - 700], [7.9, G - 700], [8.7, G - 480], [11.3, G - 480], [12.1, G - 420], [15.3, G - 420], [16.1, G - 640], [19.9, G - 640], [20.7, G - 720], [24.1, G - 720], [24.9, G - 760], [28.5, G - 760], [29.3, G - 600]]);
  return { x, y: cy, s };
};

/** El barquito de prueba (vista lateral). Origen en la quilla, sobre la mesa. */
const Benchy: React.FC<{ x: number; y: number; e?: number; color?: string; desde?: number; detalle?: boolean }> = ({ x, y, e = 1, color = ROJO, desde = -1, detalle = true }) => {
  const t = useT();
  const p = usePop(desde);
  if (t < desde) return null;
  const k = desde < 0 ? 1 : p;
  const oscuro = "rgba(0,0,0,0.18)";
  return (
    <g transform={`translate(${x},${y}) scale(${e * k})`}>
      <ellipse cx={0} cy={4} rx={300} ry={18} fill="rgba(40,30,20,0.22)" />
      {/* chimenea (hueca) */}
      <rect x={-95} y={-625} width={66} height={150} rx={8} fill={color} stroke={TINTA} strokeWidth={6} />
      <ellipse cx={-62} cy={-625} rx={33} ry={10} fill="#5c1d22" stroke={TINTA} strokeWidth={5} />
      <rect x={-95} y={-560} width={66} height={14} fill={oscuro} />
      {/* cabina */}
      <rect x={-205} y={-470} width={285} height={275} fill={color} stroke={TINTA} strokeWidth={6} />
      <rect x={-205} y={-470} width={285} height={275} fill={oscuro} />
      {/* ventanas (puentes) */}
      <rect x={-180} y={-420} width={90} height={80} rx={8} fill="#a5d8ff" stroke={TINTA} strokeWidth={5} />
      <rect x={-60} y={-420} width={110} height={80} rx={8} fill="#a5d8ff" stroke={TINTA} strokeWidth={5} />
      <rect x={-150} y={-320} width={60} height={110} rx={6} fill="#c92a2a" stroke={TINTA} strokeWidth={5} />
      {/* techo que sobresale */}
      <rect x={-240} y={-505} width={355} height={38} rx={8} fill={color} stroke={TINTA} strokeWidth={6} />
      {/* casco con proa curva en voladizo */}
      <path d="M-310,-200 L310,-200 Q345,-120 262,-48 Q205,0 120,0 L-230,0 Q-296,0 -310,-80 Z" fill={color} stroke={TINTA} strokeWidth={6} />
      <path d="M-305,-150 L322,-150" stroke="white" strokeWidth={10} opacity={0.75} />
      {detalle && (
        <>
          {[-200, -80, 40, 160].map((cx) => <circle key={cx} cx={cx} cy={-95} r={20} fill="#a5d8ff" stroke={TINTA} strokeWidth={5} />)}
          <rect x={180} y={-238} width={26} height={38} rx={6} fill={color} stroke={TINTA} strokeWidth={5} />
          <rect x={-290} y={-232} width={22} height={32} rx={5} fill={color} stroke={TINTA} strokeWidth={5} />
        </>
      )}
    </g>
  );
};

/** Brillo amarillo sobre la parte que se está probando. */
const Resalte: React.FC = () => {
  const t = useT();
  const a = ventana(t, 12.2, 15.6), b = ventana(t, 16.2, 20.2), c = ventana(t, 20.8, 24.4);
  const pulso = 0.6 + 0.4 * Math.sin(t * 7);
  return (
    <g transform={`translate(${BX},${BT})`} fill="none" stroke="#ffd43b" strokeLinecap="round" strokeLinejoin="round">
      {a > 0 && <path d="M180,-205 L318,-205 Q352,-120 266,-44 Q210,4 120,4" strokeWidth={16} opacity={a * pulso} strokeDasharray="26 14" />}
      {b > 0 && (
        <g strokeWidth={14} opacity={b * pulso}>
          <path d="M-185,-425 L-85,-425 M-65,-425 L55,-425" />
          <path d="M-246,-511 L121,-511" />
        </g>
      )}
      {c > 0 && <ellipse cx={-62} cy={-625} rx={50} ry={22} strokeWidth={12} opacity={c * pulso} />}
    </g>
  );
};

/** Hilos finos que salen de la chimenea. */
const Hilos: React.FC = () => {
  const t = useT();
  const a = ventana(t, 21.2, 24.4);
  if (a <= 0) return null;
  const crece = interpolate(t, [21.2, 22.4], [0, 1], clamp);
  const x0 = BX - 62, y0 = BT - 625;
  return (
    <g opacity={a} stroke="#fff0f0" strokeWidth={3} fill="none">
      {[0, 1, 2, 3, 4].map((i) => {
        const dx = (40 + i * 26) * crece, dy = (90 + i * 25) * crece;
        return <path key={i} d={`M${x0 - 20 + i * 10},${y0} q${dx * 0.5},${-30 + i * 6} ${dx},${dy}`} />;
      })}
    </g>
  );
};

/** Tarjeta: capas que se van saliendo hacia fuera (voladizo). */
const TarjetaVoladizo: React.FC = () => {
  const t = useT();
  const p = usePop(12.8);
  if (t < 12.8 || t > 15.8) return null;
  const n = Math.floor(interpolate(t, [13.0, 14.6], [1, 7], clamp));
  return (
    <g transform={`translate(1060,${G - 650}) scale(${p})`}>
      <rect x={-170} y={-130} width={340} height={260} rx={28} fill="white" stroke={TINTA} strokeWidth={6} />
      <text x={0} y={-88} textAnchor="middle" fontFamily="Rotulo" fontSize={36} fill={TINTA}>capa a capa</text>
      {Array.from({ length: n }, (_, i) => (
        <rect key={i} x={-110 + i * 20} y={90 - (i + 1) * 24} width={130} height={20} rx={8} fill={ROJO} stroke={TINTA} strokeWidth={3} />
      ))}
      {n >= 7 && <path d="M-110,96 L130,96" stroke={TINTA} strokeWidth={5} />}
      {n >= 5 && <path d="M150,40 q20,20 0,40" stroke="#1c7ed6" strokeWidth={5} fill="none" />}
    </g>
  );
};

/** Tarjeta: un hilo de plástico tendido entre dos pilares (puente). */
const TarjetaPuente: React.FC = () => {
  const t = useT();
  const p = usePop(16.8);
  if (t < 16.8 || t > 20.4) return null;
  const tendido = interpolate(t, [17.2, 18.4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const comba = interpolate(t, [18.4, 19.2], [34, 8], clamp);
  const xf = -90 + 180 * tendido;
  return (
    <g transform={`translate(1650,${G - 850}) scale(${p})`}>
      <rect x={-170} y={-120} width={340} height={240} rx={28} fill="white" stroke={TINTA} strokeWidth={6} />
      <text x={0} y={-78} textAnchor="middle" fontFamily="Rotulo" fontSize={36} fill={TINTA}>puente</text>
      <rect x={-130} y={-30} width={40} height={120} fill="#adb5bd" stroke={TINTA} strokeWidth={4} />
      <rect x={90} y={-30} width={40} height={120} fill="#adb5bd" stroke={TINTA} strokeWidth={4} />
      <path d={`M-90,-26 Q${(-90 + xf) / 2},${-26 + comba * tendido} ${xf},-26`} stroke={ROJO} strokeWidth={14} fill="none" strokeLinecap="round" />
    </g>
  );
};

const Bandera: React.FC = () => {
  const t = useT();
  const p = usePop(5.2);
  if (t < 5.2 || t > 8.4) return null;
  const ola = Math.sin(t * 5) * 4;
  return (
    <g transform={`translate(1560,${G - 1150}) scale(${p})`}>
      <rect x={-6} y={-20} width={10} height={240} fill="#868e96" stroke={TINTA} strokeWidth={3} />
      <g transform={`skewY(${ola})`}>
        <rect x={4} y={-20} width={200} height={125} fill="#1864ab" stroke={TINTA} strokeWidth={4} />
        <rect x={60} y={-20} width={28} height={125} fill="#fcc419" />
        <rect x={4} y={28} width={200} height={28} fill="#fcc419" />
      </g>
    </g>
  );
};

const Bocadillo: React.FC<{ x: number; y: number; texto: string; desde: number; hasta: number; cola?: 1 | -1 }> = ({ x, y, texto, desde, hasta, cola = 1 }) => {
  const t = useT();
  const p = usePop(desde);
  if (t < desde || t > hasta) return null;
  const w = texto.length * 32 + 80;
  return (
    <g transform={`translate(${x},${y}) scale(${p})`}>
      <rect x={-w / 2} y={-58} width={w} height={106} rx={42} fill="white" stroke={TINTA} strokeWidth={6} />
      <path d={`M${-20 * cola},44 L${-50 * cola},94 L${20 * cola},46`} fill="white" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-22 * cola - 10} y={32} width={50} height={18} fill="white" />
      <text x={0} y={16} textAnchor="middle" fontFamily="Rotulo" fontSize={52} fill={TINTA}>{texto}</text>
    </g>
  );
};

const Check: React.FC = () => {
  const t = useT();
  const p = usePop(30.2);
  if (t < 30.2) return null;
  const trazo = interpolate(t, [30.3, 30.9], [0, 1], clamp);
  return (
    <g transform={`translate(1760,${G - 980}) scale(${p})`}>
      <circle r={95} fill="#8ce99a" stroke={TINTA} strokeWidth={7} />
      <path d="M-45,0 L-12,34 L50,-36" fill="none" stroke={TINTA} strokeWidth={18} strokeLinecap="round" strokeLinejoin="round" pathLength={1} strokeDasharray="1 1" strokeDashoffset={1 - trazo} />
    </g>
  );
};

/** Taller: pared, ventana al mar, tablero de herramientas, estantería y banco. */
const Taller: React.FC = () => {
  const t = useT();
  return (
    <g>
      {/* pared */}
      <rect x={-600} y={-400} width={3800} height={G + 400} fill="#f3e3c3" />
      {Array.from({ length: 22 }, (_, i) => <rect key={i} x={-600 + i * 180} y={-400} width={6} height={G + 400} fill="#e6d2ad" />)}
      <rect x={-600} y={G - 420} width={3800} height={18} fill="#d8bf93" />
      {/* ventana al mar */}
      <g transform={`translate(2250,${G - 900})`}>
        <rect x={-220} y={-260} width={440} height={420} rx={12} fill="#74c0fc" stroke={TINTA} strokeWidth={8} />
        <rect x={-210} y={30} width={420} height={120} fill="#1c7ed6" />
        {[0, 1, 2].map((i) => <path key={i} d={`M${-210 + ((t * 30 + i * 140) % 420)},${70 + i * 25} q20,-14 40,0`} stroke="white" strokeWidth={5} fill="none" />)}
        <g transform={`translate(${-60 + Math.sin(t * 0.6) * 40},${34 + Math.sin(t * 2) * 3}) scale(0.12)`}><Benchy x={0} y={0} detalle={false} /></g>
        <circle cx={130} cy={-170} r={40} fill="#ffe066" />
        <rect x={-6} y={-260} width={12} height={420} fill="#f8f9fa" stroke={TINTA} strokeWidth={4} />
        <rect x={-220} y={-60} width={440} height={12} fill="#f8f9fa" stroke={TINTA} strokeWidth={4} />
        <rect x={-240} y={160} width={480} height={26} rx={6} fill="#c98b4f" stroke={TINTA} strokeWidth={5} />
      </g>
      {/* tablero de herramientas */}
      <g transform={`translate(80,${G - 950})`}>
        <rect x={-300} y={-220} width={600} height={420} rx={14} fill="#c98b4f" stroke={TINTA} strokeWidth={6} />
        {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={-260 + (i % 10) * 58} cy={-180 + Math.floor(i / 10) * 100} r={6} fill="#8a5a33" />)}
        <path d="M-200,-120 L-200,60 M-230,-120 L-170,-120" stroke="#495057" strokeWidth={16} strokeLinecap="round" />
        <path d="M-60,-130 L-60,40" stroke="#ffd43b" strokeWidth={22} strokeLinecap="round" />
        <path d="M-60,40 L-60,90" stroke="#868e96" strokeWidth={8} />
        <g transform="translate(130,-20)"><circle r={70} fill="#e9ecef" stroke={TINTA} strokeWidth={5} /><circle r={56} fill="#4dabf7" stroke={TINTA} strokeWidth={4} /><circle r={22} fill="#e9ecef" stroke={TINTA} strokeWidth={4} /></g>
      </g>
      {/* estantería */}
      <rect x={950} y={G - 1150} width={880} height={26} rx={6} fill="#a8703f" stroke={TINTA} strokeWidth={5} />
      <path d={`M1000,${G - 1124} l40,60 M1780,${G - 1124} l-40,60`} stroke="#6b4a2a" strokeWidth={12} />
      {/* suelo de madera */}
      <rect x={-600} y={G} width={3800} height={1200} fill="#b5835a" />
      {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-600 + i * 130 + (i % 2) * 40} y={G + 10 + (i % 3) * 120} width={6} height={110} fill="#9a6c47" />)}
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-600} y={G + 120 * i} width={3800} height={5} fill="#9a6c47" />)}
      {/* banco de trabajo */}
      <rect x={120} y={BT} width={1900} height={34} rx={6} fill="#c98b4f" stroke={TINTA} strokeWidth={6} />
      {[170, 1000, 1940].map((x) => <rect key={x} x={x} y={BT + 34} width={34} height={200} fill="#8a5a33" stroke={TINTA} strokeWidth={5} />)}
    </g>
  );
};

const Mundo: React.FC = () => {
  const t = useT();
  const xIng = tramos(t, [[8.2, 880], [9.0, 760], [11.6, 760], [12.4, 900]]);
  const xNina = tramos(t, [[24.6, 2400], [25.6, 1880]]);
  const colores = ["#ffd43b", "#4dabf7", "#69db7c", "#f783ac", "#ff922b", "#9775fa", "#f8f9fa"];
  return (
    <g>
      <Taller />
      <Impresora3D x={PX} y={BT} escala={0.9} desde={8.6} hasta={11.4} pieza={ROJO} forma="cubo" />
      <Benchy x={BX} y={BT} desde={0.2} />
      <Resalte />
      <Hilos />
      {/* barquitos de todos los colores en la estantería */}
      {colores.map((c, i) => <Benchy key={i} x={1020 + i * 120} y={G - 1150} e={0.17} color={c} desde={25.0 + i * 0.3} detalle={false} />)}
      <Bandera />
      <Personaje x={xIng} y={G + 40} tipo="ingeniero" mira={xIng < 800 ? -1 : 1} andando={(t > 8.2 && t < 9.0) || (t > 11.6 && t < 12.4)}
        brazo={t > 9.0 && t < 11.6 ? "señalar" : t > 12.4 && t < 24.4 ? "señalar" : t > 30 ? "arriba" : "abajo"}
        boca={t > 30 ? "hablando" : t < 3.6 ? "o" : "sonrisa"} escala={1.15} />
      {t > 24.6 && (
        <Personaje x={xNina} y={G + 50} tipo="nina" mira={-1} andando={t < 25.6} brazo={t > 25.8 && t < 28.8 ? "señalar" : "abajo"} boca={t > 26 ? "hablando" : "sonrisa"} escala={0.9} />
      )}
      <TarjetaVoladizo />
      <TarjetaPuente />
      <Check />
      <Rotulos />
    </g>
  );
};

const Rotulos: React.FC = () => (
  <g>
    <Etiqueta x={BX + 220} y={G - 900} texto="¿un barquito?" desde={1.0} hasta={3.6} color="#ff8fab" tam={54} />
    <Etiqueta x={BX} y={G - 80} texto="uno de los más impresos" desde={2.0} hasta={3.6} tam={48} />
    <Etiqueta x={1150} y={G - 1110} texto="3DBenchy" sub="Suecia · 2015" desde={4.6} hasta={8.0} hacia={[BX, G - 650]} tam={72} />
    <Etiqueta x={PX + 20} y={G - 760} texto="PRUEBA DE CALIBRACIÓN" desde={9.2} hasta={11.5} color="#8ce99a" tam={44} />
    <Etiqueta x={PX + 20} y={G - 60} texto="no es un juguete" desde={8.6} hasta={11.5} color="#ff8fab" tam={48} />
    <Etiqueta x={BX} y={G - 60} texto="VOLADIZOS" sub="cuelgan en el aire" desde={12.4} hasta={15.5} hacia={[BX + 300, G - 330]} tam={60} />
    <Etiqueta x={1330} y={G - 230} texto="PUENTES" sub="de lado a lado" desde={16.4} hasta={20.0} hacia={[BX - 5, G - 625]} tam={60} />
    <Etiqueta x={1560} y={G - 950} texto="HILOS" desde={21.6} hasta={24.2} color="#ff8787" tam={60} />
    <Etiqueta x={1300} y={G - 420} texto="detalle fino" sub="¿salen nítidos?" desde={22.4} hasta={24.2} tam={52} />
    <Etiqueta x={1100} y={G - 1300} texto="GRATIS" desde={25.4} hasta={28.6} color="#8ce99a" tam={66} />
    <Etiqueta x={1680} y={G - 1300} texto="rápido" desde={26.2} hasta={28.6} color="#a5d8ff" tam={60} />
    <Etiqueta x={1250} y={G - 1060} texto="LISTA PARA CASI TODO" desde={30.0} hasta={33.0} color="#ffd43b" tam={58} />
    <Bocadillo x={1000} y={G - 480} texto="¡Perfecto!" desde={29.4} hasta={33.0} cola={1} />
    <Bocadillo x={1800} y={G - 440} texto="¡Yo también!" desde={26.4} hasta={28.6} cola={-1} />
  </g>
);

export const barco_benchy: DefVideo = {
  id: "barco_benchy",
  D: [0, 3.8, 8.2, 11.6, 15.6, 20.2, 24.4, 28.8, 33.0],
  destacar: ["barco", "3DBenchy", "2015", "sueca", "prueba", "voladizos", "puentes", "chimenea", "hilos", "gratis", "Benchy", "perfecto"],
  fondo: () => "linear-gradient(#f3e3c3, #e9d3a8)",
  camara,
  Mundo,
  sonidos: [
    [0, "whoosh"], [0.2, "pop"], [1.0, "pop"], [2.0, "pop"], [3.8, "whoosh"], [4.6, "pop"], [5.2, "pop", 0.6],
    [8.2, "whoosh"], [8.6, "pop", 0.5], [9.2, "ding"], [11.6, "whoosh"], [12.4, "pop"], [12.8, "pop", 0.6],
    [15.6, "whoosh"], [16.4, "pop"], [16.8, "pop", 0.6], [18.4, "ding"], [20.2, "whoosh"], [21.6, "pop"], [22.4, "pop"],
    [24.4, "whoosh"], [25.0, "tic"], [25.3, "tic"], [25.6, "tic"], [25.9, "tic"], [26.2, "tic"], [26.5, "tic"], [26.8, "tic"], [25.4, "pop"], [26.4, "pop"],
    [28.8, "whoosh"], [29.4, "pop"], [30.2, "ding"],
  ],
  pasos: [[8.2, 9.0], [11.6, 12.4], [24.6, 25.6]],
};
