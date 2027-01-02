import { Component, Directive, computed, contentChild } from "@angular/core";

@Directive({
    selector: "[widgetContentHeader]",
})
export class WidgetContentHeader {}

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
    private readonly header = contentChild(WidgetContentHeader);
    private readonly footer = contentChild(WidgetContentFooter);

    protected readonly hasHeader = computed(() => Boolean(this.header()));
    protected readonly hasFooter = computed(() => Boolean(this.footer()));
}
