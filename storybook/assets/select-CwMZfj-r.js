import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{C as t,F as n,Ft as r,G as i,I as a,L as o,M as s,Mt as c,N as l,Pn as u,Q as d,Rt as f,X as p,jn as m,jt as h,kn as g,q as _,wt as v,z as y}from"./angular-platform-BXBICozA.js";import{n as b,t as x}from"./icon-CqtTqNL5.js";import{i as S,n as C}from"./forms-DAuxG5vR.js";import{n as w,t as T}from"./overlay.service-CzkPoN8j.js";var E;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9zZWxlY3Qvc2VsZWN0Lmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9zZWxlY3Qvc2VsZWN0Lmh0bWw=e((()=>{E=`<div class="ds-select">
    @if (label()) {
    <label class="ds-select__label" [id]="labelId" [for]="inputId()">
        {{ label() }} @if (required()) {
        <span class="ds-select__required" aria-hidden="true">*</span>
        }
    </label>
    }

    <ds-select-trigger
        [inputId]="inputId()"
        [name]="name()"
        [open]="open()"
        [disabled]="isDisabled()"
        [invalid]="isInvalid()"
        [readonly]="readonly()"
        [required]="required()"
        [hasValue]="selection().hasValue"
        [displayText]="selection().displayText"
        [selectedIcon]="selection().icon"
        [labelledBy]="label() ? labelId : null"
        [ariaLabel]="label() ? null : (ariaLabel() ?? null)"
        [panelId]="panelId"
        [activeOptionId]="activeOptionId()"
        [describedBy]="error() ? errorId : hint() ? hintId : null"
        [showClear]="selection().showClear"
        [clearLabel]="clearLabel()"
        (triggerClicked)="onTriggerClick()"
        (triggerKeydown)="onTriggerKeydown($event)"
        (focused)="onFocus($event)"
        (blurred)="onBlur($event)"
        (clearRequested)="clear()"
    />

    @if (error()) {
    <p class="ds-select__message ds-select__message--error" [id]="errorId">
        {{ error() }}
    </p>
    } @else if (hint()) {
    <p class="ds-select__message" [id]="hintId">{{ hint() }}</p>
    }
</div>

<ng-template #overlayTemplate>
    <ds-select-panel
        [panelId]="panelId"
        [optionIdPrefix]="optionIdPrefix"
        [labelledBy]="label() ? labelId : null"
        [ariaLabel]="label() ? null : (ariaLabel() ?? 'Options')"
        [multiple]="multiple()"
        [options]="options()"
        [selectedValues]="selection().values"
        [activeIndex]="activeIndex()"
        [emptyText]="emptyText()"
        (optionSelected)="selectOption($event)"
        (optionHovered)="onOptionHover($event)"
    />
</ng-template>
`})))()}var D;function init_select(){return(init_select=e((()=>{D=`:host{font-family:var(--ds-font-family);display:block}.ds-select{gap:var(--ds-space-1);flex-direction:column;min-width:0;display:flex}.ds-select__label{align-items:center;gap:var(--ds-space-1);color:var(--ds-color-text);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);display:inline-flex}.ds-select__required{color:var(--ds-color-danger)}.ds-select__message{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0}.ds-select__message--error{color:var(--ds-color-danger)}`})))()}var O;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9zZWxlY3QvY29tcG9uZW50cy9zZWxlY3QtcGFuZWwvc2VsZWN0LXBhbmVsLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9zZWxlY3QvY29tcG9uZW50cy9zZWxlY3QtcGFuZWwvc2VsZWN0LXBhbmVsLmh0bWw=e((()=>{O=`<div
    class="ds-select__panel"
    role="listbox"
    [id]="panelId()"
    [attr.aria-label]="ariaLabel()"
    [attr.aria-labelledby]="labelledBy()"
    [attr.aria-multiselectable]="multiple() ? 'true' : null"
>
    @if (options().length === 0) {
    <div class="ds-select__empty">{{ emptyText() }}</div>
    } @for (option of options(); track option.value; let i = $index) {
    <div
        class="ds-select__option"
        role="option"
        [id]="optionId(i)"
        [attr.aria-selected]="isSelected(option.value)"
        [attr.aria-disabled]="option.disabled ? 'true' : null"
        [class.ds-select__option--active]="i === activeIndex()"
        [class.ds-select__option--selected]="isSelected(option.value)"
        [class.ds-select__option--disabled]="option.disabled"
        (click)="onOptionClick(option)"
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
        <ds-icon class="ds-select__option-check" name="check" size="sm" />
        }
    </div>
    }
</div>
`})))()}var k;function init_select_panel(){return(init_select_panel=e((()=>{k=`:host{display:block}.ds-select__panel{box-sizing:border-box;min-width:100%;max-width:calc(100vw - var(--ds-space-5) * 2);max-height:min(var(--ds-size-base) * 12, 100vh - var(--ds-space-5) * 2);flex-direction:column;gap:1px;display:flex}@supports (height:100dvh){.ds-select__panel{max-height:min(var(--ds-size-base) * 12, 100dvh - var(--ds-space-5) * 2)}}.ds-select__panel{padding:var(--ds-space-1);border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface-raised);color:var(--ds-color-text);box-shadow:var(--ds-shadow-md);font-family:var(--ds-font-family);animation:ds-select-panel-in var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);overflow:auto}@keyframes ds-select-panel-in{0%{opacity:0;transform:translateY(-2px)}to{opacity:1;transform:translateY(0)}}@media (prefers-reduced-motion:reduce){.ds-select__panel{animation:none}}.ds-select__empty{padding:var(--ds-space-3);color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-sm);text-align:center;flex:none}.ds-select__option{box-sizing:border-box;align-items:center;gap:var(--ds-space-3);min-height:var(--ds-control-height);flex:none;display:flex}@media (pointer:coarse){.ds-select__option{min-height:var(--ds-touch-target-min)}}.ds-select__option{padding:var(--ds-control-padding-y) var(--ds-space-3);border-radius:var(--ds-radius-md);cursor:pointer;font-size:var(--ds-font-size-md);transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}.ds-select__option--active{background:var(--ds-color-surface-sunken)}.ds-select__option--disabled{opacity:.5;cursor:not-allowed}.ds-select__option-icon{color:var(--ds-color-text-muted);flex:none}.ds-select__option-text{flex-direction:column;flex:1;gap:1px;min-width:0;display:flex}.ds-select__option-label{font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight)}.ds-select__option--selected .ds-select__option-label{color:var(--ds-color-primary);font-weight:var(--ds-font-weight-semibold)}.ds-select__option-description{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal)}.ds-select__option-check{color:var(--ds-color-primary);flex:none}`})))()}function normalizeSelectValue(e){return Array.isArray(e)?[...e]:typeof e==`string`?e:null}function selectedSelectValues(e){return Array.isArray(e)?e:typeof e==`string`&&e.length>0?[e]:[]}function selectedSelectOptions(e,t){return e.filter(e=>t.includes(e.value))}function selectDisplayText(e,t){return e.length===0?t:e.map(e=>e.label).join(`, `)}function selectSelectedIcon(e){return e.length===1?e[0].icon:void 0}function selectOptionId(e,t){return`${e}-option-${t}`}function firstEnabledIndex(e){return e.findIndex(e=>!e.disabled)}function lastEnabledIndex(e){for(let t=e.length-1;t>=0;--t)if(!e[t].disabled)return t;return-1}function initialActiveIndex(e,t){let n=e.findIndex(e=>!e.disabled&&t.includes(e.value));return n>=0?n:firstEnabledIndex(e)}function boundaryActiveIndex(e,t){return t===`first`?firstEnabledIndex(e):lastEnabledIndex(e)}function resolveSelectKeyAction(e,t){switch(e.key){case`ArrowDown`:return t?{type:`move`,delta:1}:{type:`open`};case`ArrowUp`:return t?{type:`move`,delta:-1}:{type:`open`};case`Home`:return t?{type:`boundary`,boundary:`first`}:null;case`End`:return t?{type:`boundary`,boundary:`last`}:null;case`Enter`:case` `:return t?{type:`select`}:{type:`open`};case`Tab`:return t?{type:`close`}:null;default:return e.key.length===1&&!e.ctrlKey&&!e.metaKey&&!e.altKey?{type:`typeahead`,character:e.key}:null}}function runSelectKeyAction(e,t){switch(e.type){case`open`:t.open();return;case`close`:t.close();return;case`move`:t.move(e.delta);return;case`boundary`:t.boundary(e.boundary);return;case`select`:t.select();return;case`typeahead`:t.typeahead(e.character);return}}function moveActiveIndex(e,t,n){let r=e.map((e,t)=>e.disabled?-1:t).filter(e=>e>=0);if(r.length===0)return t;let i=r.indexOf(t);return r[((i>=0?i:n>0?-1:0)+n+r.length)%r.length]}function typeaheadMatchIndex(e,t,n){let r=n>=0?n+1:0,i=[...e.slice(r),...e.slice(0,r)].find(e=>!e.disabled&&e.label.toLowerCase().startsWith(t));return i?e.indexOf(i):-1}function nextSelectionValue(e,t,n){if(!n)return t.value;let r=[...selectedSelectValues(e)],i=r.indexOf(t.value);return i>=0?r.splice(i,1):r.push(t.value),r}function clearedSelectionValue(e){return e?[]:null}function init_select_utils(){return(init_select_utils=e((()=>{})))()}var A;function init_select_panel$1(){return(init_select_panel$1=e((()=>{u(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9zZWxlY3QvY29tcG9uZW50cy9zZWxlY3QtcGFuZWwvc2VsZWN0LXBhbmVsLmh0bWw(),init_select_panel(),s(),b(),init_select_utils(),A=class DsSelectPanel{panelId=l.required();optionIdPrefix=l.required();labelledBy=l(null);ariaLabel=l(null);multiple=l(!1);options=l.required();selectedValues=l.required();activeIndex=l.required();emptyText=l.required();optionSelected=a();optionHovered=a();optionId(e){return selectOptionId(this.optionIdPrefix(),e)}isSelected(e){return this.selectedValues().includes(e)}onOptionClick(e){e.disabled||this.optionSelected.emit(e)}onOptionPointerEnter(e,t){t.disabled||this.optionHovered.emit(e)}static propDecorators={panelId:[{type:p,args:[{isSignal:!0,alias:`panelId`,required:!0}]}],optionIdPrefix:[{type:p,args:[{isSignal:!0,alias:`optionIdPrefix`,required:!0}]}],labelledBy:[{type:p,args:[{isSignal:!0,alias:`labelledBy`,required:!1}]}],ariaLabel:[{type:p,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],multiple:[{type:p,args:[{isSignal:!0,alias:`multiple`,required:!1}]}],options:[{type:p,args:[{isSignal:!0,alias:`options`,required:!0}]}],selectedValues:[{type:p,args:[{isSignal:!0,alias:`selectedValues`,required:!0}]}],activeIndex:[{type:p,args:[{isSignal:!0,alias:`activeIndex`,required:!0}]}],emptyText:[{type:p,args:[{isSignal:!0,alias:`emptyText`,required:!0}]}],optionSelected:[{type:d,args:[`optionSelected`]}],optionHovered:[{type:d,args:[`optionHovered`]}]}},A=g([i({selector:`ds-select-panel`,imports:[x],template:O,styles:[k]})],A)})))()}var j;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9zZWxlY3QvY29tcG9uZW50cy9zZWxlY3QtdHJpZ2dlci9zZWxlY3QtdHJpZ2dlci5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9zZWxlY3QvY29tcG9uZW50cy9zZWxlY3QtdHJpZ2dlci9zZWxlY3QtdHJpZ2dlci5odG1s=e((()=>{j=`<div
    class="ds-select__control"
    [class.ds-select__control--open]="open()"
    [class.ds-select__control--disabled]="disabled()"
    [class.ds-select__control--invalid]="invalid()"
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
        [attr.aria-controls]="open() ? panelId() : null"
        [attr.aria-activedescendant]="activeOptionId()"
        [attr.aria-labelledby]="labelledBy()"
        [attr.aria-label]="ariaLabel()"
        [attr.aria-invalid]="invalid() ? 'true' : null"
        [attr.aria-required]="required() ? 'true' : null"
        [attr.aria-readonly]="readonly() ? 'true' : null"
        [attr.aria-describedby]="describedBy()"
        [disabled]="disabled()"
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

    @if (showClear()) {
    <button
        type="button"
        class="ds-select__clear"
        [attr.aria-label]="clearLabel()"
        (click)="onClearClick($event)"
    >
        <ds-icon name="x" size="sm" />
    </button>
    }
</div>
`})))()}var M;function init_select_trigger(){return(init_select_trigger=e((()=>{M=`:host{display:block}.ds-select__control{box-sizing:border-box;min-height:var(--ds-control-height);align-items:center;display:flex}@media (pointer:coarse){.ds-select__control{min-height:var(--ds-touch-target-min)}}.ds-select__control{border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-md);background:var(--ds-color-surface);color:var(--ds-color-text);transition:border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), box-shadow var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}.ds-select__control:focus-within,.ds-select__control--open{border-color:var(--ds-color-primary);box-shadow:var(--ds-shadow-focus)}.ds-select__control--invalid{border-color:var(--ds-color-danger)}.ds-select__control--invalid:focus-within,.ds-select__control--invalid.ds-select__control--open{border-color:var(--ds-color-danger);box-shadow:0 0 0 3px color-mix(in srgb, var(--ds-color-danger) 20%, transparent)}.ds-select__control--disabled{opacity:.55}.ds-select__trigger{box-sizing:border-box;align-items:center;gap:var(--ds-space-2);min-width:0;min-height:calc(var(--ds-control-height) - 2px);flex:1;display:flex}@media (pointer:coarse){.ds-select__trigger{min-height:var(--ds-touch-target-min)}}.ds-select__trigger{padding:0 var(--ds-space-1) 0 var(--ds-control-padding-x);color:inherit;font-family:inherit;font-size:var(--ds-font-size-md);text-align:left;cursor:pointer;background:0 0;border:none;line-height:1.2}.ds-select__trigger:focus{outline:none}.ds-select__trigger:disabled{cursor:not-allowed}.ds-select__icon{color:var(--ds-color-text-subtle);flex:none}.ds-select__value{text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;overflow:hidden}.ds-select__value--placeholder{color:var(--ds-color-text-subtle)}.ds-select__chevron{color:var(--ds-color-text-subtle);transition:transform var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);flex:none}.ds-select__chevron--open{transform:rotate(180deg)}.ds-select__clear{box-sizing:border-box;width:calc(var(--ds-control-height) - 4px);height:calc(var(--ds-control-height) - 4px);justify-content:center;align-items:center;display:inline-flex}@media (pointer:coarse){.ds-select__clear{min-width:var(--ds-touch-target-min);min-height:var(--ds-touch-target-min)}}.ds-select__clear{border-radius:var(--ds-radius-full);color:var(--ds-color-text-muted);cursor:pointer;background:0 0;border:none;flex:none;margin-inline-end:var(--ds-space-1);padding:0}@media (hover:hover){.ds-select__clear:hover{background:var(--ds-color-surface-sunken);color:var(--ds-color-text)}}.ds-select__clear:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:1px}`})))()}var N;function init_select_trigger$1(){return(init_select_trigger$1=e((()=>{u(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9zZWxlY3QvY29tcG9uZW50cy9zZWxlY3QtdHJpZ2dlci9zZWxlY3QtdHJpZ2dlci5odG1s(),init_select_trigger(),s(),b(),N=class DsSelectTrigger{hostRef=r(_);triggerRef=o(`triggerEl`);hostElement=this.hostRef.nativeElement;inputId=l.required();name=l(void 0);open=l(!1);disabled=l(!1);invalid=l(!1);readonly=l(!1);required=l(!1);hasValue=l(!1);displayText=l.required();selectedIcon=l(void 0);labelledBy=l(null);ariaLabel=l(null);panelId=l.required();activeOptionId=l(null);describedBy=l(null);showClear=l(!1);clearLabel=l(`Clear selection`);triggerClicked=a();triggerKeydown=a();focused=a();blurred=a();clearRequested=a();focus(){this.triggerRef()?.nativeElement.focus()}onTriggerClick(){this.triggerClicked.emit()}onTriggerKeydown(e){this.triggerKeydown.emit(e)}onFocus(e){this.focused.emit(e)}onBlur(e){this.blurred.emit(e)}onClearClick(e){e.stopPropagation(),this.clearRequested.emit()}static propDecorators={triggerRef:[{type:t,args:[`triggerEl`,{isSignal:!0}]}],inputId:[{type:p,args:[{isSignal:!0,alias:`inputId`,required:!0}]}],name:[{type:p,args:[{isSignal:!0,alias:`name`,required:!1}]}],open:[{type:p,args:[{isSignal:!0,alias:`open`,required:!1}]}],disabled:[{type:p,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],invalid:[{type:p,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],readonly:[{type:p,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:p,args:[{isSignal:!0,alias:`required`,required:!1}]}],hasValue:[{type:p,args:[{isSignal:!0,alias:`hasValue`,required:!1}]}],displayText:[{type:p,args:[{isSignal:!0,alias:`displayText`,required:!0}]}],selectedIcon:[{type:p,args:[{isSignal:!0,alias:`selectedIcon`,required:!1}]}],labelledBy:[{type:p,args:[{isSignal:!0,alias:`labelledBy`,required:!1}]}],ariaLabel:[{type:p,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],panelId:[{type:p,args:[{isSignal:!0,alias:`panelId`,required:!0}]}],activeOptionId:[{type:p,args:[{isSignal:!0,alias:`activeOptionId`,required:!1}]}],describedBy:[{type:p,args:[{isSignal:!0,alias:`describedBy`,required:!1}]}],showClear:[{type:p,args:[{isSignal:!0,alias:`showClear`,required:!1}]}],clearLabel:[{type:p,args:[{isSignal:!0,alias:`clearLabel`,required:!1}]}],triggerClicked:[{type:d,args:[`triggerClicked`]}],triggerKeydown:[{type:d,args:[`triggerKeydown`]}],focused:[{type:d,args:[`focused`]}],blurred:[{type:d,args:[`blurred`]}],clearRequested:[{type:d,args:[`clearRequested`]}]}},N=g([i({selector:`ds-select-trigger`,imports:[x],template:j,styles:[M]})],N)})))()}var DsSelectOverlay;function init_select_overlay(){return(init_select_overlay=e((()=>{DsSelectOverlay=class{overlayService;ref=null;constructor(e){this.overlayService=e}get isOpen(){return this.ref!==null}open(e){let t=null;t=this.overlayService.openTemplate({template:e.template,anchor:e.anchor,placement:e.placement,matchAnchorWidth:!0,modal:!1,interactive:!0,lockScroll:!1,trapFocus:!1,focusOnOpen:!1,restoreFocus:!1,closeOnEscape:!0,closeOnOutsidePointer:!0,density:e.density,onClose:()=>{this.ref===t&&(this.ref=null,e.onClosed())}}),this.ref=t,e.onOpened()}close(e){this.ref?.close(e)}destroy(){this.close(`programmatic`),this.ref=null}}})))()}var P,DsSelectTypeahead;function init_select_typeahead(){return(init_select_typeahead=e((()=>{init_select_utils(),P=500,DsSelectTypeahead=class{buffer=``;timer=null;match(e,t,n){this.buffer+=t.toLowerCase(),this.resetTimer();let r=typeaheadMatchIndex(e,this.buffer,n);return r>=0?r:n}destroy(){this.timer!==null&&(clearTimeout(this.timer),this.timer=null),this.buffer=``}resetTimer(){this.timer!==null&&clearTimeout(this.timer),this.timer=setTimeout(()=>{this.buffer=``,this.timer=null},P)}}})))()}var F,I;function init_select$1(){return(init_select$1=e((()=>{u(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9zZWxlY3Qvc2VsZWN0Lmh0bWw(),init_select(),s(),S(),w(),init_select_panel$1(),init_select_trigger$1(),init_select_overlay(),init_select_typeahead(),init_select_utils(),F=0,I=class DsSelect{overlay=new DsSelectOverlay(r(T));typeahead=new DsSelectTypeahead;fallbackId=`ds-select-${++F}`;triggerRef=o(N);templateRef=o(`overlayTemplate`);formDisabled=f(!1);onChange=()=>void 0;onTouched=()=>void 0;options=l([]);value=n(null);open=n(!1);multiple=l(!1);closeOnSelect=l(void 0);placeholder=l(`Select an option`);emptyText=l(`No options`);label=l(void 0);hint=l(void 0);error=l(void 0);size=l(void 0);disabled=l(!1);readonly=l(!1);required=l(!1);invalid=l(!1);clearable=l(!1);name=l(void 0);id=l(void 0);ariaLabel=l(void 0);placement=l(`bottom-start`);clearLabel=l(`Clear selection`);changed=a();opened=a();closed=a();cleared=a();focused=a();blurred=a();activeIndex=f(-1);inputId=y(()=>this.id()??`${this.fallbackId}-trigger`);labelId=`${this.fallbackId}-label`;panelId=`${this.fallbackId}-panel`;optionIdPrefix=this.fallbackId;hintId=`${this.fallbackId}-hint`;errorId=`${this.fallbackId}-error`;isDisabled=y(()=>this.disabled()||this.formDisabled());isInvalid=y(()=>!!this.error()||this.invalid());selection=y(()=>{let e=selectedSelectValues(this.value()),t=selectedSelectOptions(this.options(),e);return{values:e,hasValue:t.length>0,showClear:this.clearable()&&t.length>0&&!this.isDisabled()&&!this.readonly(),displayText:selectDisplayText(t,this.placeholder()),icon:selectSelectedIcon(t)}});activeOptionId=y(()=>{let e=this.activeIndex();return this.open()&&e>=0?selectOptionId(this.optionIdPrefix,e):null});constructor(){h(()=>{let e=this.open(),t=this.templateRef(),n=this.triggerRef();e&&t&&n&&!this.overlay.isOpen?this.openOverlay(t,n.hostElement):!e&&this.overlay.isOpen&&this.overlay.close(`programmatic`)}),r(v).onDestroy(()=>{this.typeahead.destroy(),this.overlay.destroy()})}writeValue(e){this.value.set(normalizeSelectValue(e))}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}onTriggerClick(){this.isDisabled()||this.readonly()||(this.open()?this.overlay.close(`trigger`):this.openPanel())}onTriggerKeydown(e){if(this.isDisabled())return;let t=resolveSelectKeyAction(e,this.open());t&&(t.type!==`typeahead`&&t.type!==`close`&&e.preventDefault(),runSelectKeyAction(t,{open:()=>this.openPanel(),close:()=>this.overlay.close(`blur`),move:e=>this.activeIndex.set(moveActiveIndex(this.options(),this.activeIndex(),e)),boundary:e=>{let t=boundaryActiveIndex(this.options(),e);t>=0&&this.activeIndex.set(t)},select:()=>{let e=this.options()[this.activeIndex()];e&&this.selectOption(e)},typeahead:e=>this.startTypeahead(e)}))}onOptionHover(e){this.activeIndex.set(e)}selectOption(e){if(e.disabled||this.isDisabled()||this.readonly())return;let t=nextSelectionValue(this.value(),e,this.multiple());this.commitValue(t),(this.closeOnSelect()??!this.multiple())&&(this.overlay.close(`select`),this.triggerRef()?.focus())}clear(){this.isDisabled()||this.readonly()||(this.commitValue(clearedSelectionValue(this.multiple())),this.cleared.emit(),this.triggerRef()?.focus())}onBlur(e){this.onTouched(),this.blurred.emit(e)}onFocus(e){this.focused.emit(e)}commitValue(e){this.value.set(e),this.onChange(e),this.onTouched(),this.changed.emit(e)}openPanel(){this.isDisabled()||this.readonly()||(this.activeIndex.set(initialActiveIndex(this.options(),this.selection().values)),this.open.set(!0))}openOverlay(e,t){this.overlay.open({template:e,anchor:t,placement:this.placement(),density:this.size()??void 0,onOpened:()=>this.opened.emit(),onClosed:()=>{this.open()&&this.open.set(!1),this.closed.emit()}})}startTypeahead(e){this.readonly()||(this.open.set(!0),this.activeIndex.set(this.typeahead.match(this.options(),e,this.activeIndex())))}static ctorParameters=()=>[];static propDecorators={triggerRef:[{type:t,args:[N,{isSignal:!0}]}],templateRef:[{type:t,args:[`overlayTemplate`,{isSignal:!0}]}],options:[{type:p,args:[{isSignal:!0,alias:`options`,required:!1}]}],value:[{type:p,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:d,args:[`valueChange`]}],open:[{type:p,args:[{isSignal:!0,alias:`open`,required:!1}]},{type:d,args:[`openChange`]}],multiple:[{type:p,args:[{isSignal:!0,alias:`multiple`,required:!1}]}],closeOnSelect:[{type:p,args:[{isSignal:!0,alias:`closeOnSelect`,required:!1}]}],placeholder:[{type:p,args:[{isSignal:!0,alias:`placeholder`,required:!1}]}],emptyText:[{type:p,args:[{isSignal:!0,alias:`emptyText`,required:!1}]}],label:[{type:p,args:[{isSignal:!0,alias:`label`,required:!1}]}],hint:[{type:p,args:[{isSignal:!0,alias:`hint`,required:!1}]}],error:[{type:p,args:[{isSignal:!0,alias:`error`,required:!1}]}],size:[{type:p,args:[{isSignal:!0,alias:`size`,required:!1}]}],disabled:[{type:p,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:p,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:p,args:[{isSignal:!0,alias:`required`,required:!1}]}],invalid:[{type:p,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],clearable:[{type:p,args:[{isSignal:!0,alias:`clearable`,required:!1}]}],name:[{type:p,args:[{isSignal:!0,alias:`name`,required:!1}]}],id:[{type:p,args:[{isSignal:!0,alias:`id`,required:!1}]}],ariaLabel:[{type:p,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],placement:[{type:p,args:[{isSignal:!0,alias:`placement`,required:!1}]}],clearLabel:[{type:p,args:[{isSignal:!0,alias:`clearLabel`,required:!1}]}],changed:[{type:d,args:[`changed`]}],opened:[{type:d,args:[`opened`]}],closed:[{type:d,args:[`closed`]}],cleared:[{type:d,args:[`cleared`]}],focused:[{type:d,args:[`focused`]}],blurred:[{type:d,args:[`blurred`]}]}},I=g([i({selector:`ds-select`,imports:[A,N],providers:[{provide:C,useExisting:c(()=>I),multi:!0}],template:E,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[D]}),m(`design:paramtypes`,[])],I)})))()}export{init_select$1 as n,I as t};