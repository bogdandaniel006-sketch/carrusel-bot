import React from "react";
import { interpolate, Easing } from "remotion";
import { Etiqueta, Personaje, Bobina, Impresora3D, tramos, useT, usePop } from "../lib";
import { DefVideo } from "../marco";

// Frases (diseño): 0 gancho (primera capa) · 4.4 boquilla muy alta · 8.8 muy baja, rasca · 13.6 truco del folio
// 18.7 limpiar con alcohol isopropílico · 23.5 primera capa más despacio · 27 PETG SILBERG · 33 envío gratis · 35.6 cierre
const G = 1400;
const TOP = 1080; // tablero del banco de trabajo
const BED = TOP - 24; // borde delantero de la cama (gigante)
const X0 = 1260; // inicio del cordón
const X1 = 1740; // fin del cordón
const NX = 1500; // boquilla en reposo
const PX = 560; // impresora pequeña
const BX = 1010; // bobina
const RAIL = 470; // carril del cabezal
const TINTA = "#2b2233";
const NARANJA = "#ff922b";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

// tramos en que la boquilla avanza a velocidad constante dejando cordón
const VIAJES: [number, number][] = [[5.0, 8.4], [9.6, 13.0], [23.8, 27.0]];

const xBoquilla = (t: number) => {
  for (const [a, b] of VIAJES) if (t >= a && t <= b) return interpolate(t, [a, b], [X0, X1]);
  return tramos(t, [[4.6, NX], [5.0, X0], [8.4, X1], [9.0, X0], [9.6, X0], [13.0, X1], [13.8, NX], [18.8, NX], [19.3, 1800], [23.2, 1800], [23.8, X0], [27.0, X1], [27.6, X1]]);
};
const hueco = (t: number) => tramos(t, [[4.4, 18], [4.9, 80], [8.6, 80], [9.3, 3], [13.4, 3], [14.0, 12], [18.6, 12], [19.2, 150], [23.3, 150], [23.8, 18]]);

const camara = (t: number) => {
  const x = tramos(t, [[0, NX], [4.2, NX], [4.6, NX], [18.4, NX], [19.0, 1560], [23.2, 1560], [23.8, NX], [26.8, NX], [28.0, 900], [32.6, 900], [33.4, 1200]]);
  const s = tramos(t, [[0, 0.95], [4.2, 0.82], [4.6, 0.8], [8.6, 0.8], [9.2, 0.88], [13.4, 0.88], [14.0, 0.95], [18.4, 0.95], [19.0, 0.8], [23.2, 0.8], [23.8, 0.82], [26.8, 0.82], [28.0, 0.8], [32.6, 0.82], [33.4, 0.62], [35.6, 0.64]]);
  const sc = Math.min(s * 1.28, 1.45);
  return { x, s: sc, y: G - (1390 - 960) / sc };
};

// ---------- taller ----------
const Pared: React.FC = () => (
  <g>
    <rect x={-600} y={-800} width={4000} height={G + 800} fill="#eadfc9" />
    <rect x={-600} y={G - 120} width={4000} height={120} fill="#dccdb0" />
    {/* panel de herramientas */}
    <g transform="translate(180,520)">
      <rect x={0} y={0} width={640} height={360} rx={10} fill="#c9a77a" stroke={TINTA} strokeWidth={5} />
      {Array.from({ length: 84 }, (_, i) => <circle key={i} cx={30 + (i % 14) * 45} cy={30 + Math.floor(i / 14) * 52} r={5} fill="#9c7c55" />)}
      <path d="M70,60 L70,250 M50,60 L90,60 L90,90 L50,90 Z" stroke={TINTA} strokeWidth={6} fill="#868e96" />
      <path d="M170,60 L210,260 M210,60 L170,260" stroke="#495057" strokeWidth={10} strokeLinecap="round" />
      <circle cx={170} cy={262} r={18} fill="none" stroke="#e03131" strokeWidth={8} /><circle cx={210} cy={262} r={18} fill="none" stroke="#e03131" strokeWidth={8} />
      <rect x={290} y={70} width={30} height={200} rx={8} fill="#ffd43b" stroke={TINTA} strokeWidth={4} />
      <rect x={300} y={40} width={10} height={40} fill="#868e96" />
      <circle cx={470} cy={160} r={80} fill="none" stroke="#2b8a3e" strokeWidth={14} />
      <circle cx={470} cy={160} r={30} fill="#c9a77a" stroke={TINTA} strokeWidth={4} />
    </g>
    {/* ventana */}
    <g transform="translate(2140,330)">
      <rect x={0} y={0} width={420} height={380} rx={10} fill="#a5d8ff" stroke={TINTA} strokeWidth={8} />
      <ellipse cx={130} cy={120} rx={70} ry={26} fill="white" /><ellipse cx={290} cy={220} rx={80} ry={28} fill="white" />
      <line x1={210} y1={0} x2={210} y2={380} stroke={TINTA} strokeWidth={8} />
      <line x1={0} y1={190} x2={420} y2={190} stroke={TINTA} strokeWidth={8} />
      <rect x={-20} y={380} width={460} height={24} rx={6} fill="#c98b4f" stroke={TINTA} strokeWidth={5} />
    </g>
    {/* estante con botes */}
    <rect x={-300} y={760} width={420} height={20} rx={6} fill="#c98b4f" stroke={TINTA} strokeWidth={4} />
    {[["#ff8787", -260], ["#74c0fc", -170], ["#ffd43b", -80], ["#8ce99a", 10]].map(([c, x], i) => (
      <rect key={i} x={x as number} y={680} width={70} height={80} rx={12} fill={c as string} stroke={TINTA} strokeWidth={4} />
    ))}
  </g>
);

const Suelo: React.FC = () => (
  <g>
    <rect x={-600} y={G} width={4000} height={1200} fill="#b98a5a" />
    {Array.from({ length: 30 }, (_, i) => <line key={i} x1={-600} y1={G + 40 + i * 70} x2={3400} y2={G + 40 + i * 70} stroke="#a0754a" strokeWidth={4} />)}
    {Array.from({ length: 60 }, (_, i) => <line key={`v${i}`} x1={-560 + (i % 20) * 200 + (Math.floor(i / 20) % 2) * 100} y1={G + 40 + Math.floor(i / 20) * 70} x2={-560 + (i % 20) * 200 + (Math.floor(i / 20) % 2) * 100} y2={G + 110 + Math.floor(i / 20) * 70} stroke="#a0754a" strokeWidth={4} />)}
  </g>
);

const Banco: React.FC = () => (
  <g>
    {[200, 1100, 1920].map((x) => <rect key={x} x={x} y={TOP + 40} width={40} height={G - TOP - 30} fill="#8a5a33" stroke={TINTA} strokeWidth={4} />)}
    <rect x={190} y={G - 120} width={1780} height={22} fill="#8a5a33" stroke={TINTA} strokeWidth={4} />
    <rect x={150} y={TOP} width={1840} height={44} rx={6} fill="#c98b4f" stroke={TINTA} strokeWidth={5} />
    <rect x={150} y={TOP + 44} width={1840} height={14} fill="#a8703f" stroke={TINTA} strokeWidth={3} />
  </g>
);

// ---------- cama y boquilla gigantes ----------
const HUELLAS: [number, number][] = [[1330, BED - 32], [1490, BED - 40], [1650, BED - 28]];

const Cama: React.FC = () => {
  const t = useT();
  const xTrapo = interpolate(t, [20.2, 22.4], [1150, 1850], clamp);
  return (
    <g>
      <path d={`M1180,${BED} L1820,${BED} L1780,${BED - 64} L1220,${BED - 64} Z`} fill="#4dabf7" stroke={TINTA} strokeWidth={5} />
      <rect x={1180} y={BED} width={640} height={24} fill="#1f6feb" stroke={TINTA} strokeWidth={5} />
      {/* surcos que deja la boquilla demasiado baja */}
      {t > 9.8 && t < 13.6 && (
        <line x1={X0} y1={BED - 2} x2={Math.min(xBoquilla(t), X1)} y2={BED - 2} stroke="#1864ab" strokeWidth={4} strokeDasharray="14 8" />
      )}
      {/* huellas de grasa */}
      {t > 18.9 && t < 23.6 &&
        HUELLAS.map(([x, y], i) => {
          const a = xTrapo > x + 40 ? 0 : interpolate(t, [18.9 + i * 0.25, 19.3 + i * 0.25], [0, 1], clamp);
          return (
            <g key={i} transform={`translate(${x},${y}) scale(1,0.45)`} opacity={a}>
              {[34, 25, 16, 7].map((r) => <ellipse key={r} rx={r} ry={r * 1.25} fill="none" stroke="#e6c27a" strokeWidth={5} />)}
            </g>
          );
        })}
      {/* brillo tras limpiar */}
      {t > 22.4 && t < 23.6 &&
        [1300, 1500, 1700].map((x, i) => {
          const s = Math.max(0, Math.sin((t - 22.4) * 5 + i));
          return <path key={i} transform={`translate(${x},${BED - 34}) scale(${s})`} d="M0,-24 L6,-6 L24,0 L6,6 L0,24 L-6,6 L-24,0 L-6,-6 Z" fill="white" />;
        })}
      {/* trapo */}
      {t > 19.8 && t < 22.9 && (
        <g transform={`translate(${xTrapo},${BED - 40}) rotate(${Math.sin(t * 12) * 6})`}>
          <path d="M-60,-20 Q-30,-40 0,-24 Q30,-40 60,-20 L55,20 Q25,30 0,18 Q-25,30 -55,20 Z" fill="#ffa8a8" stroke={TINTA} strokeWidth={4} />
        </g>
      )}
    </g>
  );
};

const Cordon: React.FC = () => {
  const t = useT();
  const fin = Math.min(xBoquilla(t), X1);
  // demasiado alta: gotas redondas que no se pegan
  if (t >= 5.0 && t < 8.8) {
    const n = Math.max(0, Math.floor((fin - X0) / 28));
    return (
      <g>
        {Array.from({ length: n }, (_, i) => {
          const dy = [0, -10, -4, -16, -2][i % 5];
          return <circle key={i} cx={X0 + i * 28 + ((i * 7) % 9)} cy={BED - 14 + dy} r={13} fill={NARANJA} stroke={TINTA} strokeWidth={3} />;
        })}
        <path d={`M${fin},${BED - hueco(t)} Q${fin - 20},${BED - 40} ${X0 + n * 28 - 10},${BED - 20}`} fill="none" stroke={NARANJA} strokeWidth={10} strokeLinecap="round" />
      </g>
    );
  }
  // demasiado baja: hilillo aplastado
  if (t >= 9.6 && t < 13.6) {
    return <rect x={X0} y={BED - 5} width={Math.max(0, fin - X0)} height={5} fill={NARANJA} stroke={TINTA} strokeWidth={1.5} />;
  }
  // buena primera capa: cordón ancho y plano
  if (t >= 23.8) {
    return (
      <g>
        <rect x={X0 - 8} y={BED - 18} width={Math.max(0, fin - X0 + 8)} height={18} rx={9} fill={NARANJA} stroke={TINTA} strokeWidth={3} />
        <rect x={X0} y={BED - 15} width={Math.max(0, fin - X0 - 8)} height={4} rx={2} fill="#ffc078" />
      </g>
    );
  }
  return null;
};

const Folio: React.FC = () => {
  const t = useT();
  if (t < 14.0 || t > 18.9) return null;
  const entra = interpolate(t, [14.2, 15.0], [-500, 0], { ...clamp, easing: Easing.out(Easing.cubic) });
  const sale = interpolate(t, [18.2, 18.8], [0, -600], clamp);
  const vaiven = t > 15.2 && t < 18.0 ? Math.sin((t - 15.2) * 7) * 60 : 0;
  const x = NX - 120 + entra + sale + vaiven;
  const rozando = vaiven !== 0;
  return (
    <g>
      <path d={`M${x - 220},${BED} L${x + 180},${BED} L${x + 160},${BED - 12} L${x - 200},${BED - 12} Z`} fill="white" stroke={TINTA} strokeWidth={4} />
      {[0, 1, 2].map((i) => <line key={i} x1={x - 170 + i * 20} y1={BED - 6} x2={x - 40 + i * 20} y2={BED - 6} stroke="#adb5bd" strokeWidth={2} />)}
      {rozando && (
        <g opacity={0.5 + 0.5 * Math.abs(Math.sin(t * 20))}>
          <path d={`M${NX - 50},${BED - 30} q-10,-10 -20,0 q-10,10 -20,0`} fill="none" stroke="#e03131" strokeWidth={5} />
          <path d={`M${NX + 50},${BED - 30} q10,-10 20,0 q10,10 20,0`} fill="none" stroke="#e03131" strokeWidth={5} />
        </g>
      )}
    </g>
  );
};

const Boquilla: React.FC = () => {
  const t = useT();
  const x = xBoquilla(t);
  const yTip = BED - hueco(t);
  const rasca = t > 9.8 && t < 13.2 && (t * 3) % 1 < 0.5;
  return (
    <g>
      <rect x={1000} y={RAIL - 26} width={1000} height={30} rx={8} fill="#868e96" stroke={TINTA} strokeWidth={5} />
      <g transform={`translate(${x},${yTip})`}>
        <rect x={-46} y={RAIL - yTip - 50} width={92} height={70} rx={10} fill="#f8f9fa" stroke={TINTA} strokeWidth={5} />
        <rect x={-18} y={RAIL - yTip + 20} width={36} height={yTip - RAIL - 350} fill="#ced4da" stroke={TINTA} strokeWidth={4} />
        {Array.from({ length: 5 }, (_, i) => <rect key={i} x={-60} y={-330 + i * 18} width={120} height={9} rx={3} fill="#adb5bd" stroke={TINTA} strokeWidth={2} />)}
        <rect x={-95} y={-235} width={190} height={115} rx={10} fill="#ced4da" stroke={TINTA} strokeWidth={5} />
        <rect x={-80} y={-220} width={60} height={30} rx={6} fill="#ff6b6b" stroke={TINTA} strokeWidth={3} />
        <path d="M-60,-120 L60,-120 L16,0 L-16,0 Z" fill="#e0a43a" stroke={TINTA} strokeWidth={5} />
        <path d="M-30,-110 L-6,-12" stroke="#f5d488" strokeWidth={6} strokeLinecap="round" />
      </g>
      {rasca &&
        Array.from({ length: 6 }, (_, i) => {
          const a = Math.PI + (i / 5) * Math.PI;
          return <line key={i} x1={x + Math.cos(a) * 18} y1={BED + Math.sin(a) * 18} x2={x + Math.cos(a) * 60} y2={BED + Math.sin(a) * 60} stroke="#ffd43b" strokeWidth={6} strokeLinecap="round" />;
        })}
      {/* indicador del hueco cuando está demasiado alta */}
      {t > 5.2 && t < 8.6 && (
        <g transform={`translate(${x + 70},0)`}>
          <line x1={0} y1={BED - 76} x2={0} y2={BED - 4} stroke="#e03131" strokeWidth={6} />
          <path d={`M-12,${BED - 64} L0,${BED - 78} L12,${BED - 64} M-12,${BED - 16} L0,${BED - 2} L12,${BED - 16}`} fill="none" stroke="#e03131" strokeWidth={6} strokeLinecap="round" />
        </g>
      )}
    </g>
  );
};

const Alcohol: React.FC = () => {
  const t = useT();
  const p = usePop(19.0);
  if (t < 19.0 || t > 23.6) return null;
  return (
    <g transform={`translate(1900,${TOP}) scale(${p})`}>
      <rect x={-50} y={-200} width={100} height={200} rx={20} fill="#e7f5ff" stroke={TINTA} strokeWidth={5} />
      <rect x={-20} y={-240} width={40} height={44} rx={6} fill="#1c7ed6" stroke={TINTA} strokeWidth={4} />
      <rect x={-40} y={-140} width={80} height={60} rx={8} fill="white" stroke={TINTA} strokeWidth={3} />
      <text x={0} y={-98} textAnchor="middle" fontFamily="Rotulo" fontSize={30} fill="#1c7ed6">IPA</text>
    </g>
  );
};

/** Tarjeta con velocímetro: la aguja baja a «lento». */
const Velocimetro: React.FC = () => {
  const t = useT();
  const p = usePop(23.9);
  if (t < 23.9 || t > 27.2) return null;
  const ang = interpolate(t, [24.3, 25.3], [60, -55], { ...clamp, easing: Easing.out(Easing.back(1.6)) });
  return (
    <g transform={`translate(1860,700) scale(${p})`}>
      <rect x={-150} y={-120} width={300} height={200} rx={28} fill="white" stroke={TINTA} strokeWidth={6} />
      <path d="M-100,40 A100,100 0 0 1 -50,-47" fill="none" stroke="#8ce99a" strokeWidth={22} />
      <path d="M-50,-47 A100,100 0 0 1 50,-47" fill="none" stroke="#ffd43b" strokeWidth={22} />
      <path d="M50,-47 A100,100 0 0 1 100,40" fill="none" stroke="#ff8787" strokeWidth={22} />
      <line x1={0} y1={40} x2={0} y2={-70} stroke={TINTA} strokeWidth={8} strokeLinecap="round" transform={`rotate(${ang},0,40)`} />
      <circle cx={0} cy={40} r={14} fill={TINTA} />
      <text x={0} y={-80} textAnchor="middle" fontFamily="Rotulo" fontSize={30} fill={TINTA}>velocidad</text>
    </g>
  );
};

const Marca: React.FC<{ x: number; y: number; ok: boolean; desde: number; hasta: number }> = ({ x, y, ok, desde, hasta }) => {
  const t = useT();
  const p = usePop(desde);
  if (t < desde || t > hasta) return null;
  return (
    <g transform={`translate(${x},${y}) scale(${p})`}>
      <circle r={52} fill={ok ? "#40c057" : "#fa5252"} stroke={TINTA} strokeWidth={6} />
      {ok ? (
        <path d="M-24,2 L-6,22 L26,-18" fill="none" stroke="white" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />
      ) : (
        <path d="M-20,-20 L20,20 M20,-20 L-20,20" fill="none" stroke="white" strokeWidth={12} strokeLinecap="round" />
      )}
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

const Mundo: React.FC = () => {
  const t = useT();
  const xNina = tramos(t, [[27.2, 2020], [28.8, 1250]]);
  const andando = t > 27.2 && t < 28.8;
  const brazo = andando ? "abajo" : (t > 14.2 && t < 18.2) || (t > 28.9 && t < 33) ? "señalar" : t > 26.0 && t < 27.2 ? "arriba" : "abajo";
  const boca = t > 4.6 && t < 8.6 ? "o" : t > 9.8 && t < 13.4 ? "o" : t > 25.8 ? "sonrisa" : t > 14.2 && t < 18 ? "hablando" : "cerrada";
  return (
    <g>
      <Pared />
      <Suelo />
      <Banco />
      <Cama />
      <Cordon />
      <Folio />
      <Boquilla />
      <Alcohol />
      <Velocimetro />
      <Impresora3D x={PX} y={TOP - 60} escala={0.8} desde={27.6} hasta={32.6} pieza={NARANJA} forma="figura" />
      <Bobina x={BX} y={TOP - 92} escala={0.6} desde={28.2} color={TINTA} girar={t > 28.2 && t < 29.6} />
      <Personaje x={xNina} y={G + 70} tipo="nina" mira={-1} andando={andando} brazo={brazo} boca={boca} escala={0.95} />
      <Rotulos />
    </g>
  );
};

const Rotulos: React.FC = () => (
  <g>
    <Etiqueta x={NX - 220} y={TOP + 190} texto="1ª CAPA" sub="la más importante" desde={0.6} hasta={4.2} hacia={[NX, BED - 6]} tam={60} />
    <Etiqueta x={NX + 120} y={TOP + 320} texto="¿éxito o fallo?" desde={1.8} hasta={4.2} color="#ff8fab" tam={46} />
    <Etiqueta x={NX} y={TOP + 190} texto="DEMASIADO ALTA" sub="cae redondo y no se pega" desde={5.4} hasta={8.6} color="#ff8787" tam={56} />
    <Marca x={NX + 300} y={BED - 200} ok={false} desde={6.2} hasta={8.6} />
    <Etiqueta x={NX} y={TOP + 190} texto="DEMASIADO BAJA" sub="aplasta y rasca la cama" desde={9.9} hasta={13.4} color="#ff8787" tam={56} />
    <Marca x={NX + 300} y={BED - 200} ok={false} desde={10.6} hasta={13.4} />
    <Etiqueta x={NX} y={TOP + 190} texto="EL TRUCO DEL FOLIO" sub="que roce un poco" desde={14.4} hasta={18.4} tam={56} />
    <Etiqueta x={1560} y={TOP + 190} texto="ALCOHOL ISOPROPÍLICO" sub="quita la grasa de los dedos" desde={19.4} hasta={23.2} color="#a5d8ff" tam={50} />
    <Etiqueta x={NX - 120} y={TOP + 190} texto="1ª CAPA MÁS DESPACIO" sub="para que agarre" desde={24.2} hasta={27.0} color="#8ce99a" tam={50} />
    <Marca x={X1 + 60} y={BED - 120} ok desde={26.4} hasta={27.6} />
    <Bocadillo x={1720} y={TOP + 20} texto="¡Se pega!" desde={26.0} hasta={27.4} cola={1} />
    <Etiqueta x={BX - 40} y={TOP + 190} texto="PETG · 1 kg · 7,99 €" sub="silberg3d.com" desde={29.0} hasta={33.0} hacia={[BX, TOP - 60]} color="#ffd43b" tam={52} />
    <Etiqueta x={1200} y={TOP + 200} texto="ENVÍO GRATIS" sub="en España desde 79,99 €" desde={33.4} color="#8ce99a" tam={70} />
  </g>
);

export const primera_capa: DefVideo = {
  id: "primera_capa",
  D: [0, 4.4, 8.8, 13.6, 18.7, 23.5, 27.0, 33.0, 35.6],
  destacar: ["primera", "capa", "alta", "baja", "rasca", "folio", "roce", "alcohol", "isopropílico", "grasa", "despacio", "silberg3d.com", "PETG", "7,99", "gratis", "79,99"],
  fondo: () => "linear-gradient(#f3e3c7, #ecd6b0 72%)",
  camara,
  Mundo,
  sonidos: [
    [0, "whoosh"], [0.6, "pop"], [1.8, "pop"], [4.4, "whoosh"], [5.4, "pop"], [6.2, "golpe", 0.5], [8.8, "whoosh"], [9.9, "pop"], [10.6, "golpe", 0.5],
    [11.0, "tic", 0.4], [12.0, "tic", 0.4], [13.6, "whoosh"], [14.2, "whoosh", 0.5], [14.4, "pop"], [16.0, "tic", 0.4], [17.0, "tic", 0.4],
    [18.7, "whoosh"], [19.0, "pop"], [19.4, "pop"], [20.2, "whoosh", 0.4], [22.5, "ding"], [23.5, "whoosh"], [23.9, "pop"], [24.2, "pop"], [26.0, "pop"], [26.4, "ding"],
    [27.0, "whoosh"], [27.6, "pop"], [28.2, "pop"], [29.0, "ding"], [33.0, "whoosh"], [33.4, "ding"],
  ],
  pasos: [[27.2, 28.8]],
};
