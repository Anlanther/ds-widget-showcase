import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{C as t,F as n,G as r,I as i,In as a,L as o,M as s,Mt as c,N as l,Q as u,Rt as d,X as f,jn as p,z as m}from"./angular-platform-DAXuvqrY.js";import{n as h,t as g}from"./icon-Ee1NsuwR.js";import{n as _,t as v}from"./spinner-bshFFF4Y.js";import{i as y,n as b}from"./forms-DipA68P9.js";var x;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9maWxlLXVwbG9hZC9maWxlLXVwbG9hZC5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9maWxlLXVwbG9hZC9maWxlLXVwbG9hZC5odG1s=e((()=>{x=`<div class="ds-file-upload" [class.ds-file-upload--invalid]="isInvalid()">
    @if (label()) {
        <label class="ds-file-upload__label" [for]="inputId()" [id]="labelId()">
            {{ label() }}
            @if (required()) {
                <span class="ds-file-upload__required" aria-hidden="true">*</span>
            }
        </label>
    }

    <div
        class="ds-file-upload__dropzone"
        [class.ds-file-upload__dropzone--dragging]="isDragging()"
        [class.ds-file-upload__dropzone--disabled]="isDisabled() || readonly()"
        [class.ds-file-upload__dropzone--loading]="loading()"
        (dragenter)="onDragEnter($event)"
        (dragover)="onDragOver($event)"
        (dragleave)="onDragLeave()"
        (drop)="onDrop($event)"
    >
        <input
            #inputEl
            class="ds-file-upload__input"
            type="file"
            [id]="inputId()"
            [attr.name]="name() || null"
            [attr.accept]="accept() || null"
            [multiple]="multiple()"
            [attr.aria-label]="label() ? null : (ariaLabel() ?? dropLabel())"
            [attr.aria-invalid]="isInvalid() ? 'true' : null"
            [attr.aria-describedby]="describedBy()"
            [disabled]="!isInteractive()"
            [required]="required()"
            (change)="onFileInputChange($event)"
            (focus)="onFocus($event)"
            (blur)="onBlur($event)"
        />

        @if (loading()) {
            <ds-spinner
                class="ds-file-upload__icon"
                size="md"
                [label]="loadingLabel()"
            />
        } @else {
            <ds-icon
                class="ds-file-upload__icon"
                name="upload"
                size="lg"
                aria-hidden="true"
            />
        }

        <span class="ds-file-upload__drop-label">
            {{ loading() ? loadingLabel() : dropLabel() }}
        </span>

        @if (!loading()) {
            <span class="ds-file-upload__browse">{{ browseLabel() }}</span>
        }

        @if (dropHint()) {
            <span class="ds-file-upload__drop-hint">{{ dropHint() }}</span>
        }
    </div>

    @if (value().length > 0) {
        <ul class="ds-file-upload__list" [attr.aria-label]="fileListLabel()">
            @for (file of value(); track file) {
                <li class="ds-file-upload__item">
                    <ds-icon
                        class="ds-file-upload__file-icon"
                        name="file"
                        size="sm"
                        aria-hidden="true"
                    />
                    <span class="ds-file-upload__file-name">{{ file.name }}</span>
                    <span class="ds-file-upload__file-size">{{
                        formatSize(file.size)
                    }}</span>
                    @if (isInteractive()) {
                        <button
                            type="button"
                            class="ds-file-upload__remove"
                            [attr.aria-label]="removeLabel() + ' ' + file.name"
                            (click)="removeFile(file)"
                        >
                            <ds-icon name="x" size="sm" aria-hidden="true" />
                        </button>
                    }
                </li>
            }
        </ul>
    }

    @if (displayError()) {
        <p
            class="ds-file-upload__message ds-file-upload__message--error"
            [id]="errorId()"
        >
            {{ displayError() }}
        </p>
    } @else if (hint()) {
        <p class="ds-file-upload__message" [id]="hintId()">{{ hint() }}</p>
    }
</div>
`})))()}var S;function init_file_upload(){return(init_file_upload=e((()=>{S=`:host{font-family:var(--ds-font-family);display:block}.ds-file-upload{gap:var(--ds-space-1);flex-direction:column;min-width:0;display:flex}.ds-file-upload__label{align-items:center;gap:var(--ds-space-1);color:var(--ds-color-text);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);display:inline-flex}.ds-file-upload__required{color:var(--ds-color-danger)}.ds-file-upload__dropzone{box-sizing:border-box;justify-content:center;align-items:center;gap:var(--ds-space-1);min-height:calc(var(--ds-control-height) * 4);padding:var(--ds-space-5);border:1px dashed var(--ds-color-border-strong);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface);color:var(--ds-color-text);text-align:center;cursor:pointer;transition:border-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), box-shadow var(--ds-motion-duration-fast) var(--ds-motion-easing-standard);flex-direction:column;display:flex;position:relative}@media (prefers-reduced-motion:reduce){.ds-file-upload__dropzone{transition:none}}@media (hover:hover){.ds-file-upload__dropzone:not(.ds-file-upload__dropzone--disabled):not(.ds-file-upload__dropzone--loading):hover{border-color:var(--ds-color-primary);background:var(--ds-color-surface-muted)}}.ds-file-upload__dropzone:focus-within{border-color:var(--ds-color-primary);box-shadow:var(--ds-shadow-focus)}.ds-file-upload__dropzone--dragging{border-color:var(--ds-color-primary);background:var(--ds-color-primary-subtle)}.ds-file-upload__dropzone--disabled{border-color:var(--ds-color-border);background:var(--ds-color-surface-sunken);color:var(--ds-color-text-subtle);cursor:not-allowed}.ds-file-upload__dropzone--loading{cursor:progress}.ds-file-upload--invalid .ds-file-upload__dropzone{border-color:var(--ds-color-danger)}.ds-file-upload--invalid .ds-file-upload__dropzone:focus-within{border-color:var(--ds-color-danger);box-shadow:0 0 0 3px color-mix(in srgb, var(--ds-color-danger) 20%, transparent)}.ds-file-upload__input{z-index:1;opacity:0;width:100%;height:100%;cursor:inherit;border:none;margin:0;padding:0;position:absolute;inset:0}.ds-file-upload__input:focus{outline:none}.ds-file-upload__icon{color:var(--ds-color-text-muted);flex:none}.ds-file-upload__drop-label{color:var(--ds-color-text);font-size:var(--ds-font-size-md);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight)}.ds-file-upload__browse{color:var(--ds-color-primary);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);text-decoration:underline}.ds-file-upload__drop-hint{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal)}.ds-file-upload__dropzone--disabled .ds-file-upload__icon,.ds-file-upload__dropzone--disabled .ds-file-upload__drop-hint,.ds-file-upload__dropzone--disabled .ds-file-upload__drop-label,.ds-file-upload__dropzone--disabled .ds-file-upload__browse{color:var(--ds-color-text-subtle)}.ds-file-upload__list{gap:var(--ds-space-1);margin:var(--ds-space-1) 0 0;flex-direction:column;padding:0;list-style:none;display:flex}.ds-file-upload__item{align-items:center;gap:var(--ds-space-2);min-width:0;padding:var(--ds-space-1) var(--ds-space-2);border:1px solid var(--ds-color-border);border-radius:var(--ds-radius-md);background:var(--ds-color-surface);color:var(--ds-color-text);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-tight);display:flex}.ds-file-upload__file-icon{color:var(--ds-color-text-muted);flex:none}.ds-file-upload__file-name{text-overflow:ellipsis;white-space:nowrap;flex:1;min-width:0;overflow:hidden}.ds-file-upload__file-size{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-xs);flex:none}.ds-file-upload__remove{color:inherit;font:inherit;text-align:inherit;cursor:pointer;width:var(--ds-icon-size-md);height:var(--ds-icon-size-md);background:0 0;border:0;flex:none;justify-content:center;align-items:center;margin:0;padding:0;display:inline-flex}@media (pointer:coarse){.ds-file-upload__remove{min-width:var(--ds-touch-target-min);min-height:var(--ds-touch-target-min)}}.ds-file-upload__remove{border-radius:var(--ds-radius-full);color:var(--ds-color-text-muted);transition:background-color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard), color var(--ds-motion-duration-fast) var(--ds-motion-easing-standard)}@media (prefers-reduced-motion:reduce){.ds-file-upload__remove{transition:none}}@media (hover:hover){.ds-file-upload__remove:hover{background:var(--ds-color-surface-sunken);color:var(--ds-color-text)}}.ds-file-upload__remove:focus-visible{outline:2px solid var(--ds-color-focus-ring);outline-offset:1px}.ds-file-upload__message{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0}.ds-file-upload__message--error{color:var(--ds-color-danger)}`})))()}function formatFileSize(e){if(!Number.isFinite(e)||e<0)return``;if(e<1024)return`${e} B`;let t=[`KB`,`MB`,`GB`,`TB`],n=e/1024,r=0;for(;n>=1024&&r<t.length-1;)n/=1024,r+=1;return`${n>=10?n.toFixed(0):n.toFixed(1)} ${t[r]}`}var C,w;function init_file_upload$1(){return(init_file_upload$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9maWxlLXVwbG9hZC9maWxlLXVwbG9hZC5odG1s(),init_file_upload(),s(),y(),h(),_(),C=0,w=class DsFileUpload{inputRef=o(`inputEl`);fallbackId=`ds-file-upload-${++C}`;formDisabled=d(!1);rejectionMessage=d(void 0);dragDepth=0;onChange=()=>void 0;onTouched=()=>void 0;label=l(void 0);hint=l(void 0);error=l(void 0);ariaLabel=l(void 0);name=l(void 0);id=l(void 0);accept=l(void 0);multiple=l(!1);maxSize=l(void 0);maxFiles=l(void 0);size=l(void 0);disabled=l(!1);readonly=l(!1);required=l(!1);invalid=l(!1);loading=l(!1);dropLabel=l(`Drag and drop files here`);browseLabel=l(`Browse files`);dropHint=l(void 0);loadingLabel=l(`Uploading`);fileListLabel=l(`Selected files`);removeLabel=l(`Remove`);value=n([]);changed=i();added=i();removed=i();rejected=i();focused=i();blurred=i();isDragging=d(!1);inputId=m(()=>this.id()??`${this.fallbackId}-input`);labelId=m(()=>`${this.fallbackId}-label`);hintId=m(()=>`${this.fallbackId}-hint`);errorId=m(()=>`${this.fallbackId}-error`);isDisabled=m(()=>this.disabled()||this.formDisabled());isInteractive=m(()=>!this.isDisabled()&&!this.readonly()&&!this.loading());displayError=m(()=>this.error()??this.rejectionMessage());isInvalid=m(()=>!!this.displayError()||this.invalid());describedBy=m(()=>this.displayError()?this.errorId():this.hint()?this.hintId():null);writeValue(e){this.value.set(this.normalizeFiles(e))}registerOnChange(e){this.onChange=e}registerOnTouched(e){this.onTouched=e}setDisabledState(e){this.formDisabled.set(e)}formatSize(e){return formatFileSize(e)}onFileInputChange(e){let t=e.target,n=t.files?Array.from(t.files):[];this.handleFiles(n),t.value=``}onDragEnter(e){this.isInteractive()&&(e.preventDefault(),this.dragDepth+=1,this.isDragging.set(!0))}onDragOver(e){this.isInteractive()&&(e.preventDefault(),e.dataTransfer&&(e.dataTransfer.dropEffect=`copy`))}onDragLeave(){this.isInteractive()&&(this.dragDepth=Math.max(0,this.dragDepth-1),this.dragDepth===0&&this.isDragging.set(!1))}onDrop(e){if(e.preventDefault(),this.dragDepth=0,this.isDragging.set(!1),!this.isInteractive())return;let t=e.dataTransfer?.files?Array.from(e.dataTransfer.files):[];this.handleFiles(t)}onFocus(e){this.focused.emit(e)}onBlur(e){this.onTouched(),this.blurred.emit(e)}removeFile(e){if(!this.isInteractive())return;let t=this.value().filter(t=>t!==e);this.rejectionMessage.set(void 0),this.commit(t),this.removed.emit(e),this.inputRef()?.nativeElement.focus()}handleFiles(e){if(!this.isInteractive()||e.length===0)return;let t=this.multiple(),n=this.value(),r=[],i=[],a=t?this.maxFiles()??1/0:1,o=Math.max(0,a-(t?n.length:0)),s=this.maxSize();for(let t of e)this.matchesAccept(t)?s!==void 0&&t.size>s?i.push({file:t,reason:`maxSize`}):r.length>=o?i.push({file:t,reason:`maxFiles`}):r.push(t):i.push({file:t,reason:`accept`});if(this.rejectionMessage.set(i.length>0?this.buildRejectionMessage(i):void 0),i.length>0&&this.rejected.emit(i),r.length===0)return;let c=t?[...n,...r]:[r[0]];this.commit(c),this.added.emit(r)}matchesAccept(e){let t=this.accept()?.trim();if(!t)return!0;let n=e.name.toLowerCase(),r=e.type.toLowerCase();return t.split(`,`).map(e=>e.trim().toLowerCase()).filter(Boolean).some(e=>e.startsWith(`.`)?n.endsWith(e):e.endsWith(`/*`)?r.startsWith(e.slice(0,-1)):r===e)}buildRejectionMessage(e){let t=e[0],n;switch(t.reason){case`accept`:n=`"${t.file.name}" is not an accepted file type.`;break;case`maxSize`:n=`"${t.file.name}" exceeds the maximum size of ${formatFileSize(this.maxSize()??0)}.`;break;case`maxFiles`:{let e=this.multiple()?this.maxFiles()??1:1;n=`You can select up to ${e} ${e===1?`file`:`files`}.`;break}}if(e.length>1){let t=e.length-1;n+=` ${t} more ${t===1?`file was`:`files were`} rejected.`}return n}normalizeFiles(e){return e==null?[]:Array.isArray(e)?e.filter(e=>typeof File<`u`&&e instanceof File):typeof FileList<`u`&&e instanceof FileList?Array.from(e):[]}commit(e){let t=[...e];this.value.set(t),this.onChange(t),this.onTouched(),this.changed.emit(t)}static propDecorators={inputRef:[{type:t,args:[`inputEl`,{isSignal:!0}]}],label:[{type:f,args:[{isSignal:!0,alias:`label`,required:!1}]}],hint:[{type:f,args:[{isSignal:!0,alias:`hint`,required:!1}]}],error:[{type:f,args:[{isSignal:!0,alias:`error`,required:!1}]}],ariaLabel:[{type:f,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],name:[{type:f,args:[{isSignal:!0,alias:`name`,required:!1}]}],id:[{type:f,args:[{isSignal:!0,alias:`id`,required:!1}]}],accept:[{type:f,args:[{isSignal:!0,alias:`accept`,required:!1}]}],multiple:[{type:f,args:[{isSignal:!0,alias:`multiple`,required:!1}]}],maxSize:[{type:f,args:[{isSignal:!0,alias:`maxSize`,required:!1}]}],maxFiles:[{type:f,args:[{isSignal:!0,alias:`maxFiles`,required:!1}]}],size:[{type:f,args:[{isSignal:!0,alias:`size`,required:!1}]}],disabled:[{type:f,args:[{isSignal:!0,alias:`disabled`,required:!1}]}],readonly:[{type:f,args:[{isSignal:!0,alias:`readonly`,required:!1}]}],required:[{type:f,args:[{isSignal:!0,alias:`required`,required:!1}]}],invalid:[{type:f,args:[{isSignal:!0,alias:`invalid`,required:!1}]}],loading:[{type:f,args:[{isSignal:!0,alias:`loading`,required:!1}]}],dropLabel:[{type:f,args:[{isSignal:!0,alias:`dropLabel`,required:!1}]}],browseLabel:[{type:f,args:[{isSignal:!0,alias:`browseLabel`,required:!1}]}],dropHint:[{type:f,args:[{isSignal:!0,alias:`dropHint`,required:!1}]}],loadingLabel:[{type:f,args:[{isSignal:!0,alias:`loadingLabel`,required:!1}]}],fileListLabel:[{type:f,args:[{isSignal:!0,alias:`fileListLabel`,required:!1}]}],removeLabel:[{type:f,args:[{isSignal:!0,alias:`removeLabel`,required:!1}]}],value:[{type:f,args:[{isSignal:!0,alias:`value`,required:!1}]},{type:u,args:[`valueChange`]}],changed:[{type:u,args:[`changed`]}],added:[{type:u,args:[`added`]}],removed:[{type:u,args:[`removed`]}],rejected:[{type:u,args:[`rejected`]}],focused:[{type:u,args:[`focused`]}],blurred:[{type:u,args:[`blurred`]}]}},w=p([r({selector:`ds-file-upload`,imports:[g,v],providers:[{provide:b,useExisting:c(()=>w),multi:!0}],template:x,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[S]})],w)})))()}var T,E,D,O,k,A,j,M,N,P,F,I;function init_file_upload_stories(){return(init_file_upload_stories=e((()=>{init_file_upload$1(),T={title:`Forms/File upload`,parameters:{docs:{description:{component:"`ds-file-upload` from `@design-system/forms` is a drag-and-drop file picker with accept, size, and count validation and Angular forms support.\n\n### When to use\n\n- Use when users need to choose or drop files to upload, with client-side constraints surfaced accessibly.\n\n### When not to use\n\n- Use the `ds-composer` attach action when files are part of a message draft, and `ds-list` for presenting existing files or records.\n- Do not use it for image cropping or preview workflows.\n\n### How to use\n\n- Set `label`, `hint`, `error`, `accept`, `multiple`, `maxSize`, `maxFiles`, two-way `value`, and form state inputs; listen to `changed`, `added`, `removed`, and `rejected`.\n- It has no projection slots and implements `ControlValueAccessor`.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/forms/docs/design-system-components-forms-upload-composer.md"}}},component:w,args:{label:`Attachments`,hint:`PDF, PNG, or JPG up to 5 MB.`,dropHint:`PDF, PNG, or JPG`,accept:`.pdf,image/*`,maxSize:5242880,multiple:!0,disabled:!1,readonly:!1,required:!1,invalid:!1,loading:!1},argTypes:{size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},maxSize:{control:`number`},maxFiles:{control:`number`}}},E={},D={args:{label:`Profile photo`,hint:`Upload one image.`,accept:`image/*`,multiple:!1,dropHint:`PNG or JPG`}},O={args:{label:`Documents`,hint:`Choose up to 3 files.`,maxFiles:3,dropHint:`Up to 3 files`}},k={args:{label:`Attachments`,hint:void 0,error:`Upload at least one attachment.`,required:!0}},A={args:{disabled:!0}},j={args:{readonly:!0}},M={args:{loading:!0,label:`Attachments`,hint:void 0}},N={args:{size:`sm`,hint:void 0}},P={args:{size:`lg`}},F={render:()=>({props:{value:[new File([`Design overview`],`design-overview.pdf`,{type:`application/pdf`}),new File([new Uint8Array(2048)],`team-photo.png`,{type:`image/png`})]},moduleMetadata:{imports:[w]},template:`
            <ds-file-upload
                label="Attachments"
                hint="Drag files onto the area above or browse."
                accept=".pdf,image/*"
                [multiple]="true"
                [maxSize]="5242880"
                [value]="value"
            />
        `})},I=[`Default`,`SingleFile`,`WithMaxFiles`,`WithError`,`Disabled`,`ReadOnly`,`Loading`,`Small`,`Large`,`WithFiles`],E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`{}`,...E.parameters?.docs?.source}}},D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Profile photo",
    hint: "Upload one image.",
    accept: "image/*",
    multiple: false,
    dropHint: "PNG or JPG"
  }
}`,...D.parameters?.docs?.source}}},O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Documents",
    hint: "Choose up to 3 files.",
    maxFiles: 3,
    dropHint: "Up to 3 files"
  }
}`,...O.parameters?.docs?.source}}},k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
  args: {
    label: "Attachments",
    hint: undefined,
    error: "Upload at least one attachment.",
    required: true
  }
}`,...k.parameters?.docs?.source}}},A.parameters={...A.parameters,docs:{...A.parameters?.docs,source:{originalSource:`{
  args: {
    disabled: true
  }
}`,...A.parameters?.docs?.source}}},j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  args: {
    readonly: true
  }
}`,...j.parameters?.docs?.source}}},M.parameters={...M.parameters,docs:{...M.parameters?.docs,source:{originalSource:`{
  args: {
    loading: true,
    label: "Attachments",
    hint: undefined
  }
}`,...M.parameters?.docs?.source}}},N.parameters={...N.parameters,docs:{...N.parameters?.docs,source:{originalSource:`{
  args: {
    size: "sm",
    hint: undefined
  }
}`,...N.parameters?.docs?.source}}},P.parameters={...P.parameters,docs:{...P.parameters?.docs,source:{originalSource:`{
  args: {
    size: "lg"
  }
}`,...P.parameters?.docs?.source}}},F.parameters={...F.parameters,docs:{...F.parameters?.docs,source:{originalSource:`{
  render: () => ({
    props: {
      value: [new File(["Design overview"], "design-overview.pdf", {
        type: "application/pdf"
      }), new File([new Uint8Array(2048)], "team-photo.png", {
        type: "image/png"
      })]
    },
    moduleMetadata: {
      imports: [DsFileUpload]
    },
    template: \`
            <ds-file-upload
                label="Attachments"
                hint="Drag files onto the area above or browse."
                accept=".pdf,image/*"
                [multiple]="true"
                [maxSize]="5242880"
                [value]="value"
            />
        \`
  })
}`,...F.parameters?.docs?.source}}}})))()}init_file_upload_stories();export{E as Default,A as Disabled,P as Large,M as Loading,j as ReadOnly,D as SingleFile,N as Small,k as WithError,F as WithFiles,O as WithMaxFiles,I as __namedExportsOrder,T as default};