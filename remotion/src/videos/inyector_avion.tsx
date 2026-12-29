import React from "react";
import { interpolate, Easing } from "remotion";
import { Etiqueta, Personaje, tramos, useT, usePop } from "../lib";
import { DefVideo } from "../marco";

// Frases (diseño): 0 gancho: pieza impresa dentro de motores de avión · 4 punta del inyector que rocía combustible
// 8 antes: 20 piezas soldadas · 12 GE decide imprimirla en metal · 16.5 láser + polvo metálico, 20 → 1
// 21.5 25 % menos peso, dura 5 veces más · 25.5 19 por motor, desde 2016 · 29.5 viaja a 10.000 m · 34 cierre
const G = 1400;
const EX = 600; // motor
const EY = G - 430;
const BX = 1300; // banco de trabajo (20 piezas)
const PX = 2080; // impresora de metal
const TINTA = "#2b2233";
const METAL = "#c3c8ce";
const clamp = { extrapolateLeft: "clamp" as const, extrapolateRight: "clamp" as const };

const camara = (t: number) => {
  const x = tramos(t, [[0, 1250], [3.4, 1150], [4.4, 640], [7.6, 640], [8.4, 1300], [11.6, 1300], [12.4, 1900], [16.0, 1950], [16.8, 2060], [21.0, 2060], [21.9, 1820], [25.0, 1820], [25.9, 1150], [29.0, 1150], [30.0, 1250]]);
  const s = tramos(t, [[0, 0.62], [3.4, 0.66], [4.4, 1.1], [7.6, 1.15], [8.4, 1.05], [11.6, 1.08], [12.4, 0.95], [16.0, 0.95], [16.8, 1.1], [21.0, 1.1], [21.9, 0.8], [25.0, 0.8], [25.9, 0.7], [29.0, 0.7], [30.0, 0.56], [34, 0.56]]);
  return { x, s, y: G - (1390 - 960) / s };
};

/** Punta del inyector (vista lateral, apuntando a la derecha). */
const Inyector: React.FC<{ x: number; y: number; escala?: number; rot?: number; color?: string }> = ({ x, y, escala = 1, rot = 0, color = METAL }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${escala})`}>
    <rect x={-78} y={-44} width={16} height={88} rx={4} fill={color} stroke={TINTA} strokeWidth={5} />
    <rect x={-62} y={-26} width={80} height={52} rx={8} fill={color} stroke={TINTA} strokeWidth={5} />
    {[-40, -20, 0].map((xx) => <line key={xx} x1={xx} y1={-26} x2={xx} y2={26} stroke={TINTA} strokeWidth={3} opacity={0.5} />)}
    <path d="M18,-26 L52,-12 L52,12 L18,26 Z" fill={color} stroke={TINTA} strokeWidth={5} strokeLinejoin="round" />
    <circle cx={52} cy={0} r={8} fill="#495057" stroke={TINTA} strokeWidth={4} />
    <rect x={-58} y={-20} width={20} height={8} rx={3} fill="white" opacity={0.6} />
  </g>
);

const Avion: React.FC<{ x: number; y: number; escala?: number; rot?: number }> = ({ x, y, escala = 1, rot = 0 }) => (
  <g transform={`translate(${x},${y}) rotate(${rot}) scale(${escala})`}>
    <path d="M-260,-10 Q-250,-40 -200,-40 L180,-40 Q260,-36 280,0 Q260,30 180,32 L-200,32 Q-250,30 -260,-10 Z" fill="white" stroke={TINTA} strokeWidth={6} />
    <path d="M-230,-36 L-280,-150 L-215,-150 L-150,-38 Z" fill="#1f6feb" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
    <path d="M-40,10 L-150,120 L-80,120 L60,12 Z" fill="#dee2e6" stroke={TINTA} strokeWidth={6} strokeLinejoin="round" />
    <rect x={-70} y={34} width={90} height={38} rx={18} fill={METAL} stroke={TINTA} strokeWidth={5} />
    <path d="M232,-22 Q252,-20 262,-4 L226,-4 Z" fill="#a5d8ff" stroke={TINTA} strokeWidth={4} />
    {Array.from({ length: 9 }, (_, i) => <circle key={i} cx={-150 + i * 40} cy={-12} r={8} fill="#a5d8ff" stroke={TINTA} strokeWidth={3} />)}
    <rect x={-200} y={8} width={400} height={8} fill="#1f6feb" opacity={0.85} />
  </g>
);

/** Motor de avión en corte, sobre su soporte. */
const Motor: React.FC = () => {
  const t = useT();
  const giro = t * 220;
  const resalta = interpolate(t, [4.6, 5.0, 7.8, 8.2], [0, 1, 1, 0], clamp);
  const llama = 0.6 + 0.4 * Math.sin(t * 18);
  const llega = interpolate(t, [26.6, 27.0], [0, 1], clamp);
  return (
    <g>
      {/* soporte */}
      <path d={`M${EX - 260},${G} L${EX - 200},${EY + 180} L${EX + 200},${EY + 180} L${EX + 260},${G}`} fill="none" stroke="#f08c00" strokeWidth={22} />
      <rect x={EX - 300} y={G - 24} width={600} height={24} rx={8} fill="#f08c00" stroke={TINTA} strokeWidth={5} />
      {/* góndola */}
      <rect x={EX - 380} y={EY - 205} width={760} height={410} rx={90} fill="#dee2e6" stroke={TINTA} strokeWidth={7} />
      <rect x={EX - 170} y={EY - 150} width={500} height={300} rx={30} fill="#343a40" stroke={TINTA} strokeWidth={6} />
      {/* eje y compresor */}
      <rect x={EX - 170} y={EY - 10} width={500} height={20} fill="#868e96" />
      {Array.from({ length: 6 }, (_, i) => {
        const xx = EX - 150 + i * 24;
        const h = 120 - i * 12;
        return <line key={i} x1={xx} y1={EY - h} x2={xx} y2={EY + h} stroke="#adb5bd" strokeWidth={8} strokeDasharray={`${14 + ((giro / 30 + i) % 6)} 6`} />;
      })}
      {/* cámaras de combustión */}
      {[-1, 1].map((l) => (
        <g key={l}>
          <rect x={EX + 30} y={l < 0 ? EY - 115 : EY + 55} width={180} height={60} rx={26} fill="#5c4033" stroke={TINTA} strokeWidth={4} />
          <ellipse cx={EX + 130} cy={l < 0 ? EY - 85 : EY + 85} rx={70 * llama} ry={18 * llama} fill="#ff922b" opacity={0.9} />
          <ellipse cx={EX + 120} cy={l < 0 ? EY - 85 : EY + 85} rx={36 * llama} ry={9 * llama} fill="#ffe066" />
        </g>
      ))}
      {/* inyectores (el de arriba es el protagonista) */}
      <Inyector x={EX + 12} y={EY - 85} escala={0.42} color={resalta > 0.5 ? "#ffd43b" : METAL} />
      <Inyector x={EX + 12} y={EY + 85} escala={0.42} />
      {resalta > 0 && <circle cx={EX + 14} cy={EY - 85} r={48 + 6 * Math.sin(t * 8)} fill="none" stroke="#ffd43b" strokeWidth={7} opacity={resalta} />}
      {/* turbina */}
      {Array.from({ length: 4 }, (_, i) => (
        <line key={i} x1={EX + 240 + i * 22} y1={EY - 130} x2={EX + 240 + i * 22} y2={EY + 130} stroke="#ced4da" strokeWidth={8} strokeDasharray={`${16 + ((giro / 25 + i) % 6)} 6`} />
      ))}
      {/* ventilador delantero */}
      <ellipse cx={EX - 372} cy={EY} rx={44} ry={196} fill="#868e96" stroke={TINTA} strokeWidth={6} />
      {Array.from({ length: 8 }, (_, i) => {
        const a = ((giro + i * 45) * Math.PI) / 180;
        return <line key={i} x1={EX - 372} y1={EY} x2={EX - 372 + Math.cos(a) * 30} y2={EY + Math.sin(a) * 180} stroke="#495057" strokeWidth={10} strokeLinecap="round" />;
      })}
      <circle cx={EX - 372} cy={EY} r={26} fill="#495057" stroke={TINTA} strokeWidth={5} />
      {/* inyector nuevo que llega al motor */}
      {llega > 0 && <circle cx={EX + 14} cy={EY - 85} r={60 * llega} fill="none" stroke="#8ce99a" strokeWidth={8} opacity={1 - llega * 0.4} />}
    </g>
  );
};

/** Gotas de combustible que salen pulverizadas del inyector. */
const Rocio: React.FC = () => {
  const t = useT();
  const a = interpolate(t, [5.2, 5.6, 7.8, 8.2], [0, 1, 1, 0], clamp) + interpolate(t, [27.0, 27.4, 29.4, 29.8], [0, 1, 1, 0], clamp);
  if (a <= 0) return null;
  return (
    <g opacity={Math.min(1, a)}>
      {Array.from({ length: 18 }, (_, i) => {
        const f = (t * 1.6 + i / 18) % 1;
        const ang = ((i % 6) - 2.5) * 0.12;
        const d = 30 + f * 150;
        return <circle key={i} cx={EX + 40 + Math.cos(ang) * d} cy={EY - 85 + Math.sin(ang) * d} r={6 - f * 3} fill="#74c0fc" stroke={TINTA} strokeWidth={1.5} opacity={1 - f} />;
      })}
    </g>
  );
};

/** Las 20 piezas sueltas del inyector antiguo. Aparecen, se sueldan y luego vuelan a la impresora. */
const posPieza = (i: number) => [BX - 200 + (i % 5) * 100, G - 330 - Math.floor(i / 5) * 62] as const;
const Piezas: React.FC = () => {
  const t = useT();
  const colores = ["#adb5bd", "#ced4da", "#868e96", "#dee2e6"];
  return (
    <g>
      {Array.from({ length: 20 }, (_, i) => {
        const desde = 8.6 + i * 0.09;
        if (t < desde) return null;
        const vuela = interpolate(t, [17.4 + i * 0.05, 18.6 + i * 0.05], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
        if (vuela >= 1) return null;
        const [x0, y0] = posPieza(i);
        const x = x0 + (PX - x0) * vuela;
        const y = y0 + (G - 280 - y0) * vuela - Math.sin(Math.PI * vuela) * 320;
        const k = i % 4;
        const c = colores[k];
        return (
          <g key={i} transform={`translate(${x},${y}) rotate(${vuela * 300}) scale(${Math.min(1, (t - desde) * 5) * (1 - vuela * 0.6)})`}>
            {k === 0 && <circle r={22} fill={c} stroke={TINTA} strokeWidth={4} />}
            {k === 1 && <rect x={-26} y={-16} width={52} height={32} rx={6} fill={c} stroke={TINTA} strokeWidth={4} />}
            {k === 2 && <path d="M-24,18 L0,-22 L24,18 Z" fill={c} stroke={TINTA} strokeWidth={4} strokeLinejoin="round" />}
            {k === 3 && <g><circle r={22} fill={c} stroke={TINTA} strokeWidth={4} /><circle r={9} fill="#495057" /></g>}
          </g>
        );
      })}
    </g>
  );
};

const Soldadura: React.FC = () => {
  const t = useT();
  if (t < 10.0 || t > 12.2) return null;
  const f = (t * 3) % 1;
  if (f > 0.45) return null;
  const i = Math.floor(t * 3) % 20;
  const [x, y] = posPieza(i);
  return (
    <g transform={`translate(${x + 30},${y})`}>
      <circle r={16} fill="white" opacity={0.9} />
      {Array.from({ length: 8 }, (_, j) => {
        const a = (j / 8) * Math.PI * 2;
        return <line key={j} x1={Math.cos(a) * 10} y1={Math.sin(a) * 10} x2={Math.cos(a) * (18 + f * 70)} y2={Math.sin(a) * (18 + f * 70)} stroke="#ffd43b" strokeWidth={5} strokeLinecap="round" />;
      })}
    </g>
  );
};

const Banco: React.FC = () => (
  <g transform={`translate(${BX},${G})`}>
    <rect x={-300} y={-200} width={600} height={30} rx={6} fill="#c98b4f" stroke={TINTA} strokeWidth={5} />
    <rect x={-280} y={-170} width={22} height={170} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
    <rect x={258} y={-170} width={22} height={170} fill="#7a4a2a" stroke={TINTA} strokeWidth={4} />
    <rect x={-250} y={-90} width={500} height={14} fill="#7a4a2a" />
  </g>
);

/** Impresora 3D de metal: láser sobre lecho de polvo; la pieza crece capa a capa. */
const ImpresoraMetal: React.FC = () => {
  const t = useT();
  const k = interpolate(t, [17.8, 21.2], [0, 1], clamp);
  const sale = interpolate(t, [25.6, 26.8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  const H = 250;
  const base = G - 205;
  const alto = H * k;
  const laser = t > 17.8 && t < 21.2;
  const lx = PX + Math.sin(t * 11) * 60;
  return (
    <g>
      <defs>
        <clipPath id="crecePieza"><rect x={PX - 200} y={base - alto} width={400} height={alto + 4} /></clipPath>
      </defs>
      <rect x={PX - 240} y={G - 660} width={480} height={660} rx={26} fill="#495057" stroke={TINTA} strokeWidth={7} />
      <rect x={PX - 200} y={G - 560} width={400} height={400} rx={16} fill="#1c2026" stroke={TINTA} strokeWidth={6} />
      <rect x={PX - 200} y={G - 640} width={400} height={56} rx={10} fill="#343a40" />
      <text x={PX} y={G - 600} textAnchor="middle" fontFamily="Rotulo" fontSize={34} fill="#ffd43b">LÁSER</text>
      {/* lecho de polvo */}
      <rect x={PX - 190} y={base} width={380} height={42} fill="#adb5bd" />
      {Array.from({ length: 30 }, (_, i) => <circle key={i} cx={PX - 180 + i * 12.5} cy={base + 8 + (i % 3) * 10} r={3} fill="#868e96" />)}
      {/* pieza creciendo */}
      {sale < 0.02 && (
        <g clipPath="url(#crecePieza)">
          <Inyector x={PX} y={base - 125} escala={1.55} rot={-90} />
        </g>
      )}
      {/* cabezal y rayo */}
      <rect x={lx - 30} y={G - 580} width={60} height={30} rx={8} fill="#868e96" stroke={TINTA} strokeWidth={4} />
      {laser && (
        <g>
          <line x1={lx} y1={G - 550} x2={PX + Math.sin(t * 23) * 50} y2={base - alto} stroke="#ff4d4f" strokeWidth={6} />
          <circle cx={PX + Math.sin(t * 23) * 50} cy={base - alto} r={16 + 6 * Math.sin(t * 30)} fill="#ffe066" opacity={0.9} />
          <rect x={PX - 80} y={base - alto - 3} width={160} height={6} fill="#ff922b" opacity={0.8} />
        </g>
      )}
      <circle cx={PX + 180} cy={G - 100} r={18} fill={laser ? "#ff4d4f" : "#8ce99a"} stroke={TINTA} strokeWidth={4} />
      <rect x={PX - 200} y={G - 125} width={260} height={50} rx={10} fill="#343a40" />
      <text x={PX - 70} y={G - 89} textAnchor="middle" fontFamily="Sans800" fontSize={30} fill="#8ce99a">{laser ? `capa ${Math.round(k * 1200)}` : k >= 1 ? "¡listo!" : "polvo metálico"}</text>
    </g>
  );
};

/** El inyector terminado que viaja de la impresora al motor. */
const ViajeInyector: React.FC = () => {
  const t = useT();
  const p = interpolate(t, [25.6, 26.8], [0, 1], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  if (p <= 0 || p >= 1) return null;
  const x0 = PX, y0 = G - 330, x1 = EX + 12, y1 = EY - 85;
  const x = x0 + (x1 - x0) * p;
  const y = y0 + (y1 - y0) * p - Math.sin(Math.PI * p) * 420;
  return <Inyector x={x} y={y} escala={1.55 - 1.13 * p} rot={-90 * (1 - p)} />;
};

/** Tarjeta: peso y duración. */
const Tarjeta: React.FC = () => {
  const t = useT();
  const p = usePop(21.8);
  if (t < 21.8 || t > 25.6) return null;
  const a = interpolate(t, [22.3, 23.3], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  const b = interpolate(t, [23.6, 24.8], [0, 1], { ...clamp, easing: Easing.out(Easing.cubic) });
  return (
    <g transform={`translate(1650,${G - 320}) scale(${p})`}>
      <rect x={-330} y={-150} width={660} height={300} rx={30} fill="white" stroke={TINTA} strokeWidth={6} />
      <text x={-300} y={-82} fontFamily="Rotulo" fontSize={40} fill={TINTA}>peso</text>
      <rect x={-140} y={-118} width={400 * (1 - 0.25 * a)} height={46} rx={12} fill="#74c0fc" stroke={TINTA} strokeWidth={4} />
      <rect x={-140 + 300} y={-118} width={100} height={46} rx={12} fill="none" stroke={TINTA} strokeWidth={3} strokeDasharray="8 7" opacity={a} />
      <text x={-300} y={58} fontFamily="Rotulo" fontSize={40} fill={TINTA}>dura</text>
      {Array.from({ length: 5 }, (_, i) => (
        <rect key={i} x={-140 + i * 82} y={22} width={74 * Math.min(1, Math.max(0, b * 5 - i))} height={46} rx={12} fill="#8ce99a" stroke={TINTA} strokeWidth={4} />
      ))}
      <text x={0} y={128} textAnchor="middle" fontFamily="Sans800" fontSize={30} fill={TINTA}>1 pieza impresa frente a 20 soldadas</text>
    </g>
  );
};

const Contador: React.FC<{ x: number; y: number; de: number; a: number; texto: string; singular?: string; desde: number; fin: number; color: string }> = ({ x, y, de, a, texto, singular, desde, fin, color }) => {
  const t = useT();
  const p = usePop(desde);
  if (t < desde || t > fin) return null;
  const n = Math.round(interpolate(t, [desde + 0.2, desde + 1.4], [de, a], { ...clamp, easing: Easing.out(Easing.cubic) }));
  const txt = `${n} ${n === 1 && singular ? singular : texto}`;
  const w = txt.length * 32 + 60;
  return (
    <g transform={`translate(${x},${y}) scale(${p})`}>
      <rect x={-w / 2 + 8} y={-46} width={w} height={96} rx={24} fill={TINTA} opacity={0.35} />
      <rect x={-w / 2} y={-54} width={w} height={96} rx={24} fill={color} stroke={TINTA} strokeWidth={5} />
      <text x={0} y={10} textAnchor="middle" fontFamily="Rotulo" fontSize={56} fill={TINTA}>{txt}</text>
    </g>
  );
};

const Nubes: React.FC = () => {
  const t = useT();
  return (
    <g>
      {[[100, 300, 1], [1000, 120, 0.8], [1900, 360, 1.1], [2600, 160, 0.9], [600, -300, 1.2], [1700, -420, 1]].map(([x, y, e], i) => (
        <g key={i} transform={`translate(${x + t * 10},${y}) scale(${e})`}>
          <ellipse cx={0} cy={0} rx={90} ry={34} fill="white" />
          <ellipse cx={-50} cy={-14} rx={50} ry={34} fill="white" />
          <ellipse cx={30} cy={-28} rx={58} ry={42} fill="white" />
        </g>
      ))}
    </g>
  );
};

const Torre: React.FC<{ x: number }> = ({ x }) => (
  <g transform={`translate(${x},${G})`}>
    <rect x={-30} y={-520} width={60} height={520} fill="#e9ecef" stroke={TINTA} strokeWidth={5} />
    <path d="M-90,-520 L-70,-600 L70,-600 L90,-520 Z" fill="#74c0fc" stroke={TINTA} strokeWidth={5} />
    <rect x={-100} y={-530} width={200} height={20} fill="#495057" />
    <rect x={-4} y={-660} width={8} height={60} fill="#495057" />
    <circle cx={0} cy={-664} r={10} fill="#ff6b6b" />
  </g>
);

const Hangar: React.FC<{ x: number; w: number; h: number }> = ({ x, w, h }) => (
  <g transform={`translate(${x},${G})`}>
    <path d={`M0,0 L0,${-h * 0.6} Q${w / 2},${-h * 1.1} ${w},${-h * 0.6} L${w},0 Z`} fill="#dbe4ee" stroke={TINTA} strokeWidth={5} />
    {Array.from({ length: Math.floor(w / 60) }, (_, i) => <line key={i} x1={30 + i * 60} y1={0} x2={30 + i * 60} y2={-h * 0.5} stroke="#b6c3d1" strokeWidth={4} />)}
  </g>
);

const Mundo: React.FC = () => {
  const t = useT();
  // avión del gancho (cruza el cielo) y del final (despega y sube)
  const a0 = interpolate(t, [0, 4.4], [-700, 3000], clamp);
  const a1 = interpolate(t, [29.6, 34.5], [0, 1], { ...clamp, easing: Easing.in(Easing.quad) });
  const xIng = tramos(t, [[12.2, 1580], [13.4, PX - 340]]);
  return (
    <g>
      <Nubes />
      {t < 4.4 && <Avion x={a0} y={250 - (a0 / 30)} escala={0.55} rot={-4} />}
      {t > 29.6 && <Avion x={-400 + a1 * 3200} y={G - 160 - a1 * 1500} escala={0.8 - a1 * 0.25} rot={-14} />}
      {/* fondo: aeropuerto */}
      <g opacity={0.92}>
        <Hangar x={-450} w={520} h={420} />
        <Torre x={1750} />
        <Hangar x={2400} w={560} h={440} />
      </g>
      <rect x={-500} y={G} width={3800} height={1200} fill="url(#asfalto)" />
      {Array.from({ length: 16 }, (_, i) => <rect key={i} x={-480 + i * 240} y={G + 160} width={130} height={18} rx={6} fill="white" opacity={0.85} />)}
      <rect x={-500} y={G + 330} width={3800} height={800} fill="#6c8a5a" />
      {Array.from({ length: 40 }, (_, i) => <path key={i} d={`M${-480 + i * 95},${G + 340} q8,-30 16,0 q8,-24 16,0`} fill="#4f7a3f" />)}
      <Motor />
      <Rocio />
      <Banco />
      <Piezas />
      <Soldadura />
      <ImpresoraMetal />
      {/* personajes */}
      {t > 8.2 && t < 21.8 && (
        <Personaje x={BX - 390} y={G + 50} tipo="obrero" mira={1} brazo={t > 10 && t < 12.2 && (t * 3) % 1 < 0.5 ? "arriba" : "señalar"} boca={t > 17.4 && t < 19 ? "o" : "cerrada"} escala={1.05} />
      )}
      {t > 12.2 && (
        <Personaje x={xIng} y={G + 50} tipo="ingeniero" mira={1} andando={t < 13.4}
          brazo={t > 13.6 && t < 16.4 ? "señalar" : t > 20.8 && t < 22 ? "arriba" : "abajo"}
          boca={t > 13.6 && t < 16.0 ? "hablando" : t > 20.8 ? "sonrisa" : "cerrada"} escala={1.1} />
      )}
      {t > 29.4 && (
        <Personaje x={1000} y={G + 70} tipo="nina" mira={1} brazo="señalar" boca={t > 31 ? "o" : "sonrisa"} escala={0.85} />
      )}
      <ViajeInyector />
      <Tarjeta />
      <Rotulos />
    </g>
  );
};

const Rotulos: React.FC = () => (
  <g>
    <Etiqueta x={EX + 120} y={G + 230} texto="MOTOR DE AVIÓN" sub="¿algo impreso en 3D dentro?" desde={0.8} hasta={4.0} hacia={[EX, EY + 120]} tam={52} />
    <Etiqueta x={EX + 40} y={G - 40} texto="INYECTOR" sub="rocía el combustible" desde={4.8} hasta={7.9} hacia={[EX + 14, EY - 40]} tam={54} />
    <Contador x={BX} y={G + 200} de={0} a={20} texto="piezas" desde={8.8} fin={12.1} color="#ffd43b" />
    <Etiqueta x={BX} y={G + 310} texto="soldadas una a una" desde={10.0} hasta={12.1} color="#ff8787" tam={46} />
    <Etiqueta x={PX - 120} y={G + 220} texto="GENERAL ELECTRIC" sub="¿y si la imprimimos en metal?" desde={12.8} hasta={16.4} tam={50} />
    <Etiqueta x={PX} y={G + 200} texto="láser + polvo metálico" desde={17.0} hasta={21.3} color="#ff8787" tam={46} />
    <Contador x={PX} y={G + 310} de={20} a={1} texto="piezas" singular="pieza" desde={19.2} fin={21.3} color="#8ce99a" />
    <Etiqueta x={1650} y={G + 230} texto="−25 % de peso" desde={22.6} hasta={25.6} color="#74c0fc" tam={54} />
    <Etiqueta x={1650} y={G + 340} texto="× 5 de duración" desde={23.9} hasta={25.6} color="#8ce99a" tam={54} />
    <Contador x={EX + 200} y={G + 200} de={1} a={19} texto="por motor" desde={26.9} fin={29.6} color="#ffd43b" />
    <Etiqueta x={EX + 200} y={G + 320} texto="DESDE 2016" sub="en aviones de pasajeros" desde={27.8} hasta={29.6} color="#8ce99a" tam={52} />
    <Etiqueta x={1250} y={G + 230} texto="10.000 m" sub="de altura" desde={31.0} hasta={34.0} color="#ffd43b" tam={66} />
    <Etiqueta x={1250} y={G - 1050} texto="de prototipo a vuelo" desde={30.2} hasta={34.0} color="#8ce99a" tam={52} />
  </g>
);

export const inyector_avion: DefVideo = {
  id: "inyector_avion",
  D: [0, 4.0, 8.0, 12.0, 16.5, 21.5, 25.5, 29.5, 34.0],
  destacar: ["avión", "3D", "inyector", "combustible", "veinte", "soldadas", "General Electric", "metal", "láser", "polvo", "una sola", "veinticinco", "cinco veces", "diecinueve", "2016", "prototipos", "diez mil"],
  fondo: (t) => {
    const a = interpolate(t, [29.5, 33], [0, 1], clamp);
    return `linear-gradient(rgb(${Math.round(120 - 40 * a)},${Math.round(190 - 40 * a)},${Math.round(240 - 10 * a)}), #e7f5ff 72%)`;
  },
  camara,
  Mundo,
  defs: (
    <linearGradient id="asfalto" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stopColor="#5f646b" /><stop offset="1" stopColor="#43474d" />
    </linearGradient>
  ),
  sonidos: [
    [0, "whoosh"], [0.8, "pop"], [4.0, "whoosh"], [4.8, "pop"], [5.2, "tic", 0.5],
    [8.0, "whoosh"], [8.8, "pop"], [9.4, "tic", 0.4], [10.0, "golpe", 0.4], [10.0, "pop"], [10.7, "golpe", 0.4], [11.4, "golpe", 0.4],
    [12.0, "whoosh"], [12.8, "pop"], [16.5, "whoosh"], [17.0, "pop"], [17.4, "whoosh", 0.5], [19.2, "pop"], [21.0, "ding"],
    [21.5, "whoosh"], [21.8, "pop"], [22.6, "ding"], [23.9, "ding"], [25.5, "whoosh"], [26.9, "golpe", 0.5], [26.9, "pop"], [27.8, "pop"],
    [29.5, "whoosh"], [30.2, "pop"], [31.0, "ding"],
  ],
  pasos: [[12.2, 13.4]],
};
