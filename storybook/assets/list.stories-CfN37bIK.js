import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,Dn as n,J as r,L as i,Mn as a,P as o,T as s,U as c,W as l,X as u,d,j as f,m as p,y as m}from"./angular-platform-B6_R1CBT.js";import{n as h,t as g}from"./icon-CsMcCEUp.js";import{n as _,t as v}from"./badge-C1lfJ4ru.js";var y;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL2xpc3QvbGlzdC5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL2xpc3QvbGlzdC5odG1s=e((()=>{y=`<div
    class="ds-list"
    role="list"
    [attr.aria-label]="ariaLabel() ?? null"
    [attr.data-dense]="dense() ? 'true' : null"
    [attr.data-bordered]="bordered() ? 'true' : null"
    [attr.data-divided]="divided() ? 'true' : null"
    [attr.data-inset]="inset() === 'none' ? null : inset()"
>
    <ng-content />
</div>
`})))()}var b;function init_list(){return(init_list=e((()=>{b=`:host{font-family:var(--ds-font-family);display:block}.ds-list{border-radius:var(--ds-radius-lg);min-width:0;color:var(--ds-color-text);background:0 0;flex-direction:column;display:flex}.ds-list[data-bordered=true]{border:1px solid var(--ds-color-border);background:var(--ds-color-surface);box-shadow:var(--ds-shadow-xs);overflow:hidden}.ds-list[data-divided=true]{--ds-list-item-border:1px solid var(--ds-color-border)}.ds-list[data-dense=true]{--ds-list-item-padding-block:var(--ds-space-1)}.ds-list[data-inset=sm]{--ds-list-inline-inset:var(--ds-space-3)}.ds-list[data-inset=md]{--ds-list-inline-inset:var(--ds-space-5)}`})))()}var x;function init_list$1(){return(init_list$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL2xpc3QvbGlzdC5odG1s(),init_list(),t(),x=class DsList{dense=f(!1);bordered=f(!1);divided=f(!1);inset=f(`none`);size=f(void 0);ariaLabel=f(void 0);static propDecorators={dense:[{type:r,args:[{isSignal:!0,alias:`dense`,required:!1}]}],bordered:[{type:r,args:[{isSignal:!0,alias:`bordered`,required:!1}]}],divided:[{type:r,args:[{isSignal:!0,alias:`divided`,required:!1}]}],inset:[{type:r,args:[{isSignal:!0,alias:`inset`,required:!1}]}],size:[{type:r,args:[{isSignal:!0,alias:`size`,required:!1}]}],ariaLabel:[{type:r,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}]}},x=n([c({selector:`ds-list`,template:y,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[b]})],x)})))()}var S;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL2xpc3QvbGlzdC1pdGVtLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL2xpc3QvbGlzdC1pdGVtLmh0bWw=e((()=>{S=`<ng-template #content>
    @if (icon()) {
    <ds-icon
        class="ds-list-item__icon"
        [name]="icon()!"
        size="sm"
        aria-hidden="true"
    />
    }

    <div class="ds-list-item__text">
        @if (heading()) {
        <span class="ds-list-item__heading">{{ heading() }}</span>
        } @if (description()) {
        <span class="ds-list-item__description">{{ description() }}</span>
        }
        <ng-content />
    </div>

    @if (meta()) {
    <span class="ds-list-item__meta">{{ meta() }}</span>
    } @if (hasTrailingContent()) {
    <span class="ds-list-item__trailing-slot">
        <ng-content select="[dsListItemTrailing]" />
    </span>
    } @if (trailingIcon()) {
    <ds-icon
        class="ds-list-item__trailing"
        [name]="trailingIcon()!"
        size="sm"
        aria-hidden="true"
    />
    }
</ng-template>

@if (href()) {
<a
    class="ds-list-item__container"
    [class.ds-list-item__container--interactive]="!isDisabled()"
    [class.ds-list-item__container--selected]="selected()"
    [class.ds-list-item__container--current]="current()"
    [class.ds-list-item__container--disabled]="isDisabled()"
    [attr.href]="isDisabled() ? null : href()"
    [attr.target]="resolvedTarget()"
    [attr.rel]="resolvedRel()"
    [attr.tabindex]="anchorTabIndex()"
    [attr.aria-current]="current() ? 'page' : null"
    [attr.aria-disabled]="isDisabled() ? 'true' : null"
    (click)="onClick($event)"
    (focus)="focused.emit($event)"
    (blur)="blurred.emit($event)"
>
    <ng-container [ngTemplateOutlet]="content" />
</a>
} @else if (isInteractive()) {
<button
    type="button"
    class="ds-list-item__container"
    [class.ds-list-item__container--interactive]="!isDisabled()"
    [class.ds-list-item__container--selected]="selected()"
    [class.ds-list-item__container--current]="current()"
    [class.ds-list-item__container--disabled]="isDisabled()"
    [disabled]="isDisabled()"
    [attr.aria-current]="current() ? 'page' : null"
    [attr.aria-pressed]="selected() ? 'true' : null"
    (click)="onClick($event)"
    (focus)="focused.emit($event)"
    (blur)="blurred.emit($event)"
>
    <ng-container [ngTemplateOutlet]="content" />
</button>
} @else {
<div
    class="ds-list-item__container"
    [class.ds-list-item__container--selected]="selected()"
    [class.ds-list-item__container--current]="current()"
    [attr.aria-current]="current() ? 'page' : null"
>
    <ng-container [ngTemplateOutlet]="content" />
</div>
}
`})))()}var C;function init_list_item(){return(init_list_item=e((()=>{C=`:host{font-family:var(--ds-font-family);display:block}.ds-list-item__container{box-sizing:border-box;align-items:center;gap:var(--ds-space-3);width:100%;min-width:0;min-height:var(--ds-control-height);display:flex}@media (pointer:coarse){.ds-list-item__container{min-height:var(--ds-touch-target-min)}}.ds-list-item__container{padding:var(--ds-list-item-padding-block,var(--ds-control-padding-y)) calc(var(--ds-space-3) + var(--ds-list-inline-inset,0px));border:0;border-bottom:var(--ds-list-item-border,0);color:var(--ds-color-text);font:inherit;font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-normal);text-align:left;transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);background:0 0;text-decoration:none}:host:last-child .ds-list-item__container{border-bottom:none}.ds-list-item__container--interactive{cursor:pointer}@media (hover:hover){.ds-list-item__container--interactive:hover{background:var(--ds-color-surface-sunken)}}.ds-list-item__container:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:-2px;box-shadow:var(--ds-shadow-focus)}.ds-list-item__container--selected{background:var(--ds-color-primary-subtle);color:var(--ds-color-primary)}.ds-list-item__container--selected .ds-list-item__heading,.ds-list-item__container--current .ds-list-item__heading{color:var(--ds-color-primary);font-weight:var(--ds-font-weight-semibold)}.ds-list-item__container--disabled{opacity:.55;cursor:not-allowed}.ds-list-item__icon,.ds-list-item__trailing{color:var(--ds-color-text-muted);flex:none}.ds-list-item__trailing-slot{align-items:center;gap:var(--ds-space-2);flex:none;display:inline-flex}.ds-list-item__text{flex-direction:column;flex:1;gap:1px;min-width:0;display:flex}.ds-list-item__heading{color:inherit;font-size:var(--ds-font-size-md);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight)}.ds-list-item__description{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal)}.ds-list-item__meta{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-sm);font-variant-numeric:tabular-nums;flex:none}@media (prefers-reduced-motion:reduce){.ds-list-item__container{transition:none}}`})))()}var w,T;function init_list_item$1(){return(init_list_item$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL2xpc3QvbGlzdC1pdGVtLmh0bWw(),init_list_item(),d(),t(),h(),w=class DsListItemTrailing{},w=n([l({selector:`[dsListItemTrailing]`})],w),T=class DsListItem{trailingContent=s(w);heading=f(void 0);description=f(void 0);meta=f(void 0);icon=f(void 0);trailingIcon=f(void 0);href=f(void 0);target=f(void 0);rel=f(void 0);clickable=f(!1);selected=f(!1);current=f(!1);disabled=f(!1);size=f(void 0);activated=o();focused=o();blurred=o();isInteractive=i(()=>!!this.href()||this.clickable());isDisabled=i(()=>this.disabled()&&this.isInteractive());hasTrailingContent=i(()=>this.trailingContent()!==void 0);anchorTabIndex=i(()=>this.href()&&!this.isDisabled()?0:null);resolvedTarget=i(()=>this.target()===`blank`?`_blank`:null);resolvedRel=i(()=>this.rel()?this.rel():this.resolvedTarget()===`_blank`?`noopener noreferrer`:null);onClick(e){this.isDisabled()?(e.preventDefault(),e.stopPropagation()):this.isInteractive()?this.activated.emit(e):e.preventDefault()}static propDecorators={trailingContent:[{type:m,args:[w,{isSignal:!0}]}],heading:[{type:r,args:[{isSignal:!0,alias:`heading`,required:!1}]}],description:[{type:r,args:[{isSignal:!0,alias:`description`,required:!1}]}],meta:[{type:r,args:[{isSignal:!0,alias:`meta`,required:!1}]}],icon:[{type:r,args:[{isSignal:!0,alias:`icon`,required:!1}]}],trailingIcon:[{type:r,args:[{isSignal:!0,alias:`trailingIcon`,required:!1}]}],href:[{type:r,args:[{isSignal:!0,alias:`href`,required:!1}]}],target:[{type:r,args:[{isSignal:!0,alias:`target`,required:!1}]}],rel:[{type:r,args:[{isSignal:!0,alias:`rel`,required:!1}]}],clickable:[{type:r,args:[{isSignal:!0,alias:`clickable`,required:!1}]}],selected:[{type:r,args:[{isSignal:!0,alias:`selected`,required:!1}]}],current:[{type:r,args:[{isSignal:!0,alias:`current`,required:!1}]}],disabled:[{type:r,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],size:[{type:r,args:[{isSignal:!0,alias:`size`,required:!1}]}],activated:[{type:u,args:[`activated`]}],focused:[{type:u,args:[`focused`]}],blurred:[{type:u,args:[`blurred`]}]}},T=n([c({selector:`ds-list-item`,imports:[p,g],template:S,host:{role:`listitem`,"[attr.data-ds-density]":`size() ?? null`},styles:[C]})],T)})))()}var E,D,O,k;function init_list_stories(){return(init_list_stories=e((()=>{_(),init_list$1(),init_list_item$1(),E={title:`Components/List`,component:x,args:{dense:!1,bordered:!0,divided:!0,inset:`none`,size:`md`},argTypes:{inset:{control:`select`,options:[`none`,`sm`,`md`]},size:{control:`select`,options:[`sm`,`md`,`lg`]}},render:e=>({props:e,moduleMetadata:{imports:[v,x,T,w]},template:`
            <ds-list
                [dense]="dense"
                [bordered]="bordered"
                [divided]="divided"
                [inset]="inset"
                [size]="size"
                ariaLabel="Workspace actions"
            >
                <ds-list-item
                    heading="Overview"
                    description="Project summary and activity"
                    icon="home"
                    [clickable]="true"
                    [selected]="true"
                />
                <ds-list-item
                    heading="Members"
                    description="Invite and manage access"
                    icon="users"
                    meta="12"
                    [clickable]="true"
                    trailingIcon="chevron-right"
                />
                <ds-list-item
                    heading="Alerts"
                    description="Unread notifications"
                    icon="bell"
                    [clickable]="true"
                >
                    <ds-badge
                        dsListItemTrailing
                        variant="danger"
                        size="sm"
                        label="3"
                    />
                </ds-list-item>
                <ds-list-item
                    heading="Settings"
                    icon="settings"
                    href="#settings"
                    trailingIcon="chevron-right"
                />
                <ds-list-item
                    heading="Disabled item"
                    icon="lock"
                    [clickable]="true"
                    [disabled]="true"
                />
            </ds-list>
        `})},D={},O={args:{dense:!0}},k=[`Default`,`Dense`],D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`{}`,...D.parameters?.docs?.source}}},O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{
  args: {
    dense: true
  }
}`,...O.parameters?.docs?.source}}}})))()}init_list_stories();export{D as Default,O as Dense,k as __namedExportsOrder,E as default};