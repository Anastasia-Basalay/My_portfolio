// 3D-МОДЕЛИ ИЗ 3DS MAX
// 1. Экспортируй модель из 3ds Max в формат .glb и положи файл в папку models/
// 2. Добавь сюда блок с путём src, например: src: "models/pitcher.glb"
//
// Параметры модели (все, кроме title и src, необязательные):
//   description — подпись под окном модели
//   exposure    — яркость сцены: меньше число — темнее (по умолчанию 0.85)
//   materials   — свои материалы для частей модели (имена частей выводятся
//                 в консоли браузера: F12 → Console, строка «Части модели»).
//                 Пример:
//                 materials: { Sphere001: { color: "#edcca8", roughness: 0.45 } }
//                 Свойства: color, metalness, roughness, emissive,
//                 emissiveIntensity, opacity
//                 Если имена частей одинаковые, можно указать порядковый номер
//                 части: materials: { 0: {...}, 1: {...} }
//
// Загрузка по src работает, когда сайт открыт по ссылке (Vercel, GitHub Pages,
// Live Server). При открытии двойным щелчком по index.html браузер блокирует
// загрузку по пути — тогда перетащи .glb на окно модели (см. settings.js).

const models = [
  {
    title: "Свеча",
    description: "Моделирование и материалы в 3ds Max.",
    src: "models/svechechka_fixed2.glb"
  },
  {
    title: "Кувшин",
    description: "Медный кувшин, 3ds Max.",
    src: "models/pitcher.glb",
    exposure: 0.9,
    materials: { 0: { color: "#b8683a", metalness: 0.85, roughness: 0.35 } }
  },
  {
    title: "Гусь",
    description: "Low poly, 3ds Max.",
    src: "models/goose.glb",
    // 0 — перья, 1 — глаз, 2 — клюв и лапы
    materials: { 0: { color: "#e9e9ec", roughness: 0.6 }, 1: { color: "#111111", roughness: 0.4 }, 2: { color: "#e0620f", roughness: 0.6 } }
  },
  {
    title: "Кинжал",
    description: "Low poly, 3ds Max.",
    src: "models/dagger.glb",
    // 0 — рукоять (дерево), 1 — клинок (металл)
    materials: { 0: { color: "#8a5a2b", roughness: 0.65 }, 1: { color: "#7d8088", metalness: 0.85, roughness: 0.35 } }
  },
  {
    title: "Тыква",
    description: "Моделирование в 3ds Max.",
    src: "models/pumpkin.glb",
    // 0 — тело, 1 — вторая часть (хвостик)
    materials: { 0: { color: "#d9731a", roughness: 0.6 }, 1: { color: "#4b3a1a", roughness: 0.8 } }
  },
  {
    title: "Деталька",
    description: "Моделирование в 3ds Max.",
    src: "models/part.glb"
  },
  {
    title: "Кран",
    description: "Моделирование в 3ds Max.",
    src: "models/tap.glb"
  },
  {
    title: "Кот Мурзик",
    description: "Моделирование в 3ds Max.",
    src: "models/кот.glb"
  }
];
