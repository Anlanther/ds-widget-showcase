import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{D as t,G as n,I as r,In as i,K as a,M as o,N as s,Q as c,X as l,jn as u,x as d,z as f}from"./angular-platform-DAXuvqrY.js";import{n as p,r as m,t as h}from"./header-BmX2hWGN.js";var g;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2NhcmQvY2FyZC5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2NhcmQvY2FyZC5odG1s=e((()=>{g=`<article
    class="ds-card"
    [attr.data-variant]="variant()"
    [attr.data-accent]="accentCss() ? '' : null"
    [style.--ds-card-accent]="accentCss()"
    [class.ds-card--selected]="selected()"
    [class.ds-card--interactive]="interactive()"
    [class.ds-card--disabled]="disabled()"
>
    @if (interactive()) {
    <button
        type="button"
        class="ds-card__primary-action"
        [disabled]="disabled()"
        [attr.aria-label]="ariaLabel() ?? heading() ?? null"
        (click)="onActivate($event)"
        (focus)="focused.emit($event)"
        (blur)="blurred.emit($event)"
    ></button>
    } @if (hasHeader()) {
    <header class="ds-card__header">
        <ds-header
            [heading]="heading()"
            [subtitle]="subheading()"
            [icon]="icon()"
            [iconTone]="iconTone()"
            [iconPosition]="iconPosition()"
            [gap]="3"
        >
            @if (headerAction()) {
            <div dsHeaderAction class="ds-card__header-action">
                <ng-content select="[dsCardHeaderAction]" />
            </div>
            }
        </ds-header>
    </header>
    }

    <div class="ds-card__body">
        <ng-content />
    </div>

    @if (footer()) {
    <footer class="ds-card__footer">
        <ng-content select="[dsCardFooter]" />
    </footer>
    }
</article>
`})))()}var _;function init_card(){return(init_card=e((()=>{_=`:host{font-family:var(--ds-font-family);display:block}:host([data-sizing=fill]){flex-direction:column;min-width:0;height:100%;min-height:0;display:flex}:host([data-sizing=fill]) .ds-card{flex:auto;min-width:0}.ds-card{box-sizing:border-box;border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface);color:var(--ds-color-text);box-shadow:var(--ds-shadow-xs);transition:border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), box-shadow var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}@media (prefers-reduced-motion:reduce){.ds-card{transition:none}}.ds-card{gap:var(--ds-space-3);height:100%;padding:var(--ds-card-inset,var(--ds-card-padding));flex-direction:column;display:flex;position:relative}.ds-card[data-accent]:before{content:"";border-radius:inherit;background:linear-gradient(var(--ds-card-accent), var(--ds-card-accent)) top/100% var(--ds-accent-width) no-repeat;pointer-events:none;position:absolute;inset:-1px}.ds-card[data-variant=outlined]{background:var(--ds-color-surface);border-color:var(--ds-color-border-strong);box-shadow:none}.ds-card[data-variant=elevated]{box-shadow:var(--ds-shadow-md);border-color:#0000}.ds-card[data-variant=filled]{background:var(--ds-color-surface-muted);box-shadow:none;border-color:#0000}.ds-card--selected{border-color:var(--ds-color-primary);box-shadow:0 0 0 1px var(--ds-color-primary), var(--ds-shadow-sm)}@media (hover:hover){.ds-card--interactive:hover:not(.ds-card--disabled){border-color:var(--ds-color-primary-border);box-shadow:var(--ds-shadow-sm)}}.ds-card--disabled{opacity:.55}.ds-card__primary-action{z-index:1;border-radius:inherit;cursor:pointer;background:0 0;border:none;padding:0;position:absolute;inset:0}.ds-card__primary-action:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:-2px;box-shadow:var(--ds-shadow-focus)}.ds-card__primary-action:disabled{cursor:not-allowed}.ds-card__header{min-width:0}.ds-card__header-action{z-index:2;align-items:center;gap:var(--ds-space-2);flex:none;display:inline-flex;position:relative}.ds-card__body{gap:var(--ds-space-3);min-width:0;font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-normal);flex-direction:column;flex:1;display:flex}.ds-card__footer{z-index:2;justify-content:flex-end;align-items:center;gap:var(--ds-space-2);padding-top:var(--ds-space-3);border-top:1px solid var(--ds-color-border);display:flex;position:relative}`})))()}function resolveAccentCss(e){if(e===void 0)return null;let t=e.trim().toLowerCase();return t.length===0?null:!v.test(t)||t===y?b:`var(--ds-accent-color-${t}, ${b})`}var v,y,b,x,S,C;function init_card$1(){return(init_card$1=e((()=>{i(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2NhcmQvY2FyZC5odG1s(),init_card(),o(),m(),v=/^[a-z0-9]+(?:-[a-z0-9]+)*$/,y=`neutral`,b=`var(--ds-accent-color-${y}, var(--ds-color-border-strong))`,x=class DsCardFooter{},x=u([a({selector:`[dsCardFooter]`})],x),S=class DsCardHeaderAction{},S=u([a({selector:`[dsCardHeaderAction]`})],S),C=class DsCard{footer=t(x);headerAction=t(S);variant=s(`default`);size=s(void 0);padding=s(`md`);sizing=s(`content`);heading=s(void 0);subheading=s(void 0);icon=s(void 0);iconTone=s(`primary`);iconPosition=s(`start`);accentTone=s(void 0);interactive=s(!1);selected=s(!1);disabled=s(!1);ariaLabel=s(void 0);cardClick=r();focused=r();blurred=r();hasHeader=f(()=>!!(this.heading()||this.subheading()||this.icon()||this.headerAction()));paddingCss=f(()=>{switch(this.padding()){case`none`:return`0px`;case`sm`:return`var(--ds-space-3)`;case`lg`:return`var(--ds-space-6)`;default:return null}});accentCss=f(()=>resolveAccentCss(this.accentTone()),{debugName:`card.accentCss`});onActivate(e){this.interactive()&&!this.disabled()&&this.cardClick.emit(e)}static propDecorators={footer:[{type:d,args:[x,{isSignal:!0}]}],headerAction:[{type:d,args:[S,{isSignal:!0}]}],variant:[{type:l,args:[{isSignal:!0,alias:`variant`,required:!1}]}],size:[{type:l,args:[{isSignal:!0,alias:`size`,required:!1}]}],padding:[{type:l,args:[{isSignal:!0,alias:`padding`,required:!1}]}],sizing:[{type:l,args:[{isSignal:!0,alias:`sizing`,required:!1}]}],heading:[{type:l,args:[{isSignal:!0,alias:`heading`,required:!1}]}],subheading:[{type:l,args:[{isSignal:!0,alias:`subheading`,required:!1}]}],icon:[{type:l,args:[{isSignal:!0,alias:`icon`,required:!1}]}],iconTone:[{type:l,args:[{isSignal:!0,alias:`iconTone`,required:!1}]}],iconPosition:[{type:l,args:[{isSignal:!0,alias:`iconPosition`,required:!1}]}],accentTone:[{type:l,args:[{isSignal:!0,alias:`accentTone`,required:!1}]}],interactive:[{type:l,args:[{isSignal:!0,alias:`interactive`,required:!1}]}],selected:[{type:l,args:[{isSignal:!0,alias:`selected`,required:!1}]}],disabled:[{type:l,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],ariaLabel:[{type:l,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],cardClick:[{type:c,args:[`cardClick`]}],focused:[{type:c,args:[`focused`]}],blurred:[{type:c,args:[`blurred`]}]}},C=u([n({selector:`ds-card`,imports:[h,p],template:g,host:{"[attr.data-ds-density]":`size() ?? null`,"[attr.data-sizing]":`sizing()`,"[style.--ds-card-inset]":`paddingCss()`},styles:[_]})],C)})))()}export{init_card$1 as i,x as n,S as r,C as t};