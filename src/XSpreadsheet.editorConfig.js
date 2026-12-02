import { hidePropertiesIn } from "@mendix/pluggable-widgets-tools";

/**
 * Studio Pro configuration: hides settings that don't apply and warns about combinations that don't work.
 *
 * @param {object} values
 * @param {object} defaultProperties
 * @returns {object}
 */
export function getProperties(values, defaultProperties) {
    const hide = keys => hidePropertiesIn(defaultProperties, values, keys);

    // Deprecated: files are always generated as binary data
    hide(["typeEnum"]);

    const saves = values.editable && values.isShowSave;
    if (!saves) hide(["afterSaveAction", "saveCaption", "saveMethod"]);
    if (!values.isShowDownload) hide(["downloadCaption"]);
    if (!saves && !values.isShowDownload) hide(["bookTypeEnum", "compression", "bookSST", "cellStyles"]);
    return defaultProperties;
}

/**
 * @param {object} values
 * @returns {Array<{ property: string, message: string, severity?: string }>}
 */
export function check(values) {
    const problems = [];
    if (values.isShowSave && !values.editable) {
        problems.push({
            property: "isShowSave",
            severity: "warning",
            message: "The Save button only shows when Editable is on."
        });
    }
    if (values.editable && values.isShowSave && values.saveMethod === "property" && !values.afterSaveAction) {
        problems.push({
            property: "afterSaveAction",
            severity: "warning",
            message:
                "With Save method 'Through the file property', commit the object in After Save Action, or the new file isn't stored."
        });
    }
    if (values.height < 0) {
        problems.push({ property: "height", message: "Height can't be negative. Use 0 for the CSS or window height." });
    }
    return problems;
}

/**
 * The widget's icon as a 16px inline SVG: a sheet with a teal header band and a grid.
 *
 * @param {object} c colours
 * @returns {string}
 */
function sheetIcon(c) {
    return `<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 16 16">
<rect x="0.5" y="0.5" width="15" height="15" rx="3" fill="${c.cell}" stroke="${c.line}"/>
<path d="M0.5 3.5a3 3 0 0 1 3-3h9a3 3 0 0 1 3 3v2h-15z" fill="#007693"/>
<path d="M5.5 5.5v10M10.5 5.5v10M0.5 9h15M0.5 12.5h15" stroke="${c.line}"/>
</svg>`;
}

/**
 * Structure mode preview: a compact card with the widget's name, its settings as badges and a small sheet. Design mode
 * draws the full spreadsheet (XSpreadsheet.editorPreview.jsx).
 *
 * @param {object} values
 * @param {boolean} isDarkMode
 * @returns {object}
 */
export function getPreview(values, isDarkMode) {
    const c = isDarkMode
        ? {
              card: "#252525",
              cell: "#3b3b3b",
              header: "#303030",
              line: "#555555",
              text: "#e8e8e8",
              muted: "#a0a0a0",
              badge: "#1e3e48",
              badgeText: "#9ad7ea",
              tool: "#5a5a5a"
          }
        : {
              card: "#ffffff",
              cell: "#ffffff",
              header: "#f2f2f4",
              line: "#d9d9de",
              text: "#1d1d1f",
              muted: "#6e6e73",
              badge: "#e6f3f8",
              badgeText: "#007693",
              tool: "#d6d9de"
          };
    const saves = values.editable && values.isShowSave;
    const badges = [
        values.editable ? "Editable" : "View only",
        saves ? "Save" : null,
        values.isShowDownload ? "Download" : null,
        values.height > 0 ? `${values.height} px` : "Fills container",
        saves && values.saveMethod === "property" ? "File property" : null
    ].filter(Boolean);
    const gap = { type: "Container", padding: 2, children: [] };
    const badge = text => ({
        type: "Container",
        backgroundColor: c.badge,
        borderRadius: 8,
        padding: 2,
        children: [{ type: "Text", content: `  ${text}  `, fontSize: 8, fontColor: c.badgeText }]
    });
    const cell = (text, { head = false, bold = false } = {}) => ({
        type: "Container",
        borders: true,
        borderWidth: 1,
        backgroundColor: head ? c.header : c.cell,
        padding: 2,
        children: [{ type: "Text", content: text || " ", fontSize: 7, bold, fontColor: head ? c.muted : c.text }]
    });
    const source = typeof values.fileDocument === "string" && values.fileDocument ? values.fileDocument : "Excel file";
    const rows = [
        ["", "A", "B", "C", "D", "E"],
        ["1", source, "", "", "", ""],
        ["2", "", "", "", "", ""],
        ["3", "", "", "", "", ""]
    ].map((row, r) => ({
        type: "RowLayout",
        columnSize: "grow",
        children: row.map((text, col) => cell(text, { head: r === 0 || col === 0, bold: r === 1 && col === 1 }))
    }));
    const toolbar = {
        type: "Container",
        backgroundColor: c.header,
        padding: 3,
        children: [
            {
                type: "RowLayout",
                columnSize: "fixed",
                children: [1, 2, 3, 4, 5, 6].flatMap(i => [
                    ...(i > 1 ? [gap] : []),
                    { type: "Container", backgroundColor: c.tool, borderRadius: 2, padding: 3, children: [] }
                ])
            }
        ]
    };
    return {
        type: "Container",
        borders: true,
        borderWidth: 1,
        borderRadius: 6,
        backgroundColor: c.card,
        padding: 6,
        children: [
            {
                type: "RowLayout",
                columnSize: "fixed",
                children: [
                    { type: "Image", document: sheetIcon(c), width: 16, height: 16 },
                    gap,
                    { type: "Text", content: "Data Spreadsheet", bold: true, fontSize: 10, fontColor: c.text },
                    { type: "Container", grow: 1, children: [] },
                    ...badges.flatMap((text, i) => (i ? [gap, badge(text)] : [badge(text)]))
                ]
            },
            { type: "Container", padding: 2, children: [] },
            ...(values.editable ? [toolbar] : []),
            ...rows
        ]
    };
}
