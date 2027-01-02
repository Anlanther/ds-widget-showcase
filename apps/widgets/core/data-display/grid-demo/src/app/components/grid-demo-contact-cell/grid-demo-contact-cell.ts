import { Component, signal } from "@angular/core";
import type { ICellRendererAngularComp } from "ag-grid-angular";
import type { ICellRendererParams } from "ag-grid-community";
import { DsIcon } from "@design-system/ui";
import type { Employee } from "@core-demo-service/core-demo-service";

@Component({
    selector: "app-grid-demo-contact-cell",
    imports: [DsIcon],
    templateUrl: "./grid-demo-contact-cell.html",
    styleUrl: "./grid-demo-contact-cell.scss",
})
export class GridDemoContactCell implements ICellRendererAngularComp {
    private readonly employeeState = signal<Employee | undefined>(undefined);

    protected mailto(): string {
        const employee = this.employeeState();
        return employee ? `mailto:${employee.contact}@company.com` : "";
    }

    protected mailLabel(): string {
        const employee = this.employeeState();
        return employee ? `Email ${employee.contact}` : "Email";
    }

    protected linkedInLabel(): string {
        const employee = this.employeeState();
        return employee
            ? `Open external profile for ${employee.contact}`
            : "Open external profile";
    }

    agInit(params: ICellRendererParams<Employee>): void {
        this.employeeState.set(params.data);
    }

    refresh(params: ICellRendererParams<Employee>): boolean {
        this.agInit(params);
        return true;
    }
}
