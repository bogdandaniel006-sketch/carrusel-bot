import React from "react";
import { interpolate, Easing } from "remotion";
import { Etiqueta, Personaje, Impresora3D, tramos, useT, usePop } from "../lib";
import { DefVideo } from "../marco";

// Frases (diseño): 0 gancho · 3.6 Bowyer 2005 · 7.6 sus propias piezas · 11.4 RepRap, planos gratis
// 15.0 2008 la primera hija · 19.2 patente 2009 caduca · 23.4 miles de makers, precios bajan · 27.6 hoy en casa · 31.8 cierre
const G = 1400;
const TINTA = "#2b2233";
const MESA = G - 160; // tablero del banco de trabajo
const E = 0.85; // escala de las impresoras del taller
const YP = MESA - 60 * E;
const MADRE = 1000;
const HIJA = 1720;
const BANDEJA = 1340;
const NUBE: [number, number] = [1250, G - 900];
const CASA = 2150; // a partir de aquí, la habitación de casa
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const camara = (t: number) => {
  const x = tramos(t, [[0, 1000], [3.4, 1000], [4.2, 700], [7.4, 700], [8.0, 1150], [11.2, 1150], [11.9, 1250], [14.8, 1250], [15.4, 1360], [19.0, 1360], [19.7, 380], [23.2, 380], [24.0, 1250], [27.4, 1250], [28.2, 2450]]);
  const s = tramos(t, [[0, 1.0], [3.4, 0.95], [4.2, 0.8], [7.4, 0.8], [8.0, 0.95], [11.2, 0.95], [11.9, 0.62], [14.8, 0.62], [15.4, 0.75], [19.0, 0.75], [19.7, 0.85], [23.2, 0.85], [24.0, 0.55], [27.4, 0.55], [28.2, 0.95], [31.6, 1.0]]);
  const sc = Math.min(s * 1.28, 1.45);
  return { x, s: sc, y: G - (1390 - 960) / sc };
};

/** Banco de trabajo del taller. */
const Banco: React.FC<{ x0: number; x1: number; y?: number }> = ({ x0, x1, y = MESA }) => (
  <g>
    <rect x={x0} y={y} width={x1 - x0} height={34} rx={6} fill="#c98b4f" stroke={TINTA} strokeWidth={5} />
    <rect x={x0 + 10} y={y + 34} width={x1 - x0 - 20} height={10} fill="#a86f3c" />
    {[x0 + 30, x1 - 54].map((lx, i) => <rect key={i} x={lx} y={y + 34} width={24} height={G + 40 - y - 34} fill="#8a5a33" stroke={TINTA} strokeWidth={4} />)}
    <rect x={x0 + 30} y={G - 20} width={x1 - x0 - 60} height={14} fill="#8a5a33" stroke={TINTA} strokeWidth={3} />
  </g>
);

/** Piezas de plástico que fabrica la impresora (escuadras, engranajes, pinzas). */
const Pieza: React.FC<{ tipo: number; color: string }> = ({ tipo, color }) => {
  if (tipo % 3 === 0) {
    return (
      <g>
        {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-7} y={-34} width={14} height={16} rx={3} fill={color} stroke={TINTA} strokeWidth={3} transform={`rotate(${i * 45})`} />)}
        <circle r={24} fill={color} stroke={TINTA} strokeWidth={4} />
        <circle r={8} fill="#f8f0e3" stroke={TINTA} strokeWidth={3} />
      </g>
    );
  }
  if (tipo % 3 === 1) {
    return <path d="M-30,-30 L-12,-30 L-12,12 L30,12 L30,30 L-30,30 Z" fill={color} stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />;
  }
  return (
    <g>
      <rect x={-32} y={-14} width={64} height={28} rx={8} fill={color} stroke={TINTA} strokeWidth={4} />
      <circle cx={-16} cy={0} r={6} fill="#f8f0e3" stroke={TINTA} strokeWidth={2.5} />
      <circle cx={16} cy={0} r={6} fill="#f8f0e3" stroke={TINTA} strokeWidth={2.5} />
    </g>
  );
};

const COLORES = ["#ff922b", "#51cf66", "#4dabf7", "#f06595", "#ffd43b", "#9775fa"];

/** Bandeja donde se acumulan las piezas que imprime la madre; en 2008 vuelan a montar la hija. */
const Bandeja: React.FC = () => {
  const t = useT();
  const piezas = Array.from({ length: 6 }, (_, i) => i);
  return (
    <g>
      <rect x={BANDEJA - 110} y={MESA - 22} width={220} height={22} rx={6} fill="#868e96" stroke={TINTA} strokeWidth={4} />
      {piezas.map((i) => {
        const aparece = 8.3 + i * 0.45;
        if (t < aparece) return null;
        const pop = interpolate(t, [aparece, aparece + 0.3], [0, 1], { ...clamp, easing: Easing.out(Easing.back(2.5)) });
        const x0 = BANDEJA - 80 + (i % 3) * 80, y0 = MESA - 50 - Math.floor(i / 3) * 50;
        const vuelo = 15.3 + i * 0.22;
        const p = interpolate(t, [vuelo, vuelo + 0.8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        if (p >= 1) return null;
        const x1 = HIJA + (i - 2.5) * 60, y1 = YP - 260;
        const x = x0 + (x1 - x0) * p, y = y0 + (y1 - y0) * p - Math.sin(Math.PI * p) * 260;
        return (
          <g key={i} transform={`translate(${x},${y}) rotate(${p * 360 + i * 20}) scale(${pop * (1 - p * 0.4)})`} opacity={p > 0.85 ? (1 - p) / 0.15 : 1}>
            <Pieza tipo={i} color={COLORES[i]} />
          </g>
        );
      })}
    </g>
  );
};

/** Bombilla de idea sobre la cabeza de Bowyer. */
const Bombilla: React.FC<{ x: number; y: number }> = ({ x, y }) => {
  const t = useT();
  const p = usePop(5.6);
  if (t < 5.6 || t > 7.6) return null;
  const brillo = 0.5 + 0.5 * Math.abs(Math.sin(t * 6));
  return (
    <g transform={`translate(${x},${y}) scale(${p})`}>
      {Array.from({ length: 8 }, (_, i) => (
        <line key={i} transform={`rotate(${i * 45})`} x1={0} y1={-70} x2={0} y2={-92} stroke="#ffd43b" strokeWidth={8} strokeLinecap="round" opacity={brillo} />
      ))}
      <circle r={52} fill="#ffe57a" stroke={TINTA} strokeWidth={5} />
      <rect x={-22} y={44} width={44} height={30} rx={6} fill="#adb5bd" stroke={TINTA} strokeWidth={4} />
      <path d="M-14,10 L0,-12 L14,10" fill="none" stroke="#f08c00" strokeWidth={5} />
    </g>
  );
};

/** Internet: una nube que recibe los planos y los reparte por el mundo. */
const Internet: React.FC = () => {
  const t = useT();
  const p = usePop(11.8);
  const fuera = interpolate(t, [15.0, 15.4], [1, 0], clamp);
  if (t < 11.8 || fuera <= 0) return null;
  const [nx, ny] = NUBE;
  const plano = (k: string, x: number, y: number, r: number, e: number, o: number) => (
    <g key={k} transform={`translate(${x},${y}) rotate(${r}) scale(${e})`} opacity={o}>
      <rect x={-56} y={-40} width={112} height={80} rx={6} fill="#e7f1ff" stroke={TINTA} strokeWidth={4} />
      <rect x={-34} y={-18} width={68} height={36} fill="none" stroke="#1c7ed6" strokeWidth={4} />
      <circle cx={0} cy={0} r={10} fill="none" stroke="#1c7ed6" strokeWidth={4} />
    </g>
  );
  const subida = [0, 1, 2].map((i) => {
    const d = 12.4 + i * 0.3;
    const q = interpolate(t, [d, d + 0.8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
    if (t < d || q >= 1) return null;
    const x0 = MADRE, y0 = YP - 420;
    return plano(`s${i}`, x0 + (nx - x0) * q, y0 + (ny - y0) * q, -10 + q * 30, 1 - q * 0.4, 1);
  });
  const destinos: [number, number][] = [[420, G - 300], [700, G - 1100], [1800, G - 1100], [2080, G - 300], [1250, G - 1150]];
  const reparto = destinos.map(([dx, dy], i) => {
    const d = 13.4 + i * 0.2;
    const q = interpolate(t, [d, d + 1.0], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
    if (t < d) return null;
    return plano(`r${i}`, nx + (dx - nx) * q, ny + (dy - ny) * q, q * 25 * (i % 2 ? 1 : -1), 0.7, q > 0.8 ? Math.max(0, (1 - q) * 5) : 1);
  });
  return (
    <g opacity={fuera}>
      <g transform={`translate(${nx},${ny}) scale(${p * (1 + 0.03 * Math.sin(t * 4))})`}>
        <ellipse cx={0} cy={20} rx={170} ry={70} fill="white" stroke={TINTA} strokeWidth={6} />
        <circle cx={-80} cy={-10} r={70} fill="white" stroke={TINTA} strokeWidth={6} />
        <circle cx={40} cy={-40} r={92} fill="white" stroke={TINTA} strokeWidth={6} />
        <ellipse cx={0} cy={24} rx={164} ry={64} fill="white" />
        <circle cx={-80} cy={-6} r={64} fill="white" />
        <circle cx={40} cy={-36} r={86} fill="white" />
        <text x={-10} y={26} textAnchor="middle" fontFamily="Rotulo" fontSize={58} fill="#1c7ed6">www</text>
      </g>
      {subida}
      {reparto}
    </g>
  );
};

/** Corazón entre la madre y la hija. */
const Corazon: React.FC = () => {
  const t = useT();
  const p = usePop(18.2);
  if (t < 18.2 || t > 19.4) return null;
  return (
    <g transform={`translate(${(MADRE + HIJA) / 2 + 20},${YP - 470 - (t - 18.2) * 40}) scale(${p * 1.1})`}>
      <path d="M0,30 C-60,-10 -50,-60 -18,-60 C-4,-60 0,-48 0,-40 C0,-48 4,-60 18,-60 C50,-60 60,-10 0,30 Z" fill="#ff6b81" stroke={TINTA} strokeWidth={5} />
    </g>
  );
};

/** Documento de la patente en la pared; en 2009 le cae el sello de «CADUCADA». */
const Patente: React.FC = () => {
  const t = useT();
  const sello = interpolate(t, [21.0, 21.35], [0, 1], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  return (
    <g transform={`translate(250,${G - 560})`}>
      <rect x={-162} y={-212} width={340} height={440} rx={8} fill={TINTA} opacity={0.25} />
      <rect x={-170} y={-220} width={340} height={440} rx={8} fill="#fff9e8" stroke={TINTA} strokeWidth={6} />
      <text x={0} y={-160} textAnchor="middle" fontFamily="Rotulo" fontSize={44} fill={TINTA}>PATENTE</text>
      <rect x={-120} y={-130} width={240} height={8} fill={TINTA} />
      {/* esquema de la boquilla depositando filamento */}
      <rect x={-40} y={-100} width={80} height={56} rx={6} fill="#dee2e6" stroke={TINTA} strokeWidth={4} />
      <path d="M-16,-44 L16,-44 L6,-20 L-6,-20 Z" fill="#ffd43b" stroke={TINTA} strokeWidth={3} />
      {[0, 1, 2].map((i) => <rect key={i} x={-90} y={-6 + i * 20} width={180} height={16} rx={8} fill="#ff922b" stroke={TINTA} strokeWidth={3} />)}
      {[0, 1, 2, 3].map((i) => <rect key={`l${i}`} x={-120} y={80 + i * 28} width={i === 3 ? 140 : 240} height={10} rx={5} fill="#ced4da" />)}
      {sello > 0 && (
        <g transform={`translate(0,40) rotate(-18) scale(${2.2 - sello * 1.2})`} opacity={Math.min(1, sello * 1.5)}>
          <rect x={-150} y={-48} width={300} height={96} rx={14} fill="rgba(255,255,255,0.6)" stroke="#e03131" strokeWidth={10} />
          <text x={0} y={18} textAnchor="middle" fontFamily="Rotulo" fontSize={58} fill="#e03131">CADUCADA</text>
        </g>
      )}
    </g>
  );
};

/** Mini impresora para la escena de «miles de makers». */
const MiniImpresora: React.FC<{ x: number; y: number; desde: number; color: string }> = ({ x, y, desde, color }) => {
  const t = useT();
  const p = usePop(desde);
  if (t < desde) return null;
  const k = interpolate(t, [desde + 0.2, desde + 2.4], [0, 1], clamp);
  const vaiven = k < 1 ? Math.sin(t * 16 + x) * 26 : 0;
  return (
    <g transform={`translate(${x},${y}) scale(${p * 0.9})`}>
      <rect x={-90} y={-170} width={12} height={170} fill="#495057" stroke={TINTA} strokeWidth={3} />
      <rect x={78} y={-170} width={12} height={170} fill="#495057" stroke={TINTA} strokeWidth={3} />
      <rect x={-96} y={-182} width={192} height={16} rx={4} fill="#343a40" stroke={TINTA} strokeWidth={3} />
      <rect x={-100} y={0} width={200} height={28} rx={6} fill="#343a40" stroke={TINTA} strokeWidth={3} />
      <rect x={-40} y={-80 * k} width={80} height={80 * k} rx={6} fill={color} stroke={TINTA} strokeWidth={3} />
      <g transform={`translate(${vaiven},${-80 * k - 22})`}>
        <rect x={-18} y={-24} width={36} height={26} rx={4} fill="#f8f9fa" stroke={TINTA} strokeWidth={3} />
      </g>
    </g>
  );
};

/** Tarjeta con la gráfica de precios bajando. */
const Precios: React.FC = () => {
  const t = useT();
  const p = usePop(25.0);
  if (t < 25.0 || t > 27.7) return null;
  const k = interpolate(t, [25.3, 26.6], [0, 1], clamp);
  const pts = [[-190, -90], [-110, -70], [-40, -10], [40, 30], [110, 60], [190, 72]] as const;
  const n = Math.max(1, Math.ceil(k * (pts.length - 1)));
  const d = pts.slice(0, n + 1).map(([px, py], i) => `${i ? "L" : "M"}${px},${py}`).join(" ");
  return (
    <g transform={`translate(1250,${G - 960}) scale(${p})`}>
      <rect x={-260} y={-150} width={520} height={290} rx={30} fill="white" stroke={TINTA} strokeWidth={6} />
      <text x={0} y={-100} textAnchor="middle" fontFamily="Rotulo" fontSize={42} fill={TINTA}>precio de una impresora</text>
      <path d="M-210,-80 L-210,100 L220,100" fill="none" stroke={TINTA} strokeWidth={5} />
      <path d={d} fill="none" stroke="#e03131" strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" />
      {k >= 1 && <path d="M170,50 L196,76 L160,86" fill="none" stroke="#e03131" strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  );
};

/** Rincón de casa: pared con papel pintado, ventana, escritorio y lámpara. */
const Casa: React.FC = () => (
  <g>
    <rect x={CASA} y={G - 2800} width={1300} height={2800} fill="#dbe9f6" />
    {Array.from({ length: 14 }, (_, i) => <rect key={i} x={CASA + 30 + i * 90} y={G - 2800} width={30} height={2800} fill="#cfe0f0" />)}
    <rect x={CASA - 16} y={G - 2800} width={32} height={2800} fill="#a86f3c" stroke={TINTA} strokeWidth={4} />
    {/* ventana */}
    <g transform={`translate(2480,${G - 760})`}>
      <rect x={-180} y={-150} width={360} height={300} rx={10} fill="#8fd0ff" stroke={TINTA} strokeWidth={6} />
      <circle cx={90} cy={-70} r={34} fill="#ffe066" />
      <ellipse cx={-70} cy={-40} rx={60} ry={22} fill="white" />
      <rect x={-6} y={-150} width={12} height={300} fill="white" stroke={TINTA} strokeWidth={3} />
      <rect x={-180} y={-6} width={360} height={12} fill="white" stroke={TINTA} strokeWidth={3} />
      <rect x={-200} y={150} width={400} height={20} rx={6} fill="white" stroke={TINTA} strokeWidth={4} />
    </g>
    {/* escritorio */}
    <Banco x0={2260} x1={2760} />
    {/* lámpara */}
    <g transform={`translate(2720,${MESA})`}>
      <rect x={-40} y={-14} width={80} height={14} rx={5} fill="#f06595" stroke={TINTA} strokeWidth={4} />
      <path d="M0,-14 L-40,-160 L10,-230" fill="none" stroke="#f06595" strokeWidth={10} strokeLinecap="round" />
      <path d="M-10,-250 L50,-260 L40,-190 Z" fill="#f06595" stroke={TINTA} strokeWidth={4} />
    </g>
    {/* planta */}
    <g transform={`translate(2300,${MESA})`}>
      <rect x={-26} y={-50} width={52} height={50} rx={6} fill="#e8590c" stroke={TINTA} strokeWidth={4} />
      {[-30, 0, 30].map((a, i) => <ellipse key={i} cx={0} cy={-90} rx={14} ry={44} fill="#40c057" stroke={TINTA} strokeWidth={3} transform={`rotate(${a},0,-50)`} />)}
    </g>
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

const Taller: React.FC = () => {
  const t = useT();
  return (
    <g>
      {/* pared de ladrillo y suelo */}
      <rect x={-800} y={G - 2800} width={CASA + 800} height={2800} fill="#e9c8a4" />
      {Array.from({ length: 22 }, (_, f) =>
        Array.from({ length: 16 }, (_, i) => (
          <rect key={`${f}-${i}`} x={-800 + i * 190 + (f % 2) * 95} y={G - 2800 + f * 120 + 20} width={170} height={96} rx={8} fill="#e2b98f" />
        )),
      )}
      {/* ventanal del taller */}
      <g transform={`translate(1250,${G - 1180})`}>
        <rect x={-320} y={-200} width={640} height={340} rx={10} fill="#a5d8ff" stroke={TINTA} strokeWidth={6} />
        {[-160, 0, 160].map((x) => <rect key={x} x={x - 5} y={-200} width={10} height={340} fill="#495057" />)}
        <rect x={-320} y={-35} width={640} height={10} fill="#495057" />
      </g>
      {/* estantería con bobinas */}
      <g transform={`translate(700,${G - 820})`}>
        <rect x={-180} y={0} width={360} height={18} fill="#8a5a33" stroke={TINTA} strokeWidth={4} />
        {[-110, 0, 110].map((x, i) => (
          <g key={x} transform={`translate(${x},-48)`}>
            <circle r={46} fill="#e9ecef" stroke={TINTA} strokeWidth={4} />
            <circle r={36} fill={["#ff922b", "#4dabf7", "#51cf66"][i]} stroke={TINTA} strokeWidth={3} />
            <circle r={12} fill="#e9ecef" stroke={TINTA} strokeWidth={3} />
          </g>
        ))}
      </g>
      {/* reloj de pared */}
      <g transform={`translate(1880,${G - 860})`}>
        <circle r={64} fill="white" stroke={TINTA} strokeWidth={6} />
        <line x1={0} y1={0} x2={0} y2={-42} stroke={TINTA} strokeWidth={6} strokeLinecap="round" transform={`rotate(${t * 40})`} />
        <line x1={0} y1={0} x2={30} y2={0} stroke={TINTA} strokeWidth={6} strokeLinecap="round" transform={`rotate(${t * 4})`} />
      </g>
      <Patente />
      <Banco x0={760} x1={2020} />
    </g>
  );
};

const MINIS: [number, number, string][] = Array.from({ length: 14 }, (_, i) => {
  const fila = i % 2;
  const x = 560 + Math.floor(i / 2) * 230 + fila * 115;
  return [x, G + 200 + fila * 170, COLORES[i % COLORES.length]];
});

const Mundo: React.FC = () => {
  const t = useT();
  const xBow = tramos(t, [[3.6, -150], [5.0, 560]]);
  const miraBow: 1 | -1 = t > 19.4 && t < 23.4 ? -1 : 1;
  return (
    <g>
      <Taller />
      <Casa />
      {/* suelo */}
      <rect x={-800} y={G + 40} width={CASA + 800} height={1600} fill="#b08968" />
      {Array.from({ length: 18 }, (_, i) => <rect key={i} x={-800 + i * 170} y={G + 40} width={8} height={1600} fill="#9c7656" />)}
      <rect x={CASA} y={G + 40} width={1300} height={1600} fill="#d0a77c" />
      {Array.from({ length: 8 }, (_, i) => <rect key={`c${i}`} x={CASA + i * 170} y={G + 40} width={8} height={1600} fill="#bf9469" />)}
      <rect x={-800} y={G + 30} width={4300} height={16} fill="#7a5235" />
      {/* impresoras del taller */}
      <Impresora3D x={MADRE} y={YP} escala={E} desde={0.4} hasta={11.0} pieza="#ff922b" forma="figura" />
      <Bandeja />
      <Impresora3D x={HIJA} y={YP} escala={E} desde={16.9} hasta={19.0} pieza="#51cf66" forma="cubo" />
      <Corazon />
      {/* impresora de casa */}
      <Impresora3D x={2540} y={MESA - 30} escala={0.5} desde={28.6} hasta={31.6} pieza="#f06595" forma="jarron" />
      {/* personajes */}
      {t > 3.6 && (
        <Personaje x={xBow} y={G + 40} tipo="ingeniero" mira={miraBow} andando={t < 5.0} escala={1.15}
          brazo={t > 5.6 && t < 7.6 ? "arriba" : (t > 8.0 && t < 11.2) || (t > 19.6 && t < 23.2) ? "señalar" : "abajo"}
          boca={t > 5.6 && t < 7.6 ? "hablando" : t > 17.4 && t < 19.2 ? "o" : "sonrisa"} />
      )}
      <Bombilla x={560} y={G - 470} />
      {t > 27.6 && (
        <Personaje x={2360} y={G + 70} tipo="nina" mira={1} escala={0.85} aparece={27.9}
          brazo={t > 29.0 ? "señalar" : "abajo"} boca={t > 30.4 ? "sonrisa" : "o"} />
      )}
      <Internet />
      {MINIS.map(([x, y, c], i) => (t < 27.7 ? <MiniImpresora key={i} x={x} y={y} desde={23.9 + i * 0.17} color={c} /> : null))}
      <Precios />
      <Rotulos />
    </g>
  );
};

const Rotulos: React.FC = () => (
  <g>
    <Etiqueta x={MADRE} y={G - 690} texto="¿Se imprime a sí misma?" desde={0.6} hasta={3.4} color="#ff8fab" tam={50} />
    <Etiqueta x={560} y={G + 230} texto="2005" sub="Universidad de Bath" desde={4.0} hasta={7.4} tam={64} />
    <Etiqueta x={560} y={G - 560} texto="ADRIAN BOWYER" desde={4.6} hasta={5.5} hacia={[560, G - 380]} tam={50} />
    <Bocadillo x={860} y={G - 560} texto="¡Una idea loca!" desde={5.8} hasta={7.5} cola={-1} />
    <Etiqueta x={1150} y={G - 700} texto="sus propias piezas" desde={8.0} hasta={11.1} color="#8ce99a" tam={52} />
    <Etiqueta x={BANDEJA} y={G + 200} texto="piezas de plástico" sub="la mayoría" desde={9.0} hasta={11.1} hacia={[BANDEJA, MESA - 60]} tam={48} />
    <Etiqueta x={1250} y={G - 600} texto="RepRap" sub="Replicating Rapid Prototyper" desde={11.9} hasta={14.8} tam={68} />
    <Etiqueta x={1250} y={G + 250} texto="PLANOS GRATIS" sub="para todo el mundo" desde={13.4} hasta={14.8} color="#8ce99a" tam={58} />
    <Etiqueta x={1360} y={G - 780} texto="2008" desde={15.2} hasta={18.9} tam={68} />
    <Etiqueta x={MADRE} y={G + 140} texto="MADRE" desde={16.0} hasta={18.9} color="#ffc078" tam={50} />
    <Etiqueta x={HIJA} y={G + 140} texto="HIJA" desde={17.2} hasta={18.9} color="#8ce99a" tam={50} />
    <Etiqueta x={300} y={G + 200} texto="2009" sub="caduca la patente" desde={19.9} hasta={23.2} tam={64} />
    <Etiqueta x={1250} y={G - 1200} texto="MILES DE MAKERS" desde={23.6} hasta={24.9} color="#8ce99a" tam={60} />
    <Etiqueta x={2450} y={G - 560} texto="HOY" desde={28.2} hasta={31.8} tam={68} />
    <Etiqueta x={2480} y={G + 230} texto="en tu escritorio" desde={29.4} hasta={31.8} color="#8ce99a" tam={54} />
  </g>
);

export const reprap_autorreplicante: DefVideo = {
  id: "reprap_autorreplicante",
  D: [0, 3.6, 7.6, 11.4, 15.0, 19.2, 23.4, 27.6, 31.8],
  destacar: ["misma", "2005", "Bowyer", "propias", "RepRap", "gratis", "2008", "hija", "patente", "2009", "makers", "precios", "casa", "escritorio"],
  fondo: () => "linear-gradient(#f3d9b8, #e9c8a4)",
  camara,
  Mundo,
  sonidos: [
    [0, "whoosh"], [0.6, "pop"], [3.6, "whoosh"], [4.0, "pop"], [4.6, "pop"], [5.6, "ding"], [5.8, "pop"],
    [7.6, "whoosh"], [8.0, "pop"], [8.3, "tic"], [8.75, "tic"], [9.2, "tic"], [9.65, "tic"], [10.1, "tic"], [10.55, "tic"],
    [11.4, "whoosh"], [11.9, "pop"], [12.4, "whoosh", 0.5], [13.4, "whoosh", 0.5], [13.4, "pop"],
    [15.0, "whoosh"], [15.2, "pop"], [15.3, "whoosh", 0.5], [16.5, "golpe"], [17.2, "pop"], [18.2, "ding"],
    [19.2, "whoosh"], [19.9, "pop"], [21.0, "golpe"],
    [23.4, "whoosh"], [23.6, "pop"], [24.2, "pop", 0.5], [24.8, "pop", 0.5], [25.0, "pop"], [25.4, "pop", 0.5], [26.6, "ding"],
    [27.6, "whoosh"], [28.2, "pop"], [29.4, "pop"], [31.6, "ding"],
  ],
  pasos: [[3.6, 5.0]],
};
