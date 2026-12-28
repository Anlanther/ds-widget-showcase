import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,At as n,Dn as r,F as i,It as a,J as o,L as s,Mn as c,N as l,P as u,U as d,X as f,j as p,kn as m,kt as h,x as g}from"./angular-platform-B6_R1CBT.js";import{n as _,t as v}from"./icon-button-DwsNiklU.js";import{i as y,n as b}from"./forms-CK6riIpP.js";var x;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jb21wb3Nlci9jb21wb3Nlci5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jb21wb3Nlci9jb21wb3Nlci5odG1s=e((()=>{x=`<div class="ds-composer">
    <div class="ds-composer__field">
        <textarea
            #textareaEl
            class="ds-composer__textarea"
            [attr.rows]="rows()"
            [attr.placeholder]="placeholder()"
            [attr.aria-label]="ariaLabel()"
            [attr.maxlength]="maxlength() ?? null"
            [disabled]="isDisabled()"
            [readonly]="readonly()"
            [value]="value()"
            (input)="onInput($event)"
            (keydown)="onKeydown($event)"
            (focus)="onFocus($event)"
            (blur)="onBlur($event)"
        ></textarea>
        <div class="ds-composer__actions">
            @if (showAttach()) {
            <ds-icon-button
                icon="paperclip"
                size="sm"
                [label]="attachLabel()"
                [disabled]="isDisabled() || readonly()"
                (clicked)="requestAttach()"
            />
            }
            <ng-content select="[dsComposerActions]" />
            @if (streaming()) {
            <ds-icon-button
                icon="square"
                variant="secondary"
                size="sm"
                [label]="stopLabel()"
                (clicked)="stop()"
            />
            } @else {
            <ds-icon-button
                icon="send"
                variant="primary"
                size="sm"
                [label]="sendLabel()"
                [disabled]="!canSubmit()"
                (clicked)="submit()"
            />
            }
        </div>
    </div>
</div>
`})))()}var S;function init_composer(){return(init_composer=e((()=>{S=`:host{min-width:0;font-family:var(--ds-font-family);display:block}.ds-composer{min-width:0}.ds-composer__field{transition:border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), box-shadow var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}@media (prefers-reduced-motion:reduce){.ds-composer__field{transition:none}}.ds-composer__field{box-sizing:border-box;align-items:flex-end;gap:var(--ds-space-2);min-width:0;padding:var(--ds-space-2);border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface);display:flex}.ds-composer__field:focus-within{border-color:var(--ds-color-focus-ring);box-shadow:var(--ds-shadow-focus)}:host([data-disabled=true]) .ds-composer__field{background:var(--ds-color-surface-muted);opacity:.7}@media (pointer:coarse){.ds-composer__textarea{font-size:var(--ds-form-font-size-min)}}@media (width<=520px){.ds-composer__textarea{font-size:var(--ds-form-font-size-min)}}.ds-composer__textarea{box-sizing:border-box;min-width:0;min-height:var(--ds-control-height);max-height:40dvh;padding:var(--ds-space-1) var(--ds-space-2);color:var(--ds-color-text);font-family:inherit;font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-normal);resize:none;background:0 0;border:none;outline:none;flex:1}.ds-composer__textarea::placeholder{color:var(--ds-color-text-subtle)}.ds-composer__textarea:disabled{cursor:not-allowed}.ds-composer__actions{justify-content:flex-end;align-items:center;gap:var(--ds-space-1);flex-wrap:wrap;flex:none;max-width:50%;display:flex}`})))()}var C;function init_composer$1(){return(init_composer$1=e((()=>{c(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jb21wb3Nlci9jb21wb3Nlci5odG1s(),init_composer(),t(),y(),_(),C=class DsComposer{textareaRef=i(`textareaEl`);formDisabled=a(!1);onChange=()=>void 0;onTouched=()=>void 0;value=l(``);placeholder=p(`Write a message`);ariaLabel=p(`Message`);attachLabel=p(`Attach files`);sendLabel=p(`Send`);stopLabel=p(`Stop generating`);streaming=p(!1);disabled=p(!1);readonly=p(!1);showAttach=p(!0);clearOnSubmit=p(!0);maxlength=p(void 0);rows=p(1);size=p(void 0);submitted=u();stopped=u();attachRequested=u();focused=u();blurred=u();isDisabled=s(()=>this.disabled()||this.formDisabled());canSubmit=s(()=>!this.isDisabled()&&!this.readonly()&&this.value().trim().length>0);constructor(){h(()=>{this.value(),this.resize()})}writeValue(e){this.value.set(e??``)}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}onInput(e){let t=e.target;this.value.set(t.value),this.onChange(t.value),this.resize()}onKeydown(e){e.key!==`Enter`||e.shiftKey||e.isComposing||(e.preventDefault(),this.streaming()||this.submit())}onFocus(e){this.focused.emit(e)}onBlur(e){this.onTouched(),this.blurred.emit(e)}submit(){if(!this.canSubmit()||this.streaming())return;let e=this.value().trim();this.submitted.emit(e),this.onTouched(),this.clearOnSubmit()&&(this.value.set(``),this.onChange(``),this.resize())}stop(){this.stopped.emit()}requestAttach(){this.isDisabled()||this.readonly()||this.attachRequested.emit()}resize(){let e=this.textareaRef()?.nativeElement;e&&(e.style.height=`auto`,e.style.height=`${e.scrollHeight}px`)}static ctorParameters=()=>[];static propDecorators={textareaRef:[{type:g,args:[`textareaEl`,{isSignal:!0}]}],value:[{type:o,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:f,args:[`valueChange`]}],placeholder:[{type:o,args:[{isSignal:!0,alias:`placeholder`,required:!1}]}],ariaLabel:[{type:o,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],attachLabel:[{type:o,args:[{isSignal:!0,alias:`attachLabel`,required:!1}]}],sendLabel:[{type:o,args:[{isSignal:!0,alias:`sendLabel`,required:!1}]}],stopLabel:[{type:o,args:[{isSignal:!0,alias:`stopLabel`,required:!1}]}],streaming:[{type:o,args:[{isSignal:!0,alias:`streaming`,required:!1}]}],disabled:[{type:o,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:o,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],showAttach:[{type:o,args:[{isSignal:!0,alias:`showAttach`,required:!1}]}],clearOnSubmit:[{type:o,args:[{isSignal:!0,alias:`clearOnSubmit`,required:!1}]}],maxlength:[{type:o,args:[{isSignal:!0,alias:`maxlength`,required:!1}]}],rows:[{type:o,args:[{isSignal:!0,alias:`rows`,required:!1}]}],size:[{type:o,args:[{isSignal:!0,alias:`size`,required:!1}]}],submitted:[{type:f,args:[`submitted`]}],stopped:[{type:f,args:[`stopped`]}],attachRequested:[{type:f,args:[`attachRequested`]}],focused:[{type:f,args:[`focused`]}],blurred:[{type:f,args:[`blurred`]}]}},C=r([d({selector:`ds-composer`,imports:[v],providers:[{provide:b,useExisting:n(()=>C),multi:!0}],template:x,host:{"[attr.data-ds-density]":`size() ?? null`,"[attr.data-streaming]":`streaming() ? 'true' : null`,"[attr.data-disabled]":`isDisabled() ? 'true' : null`},styles:[S]}),m(`design:paramtypes`,[])],C)})))()}export{init_composer$1 as n,C as t};