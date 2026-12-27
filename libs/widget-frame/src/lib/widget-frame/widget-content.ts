import { Component, Directive, computed, contentChild } from "@angular/core";

@Directive({
    selector: "[widgetContentFooter]",
})
export class WidgetContentFooter {}

@Component({
    selector: "app-widget-content",
    templateUrl: "./widget-content.html",
    styleUrl: "./widget-content.scss",
})
export class WidgetContent {
    private readonly footer = contentChild(WidgetContentFooter);

    protected readonly hasFooter = computed(() => Boolean(this.footer()));
}
