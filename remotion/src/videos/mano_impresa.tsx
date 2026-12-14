import React from "react";
import { interpolate, Easing } from "remotion";
import { Etiqueta, Personaje, Impresora3D, tramos, useT, usePop } from "../lib";
import { DefVideo } from "../marco";

// Frases (diseño): 0 gancho · 4.3 Richard 2011 · 8.3 Ivan Owen, mano mecánica · 14.2 juntos por internet, cables
// 18.8 Liam 2012 · 24.4 se la imprimen (y otra más grande) · 29.4 diseño gratis · 32.7 miles de voluntarios · 36.7 cierre
const G = 1400;
const RX = 380; // taller de Richard (Sudáfrica)
const IX = 2060; // estudio de Ivan (EE. UU.)
const PX = 1200; // impresora (centro)
const TINTA = "#2b2233";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const camara = (t: number) => {
  const x = tramos(t, [[0, 1200], [3.9, 1200], [4.7, RX + 40], [7.9, RX + 60], [8.7, IX - 60], [13.8, IX - 60], [14.6, 1200], [18.4, 1200], [19.2, 1250], [24.0, 1250], [24.8, PX + 60], [29.0, PX + 60], [29.8, 1200]]);
  const s = tramos(t, [[0, 0.72], [3.9, 0.7], [4.7, 1.05], [7.9, 1.1], [8.7, 1.05], [13.8, 1.1], [14.6, 0.6], [18.4, 0.62], [19.2, 0.9], [24.0, 0.92], [24.8, 1.08], [29.0, 1.12], [29.8, 0.72], [32.3, 0.72], [33.2, 0.5], [36.6, 0.48]]);
  return { x, s, y: G - (1390 - 960) / s };
};

/** Mano mecánica: palma y dedos articulados que se cierran con `cierre` (0 abierta, 1 cerrada). */
const Mano: React.FC<{ x: number; y: number; escala?: number; cierre?: number; color?: string; cables?: boolean; rot?: number }> = ({ x, y, escala = 1, cierre = 0, color = "#ff922b", cables = false, rot = 0 }) => {
  const dedos = [-66, -22, 22, 66];
  const largos = [70, 82, 78, 64];
  const a = cierre * 75;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${escala})`}>
      {/* muñequera */}
      <rect x={-78} y={60} width={156} height={70} rx={16} fill="#495057" stroke={TINTA} strokeWidth={5} />
      <rect x={-78} y={84} width={156} height={16} fill="#1f6feb" />
      {/* palma */}
      <rect x={-92} y={-60} width={184} height={128} rx={26} fill={color} stroke={TINTA} strokeWidth={6} />
      {/* pulgar */}
      <g transform={`translate(-92,10) rotate(${-35 + cierre * 50})`}>
        <rect x={-62} y={-18} width={66} height={36} rx={18} fill={color} stroke={TINTA} strokeWidth={5} />
      </g>
      {dedos.map((dx, i) => {
        const L = largos[i];
        return (
          <g key={i} transform={`translate(${dx},-58) scale(1,${1 - cierre * 0.35})`}>
            <rect x={-18} y={-L / 2 - 4} width={36} height={L / 2 + 8} rx={14} fill={color} stroke={TINTA} strokeWidth={5} />
            <g transform={`translate(0,${-L / 2}) rotate(${a})`}>
              <rect x={-17} y={-L / 2} width={34} height={L / 2 + 6} rx={14} fill={color} stroke={TINTA} strokeWidth={5} />
            </g>
            <circle cx={0} cy={-L / 2} r={6} fill="#dee2e6" stroke={TINTA} strokeWidth={3} />
            {cables && <line x1={0} y1={-L / 2 + 4} x2={0} y2={130} stroke="#e03131" strokeWidth={4} />}
          </g>
        );
      })}
      {cables && <line x1={-70} y1={128} x2={70} y2={128} stroke="#e03131" strokeWidth={5} />}
    </g>
  );
};

/** Niño sencillo (Liam): la mano derecha es la impresa cuando `conMano`. */
const Nino: React.FC<{ x: number; y: number; andando: boolean; conMano: boolean; saluda: boolean; sonrie: boolean }> = ({ x, y, andando, conMano, saluda, sonrie }) => {
  const t = useT();
  const sw = andando ? Math.sin(t * 10) * 22 : 0;
  const bote = andando ? Math.abs(Math.sin(t * 10)) * -6 : 0;
  const brazoD = saluda ? -150 + Math.sin(t * 9) * 15 : -sw;
  return (
    <g transform={`translate(${x},${y + bote})`}>
      <ellipse cx={0} cy={6} rx={60} ry={12} fill="rgba(0,0,0,0.18)" />
      <g transform={`translate(-14,-90) rotate(${sw})`}><rect x={-10} y={0} width={20} height={90} rx={9} fill="#3b5bdb" stroke={TINTA} strokeWidth={4} /></g>
      <g transform={`translate(14,-90) rotate(${-sw})`}><rect x={-10} y={0} width={20} height={90} rx={9} fill="#3b5bdb" stroke={TINTA} strokeWidth={4} /></g>
      <g transform={`translate(-38,-186) rotate(${sw})`}><rect x={-10} y={0} width={20} height={80} rx={9} fill="#ffd8a8" stroke={TINTA} strokeWidth={4} /></g>
      <rect x={-44} y={-200} width={88} height={118} rx={26} fill="#40c057" stroke={TINTA} strokeWidth={5} />
      <g transform={`translate(38,-186) rotate(${brazoD})`}>
        <rect x={-10} y={0} width={20} height={70} rx={9} fill="#ffd8a8" stroke={TINTA} strokeWidth={4} />
        {conMano ? <Mano x={0} y={96} escala={0.22} rot={180} color="#ff922b" /> : <circle cx={0} cy={72} r={12} fill="#ffd8a8" stroke={TINTA} strokeWidth={4} />}
      </g>
      <circle cx={0} cy={-250} r={56} fill="#ffd8a8" stroke={TINTA} strokeWidth={5} />
      <path d="M-56,-262 Q-50,-318 0,-312 Q54,-318 56,-262 Q30,-290 0,-284 Q-30,-292 -56,-262 Z" fill="#8a5a2b" stroke={TINTA} strokeWidth={4} />
      <circle cx={-18} cy={-252} r={6} fill={TINTA} /><circle cx={18} cy={-252} r={6} fill={TINTA} />
      {sonrie ? <path d="M-18,-228 Q0,-210 18,-228" fill="none" stroke={TINTA} strokeWidth={5} strokeLinecap="round" /> : <path d="M-10,-226 h20" stroke={TINTA} strokeWidth={5} strokeLinecap="round" />}
    </g>
  );
};

const Taller: React.FC = () => (
  <g>
    {/* cobertizo de madera */}
    <rect x={RX - 360} y={G - 520} width={560} height={520} fill="#d9a066" stroke={TINTA} strokeWidth={6} />
    {Array.from({ length: 8 }, (_, i) => <line key={i} x1={RX - 360 + i * 70} y1={G - 520} x2={RX - 360 + i * 70} y2={G} stroke="#b07d52" strokeWidth={4} />)}
    <path d={`M${RX - 400},${G - 520} L${RX - 80},${G - 700} L${RX + 240},${G - 520} Z`} fill="#a0522d" stroke={TINTA} strokeWidth={6} />
    {/* banco de carpintero con tablas y sierra */}
    <rect x={RX - 40} y={G - 200} width={320} height={30} rx={6} fill="#8a5a2b" stroke={TINTA} strokeWidth={5} />
    <rect x={RX - 20} y={G - 170} width={22} height={170} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
    <rect x={RX + 236} y={G - 170} width={22} height={170} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
    {[0, 1, 2].map((i) => <rect key={i} x={RX - 10 + i * 8} y={G - 230 - i * 22} width={240} height={20} rx={4} fill="#e8c28e" stroke={TINTA} strokeWidth={3} />)}
    <g transform={`translate(${RX + 120},${G - 300}) rotate(-20)`}>
      <path d="M0,0 L150,0 L150,30 L0,40 Z" fill="#ced4da" stroke={TINTA} strokeWidth={4} />
      <rect x={-50} y={-6} width={56} height={44} rx={12} fill="#c92a2a" stroke={TINTA} strokeWidth={4} />
    </g>
  </g>
);

const Estudio: React.FC = () => (
  <g>
    <rect x={IX - 220} y={G - 600} width={520} height={600} fill="#cfd8f6" stroke={TINTA} strokeWidth={6} />
    <rect x={IX - 240} y={G - 640} width={560} height={50} rx={8} fill="#5c7cfa" stroke={TINTA} strokeWidth={6} />
    {[0, 1].map((f) => [0, 1, 2].map((i) => (
      <rect key={`${f}${i}`} x={IX - 180 + i * 160} y={G - 560 + f * 150} width={110} height={100} rx={8} fill="#e7f5ff" stroke={TINTA} strokeWidth={4} />
    )))}
    {/* mesa de trabajo */}
    <rect x={IX - 330} y={G - 190} width={340} height={26} rx={6} fill="#868e96" stroke={TINTA} strokeWidth={5} />
    <rect x={IX - 310} y={G - 164} width={20} height={164} fill="#495057" />
    <rect x={IX - 30} y={G - 164} width={20} height={164} fill="#495057" />
  </g>
);

const Arbol: React.FC<{ x: number; e?: number; acacia?: boolean }> = ({ x, e = 1, acacia }) => (
  <g transform={`translate(${x},${G + 10}) scale(${e})`}>
    <rect x={-10} y={-150} width={20} height={150} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
    {acacia ? <ellipse cx={0} cy={-170} rx={130} ry={42} fill="#74a84a" stroke={TINTA} strokeWidth={4} /> : <circle cx={0} cy={-190} r={70} fill="#4c9a52" stroke={TINTA} strokeWidth={4} />}
  </g>
);

/** Sobres que viajan por internet entre los dos talleres. */
const Correos: React.FC = () => {
  const t = useT();
  if (t < 14.4 || t > 18.8) return null;
  return (
    <g>
      <path d={`M${RX + 150},${G - 700} Q1200,${G - 1100} ${IX - 100},${G - 700}`} fill="none" stroke="white" strokeWidth={6} strokeDasharray="16 14" />
      {[0, 1, 2, 3, 4].map((i) => {
        const p = ((t - 14.4) * 0.45 + i * 0.2) % 1;
        const ida = i % 2 === 0;
        const q = ida ? p : 1 - p;
        const x0 = RX + 150, x1 = IX - 100;
        const x = (1 - q) * (1 - q) * x0 + 2 * (1 - q) * q * 1200 + q * q * x1;
        const y = (1 - q) * (1 - q) * (G - 700) + 2 * (1 - q) * q * (G - 1100) + q * q * (G - 700);
        return (
          <g key={i} transform={`translate(${x},${y})`}>
            <rect x={-46} y={-30} width={92} height={60} rx={6} fill="white" stroke={TINTA} strokeWidth={4} />
            <path d="M-46,-30 L0,6 L46,-30" fill="none" stroke={TINTA} strokeWidth={4} />
          </g>
        );
      })}
    </g>
  );
};

/** Tarjeta: al doblar la muñeca, los cables tiran y los dedos se cierran. */
const TarjetaCables: React.FC = () => {
  const t = useT();
  const p = usePop(15.4);
  if (t < 15.4 || t > 18.7) return null;
  const c = (Math.sin((t - 15.4) * 2.6 - Math.PI / 2) + 1) / 2;
  return (
    <g transform={`translate(1200,${G - 330}) scale(${p})`}>
      <rect x={-300} y={-300} width={600} height={470} rx={34} fill="white" stroke={TINTA} strokeWidth={6} />
      <Mano x={0} y={-60} escala={1.1} cierre={c} cables color="#ffd43b" rot={-c * 12} />
      <text x={0} y={150} textAnchor="middle" fontFamily="Rotulo" fontSize={44} fill={TINTA}>{c > 0.5 ? "muñeca doblada" : "muñeca recta"}</text>
    </g>
  );
};

/** Diseño que sale de la nube y vuela a todas partes. */
const Archivos: React.FC = () => {
  const t = useT();
  const nube = usePop(29.6);
  if (t < 29.6 || t > 33.2) return null;
  return (
    <g>
      <g transform={`translate(1200,${G - 900}) scale(${nube})`}>
        <ellipse cx={0} cy={0} rx={170} ry={70} fill="white" stroke={TINTA} strokeWidth={6} />
        <ellipse cx={-70} cy={-40} rx={80} ry={60} fill="white" stroke={TINTA} strokeWidth={6} />
        <ellipse cx={60} cy={-60} rx={95} ry={70} fill="white" stroke={TINTA} strokeWidth={6} />
        <rect x={-160} y={-20} width={320} height={80} fill="white" />
        <text x={0} y={30} textAnchor="middle" fontFamily="Rotulo" fontSize={52} fill="#1f6feb">mano.stl</text>
      </g>
      {Array.from({ length: 10 }, (_, i) => {
        const d = 30.3 + (i % 5) * 0.25;
        const p = interpolate(t, [d, d + 1.3], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
        if (p <= 0 || p >= 1) return null;
        const ang = (i / 10) * Math.PI * 2;
        const x = 1200 + Math.cos(ang) * 900 * p, y = G - 900 + Math.sin(ang) * 520 * p;
        return (
          <g key={i} transform={`translate(${x},${y}) rotate(${p * 90}) scale(${1 - p * 0.4})`} opacity={1 - p * 0.6}>
            <rect x={-40} y={-50} width={80} height={100} rx={8} fill="#e7f5ff" stroke={TINTA} strokeWidth={4} />
            <text x={0} y={12} textAnchor="middle" fontFamily="Rotulo" fontSize={30} fill="#1f6feb">STL</text>
          </g>
        );
      })}
    </g>
  );
};

/** Globo terráqueo con voluntarios que se encienden por todo el mundo. */
const Globo: React.FC = () => {
  const t = useT();
  const p = usePop(32.8);
  if (t < 32.8) return null;
  const R = 330;
  const giro = (t - 32.8) * 30;
  const puntos = Array.from({ length: 34 }, (_, i) => {
    const a = (i * 137.5) % 360, r = 40 + ((i * 89) % 270);
    return [Math.cos((a * Math.PI) / 180) * r, Math.sin((a * Math.PI) / 180) * r * 0.9, 33.3 + i * 0.07] as const;
  });
  return (
    <g transform={`translate(1200,${G - 950}) scale(${p})`}>
      <circle r={R} fill="#4dabf7" stroke={TINTA} strokeWidth={8} />
      <g transform={`translate(${Math.sin((giro * Math.PI) / 180) * 30},0)`}>
        <path d="M-250,-160 Q-180,-260 -60,-220 Q-20,-140 -120,-90 Q-200,-60 -230,40 Q-290,-40 -250,-160 Z" fill="#69db7c" stroke={TINTA} strokeWidth={5} />
        <path d="M30,-250 Q160,-270 230,-170 Q190,-100 110,-120 Q40,-150 30,-250 Z" fill="#69db7c" stroke={TINTA} strokeWidth={5} />
        <path d="M40,-60 Q150,-70 170,40 Q150,180 70,250 Q20,150 40,40 Q0,-20 40,-60 Z" fill="#69db7c" stroke={TINTA} strokeWidth={5} />
        <path d="M-150,120 Q-70,90 -60,170 Q-100,260 -170,230 Q-200,170 -150,120 Z" fill="#69db7c" stroke={TINTA} strokeWidth={5} />
      </g>
      {puntos.map(([x, y, d], i) => {
        if (t < d) return null;
        const k = Math.min(1, (t - d) * 5);
        const brillo = 0.6 + 0.4 * Math.sin(t * 6 + i);
        return (
          <g key={i} transform={`translate(${x},${y}) scale(${k})`}>
            <circle r={26} fill="#ffd43b" opacity={0.35 * brillo} />
            <circle r={13} fill="#ff922b" stroke={TINTA} strokeWidth={3} />
          </g>
        );
      })}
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

/** Mano protagonista: gancho en el centro, luego la de Ivan en su mesa, luego la impresa (y la grande). */
const Manos: React.FC = () => {
  const t = useT();
  const gancho = usePop(0.3);
  const ivan = usePop(9.6);
  const impresa = usePop(27.3);
  const grande = usePop(28.3);
  const saludo = (Math.sin(t * 4) + 1) / 2;
  return (
    <g>
      {t < 4.4 && <Mano x={1200} y={G - 560} escala={1.5 * gancho} cierre={saludo * 0.6} color="#ff922b" />}
      {t > 9.6 && <Mano x={IX - 160} y={G - 300} escala={0.6 * ivan} cierre={t > 10.5 && t < 14 ? saludo : 0} color="#adb5bd" rot={-10} />}
      {t > 27.3 && t < 29.5 && <Mano x={PX + 330} y={G - 330} escala={0.42 * impresa} color="#ff922b" />}
      {t > 28.3 && t < 29.5 && <Mano x={PX + 330} y={G - 620} escala={0.6 * grande} color="#ff922b" />}
    </g>
  );
};

const Mundo: React.FC = () => {
  const t = useT();
  const xLiam = tramos(t, [[19.0, 1750], [20.6, 1420]]);
  const xRich = tramos(t, [[14.4, RX + 180], [15.4, RX + 340]]);
  return (
    <g>
      {/* sol */}
      <g transform="translate(300,260)">
        <circle r={80} fill="#ffd43b" stroke={TINTA} strokeWidth={5} />
        {Array.from({ length: 12 }, (_, i) => <line key={i} transform={`rotate(${i * 30 + t * 12})`} x1={0} y1={-96} x2={0} y2={-130} stroke="#ffd43b" strokeWidth={12} strokeLinecap="round" />)}
      </g>
      {[[700, 380, 1], [1700, 260, 0.9], [2500, 420, 1.1]].map(([x, y, e], i) => (
        <g key={i} transform={`translate(${x + t * 10},${y}) scale(${e})`}>
          <ellipse cx={0} cy={0} rx={90} ry={34} fill="white" />
          <ellipse cx={-50} cy={-14} rx={50} ry={34} fill="white" />
          <ellipse cx={30} cy={-28} rx={58} ry={42} fill="white" />
        </g>
      ))}
      {/* colinas al fondo */}
      <path d={`M-400,${G} Q100,${G - 260} 600,${G - 80} Q1100,${G - 300} 1600,${G - 90} Q2100,${G - 280} 3200,${G - 60} L3200,${G} Z`} fill="#a9d18e" />
      <rect x={-400} y={G} width={3600} height={1200} fill="url(#suelo)" />
      <Arbol x={-180} acacia /><Arbol x={820} e={0.9} acacia /><Arbol x={1560} e={0.95} /><Arbol x={2500} />
      <Taller />
      <Estudio />
      {/* primer plano: camino y flores */}
      <rect x={-400} y={G + 300} width={3600} height={700} fill="#d8c3a0" />
      {Array.from({ length: 40 }, (_, i) => <rect key={i} x={-400 + i * 95} y={G + 330 + (i % 2) * 40} width={70} height={26} rx={10} fill="#c4ab84" />)}
      {[-250, 250, 750, 1650, 2150, 2650].map((x, i) => (
        <g key={i} transform={`translate(${x},${G + 300})`}>
          <rect x={-140} y={-64} width={280} height={68} rx={34} fill="#3f8a47" stroke={TINTA} strokeWidth={4} />
          {[-100, -50, 0, 50, 100].map((fx, j) => <circle key={j} cx={fx} cy={-56 + (j % 2) * 10} r={10} fill={["#ff6b6b", "#ffd43b", "#f783ac"][j % 3]} stroke={TINTA} strokeWidth={2} />)}
        </g>
      ))}
      <Impresora3D x={PX} y={G - 20} escala={0.9} desde={24.9} hasta={27.2} pieza="#ff922b" forma="cubo" />
      {/* personajes */}
      <Personaje x={xRich} y={G + 60} tipo="obrero" mira={1} andando={t > 14.4 && t < 15.4}
        brazo={t > 4.6 && t < 6.2 ? "arriba" : t > 15.6 && t < 18.6 ? "señalar" : "abajo"}
        boca={t > 6.2 && t < 8.2 ? "o" : t > 15.6 && t < 18.6 ? "hablando" : "cerrada"} escala={1.1} />
      <Personaje x={IX + 80} y={G + 60} tipo="ingeniero" mira={-1} brazo={t > 9.2 && t < 13.8 ? "señalar" : t > 15.6 && t < 18.6 ? "señalar" : "abajo"}
        boca={t > 9.2 && t < 13.8 ? "hablando" : t > 15.6 && t < 18.6 ? "hablando" : "sonrisa"} escala={1.1} />
      {t > 19.0 && <Nino x={xLiam} y={G + 70} andando={t < 20.6} conMano={t > 28.6} saluda={t > 28.6 && t < 32.5} sonrie={t > 20.6} />}
      <Manos />
      <Correos />
      <TarjetaCables />
      <Archivos />
      <Globo />
      <Rotulos />
    </g>
  );
};

const Rotulos: React.FC = () => (
  <g>
    <Etiqueta x={1200} y={G + 200} texto="¿IMPRESA EN 3D?" desde={1.2} hasta={4.2} color="#ff8fab" tam={62} />
    <Etiqueta x={RX + 40} y={G + 200} texto="2011 · SUDÁFRICA" sub="Richard, carpintero" desde={4.8} hasta={8.2} tam={54} />
    <Bocadillo x={RX + 240} y={G - 560} texto="¡Ay, mis dedos!" desde={6.2} hasta={8.2} cola={-1} />
    <Etiqueta x={IX - 60} y={G + 200} texto="ESTADOS UNIDOS" sub="Ivan Owen, efectos especiales" desde={8.8} hasta={13.9} tam={52} />
    <Etiqueta x={IX - 160} y={G - 560} texto="MANO MECÁNICA" desde={10.6} hasta={13.9} hacia={[IX - 160, G - 380]} color="#8ce99a" tam={48} />
    <Etiqueta x={1200} y={G + 230} texto="POR INTERNET" sub="de un lado al otro del mundo" desde={14.8} hasta={18.6} color="#a5d8ff" tam={60} />
    <Etiqueta x={1250} y={G + 200} texto="2012 · LIAM, 5 AÑOS" sub="nació sin dedos en una mano" desde={20.0} hasta={24.2} color="#ffd43b" tam={52} />
    <Etiqueta x={PX} y={G + 200} texto="IMPRESA EN 3D" desde={25.2} hasta={29.2} color="#ffd43b" tam={60} />
    <Etiqueta x={PX + 330} y={G - 800} texto="¿crece? otra más grande" desde={28.4} hasta={29.3} color="#8ce99a" tam={44} />
    <Etiqueta x={1200} y={G + 230} texto="DISEÑO GRATIS" sub="para que cualquiera lo imprima" desde={30.0} hasta={32.6} color="#8ce99a" tam={66} />
    <Etiqueta x={1200} y={G + 230} texto="MILES DE VOLUNTARIOS" sub="manos impresas para niños" desde={33.8} tam={66} />
  </g>
);

export const mano_impresa: DefVideo = {
  id: "mano_impresa",
  D: [0, 4.3, 8.3, 14.2, 18.8, 24.4, 29.4, 32.7, 36.7],
  destacar: ["mano", "niño", "2011", "Richard", "carpintero", "dedos", "Ivan", "Owen", "mecánica", "internet", "cables", "muñeca", "2012", "Liam", "cinco", "imprimieron", "grande", "gratis", "miles", "voluntarios", "manos"],
  fondo: (t) => {
    const n = interpolate(t, [32.6, 33.6], [0, 1], clamp);
    return `linear-gradient(rgb(${Math.round(130 - 60 * n)},${Math.round(200 - 80 * n)},${Math.round(245 - 40 * n)}), #fdf0d5 72%)`;
  },
  camara,
  Mundo,
  defs: (
    <linearGradient id="suelo" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#8fcf6a" /><stop offset="1" stopColor="#5aa548" />
    </linearGradient>
  ),
  sonidos: [
    [0, "whoosh"], [0.3, "pop"], [1.2, "pop"], [4.3, "whoosh"], [4.8, "pop"], [5.0, "golpe", 0.5], [6.2, "pop"],
    [8.3, "whoosh"], [8.8, "pop"], [9.6, "pop"], [10.6, "ding"], [14.2, "whoosh"], [14.8, "pop"], [15.4, "pop"], [16.4, "tic", 0.5], [17.6, "tic", 0.5],
    [18.8, "whoosh"], [20.0, "pop"], [24.4, "whoosh"], [25.2, "pop"], [27.3, "ding"], [28.3, "pop"], [28.4, "pop"],
    [29.4, "whoosh"], [29.6, "pop"], [30.0, "pop"], [30.4, "whoosh", 0.4], [32.7, "whoosh"], [32.8, "pop"], [33.8, "ding"],
  ],
  pasos: [[14.4, 15.4], [19.0, 20.6]],
};
