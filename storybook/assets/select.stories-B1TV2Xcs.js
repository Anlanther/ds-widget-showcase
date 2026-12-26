import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{$ as t,At as n,B as r,D as i,F as a,H as o,Nt as s,O as c,Ot as l,T as u,at as d,ct as f,dt as p,g as m,it as h,j as g,k as _,w as v}from"./angular-platform-T79an1Ps.js";import{n as y,t as b}from"./icon-C68eb0fk.js";import{n as x,t as S}from"./forms-P5mKboFY.js";import{n as C,t as w}from"./overlay.service-BPwoCb22.js";var T;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9zZWxlY3Qvc2VsZWN0Lmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9zZWxlY3Qvc2VsZWN0Lmh0bWw=e((()=>{T=`<div class="ds-select" [class.ds-select--invalid]="isInvalid()">
    @if (label()) {
        <label class="ds-select__label" [id]="labelId" [for]="inputId()">
            {{ label() }}
            @if (required()) {
                <span class="ds-select__required" aria-hidden="true">*</span>
            }
        </label>
    }

    <div
        #controlEl
        class="ds-select__control"
        [class.ds-select__control--open]="open()"
        [class.ds-select__control--disabled]="isDisabled()"
    >
        <button
            #triggerEl
            type="button"
            class="ds-select__trigger"
            role="combobox"
            aria-haspopup="listbox"
            [id]="inputId()"
            [attr.name]="name() || null"
            [attr.aria-expanded]="open()"
            [attr.aria-controls]="open() ? panelId : null"
            [attr.aria-activedescendant]="activeOptionId()"
            [attr.aria-labelledby]="label() ? labelId : null"
            [attr.aria-label]="label() ? null : (ariaLabel() ?? null)"
            [attr.aria-invalid]="isInvalid() ? 'true' : null"
            [attr.aria-required]="required() ? 'true' : null"
            [attr.aria-readonly]="readonly() ? 'true' : null"
            [attr.aria-describedby]="describedBy()"
            [disabled]="isDisabled()"
            (click)="onTriggerClick()"
            (keydown)="onTriggerKeydown($event)"
            (focus)="onFocus($event)"
            (blur)="onBlur($event)"
        >
            @if (selectedIcon()) {
                <ds-icon
                    class="ds-select__icon"
                    [name]="selectedIcon()!"
                    size="sm"
                    aria-hidden="true"
                />
            }
            <span
                class="ds-select__value"
                [class.ds-select__value--placeholder]="!hasValue()"
            >
                {{ displayText() }}
            </span>
            <ds-icon
                class="ds-select__chevron"
                [class.ds-select__chevron--open]="open()"
                name="chevron-down"
                size="sm"
                aria-hidden="true"
            />
        </button>

        @if (clearable() && hasValue() && !isDisabled() && !readonly()) {
            <button
                type="button"
                class="ds-select__clear"
                [attr.aria-label]="clearLabel()"
                (click)="clear($event)"
            >
                <ds-icon name="x" size="sm" />
            </button>
        }
    </div>

    @if (error()) {
        <p class="ds-select__message ds-select__message--error" [id]="errorId">
            {{ error() }}
        </p>
    } @else if (hint()) {
        <p class="ds-select__message" [id]="hintId">{{ hint() }}</p>
    }
</div>

<ng-template #overlayTemplate>
    <div
        class="ds-select__panel"
        role="listbox"
        [id]="panelId"
        [attr.aria-label]="label() ? null : (ariaLabel() ?? 'Options')"
        [attr.aria-labelledby]="label() ? labelId : null"
        [attr.aria-multiselectable]="multiple() ? 'true' : null"
    >
        @if (options().length === 0) {
            <div class="ds-select__empty">{{ emptyText() }}</div>
        }

        @for (option of options(); track option.value; let i = $index) {
            <div
                class="ds-select__option"
                role="option"
                [id]="optionId(i)"
                [attr.aria-selected]="isSelected(option.value)"
                [attr.aria-disabled]="option.disabled ? 'true' : null"
                [class.ds-select__option--active]="i === activeIndex()"
                [class.ds-select__option--selected]="isSelected(option.value)"
                [class.ds-select__option--disabled]="option.disabled"
                (click)="selectOption(option)"
                (pointermove)="onOptionPointerEnter(i, option)"
            >
                @if (option.icon) {
                    <ds-icon
                        class="ds-select__option-icon"
                        [name]="option.icon"
                        size="sm"
                        aria-hidden="true"
                    />
                }
                <span class="ds-select__option-text">
                    <span class="ds-select__option-label">{{ option.label }}</span>
                    @if (option.description) {
                        <span class="ds-select__option-description">
                            {{ option.description }}
                        </span>
                    }
                </span>
                @if (isSelected(option.value)) {
                    <ds-icon
                        class="ds-select__option-check"
                        name="check"
                        size="sm"
                    />
                }
            </div>
        }
    </div>
</ng-template>
`})))()}var E;function init_select(){return(init_select=e((()=>{E=`:host{font-family:var(--ds-font-family);display:block}.ds-select{gap:var(--ds-space-1);flex-direction:column;min-width:0;display:flex}.ds-select__label{align-items:center;gap:var(--ds-space-1);color:var(--ds-color-text);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);display:inline-flex}.ds-select__required{color:var(--ds-color-danger)}.ds-select__control{box-sizing:border-box;min-height:var(--ds-control-height);align-items:center;display:flex}@media (pointer:coarse){.ds-select__control{min-height:var(--ds-touch-target-min)}}.ds-select__control{border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-md);background:var(--ds-color-surface);color:var(--ds-color-text);transition:border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), box-shadow var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}.ds-select__control:focus-within,.ds-select__control--open{border-color:var(--ds-color-primary);box-shadow:var(--ds-shadow-focus)}.ds-select--invalid .ds-select__control{border-color:var(--ds-color-danger)}.ds-select--invalid .ds-select__control:focus-within,.ds-select--invalid .ds-select__control--open{border-color:var(--ds-color-danger);box-shadow:0 0 0 3px color-mix(in srgb, var(--ds-color-danger) 20%, transparent)}.ds-select__control--disabled{opacity:.55}.ds-select__trigger{box-sizing:border-box;align-items:center;gap:var(--ds-space-2);min-width:0;min-height:calc(var(--ds-control-height) - 2px);flex:1;display:flex}@media (pointer:coarse){.ds-select__trigger{min-height:var(--ds-touch-target-min)}}.ds-select__trigger{padding:0 var(--ds-space-1) 0 var(--ds-control-padding-x);color:inherit;font-family:inherit;font-size:var(--ds-font-size-md);text-align:left;cursor:pointer;background:0 0;border:none;line-height:1.2}.ds-select__trigger:focus{outline:none}.ds-select__trigger:disabled{cursor:not-allowed}.ds-select__icon{color:var(--ds-color-text-subtle);flex:none}.ds-select__value{text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;overflow:hidden}.ds-select__value--placeholder{color:var(--ds-color-text-subtle)}.ds-select__chevron{color:var(--ds-color-text-subtle);transition:transform var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);flex:none}.ds-select__chevron--open{transform:rotate(180deg)}.ds-select__clear{box-sizing:border-box;width:calc(var(--ds-control-height) - 4px);height:calc(var(--ds-control-height) - 4px);justify-content:center;align-items:center;display:inline-flex}@media (pointer:coarse){.ds-select__clear{min-width:var(--ds-touch-target-min);min-height:var(--ds-touch-target-min)}}.ds-select__clear{border-radius:var(--ds-radius-full);color:var(--ds-color-text-muted);cursor:pointer;background:0 0;border:none;flex:none;margin-inline-end:var(--ds-space-1);padding:0}@media (hover:hover){.ds-select__clear:hover{background:var(--ds-color-surface-sunken);color:var(--ds-color-text)}}.ds-select__clear:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:1px}.ds-select__message{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0}.ds-select__message--error{color:var(--ds-color-danger)}.ds-select__panel{box-sizing:border-box;min-width:100%;max-width:calc(100vw - var(--ds-space-5) * 2);max-height:min(var(--ds-size-base) * 12, 100vh - var(--ds-space-5) * 2);flex-direction:column;gap:1px;display:flex}@supports (height:100dvh){.ds-select__panel{max-height:min(var(--ds-size-base) * 12, 100dvh - var(--ds-space-5) * 2)}}.ds-select__panel{padding:var(--ds-space-1);border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface-raised);color:var(--ds-color-text);box-shadow:var(--ds-shadow-md);font-family:var(--ds-font-family);animation:ds-select-panel-in var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);overflow:auto}@keyframes ds-select-panel-in{0%{opacity:0;transform:translateY(-2px)}to{opacity:1;transform:translateY(0)}}@media (prefers-reduced-motion:reduce){.ds-select__panel{animation:none}}.ds-select__empty{padding:var(--ds-space-3);color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-sm);text-align:center}.ds-select__option{box-sizing:border-box;align-items:center;gap:var(--ds-space-3);min-height:var(--ds-control-height);display:flex}@media (pointer:coarse){.ds-select__option{min-height:var(--ds-touch-target-min)}}.ds-select__option{padding:var(--ds-control-padding-y) var(--ds-space-3);border-radius:var(--ds-radius-md);cursor:pointer;font-size:var(--ds-font-size-md);transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}.ds-select__option--active{background:var(--ds-color-surface-sunken)}.ds-select__option--disabled{opacity:.5;cursor:not-allowed}.ds-select__option-icon{color:var(--ds-color-text-muted);flex:none}.ds-select__option-text{flex-direction:column;flex:1;gap:1px;min-width:0;display:flex}.ds-select__option-label{font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight)}.ds-select__option--selected .ds-select__option-label{color:var(--ds-color-primary);font-weight:var(--ds-font-weight-semibold)}.ds-select__option-description{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal)}.ds-select__option-check{color:var(--ds-color-primary);flex:none}`})))()}var D,O;function init_select$1(){return(init_select$1=e((()=>{s(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9zZWxlY3Qvc2VsZWN0Lmh0bWw(),init_select(),v(),x(),y(),C(),D=0,O=class DsSelect{overlayService=f(w);fallbackId=`ds-select-${++D}`;controlRef=_(`controlEl`);triggerRef=_(`triggerEl`);templateRef=_(`overlayTemplate`);formDisabled=p(!1);onChange=()=>void 0;onTouched=()=>void 0;overlayRef=null;typeaheadBuffer=``;typeaheadTimer=null;options=u([]);value=i(null);open=i(!1);multiple=u(!1);closeOnSelect=u(void 0);placeholder=u(`Select an option`);emptyText=u(`No options`);label=u(void 0);hint=u(void 0);error=u(void 0);size=u(void 0);disabled=u(!1);readonly=u(!1);required=u(!1);invalid=u(!1);clearable=u(!1);name=u(void 0);id=u(void 0);ariaLabel=u(void 0);placement=u(`bottom-start`);clearLabel=u(`Clear selection`);changed=c();opened=c();closed=c();cleared=c();focused=c();blurred=c();activeIndex=p(-1);inputId=g(()=>this.id()??`${this.fallbackId}-trigger`);labelId=`${this.fallbackId}-label`;panelId=`${this.fallbackId}-panel`;hintId=`${this.fallbackId}-hint`;errorId=`${this.fallbackId}-error`;isDisabled=g(()=>this.disabled()||this.formDisabled());isInvalid=g(()=>!!this.error()||this.invalid());selectedValues=g(()=>{let e=this.value();return Array.isArray(e)?e:typeof e==`string`&&e.length>0?[e]:[]});selectedOptions=g(()=>{let e=this.selectedValues();return this.options().filter(t=>e.includes(t.value))});hasValue=g(()=>this.selectedOptions().length>0);displayText=g(()=>{let e=this.selectedOptions();return e.length===0?this.placeholder():e.map(e=>e.label).join(`, `)});selectedIcon=g(()=>{let e=this.selectedOptions();return e.length===1?e[0].icon:void 0});activeOptionId=g(()=>{let e=this.activeIndex();return this.open()&&e>=0?this.optionId(e):null});describedBy=g(()=>this.error()?this.errorId:this.hint()?this.hintId:null);constructor(){h(()=>{let e=this.open(),t=this.templateRef(),n=this.controlRef()?.nativeElement;e&&t&&n&&!this.overlayRef?this.openOverlay(t,n):!e&&this.overlayRef&&this.overlayRef.close(`programmatic`)}),f(t).onDestroy(()=>{this.clearTypeaheadTimer(),this.overlayRef?.close(`programmatic`),this.overlayRef=null})}writeValue(e){Array.isArray(e)?this.value.set([...e]):typeof e==`string`?this.value.set(e):this.value.set(null)}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}optionId(e){return`${this.fallbackId}-option-${e}`}isSelected(e){return this.selectedValues().includes(e)}onTriggerClick(){this.isDisabled()||this.readonly()||(this.open()?this.closeOverlay(`trigger`):this.openPanel())}onTriggerKeydown(e){if(!this.isDisabled())switch(e.key){case`ArrowDown`:e.preventDefault(),this.open()?this.moveActive(1):this.openPanel();return;case`ArrowUp`:e.preventDefault(),this.open()?this.moveActive(-1):this.openPanel();return;case`Home`:this.open()&&(e.preventDefault(),this.focusBoundary(`first`));return;case`End`:this.open()&&(e.preventDefault(),this.focusBoundary(`last`));return;case`Enter`:case` `:{if(e.preventDefault(),!this.open()){this.openPanel();return}let t=this.options()[this.activeIndex()];t&&this.selectOption(t);return}case`Tab`:this.open()&&this.closeOverlay(`blur`);return;default:e.key.length!==1||e.ctrlKey||e.metaKey||e.altKey||this.typeahead(e.key)}}onOptionPointerEnter(e,t){t.disabled||this.activeIndex.set(e)}selectOption(e){if(e.disabled||this.isDisabled()||this.readonly())return;let t;if(this.multiple()){let n=[...this.selectedValues()],r=n.indexOf(e.value);r>=0?n.splice(r,1):n.push(e.value),t=n}else t=e.value;this.value.set(t),this.onChange(t),this.onTouched(),this.changed.emit(t),(this.closeOnSelect()??!this.multiple())&&(this.closeOverlay(`select`),this.triggerRef()?.nativeElement.focus())}clear(e){if(e.stopPropagation(),this.isDisabled()||this.readonly())return;let t=this.multiple()?[]:null;this.value.set(t),this.onChange(t),this.onTouched(),this.changed.emit(t),this.cleared.emit(),this.triggerRef()?.nativeElement.focus()}onBlur(e){this.onTouched(),this.blurred.emit(e)}onFocus(e){this.focused.emit(e)}openPanel(){this.isDisabled()||this.readonly()||(this.activeIndex.set(this.initialActiveIndex()),this.open.set(!0))}openOverlay(e,t){let n=null;n=this.overlayService.openTemplate({template:e,anchor:t,placement:this.placement(),matchAnchorWidth:!0,modal:!1,interactive:!0,lockScroll:!1,trapFocus:!1,focusOnOpen:!1,restoreFocus:!1,closeOnEscape:!0,closeOnOutsidePointer:!0,density:this.size()??void 0,onClose:()=>{this.overlayRef===n&&(this.overlayRef=null,this.open()&&this.open.set(!1),this.closed.emit())}}),this.overlayRef=n,this.opened.emit()}closeOverlay(e){this.overlayRef?.close(e)}initialActiveIndex(){let e=this.options().findIndex(e=>!e.disabled&&this.isSelected(e.value));return e>=0?e:this.firstEnabledIndex()}firstEnabledIndex(){return this.options().findIndex(e=>!e.disabled)}lastEnabledIndex(){let e=this.options();for(let t=e.length-1;t>=0;--t)if(!e[t].disabled)return t;return-1}enabledIndexes(){return this.options().map((e,t)=>e.disabled?-1:t).filter(e=>e>=0)}moveActive(e){let t=this.enabledIndexes();if(t.length===0)return;let n=t.indexOf(this.activeIndex()),r=((n>=0?n:e>0?-1:0)+e+t.length)%t.length;this.activeIndex.set(t[r])}focusBoundary(e){let t=e===`first`?this.firstEnabledIndex():this.lastEnabledIndex();t>=0&&this.activeIndex.set(t)}typeahead(e){if(this.readonly())return;this.typeaheadBuffer+=e.toLowerCase(),this.clearTypeaheadTimer(),this.typeaheadTimer=setTimeout(()=>{this.typeaheadBuffer=``,this.typeaheadTimer=null},500),this.open()||this.open.set(!0);let t=this.options(),n=this.activeIndex()>=0?this.activeIndex()+1:0,r=[...t.slice(n),...t.slice(0,n)].find(e=>!e.disabled&&e.label.toLowerCase().startsWith(this.typeaheadBuffer));if(r){let e=t.indexOf(r);this.activeIndex.set(e)}}clearTypeaheadTimer(){this.typeaheadTimer!==null&&(clearTimeout(this.typeaheadTimer),this.typeaheadTimer=null)}static ctorParameters=()=>[];static propDecorators={controlRef:[{type:m,args:[`controlEl`,{isSignal:!0}]}],triggerRef:[{type:m,args:[`triggerEl`,{isSignal:!0}]}],templateRef:[{type:m,args:[`overlayTemplate`,{isSignal:!0}]}],options:[{type:r,args:[{isSignal:!0,alias:`options`,required:!1}]}],value:[{type:r,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:o,args:[`valueChange`]}],open:[{type:r,args:[{isSignal:!0,alias:`open`,required:!1}]},{type:o,args:[`openChange`]}],multiple:[{type:r,args:[{isSignal:!0,alias:`multiple`,required:!1}]}],closeOnSelect:[{type:r,args:[{isSignal:!0,alias:`closeOnSelect`,required:!1}]}],placeholder:[{type:r,args:[{isSignal:!0,alias:`placeholder`,required:!1}]}],emptyText:[{type:r,args:[{isSignal:!0,alias:`emptyText`,required:!1}]}],label:[{type:r,args:[{isSignal:!0,alias:`label`,required:!1}]}],hint:[{type:r,args:[{isSignal:!0,alias:`hint`,required:!1}]}],error:[{type:r,args:[{isSignal:!0,alias:`error`,required:!1}]}],size:[{type:r,args:[{isSignal:!0,alias:`size`,required:!1}]}],disabled:[{type:r,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:r,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:r,args:[{isSignal:!0,alias:`required`,required:!1}]}],invalid:[{type:r,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],clearable:[{type:r,args:[{isSignal:!0,alias:`clearable`,required:!1}]}],name:[{type:r,args:[{isSignal:!0,alias:`name`,required:!1}]}],id:[{type:r,args:[{isSignal:!0,alias:`id`,required:!1}]}],ariaLabel:[{type:r,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],placement:[{type:r,args:[{isSignal:!0,alias:`placement`,required:!1}]}],clearLabel:[{type:r,args:[{isSignal:!0,alias:`clearLabel`,required:!1}]}],changed:[{type:o,args:[`changed`]}],opened:[{type:o,args:[`opened`]}],closed:[{type:o,args:[`closed`]}],cleared:[{type:o,args:[`cleared`]}],focused:[{type:o,args:[`focused`]}],blurred:[{type:o,args:[`blurred`]}]}},O=l([a({selector:`ds-select`,imports:[b],providers:[{provide:S,useExisting:d(()=>O),multi:!0}],template:T,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[E]}),n(`design:paramtypes`,[])],O)})))()}var k,A,j,M,N,P;function init_select_stories(){return(init_select_stories=e((()=>{init_select$1(),k={title:`Forms/Select`,component:O,args:{label:`Environment`,placeholder:`Select an environment`,value:`staging`,multiple:!1,clearable:!0,disabled:!1,readonly:!1,required:!1,invalid:!1,size:`md`,options:[{value:`production`,label:`Production`,description:`Live traffic`},{value:`staging`,label:`Staging`,description:`Pre-release checks`},{value:`development`,label:`Development`,description:`Local testing`},{value:`legacy`,label:`Legacy`,disabled:!0}]},argTypes:{size:{control:`select`,options:[`sm`,`md`,`lg`]},options:{control:`object`},value:{control:`object`},multiple:{control:`boolean`}}},A={},j={args:{label:`Regions`,multiple:!0,value:[`us-east`,`eu-west`],options:[{value:`us-east`,label:`US East`},{value:`eu-west`,label:`EU West`},{value:`ap-south`,label:`AP South`}]}},M={args:{value:null,required:!0,error:`Select an environment to continue.`}},N={args:{disabled:!0}},P=[`Default`,`Multiple`,`WithError`,`Disabled`]})))()}init_select_stories();export{A as Default,N as Disabled,j as Multiple,M as WithError,P as __namedExportsOrder,k as default};