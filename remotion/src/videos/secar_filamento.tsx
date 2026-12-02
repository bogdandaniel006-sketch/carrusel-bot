import React from "react";
import { interpolate, Easing } from "remotion";
import { Bobina, Etiqueta, Impresora3D, Personaje, tramos, useT, usePop } from "../lib";
import { DefVideo } from "../marco";

// Frases (diseño): 0 gancho chasquidos/hilos · 4.2 el filamento absorbe humedad · 8.6 bobina fuera de la bolsa
// 12.6 en la boquilla el agua hierve · 16.4 chasquidos, burbujas, hilos · 20.4 secar y guardar con sílice
// 25.4 SILBERG PETG 7,99 € · 29.6 envío gratis desde 79,99 € · 33.4 cierre
const G = 1400;
const TINTA = "#2b2233";
const VEN = 230; // ventana con lluvia
const BOB = 880; // bobina suelta en la mesa
const IMP = 1330; // impresora
const SEC = 2080; // secadora de filamento
const MESA = G - 260; // altura del tablero
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

/** Cuánta agua lleva la bobina suelta (0 = seca, 1 = empapada). */
const humedad = (t: number) => tramos(t, [[4.6, 0.05], [12.4, 1], [21.6, 1], [24.4, 0]]);

const camara = (t: number) => {
  const x = tramos(t, [[0, 1150], [3.8, 1150], [4.6, 620], [8.2, 640], [9.0, BOB], [12.2, BOB], [13.0, IMP], [16.0, IMP], [16.8, IMP + 20], [20.0, IMP + 20], [20.8, SEC - 120], [25.0, SEC - 120], [25.8, SEC], [33.4, SEC]]);
  const s = tramos(t, [[0, 0.62], [3.8, 0.64], [4.6, 0.86], [8.2, 0.88], [9.0, 1.05], [12.2, 1.08], [13.0, 0.9], [16.0, 0.92], [16.8, 1.05], [20.0, 1.08], [20.8, 0.82], [25.0, 0.84], [25.8, 0.8], [33.4, 0.84]]);
  return { x, s, y: G - (1390 - 960) / s };
};

/** Ventana con lluvia (de ahí viene la humedad). */
const Ventana: React.FC = () => {
  const t = useT();
  const x0 = VEN - 160, y0 = G - 860, w = 320, h = 380;
  return (
    <g>
      <rect x={x0 - 18} y={y0 - 18} width={w + 36} height={h + 36} rx={10} fill="#f8f1e3" stroke={TINTA} strokeWidth={6} />
      <rect x={x0} y={y0} width={w} height={h} fill="#8796a8" stroke={TINTA} strokeWidth={5} />
      {[[60, 70, 1], [220, 130, 0.8]].map(([cx, cy, e], i) => (
        <g key={i} transform={`translate(${x0 + cx + Math.sin(t * 0.4 + i) * 10},${y0 + cy}) scale(${e})`}>
          <ellipse rx={70} ry={28} fill="#5f6b7a" /><ellipse cx={-36} cy={-14} rx={40} ry={28} fill="#5f6b7a" /><ellipse cx={28} cy={-24} rx={46} ry={32} fill="#5f6b7a" />
        </g>
      ))}
      {Array.from({ length: 22 }, (_, i) => {
        const x = x0 + 14 + ((i * 53) % (w - 28));
        const y = y0 + 60 + ((i * 97 + t * 420) % (h - 80));
        return <line key={i} x1={x} y1={y} x2={x - 8} y2={y + 26} stroke="#d0ebff" strokeWidth={4} strokeLinecap="round" />;
      })}
      <line x1={VEN} y1={y0} x2={VEN} y2={y0 + h} stroke="#f8f1e3" strokeWidth={14} />
      <line x1={x0} y1={y0 + h / 2} x2={x0 + w} y2={y0 + h / 2} stroke="#f8f1e3" strokeWidth={14} />
      <rect x={x0 - 30} y={y0 + h + 14} width={w + 60} height={22} rx={6} fill="#e3d5b8" stroke={TINTA} strokeWidth={4} />
    </g>
  );
};

/** Gotas de humedad que viajan de la ventana a la bobina. */
const Gotas: React.FC = () => {
  const t = useT();
  const a = interpolate(t, [4.4, 5.0, 12.6, 13.2], [0, 1, 1, 0], clamp);
  if (a <= 0) return null;
  return (
    <g opacity={a}>
      {Array.from({ length: 9 }, (_, i) => {
        const f = ((t * 0.45 + i / 9) % 1);
        const x0 = VEN + 120, y0 = G - 700 + (i % 3) * 60;
        const x1 = BOB + ((i % 3) - 1) * 40, y1 = MESA - 100;
        const x = x0 + (x1 - x0) * f, y = y0 + (y1 - y0) * f - Math.sin(Math.PI * f) * 120;
        return (
          <g key={i} transform={`translate(${x},${y}) scale(${1 - f * 0.4})`} opacity={f > 0.85 ? (1 - f) / 0.15 : 1}>
            <path d="M0,-22 C10,-6 16,4 16,12 A16,16 0 0 1 -16,12 C-16,4 -10,-6 0,-22 Z" fill="#4dabf7" stroke={TINTA} strokeWidth={3} />
            <circle cx={-5} cy={8} r={4} fill="white" opacity={0.8} />
          </g>
        );
      })}
    </g>
  );
};

/** Bobina suelta (sin bolsa) que se va cargando de agua. */
const BobinaSuelta: React.FC = () => {
  const t = useT();
  if (t > 24.6) return null;
  const h = humedad(t);
  const e = 0.62;
  const r = 150 * e;
  const fuera = interpolate(t, [20.6, 22.0], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const x = BOB + (SEC - BOB) * fuera;
  const y = MESA - r - Math.sin(Math.PI * fuera) * 260;
  return (
    <g transform={`translate(${x},${y})`}>
      <g transform={`scale(${e})`}>
        <circle r={150} fill="#e9ecef" stroke={TINTA} strokeWidth={6} />
        <circle r={128} fill="#343a40" stroke={TINTA} strokeWidth={4} />
        <circle r={128} fill="#4dabf7" opacity={h * 0.55} />
        {[110, 92, 74].map((rr) => <circle key={rr} r={rr} fill="none" stroke="rgba(255,255,255,0.2)" strokeWidth={3} />)}
        <circle r={58} fill="#e9ecef" stroke={TINTA} strokeWidth={5} />
        <circle r={20} fill={TINTA} />
        <rect x={-70} y={-118} width={140} height={44} rx={10} fill="white" stroke={TINTA} strokeWidth={4} />
        <text x={0} y={-86} textAnchor="middle" fontFamily="Rotulo" fontSize={30} fill={TINTA}>PETG</text>
        {h > 0.3 && [[-80, 30], [70, 60], [20, 100], [-30, -40]].map(([dx, dy], i) => (
          <circle key={i} cx={dx} cy={dy} r={12} fill="#a5d8ff" stroke={TINTA} strokeWidth={3} opacity={Math.min(1, (h - 0.3) * 2)} />
        ))}
      </g>
    </g>
  );
};

/** Bolsa abierta y vacía junto a la bobina (de donde salió). */
const BolsaAbierta: React.FC = () => {
  const t = useT();
  if (t > 20.6) return null;
  return (
    <g transform={`translate(${BOB - 190},${MESA})`}>
      <path d="M-60,0 L-70,-120 L-30,-104 L0,-128 L30,-104 L70,-120 L60,0 Z" fill="#dee2e6" stroke={TINTA} strokeWidth={4} opacity={0.9} />
      <path d="M-50,-60 L50,-60" stroke="#adb5bd" strokeWidth={4} />
    </g>
  );
};

/** Higrómetro en la pared. */
const Higrometro: React.FC = () => {
  const t = useT();
  const p = usePop(5.0);
  if (t < 5.0 || t > 20.6) return null;
  const v = interpolate(t, [5.4, 9.0], [0.35, 0.82], clamp);
  return (
    <g transform={`translate(${BOB + 80},${G - 760}) scale(${p})`}>
      <rect x={-130} y={-70} width={260} height={140} rx={22} fill="white" stroke={TINTA} strokeWidth={5} />
      <text x={0} y={-28} textAnchor="middle" fontFamily="Rotulo" fontSize={32} fill={TINTA}>humedad</text>
      <rect x={-100} y={0} width={200} height={34} rx={17} fill="#e9ecef" stroke={TINTA} strokeWidth={4} />
      <rect x={-100} y={0} width={200 * v} height={34} rx={17} fill="#4dabf7" />
    </g>
  );
};

/** Tarjeta: el agua llega a la boquilla caliente y se convierte en vapor. */
const Boquilla: React.FC = () => {
  const t = useT();
  const p = usePop(12.9);
  const sal = interpolate(t, [16.2, 16.6], [1, 0], clamp);
  if (t < 12.9 || sal <= 0) return null;
  const calor = interpolate(t, [13.2, 14.2], [0, 1], clamp);
  return (
    <g transform={`translate(${IMP},${G - 830}) scale(${p})`} opacity={sal}>
      <rect x={-270} y={-200} width={540} height={400} rx={34} fill="white" stroke={TINTA} strokeWidth={6} />
      {/* filamento bajando */}
      <rect x={-22} y={-190} width={44} height={170} fill="#343a40" stroke={TINTA} strokeWidth={4} />
      {Array.from({ length: 4 }, (_, i) => {
        const y = -180 + ((t * 70 + i * 45) % 170);
        return <circle key={i} cx={(i % 2 ? 8 : -8)} cy={y} r={8} fill="#4dabf7" />;
      })}
      {/* bloque calefactor y boquilla */}
      <rect x={-90} y={-30} width={180} height={90} rx={10} fill={`rgb(${150 + 100 * calor},${120 - 40 * calor},${90 - 40 * calor})`} stroke={TINTA} strokeWidth={5} />
      <path d="M-40,60 L40,60 L14,110 L-14,110 Z" fill="#ffd43b" stroke={TINTA} strokeWidth={5} />
      {/* vapor que sale */}
      {calor > 0.5 && Array.from({ length: 6 }, (_, i) => {
        const f = (t * 0.9 + i / 6) % 1;
        const lado = i % 2 ? 1 : -1;
        return <circle key={i} cx={lado * (60 + f * 140)} cy={90 - f * 180} r={14 + f * 26} fill="#f1f3f5" stroke="#adb5bd" strokeWidth={3} opacity={1 - f} />;
      })}
      {/* hilo de plástico fundido */}
      <path d={`M0,110 Q${Math.sin(t * 6) * 10},150 0,185`} fill="none" stroke="#343a40" strokeWidth={10} strokeLinecap="round" />
      <text x={170} y={-140} textAnchor="middle" fontFamily="Rotulo" fontSize={36} fill="#e03131">{calor > 0.5 ? "¡fsss!" : ""}</text>
    </g>
  );
};

/** Hilos, burbujas y «¡crac!» sobre la pieza mal impresa. */
const Defectos: React.FC = () => {
  const t = useT();
  const a = interpolate(t, [16.6, 17.2, 20.6, 21.0], [0, 1, 1, 0], clamp);
  if (a <= 0) return null;
  const k = interpolate(t, [17.0, 19.6], [0, 1], clamp);
  const crac = (d: number) => t > d && t < d + 0.5;
  return (
    <g opacity={a}>
      {Array.from({ length: 7 }, (_, i) => {
        if (k < i / 7) return null;
        const y = G - 345 - i * 18;
        const x1 = IMP - 40 - (i % 3) * 20, x2 = IMP + 40 + (i % 2) * 30;
        return <path key={i} d={`M${x1},${y} Q${IMP - 150 + i * 12},${y + 30} ${IMP - 170},${y + 50 - i * 4} M${x2},${y} Q${IMP + 150 - i * 10},${y + 28} ${IMP + 175},${y + 46}`} fill="none" stroke="#343a40" strokeWidth={2.5} />;
      })}
      {[[-20, -360], [22, -390], [-12, -420], [16, -440]].map(([dx, dy], i) => (
        k > i / 4 ? <circle key={i} cx={IMP + dx} cy={G + dy} r={7} fill="#868e96" stroke={TINTA} strokeWidth={2} /> : null
      ))}
      {[[17.2, -210, -640], [18.4, 200, -700], [19.4, -160, -760]].map(([d, dx, dy], i) => (
        crac(d) ? (
          <g key={i} transform={`translate(${IMP + dx},${G + dy}) rotate(${i % 2 ? 8 : -8})`}>
            <path d="M-90,-40 L-40,-55 L-20,-90 L10,-55 L70,-70 L50,-25 L95,0 L45,20 L60,60 L5,35 L-30,70 L-40,25 L-95,15 L-55,-10 Z" fill="#ffd43b" stroke={TINTA} strokeWidth={4} />
            <text x={0} y={14} textAnchor="middle" fontFamily="Rotulo" fontSize={40} fill={TINTA}>¡crac!</text>
          </g>
        ) : null
      ))}
    </g>
  );
};

/** Secadora de filamento con la bobina dentro y el agua saliendo como vapor. */
const Secadora: React.FC = () => {
  const t = useT();
  const p = usePop(20.6);
  if (t < 20.6) return null;
  const dentro = t > 22.0 && t < 24.6;
  const vapor = interpolate(t, [22.2, 22.6, 24.0, 24.5], [0, 1, 1, 0], clamp);
  return (
    <g transform={`translate(${SEC},${MESA}) scale(${p})`}>
      <rect x={-180} y={-300} width={360} height={300} rx={26} fill="#f1f3f5" stroke={TINTA} strokeWidth={6} />
      <rect x={-140} y={-262} width={280} height={190} rx={16} fill={dentro ? "#ffe8cc" : "#dee2e6"} stroke={TINTA} strokeWidth={4} />
      {dentro && (
        <g transform="translate(0,-167)">
          <circle r={84} fill="#e9ecef" stroke={TINTA} strokeWidth={4} />
          <circle r={70} fill="#343a40" />
          <circle r={70} fill="#4dabf7" opacity={humedad(t) * 0.55} />
          <circle r={30} fill="#e9ecef" stroke={TINTA} strokeWidth={3} />
        </g>
      )}
      <rect x={-140} y={-56} width={150} height={40} rx={8} fill={TINTA} />
      <text x={-65} y={-26} textAnchor="middle" fontFamily="Sans800" fontSize={26} fill="#ff922b">{dentro ? "SECANDO" : "LISTO"}</text>
      <circle cx={90} cy={-36} r={22} fill="#ff922b" stroke={TINTA} strokeWidth={4} />
      {vapor > 0 && Array.from({ length: 5 }, (_, i) => {
        const f = (t * 0.7 + i / 5) % 1;
        return <circle key={i} cx={-90 + i * 45 + Math.sin(t * 3 + i) * 12} cy={-320 - f * 260} r={12 + f * 22} fill="#a5d8ff" opacity={vapor * (1 - f)} />;
      })}
    </g>
  );
};

/** Bolsa cerrada con gel de sílice. */
const BolsaCerrada: React.FC = () => {
  const t = useT();
  const p = usePop(23.0);
  if (t < 23.0) return null;
  return (
    <g transform={`translate(${SEC + 330},${MESA}) scale(${p})`}>
      <rect x={-95} y={-250} width={190} height={250} rx={14} fill="#e7f5ff" stroke={TINTA} strokeWidth={5} opacity={0.95} />
      <rect x={-95} y={-250} width={190} height={22} fill="#74c0fc" stroke={TINTA} strokeWidth={4} />
      <circle cx={0} cy={-120} r={70} fill="#343a40" stroke={TINTA} strokeWidth={4} />
      <circle cx={0} cy={-120} r={26} fill="#e9ecef" />
      <g transform="translate(46,-48) rotate(-10)">
        <rect x={-34} y={-22} width={68} height={44} rx={6} fill="white" stroke={TINTA} strokeWidth={3} />
        <text x={0} y={8} textAnchor="middle" fontFamily="Sans800" fontSize={16} fill={TINTA}>SILICA</text>
      </g>
    </g>
  );
};

const Mesa: React.FC<{ x1: number; x2: number }> = ({ x1, x2 }) => (
  <g>
    <rect x={x1} y={MESA} width={x2 - x1} height={30} rx={6} fill="#c98b4f" stroke={TINTA} strokeWidth={5} />
    <rect x={x1 + 30} y={MESA + 30} width={22} height={G - MESA - 30} fill="#8a5a32" stroke={TINTA} strokeWidth={4} />
    <rect x={x2 - 52} y={MESA + 30} width={22} height={G - MESA - 30} fill="#8a5a32" stroke={TINTA} strokeWidth={4} />
  </g>
);

const Estante: React.FC = () => (
  <g transform={`translate(${IMP + 420},${G - 820})`}>
    <rect x={-200} y={0} width={400} height={20} rx={4} fill="#c98b4f" stroke={TINTA} strokeWidth={4} />
    {[["#ff8787", -140], ["#69db7c", -60], ["#ffd43b", 20]].map(([c, x], i) => (
      <rect key={i} x={x as number} y={-90} width={60} height={90} rx={8} fill={c as string} stroke={TINTA} strokeWidth={4} />
    ))}
    <path d="M110,0 L140,-80 L170,0 Z" fill="#748ffc" stroke={TINTA} strokeWidth={4} />
  </g>
);

const Bocadillo: React.FC<{ x: number; y: number; texto: string; desde: number; hasta: number; cola?: 1 | -1 }> = ({ x, y, texto, desde, hasta, cola = 1 }) => {
  const t = useT();
  const p = usePop(desde);
  if (t < desde || t > hasta) return null;
  const w = texto.length * 30 + 80;
  return (
    <g transform={`translate(${x},${y}) scale(${p})`}>
      <rect x={-w / 2} y={-56} width={w} height={102} rx={40} fill="white" stroke={TINTA} strokeWidth={6} />
      <path d={`M${-20 * cola},42 L${-50 * cola},92 L${20 * cola},44`} fill="white" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-22 * cola - 10} y={30} width={50} height={18} fill="white" />
      <text x={0} y={14} textAnchor="middle" fontFamily="Rotulo" fontSize={48} fill={TINTA}>{texto}</text>
    </g>
  );
};

const Mundo: React.FC = () => {
  const t = useT();
  const xMaker = tramos(t, [[0, 520], [8.4, 520], [9.4, 640], [12.6, 640], [13.6, 1000], [20.4, 1000], [21.6, 1700]]);
  const andando = (t > 8.4 && t < 9.4) || (t > 12.6 && t < 13.6) || (t > 20.4 && t < 21.6);
  return (
    <g>
      {/* pared y zócalo */}
      <rect x={-500} y={-400} width={3800} height={G + 400} fill="url(#pared)" />
      {Array.from({ length: 20 }, (_, i) => <line key={i} x1={-500 + i * 200} y1={-400} x2={-500 + i * 200} y2={G} stroke="rgba(0,0,0,0.04)" strokeWidth={60} />)}
      <rect x={-500} y={G - 40} width={3800} height={40} fill="#d9c7a7" stroke={TINTA} strokeWidth={3} />
      <Ventana />
      <Estante />
      {/* cuadro de piezas impresas */}
      <g transform={`translate(${SEC + 330},${G - 760})`}>
        <rect x={-110} y={-80} width={220} height={160} rx={10} fill="#fff9db" stroke={TINTA} strokeWidth={5} />
        <path d="M-60,40 L-20,-30 L20,10 L50,-20 L80,40 Z" fill="#4dabf7" stroke={TINTA} strokeWidth={3} />
      </g>
      {/* suelo de madera */}
      <rect x={-500} y={G} width={3800} height={1200} fill="#b98a5b" />
      {Array.from({ length: 14 }, (_, i) => <line key={i} x1={-500} y1={G + 40 + i * 60} x2={3300} y2={G + 40 + i * 60} stroke="#a2774c" strokeWidth={4} />)}
      {Array.from({ length: 40 }, (_, i) => <line key={`v${i}`} x1={-500 + (i % 20) * 190 + (Math.floor(i / 20) * 95)} y1={G + 40 + Math.floor(i / 20) * 60} x2={-500 + (i % 20) * 190 + (Math.floor(i / 20) * 95)} y2={G + 100 + Math.floor(i / 20) * 60} stroke="#a2774c" strokeWidth={4} />)}
      <Mesa x1={620} x2={1640} />
      <Mesa x1={1820} x2={2560} />
      <BolsaAbierta />
      <Impresora3D x={IMP} y={MESA - 42} escala={0.7} desde={1.0} hasta={20.0} pieza="#343a40" forma="jarron" />
      <Higrometro />
      <Gotas />
      <Secadora />
      <BolsaCerrada />
      <BobinaSuelta />
      {t > 25.2 && <Bobina x={SEC - 40} y={G - 640} escala={1.05} desde={25.4} color="#2b2233" girar />}
      <Personaje x={xMaker} y={G + 60} tipo="ingeniero" mira={1} andando={andando}
        brazo={t < 3.8 ? "arriba" : (t > 5.0 && t < 8.2) || (t > 9.6 && t < 12.4) || (t > 13.8 && t < 16.2) || (t > 22.0 && t < 25.0) || t > 26.0 ? "señalar" : "abajo"}
        boca={t < 3.8 ? "o" : t > 16.6 && t < 20.4 ? "o" : t > 22 ? "sonrisa" : "hablando"} escala={1.1} />
      <Bocadillo x={xMaker + 140} y={G - 560} texto="¿otra vez hilos?" desde={1.4} hasta={3.9} cola={1} />
      <Bocadillo x={xMaker + 120} y={G - 560} texto="¡Ahora sí!" desde={31.0} hasta={33.6} cola={1} />
      <Rotulos />
    </g>
  );
};

const Rotulos: React.FC = () => (
  <g>
    <Etiqueta x={IMP} y={G + 200} texto="¿CHASQUIDOS E HILOS?" desde={0.6} hasta={4.0} color="#ff8fab" tam={58} />
    <Etiqueta x={620} y={G + 200} texto="EL FILAMENTO ABSORBE AGUA" desde={5.2} hasta={8.4} color="#a5d8ff" tam={46} />
    <Etiqueta x={BOB} y={G + 160} texto="FUERA DE LA BOLSA" sub="semanas al aire" desde={9.2} hasta={12.5} hacia={[BOB - 190, MESA - 60]} tam={50} />
    <Etiqueta x={IMP} y={G + 180} texto="AGUA → VAPOR" sub="en la boquilla caliente" desde={13.6} hasta={16.3} color="#ffd43b" tam={58} />
    <Etiqueta x={IMP} y={G + 180} texto="BURBUJAS · HILOS · RUGOSA" desde={17.0} hasta={20.3} color="#ff8787" tam={48} />
    <Etiqueta x={SEC} y={G + 160} texto="1 · SECAR" sub="unas horas, a baja temperatura" desde={21.0} hasta={25.3} color="#ffc078" tam={54} />
    <Etiqueta x={SEC + 330} y={G + 330} texto="2 · BOLSA + SÍLICE" desde={23.2} hasta={25.3} color="#8ce99a" tam={46} />
    <Etiqueta x={SEC} y={G + 130} texto="PETG negro · 1 kg" sub="silberg3d.com" desde={25.8} hasta={29.4} color="#ffd43b" tam={56} />
    <Etiqueta x={SEC} y={G + 300} texto="7,99 €" desde={26.8} hasta={29.4} color="#8ce99a" tam={84} />
    <Etiqueta x={SEC} y={G + 160} texto="ENVÍO GRATIS" sub="en España desde 79,99 €" desde={29.8} hasta={33.6} color="#8ce99a" tam={66} />
  </g>
);

export const secar_filamento: DefVideo = {
  id: "secar_filamento",
  D: [0, 4.2, 8.6, 12.6, 16.4, 20.4, 25.4, 29.6, 33.4],
  destacar: ["chasquidos", "hilos", "agua", "humedad", "PETG", "bolsa", "vapor", "burbujas", "rugosa", "sécalo", "sílice", "silberg3d.com", "7,99", "gratis", "79,99"],
  fondo: () => "linear-gradient(#f6ead2, #efdcb9 72%)",
  camara,
  Mundo,
  defs: (
    <linearGradient id="pared" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#f3e6cc" /><stop offset="1" stopColor="#e8d4ae" />
    </linearGradient>
  ),
  sonidos: [
    [0, "whoosh"], [0.6, "pop"], [1.4, "pop"], [4.2, "whoosh"], [5.0, "pop"], [5.2, "ding"],
    [8.6, "whoosh"], [9.2, "pop"], [12.6, "whoosh"], [12.9, "pop"], [13.6, "ding"],
    [16.6, "whoosh"], [17.0, "pop"], [17.2, "golpe", 0.6], [18.4, "golpe", 0.6], [19.4, "golpe", 0.6],
    [20.6, "whoosh"], [21.0, "pop"], [22.0, "tic", 0.5], [23.0, "pop"], [23.2, "ding"],
    [25.4, "whoosh"], [25.8, "pop"], [26.8, "ding"], [29.6, "whoosh"], [29.8, "pop"], [31.0, "pop"],
  ],
  pasos: [[8.4, 9.4], [12.6, 13.6], [20.4, 21.6]],
};
