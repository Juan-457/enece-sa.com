// Contenido textual tomado literalmente del sitio actual (enece-sa.com, sección Productos).
// Las fichas (specs) solo desglosan esa misma descripción; no agregan datos nuevos.
// shape/skin/flesh son solo parámetros visuales derivados de la descripción (forma, color de piel y de carne).
export const VARIETIES = [
  {
    name: "Atlantic",
    desc: "Variedad para la industria de chips. Tubérculo redondeado, piel casposa, ojos superficiales, carne blanca, buen calibre.",
    short: "Tubérculo redondeado · industria de chips",
    specs: [["Destino", "Industria de chips"], ["Forma", "Redondeado"], ["Piel", "Casposa"], ["Ojos", "Superficiales"], ["Carne", "Blanca"], ["Calibre", "Buen calibre"]],
    shape: [1.08, 1.0, 0.98], skin: "#a8875f", flesh: "#f7f3ea", fleshLabel: "Carne blanca", rough: 0.95
  },
  {
    name: "Innovator",
    desc: "Los tubérculos son oblongos a alargados, piel blanca amarilla rugosa, carne color crema, ojos superficiales, tamaño grande.",
    short: "Oblongo a alargado · carne crema",
    specs: [["Forma", "Oblongo a alargado"], ["Piel", "Blanca amarilla, rugosa"], ["Carne", "Color crema"], ["Ojos", "Superficiales"], ["Tamaño", "Grande"]],
    shape: [1.62, 0.9, 0.94], skin: "#cdb88f", flesh: "#f3e5bf", fleshLabel: "Carne crema", rough: 0.9
  },
  {
    name: "Taurus",
    desc: "Los tubérculos son grandes, redondos a oval redondeados, piel amarilla, ojos superficiales y resistentes.",
    short: "Grande · redondo a oval redondeado",
    specs: [["Tamaño", "Grande"], ["Forma", "Redondo a oval redondeado"], ["Piel", "Amarilla"], ["Ojos", "Superficiales y resistentes"]],
    shape: [1.26, 1.04, 1.02], skin: "#c9a862", flesh: null, fleshLabel: null, rough: 0.75
  },
  {
    name: "Spunta",
    desc: "Los tubérculos son oval alargados, piel suave, carne amarilla, rendimiento muy alto y madurez semitemprana.",
    short: "Oval alargado · madurez semitemprana",
    specs: [["Forma", "Oval alargado"], ["Piel", "Suave"], ["Carne", "Amarilla"], ["Rendimiento", "Muy alto"], ["Madurez", "Semitemprana"]],
    shape: [1.55, 0.86, 0.9], skin: "#d2b97f", flesh: "#f2d77e", fleshLabel: "Carne amarilla", rough: 0.6
  },
  {
    name: "Sagitta",
    desc: "Los tubérculos son oval alargados, piel suave, carne amarilla, tamaño grande y madurez tardía.",
    short: "Oval alargado · madurez tardía",
    specs: [["Forma", "Oval alargado"], ["Piel", "Suave"], ["Carne", "Amarilla"], ["Tamaño", "Grande"], ["Madurez", "Tardía"]],
    shape: [1.5, 0.92, 0.96], skin: "#c4a56e", flesh: "#f0d470", fleshLabel: "Carne amarilla", rough: 0.62
  }
];
