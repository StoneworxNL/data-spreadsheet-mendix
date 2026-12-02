// Design mode preview: a static picture of the spreadsheet as it looks at runtime, so the page layout in Studio Pro
// matches the app. Structure mode uses the compact getPreview in XSpreadsheet.editorConfig.js.
import { createElement } from "react";

const TOOLBAR_HEIGHT = 41;
const TABS_HEIGHT = 40;
const ROW_HEIGHT = 25;
const COLUMNS = ["A", "B", "C", "D", "E", "F", "G"];
const SAMPLE = [
    ["Region", "Q1", "Q2", "Q3", "Q4", "Total"],
    ["North", "12,500", "14,200", "13,900", "16,800", "57,400"],
    ["South", "9,800", "10,400", "12,100", "11,950", "44,250"],
    ["East", "15,300", "14,800", "16,250", "18,900", "65,250"],
    ["West", "7,400", "8,900", "9,300", "10,750", "36,350"],
    ["Total", "45,000", "48,300", "51,550", "58,400", "203,250"]
];
const BORDER = "1px solid #e6e6e6";

function Toolbar() {
    const groups = [3, 2, 3, 4, 3, 2];
    const children = [];
    groups.forEach((count, g) => {
        if (g > 0) {
            children.push(
                createElement("div", {
                    key: `d${g}`,
                    style: { width: 1, height: 20, margin: "0 8px", background: "#e0e2e4" }
                })
            );
        }
        for (let i = 0; i < count; i++) {
            children.push(
                createElement("div", {
                    key: `${g}-${i}`,
                    style: { width: 16, height: 16, margin: "0 4px", borderRadius: 3, background: "#d6d9de" }
                })
            );
        }
    });
    return createElement(
        "div",
        {
            style: {
                display: "flex",
                alignItems: "center",
                height: TOOLBAR_HEIGHT,
                padding: "0 10px",
                boxSizing: "border-box",
                background: "#f5f6f7",
                borderBottom: BORDER
            }
        },
        children
    );
}

function Grid({ rows }) {
    const header = { background: "#f4f5f8", color: "#666", textAlign: "center", fontWeight: "normal" };
    const cells = [];
    const cell = (key, text, style) =>
        cells.push(
            createElement(
                "div",
                {
                    key,
                    style: {
                        height: ROW_HEIGHT,
                        lineHeight: `${ROW_HEIGHT - 1}px`,
                        padding: "0 5px",
                        boxSizing: "border-box",
                        overflow: "hidden",
                        whiteSpace: "nowrap",
                        borderRight: BORDER,
                        borderBottom: BORDER,
                        ...style
                    }
                },
                text
            )
        );
    cell("corner", "", header);
    COLUMNS.forEach(c => cell(`h${c}`, c, header));
    for (let r = 0; r < rows; r++) {
        cell(`i${r}`, String(r + 1), header);
        const data = SAMPLE[r] || [];
        COLUMNS.forEach((c, i) => {
            const text = data[i] || "";
            const bold = data.length > 0 && (r === 0 || r === SAMPLE.length - 1 || i === 0);
            cell(`${c}${r}`, text, {
                textAlign: r > 0 && i > 0 ? "right" : "left",
                fontWeight: bold ? "bold" : "normal"
            });
        });
    }
    return createElement(
        "div",
        {
            style: {
                display: "grid",
                gridTemplateColumns: `60px repeat(${COLUMNS.length}, 100px)`,
                gridAutoRows: ROW_HEIGHT,
                overflow: "hidden",
                font: "12px Arial, sans-serif",
                color: "#333",
                background: "#ffffff"
            }
        },
        cells
    );
}

function SheetTabs() {
    return createElement(
        "div",
        {
            style: {
                display: "flex",
                alignItems: "flex-end",
                height: TABS_HEIGHT,
                padding: "0 10px",
                boxSizing: "border-box",
                background: "#f5f6f7",
                borderTop: BORDER
            }
        },
        createElement(
            "div",
            {
                style: {
                    padding: "0 14px",
                    lineHeight: "30px",
                    background: "#ffffff",
                    borderBottom: "2px solid #4b89ff",
                    font: "12px Arial, sans-serif",
                    color: "#333"
                }
            },
            "Sheet1"
        )
    );
}

/**
 * @param {object} props
 * @returns {object}
 */
export function preview(props) {
    const { editable, isShowSave, isShowDownload, saveCaption, downloadCaption, height } = props;
    const previewHeight = height > 0 ? Math.min(height, 360) : 300;
    const gridHeight = previewHeight - (editable ? TOOLBAR_HEIGHT : 0) - TABS_HEIGHT;
    const rows = Math.max(1, Math.min(10, Math.floor((gridHeight - ROW_HEIGHT) / ROW_HEIGHT)));
    const showSave = editable && isShowSave;
    const btn = "btn mx-button btn-default spacing-outer-bottom-medium";

    return createElement(
        "div",
        { className: props.class, style: props.styleObject },
        showSave || isShowDownload
            ? createElement(
                  "div",
                  null,
                  showSave ? createElement("button", { type: "button", className: btn }, saveCaption || "Save") : null,
                  isShowDownload
                      ? createElement("button", { type: "button", className: btn }, downloadCaption || "Download")
                      : null
              )
            : null,
        createElement(
            "div",
            { style: { border: BORDER, background: "#ffffff", overflow: "hidden" } },
            editable ? createElement(Toolbar) : null,
            createElement(Grid, { rows }),
            createElement(SheetTabs)
        )
    );
}
