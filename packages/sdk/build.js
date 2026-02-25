import * as esbuild from "esbuild";
import * as fs from "fs";
import * as path from "path";

const isWatch = process.argv.includes("--watch");
const analyze = process.argv.includes("--analyze");

const buildOptions = {
  entryPoints: ["src/index.ts"],
  bundle: true,
  minify: true,
  sourcemap: true,
  outfile: "dist/widget.js",
  target: ["es2020"],
  format: "iife",
  globalName: "FloatyGuide",
  define: {
    "process.env.NODE_ENV": '"production"',
  },
  metafile: analyze,
  legalComments: "inline",
};

async function build() {
  try {
    const result = await esbuild.build(buildOptions);

    if (analyze) {
      const size = fs.statSync("dist/widget.js").size;
      const sizeKb = (size / 1024).toFixed(2);
      console.log(`📦 Bundle size: ${sizeKb} KB`);
      if (size > 102400) {
        console.warn("⚠️  Bundle exceeds 100KB target");
      } else {
        console.log("✅ Bundle under 100KB target");
      }
    }

    console.log("✅ SDK built successfully");
  } catch (error) {
    console.error("❌ Build failed:", error);
    process.exit(1);
  }
}

if (isWatch) {
  console.log("👀 Watching for changes...");
  esbuild.build({ ...buildOptions, watch: true });
} else {
  build();
}
