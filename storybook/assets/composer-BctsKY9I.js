import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{C as t,F as n,G as r,I as i,L as a,M as o,Mt as s,N as c,Pn as l,Q as u,Rt as d,X as f,jn as p,jt as m,kn as h,z as g}from"./angular-platform-BXBICozA.js";import{n as _,t as v}from"./icon-button-4glDuwj3.js";import{i as y,n as b}from"./forms-DAuxG5vR.js";var x;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jb21wb3Nlci9jb21wb3Nlci5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jb21wb3Nlci9jb21wb3Nlci5odG1s=e((()=>{x=`<div class="ds-composer">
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
`})))()}var S;function init_composer(){return(init_composer=e((()=>{S=`:host{min-width:0;font-family:var(--ds-font-family);display:block}.ds-composer{min-width:0}.ds-composer__field{transition:border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), box-shadow var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}@media (prefers-reduced-motion:reduce){.ds-composer__field{transition:none}}.ds-composer__field{box-sizing:border-box;align-items:flex-end;gap:var(--ds-space-2);min-width:0;padding:var(--ds-space-2);border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface);display:flex}.ds-composer__field:focus-within{border-color:var(--ds-color-focus-ring);box-shadow:var(--ds-shadow-focus)}:host([data-disabled=true]) .ds-composer__field{background:var(--ds-color-surface-muted);opacity:.7}@media (pointer:coarse){.ds-composer__textarea{font-size:var(--ds-form-font-size-min)}}@media (width<=520px){.ds-composer__textarea{font-size:var(--ds-form-font-size-min)}}.ds-composer__textarea{box-sizing:border-box;min-width:0;min-height:var(--ds-control-height);max-height:40dvh;padding:var(--ds-space-1) var(--ds-space-2);color:var(--ds-color-text);font-family:inherit;font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-normal);resize:none;background:0 0;border:none;outline:none;flex:1}.ds-composer__textarea::placeholder{color:var(--ds-color-text-subtle)}.ds-composer__textarea:disabled{cursor:not-allowed}.ds-composer__actions{justify-content:flex-end;align-items:center;gap:var(--ds-space-1);flex-wrap:wrap;flex:none;max-width:50%;display:flex}`})))()}var C;function init_composer$1(){return(init_composer$1=e((()=>{l(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jb21wb3Nlci9jb21wb3Nlci5odG1s(),init_composer(),o(),y(),_(),C=class DsComposer{textareaRef=a(`textareaEl`);formDisabled=d(!1);onChange=()=>void 0;onTouched=()=>void 0;value=n(``);placeholder=c(`Write a message`);ariaLabel=c(`Message`);attachLabel=c(`Attach files`);sendLabel=c(`Send`);stopLabel=c(`Stop generating`);streaming=c(!1);disabled=c(!1);readonly=c(!1);showAttach=c(!0);clearOnSubmit=c(!0);maxlength=c(void 0);rows=c(1);size=c(void 0);submitted=i();stopped=i();attachRequested=i();focused=i();blurred=i();isDisabled=g(()=>this.disabled()||this.formDisabled());canSubmit=g(()=>!this.isDisabled()&&!this.readonly()&&this.value().trim().length>0);constructor(){m(()=>{this.value(),this.resize()})}writeValue(e){this.value.set(e??``)}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}onInput(e){let t=e.target;this.value.set(t.value),this.onChange(t.value),this.resize()}onKeydown(e){e.key!==`Enter`||e.shiftKey||e.isComposing||(e.preventDefault(),this.streaming()||this.submit())}onFocus(e){this.focused.emit(e)}onBlur(e){this.onTouched(),this.blurred.emit(e)}submit(){if(!this.canSubmit()||this.streaming())return;let e=this.value().trim();this.submitted.emit(e),this.onTouched(),this.clearOnSubmit()&&(this.value.set(``),this.onChange(``),this.resize())}stop(){this.stopped.emit()}requestAttach(){this.isDisabled()||this.readonly()||this.attachRequested.emit()}resize(){let e=this.textareaRef()?.nativeElement;e&&(e.style.height=`auto`,e.style.height=`${e.scrollHeight}px`)}static ctorParameters=()=>[];static propDecorators={textareaRef:[{type:t,args:[`textareaEl`,{isSignal:!0}]}],value:[{type:f,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:u,args:[`valueChange`]}],placeholder:[{type:f,args:[{isSignal:!0,alias:`placeholder`,required:!1}]}],ariaLabel:[{type:f,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],attachLabel:[{type:f,args:[{isSignal:!0,alias:`attachLabel`,required:!1}]}],sendLabel:[{type:f,args:[{isSignal:!0,alias:`sendLabel`,required:!1}]}],stopLabel:[{type:f,args:[{isSignal:!0,alias:`stopLabel`,required:!1}]}],streaming:[{type:f,args:[{isSignal:!0,alias:`streaming`,required:!1}]}],disabled:[{type:f,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:f,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],showAttach:[{type:f,args:[{isSignal:!0,alias:`showAttach`,required:!1}]}],clearOnSubmit:[{type:f,args:[{isSignal:!0,alias:`clearOnSubmit`,required:!1}]}],maxlength:[{type:f,args:[{isSignal:!0,alias:`maxlength`,required:!1}]}],rows:[{type:f,args:[{isSignal:!0,alias:`rows`,required:!1}]}],size:[{type:f,args:[{isSignal:!0,alias:`size`,required:!1}]}],submitted:[{type:u,args:[`submitted`]}],stopped:[{type:u,args:[`stopped`]}],attachRequested:[{type:u,args:[`attachRequested`]}],focused:[{type:u,args:[`focused`]}],blurred:[{type:u,args:[`blurred`]}]}},C=h([r({selector:`ds-composer`,imports:[v],providers:[{provide:b,useExisting:s(()=>C),multi:!0}],template:x,host:{"[attr.data-ds-density]":`size() ?? null`,"[attr.data-streaming]":`streaming() ? 'true' : null`,"[attr.data-disabled]":`isDisabled() ? 'true' : null`},styles:[S]}),p(`design:paramtypes`,[])],C)})))()}export{init_composer$1 as n,C as t};