import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{At as t,B as n,D as r,F as i,H as a,Nt as o,O as s,Ot as c,T as l,at as u,dt as d,g as f,it as p,j as m,k as h,w as g}from"./angular-platform-T79an1Ps.js";import{n as _,t as v}from"./icon-button-CsEZ6Tej.js";import{n as y,t as b}from"./forms-P5mKboFY.js";var x;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jb21wb3Nlci9jb21wb3Nlci5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jb21wb3Nlci9jb21wb3Nlci5odG1s=e((()=>{x=`<div class="ds-composer">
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
`})))()}var S;function init_composer(){return(init_composer=e((()=>{S=`:host{min-width:0;font-family:var(--ds-font-family);display:block}.ds-composer{min-width:0}.ds-composer__field{transition:border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), box-shadow var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}@media (prefers-reduced-motion:reduce){.ds-composer__field{transition:none}}.ds-composer__field{box-sizing:border-box;align-items:flex-end;gap:var(--ds-space-2);min-width:0;padding:var(--ds-space-2);border:1px solid var(--ds-color-border-strong);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface);display:flex}.ds-composer__field:focus-within{border-color:var(--ds-color-focus-ring);box-shadow:var(--ds-shadow-focus)}:host([data-disabled=true]) .ds-composer__field{background:var(--ds-color-surface-muted);opacity:.7}@media (pointer:coarse){.ds-composer__textarea{font-size:var(--ds-form-font-size-min)}}@media (width<=520px){.ds-composer__textarea{font-size:var(--ds-form-font-size-min)}}.ds-composer__textarea{box-sizing:border-box;min-width:0;min-height:var(--ds-control-height);max-height:40dvh;padding:var(--ds-space-1) var(--ds-space-2);color:var(--ds-color-text);font-family:inherit;font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-normal);resize:none;background:0 0;border:none;outline:none;flex:1}.ds-composer__textarea::placeholder{color:var(--ds-color-text-subtle)}.ds-composer__textarea:disabled{cursor:not-allowed}.ds-composer__actions{justify-content:flex-end;align-items:center;gap:var(--ds-space-1);flex-wrap:wrap;flex:none;max-width:50%;display:flex}`})))()}var C;function init_composer$1(){return(init_composer$1=e((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jb21wb3Nlci9jb21wb3Nlci5odG1s(),init_composer(),g(),y(),_(),C=class DsComposer{textareaRef=h(`textareaEl`);formDisabled=d(!1);onChange=()=>void 0;onTouched=()=>void 0;value=r(``);placeholder=l(`Write a message`);ariaLabel=l(`Message`);attachLabel=l(`Attach files`);sendLabel=l(`Send`);stopLabel=l(`Stop generating`);streaming=l(!1);disabled=l(!1);readonly=l(!1);showAttach=l(!0);clearOnSubmit=l(!0);maxlength=l(void 0);rows=l(1);size=l(void 0);submitted=s();stopped=s();attachRequested=s();focused=s();blurred=s();isDisabled=m(()=>this.disabled()||this.formDisabled());canSubmit=m(()=>!this.isDisabled()&&!this.readonly()&&this.value().trim().length>0);constructor(){p(()=>{this.value(),this.resize()})}writeValue(e){this.value.set(e??``)}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}onInput(e){let t=e.target;this.value.set(t.value),this.onChange(t.value),this.resize()}onKeydown(e){e.key!==`Enter`||e.shiftKey||e.isComposing||(e.preventDefault(),this.streaming()||this.submit())}onFocus(e){this.focused.emit(e)}onBlur(e){this.onTouched(),this.blurred.emit(e)}submit(){if(!this.canSubmit()||this.streaming())return;let e=this.value().trim();this.submitted.emit(e),this.onTouched(),this.clearOnSubmit()&&(this.value.set(``),this.onChange(``),this.resize())}stop(){this.stopped.emit()}requestAttach(){this.isDisabled()||this.readonly()||this.attachRequested.emit()}resize(){let e=this.textareaRef()?.nativeElement;e&&(e.style.height=`auto`,e.style.height=`${e.scrollHeight}px`)}static ctorParameters=()=>[];static propDecorators={textareaRef:[{type:f,args:[`textareaEl`,{isSignal:!0}]}],value:[{type:n,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:a,args:[`valueChange`]}],placeholder:[{type:n,args:[{isSignal:!0,alias:`placeholder`,required:!1}]}],ariaLabel:[{type:n,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],attachLabel:[{type:n,args:[{isSignal:!0,alias:`attachLabel`,required:!1}]}],sendLabel:[{type:n,args:[{isSignal:!0,alias:`sendLabel`,required:!1}]}],stopLabel:[{type:n,args:[{isSignal:!0,alias:`stopLabel`,required:!1}]}],streaming:[{type:n,args:[{isSignal:!0,alias:`streaming`,required:!1}]}],disabled:[{type:n,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:n,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],showAttach:[{type:n,args:[{isSignal:!0,alias:`showAttach`,required:!1}]}],clearOnSubmit:[{type:n,args:[{isSignal:!0,alias:`clearOnSubmit`,required:!1}]}],maxlength:[{type:n,args:[{isSignal:!0,alias:`maxlength`,required:!1}]}],rows:[{type:n,args:[{isSignal:!0,alias:`rows`,required:!1}]}],size:[{type:n,args:[{isSignal:!0,alias:`size`,required:!1}]}],submitted:[{type:a,args:[`submitted`]}],stopped:[{type:a,args:[`stopped`]}],attachRequested:[{type:a,args:[`attachRequested`]}],focused:[{type:a,args:[`focused`]}],blurred:[{type:a,args:[`blurred`]}]}},C=c([i({selector:`ds-composer`,imports:[v],providers:[{provide:b,useExisting:u(()=>C),multi:!0}],template:x,host:{"[attr.data-ds-density]":`size() ?? null`,"[attr.data-streaming]":`streaming() ? 'true' : null`,"[attr.data-disabled]":`isDisabled() ? 'true' : null`},styles:[S]}),t(`design:paramtypes`,[])],C)})))()}var w,T,E,D,O,k;function init_composer_stories(){return(init_composer_stories=e((()=>{init_composer$1(),w={title:`Forms/Composer`,component:C,args:{placeholder:`Write a message`,ariaLabel:`Message`,streaming:!1,disabled:!1,readonly:!1,showAttach:!0,clearOnSubmit:!0,rows:1,size:`md`,value:``},argTypes:{size:{control:`select`,options:[`sm`,`md`,`lg`]},value:{control:`text`}}},T={},E={args:{value:`Draft a short project update.`}},D={args:{streaming:!0}},O={args:{disabled:!0}},k=[`Default`,`WithDraft`,`Streaming`,`Disabled`]})))()}init_composer_stories();export{T as Default,O as Disabled,D as Streaming,E as WithDraft,k as __namedExportsOrder,w as default};