import { ChangeDetectionStrategy, Component } from "@angular/core";

@Component({
    selector: "ds-sidenav",
    changeDetection: ChangeDetectionStrategy.OnPush,
    templateUrl: "./sidenav.html",
    styleUrl: "./sidenav.scss",
})
export class DsSidenav {}
