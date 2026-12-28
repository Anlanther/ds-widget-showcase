import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,At as n,Dn as r,It as i,J as a,L as o,Mn as s,N as c,P as l,U as u,X as d,j as f}from"./angular-platform-B6_R1CBT.js";import{i as p,n as m}from"./forms-CK6riIpP.js";import{n as h,t as g}from"./chip-sNNjxXxN.js";var _;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jaGlwcy9jaGlwLWxpc3QuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jaGlwcy9jaGlwLWxpc3QuaHRtbA=e((()=>{_=`<div class="ds-chip-list-field" [class.ds-chip-list-field--invalid]="isInvalid()">
    @if (label()) {
        <span class="ds-chip-list-field__label" [id]="labelId">
            {{ label() }}
            @if (required()) {
                <span class="ds-chip-list-field__required" aria-hidden="true">*</span>
            }
        </span>
    }

    <div
        class="ds-chip-list"
        role="group"
        [attr.aria-label]="label() ? null : (ariaLabel() ?? null)"
        [attr.aria-labelledby]="label() ? labelId : null"
        [attr.aria-describedby]="describedBy()"
        [attr.aria-invalid]="isInvalid() ? 'true' : null"
    >
        @for (option of options(); track option.value) {
            <ds-chip
                [label]="option.label"
                [icon]="option.icon"
                [selected]="isSelected(option.value)"
                [interactive]="true"
                [disabled]="isOptionDisabled(option)"
                [removable]="removable()"
                [removeLabel]="removeLabel()"
                [size]="size()"
                (selectedChange)="onChipSelected($event, option)"
                (removed)="onChipRemoved(option)"
            />
        }
    </div>

    @if (error()) {
        <p class="ds-chip-list-field__message ds-chip-list-field__message--error" [id]="errorId">
            {{ error() }}
        </p>
    } @else if (hint()) {
        <p class="ds-chip-list-field__message" [id]="hintId">{{ hint() }}</p>
    }
</div>
`})))()}var v;function init_chip_list(){return(init_chip_list=e((()=>{v=`:host{font-family:var(--ds-font-family);display:block}.ds-chip-list-field{gap:var(--ds-space-1);flex-direction:column;min-width:0;display:flex}.ds-chip-list-field__label{align-items:center;gap:var(--ds-space-1);color:var(--ds-color-text);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);display:inline-flex}.ds-chip-list-field__required{color:var(--ds-color-danger)}.ds-chip-list{align-items:center;gap:var(--ds-space-2);flex-wrap:wrap;min-width:0;display:flex}.ds-chip-list-field__message{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0}.ds-chip-list-field__message--error{color:var(--ds-color-danger)}`})))()}var y,b;function init_chip_list$1(){return(init_chip_list$1=e((()=>{s(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jaGlwcy9jaGlwLWxpc3QuaHRtbA(),init_chip_list(),t(),p(),h(),y=0,b=class DsChipList{fallbackId=`ds-chip-list-${++y}`;formDisabled=i(!1);onChange=()=>void 0;onTouched=()=>void 0;options=f([]);value=c(null);selectionMode=f(`multiple`);removable=f(!1);removeLabel=f(`Remove`);label=f(void 0);hint=f(void 0);error=f(void 0);ariaLabel=f(void 0);size=f(void 0);disabled=f(!1);readonly=f(!1);required=f(!1);invalid=f(!1);changed=l();removed=l();labelId=`${this.fallbackId}-label`;hintId=`${this.fallbackId}-hint`;errorId=`${this.fallbackId}-error`;isMultiple=o(()=>this.selectionMode()===`multiple`);isDisabled=o(()=>this.disabled()||this.formDisabled());isInvalid=o(()=>!!this.error()||this.invalid());describedBy=o(()=>this.error()?this.errorId:this.hint()?this.hintId:null);writeValue(e){Array.isArray(e)?this.value.set([...e]):typeof e==`string`?this.value.set(e):this.value.set(null)}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}isOptionDisabled(e){return this.isDisabled()||!!e.disabled}isSelected(e){let t=this.value();return Array.isArray(t)?t.includes(e):t===e}onChipSelected(e,t){if(this.isOptionDisabled(t)||this.readonly())return;let n;if(this.isMultiple()){let r=Array.isArray(this.value())?[...this.value()]:[],i=r.indexOf(t.value);e&&i<0?r.push(t.value):!e&&i>=0&&r.splice(i,1),n=r}else n=e?t.value:null;this.commit(n)}onChipRemoved(e){if(this.isOptionDisabled(e)||this.readonly()||(this.removed.emit(e),!this.isSelected(e.value)))return;let t=this.value();Array.isArray(t)?this.commit(t.filter(t=>t!==e.value)):this.commit(null)}commit(e){this.value.set(e),this.onChange(e),this.onTouched(),this.changed.emit(e)}static propDecorators={options:[{type:a,args:[{isSignal:!0,alias:`options`,required:!1}]}],value:[{type:a,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:d,args:[`valueChange`]}],selectionMode:[{type:a,args:[{isSignal:!0,alias:`selectionMode`,required:!1}]}],removable:[{type:a,args:[{isSignal:!0,alias:`removable`,required:!1}]}],removeLabel:[{type:a,args:[{isSignal:!0,alias:`removeLabel`,required:!1}]}],label:[{type:a,args:[{isSignal:!0,alias:`label`,required:!1}]}],hint:[{type:a,args:[{isSignal:!0,alias:`hint`,required:!1}]}],error:[{type:a,args:[{isSignal:!0,alias:`error`,required:!1}]}],ariaLabel:[{type:a,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],size:[{type:a,args:[{isSignal:!0,alias:`size`,required:!1}]}],disabled:[{type:a,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:a,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:a,args:[{isSignal:!0,alias:`required`,required:!1}]}],invalid:[{type:a,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],changed:[{type:d,args:[`changed`]}],removed:[{type:d,args:[`removed`]}]}},b=r([u({selector:`ds-chip-list`,imports:[g],providers:[{provide:m,useExisting:n(()=>b),multi:!0}],template:_,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[v]})],b)})))()}export{init_chip_list$1 as n,b as t};