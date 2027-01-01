import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{D as t,G as n,I as r,In as i,K as a,M as o,N as s,Q as c,X as l,jn as u,x as d,z as f}from"./angular-platform-DAXuvqrY.js";import{n as p,t as m}from"./button-lU-jj0SM.js";import{n as h,t as g}from"./icon-button-DVknEHWm.js";import{n as _,t as v}from"./drag-handle-DYxes4IH.js";import{n as y,t as b}from"./badge-CG0G2UW7.js";import{n as x,t as S}from"./icon-tile-DTOqTXH2.js";import{n as C,t as w}from"./empty-state-M1y48O36.js";var T;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1mcmFtZS9zcmMvbGliL3dpZGdldC1mcmFtZS93aWRnZXQtZnJhbWUuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1mcmFtZS9zcmMvbGliL3dpZGdldC1mcmFtZS93aWRnZXQtZnJhbWUuaHRtbA=e((()=>{T=`<section
    class="widget-frame"
    [class.widget-frame--window]="isWindow()"
    [class.widget-frame--preview]="variant() === 'preview'"
    [class.widget-frame--collapsed]="isCollapsed()"
    [class.widget-frame--transparent]="transparentBackground()"
    [class.widget-frame--readonly]="readOnly()"
    [attr.aria-readonly]="readOnly() ? 'true' : null"
    data-test="wframe-shell"
    [attr.data-variant]="variant()"
    [attr.data-collapsed]="isCollapsed() ? 'true' : null"
    [attr.data-headerless]="isHeaderless() ? 'true' : null"
    [attr.aria-label]="title()"
    [attr.aria-busy]="loading() ? 'true' : null"
>
    @if (!isHeaderless()) {
    <header class="widget-frame__header" data-test="wframe-header">
        <div class="widget-frame__heading" data-test="wframe-heading">
            @if (showWorkspaceDragHandle()) {
            <ds-drag-handle
                class="widget-drag-handle"
                [label]="'Move ' + title()"
            />
            } @if (showMoveHandle()) {
            <span
                class="widget-frame__move-handle"
                data-test="wframe-move"
                (pointerdown)="onMoveStart($event)"
            >
                <ds-drag-handle [label]="'Move ' + title()" />
            </span>
            } @if (icon()) {
            <ds-icon-tile [icon]="icon()!" [tone]="iconTone()" scale="sm" />
            }
            <h2
                class="widget-frame__title"
                data-test="wframe-title"
                [attr.title]="
                    subtitle() ? title() + ' – ' + subtitle() : title()
                "
            >
                {{ title() }}
            </h2>
            @if (!isCollapsed() && badge()) {
            <ds-badge
                class="widget-frame__badge"
                size="sm"
                [variant]="badgeVariant()"
                [dot]="badgeVariant() === 'success'"
            >
                {{ badge() }}
            </ds-badge>
            } @if (readOnly()) {
            <ds-badge
                class="widget-frame__readonly"
                data-test="wframe-readonly"
                size="sm"
                variant="outline"
            >
                Read-only
            </ds-badge>
            }
            <div class="widget-frame__heading-actions">
                @if (!isCollapsed() && !maximized() && hasSize()) {
                <span class="widget-frame__size">
                    {{ cols() }} × {{ rows() }}
                </span>
                } @if (isWorkspace() && !isCollapsed() && manageable()) {
                <div class="widget-frame__toolbar-actions">
                    <ds-icon-button
                        icon="edit"
                        size="sm"
                        data-test="wframe-edit"
                        [label]="'Edit ' + title()"
                        (clicked)="onEdit()"
                    />
                    <ds-icon-button
                        icon="trash"
                        size="sm"
                        data-test="wframe-remove"
                        [label]="'Remove ' + title()"
                        (clicked)="onRemove()"
                    />
                </div>
                } @if (showWorkspaceMaximize()) {
                <ds-icon-button
                    class="widget-frame__maximize"
                    data-test="wframe-maximize"
                    size="sm"
                    [icon]="maximizeIcon()"
                    [label]="maximizeLabel()"
                    (clicked)="onToggleMaximize()"
                />
                } @if (showWorkspaceCollapse()) {
                <ds-icon-button
                    data-test="wframe-collapse-toggle"
                    [icon]="isCollapsed() ? 'chevron-down' : 'chevron-up'"
                    [label]="
                        isCollapsed()
                            ? 'Expand ' + title()
                            : 'Collapse ' + title()
                    "
                    size="sm"
                    [expanded]="!isCollapsed()"
                    [controls]="contentId"
                    (clicked)="onToggleCollapse()"
                />
                } @if (isWindow()) { @if (canMaximize()) {
                <ds-icon-button
                    class="widget-frame__maximize"
                    data-test="wframe-maximize"
                    size="sm"
                    shape="circle"
                    [icon]="maximizeIcon()"
                    [label]="maximizeLabel()"
                    (clicked)="onToggleMaximize()"
                />
                } @if (canClose()) {
                <ds-icon-button
                    data-test="wframe-close"
                    size="sm"
                    shape="circle"
                    icon="x"
                    label="Close dialog"
                    (clicked)="onClose()"
                />
                } }
            </div>
        </div>
    </header>
    } @if (isHeaderless() && (manageable() || showFloatingRestore())) {
    <div class="widget-frame__floating-actions">
        @if (manageable()) {
        <ds-icon-button
            icon="edit"
            variant="secondary"
            size="sm"
            data-test="wframe-edit"
            [label]="'Edit ' + title()"
            (clicked)="onEdit()"
        />
        } @if (showFloatingRestore()) {
        <ds-icon-button
            class="widget-frame__maximize"
            variant="secondary"
            size="sm"
            data-test="wframe-maximize"
            [icon]="maximizeIcon()"
            [label]="maximizeLabel()"
            (clicked)="onToggleMaximize()"
        />
        }
    </div>
    }

    <div
        class="widget-frame__body"
        [hidden]="isCollapsed()"
        data-test="wframe-body"
    >
        @if (loading()) {
        <ds-empty-state
            data-test="wframe-loading"
            [fill]="true"
            [loading]="true"
            [loadingLabel]="loadingLabel()"
            [description]="loadingLabel()"
        />
        } @else if (error()) {
        <ds-empty-state
            data-test="wframe-error"
            [fill]="true"
            icon="alert-triangle"
            tone="danger"
            [heading]="errorTitle()"
            [description]="error()"
        >
            @if (showRetry()) {
            <ds-button
                variant="secondary"
                size="sm"
                iconStart="refresh"
                data-test="wframe-retry"
                (clicked)="onRetry()"
            >
                {{ retryLabel() }}
            </ds-button>
            }
        </ds-empty-state>
        } @else {
        <div
            class="widget-frame__content"
            data-test="wframe-content"
            [attr.inert]="readOnly() ? '' : null"
            [attr.aria-readonly]="readOnly() ? 'true' : null"
            [id]="contentId"
        >
            <ng-content />
        </div>
        }
    </div>
</section>
`})))()}var E;function init_widget_frame(){return(init_widget_frame=e((()=>{E=`:host{width:100%;min-width:0;height:100%;min-height:0;font-family:var(--ds-font-family);display:block}.widget-frame{box-sizing:border-box;border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface);color:var(--ds-color-text);box-shadow:var(--ds-shadow-xs);transition:border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), box-shadow var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}@media (prefers-reduced-motion:reduce){.widget-frame{transition:none}}.widget-frame{flex-direction:column;width:100%;min-width:0;height:100%;min-height:0;display:flex;position:relative;overflow:hidden}.widget-frame--window{box-shadow:var(--ds-shadow-lg)}.widget-frame__header{padding:var(--ds-space-1) var(--ds-space-3);border-bottom:1px solid var(--ds-color-border);background:var(--ds-color-surface);flex:none}.widget-frame__size{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal);padding:0 var(--ds-space-1);font-variant-numeric:tabular-nums;white-space:nowrap;flex:none}.widget-frame__heading{align-items:center;gap:var(--ds-space-2);min-width:0;color:var(--ds-color-text-muted);display:flex}.widget-frame__floating-actions{z-index:1;align-items:center;gap:var(--ds-space-1);display:inline-flex;position:absolute;inset-block-start:var(--ds-space-2);inset-inline-end:var(--ds-space-2)}.widget-frame__move-handle{cursor:grab;touch-action:none;flex:none;align-items:center;display:inline-flex}.widget-frame__toolbar-actions{align-items:center;gap:var(--ds-space-1);display:inline-flex}.widget-frame__title{color:var(--ds-color-text);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-tight);line-height:var(--ds-line-height-tight);text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;margin:0;overflow:hidden}.widget-frame__heading-actions{align-items:center;gap:var(--ds-space-2);flex:none;margin-inline-start:auto;display:inline-flex}.widget-frame__body{flex-direction:column;flex:1;min-width:0;min-height:0;display:flex}.widget-frame__body[hidden]{display:none}.widget-frame--collapsed .widget-frame__header{padding-block:var(--ds-space-1);border-bottom:none}.widget-frame__content{flex-direction:column;flex:1;align-items:stretch;min-width:0;min-height:0;display:flex;overflow:hidden}.widget-frame--preview .widget-frame__header{background:var(--ds-color-surface-raised)}@media (width<=520px){.widget-frame__maximize{display:none}.widget-frame--window{border-bottom-right-radius:0;border-bottom-left-radius:0}}.widget-frame--transparent{box-shadow:none;background:0 0;border-color:#0000}.widget-frame--transparent .widget-frame__header{background:0 0;border-bottom-color:#0000}`})))()}var D,O;function init_widget_frame$1(){return(init_widget_frame$1=e((()=>{i(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1mcmFtZS9zcmMvbGliL3dpZGdldC1mcmFtZS93aWRnZXQtZnJhbWUuaHRtbA(),init_widget_frame(),o(),y(),p(),_(),C(),h(),x(),D=0,O=class WidgetFrame{contentId=`widget-frame-content-${++D}`;variant=s(`workspace`);title=s.required();subtitle=s(void 0);icon=s(void 0);iconTone=s(`primary`);badge=s(void 0);badgeVariant=s(`neutral`);tags=s([]);cols=s(void 0);rows=s(void 0);manageable=s(!1);collapsible=s(!1);collapsed=s(!1);hideHeader=s(!1);transparentBackground=s(!1);movable=s(!1);maximized=s(!1);canMaximize=s(!1);canClose=s(!1);loading=s(!1);loadingLabel=s(`Loading`);error=s(void 0);errorTitle=s(`Something went wrong`);showRetry=s(!0);retryLabel=s(`Retry`);readOnly=s(!1);edit=r();remove=r();retry=r();toggleCollapse=r();close=r();toggleMaximize=r();moveStart=r();isWorkspace=f(()=>this.variant()===`workspace`);isWindow=f(()=>this.variant()===`window`);isHeaderless=f(()=>!this.isWindow()&&this.hideHeader());isCollapsed=f(()=>this.isWorkspace()&&!this.hideHeader()&&this.collapsed());hasSize=f(()=>this.isWorkspace()&&this.cols()!==void 0&&this.rows()!==void 0);showMoveHandle=f(()=>this.isWindow()&&this.movable()&&!this.maximized());showWorkspaceMaximize=f(()=>this.isWorkspace()&&this.canMaximize()&&!this.isCollapsed());showWorkspaceDragHandle=f(()=>this.isWorkspace()&&!this.isCollapsed()&&this.manageable()&&!this.maximized());showWorkspaceCollapse=f(()=>this.isWorkspace()&&this.collapsible()&&!this.maximized());showFloatingRestore=f(()=>this.isWorkspace()&&this.isHeaderless()&&this.canMaximize()&&this.maximized());maximizeIcon=f(()=>this.maximized()?`minimize`:`maximize`);maximizeLabel=f(()=>{let e=this.maximized();return this.isWorkspace()?e?`Restore ${this.title()}`:`Maximize ${this.title()}`:e?`Restore dialog`:`Maximize dialog`});onEdit(){this.edit.emit()}onRemove(){this.remove.emit()}onRetry(){this.retry.emit()}onToggleCollapse(){this.toggleCollapse.emit()}onClose(){this.close.emit()}onToggleMaximize(){this.toggleMaximize.emit()}onMoveStart(e){this.moveStart.emit(e)}static propDecorators={variant:[{type:l,args:[{isSignal:!0,alias:`variant`,required:!1}]}],title:[{type:l,args:[{isSignal:!0,alias:`title`,required:!0}]}],subtitle:[{type:l,args:[{isSignal:!0,alias:`subtitle`,required:!1}]}],icon:[{type:l,args:[{isSignal:!0,alias:`icon`,required:!1}]}],iconTone:[{type:l,args:[{isSignal:!0,alias:`iconTone`,required:!1}]}],badge:[{type:l,args:[{isSignal:!0,alias:`badge`,required:!1}]}],badgeVariant:[{type:l,args:[{isSignal:!0,alias:`badgeVariant`,required:!1}]}],tags:[{type:l,args:[{isSignal:!0,alias:`tags`,required:!1}]}],cols:[{type:l,args:[{isSignal:!0,alias:`cols`,required:!1}]}],rows:[{type:l,args:[{isSignal:!0,alias:`rows`,required:!1}]}],manageable:[{type:l,args:[{isSignal:!0,alias:`manageable`,required:!1}]}],collapsible:[{type:l,args:[{isSignal:!0,alias:`collapsible`,required:!1}]}],collapsed:[{type:l,args:[{isSignal:!0,alias:`collapsed`,required:!1}]}],hideHeader:[{type:l,args:[{isSignal:!0,alias:`hideHeader`,required:!1}]}],transparentBackground:[{type:l,args:[{isSignal:!0,alias:`transparentBackground`,required:!1}]}],movable:[{type:l,args:[{isSignal:!0,alias:`movable`,required:!1}]}],maximized:[{type:l,args:[{isSignal:!0,alias:`maximized`,required:!1}]}],canMaximize:[{type:l,args:[{isSignal:!0,alias:`canMaximize`,required:!1}]}],canClose:[{type:l,args:[{isSignal:!0,alias:`canClose`,required:!1}]}],loading:[{type:l,args:[{isSignal:!0,alias:`loading`,required:!1}]}],loadingLabel:[{type:l,args:[{isSignal:!0,alias:`loadingLabel`,required:!1}]}],error:[{type:l,args:[{isSignal:!0,alias:`error`,required:!1}]}],errorTitle:[{type:l,args:[{isSignal:!0,alias:`errorTitle`,required:!1}]}],showRetry:[{type:l,args:[{isSignal:!0,alias:`showRetry`,required:!1}]}],retryLabel:[{type:l,args:[{isSignal:!0,alias:`retryLabel`,required:!1}]}],readOnly:[{type:l,args:[{isSignal:!0,alias:`readOnly`,required:!1}]}],edit:[{type:c,args:[`edit`]}],remove:[{type:c,args:[`remove`]}],retry:[{type:c,args:[`retry`]}],toggleCollapse:[{type:c,args:[`toggleCollapse`]}],close:[{type:c,args:[`close`]}],toggleMaximize:[{type:c,args:[`toggleMaximize`]}],moveStart:[{type:c,args:[`moveStart`]}]}},O=u([n({selector:`app-widget-frame`,imports:[b,m,v,w,g,S],template:T,styles:[E]})],O)})))()}var k;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1mcmFtZS9zcmMvbGliL3dpZGdldC1mcmFtZS93aWRnZXQtY29udGVudC5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1mcmFtZS9zcmMvbGliL3dpZGdldC1mcmFtZS93aWRnZXQtY29udGVudC5odG1s=e((()=>{k=`<div class="widget-content" data-test="wcontent-shell">
    <div class="widget-content__body" data-test="wcontent-body">
        <ng-content />
    </div>
    @if (hasFooter()) {
    <footer class="widget-content__footer" data-test="wcontent-footer">
        <ng-content select="[widgetContentFooter]" />
    </footer>
    }
</div>
`})))()}var A;function init_widget_content(){return(init_widget_content=e((()=>{A=`:host,.widget-content{flex-direction:column;flex:auto;width:100%;min-width:0;height:100%;min-height:0;display:flex}.widget-content__body{box-sizing:border-box;align-items:stretch;gap:var(--ds-space-3);min-width:0;min-height:0;padding:var(--ds-space-3);flex-direction:column;flex:auto;display:flex;overflow:auto}.widget-content__footer{justify-content:flex-end;align-items:center;gap:var(--ds-space-2);padding:var(--ds-space-3);border-top:1px solid var(--ds-color-border);flex:none;display:flex}`})))()}var j,M;function init_widget_content$1(){return(init_widget_content$1=e((()=>{i(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL3dpZGdldC1mcmFtZS9zcmMvbGliL3dpZGdldC1mcmFtZS93aWRnZXQtY29udGVudC5odG1s(),init_widget_content(),o(),j=class WidgetContentFooter{},j=u([a({selector:`[widgetContentFooter]`})],j),M=class WidgetContent{footer=t(j);hasFooter=f(()=>!!this.footer());static propDecorators={footer:[{type:d,args:[j,{isSignal:!0}]}]}},M=u([n({selector:`app-widget-content`,template:k,styles:[A]})],M)})))()}export{init_widget_frame$1 as a,O as i,j as n,init_widget_content$1 as r,M as t};