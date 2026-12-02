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
 * Structure mode preview: a compact box with the widget's name and settings. Design mode draws the full spreadsheet
 * (XSpreadsheet.editorPreview.jsx).
 *
 * @param {object} values
 * @returns {object}
 */
export function getPreview(values) {
    const mode = values.editable ? "Editable" : "View only";
    const buttons = [values.editable && values.isShowSave ? "Save" : null, values.isShowDownload ? "Download" : null]
        .filter(Boolean)
        .join(" · ");
    const height = values.height > 0 ? `${values.height}px high` : null;
    return {
        type: "Container",
        borders: true,
        borderRadius: 2,
        padding: 8,
        children: [
            { type: "Text", content: "Data Spreadsheet", bold: true },
            { type: "Text", content: [mode, buttons, height].filter(Boolean).join(" · "), fontSize: 8 }
        ]
    };
}
