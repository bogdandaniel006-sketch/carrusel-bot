import React from "react";
import { interpolate, Easing } from "remotion";
import { Bobina, Etiqueta, Impresora3D, Personaje, tramos, useT, usePop } from "../lib";
import { DefVideo } from "../marco";

// Frases (diseño): 0 gancho · 3.4 2014 NASA sube la impresora · 8.4 capa a capa · 13.2 primera pieza: una tapa
// 18 en la Tierra diseñan la llave y envían el archivo · 23.6 la imprimen en unas horas · 27 sin esperar al cohete
// 31 la misma tecnología que en tu escritorio · 35.4 cierre
const G = 1400;
const MOD = 1350; // centro del módulo de la estación
const TIERRA = 150; // mesa en la Tierra
const TINTA = "#2b2233";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const camara = (t: number) => {
  const x = tramos(t, [[0, 1150], [3.2, 1150], [4.2, MOD], [17.6, MOD], [18.6, 450], [22.6, 600], [23.6, MOD], [26.8, MOD], [27.6, 1500], [30.8, 1500], [31.6, 1100]]);
  const s = tramos(t, [[0, 0.62], [3.2, 0.66], [4.2, 0.9], [8.2, 0.92], [8.8, 1.2], [13.0, 1.2], [13.6, 1.05], [17.6, 1.05], [18.6, 0.85], [22.6, 0.8], [23.6, 1.15], [26.8, 1.15], [27.6, 0.75], [30.8, 0.78], [31.6, 0.66], [35.4, 0.7]]);
  return { x, s, y: G - (1390 - 960) / s };
};

const Estrellas: React.FC = () => {
  const t = useT();
  return (
    <g>
      {Array.from({ length: 90 }, (_, i) => {
        const x = ((i * 211) % 3400) - 500;
        const y = ((i * 137) % 1700) - 300;
        const r = 2 + (i % 3) * 1.5;
        const a = 0.5 + 0.5 * Math.sin(t * 2 + i);
        return <circle key={i} cx={x} cy={y} r={r} fill="white" opacity={a} />;
      })}
    </g>
  );
};

/** La Tierra: un gran planeta a la izquierda, con una mesa de ingeniero encima. */
const Planeta: React.FC = () => (
  <g>
    <circle cx={TIERRA - 120} cy={G + 900} r={980} fill="#1c7ed6" stroke={TINTA} strokeWidth={8} />
    <path d={`M${TIERRA - 900},${G + 300} q200,-120 420,-40 q160,60 300,-30 q140,-80 330,10 q150,70 280,-20 L${TIERRA + 700},${G + 900} L${TIERRA - 900},${G + 900} Z`} fill="#51cf66" stroke={TINTA} strokeWidth={6} />
    <path d={`M${TIERRA - 900},${G + 40} q500,-130 1000,0`} fill="none" stroke="rgba(255,255,255,0.35)" strokeWidth={40} />
  </g>
);

const MesaTierra: React.FC = () => (
  <g transform={`translate(${TIERRA},${G + 30})`}>
    <rect x={-160} y={-120} width={320} height={22} rx={8} fill="#c98b4f" stroke={TINTA} strokeWidth={5} />
    <rect x={-140} y={-98} width={16} height={98} fill="#7a4a2a" /><rect x={124} y={-98} width={16} height={98} fill="#7a4a2a" />
    <rect x={-90} y={-250} width={180} height={120} rx={10} fill={TINTA} />
    <rect x={-78} y={-238} width={156} height={96} rx={6} fill="#e7f5ff" />
    <Llave x={0} y={-190} escala={0.5} />
    <rect x={-20} y={-130} width={40} height={14} fill={TINTA} />
  </g>
);

/** Llave de carraca (dibujo sencillo). */
const Llave: React.FC<{ x: number; y: number; escala?: number; rot?: number; color?: string }> = ({ x, y, escala = 1, rot = 0, color = "#adb5bd" }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${escala})`}>
    <rect x={-150} y={-22} width={220} height={44} rx={20} fill={color} stroke={TINTA} strokeWidth={6} />
    <circle cx={100} cy={0} r={56} fill={color} stroke={TINTA} strokeWidth={6} />
    <circle cx={100} cy={0} r={24} fill="#e9ecef" stroke={TINTA} strokeWidth={5} />
    {[0, 60, 120, 180, 240, 300].map((a) => <rect key={a} x={96} y={-30} width={8} height={10} fill={TINTA} transform={`rotate(${a} 100 0)`} />)}
  </g>
);

/** Módulo de la estación espacial visto por dentro (corte), con paneles solares fuera. */
const Modulo: React.FC = () => {
  const t = useT();
  const p = usePop(0.2);
  return (
    <g transform={`translate(${MOD},${G - 330}) scale(${p})`}>
      {/* paneles solares */}
      {[-1, 1].map((l) => (
        <g key={l} transform={`translate(${l * 920},-40)`}>
          <rect x={l > 0 ? 0 : -60} y={-14} width={60} height={28} fill="#868e96" stroke={TINTA} strokeWidth={5} />
          {[-1, 1].map((v) => (
            <g key={v} transform={`translate(${l > 0 ? 60 : -460},${v > 0 ? 30 : -330})`}>
              <rect width={400} height={300} fill="#364fc7" stroke={TINTA} strokeWidth={6} />
              {Array.from({ length: 5 }, (_, i) => <line key={i} x1={i * 80 + 80} y1={0} x2={i * 80 + 80} y2={300} stroke="#748ffc" strokeWidth={4} />)}
              {Array.from({ length: 3 }, (_, i) => <line key={i} x1={0} y1={i * 75 + 75} x2={400} y2={i * 75 + 75} stroke="#748ffc" strokeWidth={4} />)}
            </g>
          ))}
        </g>
      ))}
      {/* casco */}
      <rect x={-640} y={-360} width={1280} height={680} rx={120} fill="#dee2e6" stroke={TINTA} strokeWidth={8} />
      <rect x={-600} y={-320} width={1200} height={600} rx={90} fill="#f8f9fa" stroke={TINTA} strokeWidth={5} />
      {[-420, -140, 140, 420].map((x) => <rect key={x} x={x - 60} y={-300} width={120} height={70} rx={12} fill="#ced4da" stroke={TINTA} strokeWidth={4} />)}
      <circle cx={-470} cy={60} r={70} fill="#0b1026" stroke={TINTA} strokeWidth={7} />
      <circle cx={-490} cy={40} r={14} fill="#1c7ed6" />
      {/* bandera y rótulo */}
      <rect x={380} y={-210} width={160} height={60} rx={8} fill="white" stroke={TINTA} strokeWidth={4} />
      <text x={460} y={-168} textAnchor="middle" fontFamily="Rotulo" fontSize={34} fill="#1c7ed6">ISS</text>
      {/* suelo del módulo */}
      <rect x={-600} y={250} width={1200} height={30} fill="#adb5bd" />
      <rect x={-150} y={200 - 0} width={300} height={50} rx={8} fill="#868e96" stroke={TINTA} strokeWidth={4} opacity={t > 4 ? 1 : 0} />
    </g>
  );
};

/** Caja con la impresora que llega flotando a la estación. */
const Caja: React.FC = () => {
  const t = useT();
  if (t < 3.6 || t > 5.2) return null;
  const p = interpolate(t, [3.6, 4.8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const x = interpolate(p, [0, 1], [MOD - 1300, MOD]);
  const y = interpolate(p, [0, 1], [G - 1100, G - 220]);
  return (
    <g transform={`translate(${x},${y}) rotate(${(1 - p) * 40})`} opacity={t > 4.9 ? (5.2 - t) / 0.3 : 1}>
      <rect x={-110} y={-90} width={220} height={180} rx={10} fill="#e9c46a" stroke={TINTA} strokeWidth={6} />
      <text x={0} y={14} textAnchor="middle" fontFamily="Rotulo" fontSize={40} fill={TINTA}>3D</text>
    </g>
  );
};

/** Archivo que viaja de la Tierra a la estación. */
const Archivo: React.FC = () => {
  const t = useT();
  return (
    <g>
      {[0, 1, 2].map((i) => {
        const d = 20.2 + i * 0.6;
        const p = interpolate(t, [d, d + 1.8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        if (t < d || p >= 1) return null;
        const x0 = TIERRA, y0 = G - 300, x1 = MOD - 200, y1 = G - 420;
        const x = x0 + (x1 - x0) * p, y = y0 + (y1 - y0) * p - Math.sin(Math.PI * p) * 520;
        return (
          <g key={i} transform={`translate(${x},${y}) rotate(${p * 20 - 10})`}>
            <path d="M-36,-46 L18,-46 L36,-28 L36,46 L-36,46 Z" fill="white" stroke={TINTA} strokeWidth={5} />
            <path d="M18,-46 L18,-28 L36,-28" fill="none" stroke={TINTA} strokeWidth={5} />
            <text x={0} y={18} textAnchor="middle" fontFamily="Sans800" fontSize={20} fill="#1c7ed6">STL</text>
          </g>
        );
      })}
    </g>
  );
};

/** Cohete con repuestos que tarda meses (tachado). */
const Cohete: React.FC = () => {
  const t = useT();
  const p = usePop(27.4);
  if (t < 27.4 || t > 31.2) return null;
  const sube = interpolate(t, [27.6, 30.4], [0, -180], clamp);
  const tache = interpolate(t, [29.0, 29.5], [0, 1], clamp);
  return (
    <g transform={`translate(${1950},${G - 250 + sube}) scale(${p})`}>
      <path d="M0,-240 Q70,-150 70,40 L-70,40 Q-70,-150 0,-240 Z" fill="white" stroke={TINTA} strokeWidth={7} />
      <circle cx={0} cy={-100} r={30} fill="#74c0fc" stroke={TINTA} strokeWidth={5} />
      <path d="M-70,0 L-120,80 L-70,60 Z M70,0 L120,80 L70,60 Z" fill="#e03131" stroke={TINTA} strokeWidth={5} />
      <path d="M-34,40 L0,130 L34,40 Z" fill="#ffa94d" opacity={0.6 + 0.4 * Math.sin(t * 30)} />
      {tache > 0 && (
        <g opacity={tache}>
          <line x1={-160} y1={-260} x2={160} y2={160} stroke="#e03131" strokeWidth={22} strokeLinecap="round" />
          <line x1={160} y1={-260} x2={-160} y2={160} stroke="#e03131" strokeWidth={22} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

const Mundo: React.FC = () => {
  const t = useT();
  const flota = Math.sin(t * 1.6) * 14;
  const tapaP = usePop(13.8);
  const llaveP = usePop(26.4);
  return (
    <g>
      <Estrellas />
      <Planeta />
      <MesaTierra />
      <Personaje x={TIERRA + 260} y={G + 40} tipo="ingeniero" mira={-1} brazo={t > 18.6 && t < 22.4 ? "señalar" : "abajo"} boca={t > 18.8 && t < 20.4 ? "hablando" : "sonrisa"} escala={1.0} />
      <Modulo />
      <Caja />
      {/* primera impresión: la tapa */}
      {t >= 5.0 && t < 18.6 && <Impresora3D x={MOD + 120} y={G - 110} escala={0.62} desde={9.0} hasta={13.0} pieza="#ced4da" forma="cubo" />}
      {t > 13.8 && t < 18.6 && (
        <g transform={`translate(${MOD - 260},${G - 360 + flota}) rotate(${t * 20}) scale(${tapaP})`}>
          <rect x={-80} y={-50} width={160} height={100} rx={16} fill="#ced4da" stroke={TINTA} strokeWidth={6} />
          {[-40, 0, 40].map((x) => <circle key={x} cx={x} cy={0} r={10} fill={TINTA} />)}
        </g>
      )}
      {/* segunda impresión: la llave */}
      {t >= 23.6 && <Impresora3D x={MOD + 120} y={G - 110} escala={0.62} desde={24.0} hasta={26.4} pieza="#adb5bd" forma="figura" />}
      {t > 26.4 && <g transform={`translate(${MOD - 250},${G - 390 + flota}) scale(${llaveP})`}><Llave x={0} y={0} escala={0.9} rot={-20 + Math.sin(t * 2) * 8} /></g>}
      {/* astronauta flotando */}
      {t > 4.6 && (
        <g transform={`translate(0,${flota - 60}) rotate(${Math.sin(t * 1.2) * 6} ${MOD - 420} ${G - 200})`}>
          <Personaje x={MOD - 420} y={G - 90} tipo="ingeniero" mira={1} brazo={(t > 13.8 && t < 17.4) || t > 26.6 ? "arriba" : t > 9 && t < 13 ? "señalar" : "abajo"}
            boca={t > 26.6 && t < 28 ? "o" : t > 14 && t < 16 ? "sonrisa" : "cerrada"} escala={0.9} aparece={4.6} />
        </g>
      )}
      <Archivo />
      <Cohete />
      {t > 31.6 && <Bobina x={1700} y={G - 420} escala={0.9} desde={31.8} color="#2b2233" girar />}
      <Rotulos />
    </g>
  );
};

const Rotulos: React.FC = () => (
  <g>
    <Etiqueta x={1150} y={G - 960} texto="¿IMPRIMIR EN EL ESPACIO?" desde={0.8} hasta={3.3} color="#ffd43b" tam={58} />
    <Etiqueta x={MOD} y={G + 120} texto="2014 · NASA" sub="Estación Espacial Internacional" desde={4.4} hasta={8.3} tam={58} />
    <Etiqueta x={MOD + 120} y={G - 560} texto="CAPA A CAPA" sub="plástico derretido" desde={9.4} hasta={13.1} hacia={[MOD + 120, G - 280]} color="#8ce99a" tam={50} />
    <Etiqueta x={MOD - 260} y={G - 560} texto="1ª PIEZA FUERA DE LA TIERRA" sub="una tapa para la impresora" desde={14.2} hasta={17.5} hacia={[MOD - 260, G - 410]} tam={46} />
    <Etiqueta x={TIERRA + 120} y={G - 520} texto="DISEÑO EN LA TIERRA" sub="llave de carraca" desde={18.8} hasta={22.5} hacia={[TIERRA, G - 220]} color="#a5d8ff" tam={46} />
    <Etiqueta x={MOD} y={G + 120} texto="IMPRESA EN UNAS HORAS" desde={26.6} hasta={30.6} color="#ffd43b" tam={56} />
    <Etiqueta x={1950} y={G + 40} texto="NADA DE ESPERAR MESES" desde={29.4} hasta={31.2} color="#ff8787" tam={50} />
    <Etiqueta x={1100} y={G - 980} texto="LA MISMA TECNOLOGÍA" sub="que en tu escritorio" desde={31.8} hasta={35.4} color="#8ce99a" tam={58} />
  </g>
);

export const impresion_espacio: DefVideo = {
  id: "impresion_espacio",
  D: [0, 3.4, 8.4, 13.2, 18.0, 23.6, 27.0, 31.0, 35.4],
  destacar: ["espacio", "2014", "NASA", "Estación", "capa", "primera", "tapa", "llave", "archivo", "horas", "meses", "cohete", "escritorio"],
  fondo: () => "linear-gradient(#070b1f, #1b2350 70%, #243b6b)",
  camara,
  Mundo,
  sonidos: [
    [0, "whoosh"], [0.8, "pop"], [3.4, "whoosh"], [3.6, "whoosh", 0.5], [4.4, "pop"], [4.8, "golpe", 0.6],
    [8.4, "whoosh"], [9.4, "pop"], [9.6, "tic", 0.4], [10.6, "tic", 0.4], [11.6, "tic", 0.4], [12.8, "ding"],
    [13.2, "whoosh"], [13.8, "pop"], [14.2, "pop"], [18.0, "whoosh"], [18.8, "pop"], [20.2, "whoosh", 0.5], [20.8, "whoosh", 0.4], [21.4, "whoosh", 0.4], [22.0, "ding"],
    [23.6, "whoosh"], [24.2, "tic", 0.4], [25.2, "tic", 0.4], [26.4, "ding"], [26.6, "pop"],
    [27.0, "whoosh"], [27.4, "pop"], [29.0, "golpe"], [29.4, "pop"], [31.0, "whoosh"], [31.8, "pop"], [32.2, "ding"],
  ],
};
