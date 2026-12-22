import React from "react";
import { interpolate, Easing } from "remotion";
import { Etiqueta, Personaje, Bobina, Impresora3D, tramos, useT, usePop } from "../lib";
import { DefVideo } from "../marco";

// Frases (diseño): 0 gancho (telarañas entre piezas) · 5.1 se llaman hilos: la boquilla viaja
// 9.5 el plástico sigue goteando · 13.9 retracción: tira del filamento hacia atrás
// 19 baja la presión, deja de gotear · 22.7 bajar temperatura + filamento seco
// 28.1 piezas limpias + PETG SILBERG · 33.5 envío gratis · 36.2 cierre
const G = 1400;
const TOP = 1120; // tablero de los bancos
const PX = 1000; // impresora grande (la de los hilos)
const EX = 1880; // tarjeta del extrusor (retracción)
const EY = 840;
const TX = 1640; // termómetro
const B2 = 2650; // segundo banco: impresora pequeña + bobina
const TINTA = "#2b2233";
const NARANJA = "#ff922b";
const HILO = "#ffa94d";
const FIN_HILOS = 19.0; // desde aquí la retracción está activada: no salen hilos nuevos
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const altura = (t: number) => interpolate(t, [0, 30], [60, 230], clamp);
const limpio = (t: number) => interpolate(t, [28.3, 29.3], [0, 1], clamp);

/** Posición de la boquilla: imprime en la torre izquierda, viaja, imprime en la derecha, vuelve. */
const PERIODO = 2.4;
const boquilla = (t: number) => {
  const f = (t % PERIODO) / PERIODO;
  if (f < 0.29) return { x: -170 - 40 * Math.cos((2 * Math.PI * f) / 0.29), viaje: 0 };
  if (f < 0.5) { const u = (f - 0.29) / 0.21; return { x: -210 + 340 * Easing.inOut(Easing.quad)(u), viaje: 1 }; }
  if (f < 0.79) return { x: 170 - 40 * Math.cos((2 * Math.PI * (f - 0.5)) / 0.29), viaje: 0 };
  const u = (f - 0.79) / 0.21;
  return { x: 130 - 340 * Easing.inOut(Easing.quad)(u), viaje: -1 };
};

const camara = (t: number) => {
  const x = tramos(t, [[0, PX], [9.4, PX], [10.1, PX], [13.7, PX], [14.5, 1500], [22.5, 1500], [23.3, 1250], [28.0, 1250], [28.4, PX], [29.6, PX], [30.4, B2], [36.2, B2]]);
  const s = tramos(t, [[0, 1.0], [5.1, 1.02], [9.4, 1.05], [10.1, 1.55], [13.7, 1.6], [14.5, 0.85], [22.5, 0.88], [23.3, 0.92], [28.0, 0.94], [28.4, 1.0], [29.6, 1.0], [30.4, 0.95], [36.2, 0.98]]);
  return { x, s, y: G - (1390 - 960) / s };
};

// ---------- habitación maker ----------
const Pared: React.FC = () => (
  <g>
    <rect x={-600} y={-800} width={4600} height={G + 800} fill="#e8e3f3" />
    {Array.from({ length: 23 }, (_, i) => <rect key={i} x={-600 + i * 200} y={-800} width={100} height={G + 800} fill="#e0daee" />)}
    <rect x={-600} y={G - 100} width={4600} height={100} fill="#cfc6e3" />
    {/* ventana */}
    <g transform="translate(140,420)">
      <rect x={0} y={0} width={300} height={280} rx={10} fill="#a5d8ff" stroke={TINTA} strokeWidth={8} />
      <ellipse cx={90} cy={90} rx={56} ry={22} fill="white" /><ellipse cx={210} cy={180} rx={60} ry={22} fill="white" />
      <path d="M150,0 V280 M0,140 H300" stroke={TINTA} strokeWidth={7} />
      <rect x={-18} y={280} width={336} height={22} rx={6} fill="#c98b4f" stroke={TINTA} strokeWidth={5} />
    </g>
    {/* estantes con piezas impresas */}
    {[2100, 3150].map((x) => (
      <g key={x}>
        <rect x={x} y={640} width={320} height={20} rx={6} fill="#c98b4f" stroke={TINTA} strokeWidth={4} />
        {["#ff8787", "#74c0fc", "#ffd43b", "#8ce99a"].map((c, i) => (
          <path key={c} d={`M${x + 30 + i * 74},640 l14,-${60 + (i % 2) * 20} h30 l14,${60 + (i % 2) * 20} Z`} fill={c} stroke={TINTA} strokeWidth={4} />
        ))}
      </g>
    ))}
    {/* tablero perforado con herramientas */}
    <g transform="translate(2300,330)">
      <rect x={0} y={0} width={560} height={220} rx={12} fill="#d8b98f" stroke={TINTA} strokeWidth={5} />
      {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={30 + (i % 10) * 55} cy={30 + Math.floor(i / 10) * 52} r={5} fill="#b08a5e" />)}
      <path d="M70,40 v120 M50,160 h40" stroke="#495057" strokeWidth={12} strokeLinecap="round" />
      <path d="M200,40 l40,130 M280,40 l-40,130" stroke="#e03131" strokeWidth={12} strokeLinecap="round" />
      <rect x={360} y={50} width={150} height={60} rx={10} fill="#ffd43b" stroke={TINTA} strokeWidth={4} />
    </g>
  </g>
);

const Suelo: React.FC = () => (
  <g>
    <rect x={-600} y={G} width={4600} height={1200} fill="#b98a5a" />
    {Array.from({ length: 16 }, (_, i) => <line key={i} x1={-600} y1={G + 40 + i * 70} x2={4000} y2={G + 40 + i * 70} stroke="#a0754a" strokeWidth={4} />)}
    {Array.from({ length: 92 }, (_, i) => {
      const f = Math.floor(i / 23), x = -560 + (i % 23) * 200 + (f % 2) * 100;
      return <line key={`v${i}`} x1={x} y1={G + 40 + f * 70} x2={x} y2={G + 110 + f * 70} stroke="#a0754a" strokeWidth={4} />;
    })}
    <ellipse cx={1500} cy={G + 90} rx={620} ry={46} fill="#7950f2" stroke={TINTA} strokeWidth={5} />
    <ellipse cx={1500} cy={G + 90} rx={560} ry={36} fill="none" stroke="#d0bfff" strokeWidth={5} strokeDasharray="18 12" />
  </g>
);

const Banco: React.FC<{ x0: number; x1: number }> = ({ x0, x1 }) => (
  <g>
    {[x0 + 30, x1 - 70].map((x) => <rect key={x} x={x} y={TOP + 40} width={40} height={G - TOP - 30} fill="#8a5a33" stroke={TINTA} strokeWidth={4} />)}
    <rect x={x0 + 30} y={G - 120} width={x1 - x0 - 60} height={22} fill="#8a5a33" stroke={TINTA} strokeWidth={4} />
    <rect x={x0} y={TOP} width={x1 - x0} height={44} rx={6} fill="#c98b4f" stroke={TINTA} strokeWidth={5} />
    <rect x={x0} y={TOP + 44} width={x1 - x0} height={14} fill="#a8703f" stroke={TINTA} strokeWidth={3} />
  </g>
);

// ---------- impresora grande con dos torres ----------
const ImpresoraHilos: React.FC = () => {
  const t = useT();
  const h = altura(t);
  const hStop = altura(FIN_HILOS);
  const b = boquilla(t);
  const ny = -h - 4;
  const fade = 1 - limpio(t);
  const conHilos = t < FIN_HILOS;
  // hilos ya hechos, a varias alturas
  const hilos: React.ReactNode[] = [];
  for (let y = 70; y < Math.min(h, hStop) - 6; y += 20) {
    const i = Math.round(y / 20);
    const caida = 14 + (i % 3) * 7;
    hilos.push(<path key={y} d={`M-120,${-y} Q${-10 + (i % 4) * 10},${-y + caida} 120,${-y + (i % 2) * 6}`} fill="none" stroke={HILO} strokeWidth={2.5 + (i % 2)} opacity={0.9} />);
    if (i % 2 === 0) hilos.push(<path key={`b${y}`} d={`M-120,${-y - 6} Q40,${-y + caida + 8} 120,${-y - 4}`} fill="none" stroke={HILO} strokeWidth={2} opacity={0.7} />);
  }
  // hilo que se está formando ahora mismo durante el viaje
  const desdeX = b.viaje === 1 ? -120 : 120;
  const hiloVivo = conHilos && b.viaje !== 0
    ? <path d={`M${desdeX},${-h} Q${(desdeX + b.x) / 2},${-h + 22} ${b.x},${ny}`} fill="none" stroke={HILO} strokeWidth={3.5} />
    : null;
  const gota = conHilos ? (b.viaje !== 0 ? 9 : 5) + (t > 9.5 && t < 13.9 ? 4 : 0) : 0;
  const retrae = !conHilos && b.viaje !== 0;
  const torre = (cx: number) => {
    const capas = [];
    for (let y = 0; y < h; y += 12) capas.push(<rect key={y} x={cx - 50} y={-y - 12} width={100} height={11} rx={4} fill={NARANJA} stroke={TINTA} strokeWidth={2} />);
    return <g>{capas}</g>;
  };
  return (
    <g transform={`translate(${PX},${TOP})`}>
      {/* marco */}
      <rect x={-410} y={-640} width={30} height={640} fill="#495057" stroke={TINTA} strokeWidth={4} />
      <rect x={380} y={-640} width={30} height={640} fill="#495057" stroke={TINTA} strokeWidth={4} />
      <rect x={-430} y={-664} width={860} height={34} rx={8} fill="#343a40" stroke={TINTA} strokeWidth={4} />
      <rect x={-440} y={-44} width={880} height={44} rx={10} fill="#343a40" stroke={TINTA} strokeWidth={4} />
      <rect x={-330} y={-58} width={660} height={16} rx={4} fill="#1f6feb" stroke={TINTA} strokeWidth={3} />
      <g transform="translate(0,-58)">
        {torre(-170)}
        {torre(170)}
        <g opacity={fade}>{hilos}</g>
        {hiloVivo}
        {/* eje X y cabezal */}
        <rect x={-390} y={ny - 120} width={780} height={20} fill="#868e96" stroke={TINTA} strokeWidth={3} />
        <g transform={`translate(${b.x},${ny})`}>
          <rect x={-46} y={-104} width={92} height={70} rx={10} fill="#f8f9fa" stroke={TINTA} strokeWidth={4} />
          <rect x={-26} y={-36} width={52} height={20} fill="#adb5bd" stroke={TINTA} strokeWidth={3} />
          <path d="M-16,-16 L16,-16 L6,2 L-6,2 Z" fill="#ffd43b" stroke={TINTA} strokeWidth={3} />
          {gota > 0 && <ellipse cx={0} cy={4 + gota * 0.6} rx={gota * 0.7} ry={gota} fill={HILO} stroke={TINTA} strokeWidth={2} />}
          {retrae && <path d="M60,-40 V-90 M46,-76 L60,-92 L74,-76" stroke="#1c7ed6" strokeWidth={7} fill="none" strokeLinecap="round" />}
        </g>
      </g>
      {/* bobina en la parte trasera */}
      <g transform="translate(-520,-300)">
        <circle r={70} fill="#e9ecef" stroke={TINTA} strokeWidth={5} />
        <circle r={56} fill={NARANJA} stroke={TINTA} strokeWidth={3} />
        <circle r={16} fill="#e9ecef" stroke={TINTA} strokeWidth={4} />
      </g>
      <rect x={-70} y={-30} width={140} height={22} rx={5} fill="#2b2233" />
    </g>
  );
};

// ---------- tarjeta del extrusor: la retracción ----------
const Extrusor: React.FC = () => {
  const t = useT();
  const p = usePop(14.2);
  const sale = interpolate(t, [22.6, 22.9], [1, 0], clamp);
  if (t < 14.2 || sale <= 0) return null;
  const ciclo = t > 15.6 ? Math.max(0, Math.sin((t - 15.6) * 2.6)) : 0;
  const dy = -46 * ciclo;
  const presion = t < 19.4 ? 0.85 - 0.5 * ciclo : interpolate(t, [19.4, 20.6], [0.85, 0.15], clamp);
  const gota = t < 15.6 ? 1 : t < 19.4 ? 1 - ciclo : interpolate(t, [19.4, 20.4], [1, 0], clamp);
  const giro = t > 15.6 ? -ciclo * 70 : (t - 14.2) * 60;
  const engranaje = (cx: number, dir: 1 | -1) => (
    <g transform={`translate(${cx},-60) rotate(${giro * dir})`}>
      <circle r={40} fill="#ced4da" stroke={TINTA} strokeWidth={4} />
      {Array.from({ length: 8 }, (_, i) => <rect key={i} x={-7} y={-50} width={14} height={14} fill="#ced4da" stroke={TINTA} strokeWidth={3} transform={`rotate(${i * 45})`} />)}
      <circle r={9} fill={TINTA} />
    </g>
  );
  return (
    <g transform={`translate(${EX},${EY}) scale(${p})`} opacity={sale}>
      <rect x={-222} y={-252} width={460} height={520} rx={30} fill={TINTA} opacity={0.3} />
      <rect x={-230} y={-260} width={460} height={520} rx={30} fill="white" stroke={TINTA} strokeWidth={6} />
      {/* filamento */}
      <rect x={-9} y={-240 + dy} width={18} height={330} fill={NARANJA} stroke={TINTA} strokeWidth={3} />
      {engranaje(-49, 1)}
      {engranaje(49, -1)}
      {/* bloque calefactor y boquilla */}
      <rect x={-70} y={70} width={140} height={70} rx={8} fill="#ff6b6b" stroke={TINTA} strokeWidth={5} />
      <path d="M-30,140 L30,140 L12,178 L-12,178 Z" fill="#ffd43b" stroke={TINTA} strokeWidth={5} />
      {gota > 0.05 && <ellipse cx={0} cy={192 + 8 * gota} rx={11 * gota} ry={15 * gota} fill={HILO} stroke={TINTA} strokeWidth={3} />}
      {ciclo > 0.15 && (
        <g opacity={Math.min(1, ciclo * 2)}>
          <path d="M120,-30 V-170 M96,-146 L120,-174 L144,-146" stroke="#1c7ed6" strokeWidth={12} fill="none" strokeLinecap="round" strokeLinejoin="round" />
          <text x={120} y={10} textAnchor="middle" fontFamily="Sans800" fontSize={30} fill="#1c7ed6">atrás</text>
        </g>
      )}
      {/* medidor de presión */}
      {t > 19.0 && (
        <g transform="translate(-150,60)">
          <rect x={-40} y={-130} width={50} height={180} rx={14} fill="#f1f3f5" stroke={TINTA} strokeWidth={4} />
          <rect x={-32} y={42 - 164 * presion} width={34} height={164 * presion} rx={10} fill={presion > 0.5 ? "#e03131" : "#40c057"} />
          <text x={-15} y={90} textAnchor="middle" fontFamily="Sans800" fontSize={24} fill={TINTA}>presión</text>
        </g>
      )}
    </g>
  );
};

// ---------- termómetro de la boquilla ----------
const Termometro: React.FC = () => {
  const t = useT();
  const p = usePop(23.0);
  const sale = interpolate(t, [28.0, 28.3], [1, 0], clamp);
  if (t < 23.0 || sale <= 0) return null;
  const temp = interpolate(t, [23.8, 25.0], [240, 230], clamp);
  const nivel = interpolate(temp, [200, 250], [0.2, 0.95]);
  const H = 330;
  return (
    <g transform={`translate(${TX},${EY + 220}) scale(${p})`} opacity={sale}>
      <rect x={-34} y={-H - 20} width={68} height={H + 10} rx={34} fill="white" stroke={TINTA} strokeWidth={6} />
      <rect x={-16} y={-60 - (H - 70) * nivel} width={32} height={(H - 70) * nivel + 30} rx={16} fill="#f76707" />
      <circle cx={0} cy={-40} r={52} fill="#f76707" stroke={TINTA} strokeWidth={6} />
      {Array.from({ length: 7 }, (_, i) => <line key={i} x1={14} y1={-100 - i * 34} x2={30} y2={-100 - i * 34} stroke={TINTA} strokeWidth={4} />)}
      <g transform={`translate(-250,${-60 - (H - 70) * nivel})`}>
        <rect x={-10} y={-34} width={170} height={64} rx={16} fill="#f76707" stroke={TINTA} strokeWidth={5} />
        <text x={75} y={12} textAnchor="middle" fontFamily="Rotulo" fontSize={40} fill="white">{Math.round(temp)} °C</text>
      </g>
    </g>
  );
};

/** Gota de agua tachada: filamento seco. */
const SinHumedad: React.FC = () => {
  const t = useT();
  const p = usePop(26.0);
  if (t < 26.0 || t > 28.2) return null;
  return (
    <g transform={`translate(${TX - 330},${EY + 80}) scale(${p})`}>
      <circle r={80} fill="white" stroke={TINTA} strokeWidth={6} />
      <path d="M0,-50 C30,-10 40,10 40,25 A40,40 0 0 1 -40,25 C-40,10 -30,-10 0,-50 Z" fill="#74c0fc" stroke={TINTA} strokeWidth={5} />
      <path d="M-56,-56 L56,56" stroke="#e03131" strokeWidth={12} strokeLinecap="round" />
    </g>
  );
};

/** Brillos cuando las piezas salen limpias. */
const Brillos: React.FC = () => {
  const t = useT();
  const a = interpolate(t, [28.6, 29.0, 29.8, 30.2], [0, 1, 1, 0], clamp);
  if (a <= 0) return null;
  const h = altura(t);
  return (
    <g opacity={a}>
      {[[-170, -h - 40], [170, -h - 70], [0, -h + 10], [-250, -h + 60], [250, -h + 30]].map(([x, y], i) => {
        const e = 0.7 + 0.4 * Math.abs(Math.sin(t * 6 + i));
        return (
          <path key={i} transform={`translate(${PX + x},${TOP - 58 + y}) scale(${e})`} d="M0,-30 L8,-8 L30,0 L8,8 L0,30 L-8,8 L-30,0 L-8,-8 Z" fill="#fff3bf" stroke={TINTA} strokeWidth={3} />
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

const Mundo: React.FC = () => {
  const t = useT();
  const xNina = tramos(t, [[29.4, 640], [30.8, 2230]]);
  const andando = t > 29.4 && t < 30.8;
  const brazo = t > 1.0 && t < 4.8 ? "señalar" : t > 28.6 && t < 29.4 ? "arriba" : t > 31.0 ? "señalar" : "abajo";
  const boca = t > 1.0 && t < 4.8 ? "o" : t > 28.4 ? "sonrisa" : t > 9.5 && t < 13.9 ? "o" : "cerrada";
  return (
    <g>
      <Pared />
      <Suelo />
      <Banco x0={560} x1={1960} />
      <Banco x0={2250} x1={3120} />
      <ImpresoraHilos />
      <Brillos />
      <Impresora3D x={2560} y={TOP} escala={0.8} desde={30.0} hasta={33.4} pieza="#3b3f45" forma="jarron" />
      <Bobina x={2950} y={TOP - 122} escala={0.8} desde={30.6} girar />
      <Personaje x={xNina} y={G + 70} tipo="nina" mira={1} andando={andando} brazo={brazo} boca={boca} escala={0.95} />
      <Bocadillo x={760} y={G - 470} texto="¡Telarañas!" desde={1.2} hasta={4.8} cola={-1} />
      <Extrusor />
      <Termometro />
      <SinHumedad />
      <Rotulos />
    </g>
  );
};

const Rotulos: React.FC = () => {
  const t = useT();
  const yHilos = TOP - 58 - altura(Math.min(t, 8)) * 0.6;
  return (
    <g>
      <Etiqueta x={PX + 260} y={G + 150} texto="¿tiene solución?" desde={3.0} hasta={5.0} color="#ff8fab" tam={52} />
      <Etiqueta x={PX} y={G + 160} texto="HILOS" sub="«telas de araña»" desde={5.5} hasta={9.3} hacia={[PX, yHilos]} tam={64} />
      <Etiqueta x={PX} y={G + 330} texto="viaje sin imprimir" desde={7.0} hasta={9.3} color="#a5d8ff" tam={46} />
      <Etiqueta x={PX} y={TOP + 130} texto="sigue goteando" desde={10.2} hasta={13.7} color={HILO} tam={50} />
      <Etiqueta x={EX} y={EY - 330} texto="RETRACCIÓN" desde={14.6} hasta={22.5} tam={60} />
      <Etiqueta x={EX} y={EY + 340} texto="tira del filamento" sub="hacia atrás" desde={16.0} hasta={18.9} color="#a5d8ff" tam={48} />
      <Etiqueta x={EX} y={EY + 340} texto="menos presión" sub="= sin goteo" desde={20.6} hasta={22.5} color="#8ce99a" tam={52} />
      <Etiqueta x={TX - 160} y={EY + 330} texto="unos grados menos" desde={25.0} hasta={27.9} color="#ffc078" tam={48} />
      <Etiqueta x={TX - 330} y={EY - 70} texto="filamento SECO" desde={26.4} hasta={27.9} color="#a5d8ff" tam={44} />
      <Etiqueta x={PX} y={G + 170} texto="¡PIEZAS LIMPIAS!" desde={28.7} hasta={30.0} color="#8ce99a" tam={60} />
      <Etiqueta x={B2} y={G + 160} texto="PETG negro · 1 kg" sub="7,99 € en silberg3d.com" desde={31.4} tam={54} />
      <Etiqueta x={B2} y={G + 340} texto="Envío gratis" sub="en España desde 79,99 €" desde={33.8} color="#8ce99a" tam={50} />
    </g>
  );
};

export const hilos_retraccion: DefVideo = {
  id: "hilos_retraccion",
  D: [0, 5.1, 9.5, 13.9, 19.0, 22.7, 28.1, 33.5, 36.2],
  destacar: ["telas", "araña", "hilos", "boquilla", "goteando", "retracción", "atrás", "presión", "temperatura", "seco", "limpias", "PETG", "7,99", "gratis", "79,99"],
  fondo: () => "linear-gradient(#e8e3f3, #e0daee 72%)",
  camara,
  Mundo,
  sonidos: [
    [0, "whoosh"], [1.2, "pop"], [3.0, "pop"], [5.1, "whoosh"], [5.5, "pop"], [7.0, "pop"],
    [9.5, "whoosh"], [10.2, "pop"], [11.0, "tic", 0.4], [12.2, "tic", 0.4],
    [13.9, "whoosh"], [14.2, "pop"], [14.6, "ding"], [16.0, "pop"], [16.2, "tic", 0.5], [17.4, "tic", 0.5],
    [19.0, "whoosh", 0.5], [19.4, "tic", 0.5], [20.6, "ding"],
    [22.7, "whoosh"], [23.0, "pop"], [25.0, "pop"], [26.0, "pop"], [26.4, "pop"],
    [28.1, "whoosh"], [28.7, "ding"], [29.6, "whoosh"], [30.0, "pop"], [30.6, "pop"], [31.4, "ding"], [33.8, "ding"],
  ],
  pasos: [[29.4, 30.8]],
};
