import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{$ as t,At as n,B as r,D as i,F as a,H as o,Nt as s,O as c,Ot as l,T as u,at as d,ct as f,dt as p,g as m,it as h,j as g,k as _,w as v}from"./angular-platform-T79an1Ps.js";import{n as y,t as b}from"./icon-C68eb0fk.js";import{n as x,t as S}from"./spinner-BtS_-xxz.js";import{n as C,t as w}from"./forms-P5mKboFY.js";import{n as T,t as E}from"./overlay.service-BPwoCb22.js";var D;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9hdXRvY29tcGxldGUvYXV0b2NvbXBsZXRlLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9hdXRvY29tcGxldGUvYXV0b2NvbXBsZXRlLmh0bWw=e((()=>{D=`<div class="ds-autocomplete" [class.ds-autocomplete--invalid]="isInvalid()">
    @if (label()) {
        <label class="ds-autocomplete__label" [id]="labelId" [for]="inputId()">
            {{ label() }}
            @if (required()) {
                <span class="ds-autocomplete__required" aria-hidden="true">*</span>
            }
        </label>
    }

    <div
        #controlEl
        class="ds-autocomplete__control"
        [class.ds-autocomplete__control--open]="open()"
        [class.ds-autocomplete__control--disabled]="isDisabled()"
    >
        @if (prefixIcon()) {
            <ds-icon
                class="ds-autocomplete__icon"
                [name]="prefixIcon()!"
                size="sm"
                aria-hidden="true"
            />
        }

        <input
            #inputEl
            class="ds-autocomplete__input"
            type="text"
            role="combobox"
            autocomplete="off"
            aria-autocomplete="list"
            [id]="inputId()"
            [attr.name]="name() || null"
            [attr.placeholder]="placeholder() || null"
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
            [readOnly]="readonly()"
            [required]="required()"
            (input)="onInput($event)"
            (focus)="onFocus($event)"
            (blur)="onBlur($event)"
            (keydown)="onKeydown($event)"
            (click)="onInputClick()"
        />

        @if (showClear()) {
            <button
                type="button"
                class="ds-autocomplete__clear"
                [attr.aria-label]="clearLabel()"
                (click)="clear($event)"
            >
                <ds-icon name="x" size="sm" />
            </button>
        }

        <ds-icon
            class="ds-autocomplete__chevron"
            [class.ds-autocomplete__chevron--open]="open()"
            [name]="open() ? 'chevron-up' : 'chevron-down'"
            size="sm"
            aria-hidden="true"
        />
    </div>

    @if (error()) {
        <p class="ds-autocomplete__message ds-autocomplete__message--error" [id]="errorId">
            {{ error() }}
        </p>
    } @else if (hint()) {
        <p class="ds-autocomplete__message" [id]="hintId">{{ hint() }}</p>
    }
</div>

<ng-template #overlayTemplate>
    <div
        class="ds-autocomplete__panel"
        role="listbox"
        [id]="panelId"
        [attr.aria-label]="label() ? null : (ariaLabel() ?? 'Suggestions')"
        [attr.aria-labelledby]="label() ? labelId : null"
    >
        @if (loading()) {
            <div class="ds-autocomplete__status">
                <ds-spinner size="sm" [label]="loadingLabel()" />
                <span>{{ loadingLabel() }}</span>
            </div>
        } @else if (filteredOptions().length === 0) {
            <div class="ds-autocomplete__status ds-autocomplete__status--empty">
                {{ noResultsText() }}
            </div>
        } @else {
            @for (option of filteredOptions(); track option.value; let i = $index) {
                <div
                    class="ds-autocomplete__option"
                    role="option"
                    [id]="optionId(i)"
                    [attr.aria-selected]="value() === option.value"
                    [attr.aria-disabled]="option.disabled ? 'true' : null"
                    [class.ds-autocomplete__option--active]="i === activeIndex()"
                    [class.ds-autocomplete__option--selected]="value() === option.value"
                    [class.ds-autocomplete__option--disabled]="option.disabled"
                    (click)="selectOption(option)"
                    (pointermove)="onOptionPointerEnter(i, option)"
                >
                    @if (option.icon) {
                        <ds-icon
                            class="ds-autocomplete__option-icon"
                            [name]="option.icon"
                            size="sm"
                            aria-hidden="true"
                        />
                    }
                    <span class="ds-autocomplete__option-text">
                        <span class="ds-autocomplete__option-label">
                            {{ option.label }}
                        </span>
                        @if (option.description) {
                            <span class="ds-autocomplete__option-description">
                                {{ option.description }}
                            </span>
                        }
                    </span>
                    @if (value() === option.value) {
                        <ds-icon
                            class="ds-autocomplete__option-check"
                            name="check"
                            size="sm"
                        />
                    }
                </div>
            }
        }
    </div>
</ng-template>
`})))()}var O;function init_autocomplete(){return(init_autocomplete=e((()=>{O=`:host{font-family:var(--ds-font-family);display:block}.ds-autocomplete{gap:var(--ds-space-1);flex-direction:column;min-width:0;display:flex}.ds-autocomplete__label{align-items:center;gap:var(--ds-space-1);color:var(--ds-color-text);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);display:inline-flex}.ds-autocomplete__required{color:var(--ds-color-danger)}.ds-autocomplete__control{box-sizing:border-box;align-items:center;gap:var(--ds-space-2);min-height:var(--ds-control-height);display:flex}@media (pointer:coarse){.ds-autocomplete__control{min-height:var(--ds-touch-target-min)}}.ds-autocomplete__control{padding:0 var(--ds-control-padding-x);border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-md);background:var(--ds-color-surface);color:var(--ds-color-text);transition:border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), box-shadow var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}.ds-autocomplete__control:focus-within,.ds-autocomplete__control--open{border-color:var(--ds-color-primary);box-shadow:var(--ds-shadow-focus)}.ds-autocomplete--invalid .ds-autocomplete__control{border-color:var(--ds-color-danger)}.ds-autocomplete--invalid .ds-autocomplete__control:focus-within,.ds-autocomplete--invalid .ds-autocomplete__control--open{border-color:var(--ds-color-danger);box-shadow:0 0 0 3px color-mix(in srgb, var(--ds-color-danger) 20%, transparent)}.ds-autocomplete__control--disabled{opacity:.55}.ds-autocomplete__input{box-sizing:border-box;min-width:0;height:calc(var(--ds-control-height) - 2px);flex:1}@media (pointer:coarse){.ds-autocomplete__input{min-height:var(--ds-touch-target-min)}}.ds-autocomplete__input{color:var(--ds-color-text);font-family:inherit;font-size:var(--ds-font-size-md);background:0 0;border:none;outline:none;padding:0;line-height:1.2}@media (pointer:coarse){.ds-autocomplete__input{font-size:var(--ds-form-font-size-min)}}@media (width<=520px){.ds-autocomplete__input{font-size:var(--ds-form-font-size-min)}}.ds-autocomplete__input::placeholder{color:var(--ds-color-text-subtle);opacity:1}.ds-autocomplete__input:disabled{cursor:not-allowed;color:var(--ds-color-text-subtle);-webkit-text-fill-color:var(--ds-color-text-subtle);opacity:1}.ds-autocomplete__icon,.ds-autocomplete__chevron{color:var(--ds-color-text-subtle);flex:none}.ds-autocomplete__chevron{transition:transform var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}.ds-autocomplete__clear{box-sizing:border-box;width:calc(var(--ds-control-height) - 2px);height:calc(var(--ds-control-height) - 2px);justify-content:center;align-items:center;display:inline-flex}@media (pointer:coarse){.ds-autocomplete__clear{min-width:var(--ds-touch-target-min);min-height:var(--ds-touch-target-min)}}.ds-autocomplete__clear{border-radius:var(--ds-radius-full);color:var(--ds-color-text-muted);cursor:pointer;background:0 0;border:none;flex:none;padding:0}@media (hover:hover){.ds-autocomplete__clear:hover{background:var(--ds-color-surface-sunken);color:var(--ds-color-text)}}.ds-autocomplete__clear:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:1px}.ds-autocomplete__message{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0}.ds-autocomplete__message--error{color:var(--ds-color-danger)}.ds-autocomplete__panel{box-sizing:border-box;min-width:100%;max-width:calc(100vw - var(--ds-space-5) * 2);max-height:min(var(--ds-size-base) * 12, 100vh - var(--ds-space-5) * 2);flex-direction:column;gap:1px;display:flex}@supports (height:100dvh){.ds-autocomplete__panel{max-height:min(var(--ds-size-base) * 12, 100dvh - var(--ds-space-5) * 2)}}.ds-autocomplete__panel{padding:var(--ds-space-1);border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface-raised);color:var(--ds-color-text);box-shadow:var(--ds-shadow-md);font-family:var(--ds-font-family);animation:ds-autocomplete-panel-in var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);overflow:auto}@keyframes ds-autocomplete-panel-in{0%{opacity:0;transform:translateY(-2px)}to{opacity:1;transform:translateY(0)}}@media (prefers-reduced-motion:reduce){.ds-autocomplete__panel{animation:none}}.ds-autocomplete__status{justify-content:center;align-items:center;gap:var(--ds-space-2);padding:var(--ds-space-3);color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);display:flex}.ds-autocomplete__option{box-sizing:border-box;align-items:center;gap:var(--ds-space-3);min-height:var(--ds-control-height);display:flex}@media (pointer:coarse){.ds-autocomplete__option{min-height:var(--ds-touch-target-min)}}.ds-autocomplete__option{padding:var(--ds-control-padding-y) var(--ds-space-3);border-radius:var(--ds-radius-md);cursor:pointer;font-size:var(--ds-font-size-md);transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}.ds-autocomplete__option--active{background:var(--ds-color-surface-sunken)}.ds-autocomplete__option--disabled{opacity:.5;cursor:not-allowed}.ds-autocomplete__option-icon{color:var(--ds-color-text-muted);flex:none}.ds-autocomplete__option-text{flex-direction:column;flex:1;gap:1px;min-width:0;display:flex}.ds-autocomplete__option-label{font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight)}.ds-autocomplete__option--selected .ds-autocomplete__option-label{color:var(--ds-color-primary);font-weight:var(--ds-font-weight-semibold)}.ds-autocomplete__option-description{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal)}.ds-autocomplete__option-check{color:var(--ds-color-primary);flex:none}`})))()}var k,A;function init_autocomplete$1(){return(init_autocomplete$1=e((()=>{s(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9hdXRvY29tcGxldGUvYXV0b2NvbXBsZXRlLmh0bWw(),init_autocomplete(),v(),C(),y(),x(),T(),k=0,A=class DsAutocomplete{overlayService=f(E);fallbackId=`ds-autocomplete-${++k}`;controlRef=_(`controlEl`);inputRef=_(`inputEl`);templateRef=_(`overlayTemplate`);formDisabled=p(!1);selectedOption=p(null);onChange=()=>void 0;onTouched=()=>void 0;overlayRef=null;options=u([]);value=i(``);open=i(!1);label=u(void 0);hint=u(void 0);error=u(void 0);placeholder=u(void 0);size=u(void 0);disabled=u(!1);readonly=u(!1);required=u(!1);invalid=u(!1);clearable=u(!1);loading=u(!1);loadingLabel=u(`Loading suggestions`);minLength=u(0);noResultsText=u(`No matches`);autoActiveFirstOption=u(!0);prefixIcon=u(void 0);name=u(void 0);id=u(void 0);ariaLabel=u(void 0);placement=u(`bottom-start`);clearLabel=u(`Clear input`);changed=c();search=c();optionSelected=c();cleared=c();opened=c();closed=c();focused=c();blurred=c();activeIndex=p(-1);inputId=g(()=>this.id()??`${this.fallbackId}-input`);labelId=`${this.fallbackId}-label`;panelId=`${this.fallbackId}-panel`;hintId=`${this.fallbackId}-hint`;errorId=`${this.fallbackId}-error`;isDisabled=g(()=>this.disabled()||this.formDisabled());isInvalid=g(()=>!!this.error()||this.invalid());displayText=g(()=>this.selectedOption()?.label??this.value());filterTerm=g(()=>{let e=this.selectedOption();return e&&e.value===this.value()?``:this.value().trim().toLowerCase()});filteredOptions=g(()=>{let e=this.options(),t=this.filterTerm();return t?e.filter(e=>e.label.toLowerCase().includes(t)||e.value.toLowerCase().includes(t)):e});activeOptionId=g(()=>{let e=this.activeIndex();return this.open()&&e>=0?this.optionId(e):null});describedBy=g(()=>this.error()?this.errorId:this.hint()?this.hintId:null);showClear=g(()=>this.clearable()&&this.value().length>0&&!this.isDisabled()&&!this.readonly());constructor(){h(()=>{let e=this.inputRef()?.nativeElement,t=this.displayText();e&&e.value!==t&&(e.value=t)}),h(()=>{let e=this.open(),t=this.templateRef(),n=this.controlRef()?.nativeElement;e&&t&&n&&!this.overlayRef?this.openOverlay(t,n):!e&&this.overlayRef&&this.overlayRef.close(`programmatic`)}),f(t).onDestroy(()=>{this.overlayRef?.close(`programmatic`),this.overlayRef=null})}writeValue(e){let t=e??``;this.value.set(t),this.selectedOption.set(this.options().find(e=>e.value===t)??null)}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}optionId(e){return`${this.fallbackId}-option-${e}`}onInput(e){let t=e.target;if(this.isDisabled()||this.readonly()){t.value=this.displayText();return}let n=t.value;this.selectedOption.set(null),this.value.set(n),this.onChange(n),this.changed.emit(n),this.search.emit(n),this.resetActive(),this.shouldOpen()?this.open()||this.openPanel():this.open()&&this.closeOverlay(`input`)}onFocus(e){this.focused.emit(e),!this.isDisabled()&&!this.readonly()&&this.shouldOpen()&&this.openPanel()}onBlur(e){this.onTouched(),this.blurred.emit(e)}onInputClick(){!this.isDisabled()&&!this.readonly()&&!this.open()&&this.shouldOpen()&&this.openPanel()}onKeydown(e){if(!this.isDisabled())switch(e.key){case`ArrowDown`:e.preventDefault(),this.open()?this.moveActive(1):this.openPanel();return;case`ArrowUp`:e.preventDefault(),this.open()?this.moveActive(-1):this.openPanel();return;case`Home`:this.open()&&(e.preventDefault(),this.focusBoundary(`first`));return;case`End`:this.open()&&(e.preventDefault(),this.focusBoundary(`last`));return;case`Enter`:if(this.open()){let t=this.filteredOptions()[this.activeIndex()];t&&(e.preventDefault(),this.selectOption(t))}return;case`Tab`:this.open()&&this.closeOverlay(`blur`);return;default:return}}onOptionPointerEnter(e,t){t.disabled||this.activeIndex.set(e)}selectOption(e){e.disabled||this.isDisabled()||this.readonly()||(this.selectedOption.set(e),this.value.set(e.value),this.onChange(e.value),this.onTouched(),this.changed.emit(e.value),this.optionSelected.emit(e),this.closeOverlay(`select`),this.inputRef()?.nativeElement.focus())}clear(e){e.stopPropagation(),this.isDisabled()||this.readonly()||(this.selectedOption.set(null),this.value.set(``),this.onChange(``),this.onTouched(),this.changed.emit(``),this.cleared.emit(),this.closeOverlay(`clear`),this.resetActive(),this.inputRef()?.nativeElement.focus())}shouldOpen(){return this.filterTerm().length<this.minLength()?!1:this.loading()||this.filteredOptions().length>0||this.options().length>0}openPanel(){this.isDisabled()||this.readonly()||this.filterTerm().length<this.minLength()||(this.resetActive(),this.open.set(!0))}resetActive(){this.activeIndex.set(this.autoActiveFirstOption()?this.firstEnabledIndex():-1)}openOverlay(e,t){let n=null;n=this.overlayService.openTemplate({template:e,anchor:t,placement:this.placement(),matchAnchorWidth:!0,modal:!1,interactive:!0,lockScroll:!1,trapFocus:!1,focusOnOpen:!1,restoreFocus:!1,closeOnEscape:!0,closeOnOutsidePointer:!0,density:this.size()??void 0,onClose:()=>{this.overlayRef===n&&(this.overlayRef=null,this.open()&&this.open.set(!1),this.closed.emit())}}),this.overlayRef=n,this.opened.emit()}closeOverlay(e){this.overlayRef?.close(e)}firstEnabledIndex(){return this.filteredOptions().findIndex(e=>!e.disabled)}lastEnabledIndex(){let e=this.filteredOptions();for(let t=e.length-1;t>=0;--t)if(!e[t].disabled)return t;return-1}enabledIndexes(){return this.filteredOptions().map((e,t)=>e.disabled?-1:t).filter(e=>e>=0)}moveActive(e){let t=this.enabledIndexes();if(t.length===0)return;let n=t.indexOf(this.activeIndex()),r=((n>=0?n:e>0?-1:0)+e+t.length)%t.length;this.activeIndex.set(t[r])}focusBoundary(e){let t=e===`first`?this.firstEnabledIndex():this.lastEnabledIndex();t>=0&&this.activeIndex.set(t)}static ctorParameters=()=>[];static propDecorators={controlRef:[{type:m,args:[`controlEl`,{isSignal:!0}]}],inputRef:[{type:m,args:[`inputEl`,{isSignal:!0}]}],templateRef:[{type:m,args:[`overlayTemplate`,{isSignal:!0}]}],options:[{type:r,args:[{isSignal:!0,alias:`options`,required:!1}]}],value:[{type:r,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:o,args:[`valueChange`]}],open:[{type:r,args:[{isSignal:!0,alias:`open`,required:!1}]},{type:o,args:[`openChange`]}],label:[{type:r,args:[{isSignal:!0,alias:`label`,required:!1}]}],hint:[{type:r,args:[{isSignal:!0,alias:`hint`,required:!1}]}],error:[{type:r,args:[{isSignal:!0,alias:`error`,required:!1}]}],placeholder:[{type:r,args:[{isSignal:!0,alias:`placeholder`,required:!1}]}],size:[{type:r,args:[{isSignal:!0,alias:`size`,required:!1}]}],disabled:[{type:r,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:r,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:r,args:[{isSignal:!0,alias:`required`,required:!1}]}],invalid:[{type:r,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],clearable:[{type:r,args:[{isSignal:!0,alias:`clearable`,required:!1}]}],loading:[{type:r,args:[{isSignal:!0,alias:`loading`,required:!1}]}],loadingLabel:[{type:r,args:[{isSignal:!0,alias:`loadingLabel`,required:!1}]}],minLength:[{type:r,args:[{isSignal:!0,alias:`minLength`,required:!1}]}],noResultsText:[{type:r,args:[{isSignal:!0,alias:`noResultsText`,required:!1}]}],autoActiveFirstOption:[{type:r,args:[{isSignal:!0,alias:`autoActiveFirstOption`,required:!1}]}],prefixIcon:[{type:r,args:[{isSignal:!0,alias:`prefixIcon`,required:!1}]}],name:[{type:r,args:[{isSignal:!0,alias:`name`,required:!1}]}],id:[{type:r,args:[{isSignal:!0,alias:`id`,required:!1}]}],ariaLabel:[{type:r,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],placement:[{type:r,args:[{isSignal:!0,alias:`placement`,required:!1}]}],clearLabel:[{type:r,args:[{isSignal:!0,alias:`clearLabel`,required:!1}]}],changed:[{type:o,args:[`changed`]}],search:[{type:o,args:[`search`]}],optionSelected:[{type:o,args:[`optionSelected`]}],cleared:[{type:o,args:[`cleared`]}],opened:[{type:o,args:[`opened`]}],closed:[{type:o,args:[`closed`]}],focused:[{type:o,args:[`focused`]}],blurred:[{type:o,args:[`blurred`]}]}},A=l([a({selector:`ds-autocomplete`,imports:[b,S],providers:[{provide:w,useExisting:d(()=>A),multi:!0}],template:D,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[O]}),n(`design:paramtypes`,[])],A)})))()}var j,M,N,P,F,I;function init_autocomplete_stories(){return(init_autocomplete_stories=e((()=>{init_autocomplete$1(),j={title:`Forms/Autocomplete`,component:A,args:{label:`Assign reviewer`,placeholder:`Start typing a name`,value:``,prefixIcon:`search`,clearable:!0,disabled:!1,readonly:!1,required:!1,invalid:!1,loading:!1,minLength:1,size:`md`,options:[{value:`ada`,label:`Ada Lovelace`,description:`Engineering`},{value:`grace`,label:`Grace Hopper`,description:`Architecture`},{value:`linus`,label:`Linus Torvalds`,description:`Platform`},{value:`margaret`,label:`Margaret Hamilton`,description:`Systems`}]},argTypes:{size:{control:`select`,options:[`sm`,`md`,`lg`]},options:{control:`object`}}},M={},N={args:{value:`ada`}},P={args:{value:`unknown`,required:!0,error:`Choose an existing reviewer.`}},F={args:{loading:!0,value:`a`}},I=[`Default`,`WithValue`,`WithError`,`Loading`]})))()}init_autocomplete_stories();export{M as Default,F as Loading,P as WithError,N as WithValue,I as __namedExportsOrder,j as default};