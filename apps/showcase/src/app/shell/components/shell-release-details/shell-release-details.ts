import { Component, computed, signal } from "@angular/core";
import { DsPopover, DsPopoverHeaderMeta } from "@design-system/overlays";
import { DsBadge } from "@design-system/ui";
import { getRuntimeConfig } from "../../../core/config/runtime-config";
import {
    resolveShowcaseRuntimeKind,
    showcaseRuntimeLabel,
} from "../../models/release-details.model";
import { ReleaseDetailsPanel } from "./release-details-panel";

@Component({
    selector: "app-shell-release-details",
    imports: [DsBadge, DsPopover, DsPopoverHeaderMeta, ReleaseDetailsPanel],
    templateUrl: "./shell-release-details.html",
    styleUrl: "./shell-release-details.scss",
})
export class ShellReleaseDetails {
    protected readonly open = signal(false, {
        debugName: "shellReleaseDetails.open",
    });
    private readonly runtimeKind = computed(
        () =>
            resolveShowcaseRuntimeKind(
                getRuntimeConfig().release.environment,
                window.location.hostname,
            ),
        { debugName: "shellReleaseDetails.runtimeKind" },
    );

    protected readonly runtimeLabel = computed(
        () => showcaseRuntimeLabel(this.runtimeKind()),
        { debugName: "shellReleaseDetails.runtimeLabel" },
    );
}
