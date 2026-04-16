import { cp, mkdir, rm } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const scriptDir = dirname(fileURLToPath(import.meta.url));
const rootDir = resolve(scriptDir, "..");
const generatedPublicSrcDir = resolve(rootDir, "public", "src");
const generatedPublicVendorDir = resolve(rootDir, "public", "vendor");

const copies = [
  {
    from: resolve(rootDir, "src", "assets"),
    to: resolve(generatedPublicSrcDir, "assets"),
  },
  {
    from: resolve(rootDir, "src", "products.json"),
    to: resolve(generatedPublicSrcDir, "products.json"),
  },
  {
    from: resolve(rootDir, "src", "index.css"),
    to: resolve(generatedPublicSrcDir, "index.css"),
  },
  {
    from: resolve(rootDir, "src", "App.css"),
    to: resolve(generatedPublicSrcDir, "App.css"),
  },
  {
    from: resolve(rootDir, "src", "utils", "blog.css"),
    to: resolve(generatedPublicSrcDir, "utils", "blog.css"),
  },
  {
    from: resolve(rootDir, "src", "components", "AIChat.css"),
    to: resolve(generatedPublicSrcDir, "components", "AIChat.css"),
  },
  {
    from: resolve(rootDir, "src", "components", "AdminSidebar.css"),
    to: resolve(generatedPublicSrcDir, "components", "AdminSidebar.css"),
  },
  {
    from: resolve(rootDir, "src", "components", "AIShopRecommend.css"),
    to: resolve(generatedPublicSrcDir, "components", "AIShopRecommend.css"),
  },
  {
    from: resolve(rootDir, "src", "components", "Auth.css"),
    to: resolve(generatedPublicSrcDir, "components", "Auth.css"),
  },
  {
    from: resolve(rootDir, "src", "components", "modal.css"),
    to: resolve(generatedPublicSrcDir, "components", "modal.css"),
  },
  {
    from: resolve(rootDir, "src", "components", "signup.css"),
    to: resolve(generatedPublicSrcDir, "components", "signup.css"),
  },
  {
    from: resolve(rootDir, "src", "pages", "AdminDashboard.css"),
    to: resolve(generatedPublicSrcDir, "pages", "AdminDashboard.css"),
  },
  {
    from: resolve(rootDir, "src", "pages", "Orders.css"),
    to: resolve(generatedPublicSrcDir, "pages", "Orders.css"),
  },
  {
    from: resolve(rootDir, "src", "pages", "OrderDetail.css"),
    to: resolve(generatedPublicSrcDir, "pages", "OrderDetail.css"),
  },
  {
    from: resolve(rootDir, "node_modules", "bootstrap", "dist", "css", "bootstrap.min.css"),
    to: resolve(generatedPublicVendorDir, "bootstrap.min.css"),
  },
  {
    from: resolve(rootDir, "node_modules", "swiper", "swiper.css"),
    to: resolve(generatedPublicVendorDir, "swiper.css"),
  },
  {
    from: resolve(rootDir, "src", "assets", "css", "magnific-popup.css"),
    to: resolve(generatedPublicSrcDir, "assets", "css", "magnific-popup.css"),
  },
  {
    from: resolve(rootDir, "src", "assets", "css", "swiper.min.css"),
    to: resolve(generatedPublicSrcDir, "assets", "css", "swiper.min.css"),
  },
];

await rm(generatedPublicSrcDir, { recursive: true, force: true });
await rm(generatedPublicVendorDir, { recursive: true, force: true });

for (const { from, to } of copies) {
  await mkdir(dirname(to), { recursive: true });
  await cp(from, to, { recursive: true, force: true });
}

console.log("Prepared public assets for linked CSS and media files.");
