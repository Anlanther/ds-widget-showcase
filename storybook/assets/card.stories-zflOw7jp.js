import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{B as t,F as n,H as r,I as i,Nt as a,O as o,Ot as s,T as c,j as l,m as u,w as d,y as f}from"./angular-platform-T79an1Ps.js";import{n as p,t as m}from"./button-4QWwh3Gi.js";import{n as h,t as g}from"./badge-CCmjI-_t.js";import{n as _,r as v,t as y}from"./header-KaRKY7tc.js";import{a as b,i as x,s as S}from"./iframe-DdXhOZNv.js";var C;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2NhcmQvY2FyZC5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2NhcmQvY2FyZC5odG1s=e((()=>{C=`<article
    class="ds-card"
    [attr.data-variant]="variant()"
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
`})))()}var w;function init_card(){return(init_card=e((()=>{w=`:host{font-family:var(--ds-font-family);display:block}.ds-card{box-sizing:border-box;border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface);color:var(--ds-color-text);box-shadow:var(--ds-shadow-xs);transition:border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), box-shadow var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}@media (prefers-reduced-motion:reduce){.ds-card{transition:none}}.ds-card{gap:var(--ds-space-3);height:100%;padding:var(--ds-card-inset,var(--ds-card-padding));flex-direction:column;display:flex;position:relative}.ds-card[data-variant=outlined]{background:var(--ds-color-surface);border-color:var(--ds-color-border-strong);box-shadow:none}.ds-card[data-variant=elevated]{box-shadow:var(--ds-shadow-md);border-color:#0000}.ds-card[data-variant=filled]{background:var(--ds-color-surface-muted);box-shadow:none;border-color:#0000}.ds-card--selected{border-color:var(--ds-color-primary);box-shadow:0 0 0 1px var(--ds-color-primary), var(--ds-shadow-sm)}@media (hover:hover){.ds-card--interactive:hover:not(.ds-card--disabled){border-color:var(--ds-color-primary-border);box-shadow:var(--ds-shadow-sm)}}.ds-card--disabled{opacity:.55}.ds-card__primary-action{z-index:1;border-radius:inherit;cursor:pointer;background:0 0;border:none;padding:0;position:absolute;inset:0}.ds-card__primary-action:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:-2px;box-shadow:var(--ds-shadow-focus)}.ds-card__primary-action:disabled{cursor:not-allowed}.ds-card__header{min-width:0}.ds-card__header-action{z-index:2;align-items:center;gap:var(--ds-space-2);flex:none;display:inline-flex;position:relative}.ds-card__body{gap:var(--ds-space-3);min-width:0;font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-normal);flex-direction:column;flex:1;display:flex}.ds-card__footer{z-index:2;justify-content:flex-end;align-items:center;gap:var(--ds-space-2);padding-top:var(--ds-space-3);border-top:1px solid var(--ds-color-border);display:flex;position:relative}`})))()}var T,E,D;function init_card$1(){return(init_card$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2NhcmQvY2FyZC5odG1s(),init_card(),d(),v(),T=class DsCardFooter{},T=s([i({selector:`[dsCardFooter]`})],T),E=class DsCardHeaderAction{},E=s([i({selector:`[dsCardHeaderAction]`})],E),D=class DsCard{footer=f(T);headerAction=f(E);variant=c(`default`);size=c(void 0);padding=c(`md`);heading=c(void 0);subheading=c(void 0);icon=c(void 0);iconTone=c(`primary`);interactive=c(!1);selected=c(!1);disabled=c(!1);ariaLabel=c(void 0);cardClick=o();focused=o();blurred=o();hasHeader=l(()=>!!(this.heading()||this.subheading()||this.icon()||this.headerAction()));paddingCss=l(()=>{switch(this.padding()){case`none`:return`0px`;case`sm`:return`var(--ds-space-3)`;case`lg`:return`var(--ds-space-6)`;default:return null}});onActivate(e){this.interactive()&&!this.disabled()&&this.cardClick.emit(e)}static propDecorators={footer:[{type:u,args:[T,{isSignal:!0}]}],headerAction:[{type:u,args:[E,{isSignal:!0}]}],variant:[{type:t,args:[{isSignal:!0,alias:`variant`,required:!1}]}],size:[{type:t,args:[{isSignal:!0,alias:`size`,required:!1}]}],padding:[{type:t,args:[{isSignal:!0,alias:`padding`,required:!1}]}],heading:[{type:t,args:[{isSignal:!0,alias:`heading`,required:!1}]}],subheading:[{type:t,args:[{isSignal:!0,alias:`subheading`,required:!1}]}],icon:[{type:t,args:[{isSignal:!0,alias:`icon`,required:!1}]}],iconTone:[{type:t,args:[{isSignal:!0,alias:`iconTone`,required:!1}]}],interactive:[{type:t,args:[{isSignal:!0,alias:`interactive`,required:!1}]}],selected:[{type:t,args:[{isSignal:!0,alias:`selected`,required:!1}]}],disabled:[{type:t,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],ariaLabel:[{type:t,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],cardClick:[{type:r,args:[`cardClick`]}],focused:[{type:r,args:[`focused`]}],blurred:[{type:r,args:[`blurred`]}]}},D=s([n({selector:`ds-card`,imports:[y,_],template:C,host:{"[attr.data-ds-density]":`size() ?? null`,"[style.--ds-card-inset]":`paddingCss()`},styles:[w]})],D)})))()}var O,k,A,j,M,N,P,F;function init_card_stories(){return(init_card_stories=e((()=>{x(),h(),p(),init_card$1(),O={title:`Components/Card`,component:D,decorators:[S({imports:[g,m,T,E]})],args:{heading:`Collaborators`,subheading:`People with access to this workspace`,icon:`users`,variant:`default`,padding:`md`,size:`md`,interactive:!1,selected:!1,disabled:!1,body:`Invite teammates and manage their permissions.`},argTypes:{variant:{control:`select`,options:[`default`,`outlined`,`elevated`,`filled`]},padding:{control:`select`,options:[`none`,`sm`,`md`,`lg`]},size:{control:`select`,options:[`sm`,`md`,`lg`]},icon:{control:`text`},iconTone:{control:`select`,options:[`neutral`,`primary`,`success`,`warning`,`danger`,`info`,`outline`]},body:{control:`text`},headerActionBadge:{control:`text`},footerButton:{control:`text`}},render:({body:e,headerActionBadge:t,footerButton:n,...r})=>({props:{...r,body:e,headerActionBadge:t,footerButton:n},template:`
      <ds-card ${b(r)}>
        @if (headerActionBadge) {
          <ds-badge dsCardHeaderAction variant="info">{{ headerActionBadge }}</ds-badge>
        }
        <p>{{ body }}</p>
        @if (footerButton) {
          <ds-button dsCardFooter variant="outline">{{ footerButton }}</ds-button>
        }
      </ds-card>
    `})},k={args:{headerActionBadge:`4`,footerButton:`Invite`}},A={args:{variant:`elevated`}},j={args:{variant:`outlined`}},M={args:{variant:`filled`,padding:`lg`}},N={args:{interactive:!0,ariaLabel:`Collaborators card`,footerButton:`Open`}},P={args:{interactive:!0,selected:!0,footerButton:`Open`}},F=[`Default`,`Elevated`,`Outlined`,`Filled`,`Interactive`,`Selected`]})))()}init_card_stories();export{k as Default,A as Elevated,M as Filled,N as Interactive,j as Outlined,P as Selected,F as __namedExportsOrder,O as default};