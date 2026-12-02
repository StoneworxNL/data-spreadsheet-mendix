import { readFileSync } from "fs";
import { join } from "path";
import { TextDecoder, TextEncoder } from "util";

if (!global.TextEncoder) global.TextEncoder = TextEncoder;
if (!global.TextDecoder) global.TextDecoder = TextDecoder;

const { openPackage, parseXml, readChart, readLayout } = require("../../external/ooxml");
const { writeAnchors } = require("../../external/workbookExport");

// Chart.js needs a canvas; only the configuration is tested here
jest.mock("chart.js", () => ({ Chart: { register: () => {} } }));
const { buildChartConfig } = require("../DrawingLayer");

const COLORS = ["#4472C4", "#ED7D31", "#A5A5A5", "#FFC000", "#5B9BD5", "#70AD47"];
// Excel's cached values stand in for the grid
const fromCache = (ref, cache, numeric) => cache.map(v => (numeric ? Number(v) : v));

function load() {
    const pkg = openPackage(
        new Uint8Array(readFileSync(join(__dirname, "../../external/__tests__/fixtures/chart-features.xlsx")))
    );
    return { pkg, layout: readLayout(pkg) };
}

describe("charts made in Excel", () => {
    it("puts a series on the secondary axis and shows its data labels", () => {
        const { layout } = load();
        const combo = layout.sheets[0].drawing.objects[0].chart;
        expect(combo.plots.map(p => [p.type, p.secondary])).toEqual([
            ["bar", false],
            ["line", true]
        ]);

        const { chartjs } = buildChartConfig(combo, fromCache, COLORS);
        const [orders, margin] = chartjs.data.datasets;
        expect(margin.yAxisID).toBe("y1");
        expect(chartjs.options.scales.y1.position).toBe("right");
        expect(orders.xsLabels).toEqual(expect.objectContaining({ value: true }));
        expect(chartjs.plugins.map(p => p.id)).toContain("xsDataLabels");
    });

    it("formats each value axis with its own number format", () => {
        const series = (idx, format, values) =>
            `<c:ser><c:idx val="${idx}"/><c:cat><c:strRef><c:f>Sheet1!$A$2:$A$4</c:f><c:strCache>` +
            ["Jan", "Feb", "Mar"].map((v, k) => `<c:pt idx="${k}"><c:v>${v}</c:v></c:pt>`).join("") +
            `</c:strCache></c:strRef></c:cat><c:val><c:numRef><c:f>Sheet1!$B$2:$B$4</c:f><c:numCache>` +
            `<c:formatCode>${format}</c:formatCode>` +
            values.map((v, k) => `<c:pt idx="${k}"><c:v>${v}</c:v></c:pt>`).join("") +
            `</c:numCache></c:numRef></c:val></c:ser>`;
        const valAx = (id, pos, numFmt) => `<c:valAx><c:axId val="${id}"/><c:axPos val="${pos}"/>${numFmt}</c:valAx>`;
        const comboXml = secondaryNumFmt =>
            parseXml(
                `<c:chartSpace xmlns:c="http://schemas.openxmlformats.org/drawingml/2006/chart"><c:chart><c:plotArea>` +
                    `<c:barChart><c:barDir val="col"/>${series(0, "€ #,##0", [1200, 3400, 2100])}` +
                    `<c:axId val="1"/><c:axId val="2"/></c:barChart>` +
                    `<c:lineChart>${series(
                        1,
                        "0%",
                        [0.1, 0.25, 0.4]
                    )}<c:axId val="3"/><c:axId val="4"/></c:lineChart>` +
                    `<c:catAx><c:axId val="1"/><c:axPos val="b"/></c:catAx>` +
                    valAx(2, "l", `<c:numFmt formatCode="General" sourceLinked="1"/>`) +
                    `<c:catAx><c:axId val="3"/><c:axPos val="b"/><c:delete val="1"/></c:catAx>` +
                    valAx(4, "r", secondaryNumFmt) +
                    `</c:plotArea></c:chart></c:chartSpace>`
            );

        const check = chart => {
            const { chartjs } = buildChartConfig(chart, fromCache, COLORS);
            const { y, y1 } = chartjs.options.scales;
            expect(y.ticks.callback(1200)).toBe("€ 1,200");
            expect([0.1, 0.25, 0.4].map(v => y1.ticks.callback(v))).toEqual(["10%", "25%", "40%"]);
            const [orders, margin] = chartjs.data.datasets;
            const tooltip = chartjs.options.plugins.tooltip.callbacks.label;
            expect(tooltip({ dataset: margin, parsed: { y: 0.1 } })).toBe(`${margin.label}: 10%`);
            expect(tooltip({ dataset: orders, parsed: { y: 3400 } })).toBe(`${orders.label}: € 3,400`);
        };

        // The secondary axis' own format code...
        const own = readChart(comboXml(`<c:numFmt formatCode="0%" sourceLinked="0"/>`));
        expect(own.plots.map(p => p.axisFormat)).toEqual([null, "0%"]);
        check(own);
        // ...or, when it's linked to the source, the format of the first series on that axis
        check(readChart(comboXml(`<c:numFmt formatCode="General" sourceLinked="1"/>`)));
    });

    it("draws a linear trendline", () => {
        const { layout } = load();
        const scatter = layout.sheets[0].drawing.objects[1].chart;
        expect(scatter.plots[0].series[0].trendlines).toEqual([expect.objectContaining({ type: "linear" })]);

        const { chartjs } = buildChartConfig(scatter, fromCache, COLORS);
        const trend = chartjs.data.datasets.find(d => d.xsTrend);
        expect(trend.label).toMatch(/^Linear/);
        // A straight line through the points: equal steps in x give equal steps in y
        const ys = trend.data.map(p => p.y);
        const xs = trend.data.map(p => p.x);
        const slope = (ys[1] - ys[0]) / (xs[1] - xs[0]);
        expect((ys[5] - ys[0]) / (xs[5] - xs[0])).toBeCloseTo(slope, 9);
    });

    it("writes anchors moved by inserted rows back into the drawing", () => {
        const { pkg, layout } = load();
        const drawing = layout.sheets[0].drawing;
        const { anchor } = drawing.objects[1];
        const before = anchor.from.row;
        anchor.from.row += 3;
        anchor.to.row += 3;
        anchor.moved = true;

        const xml = writeAnchors(pkg.text(drawing.path), drawing.objects);
        const rows = Array.from(
            xml.matchAll(/<xdr:from><xdr:col>\d+<\/xdr:col><xdr:colOff>\d+<\/xdr:colOff><xdr:row>(\d+)<\/xdr:row>/g)
        ).map(m => Number(m[1]));
        expect(rows[1]).toBe(before + 3);
        expect(rows[0]).toBe(drawing.objects[0].anchor.from.row);
    });
});
