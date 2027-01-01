import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{G as t,In as n,M as r,N as i,X as a,jn as o,z as s}from"./angular-platform-DAXuvqrY.js";var c;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL3Byb2dyZXNzL3Byb2dyZXNzLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL3Byb2dyZXNzL3Byb2dyZXNzLmh0bWw=e((()=>{c=`@if (label() || showValue()) {
  <div class="ds-progress__header">
    @if (label()) {
      <span class="ds-progress__label">{{ label() }}</span>
    }
    @if (showValue()) {
      <span class="ds-progress__value">{{ displayValue() }}%</span>
    }
  </div>
}

<div class="ds-progress__track">
  <div
    class="ds-progress__fill"
    [class.ds-progress__fill--indeterminate]="indeterminate()"
    [attr.data-variant]="variant()"
    [style.width.%]="indeterminate() ? null : percent()"
  ></div>
</div>
`})))()}var l;function init_progress(){return(init_progress=e((()=>{l=`:host{font-family:var(--ds-font-family);display:block}.ds-progress__header{justify-content:space-between;align-items:baseline;gap:var(--ds-space-2);margin-bottom:var(--ds-space-1);display:flex}.ds-progress__label{font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);color:var(--ds-color-text-muted)}.ds-progress__value{font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-semibold);color:var(--ds-color-text);font-variant-numeric:tabular-nums}.ds-progress__track{width:100%;height:max(4px, var(--ds-size-base) * .25);border-radius:var(--ds-radius-full);background:var(--ds-color-surface-sunken);overflow:hidden}.ds-progress__fill{border-radius:inherit;background:var(--ds-color-primary);height:100%;transition:width var(--ds-motion-duration-normal) var(--ds-motion-easing-standard)}.ds-progress__fill[data-variant=success]{background:var(--ds-color-success)}.ds-progress__fill[data-variant=warning]{background:var(--ds-color-warning)}.ds-progress__fill[data-variant=danger]{background:var(--ds-color-danger)}.ds-progress__fill--indeterminate{width:40%;animation:1.2s ease-in-out infinite ds-progress-slide}@keyframes ds-progress-slide{0%{transform:translate(-100%)}to{transform:translate(250%)}}@media (prefers-reduced-motion:reduce){.ds-progress__fill--indeterminate{animation-duration:2.4s}}`})))()}var u;function init_progress$1(){return(init_progress$1=e((()=>{n(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL3Byb2dyZXNzL3Byb2dyZXNzLmh0bWw(),init_progress(),r(),u=class DsProgress{value=i(0);max=i(100);label=i(void 0);showValue=i(!1);variant=i(`primary`);size=i(void 0);indeterminate=i(!1);ariaLabel=i(void 0);percent=s(()=>{let e=this.max();if(e<=0)return 0;let t=this.value()/e*100;return Math.min(100,Math.max(0,t))});displayValue=s(()=>Math.round(this.percent()));static propDecorators={value:[{type:a,args:[{isSignal:!0,alias:`value`,required:!1}]}],max:[{type:a,args:[{isSignal:!0,alias:`max`,required:!1}]}],label:[{type:a,args:[{isSignal:!0,alias:`label`,required:!1}]}],showValue:[{type:a,args:[{isSignal:!0,alias:`showValue`,required:!1}]}],variant:[{type:a,args:[{isSignal:!0,alias:`variant`,required:!1}]}],size:[{type:a,args:[{isSignal:!0,alias:`size`,required:!1}]}],indeterminate:[{type:a,args:[{isSignal:!0,alias:`indeterminate`,required:!1}]}],ariaLabel:[{type:a,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}]}},u=o([t({selector:`ds-progress`,template:c,host:{role:`progressbar`,"[attr.aria-label]":`ariaLabel() ?? label() ?? "Progress"`,"[attr.aria-valuemin]":`0`,"[attr.aria-valuemax]":`max()`,"[attr.aria-valuenow]":`indeterminate() ? null : value()`,"[attr.data-ds-density]":`size() ?? null`},styles:[l]})],u)})))()}var d,f,p,m,h,g,_;function init_progress_stories(){return(init_progress_stories=e((()=>{init_progress$1(),d={title:`Components/Progress`,parameters:{docs:{description:{component:"`ds-progress` from `@design-system/ui` is a linear progress indicator with an optional label, value display, variants, and indeterminate mode.\n\n### When to use\n\n- Use for determinate task or upload progress and indeterminate busy states that need a visible progress bar.\n\n### When not to use\n\n- Use `ds-spinner` for compact loading indicators, and `ds-empty-state` with `loading` for full-body loading states.\n- Use `ds-banner` for status messages.\n\n### How to use\n\n- Set `value`, `max`, `label`, `showValue`, `variant`, `indeterminate`, and `ariaLabel`; it has no content projection slots.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/ui/docs/design-system-components-display.md"}}},component:u,args:{value:60,max:100,label:`Uploading files`,showValue:!0,variant:`primary`,indeterminate:!1},argTypes:{value:{control:{type:`range`,min:0,max:100,step:1}},variant:{control:`select`,options:[`primary`,`success`,`warning`,`danger`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}}}},f={},p={args:{value:100,variant:`success`,label:`Complete`}},m={args:{value:75,variant:`warning`,label:`Storage used`}},h={args:{value:92,variant:`danger`,label:`Quota exceeded`}},g={args:{indeterminate:!0,label:`Loading results`}},_=[`Default`,`Success`,`Warning`,`Danger`,`Indeterminate`],f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    value: 100,
    variant: 'success',
    label: 'Complete'
  }
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    value: 75,
    variant: 'warning',
    label: 'Storage used'
  }
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    value: 92,
    variant: 'danger',
    label: 'Quota exceeded'
  }
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    indeterminate: true,
    label: 'Loading results'
  }
}`,...g.parameters?.docs?.source}}}})))()}init_progress_stories();export{h as Danger,f as Default,g as Indeterminate,p as Success,m as Warning,_ as __namedExportsOrder,d as default};