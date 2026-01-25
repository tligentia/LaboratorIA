
import React, { useState, useEffect, useRef } from 'react';
import { Beaker, Flame, Thermometer, Activity, Trash2, RefreshCw, AlertTriangle, X, Snowflake, Loader2, Atom, Table2, Zap, Info, Settings2, Eye, EyeOff, XCircle, Search, Skull, Zap as ZapIcon, Microscope, Dna, FlaskConical, FileCode, Copy, Check, Key, ShieldCheck, CheckCircle2 } from 'lucide-react';
import { GoogleGenAI } from "@google/genai";
import { Shell } from './Plantilla/Shell';
import { Security } from './Plantilla/Seguridad';

// --- Tipado y Datos ---
interface Element {
  n: number;      // Número atómico
  s: string;      // Símbolo
  name: string;   // Nombre
  mass: string;   // Masa atómica aproximada
  cat: string;    // Categoría/Familia
  g: number;      // Grupo
  p: number;      // Periodo
  config: string; // Configuración electrónica
}

const INITIAL_CHEMICALS = [
  // --- Ácidos y Bases ---
  { id: 'h2o', name: 'Agua Destilada', formula: 'H₂O', type: 'solvent', ph: 7.0, color: 'rgba(220, 220, 220, 0.4)', density: 1.00, tempChange: 0, reactivity: 0, danger: 0, desc: "Disolvente universal neutro." },
  { id: 'hcl', name: 'Ácido Clorhídrico (1M)', formula: 'HCl', type: 'acid', ph: 1.0, color: 'rgba(185, 28, 28, 0.3)', density: 1.18, tempChange: 2, reactivity: 3, danger: 3, desc: "Ácido fuerte corrosivo." },
  { id: 'hno3', name: 'Ácido Nítrico', formula: 'HNO₃', type: 'acid', ph: 1.0, color: 'rgba(255, 255, 200, 0.2)', density: 1.51, tempChange: 3, reactivity: 4, danger: 3, desc: "Oxidante fuerte, mancha la piel." },
  { id: 'h2so4', name: 'Ácido Sulfúrico', formula: 'H₂SO₄', type: 'acid', ph: 0.3, color: 'rgba(255, 255, 0, 0.2)', density: 1.83, tempChange: 15, reactivity: 4, danger: 4, desc: "Ácido mineral fuerte y deshidratante." },
  { id: 'h3po4', name: 'Ácido Fosfórico', formula: 'H₃PO₄', type: 'acid', ph: 1.5, color: 'rgba(255, 255, 255, 0.6)', density: 1.88, tempChange: 1, reactivity: 1, danger: 1, desc: "Ácido usado en refrescos." },
  { id: 'ch3cooh', name: 'Ácido Acético', formula: 'CH₃COOH', type: 'acid', ph: 2.4, color: 'rgba(255, 255, 255, 0.4)', density: 1.05, tempChange: 0, reactivity: 1, danger: 1, desc: "Vinagre concentrado." },
  { id: 'hclo4', name: 'Ácido Perclórico', formula: 'HClO₄', type: 'acid', ph: 0.1, color: 'rgba(255, 0, 0, 0.1)', density: 1.67, tempChange: 5, reactivity: 4, danger: 4, desc: "Ácido fortísimo y oxidante." },
  { id: 'naoh', name: 'Hidróxido de Sodio', formula: 'NaOH', type: 'base', ph: 13.0, color: 'rgba(31, 41, 55, 0.4)', density: 1.50, tempChange: 2, reactivity: 3, danger: 3, desc: "Base fuerte y densa." },
  { id: 'koh', name: 'Hidróxido de Potasio', formula: 'KOH', type: 'base', ph: 13.5, color: 'rgba(40, 40, 40, 0.3)', density: 2.04, tempChange: 3, reactivity: 3, danger: 3, desc: "Base fuerte, higroscópica." },
  { id: 'nh3', name: 'Amoníaco', formula: 'NH₃', type: 'base', ph: 11.6, color: 'rgba(0, 0, 255, 0.1)', density: 0.73, tempChange: -5, reactivity: 2, danger: 2, desc: "Gas incoloro de olor acre." },
  { id: 'caoh2', name: 'Agua de Cal', formula: 'Ca(OH)₂', type: 'base', ph: 12.4, color: 'rgba(255, 255, 255, 0.8)', density: 1.05, tempChange: 0, reactivity: 1, danger: 1, desc: "Detecta CO2 (se enturbia)." },

  // --- Sales y Oxidantes ---
  { id: 'nacl', name: 'Cloruro de Sodio', formula: 'NaCl', type: 'salt', ph: 7.0, color: 'rgba(255, 255, 255, 0.9)', density: 2.16, tempChange: 0, reactivity: 0, danger: 0, desc: "Sal de mesa común." },
  { id: 'nahco3', name: 'Bicarbonato de Sodio', formula: 'NaHCO₃', type: 'base', ph: 8.3, color: 'rgba(255, 255, 255, 0.95)', density: 2.20, tempChange: -1, reactivity: 2, danger: 0, desc: "Polvo blanco reactivo." },
  { id: 'kmno4', name: 'Permanganato de Potasio', formula: 'KMnO₄', type: 'oxidizer', ph: 7.0, color: 'rgba(128, 0, 128, 0.6)', density: 2.70, tempChange: 0, reactivity: 3, danger: 2, desc: "Agente oxidante fuerte." },
  { id: 'k2cr2o7', name: 'Dicromato de Potasio', formula: 'K₂Cr₂O₇', type: 'oxidizer', ph: 4.0, color: 'rgba(255, 165, 0, 0.7)', density: 2.68, tempChange: 0, reactivity: 3, danger: 3, desc: "Naranja brillante, tóxico." },
  { id: 'cuso4', name: 'Sulfato de Cobre', formula: 'CuSO₄', type: 'salt', ph: 4.5, color: 'rgba(0, 0, 255, 0.6)', density: 3.60, tempChange: 0, reactivity: 1, danger: 2, desc: "Sal azul brillante." },
  { id: 'fecl3', name: 'Cloruro Férrico', formula: 'FeCl₃', type: 'salt', ph: 2.0, color: 'rgba(200, 150, 50, 0.6)', density: 2.90, tempChange: 1, reactivity: 2, danger: 2, desc: "Amarillo/marrón, corrosivo." },
  { id: 'agno3', name: 'Nitrato de Plata', formula: 'AgNO₃', type: 'salt', ph: 6.0, color: 'rgba(240, 240, 240, 0.5)', density: 4.35, tempChange: 0, reactivity: 2, danger: 2, desc: "Precipita cloruros, mancha." },
  { id: 'ki', name: 'Yoduro de Potasio', formula: 'KI', type: 'salt', ph: 7.0, color: 'rgba(255, 255, 255, 0.8)', density: 3.12, tempChange: 0, reactivity: 2, danger: 1, desc: "Catalizador para peróxido." },
  { id: 'znso4', name: 'Sulfato de Zinc', formula: 'ZnSO₄', type: 'salt', ph: 5.0, color: 'rgba(255, 255, 255, 0.5)', density: 3.54, tempChange: 0, reactivity: 1, danger: 2, desc: "Sal cristalina blanca." },
  { id: 'mgso4', name: 'Sulfato de Magnesio', formula: 'MgSO₄', type: 'salt', ph: 6.0, color: 'rgba(255, 255, 255, 0.4)', density: 2.66, tempChange: 0, reactivity: 0, danger: 0, desc: "Sal de Epsom." },
  { id: 'pbno32', name: 'Nitrato de Plomo', formula: 'Pb(NO₃)₂', type: 'salt', ph: 4.0, color: 'rgba(255, 255, 255, 0.9)', density: 4.53, tempChange: 0, reactivity: 2, danger: 3, desc: "Sal tóxica de metal pesado." },
  { id: 'caco3', name: 'Carbonato de Calcio', formula: 'CaCO₃', type: 'salt', ph: 9.4, color: 'rgba(255, 255, 255, 1)', density: 2.71, tempChange: 0, reactivity: 1, danger: 0, desc: "Mármol/Tiza en polvo." },
  { id: 'h2o2', name: 'Peróxido de Hidrógeno', formula: 'H₂O₂', type: 'oxidizer', ph: 4.5, color: 'rgba(255, 255, 255, 0.3)', density: 1.45, tempChange: 2, reactivity: 3, danger: 2, desc: "Agente oxidante y blanqueador." },

  // --- Orgánicos y Solventes ---
  { id: 'c2h5oh', name: 'Etanol', formula: 'C₂H₅OH', type: 'solvent', ph: 7.3, color: 'rgba(200, 200, 200, 0.1)', density: 0.79, tempChange: -2, reactivity: 1, danger: 2, desc: "Alcohol volátil e inflamable." },
  { id: 'ch3oh', name: 'Metanol', formula: 'CH₃OH', type: 'solvent', ph: 7.0, color: 'rgba(255, 255, 255, 0.05)', density: 0.79, tempChange: -2, reactivity: 1, danger: 3, desc: "Alcohol tóxico e inflamable." },
  { id: 'acetone', name: 'Acetona', formula: 'C₃H₆O', type: 'solvent', ph: 7.0, color: 'rgba(255, 255, 255, 0.1)', density: 0.78, tempChange: -3, reactivity: 1, danger: 2, desc: "Disolvente orgánico común." },
  { id: 'c6h12o6', name: 'Glucosa', formula: 'C₆H₁₂O₆', type: 'organic', ph: 7.0, color: 'rgba(255, 255, 240, 0.6)', density: 1.54, tempChange: 0, reactivity: 1, danger: 0, desc: "Azúcar simple." },
  { id: 'c12h22o11', name: 'Sacarosa', formula: 'C₁₂H₂₂O₁₁', type: 'organic', ph: 7.0, color: 'rgba(255, 255, 255, 0.9)', density: 1.59, tempChange: 0, reactivity: 1, danger: 0, desc: "Azúcar común." },

  // --- Elementos Puros y Metales ---
  { id: 'mg', name: 'Magnesio (Cinta)', formula: 'Mg', type: 'metal', ph: 7.0, color: 'rgba(192, 192, 192, 1)', density: 1.74, tempChange: 0, reactivity: 3, danger: 2, desc: "Metal ligero inflamable." },
  { id: 'zn', name: 'Zinc (Granalla)', formula: 'Zn', type: 'metal', ph: 7.0, color: 'rgba(120, 120, 130, 1)', density: 7.14, tempChange: 0, reactivity: 2, danger: 1, desc: "Metal reactivo con ácidos." },
  { id: 'cu', name: 'Cobre (Virutas)', formula: 'Cu', type: 'metal', ph: 7.0, color: 'rgba(184, 115, 51, 1)', density: 8.96, tempChange: 0, reactivity: 1, danger: 0, desc: "Metal conductor rojizo." },
  { id: 'fe', name: 'Hierro (Limaduras)', formula: 'Fe', type: 'metal', ph: 7.0, color: 'rgba(50, 50, 50, 1)', density: 7.87, tempChange: 0, reactivity: 2, danger: 0, desc: "Metal ferromagnético." },
  { id: 'al', name: 'Aluminio (Papel)', formula: 'Al', type: 'metal', ph: 7.0, color: 'rgba(220, 220, 225, 1)', density: 2.70, tempChange: 0, reactivity: 2, danger: 0, desc: "Metal ligero reactivo." },
  { id: 'i2', name: 'Yodo (Cristales)', formula: 'I₂', type: 'halogen', ph: 5.5, color: 'rgba(75, 0, 130, 0.9)', density: 4.93, tempChange: 0, reactivity: 2, danger: 2, desc: "Sólido violeta oscuro, presumiblemente sublima." },
  { id: 's8', name: 'Azufre (Polvo)', formula: 'S₈', type: 'non-metal', ph: 7.0, color: 'rgba(255, 255, 0, 0.9)', density: 2.07, tempChange: 0, reactivity: 1, danger: 1, desc: "Polvo amarillo característico." },

  // --- Indicadores ---
  { id: 'phen', name: 'Fenolftaleína', formula: 'C₂₀H₁₄O₄', type: 'indicator', ph: 7.0, color: 'rgba(255, 192, 203, 0.2)', density: 1.28, tempChange: 0, reactivity: 0, danger: 0, desc: "Incoloro en ácido, rosa en base." },
  { id: 'univ', name: 'Indicador Universal', formula: 'Mix', type: 'indicator', ph: 7.0, color: 'rgba(0, 255, 0, 0.3)', density: 1.00, tempChange: 0, reactivity: 0, danger: 1, desc: "Cambia de espectro según pH." },
];

const FAMILY_COLORS: Record<string, string> = {
  "alkali": "bg-red-50 border-red-200 text-red-900 hover:bg-red-100",
  "alkaline-earth": "bg-gray-100 border-gray-200 text-gray-900 hover:bg-gray-200",
  "transition-metal": "bg-gray-50 border-gray-100 text-gray-500 hover:bg-gray-100",
  "post-transition": "bg-gray-200 border-gray-300 text-gray-800 hover:bg-gray-300",
  "metalloid": "bg-red-100 border-red-300 text-red-900 hover:bg-red-200",
  "non-metal": "bg-gray-50 border-gray-200 text-gray-900 hover:bg-gray-100",
  "halogen": "bg-red-200 border-red-400 text-red-950 hover:bg-red-300",
  "noble-gas": "bg-gray-900 border-black text-white hover:bg-black",
  "lanthanide": "bg-gray-50 border-gray-100 text-gray-400 hover:bg-gray-100",
  "actinide": "bg-red-900 border-red-950 text-white hover:bg-red-950",
  "unknown": "bg-gray-50 border-gray-100 text-gray-400"
};

const PROMPT_TEXT = `Actúa como un Arquitecto de Software y Senior Frontend Engineer experto en IA. Genera el código completo de una aplicación web React (Vite + TS + Tailwind) llamada "Laborator IA" que cumpla estrictamente con la siguiente especificación técnica:

### 1. CORE DE LA APLICACIÓN (App.tsx) - "El Laboratorio"
El laboratorio debe ser un simulador químico interactivo.

*   **Estado:** Inventario de químicos, Contenido del Vaso (Array), pH, Temperatura, Volumen total, Logs de reacción.
*   **Interfaz:**
    *   **Izquierda:** Lista de reactivos con buscador. Datos: Fórmula, Peligro (Skull icon), Reactividad (Zap icon).
    *   **Centro:** Vaso de precipitados visual. El nivel del líquido debe subir dinámicamente (CSS height %). Controles para Calentar/Enfriar/Agitar/Limpiar.
    *   **Derecha:** Panel de Telemetría (pH y Temp en tiempo real) y Bitácora de eventos.
*   **Reactivos Iniciales:** Array de objetos con propiedades físicas reales (pH, densidad, color RGBA). Incluir: H2O, HCl, NaOH, H2SO4, NH3, Na, K, etc.

### 2. INTEGRACIÓN CON GEMINI API (@google/genai)
Usa el SDK oficial. Crea una función central \`callGeminiIA(mode, data)\` que maneje los siguientes modos con Prompts Estructurados (JSON Schema):

*   **Modo 'microscope' (Microscopio):**
    *   Prompt: "Describe molecularmente la mezcla actual [lista de químicos] a [temp]°C y pH [ph]."
    *   Output JSON: \`{ title: string, visual_description: string, main_species: string[], molecular_activity: string }\`.
    *   UI: Un modal grande que muestre estos datos con iconos científicos (DNA, Microscope).
*   **Modo 'quiz' (Desafío):**
    *   Prompt: "Genera una pregunta difícil sobre la mezcla actual."
    *   Output JSON: \`{ question: string, options: string[], correct_index: number, explanation: string }\`.
    *   UI: Juego de trivia interactivo con feedback inmediato (verde/rojo).
*   **Modo 'synthesis' (Tabla Periódica):**
    *   UI: Renderiza una Tabla Periódica interactiva (Grid CSS). Al hacer clic en elementos, se añaden a un buffer ("Cámara de Síntesis").
    *   Acción: Botón "Sintetizar" envía la fórmula (ej: "H 2 O 1") a Gemini.
    *   Prompt: "Crea un compuesto químico virtual estable basado en [formula]. Deduce propiedades."
    *   Output JSON: \`{ id, name, formula, type, ph, color, density, reactivity, danger, desc, stability_note, is_viable: boolean }\`.
    *   Resultado: El nuevo compuesto se añade al inventario del usuario en tiempo real.
*   **Modo 'prediction' (Predicción):**
    *   Antes de añadir un químico, predice si explotará o cambiará el color drásticamente.

### 3. DISEÑO Y UX (Tailwind CSS)
*   **Estética:** "Clean Lab". Fondo blanco (#ffffff), acentos en Rojo Científico (#b91c1c) y Gris Oscuro (#111827).
*   **Componentes:** Bordes redondeados (\`rounded-3xl\`), sombras suaves (\`shadow-xl\`), efectos de cristal (\`backdrop-blur-md\`).
*   **Animaciones:** Usa \`animate-in fade-in zoom-in slide-in-from-bottom\` para todos los modales y notificaciones.
*   **Iconografía:** Librería \`lucide-react\` obligatoria para todo.

### 4. REQUISITOS TÉCNICOS DE SALIDA
- Proporciona el código fuente íntegro en un bloque de código único y funcional para React (Vite + TS).
- Implementa la lógica de simulación química (cálculos de pH dinámico, variaciones de temperatura y gestión de volumen) de forma robusta.
- Incluye la gestión de estados avanzada y el manejo de excepciones para la API de Gemini (especialmente errores 429).
- Asegura que el diseño sea minimalista y responsivo, respetando estrictamente la paleta de colores: fondo blanco, textos negros y acentos en rojo científico.
- Estructura el código para ser modular, altamente legible y listo para despliegue en producción.`;

// --- DATA GENERATOR FOR 118 ELEMENTS ---
const RAW_ELEMENTS = [
  "H,Hidrógeno,non-metal", "He,Helio,noble-gas", "Li,Litio,alkali", "Be,Berilio,alkaline-earth",
  "B,Boro,metalloid", "C,Carbono,non-metal", "N,Nitrógeno,non-metal", "O,Oxígeno,non-metal", "F,Flúor,halogen", "Ne,Neón,noble-gas",
  "Na,Sodio,alkali", "Mg,Magnesio,alkaline-earth", "Al,Aluminio,post-transition", "Si,Silicio,metalloid", "P,Fósforo,non-metal", "S,Azufre,non-metal", "Cl,Cloro,halogen", "Ar,Argón,noble-gas",
  "K,Potasio,alkali", "Ca,Calcio,alkaline-earth", "Sc,Escandio,transition-metal", "Ti,Titanio,transition-metal", "V,Vanadio,transition-metal", "Cr,Cromo,transition-metal", "Mn,Manganeso,transition-metal", "Fe,Hierro,transition-metal", "Co,Cobalto,transition-metal", "Ni,Níquel,transition-metal", "Cu,Cobre,transition-metal", "Zn,Zinc,transition-metal", "Ga,Galio,post-transition", "Ge,Germanio,metalloid", "As,Arsénico,metalloid", "Se,Selenio,non-metal", "Br,Bromo,halogen", "Kr,Kriptón,noble-gas",
  "Rb,Rubidio,alkali", "Sr,Estroncio,alkaline-earth", "Y,Itrio,transition-metal", "Zr,Circonio,transition-metal", "Nb,Niobio,transition-metal", "Mo,Molibdeno,transition-metal", "Tc,Tecnecio,transition-metal", "Ru,Rutenio,transition-metal", "Rh,Rodio,transition-metal", "Pd,Paladio,transition-metal", "Ag,Plata,transition-metal", "Cd,Cadmio,transition-metal", "In,Indio,post-transition", "Sn,Estaño,post-transition", "Sb,Antimonio,metalloid", "Te,Telurio,metalloid", "I,Yodo,halogen", "Xe,Xenón,noble-gas",
  "Cs,Cesio,alkali", "Ba,Bario,alkaline-earth", "La,Lantano,lanthanide", "Ce,Cerio,lanthanide", "Pr,Praseodimio,lanthanide", "Nd,Neodimio,lanthanide", "Pm,Prometio,lanthanide", "Sm,Samario,lanthanide", "Eu,Europio,lanthanide", "Gd,Gadolinio,lanthanide", "Tb,Terbio,lanthanide", "Dy,Disprosio,lanthanide", "Ho,Holmio,lanthanide", "Er,Erbio,lanthanide", "Tm,Tulio,lanthanide", "Yb,Iterbio,lanthanide", "Lu,Lutecio,lanthanide",
  "Hf,Hafnio,transition-metal", "Ta,Tántalo,transition-metal", "W,Wolframio,transition-metal", "Re,Renio,transition-metal", "Os,Osmio,transition-metal", "Ir,Iridio,transition-metal", "Pt,Platino,transition-metal", "Au,Oro,transition-metal", "Hg,Mercurio,transition-metal", "Tl,Talio,post-transition", "Pb,Plomo,post-transition", "Bi,Bismuto,post-transition", "Po,Polonio,metalloid", "At,Astato,halogen", "Rn,Radón,noble-gas",
  "Fr,Francio,alkali", "Ra,Radio,alkaline-earth", "Ac,Actinio,actinide", "Th,Torio,actinide", "Pa,Protactinio,actinide", "U,Uranio,actinide", "Np,Neptunio,actinide", "Pu,Plutonio,actinide", "Am,Americio,actinide", "Cm,Curio,actinide", "Bk,Berkelio,actinide", "Cf,Californio,actinide", "Es,Einstenio,actinide", "Fm,Fermio,actinide", "Md,Mendelevio,actinide", "No,Nobelio,actinide", "Lr,Laurencio,actinide",
  "Rf,Rutherfordio,transition-metal", "Db,Dubnio,transition-metal", "Sg,Seaborgio,transition-metal", "Bh,Bohrio,transition-metal", "Hs,Hassio,transition-metal", "Mt,Meitnerio,unknown", "Ds,Darmstadtio,unknown", "Rg,Roentgenio,unknown", "Cn,Copernicio,transition-metal", "Nh,Nihonio,post-transition", "Fl,Flerovio,post-transition", "Mc,Moscovio,post-transition", "Lv,Livermorio,post-transition", "Ts,Teneso,halogen", "Og,Oganesón,noble-gas"
];

const ELEMENTS_DATA: Element[] = RAW_ELEMENTS.map((raw, index) => {
  const n = index + 1;
  const [s, name, cat] = raw.split(',');
  
  let p = 0;
  let g = 0;

  if (n === 1) { p = 1; g = 1; }
  else if (n === 2) { p = 1; g = 18; }
  else if (n >= 3 && n <= 10) { p = 2; g = n > 4 ? n + 8 : n - 2; } 
  else if (n >= 11 && n <= 18) { p = 3; g = n > 12 ? n + 2 : n - 10; } 
  else if (n >= 19 && n <= 36) { p = 4; g = n - 18; }
  else if (n >= 37 && n <= 54) { p = 5; g = n - 36; }
  else if (n >= 55 && n <= 86) { 
    p = 6; 
    if (n >= 57 && n <= 71) { p = 9; g = n - 57 + 3; } 
    else { g = n >= 72 ? n - 54 - 14 : n - 54; } 
  }
  else if (n >= 87 && n <= 118) { 
    p = 7; 
    if (n >= 89 && n <= 103) { p = 10; g = n - 89 + 3; } 
    else { g = n >= 104 ? n - 86 - 14 : n - 86; }
  }

  if (n >= 3 && n <= 4) g = n - 2;
  if (n >= 5 && n <= 10) g = n + 8;
  if (n >= 11 && n <= 12) g = n - 10;
  if (n >= 13 && n <= 18) g = n;

  return {
    n, s, name, cat, g, p,
    mass: (n * 2 + (n > 20 ? n * 0.5 : 0)).toFixed(2), 
    config: `[${n > 86 ? 'Rn' : n > 54 ? 'Xe' : n > 36 ? 'Kr' : n > 18 ? 'Ar' : n > 10 ? 'Ne' : n > 2 ? 'He' : ''}]...`
  };
});

export default function App() {
  const [isAuth, setIsAuth] = useState(false);
  const [userIp, setUserIp] = useState<string | null>(null);

  const [inventory, setInventory] = useState(INITIAL_CHEMICALS);
  const [beakerContents, setBeakerContents] = useState<any[]>([]);
  const [ph, setPh] = useState(7.0);
  const [temperature, setTemperature] = useState<number>(21.0);
  const [totalVolume, setTotalVolume] = useState(0);
  const [reactionLog, setReactionLog] = useState<{time: string, text: string, type: string}[]>([]);
  const [isExploded, setIsExploded] = useState(false);
  const [isSpinning, setIsSpinning] = useState(false);
  const [addAmount, setAddAmount] = useState(50);
  const [predictionMode, setPredictionMode] = useState(false);
  const [quotaExhausted, setQuotaExhausted] = useState(false);
  
  const [showTableModal, setShowTableModal] = useState(false);
  const [showQuizModal, setShowQuizModal] = useState(false);
  const [showMicroscopeModal, setShowMicroscopeModal] = useState(false);
  const [showPromptModal, setShowPromptModal] = useState(false);
  
  const [quizData, setQuizData] = useState<any>(null);
  const [microscopeData, setMicroscopeData] = useState<any>(null);
  const [previewCompound, setPreviewCompound] = useState<any>(null);
  const [quizAnswered, setQuizAnswered] = useState<number | null>(null);
  const [hoveredElement, setHoveredElement] = useState<Element | null>(null);
  const [composition, setComposition] = useState<Record<string, number>>({});
  const [manualCompoundName, setManualCompoundName] = useState("");
  const [loadingAi, setLoadingAi] = useState(false);
  const [copiedPrompt, setCopiedPrompt] = useState(false);

  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const storedAuth = localStorage.getItem('app_is_auth_v2');
    const hostname = window.location.hostname;
    const isDev = !hostname || hostname === 'localhost' || hostname === '127.0.0.1';

    if (isDev || storedAuth === 'true') {
      setIsAuth(true);
    }

    fetch('https://api.ipify.org?format=json')
      .then(res => res.json())
      .then(data => setUserIp(data.ip))
      .catch(() => setUserIp('Offline'));
  }, []);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [reactionLog]);

  const handleLogin = () => {
    localStorage.setItem('app_is_auth_v2', 'true');
    setIsAuth(true);
  };

  const handleCopyPrompt = () => {
    navigator.clipboard.writeText(PROMPT_TEXT).then(() => {
      setCopiedPrompt(true);
      setTimeout(() => setCopiedPrompt(false), 2000);
    });
  };

  const openKeySelector = async () => {
    if (window.aistudio?.openSelectKey) {
      await window.aistudio.openSelectKey();
      setQuotaExhausted(false);
      setReactionLog(prev => [...prev, { time: new Date().toLocaleTimeString(), text: "MODO SELECCIÓN: Se ha invocado el diálogo de API Key oficial.", type: 'info' }]);
    }
  };

  const callGeminiIA = async (mode: string, extraData: any = null) => {
    if (loadingAi) return;
    setLoadingAi(true);
    setQuotaExhausted(false);
    
    if (mode === 'quiz') { setShowQuizModal(true); setQuizData(null); setQuizAnswered(null); }
    if (mode === 'microscope') { setShowMicroscopeModal(true); setMicroscopeData(null); }
    if (mode === 'synthesis') { setPreviewCompound(null); }

    try {
      const contentsList = beakerContents.map(c => c.chem.name).join(', ') || "Vaso vacío";
      let prompt = "";
      let model = 'gemini-3-flash-preview';

      if (mode === 'prediction') {
        prompt = `Predice la reacción química al añadir ${extraData.name} a una mezcla de ${contentsList} con pH ${ph.toFixed(1)} y ${temperature.toFixed(1)}°C. Responde en JSON con {title, prediction_text, safety_level, expected_change}`;
      } else if (mode === 'microscope') {
        prompt = `Actúa como un microscopio electrónico. Describe molecularmente una mezcla de ${contentsList} a ${temperature.toFixed(1)}°C y pH ${ph.toFixed(1)}. Responde en JSON: {title, visual_description, main_species: ["especie1", "especie2"], molecular_activity}`;
      } else if (mode === 'synthesis') {
        model = 'gemini-3-pro-preview';
        prompt = `Genera un compuesto químico virtual correspondiente al identificador "${extraData}" (fórmula o nombre). Evalúa su estabilidad y viabilidad química real. Responde en JSON: {id, name, formula, type, ph, color(rgba), density, tempChange, reactivity(1-3), danger(1-3), desc, stability_note, is_viable: boolean}`;
      } else if (mode === 'quiz') {
        prompt = `Genera una pregunta de selección múltiple sobre química relacionada con estos reactivos: ${contentsList}. Responde en JSON: {question, options: [4 strings], correct_index: number, explanation}`;
      }

      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      const response = await ai.models.generateContent({
        model: model,
        contents: prompt,
        config: { responseMimeType: "application/json" }
      });

      const parsed = JSON.parse(response.text || '{}');
      
      if (mode === 'synthesis') {
        setPreviewCompound(parsed);
      } else if (mode === 'quiz') {
        setQuizData(parsed);
      } else if (mode === 'microscope') {
        setMicroscopeData(parsed);
      } else {
        const info = parsed.visual_description || parsed.prediction_text || parsed.summary;
        setReactionLog(prev => [...prev, { 
          time: new Date().toLocaleTimeString(), 
          text: `IA ANALYSIS [${parsed.title}]: ${info}`, 
          type: 'reaction' 
        }]);
      }
    } catch (e: any) {
      console.error(e);
      const errorMessage = e.message || "";
      const isQuotaError = errorMessage.includes('429') || errorMessage.toLowerCase().includes('quota') || errorMessage.toLowerCase().includes('resource_exhausted');
      const isNotFoundError = errorMessage.includes('Requested entity was not found.');
      
      if (isQuotaError || isNotFoundError) {
        setQuotaExhausted(true);
        if (isNotFoundError && window.aistudio?.openSelectKey) {
            window.aistudio.openSelectKey();
        }
        setReactionLog(prev => [...prev, { time: new Date().toLocaleTimeString(), text: "ALERTA: Error de acceso o cuota agotada en motor IA.", type: 'reaction' }]);
      } else {
        setReactionLog(prev => [...prev, { time: new Date().toLocaleTimeString(), text: `ERROR CRÍTICO: ${e.message || "Fallo en la comunicación con el motor IA."}`, type: 'reaction' }]);
      }
      
      if (mode === 'microscope') setShowMicroscopeModal(false);
      if (mode === 'quiz') setShowQuizModal(false);
    } finally {
      setLoadingAi(false);
    }
  };

  const addChemical = (chem: any) => {
    if (isExploded) return;
    if (predictionMode) {
      callGeminiIA('prediction', chem);
      return;
    }
    const addedVol = addAmount;
    setBeakerContents(prev => [...prev, { chem, volume: addedVol }]);
    setTotalVolume(v => v + addedVol);
    setReactionLog(prev => [...prev, { time: new Date().toLocaleTimeString(), text: `Añadido ${addedVol}ml de ${chem.name}`, type: 'info' }]);
  };

  const confirmSynthesis = () => {
    if (!previewCompound) return;
    setInventory(prev => [previewCompound, ...prev]);
    setShowTableModal(false);
    setComposition({});
    setManualCompoundName("");
    setReactionLog(prev => [...prev, { time: new Date().toLocaleTimeString(), text: `SÍNTESIS: ${previewCompound.name} (${previewCompound.formula}) creado correctamente.`, type: 'info' }]);
    setPreviewCompound(null);
  };

  const resetLab = () => {
    setBeakerContents([]); setPh(7.0); setTemperature(21.0); setTotalVolume(0); setIsExploded(false);
    setReactionLog([{ time: new Date().toLocaleTimeString(), text: "Sistema reiniciado.", type: 'info' }]);
  };

  if (!isAuth) return <Security onLogin={handleLogin} />;

  return (
    <Shell onCrear={() => { setShowTableModal(true); setPreviewCompound(null); }} onMicro={() => callGeminiIA('microscope')} onDesafio={() => callGeminiIA('quiz')} userIp={userIp}>
      <div className="flex w-full h-[calc(100vh-180px)] gap-6 animate-in fade-in duration-700">
        
        <aside className="w-80 bg-white border border-gray-200 rounded-3xl flex flex-col overflow-hidden shadow-sm">
          <div className="p-6 border-b border-gray-100 bg-gray-50/50 space-y-4">
            <div>
              <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-3 flex items-center gap-2">
                <Settings2 size={14} /> Dosificación
              </h3>
              <div className="flex items-center gap-3">
                <input type="range" min="10" max="100" step="10" value={addAmount} onChange={(e) => setAddAmount(Number(e.target.value))} className="flex-1 h-1.5 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-red-700" />
                <span className="font-mono font-bold text-gray-900 text-xs w-8 text-right">{addAmount}ml</span>
                <button onClick={() => setPredictionMode(!predictionMode)} className={`p-2 rounded-xl transition-all border ${predictionMode ? 'bg-red-700 text-white border-red-700 shadow-md' : 'bg-gray-100 text-gray-400 border-transparent hover:bg-gray-200 hover:text-gray-600'}`} title={predictionMode ? "Predictor IA Activo" : "Activar Predictor"}>
                  {predictionMode ? <Eye size={16} /> : <EyeOff size={16} />}
                </button>
              </div>
            </div>
            {quotaExhausted && (
              <div className="bg-red-700 text-white p-3 rounded-2xl flex flex-col gap-2 animate-bounce">
                <p className="text-[9px] font-black uppercase tracking-widest text-center">Cuota Agotada</p>
                <button onClick={openKeySelector} className="bg-white text-red-700 py-1.5 rounded-xl font-black text-[9px] uppercase tracking-widest hover:bg-gray-100 flex items-center justify-center gap-1">
                  <Key size={10} /> Cambiar Clave
                </button>
              </div>
            )}
            {predictionMode && !quotaExhausted && (
              <div className="bg-gray-900 text-white p-2 rounded-lg text-[9px] font-black text-center uppercase tracking-wider animate-in fade-in slide-in-from-top-1">Modo Predicción Activo</div>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-2 custom-scrollbar">
            {inventory.map(chem => (
              <button key={chem.id} onClick={() => addChemical(chem)} className="w-full text-left p-4 rounded-2xl border border-gray-100 bg-white hover:border-red-700 hover:shadow-md transition-all group flex items-center justify-between active:scale-95">
                <div className="space-y-1">
                  <p className="text-sm font-black text-gray-900 group-hover:text-red-700 uppercase">{chem.name}</p>
                  <div className="flex items-center gap-2">
                     <p className="text-[9px] font-mono text-gray-400">{chem.formula}</p>
                     {chem.danger > 1 && <span className="text-[8px] flex items-center text-red-700 bg-red-50 px-1 rounded font-black" title="Peligroso"><Skull size={8} className="mr-0.5" />{chem.danger}</span>}
                     {chem.reactivity > 1 && <span className="text-[8px] flex items-center text-gray-900 bg-gray-100 px-1 rounded font-black" title="Reactivo"><ZapIcon size={8} className="mr-0.5" />{chem.reactivity}</span>}
                  </div>
                </div>
                <div className="w-2 h-8 rounded-full" style={{ backgroundColor: chem.color }} />
              </button>
            ))}
          </div>
        </aside>

        <section className="flex-1 flex flex-col items-center justify-center gap-12 relative bg-gray-50/30 rounded-[3rem] border border-gray-100 shadow-inner overflow-hidden">
          {loadingAi && (
            <div className="absolute inset-0 z-50 bg-white/60 backdrop-blur-sm flex flex-col items-center justify-center animate-in fade-in duration-300">
               <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl flex flex-col items-center border border-gray-100">
                  <Loader2 size={48} className="text-red-700 animate-spin mb-4" />
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-900 animate-pulse">Procesando IA...</p>
               </div>
            </div>
          )}

          <div className="w-72 h-96 border-4 border-gray-300 border-t-0 rounded-b-[4rem] relative overflow-hidden bg-white/40 backdrop-blur-sm shadow-2xl shrink-0">
            <div className="absolute bottom-0 w-full bg-red-700/10 transition-all duration-700" style={{ height: `${(totalVolume/500)*100}%` }} />
            {isSpinning && <div className="absolute inset-0 bg-gray-900/5 animate-pulse" />}
          </div>
          
          <div className="flex gap-4 z-10">
            <button onClick={() => setTemperature(t => t - 10)} className="p-4 bg-white border border-gray-200 rounded-2xl text-gray-400 hover:text-red-700 shadow-sm transition-all active:scale-95"><Snowflake size={24} /></button>
            <button onClick={() => { setIsSpinning(true); setTimeout(()=> setIsSpinning(false), 1000)}} className="p-4 bg-white border border-gray-200 rounded-2xl text-gray-400 hover:text-red-700 shadow-sm transition-all active:scale-95"><RefreshCw size={24} className={isSpinning ? 'animate-spin' : ''} /></button>
            <button onClick={() => setTemperature(t => t + 10)} className="p-4 bg-white border border-gray-200 rounded-2xl text-gray-400 hover:text-red-700 shadow-sm transition-all active:scale-95"><Flame size={24} /></button>
            <button onClick={() => setShowPromptModal(true)} className="p-4 bg-white border border-gray-200 rounded-2xl text-gray-400 hover:text-red-700 shadow-sm transition-all active:scale-95"><FileCode size={24} /></button>
            <button onClick={resetLab} className="p-4 bg-white border border-gray-200 rounded-2xl text-gray-400 hover:bg-red-700 hover:text-white shadow-sm transition-all active:scale-95"><Trash2 size={24} /></button>
          </div>
        </section>

        <aside className="w-80 flex flex-col gap-6">
          <div className="bg-white border border-gray-200 rounded-3xl p-6 shadow-sm space-y-6">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 flex items-center gap-2"><Activity size={14} /> Telemetría</h3>
            <div className="grid grid-cols-2 gap-2">
              <div className="bg-gray-50 p-3 rounded-2xl border border-gray-100 text-center">
                <p className="text-[8px] font-black uppercase text-gray-400">Temp</p>
                <p className="text-xl font-mono font-black text-gray-900">{temperature.toFixed(1)}°C</p>
              </div>
              <div className="bg-gray-50 p-3 rounded-2xl border border-gray-100 text-center">
                <p className="text-[8px] font-black uppercase text-gray-400">pH</p>
                <p className="text-xl font-mono font-black text-red-700">{ph.toFixed(1)}</p>
              </div>
            </div>
          </div>
          <div className="flex-1 bg-white border border-gray-200 rounded-3xl p-6 shadow-sm flex flex-col min-h-0">
            <h3 className="text-[10px] font-black uppercase tracking-[0.2em] text-gray-400 mb-4">Bitácora</h3>
            <div className="flex-1 overflow-y-auto space-y-2 font-mono text-[9px] custom-scrollbar" ref={scrollRef}>
              {reactionLog.map((log, i) => (
                <div key={i} className={`p-2 rounded-lg border-l-2 ${log.type === 'reaction' ? 'bg-red-50 border-red-700 text-red-700' : 'bg-gray-50 border-gray-200 text-gray-400'}`}>
                  {log.text}
                </div>
              ))}
            </div>
          </div>
        </aside>
      </div>

      {showPromptModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-md animate-in fade-in">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden flex flex-col border border-gray-100">
            <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <div className="flex items-center gap-4">
                 <div className="p-3 bg-gray-900 text-white rounded-2xl"><FileCode size={28} /></div>
                 <div>
                    <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Generador de Prompt</h3>
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Configuración Molecular</p>
                 </div>
              </div>
              <div className="flex items-center gap-8">
                <img src={`https://api.qrserver.com/v1/create-qr-code/?size=250x250&data=${encodeURIComponent(window.location.href)}`} alt="QR Code" className="w-24 h-24 rounded-2xl border-4 border-white shadow-xl bg-white" />
                <button onClick={() => setShowPromptModal(false)} className="text-gray-400 hover:text-red-700 transition-colors"><X size={32}/></button>
              </div>
            </div>
            <div className="p-8 overflow-y-auto custom-scrollbar flex-1 relative">
               <div className="bg-gray-900 rounded-3xl p-6 relative group border border-gray-800 shadow-inner">
                  <pre className="text-xs font-mono text-gray-300 whitespace-pre-wrap leading-relaxed">{PROMPT_TEXT}</pre>
                  <div className="absolute top-4 right-4">
                    <button onClick={handleCopyPrompt} className="bg-white/10 hover:bg-white text-white hover:text-gray-900 p-2 rounded-xl backdrop-blur-md transition-all border border-white/20 flex items-center gap-2">
                      {copiedPrompt ? <Check size={16} /> : <Copy size={16} />}
                      <span className="text-[10px] font-black uppercase tracking-widest">{copiedPrompt ? 'Copiado' : 'Copiar'}</span>
                    </button>
                  </div>
               </div>
            </div>
          </div>
        </div>
      )}

      {showMicroscopeModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-md animate-in fade-in">
          <div className="bg-white rounded-[2.5rem] shadow-2xl w-full max-w-5xl max-h-[90vh] overflow-hidden flex flex-col border border-gray-100">
            <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <div className="flex items-center gap-4">
                 <div className="p-3 bg-red-700 text-white rounded-2xl"><Microscope size={28} /></div>
                 <div>
                    <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Análisis Molecular</h3>
                    <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Informe de Microscopía Electrónica</p>
                 </div>
              </div>
              <button onClick={() => setShowMicroscopeModal(false)} className="text-gray-400 hover:text-red-700"><X size={32}/></button>
            </div>
            <div className="p-8 overflow-y-auto custom-scrollbar">
              {loadingAi ? (
                 <div className="flex flex-col items-center gap-6 py-12">
                   <Loader2 size={48} className="text-red-700 animate-spin" />
                   <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">Escaneando muestra...</p>
                 </div>
              ) : microscopeData && (
                 <div className="space-y-6">
                    <div className="bg-gray-50 border border-gray-100 p-6 rounded-3xl relative overflow-hidden">
                       <Dna size={120} className="absolute -right-4 -bottom-4 text-gray-200 opacity-50 -rotate-12" />
                       <h4 className="text-lg font-black text-gray-900 mb-2 leading-tight">{microscopeData.title}</h4>
                       <p className="text-sm text-gray-600 leading-relaxed font-medium relative z-10">{microscopeData.visual_description}</p>
                    </div>
                    <div>
                       <h5 className="text-[10px] font-black uppercase tracking-widest text-gray-400 mb-3 flex items-center gap-2"><FlaskConical size={14}/> Especies Detectadas</h5>
                       <div className="flex flex-wrap gap-2">
                          {microscopeData.main_species?.map((s: string, i: number) => (
                             <span key={i} className="px-3 py-1.5 bg-white border border-gray-200 text-gray-900 rounded-xl text-xs font-bold uppercase tracking-wide">{s}</span>
                          ))}
                       </div>
                    </div>
                    <div className="bg-white border-l-4 border-red-700 pl-4 py-2">
                       <h5 className="text-[9px] font-black uppercase tracking-widest text-gray-400 mb-1">Actividad Molecular</h5>
                       <p className="text-xs text-gray-700 font-mono leading-relaxed">{microscopeData.molecular_activity}</p>
                    </div>
                 </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showQuizModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-md animate-in fade-in">
          <div className="bg-white rounded-[3rem] shadow-2xl w-full max-w-3xl max-h-[90vh] overflow-hidden flex flex-col border border-gray-100">
            <div className="p-8 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <h3 className="text-2xl font-black text-gray-900 uppercase tracking-tighter">Desafío IA</h3>
              <button onClick={() => setShowQuizModal(false)} className="text-gray-400 hover:text-red-700"><X size={32}/></button>
            </div>
            <div className="p-10 overflow-y-auto custom-scrollbar">
              {loadingAi ? (
                <div className="flex flex-col items-center gap-6 py-12">
                  <Loader2 size={48} className="text-red-700 animate-spin" />
                  <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400">Generando pregunta...</p>
                </div>
              ) : quizData && (
                <div className="space-y-6">
                  <p className="text-lg font-black text-gray-900 leading-tight">{quizData.question}</p>
                  <div className="space-y-3">
                    {quizData.options.map((opt: string, i: number) => (
                      <button key={i} onClick={() => setQuizAnswered(i)} className={`w-full text-left p-4 rounded-2xl border transition-all text-xs font-bold uppercase ${quizAnswered === null ? 'bg-white border-gray-100 hover:border-red-700' : i === (quizData.correct_index as number) ? 'bg-gray-900 text-white' : i === quizAnswered ? 'bg-red-700 text-white' : 'bg-gray-50 text-gray-300'}`}>{opt}</button>
                    ))}
                  </div>
                  {quizAnswered !== null && <div className="p-4 bg-gray-50 rounded-2xl border border-gray-100 text-xs text-gray-600 font-medium">{quizData.explanation}</div>}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {showTableModal && (
        <div className="fixed inset-0 z-[200] flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-md animate-in fade-in">
          <div className="bg-white rounded-[2rem] shadow-2xl w-full max-w-[95vw] h-[92vh] overflow-hidden border border-gray-100 flex flex-col">
            <div className="p-6 border-b border-gray-100 flex justify-between items-center bg-gray-50/50">
              <div className="flex items-center gap-4">
                <Table2 size={24} className="text-red-700" />
                <div>
                  <h3 className="text-xl font-black text-gray-900 uppercase tracking-tighter">Sistema Periódico Avanzado</h3>
                  <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest">Constructor de Compuestos v2.0</p>
                </div>
              </div>
              <button onClick={() => { setShowTableModal(false); setPreviewCompound(null); }} className="text-gray-400 hover:text-red-700"><X size={32}/></button>
            </div>
            <div className="flex-1 p-4 flex gap-6 overflow-hidden">
              <div className="flex-1 overflow-auto custom-scrollbar p-2 bg-white rounded-2xl shadow-inner">
                <div className="grid gap-0.5 min-w-[800px]" style={{ gridTemplateColumns: 'repeat(18, minmax(0, 1fr))', gridTemplateRows: 'repeat(10, minmax(0, 1fr))' }}>
                  {ELEMENTS_DATA.map(el => (
                    <button key={el.n} onMouseEnter={() => setHoveredElement(el)} onClick={() => { setPreviewCompound(null); setComposition(prev => ({ ...prev, [el.s]: (prev[el.s] || 0) + 1 })); }} style={{ gridColumn: el.g, gridRow: el.p }} className={`relative p-0.5 aspect-square rounded-md border flex flex-col items-center justify-center transition-all duration-200 group active:scale-90 hover:shadow-lg hover:z-10 ${FAMILY_COLORS[el.cat] || FAMILY_COLORS['unknown']}`}>
                      <span className="text-[5px] font-mono opacity-50 absolute top-0.5 left-0.5">{el.n}</span>
                      <span className="text-sm font-black tracking-tighter leading-none group-hover:scale-110 transition-transform">{el.s}</span>
                      <span className="text-[4px] uppercase font-bold truncate w-full text-center mt-0.5 opacity-60">{el.name}</span>
                    </button>
                  ))}
                  <div className="col-start-3 row-start-6 flex items-center justify-center text-[6px] font-black text-gray-300 uppercase tracking-widest border border-dashed border-gray-200 rounded-md">57-71</div>
                  <div className="col-start-3 row-start-7 flex items-center justify-center text-[6px] font-black text-gray-300 uppercase tracking-widest border border-dashed border-gray-200 rounded-md">89-103</div>
                </div>
              </div>
              <div className="w-80 flex flex-col gap-4">
                <div className="bg-white border-2 border-gray-100 rounded-[2rem] p-6 shadow-xl flex-1 flex flex-col min-h-0 relative">
                  <h4 className="text-[10px] font-black uppercase tracking-widest text-red-700 mb-3 flex items-center gap-2 shrink-0"><Atom size={12} /> Cámara de Síntesis</h4>
                  
                  {previewCompound ? (
                    <div className="flex-1 flex flex-col animate-in zoom-in-95 duration-500">
                       <div className="flex-1 overflow-y-auto custom-scrollbar space-y-4">
                          <div className="text-center p-4 bg-gray-50 rounded-2xl border border-gray-100">
                             <div className="w-12 h-12 rounded-full mx-auto mb-2 shadow-inner border-2 border-white" style={{ backgroundColor: previewCompound.color }} />
                             <h5 className="text-sm font-black text-gray-900 uppercase leading-tight">{previewCompound.name}</h5>
                             <p className="text-[10px] font-mono font-bold text-red-700">{previewCompound.formula}</p>
                          </div>
                          
                          <div className="space-y-3">
                             <div className="flex items-center justify-between px-1">
                                <span className="text-[9px] font-black text-gray-400 uppercase">Viabilidad</span>
                                {previewCompound.is_viable ? (
                                   <span className="flex items-center gap-1 text-[9px] font-black text-green-600 bg-green-50 px-2 py-0.5 rounded-full border border-green-100">
                                      <CheckCircle2 size={10} /> VIABLE
                                   </span>
                                ) : (
                                   <span className="flex items-center gap-1 text-[9px] font-black text-red-700 bg-red-50 px-2 py-0.5 rounded-full border border-red-100">
                                      <AlertTriangle size={10} /> INESTABLE
                                   </span>
                                )}
                             </div>
                             <div className="p-3 bg-white border border-gray-100 rounded-xl">
                                <h6 className="text-[8px] font-black text-red-700 uppercase tracking-widest mb-1 flex items-center gap-1">
                                   <ShieldCheck size={10} /> Análisis de Estabilidad
                                </h6>
                                <p className="text-[9px] text-gray-600 leading-relaxed font-medium">{previewCompound.stability_note}</p>
                             </div>
                             <div className="grid grid-cols-2 gap-2">
                                <div className="bg-gray-50 p-2 rounded-xl text-center">
                                   <p className="text-[7px] font-black text-gray-400 uppercase">Riesgo</p>
                                   <div className="flex justify-center gap-0.5 mt-1">
                                      {[...Array(3)].map((_, i) => (
                                         <Skull key={i} size={10} className={i < previewCompound.danger ? 'text-red-700' : 'text-gray-200'} />
                                      ))}
                                   </div>
                                </div>
                                <div className="bg-gray-50 p-2 rounded-xl text-center">
                                   <p className="text-[7px] font-black text-gray-400 uppercase">Reactividad</p>
                                   <div className="flex justify-center gap-0.5 mt-1">
                                      {[...Array(3)].map((_, i) => (
                                         <ZapIcon key={i} size={10} className={i < previewCompound.reactivity ? 'text-gray-900' : 'text-gray-200'} />
                                      ))}
                                   </div>
                                </div>
                             </div>
                          </div>
                       </div>
                       
                       <div className="pt-4 space-y-2">
                          <button 
                            onClick={confirmSynthesis} 
                            className="w-full py-3 bg-red-700 hover:bg-gray-900 text-white rounded-xl font-black text-[10px] uppercase tracking-widest transition-all shadow-lg shadow-red-700/20 active:scale-95 flex items-center justify-center gap-2"
                          >
                             <Check size={14} /> Validar y Añadir
                          </button>
                          <button 
                            onClick={() => setPreviewCompound(null)} 
                            className="w-full text-[9px] font-black uppercase text-gray-400 hover:text-red-700 transition-colors"
                          >
                             Descartar y Volver
                          </button>
                       </div>
                    </div>
                  ) : (
                    <>
                      <div className="flex-1 overflow-y-auto custom-scrollbar min-h-[40px] flex flex-wrap gap-1 font-mono text-xl font-black mb-4 items-start content-start">
                        {Object.entries(composition).map(([s, c]) => (
                          <span key={s} className="bg-gray-100 border border-gray-200 text-gray-900 px-2 py-1 rounded-lg flex items-center gap-1 group cursor-pointer hover:bg-red-50 hover:border-red-200 hover:text-red-700 transition-all" onClick={() => setComposition(prev => { const n={...prev}; delete n[s]; return n; })}>
                            {s}<sub className="text-xs text-gray-500 group-hover:text-red-500">{(c as number) > 1 ? c : ''}</sub>
                          </span>
                        ))}
                        {Object.keys(composition).length === 0 && !manualCompoundName && <span className="text-gray-300 text-[10px] italic">Seleccione elementos...</span>}
                      </div>
                      <input type="text" value={manualCompoundName} onChange={(e) => setManualCompoundName(e.target.value)} placeholder="Nombre manual..." className="w-full bg-gray-50 border border-gray-200 text-gray-900 text-xs font-bold rounded-xl px-4 py-3 focus:bg-white focus:border-red-700 outline-none transition-all placeholder:text-gray-400 mb-4" />
                      <div className="shrink-0 space-y-2">
                        <button onClick={() => { const formula = Object.entries(composition).map(([s,c])=>`${s}${c}`).join(''); callGeminiIA('synthesis', manualCompoundName.trim() || formula); }} disabled={(Object.keys(composition).length === 0 && !manualCompoundName.trim()) || loadingAi} className="w-full py-4 bg-red-700 hover:bg-gray-900 text-white rounded-2xl font-black uppercase tracking-widest transition-all shadow-lg shadow-red-700/20 flex items-center justify-center gap-3 disabled:opacity-20 active:scale-95">
                            {loadingAi ? <Loader2 className="animate-spin" size={20} /> : <Zap size={20} />} Sintetizar
                        </button>
                        <button onClick={() => { setComposition({}); setManualCompoundName(""); }} className="w-full text-[8px] font-black uppercase text-gray-400 hover:text-red-700 transition-colors">Limpiar</button>
                      </div>
                    </>
                  )}
                </div>
                <div className={`h-auto shrink-0 rounded-[2rem] border-2 p-4 flex flex-col transition-all duration-500 shadow-sm ${hoveredElement ? (FAMILY_COLORS[hoveredElement.cat] || FAMILY_COLORS['unknown']) : 'bg-white border-gray-100'}`}>
                  {hoveredElement ? (
                    <div className="animate-in fade-in slide-in-from-right-4">
                      <div className="flex justify-between items-start mb-2"><span className="text-3xl font-mono font-black">{hoveredElement.n}</span><div className="text-right"><p className="text-[7px] font-black uppercase opacity-60">Masa</p><p className="text-[10px] font-bold">{hoveredElement.mass}</p></div></div>
                      <h4 className="text-5xl font-black tracking-tighter mb-1 leading-none">{hoveredElement.s}</h4>
                      <h5 className="text-sm font-black uppercase tracking-tight opacity-90 mb-3 leading-tight">{hoveredElement.name}</h5>
                    </div>
                  ) : (
                    <div className="py-8 flex flex-col items-center justify-center text-center opacity-30"><Info size={32} className="mb-2" /><p className="text-[10px] font-black uppercase tracking-widest">Detalles científicos</p></div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Shell>
  );
}
