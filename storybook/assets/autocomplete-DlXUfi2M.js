import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,At as n,Dn as r,F as i,It as a,J as o,L as s,Mn as c,N as l,Nt as u,P as d,St as f,U as p,X as m,j as h,kn as g,kt as _,x as v}from"./angular-platform-B6_R1CBT.js";import{n as y,t as b}from"./icon-CsMcCEUp.js";import{n as x,t as S}from"./spinner-BWgcTxPs.js";import{i as C,n as w}from"./forms-CK6riIpP.js";import{n as T,t as E}from"./overlay.service-BJKB3Tux.js";var D;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9hdXRvY29tcGxldGUvYXV0b2NvbXBsZXRlLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9hdXRvY29tcGxldGUvYXV0b2NvbXBsZXRlLmh0bWw=e((()=>{D=`<ds-autocomplete-field
    [inputId]="inputId()"
    [labelId]="labelId"
    [panelId]="panelId"
    [hintId]="hintId"
    [errorId]="errorId"
    [label]="label()"
    [hint]="hint()"
    [error]="error()"
    [placeholder]="placeholder()"
    [value]="value()"
    [displayText]="displayText()"
    [prefixIcon]="prefixIcon()"
    [name]="name()"
    [ariaLabel]="ariaLabel()"
    [clearLabel]="clearLabel()"
    [activeOptionId]="activeOptionId()"
    [open]="open()"
    [disabled]="isDisabled()"
    [readonly]="readonly()"
    [required]="required()"
    [invalid]="invalid()"
    [clearable]="clearable()"
    (valueChanged)="onValueChanged($event)"
    (navigate)="onNavigate($event)"
    (boundaryRequested)="onBoundary($event)"
    (enterPressed)="onEnter()"
    (tabPressed)="onTab()"
    (inputClicked)="onInputClicked()"
    (clearRequested)="clear()"
    (focused)="onFocus($event)"
    (blurred)="onBlur($event)"
/>

<ng-template #overlayTemplate>
    <ds-autocomplete-panel
        [options]="filteredOptions()"
        [value]="value()"
        [activeIndex]="activeIndex()"
        [panelId]="panelId"
        [labelledBy]="label() ? labelId : null"
        [ariaLabel]="label() ? null : (ariaLabel() ?? 'Suggestions')"
        [loading]="loading()"
        [loadingLabel]="loadingLabel()"
        [noResultsText]="noResultsText()"
        [optionId]="optionId"
        (optionSelected)="selectOption($event)"
        (optionHovered)="onOptionHovered($event)"
    />
</ng-template>
`})))()}var O;function init_autocomplete(){return(init_autocomplete=e((()=>{O=`:host{font-family:var(--ds-font-family);display:block}`})))()}var k;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9hdXRvY29tcGxldGUvY29tcG9uZW50L2F1dG9jb21wbGV0ZS1maWVsZC9hdXRvY29tcGxldGUtZmllbGQuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9hdXRvY29tcGxldGUvY29tcG9uZW50L2F1dG9jb21wbGV0ZS1maWVsZC9hdXRvY29tcGxldGUtZmllbGQuaHRtbA=e((()=>{k=`<div class="ds-autocomplete" [class.ds-autocomplete--invalid]="isInvalid()">
    @if (label()) {
        <label class="ds-autocomplete__label" [id]="labelId()" [for]="inputId()">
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
        [class.ds-autocomplete__control--disabled]="disabled()"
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
            [attr.aria-controls]="open() ? panelId() : null"
            [attr.aria-activedescendant]="activeOptionId()"
            [attr.aria-labelledby]="label() ? labelId() : null"
            [attr.aria-label]="label() ? null : (ariaLabel() ?? null)"
            [attr.aria-invalid]="isInvalid() ? 'true' : null"
            [attr.aria-required]="required() ? 'true' : null"
            [attr.aria-readonly]="readonly() ? 'true' : null"
            [attr.aria-describedby]="describedBy()"
            [disabled]="disabled()"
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
        <p
            class="ds-autocomplete__message ds-autocomplete__message--error"
            [id]="errorId()"
        >
            {{ error() }}
        </p>
    } @else if (hint()) {
        <p class="ds-autocomplete__message" [id]="hintId()">{{ hint() }}</p>
    }
</div>
`})))()}var A;function init_autocomplete_field(){return(init_autocomplete_field=e((()=>{A=`:host{font-family:var(--ds-font-family);display:block}.ds-autocomplete{gap:var(--ds-space-1);flex-direction:column;min-width:0;display:flex}.ds-autocomplete__label{align-items:center;gap:var(--ds-space-1);color:var(--ds-color-text);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);display:inline-flex}.ds-autocomplete__required{color:var(--ds-color-danger)}.ds-autocomplete__control{box-sizing:border-box;align-items:center;gap:var(--ds-space-2);min-height:var(--ds-control-height);display:flex}@media (pointer:coarse){.ds-autocomplete__control{min-height:var(--ds-touch-target-min)}}.ds-autocomplete__control{padding:0 var(--ds-control-padding-x);border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-md);background:var(--ds-color-surface);color:var(--ds-color-text);transition:border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), box-shadow var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}.ds-autocomplete__control:focus-within,.ds-autocomplete__control--open{border-color:var(--ds-color-primary);box-shadow:var(--ds-shadow-focus)}.ds-autocomplete--invalid .ds-autocomplete__control{border-color:var(--ds-color-danger)}.ds-autocomplete--invalid .ds-autocomplete__control:focus-within,.ds-autocomplete--invalid .ds-autocomplete__control--open{border-color:var(--ds-color-danger);box-shadow:0 0 0 3px color-mix(in srgb, var(--ds-color-danger) 20%, transparent)}.ds-autocomplete__control--disabled{opacity:.55}.ds-autocomplete__input{box-sizing:border-box;min-width:0;height:calc(var(--ds-control-height) - 2px);flex:1}@media (pointer:coarse){.ds-autocomplete__input{min-height:var(--ds-touch-target-min)}}.ds-autocomplete__input{color:var(--ds-color-text);font-family:inherit;font-size:var(--ds-font-size-md);background:0 0;border:none;outline:none;padding:0;line-height:1.2}@media (pointer:coarse){.ds-autocomplete__input{font-size:var(--ds-form-font-size-min)}}@media (width<=520px){.ds-autocomplete__input{font-size:var(--ds-form-font-size-min)}}.ds-autocomplete__input::placeholder{color:var(--ds-color-text-subtle);opacity:1}.ds-autocomplete__input:disabled{cursor:not-allowed;color:var(--ds-color-text-subtle);-webkit-text-fill-color:var(--ds-color-text-subtle);opacity:1}.ds-autocomplete__icon,.ds-autocomplete__chevron{color:var(--ds-color-text-subtle);flex:none}.ds-autocomplete__chevron{transition:transform var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}.ds-autocomplete__clear{box-sizing:border-box;width:calc(var(--ds-control-height) - 2px);height:calc(var(--ds-control-height) - 2px);justify-content:center;align-items:center;display:inline-flex}@media (pointer:coarse){.ds-autocomplete__clear{min-width:var(--ds-touch-target-min);min-height:var(--ds-touch-target-min)}}.ds-autocomplete__clear{border-radius:var(--ds-radius-full);color:var(--ds-color-text-muted);cursor:pointer;background:0 0;border:none;flex:none;padding:0}@media (hover:hover){.ds-autocomplete__clear:hover{background:var(--ds-color-surface-sunken);color:var(--ds-color-text)}}.ds-autocomplete__clear:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:1px}.ds-autocomplete__message{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0}.ds-autocomplete__message--error{color:var(--ds-color-danger)}`})))()}var j;function init_autocomplete_field$1(){return(init_autocomplete_field$1=e((()=>{c(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9hdXRvY29tcGxldGUvY29tcG9uZW50L2F1dG9jb21wbGV0ZS1maWVsZC9hdXRvY29tcGxldGUtZmllbGQuaHRtbA(),init_autocomplete_field(),t(),y(),j=class DsAutocompleteField{controlRef=i(`controlEl`);inputRef=i(`inputEl`);inputId=h.required();labelId=h.required();panelId=h.required();hintId=h.required();errorId=h.required();label=h(void 0);hint=h(void 0);error=h(void 0);placeholder=h(void 0);value=h.required();displayText=h.required();prefixIcon=h(void 0);name=h(void 0);ariaLabel=h(void 0);clearLabel=h(`Clear input`);activeOptionId=h(null);open=h(!1);disabled=h(!1);readonly=h(!1);required=h(!1);invalid=h(!1);clearable=h(!1);valueChanged=d();navigate=d();boundaryRequested=d();enterPressed=d();tabPressed=d();inputClicked=d();clearRequested=d();focused=d();blurred=d();isInvalid=s(()=>!!this.error()||this.invalid());describedBy=s(()=>this.error()?this.errorId():this.hint()?this.hintId():null);showClear=s(()=>this.clearable()&&this.value().length>0&&!this.disabled()&&!this.readonly());constructor(){_(()=>{let e=this.inputRef()?.nativeElement,t=this.displayText();e&&e.value!==t&&(e.value=t)})}controlElement(){return this.controlRef()?.nativeElement??null}focusInput(){this.inputRef()?.nativeElement.focus()}onInput(e){let t=e.target;this.disabled()||this.readonly()?t.value=this.displayText():this.valueChanged.emit(t.value)}onFocus(e){this.focused.emit(e)}onBlur(e){this.blurred.emit(e)}onInputClick(){!this.disabled()&&!this.readonly()&&this.inputClicked.emit()}clear(e){e.stopPropagation(),this.disabled()||this.readonly()||this.clearRequested.emit()}onKeydown(e){if(!this.disabled())switch(e.key){case`ArrowDown`:e.preventDefault(),this.navigate.emit(1);return;case`ArrowUp`:e.preventDefault(),this.navigate.emit(-1);return;case`Home`:this.open()&&(e.preventDefault(),this.boundaryRequested.emit(`first`));return;case`End`:this.open()&&(e.preventDefault(),this.boundaryRequested.emit(`last`));return;case`Enter`:this.open()&&this.activeOptionId()&&(e.preventDefault(),this.enterPressed.emit());return;case`Tab`:this.open()&&this.tabPressed.emit();return;default:return}}static ctorParameters=()=>[];static propDecorators={controlRef:[{type:v,args:[`controlEl`,{isSignal:!0}]}],inputRef:[{type:v,args:[`inputEl`,{isSignal:!0}]}],inputId:[{type:o,args:[{isSignal:!0,alias:`inputId`,required:!0}]}],labelId:[{type:o,args:[{isSignal:!0,alias:`labelId`,required:!0}]}],panelId:[{type:o,args:[{isSignal:!0,alias:`panelId`,required:!0}]}],hintId:[{type:o,args:[{isSignal:!0,alias:`hintId`,required:!0}]}],errorId:[{type:o,args:[{isSignal:!0,alias:`errorId`,required:!0}]}],label:[{type:o,args:[{isSignal:!0,alias:`label`,required:!1}]}],hint:[{type:o,args:[{isSignal:!0,alias:`hint`,required:!1}]}],error:[{type:o,args:[{isSignal:!0,alias:`error`,required:!1}]}],placeholder:[{type:o,args:[{isSignal:!0,alias:`placeholder`,required:!1}]}],value:[{type:o,args:[{isSignal:!0,alias:`value`,required:!0}]}],displayText:[{type:o,args:[{isSignal:!0,alias:`displayText`,required:!0}]}],prefixIcon:[{type:o,args:[{isSignal:!0,alias:`prefixIcon`,required:!1}]}],name:[{type:o,args:[{isSignal:!0,alias:`name`,required:!1}]}],ariaLabel:[{type:o,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],clearLabel:[{type:o,args:[{isSignal:!0,alias:`clearLabel`,required:!1}]}],activeOptionId:[{type:o,args:[{isSignal:!0,alias:`activeOptionId`,required:!1}]}],open:[{type:o,args:[{isSignal:!0,alias:`open`,required:!1}]}],disabled:[{type:o,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:o,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:o,args:[{isSignal:!0,alias:`required`,required:!1}]}],invalid:[{type:o,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],clearable:[{type:o,args:[{isSignal:!0,alias:`clearable`,required:!1}]}],valueChanged:[{type:m,args:[`valueChanged`]}],navigate:[{type:m,args:[`navigate`]}],boundaryRequested:[{type:m,args:[`boundaryRequested`]}],enterPressed:[{type:m,args:[`enterPressed`]}],tabPressed:[{type:m,args:[`tabPressed`]}],inputClicked:[{type:m,args:[`inputClicked`]}],clearRequested:[{type:m,args:[`clearRequested`]}],focused:[{type:m,args:[`focused`]}],blurred:[{type:m,args:[`blurred`]}]}},j=r([p({selector:`ds-autocomplete-field`,imports:[b],template:k,styles:[A]}),g(`design:paramtypes`,[])],j)})))()}var M;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9hdXRvY29tcGxldGUvY29tcG9uZW50L2F1dG9jb21wbGV0ZS1wYW5lbC9hdXRvY29tcGxldGUtcGFuZWwuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9hdXRvY29tcGxldGUvY29tcG9uZW50L2F1dG9jb21wbGV0ZS1wYW5lbC9hdXRvY29tcGxldGUtcGFuZWwuaHRtbA=e((()=>{M=`<div
    class="ds-autocomplete__panel"
    role="listbox"
    [id]="panelId()"
    [attr.aria-label]="ariaLabel()"
    [attr.aria-labelledby]="labelledBy()"
>
    @if (loading()) {
        <div class="ds-autocomplete__status">
            <ds-spinner size="sm" [label]="loadingLabel()" />
            <span>{{ loadingLabel() }}</span>
        </div>
    } @else if (options().length === 0) {
        <div class="ds-autocomplete__status ds-autocomplete__status--empty">
            {{ noResultsText() }}
        </div>
    } @else {
        @for (option of options(); track option.value; let i = $index) {
            <div
                class="ds-autocomplete__option"
                role="option"
                [id]="optionId()(i)"
                [attr.aria-selected]="value() === option.value"
                [attr.aria-disabled]="option.disabled ? 'true' : null"
                [class.ds-autocomplete__option--active]="i === activeIndex()"
                [class.ds-autocomplete__option--selected]="value() === option.value"
                [class.ds-autocomplete__option--disabled]="option.disabled"
                (click)="onOptionClick(option)"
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
`})))()}var N;function init_autocomplete_panel(){return(init_autocomplete_panel=e((()=>{N=`:host{display:block}.ds-autocomplete__panel{box-sizing:border-box;min-width:100%;max-width:calc(100vw - var(--ds-space-5) * 2);max-height:min(var(--ds-size-base) * 12, 100vh - var(--ds-space-5) * 2);flex-direction:column;gap:1px;display:flex}@supports (height:100dvh){.ds-autocomplete__panel{max-height:min(var(--ds-size-base) * 12, 100dvh - var(--ds-space-5) * 2)}}.ds-autocomplete__panel{padding:var(--ds-space-1);border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface-raised);color:var(--ds-color-text);box-shadow:var(--ds-shadow-md);font-family:var(--ds-font-family);animation:ds-autocomplete-panel-in var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);overflow:auto}@keyframes ds-autocomplete-panel-in{0%{opacity:0;transform:translateY(-2px)}to{opacity:1;transform:translateY(0)}}@media (prefers-reduced-motion:reduce){.ds-autocomplete__panel{animation:none}}.ds-autocomplete__status{justify-content:center;align-items:center;gap:var(--ds-space-2);padding:var(--ds-space-3);color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);flex:none;display:flex}.ds-autocomplete__option{box-sizing:border-box;align-items:center;gap:var(--ds-space-3);min-height:var(--ds-control-height);flex:none;display:flex}@media (pointer:coarse){.ds-autocomplete__option{min-height:var(--ds-touch-target-min)}}.ds-autocomplete__option{padding:var(--ds-control-padding-y) var(--ds-space-3);border-radius:var(--ds-radius-md);cursor:pointer;font-size:var(--ds-font-size-md);transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}.ds-autocomplete__option--active{background:var(--ds-color-surface-sunken)}.ds-autocomplete__option--disabled{opacity:.5;cursor:not-allowed}.ds-autocomplete__option-icon{color:var(--ds-color-text-muted);flex:none}.ds-autocomplete__option-text{flex-direction:column;flex:1;gap:1px;min-width:0;display:flex}.ds-autocomplete__option-label{font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight)}.ds-autocomplete__option--selected .ds-autocomplete__option-label{color:var(--ds-color-primary);font-weight:var(--ds-font-weight-semibold)}.ds-autocomplete__option-description{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal)}.ds-autocomplete__option-check{color:var(--ds-color-primary);flex:none}`})))()}var P;function init_autocomplete_panel$1(){return(init_autocomplete_panel$1=e((()=>{c(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9hdXRvY29tcGxldGUvY29tcG9uZW50L2F1dG9jb21wbGV0ZS1wYW5lbC9hdXRvY29tcGxldGUtcGFuZWwuaHRtbA(),init_autocomplete_panel(),t(),y(),x(),P=class DsAutocompletePanel{options=h.required();value=h.required();activeIndex=h.required();panelId=h.required();labelledBy=h(null);ariaLabel=h(null);loading=h(!1);loadingLabel=h(`Loading suggestions`);noResultsText=h(`No matches`);optionId=h.required();optionSelected=d();optionHovered=d();onOptionClick(e){e.disabled||this.optionSelected.emit(e)}onOptionPointerEnter(e,t){t.disabled||this.optionHovered.emit(e)}static propDecorators={options:[{type:o,args:[{isSignal:!0,alias:`options`,required:!0}]}],value:[{type:o,args:[{isSignal:!0,alias:`value`,required:!0}]}],activeIndex:[{type:o,args:[{isSignal:!0,alias:`activeIndex`,required:!0}]}],panelId:[{type:o,args:[{isSignal:!0,alias:`panelId`,required:!0}]}],labelledBy:[{type:o,args:[{isSignal:!0,alias:`labelledBy`,required:!1}]}],ariaLabel:[{type:o,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],loading:[{type:o,args:[{isSignal:!0,alias:`loading`,required:!1}]}],loadingLabel:[{type:o,args:[{isSignal:!0,alias:`loadingLabel`,required:!1}]}],noResultsText:[{type:o,args:[{isSignal:!0,alias:`noResultsText`,required:!1}]}],optionId:[{type:o,args:[{isSignal:!0,alias:`optionId`,required:!0}]}],optionSelected:[{type:m,args:[`optionSelected`]}],optionHovered:[{type:m,args:[`optionHovered`]}]}},P=r([p({selector:`ds-autocomplete-panel`,imports:[b,S],template:M,styles:[N]})],P)})))()}var DsAutocompleteOverlay;function init_autocomplete_overlay(){return(init_autocomplete_overlay=e((()=>{DsAutocompleteOverlay=class{overlayService;ref=null;constructor(e){this.overlayService=e}get active(){return this.ref!==null}open(e,t,n){if(this.ref)return!1;let r=null;return r=this.overlayService.openTemplate({template:e,anchor:t,placement:n.placement,matchAnchorWidth:!0,modal:!1,interactive:!0,lockScroll:!1,trapFocus:!1,focusOnOpen:!1,restoreFocus:!1,closeOnEscape:!0,closeOnOutsidePointer:!0,density:n.size,onClose:()=>{this.ref===r&&(this.ref=null,n.onClosed())}}),this.ref=r,!0}close(e){this.ref?.close(e)}destroy(){this.ref?.close(`programmatic`),this.ref=null}}})))()}function autocompleteFilterTerm(e,t){return t&&t.value===e?``:e.trim().toLowerCase()}function filterAutocompleteOptions(e,t){return t?e.filter(e=>e.label.toLowerCase().includes(t)||e.value.toLowerCase().includes(t)):e}function shouldShowAutocompletePanel(e){return e.termLength<e.minLength?!1:e.loading||e.visibleCount>0||e.totalCount>0}function firstEnabledOptionIndex(e){return e.findIndex(e=>!e.disabled)}function lastEnabledOptionIndex(e){for(let t=e.length-1;t>=0;--t)if(!e[t].disabled)return t;return-1}function boundaryOptionIndex(e,t){return t===`first`?firstEnabledOptionIndex(e):lastEnabledOptionIndex(e)}function initialActiveIndex(e,t){return t?firstEnabledOptionIndex(e):-1}function enabledOptionIndexes(e){return e.map((e,t)=>e.disabled?-1:t).filter(e=>e>=0)}function nextActiveIndex(e,t,n){let r=enabledOptionIndexes(e);if(r.length===0)return t;let i=r.indexOf(t);return r[((i>=0?i:n>0?-1:0)+n+r.length)%r.length]}function init_autocomplete_utils(){return(init_autocomplete_utils=e((()=>{})))()}var F,I;function init_autocomplete$1(){return(init_autocomplete$1=e((()=>{c(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9hdXRvY29tcGxldGUvYXV0b2NvbXBsZXRlLmh0bWw(),init_autocomplete(),t(),C(),T(),init_autocomplete_field$1(),init_autocomplete_panel$1(),init_autocomplete_overlay(),init_autocomplete_utils(),F=0,I=class DsAutocomplete{overlay;fallbackId=`ds-autocomplete-${++F}`;fieldRef=i(j);templateRef=i(`overlayTemplate`);formDisabled=a(!1);selectedOption=a(null);onChange=()=>void 0;onTouched=()=>void 0;options=h([]);value=l(``);open=l(!1);label=h(void 0);hint=h(void 0);error=h(void 0);placeholder=h(void 0);size=h(void 0);disabled=h(!1);readonly=h(!1);required=h(!1);invalid=h(!1);clearable=h(!1);loading=h(!1);loadingLabel=h(`Loading suggestions`);minLength=h(0);noResultsText=h(`No matches`);autoActiveFirstOption=h(!0);prefixIcon=h(void 0);name=h(void 0);id=h(void 0);ariaLabel=h(void 0);placement=h(`bottom-start`);clearLabel=h(`Clear input`);changed=d();search=d();optionSelected=d();cleared=d();opened=d();closed=d();focused=d();blurred=d();activeIndex=a(-1);inputId=s(()=>this.id()??`${this.fallbackId}-input`);labelId=`${this.fallbackId}-label`;panelId=`${this.fallbackId}-panel`;hintId=`${this.fallbackId}-hint`;errorId=`${this.fallbackId}-error`;isDisabled=s(()=>this.disabled()||this.formDisabled());displayText=s(()=>this.selectedOption()?.label??this.value());filterTerm=s(()=>autocompleteFilterTerm(this.value(),this.selectedOption()));filteredOptions=s(()=>filterAutocompleteOptions(this.options(),this.filterTerm()));optionId=e=>`${this.fallbackId}-option-${e}`;activeOptionId=s(()=>{let e=this.activeIndex();return this.open()&&e>=0?this.optionId(e):null});constructor(){this.overlay=new DsAutocompleteOverlay(u(E)),_(()=>{let e=this.open(),t=this.templateRef(),n=this.fieldRef()?.controlElement()??null;e&&t&&n&&!this.overlay.active?this.overlay.open(t,n,{placement:this.placement(),size:this.size()??void 0,onClosed:()=>{this.open()&&this.open.set(!1),this.closed.emit()}})&&this.opened.emit():e||this.overlay.close(`programmatic`)}),u(f).onDestroy(()=>this.overlay.destroy())}writeValue(e){let t=e??``;this.value.set(t),this.selectedOption.set(this.options().find(e=>e.value===t)??null)}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}onValueChanged(e){this.selectedOption.set(null),this.value.set(e),this.onChange(e),this.changed.emit(e),this.search.emit(e),this.resetActive(),this.shouldOpen()?this.open()||this.openPanel():this.open()&&this.overlay.close(`input`)}onFocus(e){this.focused.emit(e),!this.isDisabled()&&!this.readonly()&&this.shouldOpen()&&this.openPanel()}onBlur(e){this.onTouched(),this.blurred.emit(e)}onInputClicked(){!this.open()&&this.shouldOpen()&&this.openPanel()}onNavigate(e){this.open()?this.activeIndex.set(nextActiveIndex(this.filteredOptions(),this.activeIndex(),e)):this.openPanel()}onBoundary(e){let t=boundaryOptionIndex(this.filteredOptions(),e);t>=0&&this.activeIndex.set(t)}onEnter(){let e=this.filteredOptions()[this.activeIndex()];e&&this.selectOption(e)}onTab(){this.overlay.close(`blur`)}onOptionHovered(e){this.activeIndex.set(e)}selectOption(e){e.disabled||this.isDisabled()||this.readonly()||(this.selectedOption.set(e),this.value.set(e.value),this.onChange(e.value),this.onTouched(),this.changed.emit(e.value),this.optionSelected.emit(e),this.overlay.close(`select`),this.fieldRef()?.focusInput())}clear(){this.isDisabled()||this.readonly()||(this.selectedOption.set(null),this.value.set(``),this.onChange(``),this.onTouched(),this.changed.emit(``),this.cleared.emit(),this.overlay.close(`clear`),this.resetActive(),this.fieldRef()?.focusInput())}shouldOpen(){return shouldShowAutocompletePanel({termLength:this.filterTerm().length,minLength:this.minLength(),loading:this.loading(),visibleCount:this.filteredOptions().length,totalCount:this.options().length})}openPanel(){this.isDisabled()||this.readonly()||this.filterTerm().length<this.minLength()||(this.resetActive(),this.open.set(!0))}resetActive(){let e=this.filteredOptions();this.activeIndex.set(initialActiveIndex(e,this.autoActiveFirstOption()))}static ctorParameters=()=>[];static propDecorators={fieldRef:[{type:v,args:[j,{isSignal:!0}]}],templateRef:[{type:v,args:[`overlayTemplate`,{isSignal:!0}]}],options:[{type:o,args:[{isSignal:!0,alias:`options`,required:!1}]}],value:[{type:o,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:m,args:[`valueChange`]}],open:[{type:o,args:[{isSignal:!0,alias:`open`,required:!1}]},{type:m,args:[`openChange`]}],label:[{type:o,args:[{isSignal:!0,alias:`label`,required:!1}]}],hint:[{type:o,args:[{isSignal:!0,alias:`hint`,required:!1}]}],error:[{type:o,args:[{isSignal:!0,alias:`error`,required:!1}]}],placeholder:[{type:o,args:[{isSignal:!0,alias:`placeholder`,required:!1}]}],size:[{type:o,args:[{isSignal:!0,alias:`size`,required:!1}]}],disabled:[{type:o,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:o,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:o,args:[{isSignal:!0,alias:`required`,required:!1}]}],invalid:[{type:o,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],clearable:[{type:o,args:[{isSignal:!0,alias:`clearable`,required:!1}]}],loading:[{type:o,args:[{isSignal:!0,alias:`loading`,required:!1}]}],loadingLabel:[{type:o,args:[{isSignal:!0,alias:`loadingLabel`,required:!1}]}],minLength:[{type:o,args:[{isSignal:!0,alias:`minLength`,required:!1}]}],noResultsText:[{type:o,args:[{isSignal:!0,alias:`noResultsText`,required:!1}]}],autoActiveFirstOption:[{type:o,args:[{isSignal:!0,alias:`autoActiveFirstOption`,required:!1}]}],prefixIcon:[{type:o,args:[{isSignal:!0,alias:`prefixIcon`,required:!1}]}],name:[{type:o,args:[{isSignal:!0,alias:`name`,required:!1}]}],id:[{type:o,args:[{isSignal:!0,alias:`id`,required:!1}]}],ariaLabel:[{type:o,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],placement:[{type:o,args:[{isSignal:!0,alias:`placement`,required:!1}]}],clearLabel:[{type:o,args:[{isSignal:!0,alias:`clearLabel`,required:!1}]}],changed:[{type:m,args:[`changed`]}],search:[{type:m,args:[`search`]}],optionSelected:[{type:m,args:[`optionSelected`]}],cleared:[{type:m,args:[`cleared`]}],opened:[{type:m,args:[`opened`]}],closed:[{type:m,args:[`closed`]}],focused:[{type:m,args:[`focused`]}],blurred:[{type:m,args:[`blurred`]}]}},I=r([p({selector:`ds-autocomplete`,imports:[j,P],providers:[{provide:w,useExisting:n(()=>I),multi:!0}],template:D,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[O]}),g(`design:paramtypes`,[])],I)})))()}export{init_autocomplete$1 as n,I as t};