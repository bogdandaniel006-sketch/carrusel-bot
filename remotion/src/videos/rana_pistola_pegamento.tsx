import React from "react";
import { interpolate, Easing } from "remotion";
import { Etiqueta, Personaje, Impresora3D, Bobina, tramos, useT, usePop } from "../lib";
import { DefVideo } from "../marco";

// Frases (diseño): 0 gancho · 3.6 1988 Scott Crump y su hija · 8 pistola + plástico y cera · 12 rana capa a capa
// 17 ¿y si lo hace una máquina? · 21.5 patente 1989 · 25 se funde y se deposita · 29 lo mismo hoy · 34 cierre
const G = 1400;
const FX = 720; // mesa con la rana
const TY = G - 200; // tablero de la mesa
const PX = 2100; // banco con la impresora
const BY = G - 160; // tablero del banco
const DOC = 1450; // patente
const TINTA = "#2b2233";
const VERDE = "#51cf66";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const P0 = 12.5, P1 = 16.3; // la pistola imprime la rana
const CAPAS = 12, HC = 11;
const progreso = (t: number) => interpolate(t, [P0, P1], [0, 1], clamp);

const camara = (t: number) => {
  const x = tramos(t, [[0, 1250], [3.4, 1250], [4.2, 720], [7.8, 720], [8.4, 760], [11.8, 760], [12.4, 720], [16.8, 720], [17.4, 700], [21.2, 700], [22.0, DOC], [24.8, DOC], [25.6, PX], [28.8, PX], [29.8, 1400]]);
  const s = tramos(t, [[0, 0.55], [3.4, 0.55], [4.2, 0.8], [7.8, 0.82], [8.4, 0.95], [11.8, 0.95], [12.4, 1.1], [16.8, 1.05], [17.4, 0.85], [21.2, 0.85], [22.0, 0.9], [24.8, 0.9], [25.6, 0.85], [28.8, 0.85], [29.8, 0.52], [34, 0.55]]);
  const sc = Math.min(s * 1.28, 1.45);
  return { x, s: sc, y: G - (1390 - 960) / sc };
};

/** Media anchura de la rana a la altura yy (0 abajo … 1 arriba). */
const anchoRana = (yy: number) => 120 * Math.sqrt(Math.max(0, 1 - Math.pow(yy * 0.95, 2))) + 8;

const Rana: React.FC = () => {
  const t = useT();
  const k = progreso(t);
  const n = Math.floor(k * CAPAS + 0.001);
  const ojos = usePop(16.4);
  const salto = t > 16.6 && t < 17.4 ? Math.abs(Math.sin((t - 16.6) * Math.PI * 2.5)) * 30 : 0;
  if (t < P0) return null;
  const capas = [];
  for (let i = 0; i < n; i++) {
    const w = anchoRana(i / CAPAS);
    capas.push(<rect key={i} x={-w} y={-(i + 1) * HC} width={w * 2} height={HC - 1} rx={5} fill={i % 2 ? VERDE : "#40c057"} stroke={TINTA} strokeWidth={2} />);
  }
  return (
    <g transform={`translate(${FX},${TY - 4 - salto})`}>
      {capas}
      {t > 16.4 && (
        <g transform={`translate(0,${-CAPAS * HC}) scale(${ojos})`}>
          {[-1, 1].map((l) => (
            <g key={l} transform={`translate(${l * 50},-6)`}>
              <circle r={28} fill={VERDE} stroke={TINTA} strokeWidth={4} />
              <circle r={16} fill="white" stroke={TINTA} strokeWidth={3} />
              <circle cx={l * 3} r={8} fill={TINTA} />
            </g>
          ))}
          <path d="M-40,60 Q0,90 40,60" fill="none" stroke={TINTA} strokeWidth={5} strokeLinecap="round" />
          {[-1, 1].map((l) => <ellipse key={`p${l}`} cx={l * 120} cy={CAPAS * HC - 4} rx={36} ry={12} fill="#40c057" stroke={TINTA} strokeWidth={3} />)}
        </g>
      )}
    </g>
  );
};

/** Pistola de pegamento caliente; el origen es la punta de la boquilla. */
const Pistola: React.FC = () => {
  const t = useT();
  const k = progreso(t);
  const imprimiendo = t > P0 && t < P1;
  const capa = Math.floor(k * CAPAS);
  const barrido = imprimiendo ? Math.sin(t * 9) * anchoRana(capa / CAPAS) * 0.9 : 0;
  const x = tramos(t, [[7.9, FX + 120], [8.5, 950], [11.8, 950], [12.4, FX], [16.3, FX], [16.8, FX + 60], [17.2, FX + 60], [17.8, FX - 200]]) + barrido;
  const yImp = TY - 6 - (capa + 1) * HC;
  const y = imprimiendo ? yImp : tramos(t, [[7.9, TY - 34], [8.5, G - 560], [11.8, G - 560], [12.4, TY - 6 - HC], [16.3, TY - 6 - CAPAS * HC], [16.8, TY - 300], [17.2, TY - 300], [17.8, TY - 34]]);
  const rot = tramos(t, [[11.8, 0], [12.4, 62], [16.3, 62], [16.8, 30], [17.2, 30], [17.8, 0]]);
  const esc = tramos(t, [[7.9, 0.7], [8.5, 1.3], [11.8, 1.3], [12.4, 0.85], [16.8, 0.85], [17.8, 0.7]]);
  const caliente = t > 8.5 && t < 16.4;
  return (
    <g transform={`translate(${x},${y}) rotate(${rot}) scale(${esc})`}>
      {imprimiendo && <circle r={10} fill="#ff922b" opacity={0.8} />}
      <path d="M0,0 L-60,-14 L-60,14 Z" fill="#adb5bd" stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />
      <rect x={-270} y={-42} width={212} height={84} rx={26} fill="#4dabf7" stroke={TINTA} strokeWidth={5} />
      <path d="M-230,38 L-200,160 L-150,160 L-160,38 Z" fill="#339af0" stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
      <path d="M-140,40 Q-120,80 -150,96" fill="none" stroke={TINTA} strokeWidth={8} strokeLinecap="round" />
      <rect x={-320} y={-14} width={56} height={28} rx={8} fill="#fff4e6" stroke={TINTA} strokeWidth={4} />
      {caliente && <circle cx={-90} cy={-18} r={9} fill="#ff6b6b" stroke={TINTA} strokeWidth={3} />}
    </g>
  );
};

/** Barra de plástico y vela que vuelan a la parte de atrás de la pistola. */
const Ingredientes: React.FC = () => {
  const t = useT();
  const destino: [number, number] = [950 - 320 * 1.3, G - 560];
  const items = [
    { d: 8.8, x0: 300, y0: G - 900, c: "#f1f3f5", vela: false },
    { d: 9.9, x0: 1250, y0: G - 950, c: "#fff3bf", vela: true },
  ];
  return (
    <g>
      {items.map((it, i) => {
        const p = interpolate(t, [it.d, it.d + 1.1], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        if (t < it.d - 0.5 || p >= 1) return null;
        const x = it.x0 + (destino[0] - it.x0) * p;
        const y = it.y0 + (destino[1] - it.y0) * p - Math.sin(Math.PI * p) * 200;
        return (
          <g key={i} transform={`translate(${x},${y}) rotate(${(1 - p) * (it.vela ? -60 : 60)}) scale(${1 - p * 0.5})`}>
            <rect x={-28} y={-80} width={56} height={160} rx={12} fill={it.c} stroke={TINTA} strokeWidth={5} />
            {it.vela && (
              <>
                <line x1={0} y1={-80} x2={0} y2={-100} stroke={TINTA} strokeWidth={4} />
                <path d="M0,-140 Q16,-114 0,-100 Q-16,-114 0,-140 Z" fill="#ffa94d" stroke={TINTA} strokeWidth={3} />
              </>
            )}
          </g>
        );
      })}
    </g>
  );
};

const Mesa: React.FC = () => (
  <g>
    <rect x={FX - 330} y={TY} width={660} height={34} rx={8} fill="#c98b4f" stroke={TINTA} strokeWidth={5} />
    <rect x={FX - 300} y={TY + 34} width={26} height={G + 40 - TY - 34} fill="#9c6b3f" stroke={TINTA} strokeWidth={4} />
    <rect x={FX + 274} y={TY + 34} width={26} height={G + 40 - TY - 34} fill="#9c6b3f" stroke={TINTA} strokeWidth={4} />
    {/* tapete de corte */}
    <rect x={FX - 200} y={TY - 6} width={400} height={8} rx={3} fill="#2f9e44" stroke={TINTA} strokeWidth={2} />
  </g>
);

const Banco: React.FC = () => (
  <g>
    <rect x={PX - 380} y={BY} width={760} height={40} rx={8} fill="#8d6e63" stroke={TINTA} strokeWidth={5} />
    <rect x={PX - 350} y={BY + 40} width={30} height={G + 40 - BY - 40} fill="#6d4c41" stroke={TINTA} strokeWidth={4} />
    <rect x={PX + 320} y={BY + 40} width={30} height={G + 40 - BY - 40} fill="#6d4c41" stroke={TINTA} strokeWidth={4} />
  </g>
);

/** Hilo de filamento de la bobina a la impresora. */
const Hilo: React.FC = () => {
  const t = useT();
  if (t < 25.3) return null;
  const a = interpolate(t, [25.3, 25.8], [0, 1], clamp);
  return <path d={`M${PX + 380},${G - 560} Q${PX + 260},${G - 760} ${PX},${BY - 420}`} fill="none" stroke={VERDE} strokeWidth={7} opacity={a} />;
};

/** Patente de 1989 (tarjeta). */
const Patente: React.FC = () => {
  const t = useT();
  const p = usePop(21.8);
  const sello = usePop(23.2, 8);
  if (t < 21.8 || t > 29.4) return null;
  return (
    <g transform={`translate(${DOC},${G - 520}) scale(${p}) rotate(${(1 - p) * 10 - 3})`}>
      <rect x={-232} y={-212} width={480} height={430} rx={16} fill={TINTA} opacity={0.3} />
      <rect x={-240} y={-220} width={480} height={430} rx={16} fill="#fffaf0" stroke={TINTA} strokeWidth={6} />
      <text x={0} y={-150} textAnchor="middle" fontFamily="Rotulo" fontSize={58} fill={TINTA}>PATENTE</text>
      <text x={0} y={-96} textAnchor="middle" fontFamily="Sans800" fontSize={34} fill="#1c7ed6">1989</text>
      {/* esquema: boquilla y capas */}
      <path d="M-30,-60 L30,-60 L14,-20 L-14,-20 Z" fill="#adb5bd" stroke={TINTA} strokeWidth={4} />
      {[0, 1, 2, 3].map((i) => <rect key={i} x={-90 + i * 4} y={60 - i * 22} width={180 - i * 8} height={18} rx={6} fill={VERDE} stroke={TINTA} strokeWidth={3} />)}
      <path d="M0,-20 L0,-6" stroke="#ff922b" strokeWidth={8} />
      {[0, 1, 2].map((i) => <rect key={`l${i}`} x={-190} y={110 + i * 26} width={380 - i * 90} height={10} rx={5} fill="#ced4da" />)}
      {t > 23.2 && (
        <g transform={`translate(170,150) scale(${sello}) rotate(-15)`}>
          <circle r={56} fill="#fa5252" stroke={TINTA} strokeWidth={5} />
          <circle r={42} fill="none" stroke="white" strokeWidth={4} strokeDasharray="8 6" />
          <text x={0} y={12} textAnchor="middle" fontFamily="Rotulo" fontSize={34} fill="white">FDM</text>
        </g>
      )}
    </g>
  );
};

/** Bombilla de idea encima del ingeniero. */
const Idea: React.FC = () => {
  const t = useT();
  const p = usePop(18.6);
  if (t < 18.6 || t > 21.6) return null;
  const brillo = 0.6 + 0.4 * Math.abs(Math.sin(t * 5));
  return (
    <g transform={`translate(440,${G - 460}) scale(${p})`}>
      {Array.from({ length: 8 }, (_, i) => (
        <line key={i} transform={`rotate(${i * 45})`} x1={0} y1={-70} x2={0} y2={-96} stroke="#ffd43b" strokeWidth={8} strokeLinecap="round" opacity={brillo} />
      ))}
      <circle r={52} fill="#ffe066" stroke={TINTA} strokeWidth={5} />
      <rect x={-22} y={44} width={44} height={30} rx={6} fill="#adb5bd" stroke={TINTA} strokeWidth={4} />
      <path d="M-14,10 L-6,-14 L6,10 L14,-14" fill="none" stroke="#f08c00" strokeWidth={5} />
    </g>
  );
};

const Bocadillo: React.FC<{ x: number; y: number; texto: string; desde: number; hasta: number; cola?: 1 | -1 }> = ({ x, y, texto, desde, hasta, cola = 1 }) => {
  const t = useT();
  const p = usePop(desde);
  if (t < desde || t > hasta) return null;
  const w = texto.length * 30 + 80;
  return (
    <g transform={`translate(${x},${y}) scale(${p})`}>
      <rect x={-w / 2} y={-58} width={w} height={106} rx={42} fill="white" stroke={TINTA} strokeWidth={6} />
      <path d={`M${-20 * cola},44 L${-50 * cola},94 L${20 * cola},46`} fill="white" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
      <rect x={-22 * cola - 10} y={32} width={50} height={18} fill="white" />
      <text x={0} y={16} textAnchor="middle" fontFamily="Rotulo" fontSize={48} fill={TINTA}>{texto}</text>
    </g>
  );
};

/** Contador de capas mientras se forma la rana. */
const ContadorCapas: React.FC = () => {
  const t = useT();
  const p = usePop(P0 + 0.2);
  if (t < P0 + 0.2 || t > 17.0) return null;
  const n = Math.max(1, Math.min(CAPAS, Math.ceil(progreso(t) * CAPAS)));
  return (
    <g transform={`translate(${FX},${G + 120}) scale(${p})`}>
      <rect x={-162} y={-46} width={324} height={96} rx={24} fill={TINTA} opacity={0.35} />
      <rect x={-170} y={-54} width={324} height={96} rx={24} fill="#ffd43b" stroke={TINTA} strokeWidth={5} />
      <text x={-8} y={10} textAnchor="middle" fontFamily="Rotulo" fontSize={58} fill={TINTA}>capa {n}</text>
    </g>
  );
};

/** Flecha «1988 → hoy» del plano final. */
const Flecha: React.FC = () => {
  const t = useT();
  const a = interpolate(t, [30.6, 31.4], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  if (a <= 0) return null;
  const x0 = FX + 260, x1 = FX + 260 + (PX - 300 - FX - 260) * a, y = G - 420;
  return (
    <g>
      <path d={`M${x0},${y} Q${(x0 + x1) / 2},${y - 160 * a} ${x1},${y}`} fill="none" stroke="white" strokeWidth={12} strokeDasharray="22 14" strokeLinecap="round" />
      {a > 0.95 && <path d={`M${x1 - 34},${y - 30} L${x1},${y} L${x1 - 40},${y + 14}`} fill="none" stroke="white" strokeWidth={12} strokeLinecap="round" strokeLinejoin="round" />}
    </g>
  );
};

const Taller: React.FC = () => (
  <g>
    {/* pared de madera */}
    <rect x={-500} y={-400} width={3800} height={G + 400} fill="#f1dfbf" />
    {Array.from({ length: 30 }, (_, i) => <line key={i} x1={-500 + i * 130} y1={-400} x2={-500 + i * 130} y2={G} stroke="#e2c99d" strokeWidth={6} />)}
    {/* ventana */}
    <g transform={`translate(1180,${G - 900})`}>
      <rect x={-170} y={-150} width={340} height={300} rx={10} fill="#a5d8ff" stroke={TINTA} strokeWidth={8} />
      <circle cx={80} cy={-60} r={40} fill="#ffe066" />
      <ellipse cx={-60} cy={40} rx={80} ry={26} fill="white" />
      <line x1={0} y1={-150} x2={0} y2={150} stroke={TINTA} strokeWidth={8} />
      <line x1={-170} y1={0} x2={170} y2={0} stroke={TINTA} strokeWidth={8} />
      <rect x={-190} y={150} width={380} height={22} rx={6} fill="#c98b4f" stroke={TINTA} strokeWidth={5} />
    </g>
    {/* panel de herramientas */}
    <g transform={`translate(260,${G - 820})`}>
      <rect x={-220} y={-170} width={440} height={300} rx={10} fill="#d9b382" stroke={TINTA} strokeWidth={6} />
      {Array.from({ length: 40 }, (_, i) => <circle key={i} cx={-190 + (i % 10) * 42} cy={-140 + Math.floor(i / 10) * 70} r={5} fill="#a17a4d" />)}
      <path d="M-150,-110 L-150,60 M-180,-110 L-120,-110" stroke="#495057" strokeWidth={14} strokeLinecap="round" />
      <path d="M-40,-120 L-40,40" stroke="#e8590c" strokeWidth={18} strokeLinecap="round" />
      <rect x={-62} y={-130} width={44} height={40} rx={6} fill="#868e96" stroke={TINTA} strokeWidth={4} />
      <circle cx={90} cy={-50} r={52} fill="none" stroke="#f59f00" strokeWidth={14} />
      <path d="M150,-120 L150,70" stroke="#495057" strokeWidth={10} strokeLinecap="round" />
    </g>
    {/* estantería */}
    <g transform={`translate(1760,${G - 760})`}>
      {[0, 1].map((f) => <rect key={f} x={-200} y={f * 190} width={400} height={18} fill="#9c6b3f" stroke={TINTA} strokeWidth={4} />)}
      <rect x={-180} y={-90} width={110} height={90} fill="#e9c46a" stroke={TINTA} strokeWidth={4} />
      <rect x={-50} y={-60} width={80} height={60} fill="#f4a261" stroke={TINTA} strokeWidth={4} />
      <rect x={60} y={-110} width={120} height={110} fill="#90be6d" stroke={TINTA} strokeWidth={4} />
      <rect x={-170} y={110} width={150} height={80} fill="#a8dadc" stroke={TINTA} strokeWidth={4} />
      <circle cx={80} cy={150} r={40} fill="#ced4da" stroke={TINTA} strokeWidth={4} />
    </g>
    {/* suelo */}
    <rect x={-500} y={G} width={3800} height={1300} fill="#bfb6a8" />
    <rect x={-500} y={G} width={3800} height={14} fill="#9e9486" />
    {Array.from({ length: 16 }, (_, i) => <line key={`j${i}`} x1={-500 + i * 260} y1={G + 14} x2={-560 + i * 260} y2={G + 1300} stroke="#ada392" strokeWidth={5} />)}
    {/* alfombra y cajas en primer plano */}
    <ellipse cx={FX + 80} cy={G + 230} rx={520} ry={90} fill="#e64980" opacity={0.75} stroke={TINTA} strokeWidth={5} />
    <ellipse cx={FX + 80} cy={G + 230} rx={420} ry={62} fill="none" stroke="#fcc2d7" strokeWidth={8} />
    {[[-200, 0], [1500, 1], [2700, 0]].map(([x, c], i) => (
      <g key={i} transform={`translate(${x},${G + 420})`}>
        <rect x={-150} y={-160} width={300} height={170} rx={8} fill={c ? "#d4a373" : "#ccd5ae"} stroke={TINTA} strokeWidth={5} />
        <line x1={-150} y1={-110} x2={150} y2={-110} stroke={TINTA} strokeWidth={4} />
      </g>
    ))}
  </g>
);

const Mundo: React.FC = () => {
  const t = useT();
  const xNina = tramos(t, [[3.8, 1280], [5.0, 1010]]);
  const xIng = tramos(t, [[3.7, 120], [4.8, 430]]);
  return (
    <g>
      <Taller />
      <Mesa />
      <Banco />
      <Hilo />
      <Bobina x={PX + 420} y={G - 560} escala={0.6} desde={25.3} color={VERDE} etiqueta="PLA" girar={t < 32.6} />
      <Impresora3D x={PX} y={BY} escala={0.9} desde={25.8} hasta={32.6} pieza={VERDE} forma="figura" />
      <Rana />
      <Ingredientes />
      <Pistola />
      {t > 3.7 && (
        <Personaje x={xIng} y={G + 40} tipo="ingeniero" mira={1} andando={t < 4.8}
          brazo={(t > 8.4 && t < 11.8) || (t > 21.6 && t < 24.8) ? "señalar" : t > 17.4 && t < 18.6 ? "arriba" : "abajo"}
          boca={t > 17.2 && t < 18.8 ? "hablando" : t > 16.4 ? "sonrisa" : "cerrada"} escala={1.15} />
      )}
      {t > 3.8 && (
        <Personaje x={xNina} y={G + 60} tipo="nina" mira={-1} andando={t < 5.0}
          brazo={t > 16.6 && t < 18 ? "arriba" : t > 12.6 && t < 16.2 ? "señalar" : "abajo"}
          boca={t > 16.5 && t < 17.6 ? "hablando" : t > 12.6 && t < 16.4 ? "o" : "sonrisa"} escala={0.85} />
      )}
      <Idea />
      <Patente />
      <ContadorCapas />
      <Flecha />
      <Rotulos />
    </g>
  );
};

const Rotulos: React.FC = () => (
  <g>
    <Etiqueta x={FX + 60} y={TY - 330} texto="¿pistola de pegamento?" desde={0.6} hasta={3.4} hacia={[FX + 40, TY - 30]} tam={46} />
    <Etiqueta x={PX} y={G - 620} texto="IMPRESORA 3D" sub="de filamento" desde={1.6} hasta={3.4} color="#8ce99a" hacia={[PX, BY - 20]} tam={52} />
    <Etiqueta x={FX} y={G + 140} texto="1988 · SCOTT CRUMP" sub="ingeniero, EE. UU." desde={4.6} hasta={7.8} tam={52} />
    <Bocadillo x={1060} y={G - 360} texto="¡Una rana!" desde={5.4} hasta={7.6} cola={1} />
    <Etiqueta x={760} y={G - 260} texto="PLÁSTICO + CERA DE VELA" desde={9.4} hasta={11.9} color="#ffe066" tam={46} />
    <Etiqueta x={1000} y={TY - 360} texto="CAPA A CAPA" desde={13.2} hasta={16.4} color="#8ce99a" tam={50} />
    <Bocadillo x={1040} y={G - 420} texto="¡Mi rana!" desde={16.6} hasta={17.8} cola={1} />
    <Bocadillo x={520} y={G - 640} texto="¿Y si lo hace una máquina?" desde={17.6} hasta={21.2} cola={-1} />
    <Etiqueta x={DOC} y={G + 140} texto="DEPOSICIÓN FUNDIDA" sub="modelado por deposición fundida (FDM)" desde={23.6} hasta={29.0} color="#ffe066" tam={50} />
    <Etiqueta x={PX - 40} y={G - 720} texto="1 · SE FUNDE EL HILO" desde={25.9} hasta={29.2} color="#ffa8a8" hacia={[PX, BY - 330]} tam={46} />
    <Etiqueta x={PX} y={G + 150} texto="2 · CAPA A CAPA" desde={27.0} hasta={29.2} color="#8ce99a" tam={50} />
    <Etiqueta x={FX} y={G - 560} texto="1988" sub="pistola de pegamento" desde={29.9} color="#ffe066" tam={64} />
    <Etiqueta x={PX} y={G - 760} texto="HOY" sub="impresora 3D" desde={30.4} color="#8ce99a" tam={64} />
    <Etiqueta x={1400} y={G + 230} texto="LA MISMA IDEA" desde={31.6} color="#ff8fab" tam={70} />
  </g>
);

export const rana_pistola_pegamento: DefVideo = {
  id: "rana_pistola_pegamento",
  D: [0, 3.6, 8.0, 12.0, 17.0, 21.5, 25.0, 29.0, 34.0],
  destacar: ["pistola", "pegamento", "rana", "1988", "Scott", "Crump", "plástico", "cera", "capa", "máquina", "patentó", "deposición", "fundida", "funde", "filamento"],
  fondo: () => "linear-gradient(#f1dfbf, #f1dfbf 70%, #bfb6a8)",
  camara,
  Mundo,
  sonidos: [
    [0, "whoosh"], [0.6, "pop"], [1.6, "pop"], [3.6, "whoosh"], [4.6, "pop"], [5.4, "pop"],
    [8.0, "whoosh"], [8.5, "whoosh", 0.5], [9.4, "pop"], [9.9, "whoosh", 0.4], [10.9, "golpe", 0.5], [11.0, "whoosh", 0.4], [11.9, "golpe", 0.4],
    [12.0, "whoosh"], [12.8, "tic", 0.4], [13.2, "pop"], [13.6, "tic", 0.4], [14.4, "tic", 0.4], [15.2, "tic", 0.4], [16.0, "tic", 0.4], [16.4, "ding"], [16.6, "pop"],
    [17.0, "whoosh"], [17.6, "pop"], [18.6, "ding"], [21.5, "whoosh"], [21.8, "pop"], [23.2, "golpe"], [23.6, "pop"],
    [25.0, "whoosh"], [25.3, "pop"], [25.9, "pop"], [27.0, "pop"], [29.0, "whoosh"], [29.9, "pop"], [30.4, "pop"], [31.6, "ding"],
  ],
  pasos: [[3.7, 5.0]],
};
