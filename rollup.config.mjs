import { copyFileSync, existsSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { fileURLToPath } from "node:url";

// Extends the build from @mendix/pluggable-widgets-tools, which passes its configs in as `configDefaultConfig`.
//
// x-data-spreadsheet imports its styles as Less source (src/index.less), but the Mendix build only compiles
// CSS/Sass. Use the library's prebuilt CSS for the same version instead.
const prebuiltStyles = createRequire(import.meta.url).resolve("x-data-spreadsheet/dist/xspreadsheet.css");
const lessStylesImporter = /x-data-spreadsheet[\\/]src[\\/]index\.js$/;

const useXSpreadsheetPrebuiltCss = {
    name: "x-spreadsheet-prebuilt-css",
    resolveId(source, importer) {
        if (source === "./index.less" && importer && lessStylesImporter.test(importer)) {
            return prebuiltStyles;
        }
        return null;
    }
};

// The tools copy LICENSE into the package with a glob built from a Windows path, which finds nothing there. Copy it
// ourselves before their writeBundle step zips dist/tmp/widgets into the .mpk.
const widgetRoot = fileURLToPath(new URL(".", import.meta.url));
const copyLicense = {
    name: "x-spreadsheet-license",
    writeBundle() {
        const outDir = `${widgetRoot}dist/tmp/widgets`;
        mkdirSync(outDir, { recursive: true });
        if (existsSync(`${widgetRoot}LICENSE`)) copyFileSync(`${widgetRoot}LICENSE`, `${outDir}/LICENSE`);
    }
};

export default args =>
    args.configDefaultConfig.map(config => ({
        ...config,
        plugins: [useXSpreadsheetPrebuiltCss, copyLicense, ...config.plugins]
    }));
