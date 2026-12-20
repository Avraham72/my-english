// Makes the PNG app icons from public/icon.svg (iPhone needs a PNG for the home screen).
import sharp from "sharp";

const sizes = { "icon-192.png": 192, "icon-512.png": 512, "apple-touch-icon.png": 180 };
for (const [file, size] of Object.entries(sizes)) {
  await sharp("public/icon.svg").resize(size, size).png().toFile(`public/${file}`);
  console.log("wrote public/" + file);
}
