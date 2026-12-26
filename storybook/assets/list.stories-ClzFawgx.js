import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{B as t,F as n,H as r,Nt as i,O as a,Ot as o,T as s,j as c,w as l}from"./angular-platform-T79an1Ps.js";import{n as u,t as d}from"./icon-C68eb0fk.js";var f;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL2xpc3QvbGlzdC5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL2xpc3QvbGlzdC5odG1s=e((()=>{f=`<div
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
`})))()}var p;function init_list(){return(init_list=e((()=>{p=`:host{font-family:var(--ds-font-family);display:block}.ds-list{border-radius:var(--ds-radius-lg);min-width:0;color:var(--ds-color-text);background:0 0;flex-direction:column;display:flex}.ds-list[data-bordered=true]{border:1px solid var(--ds-color-border);background:var(--ds-color-surface);box-shadow:var(--ds-shadow-xs);overflow:hidden}.ds-list[data-divided=true]{--ds-list-item-border:1px solid var(--ds-color-border)}.ds-list[data-dense=true]{--ds-list-item-padding-block:var(--ds-space-1)}.ds-list[data-inset=sm]{--ds-list-inline-inset:var(--ds-space-3)}.ds-list[data-inset=md]{--ds-list-inline-inset:var(--ds-space-5)}`})))()}var m;function init_list$1(){return(init_list$1=e((()=>{i(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL2xpc3QvbGlzdC5odG1s(),init_list(),l(),m=class DsList{dense=s(!1);bordered=s(!1);divided=s(!1);inset=s(`none`);size=s(void 0);ariaLabel=s(void 0);static propDecorators={dense:[{type:t,args:[{isSignal:!0,alias:`dense`,required:!1}]}],bordered:[{type:t,args:[{isSignal:!0,alias:`bordered`,required:!1}]}],divided:[{type:t,args:[{isSignal:!0,alias:`divided`,required:!1}]}],inset:[{type:t,args:[{isSignal:!0,alias:`inset`,required:!1}]}],size:[{type:t,args:[{isSignal:!0,alias:`size`,required:!1}]}],ariaLabel:[{type:t,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}]}},m=o([n({selector:`ds-list`,template:f,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[p]})],m)})))()}var h;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL2xpc3QvbGlzdC1pdGVtLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL2xpc3QvbGlzdC1pdGVtLmh0bWw=e((()=>{h=`<a
    class="ds-list-item__container"
    [class.ds-list-item__container--interactive]="isInteractive() && !isDisabled()"
    [class.ds-list-item__container--selected]="selected()"
    [class.ds-list-item__container--current]="current()"
    [class.ds-list-item__container--disabled]="isDisabled()"
    [attr.href]="isDisabled() ? null : (href() || null)"
    [attr.target]="resolvedTarget()"
    [attr.rel]="resolvedRel()"
    [attr.role]="role()"
    [attr.tabindex]="anchorTabIndex() ?? tabIndex()"
    [attr.aria-current]="current() ? 'page' : null"
    [attr.aria-selected]="selected() ? 'true' : null"
    [attr.aria-disabled]="isDisabled() ? 'true' : null"
    (click)="onClick($event)"
    (keydown)="onKeydown($event)"
    (focus)="focused.emit($event)"
    (blur)="blurred.emit($event)"
>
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
        }
        @if (description()) {
            <span class="ds-list-item__description">{{ description() }}</span>
        }
        <ng-content />
    </div>

    @if (meta()) {
        <span class="ds-list-item__meta">{{ meta() }}</span>
    }

    @if (trailingIcon()) {
        <ds-icon
            class="ds-list-item__trailing"
            [name]="trailingIcon()!"
            size="sm"
            aria-hidden="true"
        />
    }
</a>
`})))()}var g;function init_list_item(){return(init_list_item=e((()=>{g=`:host{font-family:var(--ds-font-family);display:block}.ds-list-item__container{box-sizing:border-box;align-items:center;gap:var(--ds-space-3);min-width:0;min-height:var(--ds-control-height);display:flex}@media (pointer:coarse){.ds-list-item__container{min-height:var(--ds-touch-target-min)}}.ds-list-item__container{padding:var(--ds-list-item-padding-block,var(--ds-control-padding-y)) calc(var(--ds-space-3) + var(--ds-list-inline-inset,0px));border-bottom:var(--ds-list-item-border,0);color:var(--ds-color-text);font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-normal);transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);text-decoration:none}:host:last-child .ds-list-item__container{border-bottom:none}.ds-list-item__container--interactive{cursor:pointer}@media (hover:hover){.ds-list-item__container--interactive:hover{background:var(--ds-color-surface-sunken)}}.ds-list-item__container:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:-2px;box-shadow:var(--ds-shadow-focus)}.ds-list-item__container--selected{background:var(--ds-color-primary-subtle);color:var(--ds-color-primary)}.ds-list-item__container--selected .ds-list-item__heading,.ds-list-item__container--current .ds-list-item__heading{color:var(--ds-color-primary);font-weight:var(--ds-font-weight-semibold)}.ds-list-item__container--disabled{opacity:.55;cursor:not-allowed}.ds-list-item__icon,.ds-list-item__trailing{color:var(--ds-color-text-muted);flex:none}.ds-list-item__text{flex-direction:column;flex:1;gap:1px;min-width:0;display:flex}.ds-list-item__heading{color:inherit;font-size:var(--ds-font-size-md);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight)}.ds-list-item__description{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal)}.ds-list-item__meta{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-sm);font-variant-numeric:tabular-nums;flex:none}@media (prefers-reduced-motion:reduce){.ds-list-item__container{transition:none}}`})))()}var _;function init_list_item$1(){return(init_list_item$1=e((()=>{i(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL2xpc3QvbGlzdC1pdGVtLmh0bWw(),init_list_item(),l(),u(),_=class DsListItem{heading=s(void 0);description=s(void 0);meta=s(void 0);icon=s(void 0);trailingIcon=s(void 0);href=s(void 0);target=s(void 0);rel=s(void 0);clickable=s(!1);selected=s(!1);current=s(!1);disabled=s(!1);size=s(void 0);activated=a();focused=a();blurred=a();isInteractive=c(()=>!!this.href()||this.clickable());isDisabled=c(()=>this.disabled()&&this.isInteractive());role=c(()=>this.href()?null:this.isInteractive()?`button`:null);tabIndex=c(()=>!this.isInteractive()||this.isDisabled()?null:0);anchorTabIndex=c(()=>this.href()&&this.isInteractive()&&!this.isDisabled()?0:null);resolvedTarget=c(()=>this.target()===`blank`?`_blank`:null);resolvedRel=c(()=>this.rel()?this.rel():this.resolvedTarget()===`_blank`?`noopener noreferrer`:null);onClick(e){this.isDisabled()?(e.preventDefault(),e.stopPropagation()):this.isInteractive()?this.activated.emit(e):e.preventDefault()}onKeydown(e){!this.isInteractive()||this.href()||this.isDisabled()||(e.key===`Enter`||e.key===` `)&&(e.preventDefault(),this.activated.emit(e))}static propDecorators={heading:[{type:t,args:[{isSignal:!0,alias:`heading`,required:!1}]}],description:[{type:t,args:[{isSignal:!0,alias:`description`,required:!1}]}],meta:[{type:t,args:[{isSignal:!0,alias:`meta`,required:!1}]}],icon:[{type:t,args:[{isSignal:!0,alias:`icon`,required:!1}]}],trailingIcon:[{type:t,args:[{isSignal:!0,alias:`trailingIcon`,required:!1}]}],href:[{type:t,args:[{isSignal:!0,alias:`href`,required:!1}]}],target:[{type:t,args:[{isSignal:!0,alias:`target`,required:!1}]}],rel:[{type:t,args:[{isSignal:!0,alias:`rel`,required:!1}]}],clickable:[{type:t,args:[{isSignal:!0,alias:`clickable`,required:!1}]}],selected:[{type:t,args:[{isSignal:!0,alias:`selected`,required:!1}]}],current:[{type:t,args:[{isSignal:!0,alias:`current`,required:!1}]}],disabled:[{type:t,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],size:[{type:t,args:[{isSignal:!0,alias:`size`,required:!1}]}],activated:[{type:r,args:[`activated`]}],focused:[{type:r,args:[`focused`]}],blurred:[{type:r,args:[`blurred`]}]}},_=o([n({selector:`ds-list-item`,imports:[d],template:h,host:{role:`listitem`,"[attr.data-ds-density]":`size() ?? null`},styles:[g]})],_)})))()}var v,y,b,x;function init_list_stories(){return(init_list_stories=e((()=>{init_list$1(),init_list_item$1(),v={title:`Components/List`,component:m,args:{dense:!1,bordered:!0,divided:!0,inset:`none`,size:`md`},argTypes:{inset:{control:`select`,options:[`none`,`sm`,`md`]},size:{control:`select`,options:[`sm`,`md`,`lg`]}},render:e=>({props:e,moduleMetadata:{imports:[m,_]},template:`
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
        `})},y={},b={args:{dense:!0}},x=[`Default`,`Dense`]})))()}init_list_stories();export{y as Default,b as Dense,x as __namedExportsOrder,v as default};