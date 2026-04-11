const fs = require("fs");
const path = require("path");

const imagesFolder = "./images";
const outputFile = "./js/imageNames.js";

if (!fs.existsSync(imagesFolder)) {
  console.error(`❌ Папка "${imagesFolder}" не найдена!`);
  process.exit(1);
}

const files = fs.readdirSync(imagesFolder);
const images = files.filter((file) =>
  file.match(/\.(jpg|jpeg|png|gif|webp)$/i),
);

if (images.length === 0) {
  console.warn(`⚠️ В папке "${imagesFolder}" нет картинок!`);
}

const content = `// Автоматически сгенерировано ${new Date().toLocaleString()}
// Всего картинок: ${images.length}

const imageNames = ${JSON.stringify(images, null, 2)};

export default imageNames;
`;

fs.writeFileSync(outputFile, content, "utf8");
console.log(`✅ Сгенерировано ${images.length} картинок в ${outputFile}`);
console.log(`📁 Источник: ${imagesFolder}`);
