import React from "react";
import { interpolate, Easing } from "remotion";
import { Etiqueta, Personaje, Impresora3D, Bobina, tramos, useT, usePop } from "../lib";
import { DefVideo } from "../marco";

// Frases (diseño): 0 gancho (la taza) · 3.6 1983, Chuck Hull · 8.2 luz UV endurece barniz · 12.2 idea: capas
// 16.0 baño de resina, la taza crece · 21.0 estereolitografía, patente 1986 · 25.0 formato STL
// 29.8 hoy: tu impresora, capa a capa · 35.5 final
const G = 1400;
const MX = 380; // mesa con barniz y lámpara UV
const VX = 1250; // cuba de resina
const PX = 1900; // ordenador (STL)
const IX = 2360; // impresora de hoy
const TINTA = "#2b2233";
const UV = "#b197fc";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const crecer = (t: number) => interpolate(t, [16.9, 20.6], [0, 1], clamp);
const lampara = (t: number) => interpolate(t, [8.9, 9.2, 12.0, 12.3], [0, 1, 1, 0], clamp);

const camara = (t: number) => {
  const x = tramos(t, [[0, VX], [3.0, VX], [3.8, 1000], [7.8, 1000], [8.6, 480], [11.8, 480], [12.6, 820], [15.6, 820], [16.4, VX], [20.6, VX], [21.4, 1280], [24.6, 1280], [25.4, 1820], [29.4, 1820], [30.2, 2330], [34.4, 2330], [35.6, 1350]]);
  const s = tramos(t, [[0, 0.95], [3.0, 0.98], [3.8, 0.62], [7.8, 0.64], [8.6, 1.0], [11.8, 1.02], [12.6, 0.9], [15.6, 0.9], [16.4, 1.0], [20.6, 1.03], [21.4, 0.8], [24.6, 0.82], [25.4, 1.0], [29.4, 1.0], [30.2, 0.95], [34.4, 0.97], [35.6, 0.6]]);
  const sc = Math.min(s * 1.28, 1.45);
  return { x, s: sc, y: G - (1390 - 960) / sc };
};

/** Perfil de la taza: semiancho según la altura (0 = fondo). */
const anchoTaza = (yy: number) => 48 + 18 * (yy / 170);

/** Taza impresa capa a capa (con asa), origen en el centro del fondo. */
const Taza: React.FC<{ k: number; color?: string }> = ({ k, color = "#343a40" }) => {
  const alto = 170 * k;
  const capas: React.ReactNode[] = [];
  for (let yy = 0; yy < alto; yy += 10) {
    const w = anchoTaza(yy);
    capas.push(<rect key={`c${yy}`} x={-w} y={-yy - 10} width={w * 2} height={9.5} rx={3} fill={color} stroke={TINTA} strokeWidth={1.5} />);
    if (yy >= 40 && yy <= 130) {
      if (yy < 55 || yy > 115) capas.push(<rect key={`a${yy}`} x={w - 2} y={-yy - 10} width={40} height={9.5} rx={3} fill={color} stroke={TINTA} strokeWidth={1.5} />);
      else {
        capas.push(<rect key={`b${yy}`} x={w - 2} y={-yy - 10} width={10} height={9.5} fill={color} />);
        capas.push(<rect key={`d${yy}`} x={w + 28} y={-yy - 10} width={10} height={9.5} rx={3} fill={color} stroke={TINTA} strokeWidth={1.5} />);
      }
    }
  }
  return <g>{capas}</g>;
};

/** Silueta discontinua de la taza (antes de imprimirla). */
const Fantasma: React.FC = () => {
  const t = useT();
  const a = interpolate(t, [0.3, 0.8, 15.6, 16.4], [0, 1, 1, 0], clamp);
  if (a <= 0) return null;
  return (
    <g opacity={a} transform={`translate(${VX},${G - 215})`}>
      <path d="M-48,0 L-66,-170 L66,-170 L48,0 Z M64,-40 q44,0 44,-45 q0,-45 -44,-45" fill="rgba(255,255,255,0.25)" stroke="white" strokeWidth={6} strokeDasharray="14 10" />
      <text x={0} y={-62} textAnchor="middle" fontFamily="Rotulo" fontSize={90} fill="white" stroke={TINTA} strokeWidth={3}>?</text>
    </g>
  );
};

const Taller: React.FC = () => (
  <g>
    {/* pared */}
    <rect x={-500} y={-600} width={3700} height={G + 600} fill="url(#pared)" />
    {Array.from({ length: 26 }, (_, i) => <rect key={i} x={-500 + i * 145} y={G - 120} width={6} height={120} fill="rgba(90,60,30,0.12)" />)}
    <rect x={-500} y={G - 130} width={3700} height={22} fill="#b08453" stroke={TINTA} strokeWidth={4} />
    {/* ventana */}
    <g transform={`translate(-80,${G - 980})`}>
      <rect x={-170} y={-150} width={340} height={300} rx={10} fill="#a5d8ff" stroke={TINTA} strokeWidth={8} />
      <path d="M0,-150 L0,150 M-170,0 L170,0" stroke={TINTA} strokeWidth={8} />
      <path d="M-150,130 L-60,40 L10,110 L80,60 L150,130 Z" fill="#8fcf6a" opacity={0.8} />
    </g>
    {/* lámparas de techo */}
    {[600, 1500, 2350].map((x, i) => (
      <g key={i} transform={`translate(${x},${G - 1250})`}>
        <line x1={0} y1={-400} x2={0} y2={0} stroke={TINTA} strokeWidth={5} />
        <path d="M-70,50 L-30,0 L30,0 L70,50 Z" fill="#495057" stroke={TINTA} strokeWidth={5} />
        <ellipse cx={0} cy={54} rx={34} ry={12} fill="#fff3bf" />
      </g>
    ))}
    {/* estantería con botes */}
    <g transform={`translate(1650,${G - 900})`}>
      {[0, 150].map((dy) => <rect key={dy} x={-220} y={dy} width={440} height={18} fill="#9c6b45" stroke={TINTA} strokeWidth={4} />)}
      {[-170, -90, 0, 90, 170].map((x, i) => (
        <g key={i} transform={`translate(${x},0)`}>
          <rect x={-28} y={-80} width={56} height={80} rx={8} fill={["#ffd43b", "#b197fc", "#ffa94d", "#8ce99a", "#74c0fc"][i]} stroke={TINTA} strokeWidth={4} />
          <rect x={-32} y={-92} width={64} height={16} rx={4} fill="#495057" stroke={TINTA} strokeWidth={3} />
        </g>
      ))}
      {[-150, -50, 60, 160].map((x, i) => <rect key={`l${i}`} x={x - 22} y={150 - 110 + (i % 2) * 20} width={44} height={110 - (i % 2) * 20} fill={["#e03131", "#1c7ed6", "#2b8a3e", "#f08c00"][i]} stroke={TINTA} strokeWidth={4} />)}
    </g>
    {/* suelo de madera */}
    <rect x={-500} y={G - 10} width={3700} height={420} fill="#c99a66" />
    {Array.from({ length: 6 }, (_, f) => <rect key={f} x={-500} y={G + 20 + f * 60} width={3700} height={4} fill="rgba(80,50,20,0.25)" />)}
    {Array.from({ length: 48 }, (_, i) => <rect key={`v${i}`} x={-500 + (i % 16) * 240 + Math.floor(i / 16) * 80} y={G + 24 + Math.floor(i / 16) * 120} width={4} height={56} fill="rgba(80,50,20,0.25)" />)}
    {/* primer plano: banco de trabajo */}
    <rect x={-500} y={G + 330} width={3700} height={800} fill="#8a5a36" />
    <rect x={-500} y={G + 330} width={3700} height={36} fill="#a87347" stroke={TINTA} strokeWidth={5} />
    {Array.from({ length: 14 }, (_, i) => (
      <g key={`h${i}`} transform={`translate(${-380 + i * 260},${G + 330})`}>
        {i % 3 === 0 && <g><rect x={-60} y={-22} width={90} height={22} rx={6} fill="#e03131" stroke={TINTA} strokeWidth={4} /><rect x={30} y={-14} width={70} height={8} fill="#adb5bd" stroke={TINTA} strokeWidth={3} /></g>}
        {i % 3 === 1 && <g><rect x={-10} y={-60} width={14} height={60} fill="#ffd43b" stroke={TINTA} strokeWidth={4} /><circle cx={-3} cy={-66} r={10} fill="#495057" stroke={TINTA} strokeWidth={3} /></g>}
        {i % 3 === 2 && <circle cx={0} cy={-18} r={18} fill="#adb5bd" stroke={TINTA} strokeWidth={4} />}
      </g>
    ))}
  </g>
);

/** Calendario de pared: 1983. */
const Calendario: React.FC = () => {
  const p = usePop(4.0);
  const t = useT();
  if (t < 4.0) return null;
  return (
    <g transform={`translate(1000,${G - 640}) scale(${p}) rotate(${(1 - p) * 10})`}>
      <rect x={-130} y={-150} width={260} height={300} rx={14} fill="white" stroke={TINTA} strokeWidth={6} />
      <rect x={-130} y={-150} width={260} height={84} rx={14} fill="#e03131" stroke={TINTA} strokeWidth={6} />
      {[-70, 0, 70].map((x) => <circle key={x} cx={x} cy={-150} r={10} fill={TINTA} />)}
      <text x={0} y={-90} textAnchor="middle" fontFamily="Rotulo" fontSize={44} fill="white">AÑO</text>
      <text x={0} y={40} textAnchor="middle" fontFamily="Rotulo" fontSize={96} fill={TINTA}>1983</text>
      {Array.from({ length: 10 }, (_, i) => <rect key={i} x={-100 + (i % 5) * 42} y={78 + Math.floor(i / 5) * 30} width={26} height={18} rx={3} fill="#dee2e6" />)}
    </g>
  );
};

/** Mesa barnizada con lámpara ultravioleta. */
const MesaBarniz: React.FC = () => {
  const t = useT();
  const l = lampara(t);
  const brillo = interpolate(t, [9.4, 11.0], [0, 1], clamp);
  return (
    <g transform={`translate(${MX},${G})`}>
      {/* patas */}
      <rect x={-200} y={-250} width={26} height={250} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
      <rect x={174} y={-250} width={26} height={250} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
      {/* tablero con barniz */}
      <rect x={-230} y={-280} width={460} height={40} rx={8} fill="#b07d52" stroke={TINTA} strokeWidth={5} />
      <rect x={-224} y={-282} width={448} height={10} rx={5} fill={brillo > 0 ? `rgba(255,255,255,${0.25 + 0.55 * brillo})` : "rgba(255,236,180,0.6)"} />
      {brillo > 0.5 && [-140, 20, 150].map((x, i) => (
        <path key={i} d={`M${x},-300 l8,-18 l8,18 l18,8 l-18,8 l-8,18 l-8,-18 l-18,-8 Z`} fill="white" stroke={TINTA} strokeWidth={2} opacity={(brillo - 0.5) * 2 * (0.6 + 0.4 * Math.sin(t * 6 + i))} />
      ))}
      {/* brocha y bote */}
      <rect x={130} y={-340} width={60} height={58} rx={6} fill="#f08c00" stroke={TINTA} strokeWidth={4} />
      <rect x={124} y={-350} width={72} height={14} rx={4} fill="#495057" stroke={TINTA} strokeWidth={3} />
      {/* lámpara UV en brazo */}
      <rect x={-205} y={-640} width={18} height={360} fill="#495057" stroke={TINTA} strokeWidth={4} />
      <rect x={-205} y={-650} width={250} height={18} fill="#495057" stroke={TINTA} strokeWidth={4} />
      {l > 0 && <path d="M-30,-600 L60,-600 L200,-282 L-170,-282 Z" fill={UV} opacity={0.35 * l} />}
      <rect x={-50} y={-640} width={130} height={46} rx={10} fill="#5f3dc4" stroke={TINTA} strokeWidth={5} />
      <rect x={-36} y={-602} width={102} height={12} rx={5} fill={l > 0 ? "#e5dbff" : "#868e96"} />
    </g>
  );
};

/** Tarjeta de la idea: capas que se apilan. */
const Idea: React.FC = () => {
  const t = useT();
  const p = usePop(12.8);
  const sal = interpolate(t, [15.8, 16.1], [1, 0], clamp);
  if (t < 12.8 || sal <= 0) return null;
  const n = Math.floor(interpolate(t, [13.3, 15.3], [0, 7], clamp));
  return (
    <g transform={`translate(1030,${G - 560}) scale(${p})`} opacity={sal}>
      <rect x={-180} y={-150} width={360} height={300} rx={28} fill="white" stroke={TINTA} strokeWidth={6} />
      <text x={0} y={-96} textAnchor="middle" fontFamily="Rotulo" fontSize={40} fill={TINTA}>capa + capa + capa…</text>
      {Array.from({ length: n }, (_, i) => {
        const w = 60 + i * 6;
        return <rect key={i} x={-w} y={110 - (i + 1) * 26} width={w * 2} height={22} rx={6} fill={["#ffd43b", "#ffa94d", "#b197fc"][i % 3]} stroke={TINTA} strokeWidth={4} />;
      })}
    </g>
  );
};

/** Cuba de resina con proyector UV: la taza crece capa a capa. */
const Cuba: React.FC = () => {
  const t = useT();
  const k = crecer(t);
  const haz = interpolate(t, [16.6, 16.9, 20.6, 20.9], [0, 1, 1, 0], clamp);
  const topY = -215 - 170 * k;
  const xHaz = Math.sin(t * 9) * anchoTaza(170 * k) * 0.9;
  return (
    <g transform={`translate(${VX},${G})`}>
      {/* mesa soporte */}
      <rect x={-220} y={-200} width={440} height={30} rx={6} fill="#868e96" stroke={TINTA} strokeWidth={5} />
      <rect x={-200} y={-170} width={24} height={170} fill="#495057" stroke={TINTA} strokeWidth={4} />
      <rect x={176} y={-170} width={24} height={170} fill="#495057" stroke={TINTA} strokeWidth={4} />
      {/* brazo del proyector */}
      <rect x={200} y={-660} width={22} height={460} fill="#495057" stroke={TINTA} strokeWidth={4} />
      <rect x={-40} y={-668} width={262} height={20} fill="#495057" stroke={TINTA} strokeWidth={4} />
      {/* resina */}
      <rect x={-170} y={-470} width={340} height={268} fill="#ffd43b" opacity={0.45} />
      <rect x={-170} y={-474} width={340} height={10} fill="#fab005" opacity={0.7} />
      {/* taza */}
      <g transform="translate(0,-205)"><Taza k={t < 16.9 ? 0 : k} /></g>
      {/* haz UV */}
      {haz > 0 && k < 1 && (
        <g opacity={haz}>
          <path d={`M-20,-610 L20,-610 L${xHaz + 6},${topY} L${xHaz - 6},${topY} Z`} fill={UV} opacity={0.75} />
          <circle cx={xHaz} cy={topY} r={14 + Math.sin(t * 20) * 4} fill="#e5dbff" stroke={UV} strokeWidth={4} />
        </g>
      )}
      {/* cristal */}
      <rect x={-175} y={-500} width={350} height={300} rx={10} fill="rgba(200,235,255,0.25)" stroke={TINTA} strokeWidth={6} />
      <path d="M-150,-480 L-150,-260" stroke="white" strokeWidth={8} strokeLinecap="round" opacity={0.7} />
      {/* proyector */}
      <rect x={-70} y={-660} width={140} height={56} rx={12} fill="#5f3dc4" stroke={TINTA} strokeWidth={5} />
      <circle cx={0} cy={-612} r={14} fill={haz > 0 && k < 1 ? "#e5dbff" : "#868e96"} stroke={TINTA} strokeWidth={4} />
    </g>
  );
};

/** Documento de patente que cae sobre la escena. */
const Patente: React.FC = () => {
  const t = useT();
  const p = usePop(21.5);
  const sello = usePop(23.0);
  const sal = interpolate(t, [24.7, 25.0], [1, 0], clamp);
  if (t < 21.5 || sal <= 0) return null;
  return (
    <g transform={`translate(1480,${G - 520}) scale(${p}) rotate(${4 - (1 - p) * 20})`} opacity={sal}>
      <rect x={-170} y={-230} width={340} height={440} rx={12} fill="#fff9db" stroke={TINTA} strokeWidth={6} />
      <text x={0} y={-160} textAnchor="middle" fontFamily="Rotulo" fontSize={58} fill={TINTA}>PATENTE</text>
      <text x={0} y={-100} textAnchor="middle" fontFamily="Sans800" fontSize={36} fill="#5f3dc4">1986</text>
      {Array.from({ length: 6 }, (_, i) => <rect key={i} x={-130} y={-60 + i * 34} width={i % 2 ? 200 : 260} height={12} rx={6} fill="#ced4da" />)}
      {t > 23.0 && (
        <g transform={`translate(90,150) scale(${sello}) rotate(-14)`}>
          <circle r={58} fill="none" stroke="#e03131" strokeWidth={8} />
          <text x={0} y={12} textAnchor="middle" fontFamily="Rotulo" fontSize={34} fill="#e03131">OK</text>
        </g>
      )}
    </g>
  );
};

/** Ordenador de hoy con la taza en STL (malla de triángulos). */
const Ordenador: React.FC = () => {
  const t = useT();
  const p = usePop(25.2);
  if (t < 25.2) return null;
  const giro = Math.sin((t - 25.2) * 1.5) * 0.25;
  // malla de la taza: anillos de vértices proyectados
  const filas = [0, 1, 2, 3].map((f) => {
    const y = 50 - f * 36;
    const r = 34 + f * 5;
    return Array.from({ length: 6 }, (_, i) => {
      const a = giro + (i / 6) * Math.PI;
      return [Math.cos(a) * r, y + Math.sin(a) * 8] as [number, number];
    });
  });
  const lineas: React.ReactNode[] = [];
  filas.forEach((fila, f) => {
    fila.forEach((v, i) => {
      if (i < fila.length - 1) lineas.push(<line key={`h${f}${i}`} x1={v[0]} y1={v[1]} x2={fila[i + 1][0]} y2={fila[i + 1][1]} />);
      if (f < filas.length - 1) {
        lineas.push(<line key={`v${f}${i}`} x1={v[0]} y1={v[1]} x2={filas[f + 1][i][0]} y2={filas[f + 1][i][1]} />);
        if (i < fila.length - 1) lineas.push(<line key={`d${f}${i}`} x1={v[0]} y1={v[1]} x2={filas[f + 1][i + 1][0]} y2={filas[f + 1][i + 1][1]} />);
      }
    });
  });
  return (
    <g transform={`translate(${PX},${G}) scale(${p})`}>
      <rect x={-180} y={-210} width={360} height={30} rx={6} fill="#b07d52" stroke={TINTA} strokeWidth={5} />
      <rect x={-160} y={-180} width={22} height={180} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
      <rect x={138} y={-180} width={22} height={180} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
      <rect x={-20} y={-270} width={40} height={60} fill="#495057" stroke={TINTA} strokeWidth={4} />
      <rect x={-170} y={-520} width={340} height={260} rx={16} fill="#343a40" stroke={TINTA} strokeWidth={6} />
      <rect x={-150} y={-500} width={300} height={220} rx={8} fill="#1b2b44" />
      <g transform="translate(0,-385)" stroke="#69db7c" strokeWidth={3}>{lineas}</g>
      <text x={0} y={-296} textAnchor="middle" fontFamily="Sans800" fontSize={26} fill="#a5d8ff">taza.stl</text>
    </g>
  );
};

/** Mesa de hoy con impresora 3D y bobina. */
const Escritorio: React.FC = () => {
  const t = useT();
  const p = usePop(29.6);
  if (t < 29.6) return null;
  return (
    <g>
      <g transform={`translate(${IX + 40},${G}) scale(1,${p})`}>
        <rect x={-300} y={-200} width={600} height={30} rx={6} fill="#b07d52" stroke={TINTA} strokeWidth={5} />
        <rect x={-280} y={-170} width={22} height={170} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
        <rect x={258} y={-170} width={22} height={170} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
        <rect x={238} y={-430} width={14} height={230} fill="#495057" stroke={TINTA} strokeWidth={3} />
      </g>
      <Impresora3D x={IX} y={G - 260} escala={0.78} desde={30.4} hasta={34.6} forma="jarron" pieza="#ffa94d" />
      <Bobina x={IX + 285} y={G - 430} escala={0.5} desde={30.0} color="#ffa94d" etiqueta="PLA" girar />
    </g>
  );
};

const Mundo: React.FC = () => {
  const t = useT();
  const xHull = tramos(t, [[0, 960], [8.2, 960], [9.2, 650], [16.0, 650], [17.0, 1000], [25.2, 1000], [26.4, 1620], [29.9, 1620], [31.0, 2010]]);
  const andando = (t > 8.2 && t < 9.2) || (t > 16.0 && t < 17.0) || (t > 25.2 && t < 26.4) || (t > 29.9 && t < 31.0);
  const mira: 1 | -1 = t > 8.2 && t < 16.0 ? -1 : 1;
  const brazo = t > 9.4 && t < 11.8 ? "señalar" : t > 12.6 && t < 15.6 ? "arriba" : t > 17.4 && t < 20.8 ? "señalar" : t > 26.6 && t < 29.4 ? "señalar" : "abajo";
  const boca = t > 12.4 && t < 15.6 ? "o" : t > 20.6 && t < 21.6 ? "sonrisa" : t > 31.2 ? "sonrisa" : t > 17 && t < 20.6 ? "o" : "cerrada";
  return (
    <g>
      <Taller />
      <Calendario />
      <MesaBarniz />
      <Cuba />
      <Fantasma />
      <Ordenador />
      <Escritorio />
      <Personaje x={xHull} y={G + 40} tipo="ingeniero" mira={mira} andando={andando} brazo={brazo} boca={boca} escala={1.15} />
      <Idea />
      <Patente />
      <Rotulos />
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

const Rotulos: React.FC = () => (
  <g>
    <Etiqueta x={VX} y={G + 200} texto="LA PRIMERA PIEZA 3D" desde={0.8} hasta={3.4} hacia={[VX, G - 300]} tam={52} />
    <Etiqueta x={960} y={G + 210} texto="CHUCK HULL" sub="ingeniero · EE. UU." desde={4.8} hasta={8.0} tam={60} />
    <Etiqueta x={MX + 80} y={G + 200} texto="LUZ ULTRAVIOLETA" sub="endurece el barniz" desde={9.4} hasta={12.0} color="#d0bfff" tam={50} />
    <Bocadillo x={560} y={G - 430} texto="¿Y si…?" desde={12.6} hasta={15.8} cola={1} />
    <Etiqueta x={VX} y={G + 200} texto="RESINA LÍQUIDA" sub="+ luz UV, capa a capa" desde={17.2} hasta={20.8} color="#ffd43b" tam={52} />
    <Etiqueta x={1280} y={G + 210} texto="ESTEREOLITOGRAFÍA" desde={21.8} hasta={24.8} color="#d0bfff" tam={50} />
    <Etiqueta x={PX - 60} y={G + 200} texto="FORMATO .STL" sub="lo abre tu laminador" desde={26.0} hasta={29.4} color="#8ce99a" tam={56} />
    <Etiqueta x={IX - 40} y={G + 200} texto="CAPA A CAPA" sub="desde 1983" desde={31.6} hasta={35.2} color="#ffd43b" tam={60} />
  </g>
);

export const primera_impresion_3d: DefVideo = {
  id: "primera_impresion_3d",
  D: [0, 3.6, 8.2, 12.2, 16.0, 21.0, 25.0, 29.8, 35.5],
  destacar: ["taza", "1983", "Chuck", "Hull", "ultravioleta", "capas", "resina", "estereolitografía", "1986", "STL", "laminador", "filamento", "capa"],
  fondo: () => "linear-gradient(#f3e3c3, #e8d2a8 72%)",
  camara,
  Mundo,
  defs: (
    <linearGradient id="pared" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#efe0c2" /><stop offset="1" stopColor="#e2cba2" />
    </linearGradient>
  ),
  sonidos: [
    [0, "whoosh"], [0.8, "pop"], [3.6, "whoosh"], [4.0, "pop"], [4.8, "pop"],
    [8.2, "whoosh"], [8.9, "tic"], [9.4, "pop"], [10.6, "ding"],
    [12.2, "whoosh"], [12.6, "pop"], [12.8, "pop"], [13.6, "tic", 0.5], [14.2, "tic", 0.5], [14.8, "tic", 0.5],
    [16.0, "whoosh"], [16.9, "tic"], [17.2, "pop"], [20.6, "ding"],
    [21.0, "whoosh"], [21.5, "golpe"], [21.8, "pop"], [23.0, "golpe", 0.6],
    [25.0, "whoosh"], [25.2, "pop"], [26.0, "pop"],
    [29.8, "whoosh"], [29.6, "pop", 0.5], [30.0, "pop"], [31.6, "pop"], [34.6, "ding"],
  ],
  pasos: [[8.2, 9.2], [16.0, 17.0], [25.2, 26.4], [29.9, 31.0]],
};
