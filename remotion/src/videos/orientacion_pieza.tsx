import React from "react";
import { interpolate, Easing } from "remotion";
import { Etiqueta, Personaje, Bobina, Impresora3D, tramos, useT, usePop } from "../lib";
import { DefVideo } from "../marco";

// Frases (diseño): 0 gancho (mismo gancho, ¿aguanta?) · 5.4 de pie → ¡crac! · 10.4 capas como tortitas
// 14.8 capa fuerte / unión débil · 20.2 el peso separa las uniones · 24.8 imprimir tumbado
// 29.4 ahora aguanta + PETG SILBERG · 37 preparado en 72 h · 39.6 cierre
const G = 1400;
const TOP = 1080; // tablero del banco de trabajo
const PY = G - 760; // altura de los colgadores
const H1 = 480; // gancho impreso de pie
const H2 = 1020; // gancho impreso tumbado
const BX = 1800; // centro de la zona impresora + tortitas
const FX = 2740; // cama con el gancho tumbado
const CAIDA = 165; // de colgada a apoyada en el suelo
const TINTA = "#2b2233";
const NARANJA = "#ff922b";
const OSCURO = "#d9480f";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const camara = (t: number) => {
  const x = tramos(t, [[0, 750], [5.1, 750], [5.9, 540], [10.1, 540], [11.0, BX], [19.8, BX], [20.7, 540], [24.5, 540], [25.4, FX], [29.1, FX], [30.0, 1060], [36.6, 1090], [37.4, 1180]]);
  const s = tramos(t, [[0, 0.98], [5.1, 0.92], [5.9, 1.12], [10.1, 1.16], [11.0, 0.98], [14.6, 1.02], [19.8, 1.02], [20.7, 1.14], [24.5, 1.18], [25.4, 1.0], [29.1, 1.06], [30.0, 1.02], [36.6, 1.0], [37.4, 0.86], [39.6, 0.9]]);
  return { x, s, y: G - (1390 - 960) / s };
};

// ---------- taller ----------
const Pared: React.FC = () => (
  <g>
    <rect x={-600} y={-800} width={5000} height={G + 800} fill="#dfe9e4" />
    {Array.from({ length: 25 }, (_, i) => <rect key={i} x={-600 + i * 200} y={-800} width={100} height={G + 800} fill="#d5e2dc" />)}
    <rect x={-600} y={G - 110} width={5000} height={110} fill="#b9cdc4" />
    <rect x={-600} y={G - 116} width={5000} height={12} fill="#9db5ab" />
    {/* tabla con colgadores */}
    <rect x={230} y={PY - 50} width={1040} height={100} rx={14} fill="#c98b4f" stroke={TINTA} strokeWidth={5} />
    <path d={`M260,${PY - 20} H1240 M260,${PY + 22} H1240`} stroke="#b0743d" strokeWidth={4} />
    {/* ventana */}
    <g transform="translate(1440,400)">
      <rect x={0} y={0} width={300} height={260} rx={10} fill="#a5d8ff" stroke={TINTA} strokeWidth={8} />
      <ellipse cx={90} cy={90} rx={56} ry={22} fill="white" /><ellipse cx={210} cy={170} rx={60} ry={22} fill="white" />
      <path d="M150,0 V260 M0,130 H300" stroke={TINTA} strokeWidth={7} />
      <rect x={-18} y={260} width={336} height={22} rx={6} fill="#c98b4f" stroke={TINTA} strokeWidth={5} />
    </g>
    {/* estantes con botes y piezas */}
    {[2060, 3120].map((x) => (
      <g key={x}>
        <rect x={x} y={640} width={300} height={20} rx={6} fill="#c98b4f" stroke={TINTA} strokeWidth={4} />
        {["#ff8787", "#74c0fc", "#ffd43b"].map((c, i) => <rect key={c} x={x + 24 + i * 90} y={566 + (i % 2) * 14} width={66} height={74 - (i % 2) * 14} rx={12} fill={c} stroke={TINTA} strokeWidth={4} />)}
      </g>
    ))}
  </g>
);

const Suelo: React.FC = () => (
  <g>
    <rect x={-600} y={G} width={5000} height={1200} fill="#b98a5a" />
    {Array.from({ length: 16 }, (_, i) => <line key={i} x1={-600} y1={G + 40 + i * 70} x2={4400} y2={G + 40 + i * 70} stroke="#a0754a" strokeWidth={4} />)}
    {Array.from({ length: 100 }, (_, i) => {
      const f = Math.floor(i / 25), x = -560 + (i % 25) * 200 + (f % 2) * 100;
      return <line key={`v${i}`} x1={x} y1={G + 40 + f * 70} x2={x} y2={G + 110 + f * 70} stroke="#a0754a" strokeWidth={4} />;
    })}
    <ellipse cx={750} cy={G + 60} rx={560} ry={44} fill="#4c6ef5" stroke={TINTA} strokeWidth={5} />
    <ellipse cx={750} cy={G + 60} rx={500} ry={34} fill="none" stroke="#bac8ff" strokeWidth={5} strokeDasharray="18 12" />
  </g>
);

const Banco: React.FC = () => (
  <g>
    {[1400, 2260, 3120].map((x) => <rect key={x} x={x} y={TOP + 40} width={40} height={G - TOP - 30} fill="#8a5a33" stroke={TINTA} strokeWidth={4} />)}
    <rect x={1390} y={G - 120} width={1780} height={22} fill="#8a5a33" stroke={TINTA} strokeWidth={4} />
    <rect x={1350} y={TOP} width={1860} height={44} rx={6} fill="#c98b4f" stroke={TINTA} strokeWidth={5} />
    <rect x={1350} y={TOP + 44} width={1860} height={14} fill="#a8703f" stroke={TINTA} strokeWidth={3} />
  </g>
);

// ---------- el gancho (origen en el colgador) ----------
const GANCHO = "M-50,34 L-50,0 A50,50 0 0 1 50,0 L50,330 A75,75 0 0 1 -100,330 L-100,292";
const CORTES = [-120, 130, 190, 250, 460];

/** Gancho impreso de pie: capas horizontales. `huecos` separa las capas del tronco; `suelto` baja el trozo roto. */
const GanchoDePie: React.FC<{ huecos: number; suelto: number }> = ({ huecos, suelto }) => (
  <g>
    {[0, 1, 2, 3].map((i) => {
      const roto = i === 3 ? suelto : 0;
      return (
        <g key={i} transform={`translate(${roto * 0.12},${i * huecos + roto}) rotate(${roto * 0.07},-25,405)`}>
          <g clipPath={`url(#corte${i})`}>
            <path d={GANCHO} fill="none" stroke={TINTA} strokeWidth={60} />
            <path d={GANCHO} fill="none" stroke={NARANJA} strokeWidth={50} />
            <g mask="url(#mascaraGancho)">
              {Array.from({ length: 36 }, (_, k) => <line key={k} x1={-150} x2={110} y1={-80 + k * 15} y2={-80 + k * 15} stroke={OSCURO} strokeWidth={3.5} />)}
            </g>
            {i < 3 && (huecos > 0 || suelto > 0) && <line x1={20} x2={80} y1={CORTES[i + 1]} y2={CORTES[i + 1]} stroke={TINTA} strokeWidth={8} />}
          </g>
        </g>
      );
    })}
  </g>
);

/** Gancho impreso tumbado: las líneas recorren toda la forma. `k` = parte ya impresa (0-1). */
const GanchoTumbado: React.FC<{ k?: number }> = ({ k = 1 }) => {
  if (k <= 0) return null;
  const dash = k < 1 ? { pathLength: 1, strokeDasharray: `${k} 2` } : {};
  return (
    <g fill="none">
      {[[60, TINTA], [50, NARANJA], [33, OSCURO], [27, NARANJA], [10, OSCURO], [4, NARANJA]].map(([w, c]) => (
        <path key={w} d={GANCHO} stroke={c as string} strokeWidth={w as number} {...dash} />
      ))}
    </g>
  );
};

const Colgador: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x},${PY})`}>
    <circle r={23} fill="#868e96" stroke={TINTA} strokeWidth={5} /><circle r={9} fill="#ced4da" />
  </g>
);

/** Mochila colgada del gancho (origen en el colgador). */
const Mochila: React.FC<{ color: string; claro: string }> = ({ color, claro }) => (
  <g transform="translate(-25,0)">
    <path d="M-26,440 Q-30,372 0,372 Q30,372 26,440" fill="none" stroke={TINTA} strokeWidth={18} />
    <path d="M-26,440 Q-30,372 0,372 Q30,372 26,440" fill="none" stroke={claro} strokeWidth={9} />
    <path d="M-92,640 L-92,500 Q-92,428 0,428 Q92,428 92,500 L92,640 Q92,662 70,662 L-70,662 Q-92,662 -92,640 Z" fill={color} stroke={TINTA} strokeWidth={6} />
    <path d="M-84,512 Q0,540 84,512" fill="none" stroke={TINTA} strokeWidth={5} />
    <rect x={-58} y={562} width={116} height={78} rx={14} fill={claro} stroke={TINTA} strokeWidth={5} />
    <path d="M-44,582 H44" stroke={TINTA} strokeWidth={4} /><circle cx={30} cy={590} r={7} fill="#ffd43b" stroke={TINTA} strokeWidth={3} />
  </g>
);

const suelto = (t: number) => tramos(t, [[8.5, 0], [8.95, CAIDA], [20.4, CAIDA], [21.1, 0], [24.1, 0], [24.5, CAIDA]]);
const huecos = (t: number) => tramos(t, [[21.8, 0], [23.6, 15], [24.1, 17], [24.3, 0]]);
const mochila1 = (t: number) => (t < 8.5 ? tramos(t, [[6.3, CAIDA], [7.1, -16], [7.4, 0]]) : suelto(t) + 3 * huecos(t));
const mochila2 = (t: number) => tramos(t, [[30.0, CAIDA], [30.8, -16], [31.1, 0]]);

const ZonaGanchos: React.FC = () => {
  const t = useT();
  const bal = (a: number) => (t > a ? Math.sin((t - a) * 5) * 4 * Math.exp(-(t - a) * 0.7) : 0);
  const tiembla = t > 7.6 && t < 8.5 ? Math.sin(t * 60) * 3 : 0;
  const rojo = interpolate(t, [21.9, 22.5, 24.1, 24.3], [0, 1, 1, 0], clamp);
  return (
    <g>
      <Colgador x={H1} /><Colgador x={H2} />
      <g transform={`translate(${H1 + tiembla},${PY})`}>
        <g transform={`translate(0,${mochila1(t)})`}><Mochila color="#1c7ed6" claro="#74c0fc" /></g>
        <GanchoDePie huecos={huecos(t)} suelto={suelto(t)} />
        {rojo > 0 && [1, 2, 3].map((i) => {
          const y = CORTES[i] + (i - 0.5) * huecos(t);
          return <path key={i} d={`M8,${y} H-26 M92,${y} H126`} stroke="#e03131" strokeWidth={9} strokeLinecap="round" opacity={rojo} />;
        })}
      </g>
      <g transform={`translate(${H2},${PY}) rotate(${bal(30.9)})`}>
        <g transform={`translate(0,${mochila2(t)})`}><Mochila color="#2b8a3e" claro="#8ce99a" /></g>
        <GanchoTumbado />
      </g>
      {/* flecha del peso */}
      {t > 21.4 && t < 24.2 && (
        <g transform={`translate(${H1 - 190},${PY + 470 + Math.sin(t * 8) * 10})`}>
          <path d="M-20,-90 H20 V10 H48 L0,70 L-48,10 H-20 Z" fill="#ff8787" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
        </g>
      )}
    </g>
  );
};

const Crac: React.FC<{ desde: number; hasta: number }> = ({ desde, hasta }) => {
  const t = useT();
  const p = usePop(desde);
  if (t < desde || t > hasta) return null;
  const pts = Array.from({ length: 24 }, (_, i) => {
    const a = (i / 24) * Math.PI * 2, r = i % 2 ? 0.72 : 1;
    return `${Math.cos(a) * 190 * r},${Math.sin(a) * 120 * r}`;
  }).join(" ");
  return (
    <g transform={`translate(${H1 + 250},${PY + 230}) scale(${p}) rotate(-8)`}>
      <polygon points={pts} fill="#ffd43b" stroke={TINTA} strokeWidth={7} strokeLinejoin="round" />
      <text x={0} y={24} textAnchor="middle" fontFamily="Rotulo" fontSize={68} fill="#e03131">¡CRAC!</text>
    </g>
  );
};

// ---------- tortitas ----------
const Tortitas: React.FC = () => {
  const t = useT();
  return (
    <g transform={`translate(2080,${TOP})`}>
      <ellipse cx={0} cy={-12} rx={170} ry={20} fill="white" stroke={TINTA} strokeWidth={5} />
      {Array.from({ length: 7 }, (_, i) => {
        const d = 11.2 + i * 0.35;
        const y = interpolate(t, [d, d + 0.3], [-420, 0], { ...clamp, easing: Easing.in(Easing.quad) });
        if (t < d) return null;
        return (
          <g key={i} transform={`translate(${i % 2 ? 6 : -6},${-36 - i * 27 + y})`}>
            <rect x={-122} y={-14} width={244} height={28} rx={14} fill="#e8a951" stroke={TINTA} strokeWidth={4} />
            <path d="M-108,-5 H108" stroke="#f8d79a" strokeWidth={6} strokeLinecap="round" />
          </g>
        );
      })}
      {t > 13.8 && (
        <g transform="translate(0,-220)">
          <path d="M-84,-2 Q-70,-22 0,-22 Q74,-22 88,-2 Q80,36 64,34 Q52,30 50,8 Q10,14 -28,8 Q-34,58 -50,56 Q-66,52 -62,8 Z" fill="#a8541c" stroke={TINTA} strokeWidth={4} />
          <rect x={-24} y={-40} width={48} height={26} rx={6} fill="#fff3bf" stroke={TINTA} strokeWidth={4} />
        </g>
      )}
    </g>
  );
};

// ---------- tarjeta: capa fuerte / unión débil ----------
const Flecha: React.FC<{ x: number; y: number; ang: number; color: string }> = ({ x, y, ang, color }) => (
  <path transform={`translate(${x},${y}) rotate(${ang})`} d="M0,-13 H44 V-32 L86,0 L44,32 V13 H0 Z" fill={color} stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
);

const Tarjeta: React.FC = () => {
  const t = useT();
  const p = usePop(15.0);
  if (t < 15.0 || t > 20.4) return null;
  const tira = Math.sin(t * 7) * 6;
  const abre = interpolate(t, [18.0, 19.2], [0, 46], { ...clamp, easing: Easing.out(Easing.cubic) });
  const unir = t > 17.5;
  return (
    <g transform={`translate(${BX},${G - 600}) scale(${p})`}>
      <rect x={-352} y={-212} width={720} height={440} rx={36} fill={TINTA} opacity={0.35} />
      <rect x={-360} y={-220} width={720} height={440} rx={36} fill="white" stroke={TINTA} strokeWidth={7} />
      {Array.from({ length: 6 }, (_, i) => (
        <rect key={i} x={-190} y={-105 + i * 35 + (i < 3 ? -abre / 2 : abre / 2)} width={380} height={33} rx={15} fill={NARANJA} stroke={TINTA} strokeWidth={4} />
      ))}
      {!unir && <><Flecha x={204 + tira} y={0} ang={0} color="#8ce99a" /><Flecha x={-204 - tira} y={0} ang={180} color="#8ce99a" /></>}
      {unir && <><Flecha x={0} y={-112 - abre / 2} ang={-90} color="#ff8787" /><Flecha x={0} y={112 + abre / 2} ang={90} color="#ff8787" /></>}
      {abre > 4 && <path d="M-180,0 l30,-9 l30,18 l30,-18 l30,18 l30,-18 l30,18 l30,-18 l30,18 l30,-18 l30,18 l30,-18 l30,9" fill="none" stroke="#e03131" strokeWidth={6} strokeLinejoin="round" />}
    </g>
  );
};

// ---------- imprimir tumbado ----------
// punto del gancho a la fracción k de su longitud (para que la boquilla siga el trazo)
const puntoGancho = (k: number): [number, number] => {
  const L = [34, Math.PI * 50, 330, Math.PI * 75, 38];
  let d = k * L.reduce((a, b) => a + b, 0);
  if (d <= L[0]) return [-50, 34 - d];
  d -= L[0];
  if (d <= L[1]) return [-50 * Math.cos(d / 50), -50 * Math.sin(d / 50)];
  d -= L[1];
  if (d <= L[2]) return [50, d];
  d -= L[2];
  if (d <= L[3]) return [-25 + 75 * Math.cos(d / 75), 330 + 75 * Math.sin(d / 75)];
  d -= L[3];
  return [-100, 330 - d];
};

const ESC = 1.1, APLASTA = 0.5, OX = FX - 180 * ESC, OY = 978;

const CamaTumbado: React.FC = () => {
  const t = useT();
  const k = interpolate(t, [25.3, 27.4], [0, 1], clamp);
  const [gx, gy] = puntoGancho(k);
  const nx = OX + gy * ESC, ny = OY - gx * ESC * APLASTA - 14;
  const sube = interpolate(t, [27.4, 27.9], [0, 130], clamp);
  const plano = (dy: number) => `translate(${OX},${OY + dy}) scale(${ESC},${ESC * APLASTA}) rotate(-90)`;
  const a = interpolate(t, [27.7, 28.1], [0, 1], clamp);
  return (
    <g>
      <path d={`M${FX - 360},${TOP - 24} L${FX + 360},${TOP - 24} L${FX + 310},${TOP - 210} L${FX - 310},${TOP - 210} Z`} fill="#4dabf7" stroke={TINTA} strokeWidth={5} />
      <rect x={FX - 360} y={TOP - 24} width={720} height={24} fill="#1f6feb" stroke={TINTA} strokeWidth={5} />
      <g transform={plano(0)}><GanchoTumbado k={k} /></g>
      <g transform={plano(-12)}><GanchoTumbado k={k} /></g>
      {a > 0 && (
        <g opacity={a}>
          <Flecha x={FX + 252 + Math.sin(t * 7) * 6} y={OY - 14} ang={0} color="#8ce99a" />
          <Flecha x={FX - 300 - Math.sin(t * 7) * 6} y={OY - 14} ang={180} color="#8ce99a" />
        </g>
      )}
      {/* carril y cabezal */}
      <rect x={FX - 430} y={TOP - 470} width={24} height={470} fill="#495057" stroke={TINTA} strokeWidth={4} />
      <rect x={FX + 406} y={TOP - 470} width={24} height={470} fill="#495057" stroke={TINTA} strokeWidth={4} />
      <rect x={FX - 430} y={ny - sube - 150} width={860} height={20} fill="#868e96" stroke={TINTA} strokeWidth={4} />
      <g transform={`translate(${nx},${ny - sube})`}>
        <rect x={-52} y={-170} width={104} height={120} rx={12} fill="#f8f9fa" stroke={TINTA} strokeWidth={5} />
        <circle cx={0} cy={-112} r={30} fill="#dee2e6" stroke={TINTA} strokeWidth={4} />
        <path d="M-26,0 H26 M0,-26 V26" transform={`translate(0,-112) rotate(${t * 500})`} stroke={TINTA} strokeWidth={7} />
        <path d="M-24,-50 H24 L8,0 H-8 Z" fill="#ffd43b" stroke={TINTA} strokeWidth={5} />
      </g>
    </g>
  );
};

const Marca: React.FC<{ x: number; y: number; desde: number; hasta: number }> = ({ x, y, desde, hasta }) => {
  const t = useT();
  const p = usePop(desde);
  if (t < desde || t > hasta) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${p})`}>
      <circle r={54} fill="#40c057" stroke={TINTA} strokeWidth={6} />
      <path d="M-24,2 L-6,22 L26,-18" fill="none" stroke="white" strokeWidth={14} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  );
};

const Caja: React.FC = () => {
  const t = useT();
  const p = usePop(37.3);
  if (t < 37.3) return null;
  return (
    <g transform={`translate(1560,${G + 90}) scale(${p})`}>
      <rect x={-130} y={-190} width={260} height={190} rx={8} fill="#d9a066" stroke={TINTA} strokeWidth={6} />
      <rect x={-22} y={-190} width={44} height={190} fill="#f1d3a5" />
      <rect x={-104} y={-84} width={208} height={54} rx={8} fill="white" stroke={TINTA} strokeWidth={4} />
      <text x={0} y={-45} textAnchor="middle" fontFamily="Rotulo" fontSize={36} fill="#1f6feb">SILBERG</text>
    </g>
  );
};

const Bocadillo: React.FC<{ x: number; y: number; texto: string; desde: number; hasta: number }> = ({ x, y, texto, desde, hasta }) => {
  const t = useT();
  const p = usePop(desde);
  if (t < desde || t > hasta) return null;
  const w = texto.length * 27 + 80;
  return (
    <g transform={`translate(${x},${y}) scale(${p})`}>
      <path d="M-20,40 L-6,92 L24,40" fill="white" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-w / 2} y={-52} width={w} height={98} rx={40} fill="white" stroke={TINTA} strokeWidth={6} />
      <rect x={-17} y={32} width={38} height={15} fill="white" />
      <text x={0} y={16} textAnchor="middle" fontFamily="Rotulo" fontSize={46} fill={TINTA}>{texto}</text>
    </g>
  );
};

const Mundo: React.FC = () => {
  const t = useT();
  const xNina = tramos(t, [[5.3, 750], [6.0, 745]]);
  const cuelga = (t > 6.2 && t < 7.3) || (t > 29.9 && t < 31.0);
  const susto = (t > 8.5 && t < 10.6) || (t > 24.1 && t < 25.2);
  return (
    <g>
      <Pared />
      <Suelo />
      <Banco />
      <Impresora3D x={1580} y={TOP - 48} escala={0.8} desde={10.9} hasta={14.6} pieza={NARANJA} forma="cubo" />
      <Tortitas />
      <CamaTumbado />
      <ZonaGanchos />
      <Crac desde={8.6} hasta={10.4} />
      <Personaje x={xNina} y={G + 80} tipo="nina" mira={t > 5.2 && t < 29.5 ? -1 : 1}
        brazo={cuelga || (t > 31.4 && t < 33) ? "arriba" : t > 21.4 && t < 24 ? "señalar" : "abajo"}
        boca={susto ? "o" : t > 31 ? "sonrisa" : t < 5 ? "hablando" : "cerrada"} escala={1.15} />
      <Personaje x={tramos(t, [[24.6, 2200], [25.5, 2330]])} y={G + 80} tipo="obrero" andando={t > 24.6 && t < 25.5} mira={t > 24.6 ? 1 : -1} brazo={(t > 15.2 && t < 20) || (t > 25.5 && t < 28) ? "señalar" : "abajo"}
        boca={t > 11 && t < 29 ? "hablando" : "sonrisa"} escala={1.2} />
      <Bobina x={1340} y={G - 50} escala={0.85} desde={32.8} color={TINTA} girar={t > 32.8 && t < 34.6} />
      <Caja />
      <Tarjeta />
      <Rotulos />
    </g>
  );
};

const Rotulos: React.FC = () => (
  <g>
    <Etiqueta x={750} y={G + 190} texto="EL MISMO GANCHO" desde={0.7} hasta={5.1} tam={60} />
    <Etiqueta x={750} y={PY + 190} texto="¿aguanta?" desde={2.6} hasta={5.1} color="#ff8fab" tam={50} />
    <Etiqueta x={540} y={G + 190} texto="IMPRESO DE PIE" desde={5.8} hasta={10.2} tam={58} />
    <Etiqueta x={BX} y={TOP + 170} texto="CAPAS APILADAS" sub="como un montón de tortitas" desde={11.6} hasta={14.7} tam={58} />
    <Etiqueta x={BX} y={TOP + 170} texto="CADA CAPA: FUERTE" desde={15.5} hasta={17.3} color="#8ce99a" tam={58} />
    <Etiqueta x={BX} y={TOP + 170} texto="LA UNIÓN: MÁS DÉBIL" desde={17.8} hasta={20.0} color="#ff8787" tam={58} />
    <Etiqueta x={H1 - 190} y={PY + 330} texto="PESO" desde={21.4} hasta={24.0} color="#ff8787" tam={50} />
    <Etiqueta x={540} y={G + 190} texto="LAS CAPAS SE SEPARAN" desde={22.4} hasta={24.6} color="#ff8787" tam={54} />
    <Etiqueta x={FX} y={TOP + 170} texto="IMPRÍMELO TUMBADO" desde={25.5} hasta={29.1} tam={60} />
    <Etiqueta x={FX} y={TOP + 300} texto="el peso sigue la capa" desde={27.8} hasta={29.1} color="#8ce99a" tam={46} />
    <Etiqueta x={1060} y={G + 190} texto="IMPRESO TUMBADO" desde={30.0} hasta={32.5} color="#8ce99a" tam={58} />
    <Marca x={H2 + 190} y={PY + 250} desde={31.3} hasta={39.6} />
    <Bocadillo x={760} y={G - 310} texto="¡Aguanta!" desde={31.5} hasta={33.0} />
    <Etiqueta x={1090} y={G + 200} texto="PETG · 1 kg · 7,99 €" sub="silberg3d.com" desde={33.4} hasta={36.8} tam={56} />
    <Etiqueta x={1180} y={G + 230} texto="PREPARADO EN 72 H" desde={37.5} color="#8ce99a" tam={70} />
  </g>
);

export const orientacion_pieza: DefVideo = {
  id: "orientacion_pieza",
  D: [0, 5.4, 10.4, 14.8, 20.2, 24.8, 29.4, 37.0, 39.6],
  destacar: ["gancho", "aguanta", "partirse", "pie", "crac", "capas", "tortitas", "fuerte", "unión", "uniones", "débil", "peso", "truco", "tumbado", "silberg3d.com", "PETG", "7,99", "72"],
  fondo: () => "linear-gradient(#dfe9e4, #d5e2dc 72%)",
  camara,
  Mundo,
  defs: (
    <>
      <mask id="mascaraGancho" maskUnits="userSpaceOnUse" x={-200} y={-200} width={400} height={800}>
        <path d={GANCHO} fill="none" stroke="white" strokeWidth={50} />
      </mask>
      {[0, 1, 2, 3].map((i) => (
        <clipPath key={i} id={`corte${i}`}><rect x={-200} y={CORTES[i]} width={400} height={CORTES[i + 1] - CORTES[i]} /></clipPath>
      ))}
    </>
  ),
  sonidos: [
    [0, "whoosh"], [0.7, "pop"], [2.6, "pop"], [5.4, "whoosh"], [5.8, "pop"], [6.4, "whoosh", 0.5], [7.2, "tic"], [8.5, "golpe"], [8.9, "golpe", 0.6],
    [10.4, "whoosh"], [11.5, "tic", 0.4], [11.6, "pop"], [12.2, "tic", 0.4], [12.9, "tic", 0.4], [13.6, "tic", 0.4], [13.8, "pop", 0.6],
    [15.0, "pop"], [15.5, "ding"], [17.8, "pop"], [18.0, "golpe", 0.5], [20.2, "whoosh"], [21.4, "pop"], [22.4, "pop"], [24.1, "golpe"],
    [24.8, "whoosh"], [25.5, "pop"], [27.4, "ding"], [27.8, "pop"], [29.4, "whoosh"], [30.0, "pop"], [30.9, "tic"], [31.3, "ding"],
    [32.8, "pop"], [33.4, "ding"], [37.0, "whoosh"], [37.3, "pop"], [37.5, "ding"],
  ],
};
