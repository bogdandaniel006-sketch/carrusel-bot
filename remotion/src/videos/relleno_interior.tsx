import React from "react";
import { interpolate, Easing, spring } from "remotion";
import { Etiqueta, Personaje, Bobina, Impresora3D, tramos, useT, usePop, FPS } from "../lib";
import { DefVideo } from "../marco";

// Frases (diseño): 0 gancho (piezas huecas) · 3.6 paredes y tapas macizas · 8 malla 15-20 % · 12.5 rejilla/giroide/panal
// 17.5 la resistencia la dan las paredes · 21.5 ahorro · 25.5 PLA SILBERG · 30.5 pedidos en 72 h · 34.5 cierre
const G = 1400;
const PX = 480; // impresora
const CX = 1300; // pieza en corte (gigante)
const CY = G - 140; // base de la pieza en corte
const BX = 2020; // estantería / tarjeta
const TINTA = "#2b2233";
const NARANJA = "#ff922b";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const camara = (t: number) => {
  const x = tramos(t, [[0, PX + 60], [3.2, PX + 60], [4.2, CX], [7.8, CX], [8.6, CX], [17.2, CX], [17.9, CX], [21.2, CX], [22.0, BX - 40], [25.2, BX - 40], [26.0, BX], [30.2, BX], [31.4, 1400]]);
  const s = tramos(t, [[0, 0.8], [3.2, 0.9], [4.2, 0.8], [7.8, 0.82], [8.6, 0.98], [17.2, 1.0], [17.9, 0.8], [21.2, 0.8], [22.0, 0.78], [25.2, 0.8], [26.0, 0.8], [30.2, 0.82], [31.4, 0.52], [34.5, 0.55]]);
  const sc = Math.min(s * 1.28, 1.45);
  return { x, s: sc, y: G - (1390 - 960) / sc };
};

// ---------- pieza gigante en corte ----------
const L = 460; // lado
const PARED = 36;
const TAPA = 50;

/** Rejilla a 45°. */
const Rejilla: React.FC = () => {
  const l: React.ReactNode[] = [];
  for (let i = -10; i <= 10; i++) {
    const o = i * 70;
    l.push(<line key={`a${i}`} x1={o - 500} y1={0} x2={o} y2={-500} stroke={NARANJA} strokeWidth={9} />);
    l.push(<line key={`b${i}`} x1={o} y1={0} x2={o + 500} y2={-500} stroke={NARANJA} strokeWidth={9} />);
  }
  return <>{l}</>;
};

/** Giroide visto en corte: ondas que se alternan. */
const Giroide: React.FC = () => {
  const l: React.ReactNode[] = [];
  for (let f = 0; f < 9; f++) {
    const y = -30 - f * 50;
    const fase = f % 2 ? 35 : -35;
    let d = `M-260,${y}`;
    for (let x = -260; x < 260; x += 70) d += ` q35,${fase} 70,0`;
    l.push(<path key={f} d={d} fill="none" stroke={NARANJA} strokeWidth={9} />);
  }
  return <>{l}</>;
};

/** Panal de abejas (hexágonos). */
const Panal: React.FC = () => {
  const r = 42;
  const h = Math.sqrt(3) * r;
  const hex = (cx: number, cy: number) =>
    Array.from({ length: 6 }, (_, i) => {
      const a = (Math.PI / 3) * i;
      return `${i ? "L" : "M"}${cx + r * Math.cos(a)},${cy + r * Math.sin(a)}`;
    }).join(" ") + " Z";
  const l: React.ReactNode[] = [];
  for (let c = -5; c <= 5; c++) {
    for (let f = 0; f < 6; f++) {
      const cx = c * r * 1.5;
      const cy = -f * h - (c % 2 ? h / 2 : 0);
      l.push(<path key={`${c}-${f}`} d={hex(cx, cy)} fill="none" stroke={NARANJA} strokeWidth={8} />);
    }
  }
  return <>{l}</>;
};

const PiezaCorte: React.FC = () => {
  const t = useT();
  const p = usePop(3.8);
  if (t < 3.8) return null;
  const paredes = spring({ frame: Math.round((t - 4.4) * FPS), fps: FPS, config: { damping: 13 } });
  const tapas = spring({ frame: Math.round((t - 6.2) * FPS), fps: FPS, config: { damping: 13 } });
  const relleno = interpolate(t, [8.8, 9.3], [0, 1], clamp);
  const aRej = relleno * interpolate(t, [14.0, 14.4], [1, 0], clamp);
  const aGir = interpolate(t, [14.0, 14.4, 15.7, 16.1], [0, 1, 1, 0], clamp);
  const aPan = interpolate(t, [15.7, 16.1], [0, 1], clamp);
  // brillo de las paredes cuando se habla de la resistencia
  const brillo = interpolate(t, [18.6, 19.0, 21.0, 21.4], [0, 1, 1, 0], clamp) * (0.6 + 0.4 * Math.sin(t * 9));
  // golpe de la pesa: pequeño aplastamiento
  const aplasta = t > 18.5 && t < 19.1 ? 1 - 0.04 * Math.sin(((t - 18.5) / 0.6) * Math.PI) : 1;
  const iy = -L + TAPA, ih = L - 2 * TAPA, ix = -L / 2 + PARED, iw = L - 2 * PARED;
  return (
    <g transform={`translate(${CX},${CY}) scale(${p},${p * aplasta})`}>
      <ellipse cx={0} cy={10} rx={280} ry={20} fill="rgba(40,30,20,0.22)" />
      {/* hueco interior */}
      <rect x={-L / 2} y={-L} width={L} height={L} fill="#fff4e6" stroke={TINTA} strokeWidth={6} strokeDasharray="14 10" />
      <clipPath id="relleno-interior">
        <rect x={ix} y={iy} width={iw} height={ih} />
      </clipPath>
      <g clipPath="url(#relleno-interior)">
        {aRej > 0 && <g opacity={aRej}><Rejilla /></g>}
        {aGir > 0 && <g opacity={aGir} transform={`translate(0,${-L + TAPA + ih})`}><Giroide /></g>}
        {aPan > 0 && <g opacity={aPan} transform={`translate(0,${-TAPA + 10})`}><Panal /></g>}
      </g>
      {/* paredes */}
      {paredes > 0.02 && (
        <g opacity={Math.min(1, paredes * 2)} transform={`translate(0,${(1 - paredes) * -120})`}>
          <rect x={-L / 2} y={-L} width={PARED} height={L} fill={NARANJA} stroke={TINTA} strokeWidth={5} />
          <rect x={L / 2 - PARED} y={-L} width={PARED} height={L} fill={NARANJA} stroke={TINTA} strokeWidth={5} />
          {brillo > 0 && (
            <g opacity={brillo}>
              <rect x={-L / 2 - 10} y={-L - 10} width={PARED + 20} height={L + 20} rx={10} fill="none" stroke="#ffd43b" strokeWidth={12} />
              <rect x={L / 2 - PARED - 10} y={-L - 10} width={PARED + 20} height={L + 20} rx={10} fill="none" stroke="#ffd43b" strokeWidth={12} />
            </g>
          )}
        </g>
      )}
      {/* tapas (capas de arriba y de abajo) */}
      {tapas > 0.02 && (
        <g opacity={Math.min(1, tapas * 2)}>
          <g transform={`translate(0,${(1 - tapas) * -120})`}>
            <rect x={-L / 2} y={-L} width={L} height={TAPA} fill="#ffa94d" stroke={TINTA} strokeWidth={5} />
            {[1, 2, 3].map((i) => <line key={i} x1={-L / 2} y1={-L + i * (TAPA / 4)} x2={L / 2} y2={-L + i * (TAPA / 4)} stroke={TINTA} strokeWidth={1.5} opacity={0.5} />)}
          </g>
          <g transform={`translate(0,${(1 - tapas) * 120})`}>
            <rect x={-L / 2} y={-TAPA} width={L} height={TAPA} fill="#ffa94d" stroke={TINTA} strokeWidth={5} />
            {[1, 2, 3].map((i) => <line key={i} x1={-L / 2} y1={-TAPA + i * (TAPA / 4)} x2={L / 2} y2={-TAPA + i * (TAPA / 4)} stroke={TINTA} strokeWidth={1.5} opacity={0.5} />)}
          </g>
        </g>
      )}
      {/* cuchillo de corte: línea de "sección" */}
      <path d={`M${-L / 2 - 40},${-L - 40} L${-L / 2 - 10},${-L - 10}`} stroke="#e03131" strokeWidth={8} strokeLinecap="round" />
      <path d={`M${L / 2 + 40},${-L - 40} L${L / 2 + 10},${-L - 10}`} stroke="#e03131" strokeWidth={8} strokeLinecap="round" />
    </g>
  );
};

/** Peana bajo la pieza gigante. */
const Peana: React.FC = () => (
  <g transform={`translate(${CX},${G + 20})`}>
    <rect x={-300} y={-140} width={600} height={40} rx={10} fill="#868e96" stroke={TINTA} strokeWidth={5} />
    <rect x={-240} y={-100} width={480} height={100} rx={8} fill="#adb5bd" stroke={TINTA} strokeWidth={5} />
  </g>
);

/** Pesa que cae sobre la pieza y la pieza aguanta. */
const Pesa: React.FC = () => {
  const t = useT();
  if (t < 17.9 || t > 21.4) return null;
  const caida = interpolate(t, [17.9, 18.5], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const rebote = t > 18.5 ? Math.max(0, Math.sin((t - 18.5) * 12) * 14 * Math.exp(-(t - 18.5) * 5)) : 0;
  const y = CY - L - 70 - (1 - caida) * 700 - rebote;
  const sale = interpolate(t, [21.0, 21.4], [1, 0], clamp);
  return (
    <g transform={`translate(${CX},${y})`} opacity={sale}>
      <path d="M-150,70 L-110,-60 L110,-60 L150,70 Z" fill="#495057" stroke={TINTA} strokeWidth={6} />
      <rect x={-40} y={-100} width={80} height={44} rx={14} fill="none" stroke="#495057" strokeWidth={18} />
      <text x={0} y={30} textAnchor="middle" fontFamily="Rotulo" fontSize={58} fill="white">PESO</text>
    </g>
  );
};

/** Mesa con la impresora. */
const MesaImpresora: React.FC = () => (
  <g>
    <g transform={`translate(${PX},${G + 20})`}>
      <rect x={-300} y={-200} width={600} height={34} rx={8} fill="#c98b4f" stroke={TINTA} strokeWidth={5} />
      <rect x={-270} y={-166} width={26} height={166} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
      <rect x={244} y={-166} width={26} height={166} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
    </g>
    <Impresora3D x={PX} y={G - 240} escala={0.8} desde={0.6} hasta={7.4} pieza={NARANJA} forma="cubo" />
  </g>
);

/** Tarjeta: maciza vs con relleno. */
const Ahorro: React.FC = () => {
  const t = useT();
  const p = usePop(21.9);
  if (t < 21.9 || t > 25.7) return null;
  const k = interpolate(t, [22.8, 24.0], [1, 0.42], { ...clamp, easing: Easing.out(Easing.cubic) });
  const filas = ["plástico", "tiempo", "peso"];
  return (
    <g transform={`translate(${BX},${G - 540}) scale(${p})`}>
      <rect x={-300} y={-210} width={600} height={420} rx={30} fill="white" stroke={TINTA} strokeWidth={6} />
      <text x={0} y={-150} textAnchor="middle" fontFamily="Rotulo" fontSize={42} fill={TINTA}>misma pieza</text>
      <rect x={-250} y={-125} width={26} height={26} rx={6} fill="#ced4da" stroke={TINTA} strokeWidth={3} />
      <text x={-212} y={-103} fontFamily="Rotulo" fontSize={28} fill={TINTA}>maciza</text>
      <rect x={20} y={-125} width={26} height={26} rx={6} fill="#69db7c" stroke={TINTA} strokeWidth={3} />
      <text x={58} y={-103} fontFamily="Rotulo" fontSize={28} fill={TINTA}>con relleno</text>
      {filas.map((f, i) => {
        const y = -50 + i * 90;
        return (
          <g key={f}>
            <text x={-250} y={y + 16} fontFamily="Rotulo" fontSize={34} fill={TINTA}>{f}</text>
            <rect x={-80} y={y - 16} width={330} height={22} rx={8} fill="#ced4da" stroke={TINTA} strokeWidth={3} />
            <rect x={-80} y={y + 12} width={330 * k} height={22} rx={8} fill="#69db7c" stroke={TINTA} strokeWidth={3} />
          </g>
        );
      })}
    </g>
  );
};

/** Taller: pared, ventana, panel de herramientas y estantería. */
const Taller: React.FC = () => {
  const t = useT();
  return (
    <g>
      <rect x={-500} y={-400} width={3800} height={G + 400} fill="#f3e3c7" />
      {Array.from({ length: 30 }, (_, i) => <rect key={i} x={-500 + i * 130} y={G - 120} width={4} height={120} fill="#e2cda8" />)}
      <rect x={-500} y={G - 130} width={3800} height={14} fill="#d9bf94" />
      {/* ventana con nubes */}
      <g transform={`translate(${CX - 20},${G - 1180})`}>
        <rect x={-260} y={-190} width={520} height={380} rx={14} fill="#9fd3f5" stroke={TINTA} strokeWidth={8} />
        {[[-140, -60, 1], [90, 40, 0.8]].map(([x, y, e], i) => (
          <g key={i} transform={`translate(${((x + t * 10 + 300) % 600) - 300},${y}) scale(${e})`}>
            <ellipse cx={0} cy={0} rx={60} ry={24} fill="white" /><ellipse cx={-28} cy={-14} rx={34} ry={24} fill="white" />
          </g>
        ))}
        <line x1={0} y1={-190} x2={0} y2={190} stroke={TINTA} strokeWidth={8} />
        <line x1={-260} y1={0} x2={260} y2={0} stroke={TINTA} strokeWidth={8} />
      </g>
      {/* panel de herramientas */}
      <g transform={`translate(${PX},${G - 900})`}>
        <rect x={-260} y={-170} width={520} height={300} rx={10} fill="#d8b98a" stroke={TINTA} strokeWidth={5} />
        {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={-230 + (i % 10) * 51} cy={-140 + Math.floor(i / 10) * 70} r={5} fill="#a8875a" />)}
        <path d="M-180,-110 L-180,40 M-200,-110 L-160,-110" stroke="#495057" strokeWidth={12} strokeLinecap="round" />
        <path d="M-60,-100 L-60,50" stroke="#e03131" strokeWidth={14} strokeLinecap="round" />
        <rect x={-75} y={-120} width={30} height={40} rx={6} fill="#495057" />
        <circle cx={90} cy={-30} r={50} fill="none" stroke="#1c7ed6" strokeWidth={12} />
        <path d="M180,-110 L210,60 L150,60 Z" fill="#ffd43b" stroke={TINTA} strokeWidth={4} />
      </g>
      {/* estantería */}
      <g transform={`translate(${BX},${G - 380})`}>
        <rect x={-330} y={0} width={660} height={26} rx={6} fill="#a0703f" stroke={TINTA} strokeWidth={5} />
        <path d="M-280,26 L-280,90 L-220,26 M280,26 L280,90 L220,26" fill="none" stroke="#5c3b1e" strokeWidth={8} />
      </g>
      {/* suelo */}
      <rect x={-500} y={G} width={3800} height={1200} fill="#b98e5f" />
      {Array.from({ length: 34 }, (_, i) => <line key={i} x1={-500 + i * 120} y1={G} x2={-500 + i * 120 - 200} y2={G + 700} stroke="#a37a4e" strokeWidth={6} />)}
      <rect x={-500} y={G} width={3800} height={10} fill="#8a6440" />
    </g>
  );
};

/** Piezas impresas de decoración en primer plano. */
const PrimerPlano: React.FC = () => (
  <g>
    <rect x={-500} y={G + 360} width={3800} height={800} fill="#a37a4e" />
    {[[-120, "#ff922b"], [760, "#4dabf7"], [1720, "#69db7c"], [2600, "#f783ac"]].map(([x, c], i) => (
      <g key={i} transform={`translate(${x},${G + 380})`}>
        <path d="M-50,0 Q-70,-80 -30,-130 L30,-130 Q70,-80 50,0 Z" fill={c as string} stroke={TINTA} strokeWidth={5} />
        {[1, 2, 3, 4, 5].map((k) => <line key={k} x1={-55} y1={-k * 22} x2={55} y2={-k * 22} stroke={TINTA} strokeWidth={1.5} opacity={0.35} />)}
      </g>
    ))}
  </g>
);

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

/** Contador que sube hasta un porcentaje. */
const Porcentaje: React.FC<{ x: number; y: number; desde: number; hasta: number }> = ({ x, y, desde, hasta }) => {
  const t = useT();
  const p = usePop(desde);
  if (t < desde || t > hasta) return null;
  const a = Math.round(interpolate(t, [desde + 0.2, desde + 1.2], [0, 15], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const b = Math.round(interpolate(t, [desde + 0.2, desde + 1.4], [0, 20], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const txt = `relleno ${a}-${b} %`;
  const w = txt.length * 34 + 60;
  return (
    <g transform={`translate(${x},${y}) scale(${p})`}>
      <rect x={-w / 2 + 8} y={-46} width={w} height={96} rx={24} fill={TINTA} opacity={0.35} />
      <rect x={-w / 2} y={-54} width={w} height={96} rx={24} fill="#ffd43b" stroke={TINTA} strokeWidth={5} />
      <text x={0} y={10} textAnchor="middle" fontFamily="Rotulo" fontSize={60} fill={TINTA}>{txt}</text>
    </g>
  );
};

const Mundo: React.FC = () => {
  const t = useT();
  const xNina = tramos(t, [[3.4, 800], [4.4, 870], [25.7, 870], [27.0, 1700]]);
  const andando = (t > 3.4 && t < 4.4) || (t > 25.7 && t < 27.0);
  const brazoNina =
    t < 3.4 ? "señalar" : t > 8.8 && t < 12.2 ? "señalar" : t > 21.6 && t < 25.5 ? "arriba" : t > 27.2 ? "señalar" : "abajo";
  const bocaNina = t < 3.4 ? "o" : t > 19.0 && t < 21.3 ? "sonrisa" : t > 30.5 ? "sonrisa" : t > 27.2 ? "hablando" : "cerrada";
  return (
    <g>
      <Taller />
      <MesaImpresora />
      <Peana />
      <PiezaCorte />
      <Pesa />
      <Bobina x={BX - 170} y={G - 380 - 120} escala={0.8} desde={26.0} color="#2b2233" girar={t > 26 && t < 27.2} />
      <Bobina x={BX + 170} y={G - 380 - 120} escala={0.8} desde={26.5} color="#f8f9fa" girar={t > 26.5 && t < 27.7} />
      <Personaje x={xNina} y={G + 70} tipo="nina" mira={1} andando={andando} brazo={brazoNina} boca={bocaNina} escala={0.9} />
      {t > 30.6 && <Personaje x={2400} y={G + 60} tipo="obrero" mira={-1} brazo="señalar" boca="sonrisa" escala={1.0} aparece={30.6} />}
      <PrimerPlano />
      <Ahorro />
      <Rotulos />
    </g>
  );
};

const Rotulos: React.FC = () => (
  <g>
    <Bocadillo x={PX + 380} y={G - 660} texto="¿Y por dentro?" desde={1.2} hasta={3.6} cola={1} />
    <Etiqueta x={PX} y={G + 220} texto="¿MACIZA?" desde={0.8} hasta={3.6} color="#ff8fab" tam={60} />
    <Etiqueta x={CX - 420} y={G - 720} texto="PAREDES" desde={4.8} hasta={8.2} hacia={[CX - L / 2 + 18, CY - 300]} tam={50} />
    <Etiqueta x={CX + 400} y={G - 760} texto="CAPAS MACIZAS" sub="arriba y abajo" desde={6.6} hasta={8.2} hacia={[CX + 120, CY - L + 25]} color="#ffa94d" tam={44} />
    <Etiqueta x={CX} y={G + 220} texto="EL INTERIOR: UNA MALLA" desde={9.0} hasta={10.4} color="#8ce99a" tam={50} />
    <Porcentaje x={CX} y={G + 220} desde={10.5} hasta={12.4} />
    <Etiqueta x={CX} y={G + 220} texto="REJILLA" desde={12.7} hasta={14.1} tam={64} />
    <Etiqueta x={CX} y={G + 220} texto="GIROIDE" desde={14.3} hasta={15.8} color="#a5d8ff" tam={64} />
    <Etiqueta x={CX} y={G + 220} texto="PANAL" sub="como una colmena" desde={16.0} hasta={17.4} color="#ffd43b" tam={64} />
    <Etiqueta x={CX} y={G + 220} texto="LA FUERZA ESTÁ EN LAS PAREDES" desde={18.8} hasta={21.2} color="#ffd43b" tam={44} />
    <Bocadillo x={CX - 470} y={G - 520} texto="¡Aguanta!" desde={19.0} hasta={21.2} cola={-1} />
    <Etiqueta x={BX - 40} y={G + 220} texto="MENOS PLÁSTICO Y TIEMPO" desde={24.0} hasta={25.6} color="#8ce99a" tam={46} />
    <Etiqueta x={BX} y={G - 820} texto="silberg3d.com" desde={26.8} hasta={34.4} color="#ffd43b" tam={56} />
    <Etiqueta x={BX} y={G + 220} texto="PLA 1 kg · 8,99 €" sub="negro o blanco · 1,75 mm" desde={27.6} hasta={30.4} color="#8ce99a" tam={56} />
    <Etiqueta x={1400} y={G + 230} texto="PEDIDO PREPARADO EN 72 h" desde={31.2} hasta={34.4} color="#8ce99a" tam={56} />
  </g>
);

export const relleno_interior: DefVideo = {
  id: "relleno_interior",
  D: [0, 3.6, 8.0, 12.5, 17.5, 21.5, 25.5, 30.5, 34.5],
  destacar: ["huecas", "paredes", "macizas", "malla", "15", "20", "rejilla", "giroide", "panal", "colmena", "resistencia", "ahorras", "silberg3d.com", "PLA", "8,99", "72"],
  fondo: () => "linear-gradient(#f3e3c7, #ecd6b0 72%)",
  camara,
  Mundo,
  sonidos: [
    [0, "whoosh"], [0.8, "pop"], [1.2, "pop"], [3.6, "whoosh"], [3.8, "pop"], [4.6, "golpe", 0.5], [4.8, "pop"], [6.4, "golpe", 0.5], [6.6, "pop"],
    [8.0, "whoosh"], [9.0, "ding"], [10.5, "pop"], [12.5, "whoosh"], [12.7, "pop"], [14.3, "pop"], [16.0, "ding"],
    [17.5, "whoosh"], [18.5, "golpe"], [18.8, "ding"], [19.0, "pop"], [21.5, "whoosh"], [21.9, "pop"], [24.0, "ding"],
    [25.5, "whoosh"], [26.0, "pop"], [26.5, "pop"], [26.8, "ding"], [27.6, "pop"], [30.5, "whoosh"], [30.6, "pop"], [31.2, "ding"],
  ],
  pasos: [[3.4, 4.4], [25.7, 27.0]],
};
