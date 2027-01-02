import type {
    ColDef,
    ColGroupDef,
    DataTypeDefinitions,
    SideBarDef,
} from "ag-grid-community";
import {
    PERFORMANCE_DEFAULT_COLUMN_COUNT,
    PERFORMANCE_EXTRA_COLUMNS,
    PERFORMANCE_MONTHS,
    type PerformanceExtraColumn,
    type PerformanceRow,
} from "@core-demo-service/core-demo-service";
import type { WkChartOptions } from "@widget-kit/chart";
import {
    resolveGridColumns,
    WkRatingCellRenderer,
    WkSparklineCellRenderer,
    type GridColumnSpec,
} from "@widget-kit/grid";
import { GRID_DEMO_PERFORMANCE_GRID_ID } from "../constants/grid-demo-performance.constants";

const PARTICIPANT_GROUP_ID = "group-participant";
const GAME_GROUP_ID = "group-game";
const PERFORMANCE_GROUP_ID = "group-performance";
const MONTHLY_GROUP_ID = "group-monthly-breakdown";

const MONTH_HEADERS: Readonly<Record<string, string>> = {
    jan: "Jan",
    feb: "Feb",
    mar: "Mar",
    apr: "Apr",
    may: "May",
    jun: "Jun",
    jul: "Jul",
    aug: "Aug",
    sep: "Sep",
    oct: "Oct",
    nov: "Nov",
    dec: "Dec",
};

function extraGroupId(group: string): string {
    return `group-${group.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
}

function extraColumnKind(
    dataType: PerformanceExtraColumn["dataType"],
): "text" | "number" | "currency" | "percent" {
    switch (dataType) {
        case "currency":
            return "currency";
        case "percent":
            return "percent";
        case "text":
            return "text";
        case "number":
        case "rating":
        default:
            return "number";
    }
}

function createLeafSpecs(
    columnCount: number,
): readonly GridColumnSpec<PerformanceRow>[] {
    const specs: GridColumnSpec<PerformanceRow>[] = [
        {
            id: "name",
            header: "Name",
            kinds: "text",
            width: 200,
            rowDrag: true,
            enableRowGroup: true,
            enablePivot: true,
        },
        {
            id: "language",
            header: "Language",
            kinds: "text",
            width: 150,
            enableRowGroup: true,
            enablePivot: true,
            colDef: { filter: "agSetColumnFilter" },
        },
        {
            id: "country",
            header: "Country",
            kinds: "text",
            width: 150,
            enableRowGroup: true,
            enablePivot: true,
            colDef: { filter: "agSetColumnFilter" },
        },
        {
            id: "game.name",
            field: "game.name",
            header: "Game of Choice",
            kinds: "text",
            width: 180,
            enableRowGroup: true,
            enablePivot: true,
            tooltip: true,
            colDef: { filter: "agSetColumnFilter" },
        },
        {
            id: "game.bought",
            field: "game.bought",
            header: "Bought",
            kinds: "boolean",
            width: 110,
            enableRowGroup: true,
            enablePivot: true,
        },
        {
            id: "bankBalance",
            header: "Bank Balance",
            kinds: "currency",
            currency: "USD",
            width: 160,
            enableValue: true,
            aggFunc: "avg",
            colDef: { cellDataType: "currency" },
        },
        {
            id: "rating",
            header: "Rating",
            kinds: "number",
            width: 140,
            cellRenderer: WkRatingCellRenderer,
            cellRendererParams: { max: 5 },
            editor: {
                kind: "number",
                validators: [
                    { kind: "min", value: 0 },
                    { kind: "max", value: 5 },
                ],
            },
            enableRowGroup: true,
            enablePivot: true,
            enableValue: true,
            aggFunc: "avg",
        },
        {
            id: "totalWinnings",
            header: "Total Winnings",
            kinds: "currency",
            currency: "USD",
            width: 190,
            enableValue: true,
            aggFunc: "sum",
            colDef: { cellDataType: "currency" },
        },
        {
            id: "winningTrends",
            header: "Winning Trends",
            kinds: "text",
            width: 200,
            sortable: false,
            filter: false,
            columnGroupShow: "closed",
            cellRenderer: WkSparklineCellRenderer,
            cellRendererParams: {
                kind: "area",
                values: (params: { data?: PerformanceRow }) => {
                    const data = params.data;
                    if (!data) {
                        return [];
                    }
                    return PERFORMANCE_MONTHS.map(
                        (month) => Number(data[month] ?? 0),
                    );
                },
            },
        },
        ...PERFORMANCE_MONTHS.map<GridColumnSpec<PerformanceRow>>((month) => ({
            id: month,
            header: MONTH_HEADERS[month] ?? month,
            kinds: "number",
            width: 120,
            columnGroupShow: "open",
            enableValue: true,
            aggFunc: "sum",
        })),
    ];

    const extraCount = Math.max(
        0,
        columnCount - PERFORMANCE_DEFAULT_COLUMN_COUNT,
    );
    for (
        let index = 0;
        index < extraCount && index < PERFORMANCE_EXTRA_COLUMNS.length;
        index += 1
    ) {
        const extra = PERFORMANCE_EXTRA_COLUMNS[index];
        const spec: GridColumnSpec<PerformanceRow> = {
            id: extra.key,
            field: extra.key,
            header: extra.header,
            kinds: extraColumnKind(extra.dataType),
            width: 150,
            ...(extra.dataType === "currency"
                ? { currency: "USD", colDef: { cellDataType: "currency" } }
                : {}),
            ...(extra.dataType === "rating"
                ? {
                      cellRenderer: WkRatingCellRenderer,
                      cellRendererParams: { max: 5 },
                  }
                : {}),
        };
        specs.push(spec);
    }
    return specs;
}

function buildExtraGroups(
    columnCount: number,
    leafDefs: ReadonlyMap<string, ColDef<PerformanceRow>>,
): readonly ColGroupDef<PerformanceRow>[] {
    const extraCount = Math.max(
        0,
        columnCount - PERFORMANCE_DEFAULT_COLUMN_COUNT,
    );
    const grouped = new Map<string, ColDef<PerformanceRow>[]>();
    for (
        let index = 0;
        index < extraCount && index < PERFORMANCE_EXTRA_COLUMNS.length;
        index += 1
    ) {
        const extra = PERFORMANCE_EXTRA_COLUMNS[index];
        const def = leafDefs.get(extra.key);
        if (!def) {
            continue;
        }
        const children = grouped.get(extra.group) ?? [];
        children.push(def);
        grouped.set(extra.group, children);
    }
    return [...grouped.entries()].map(([group, children]) => ({
        headerName: group,
        groupId: extraGroupId(group),
        children,
    }));
}

export function buildPerformanceColumnDefs(
    columnCount: number,
): (ColDef<PerformanceRow> | ColGroupDef<PerformanceRow>)[] {
    const specs = createLeafSpecs(columnCount);
    const resolved = resolveGridColumns(specs, {
        gridId: GRID_DEMO_PERFORMANCE_GRID_ID,
    });
    const leafDefs = new Map(
        resolved.map((colDef) => [String(colDef.colId ?? ""), colDef]),
    );
    const get = (id: string): ColDef<PerformanceRow> =>
        leafDefs.get(id) ?? { colId: id, field: id, headerName: id };

    return [
        {
            headerName: "Participant",
            groupId: PARTICIPANT_GROUP_ID,
            children: [get("name"), get("language"), get("country")],
        },
        {
            headerName: "Game of Choice",
            groupId: GAME_GROUP_ID,
            children: [get("game.name"), get("game.bought")],
        },
        {
            headerName: "Performance",
            groupId: PERFORMANCE_GROUP_ID,
            children: [get("bankBalance")],
        },
        get("rating"),
        get("totalWinnings"),
        {
            headerName: "Monthly Breakdown",
            groupId: MONTHLY_GROUP_ID,
            openByDefault: true,
            children: [
                get("winningTrends"),
                ...PERFORMANCE_MONTHS.map((month) => get(month)),
            ],
        },
        ...buildExtraGroups(columnCount, leafDefs),
    ];
}

export function performanceColumnIds(columnCount: number): ReadonlySet<string> {
    const ids = new Set<string>([
        PARTICIPANT_GROUP_ID,
        GAME_GROUP_ID,
        PERFORMANCE_GROUP_ID,
        MONTHLY_GROUP_ID,
        "ag-Grid-AutoColumn",
        ...createLeafSpecs(columnCount).map((spec) => spec.id),
    ]);
    const extraCount = Math.max(
        0,
        columnCount - PERFORMANCE_DEFAULT_COLUMN_COUNT,
    );
    for (
        let index = 0;
        index < extraCount && index < PERFORMANCE_EXTRA_COLUMNS.length;
        index += 1
    ) {
        ids.add(extraGroupId(PERFORMANCE_EXTRA_COLUMNS[index].group));
    }
    return ids;
}

export const GRID_DEMO_PERFORMANCE_DATA_TYPE_DEFINITIONS: DataTypeDefinitions =
    {
        currency: {
            extendsDataType: "number",
            baseDataType: "number",
            valueParser: (params) => {
                if (params.newValue === null || params.newValue === undefined) {
                    return null;
                }
                let newValue = String(params.newValue).trim();
                if (newValue === "") {
                    return null;
                }
                newValue = newValue.replace("$", "").replace(/,/g, "");
                if (newValue.includes("(") || newValue.includes(")")) {
                    const numeric = newValue.replace(/[()]/g, "");
                    return Number(numeric) * -1;
                }
                return Number(newValue);
            },
            columnTypes: ["numericColumn"],
        },
    };

export const GRID_DEMO_PERFORMANCE_SIDE_BAR: SideBarDef = {
    toolPanels: ["columns", "filters-new"],
    position: "right",
    defaultToolPanel: "columns",
    hiddenByDefault: false,
};

export function createPerformanceChartOptions(
    rows: readonly PerformanceRow[],
): WkChartOptions {
    const visible = rows.slice(0, 10);
    return {
        chart: {
            type: "column",
        },
        title: {
            text: "Selected participants",
        },
        xAxis: {
            categories: visible.map((row) => row.name),
            title: { text: "Participant" },
        },
        yAxis: {
            title: { text: "Amount" },
        },
        legend: { enabled: true },
        accessibility: {
            description:
                "Column chart comparing bank balance and total winnings for selected participants.",
        },
        series: [
            {
                type: "column",
                name: "Bank balance",
                data: visible.map((row) => row.bankBalance),
            },
            {
                type: "column",
                name: "Total winnings",
                data: visible.map((row) => row.totalWinnings),
            },
        ],
    };
}

export function performanceSizeLabel(
    rowCount: number,
): string | null {
    return rowCount > 10000
        ? "Large demo datasets can use significant browser memory."
        : null;
}
