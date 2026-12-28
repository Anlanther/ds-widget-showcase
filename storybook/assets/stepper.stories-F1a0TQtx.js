import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,At as n,Dn as r,E as i,I as a,J as o,L as s,Mn as c,N as l,Nt as u,P as d,S as f,Tt as p,U as m,X as h,b as g,j as _}from"./angular-platform-B6_R1CBT.js";import{n as v,t as y}from"./icon-CsMcCEUp.js";var b;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL3N0ZXBwZXIvc3RlcC5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL3N0ZXBwZXIvc3RlcC5odG1s=e((()=>{b=`<div class="ds-step">
    <ng-content />
</div>
`})))()}var x;function init_step(){return(init_step=e((()=>{x=`:host{font-family:var(--ds-font-family);display:block}:host([hidden]){display:none}.ds-step{min-width:0;color:var(--ds-color-text);font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-normal)}`})))()}var S;function init_stepper_token(){return(init_stepper_token=e((()=>{t(),S=new p(`DS_STEPPER`)})))()}var C;function init_step$1(){return(init_step$1=e((()=>{c(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL3N0ZXBwZXIvc3RlcC5odG1s(),init_step(),t(),init_stepper_token(),C=class DsStep{stepper=u(S,{optional:!0});label=_.required();description=_(void 0);icon=_(void 0);optional=_(!1);completed=_(!1);disabled=_(!1);size=_(void 0);active=s(()=>!this.stepper||this.stepper.isStepActive(this));static propDecorators={label:[{type:o,args:[{isSignal:!0,alias:`label`,required:!0}]}],description:[{type:o,args:[{isSignal:!0,alias:`description`,required:!1}]}],icon:[{type:o,args:[{isSignal:!0,alias:`icon`,required:!1}]}],optional:[{type:o,args:[{isSignal:!0,alias:`optional`,required:!1}]}],completed:[{type:o,args:[{isSignal:!0,alias:`completed`,required:!1}]}],disabled:[{type:o,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],size:[{type:o,args:[{isSignal:!0,alias:`size`,required:!1}]}]}},C=r([m({selector:`ds-step`,template:b,host:{"[attr.hidden]":`active() ? null : ''`,"[attr.data-ds-density]":`size() ?? null`},styles:[x]})],C)})))()}var w;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL3N0ZXBwZXIvc3RlcHBlci5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL3N0ZXBwZXIvc3RlcHBlci5odG1s=e((()=>{w=`<div class="ds-stepper" [attr.data-orientation]="orientation()">
    <nav class="ds-stepper__nav" [attr.aria-label]="ariaLabel()">
        <ol class="ds-stepper__list">
            @for (step of steps(); track step; let i = $index, last = $last) {
                <li
                    class="ds-stepper__item"
                    [attr.data-state]="stateFor(i)"
                    [class.ds-stepper__item--disabled]="!canActivateIndex(i)"
                >
                    <button
                        #headerButton
                        type="button"
                        class="ds-stepper__header"
                        [attr.aria-current]="i === activeIndex() ? 'step' : null"
                        [attr.tabindex]="i === activeIndex() ? 0 : -1"
                        [disabled]="!canActivateIndex(i)"
                        (click)="onHeaderClick(i)"
                        (keydown)="onHeaderKeydown($event, i)"
                    >
                        <span class="ds-stepper__indicator" aria-hidden="true">
                            @if (isCompleted(i)) {
                                <ds-icon name="check" size="sm" />
                            } @else if (step.icon()) {
                                <ds-icon [name]="step.icon()!" size="sm" />
                            } @else {
                                <span class="ds-stepper__index">{{ i + 1 }}</span>
                            }
                        </span>
                        <span class="ds-stepper__labels">
                            <span class="ds-stepper__label">{{ step.label() }}</span>
                            @if (step.description()) {
                                <span class="ds-stepper__description">
                                    {{ step.description() }}
                                </span>
                            }
                            @if (step.optional()) {
                                <span class="ds-stepper__optional">Optional</span>
                            }
                        </span>
                    </button>

                    @if (!last && showConnector()) {
                        <span class="ds-stepper__connector" aria-hidden="true"></span>
                    }
                </li>
            }
        </ol>
    </nav>

    <div class="ds-stepper__content">
        <ng-content />
    </div>
</div>
`})))()}var T;function init_stepper(){return(init_stepper=e((()=>{T=`:host{font-family:var(--ds-font-family);display:block}.ds-stepper{gap:var(--ds-space-5);flex-direction:column;min-width:0;display:flex}.ds-stepper__nav{min-width:0}.ds-stepper__list{align-items:flex-start;gap:0;min-width:0;margin:0;padding:0;list-style:none;display:flex}.ds-stepper__item{flex:1;align-items:center;min-width:0;display:flex}.ds-stepper__item:last-child{flex:none}.ds-stepper__header{box-sizing:border-box;align-items:center;gap:var(--ds-space-2);min-width:0;display:inline-flex}@media (pointer:coarse){.ds-stepper__header{min-height:var(--ds-touch-target-min)}}.ds-stepper__header{padding:var(--ds-space-1);border-radius:var(--ds-radius-md);color:var(--ds-color-text-muted);text-align:left;cursor:pointer;background:0 0;border:none;font-family:inherit}@media (hover:hover){.ds-stepper__header:hover:not(:disabled){background:var(--ds-color-surface-sunken)}}.ds-stepper__header:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:2px;box-shadow:var(--ds-shadow-focus)}.ds-stepper__header:disabled{cursor:not-allowed}.ds-stepper__item--disabled .ds-stepper__header{opacity:.55}.ds-stepper__indicator{box-sizing:border-box;width:calc(var(--ds-size-base) * 1.15);height:calc(var(--ds-size-base) * 1.15);border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-full);background:var(--ds-color-surface);color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-semibold);flex:none;justify-content:center;align-items:center;line-height:1;display:inline-flex}.ds-stepper__item[data-state=active] .ds-stepper__indicator{border-color:var(--ds-color-primary);background:var(--ds-color-primary);color:var(--ds-color-on-primary)}.ds-stepper__item[data-state=completed] .ds-stepper__indicator{border-color:var(--ds-color-primary-border);background:var(--ds-color-primary-subtle);color:var(--ds-color-primary)}.ds-stepper__labels{flex-direction:column;gap:1px;min-width:0;display:flex}.ds-stepper__label{color:inherit;font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight)}.ds-stepper__item[data-state=active] .ds-stepper__label{color:var(--ds-color-text);font-weight:var(--ds-font-weight-semibold)}.ds-stepper__item[data-state=completed] .ds-stepper__label{color:var(--ds-color-text)}.ds-stepper__description{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal)}.ds-stepper__optional{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);font-weight:var(--ds-font-weight-medium);letter-spacing:var(--ds-letter-spacing-wide);line-height:var(--ds-line-height-tight);text-transform:uppercase}.ds-stepper__connector{height:1px;min-width:var(--ds-space-4);margin-inline:var(--ds-space-3);background:var(--ds-color-border);flex:1}.ds-stepper__item[data-state=completed] .ds-stepper__connector{background:var(--ds-color-primary-border)}.ds-stepper[data-orientation=vertical] .ds-stepper__list{flex-direction:column}.ds-stepper[data-orientation=vertical] .ds-stepper__item{flex-direction:column;flex:none;align-items:flex-start;width:100%}.ds-stepper[data-orientation=vertical] .ds-stepper__connector{width:1px;height:var(--ds-space-5);min-width:0;margin-block:var(--ds-space-1);margin-inline-start:calc(var(--ds-space-1) + var(--ds-size-base) * .575)}.ds-stepper__content{min-width:0}@media (prefers-reduced-motion:reduce){.ds-stepper__header{transition:none}}@media (width<=720px){.ds-stepper__nav{overflow-x:auto}}`})))()}var E;function init_stepper$1(){return(init_stepper$1=e((()=>{c(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbmF2aWdhdGlvbi9zcmMvbGliL3N0ZXBwZXIvc3RlcHBlci5odG1s(),init_stepper(),t(),v(),init_step$1(),init_stepper_token(),E=class DsStepper{steps=i(C);headerButtons=a(`headerButton`);activeIndex=l(0);orientation=_(`horizontal`);linear=_(!1);showConnector=_(!0);size=_(void 0);ariaLabel=_(`Progress`);stepChange=d();isStepActive(e){return this.indexOf(e)===this.activeIndex()}isStepCompleted(e){let t=this.indexOf(e);return e.completed()||t>=0&&t<this.activeIndex()}canActivateStep(e){let t=this.indexOf(e);return this.canActivateIndex(t)}next(){this.activateIndex(this.activeIndex()+1)}previous(){this.activateIndex(this.activeIndex()-1)}reset(){this.activateIndex(0)}isCompleted(e){let t=this.steps()[e];return!!t&&(t.completed()||e<this.activeIndex())}stateFor(e){return e===this.activeIndex()?`active`:this.isCompleted(e)?`completed`:`upcoming`}canActivateIndex(e){let t=this.steps(),n=t[e];if(!n||n.disabled()||e<0||e>=t.length)return!1;if(!this.linear()||e<=this.activeIndex())return!0;for(let n=0;n<e;n+=1)if(!t[n].completed())return!1;return!0}onHeaderClick(e){this.activateIndex(e)}onHeaderKeydown(e,t){let n=this.steps().map((e,t)=>this.canActivateIndex(t)?t:-1).filter(e=>e>=0);if(n.length===0)return;let r;switch(e.key){case`ArrowRight`:case`ArrowDown`:r=this.relativeEnabled(n,t,1);break;case`ArrowLeft`:case`ArrowUp`:r=this.relativeEnabled(n,t,-1);break;case`Home`:r=n[0];break;case`End`:r=n[n.length-1];break;default:return}e.preventDefault(),r>=0&&this.headerButtons()[r]?.nativeElement.focus()}activateIndex(e){let t=this.steps()[e];t&&this.canActivateIndex(e)&&this.activeIndex()!==e&&(this.activeIndex.set(e),this.stepChange.emit(t))}relativeEnabled(e,t,n){let r=e.indexOf(t);return e[((r>=0?r:0)+n+e.length)%e.length]}indexOf(e){return this.steps().indexOf(e)}static propDecorators={steps:[{type:g,args:[C,{isSignal:!0}]}],headerButtons:[{type:f,args:[`headerButton`,{isSignal:!0}]}],activeIndex:[{type:o,args:[{isSignal:!0,alias:`activeIndex`,required:!1}]},{type:h,args:[`activeIndexChange`]}],orientation:[{type:o,args:[{isSignal:!0,alias:`orientation`,required:!1}]}],linear:[{type:o,args:[{isSignal:!0,alias:`linear`,required:!1}]}],showConnector:[{type:o,args:[{isSignal:!0,alias:`showConnector`,required:!1}]}],size:[{type:o,args:[{isSignal:!0,alias:`size`,required:!1}]}],ariaLabel:[{type:o,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],stepChange:[{type:h,args:[`stepChange`]}]}},E=r([m({selector:`ds-stepper`,imports:[y],providers:[{provide:S,useExisting:n(()=>E)}],template:w,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[T]})],E)})))()}var D,O,k,A,j;function init_stepper_stories(){return(init_stepper_stories=e((()=>{init_step$1(),init_stepper$1(),D={title:`Components/Stepper`,args:{activeIndex:1,orientation:`horizontal`,linear:!1,showConnector:!0,size:`md`},argTypes:{orientation:{control:`inline-radio`,options:[`horizontal`,`vertical`]},size:{control:`select`,options:[`sm`,`md`,`lg`]}},render:e=>({props:{...e},moduleMetadata:{imports:[E,C]},template:`
            <ds-stepper
                [(activeIndex)]="activeIndex"
                [orientation]="orientation"
                [linear]="linear"
                [showConnector]="showConnector"
                [size]="size"
            >
                <ds-step label="Account" description="Basic details" [completed]="true">
                    <p style="margin: 0;">Account details and verification.</p>
                </ds-step>
                <ds-step label="Workspace" description="Team setup">
                    <p style="margin: 0;">Workspace name, region, and defaults.</p>
                </ds-step>
                <ds-step label="Billing" description="Payment method" [optional]="true">
                    <p style="margin: 0;">Add a payment method or continue on the free plan.</p>
                </ds-step>
                <ds-step label="Review" description="Confirm and finish">
                    <p style="margin: 0;">Review everything before creating the workspace.</p>
                </ds-step>
            </ds-stepper>
        `})},O={},k={args:{orientation:`vertical`}},A={args:{linear:!0}},j=[`Default`,`Vertical`,`Linear`],O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{}`,...O.parameters?.docs?.source}}},k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
  args: {
    orientation: "vertical"
  }
}`,...k.parameters?.docs?.source}}},A.parameters={...A.parameters,docs:{...A.parameters?.docs,source:{originalSource:`{
  args: {
    linear: true
  }
}`,...A.parameters?.docs?.source}}}})))()}init_stepper_stories();export{O as Default,A as Linear,k as Vertical,j as __namedExportsOrder,D as default};