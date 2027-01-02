import type {
    ColDef,
    GetDataPath,
    ICellRendererParams,
    Module,
} from "ag-grid-community";
import {
    CellApiModule,
    CellStyleModule,
    ClientSideRowModelApiModule,
    ClientSideRowModelModule,
    ColumnApiModule,
    DateEditorModule,
    DateFilterModule,
    EventApiModule,
    GridStateModule,
    LocaleModule,
    NumberFilterModule,
    RenderApiModule,
    RowApiModule,
    TextEditorModule,
    TextFilterModule,
    TooltipModule,
} from "ag-grid-community";
import { RichSelectModule, TreeDataModule } from "ag-grid-enterprise";
import type {
    Employee,
    EmployeeDepartment,
} from "@core-demo-service/core-demo-service";
import {
    createDsGridTheme,
    resolveGridColumns,
    WkIdentityCellRenderer,
    type GridColumnOption,
    type GridColumnSpec,
} from "@widget-kit/grid";
import { GridDemoContactCell } from "../components/grid-demo-contact-cell/grid-demo-contact-cell";
import { gridDemoDefaultColDef } from "./grid-demo.shared.constants";

export const GRID_DEMO_HR_GRID_ID = "hr-employees";

export const GRID_DEMO_HR_MODULES: readonly Module[] = [
    ClientSideRowModelModule,
    ClientSideRowModelApiModule,
    ColumnApiModule,
    RowApiModule,
    CellApiModule,
    CellStyleModule,
    EventApiModule,
    GridStateModule,
    LocaleModule,
    TextFilterModule,
    NumberFilterModule,
    DateFilterModule,
    TextEditorModule,
    DateEditorModule,
    TooltipModule,
    RenderApiModule,
    TreeDataModule,
    RichSelectModule,
];

export const GRID_DEMO_HR_DEPARTMENT_OPTIONS: readonly GridColumnOption<EmployeeDepartment>[] =
    [
        {
            value: "executiveManagement",
            label: "Executive Management",
            tone: "primary",
        },
        { value: "legal", label: "Legal", tone: "info" },
        { value: "design", label: "Design", tone: "warning" },
        { value: "engineering", label: "Engineering", tone: "success" },
        { value: "product", label: "Product", tone: "primary" },
        {
            value: "customerSupport",
            label: "Customer Support",
            tone: "neutral",
        },
    ];

export const GRID_DEMO_HR_PAYMENT_STATUS_OPTIONS: readonly GridColumnOption[] =
    [
        { value: "paid", label: "Paid", tone: "success" },
        { value: "pending", label: "Pending", tone: "warning" },
    ];

export const GRID_DEMO_HR_EMPLOYMENT_OPTIONS: readonly GridColumnOption[] = [
    { value: "Permanent", label: "Permanent" },
    { value: "Contract", label: "Contract" },
];

export const GRID_DEMO_HR_PAYMENT_METHOD_OPTIONS: readonly GridColumnOption[] =
    [
        { value: "Cash", label: "Cash" },
        { value: "Check", label: "Check" },
        { value: "Bank Transfer", label: "Bank Transfer" },
    ];

export const GRID_DEMO_HR_EMPLOYEE_COLUMN_SPECS: readonly GridColumnSpec<Employee>[] =
    [
        {
            id: "employeeId",
            header: "ID",
            kinds: "number",
            width: 120,
        },
        {
            id: "department",
            header: "Department",
            kinds: "status",
            width: 220,
            options: GRID_DEMO_HR_DEPARTMENT_OPTIONS,
        },
        {
            id: "employmentType",
            header: "Employment",
            kinds: "text",
            width: 175,
            editable: true,
            editor: {
                kind: "richSelect",
                options: GRID_DEMO_HR_EMPLOYMENT_OPTIONS,
            },
        },
        {
            id: "location",
            header: "Location",
            kinds: "text",
            width: 190,
            editable: true,
            editor: { kind: "text" },
            cellRenderer: WkIdentityCellRenderer,
            cellRendererParams: {
                primary: (params: ICellRendererParams<Employee>) =>
                    params.data?.location ?? "",
                avatarName: (params: ICellRendererParams<Employee>) =>
                    params.data?.location ?? "",
                tone: "info",
            },
        },
        {
            id: "joinDate",
            header: "Join Date",
            kinds: "date",
            width: 135,
            editable: true,
            editor: { kind: "date" },
        },
        {
            id: "basicMonthlySalary",
            header: "Salary",
            kinds: "currency",
            currency: "USD",
            width: 140,
        },
        {
            id: "paymentMethod",
            header: "Payment Method",
            kinds: "text",
            width: 185,
            editable: true,
            editor: {
                kind: "richSelect",
                options: GRID_DEMO_HR_PAYMENT_METHOD_OPTIONS,
            },
        },
        {
            id: "paymentStatus",
            header: "Status",
            kinds: "status",
            width: 115,
            options: GRID_DEMO_HR_PAYMENT_STATUS_OPTIONS,
            editable: true,
            editor: {
                kind: "richSelect",
                options: GRID_DEMO_HR_PAYMENT_STATUS_OPTIONS,
            },
        },
        {
            id: "contact",
            header: "Contact",
            kinds: "text",
            width: 110,
            sortable: false,
            filter: false,
            cellRenderer: GridDemoContactCell,
        },
    ];

export const GRID_DEMO_HR_COLUMN_DEFS: ColDef<Employee>[] = resolveGridColumns(
    GRID_DEMO_HR_EMPLOYEE_COLUMN_SPECS,
    { gridId: GRID_DEMO_HR_GRID_ID },
);

export const GRID_DEMO_HR_COLUMN_IDS: ReadonlySet<string> = new Set([
    ...GRID_DEMO_HR_EMPLOYEE_COLUMN_SPECS.map((spec) => spec.id),
    "ag-Grid-AutoColumn",
]);

export const GRID_DEMO_HR_DEFAULT_COL_DEF: ColDef<Employee> =
    gridDemoDefaultColDef<Employee>();

export const GRID_DEMO_HR_GET_ROW_ID = (params: {
    readonly data: Employee;
}): string => String(params.data.employeeId);

export const GRID_DEMO_HR_GET_DATA_PATH: GetDataPath<Employee> = (data) => [
    ...data.orgHierarchy,
];

export const GRID_DEMO_HR_AUTO_GROUP_COL_DEF: ColDef<Employee> = {
    headerName: "Employee",
    width: 330,
    pinned: "left",
    sort: "asc",
    cellRenderer: "agGroupCellRenderer",
    cellRendererParams: {
        suppressCount: true,
        innerRenderer: WkIdentityCellRenderer,
        innerRendererParams: {
            primary: (params: ICellRendererParams<Employee>) =>
                params.value ?? "",
            secondary: (params: ICellRendererParams<Employee>) =>
                params.data?.jobTitle ?? "",
            avatarName: (params: ICellRendererParams<Employee>) =>
                params.value ?? "",
        },
    },
};

export const GRID_DEMO_HR_GRID_THEME = createDsGridTheme({
    rowHeight: "calc(var(--ds-control-height) + var(--ds-space-3))",
});
