import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{G as t,In as n,K as r,M as i,N as a,X as o,jn as s}from"./angular-platform-DAXuvqrY.js";import{n as c,t as l}from"./button-lU-jj0SM.js";import{n as u,t as d}from"./icon-button-DVknEHWm.js";var f;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbGF5b3V0L3NyYy9saWIvdG9vbGJhci90b29sYmFyLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbGF5b3V0L3NyYy9saWIvdG9vbGJhci90b29sYmFyLmh0bWw=e((()=>{f=`<div
    class="ds-toolbar"
    role="toolbar"
    [attr.aria-label]="ariaLabel()"
    [attr.data-variant]="variant()"
    [attr.data-sticky]="sticky() ? 'true' : null"
>
    <div class="ds-toolbar__start">
        <ng-content select="[dsToolbarStart]" />
    </div>

    <div class="ds-toolbar__center">
        <ng-content select="[dsToolbarCenter]" />
        <ng-content />
    </div>

    <div class="ds-toolbar__end">
        <ng-content select="[dsToolbarEnd]" />
    </div>
</div>
`})))()}var p;function init_toolbar(){return(init_toolbar=e((()=>{p=`:host{font-family:var(--ds-font-family);display:block}.ds-toolbar{box-sizing:border-box;align-items:center;gap:var(--ds-space-3);min-height:calc(var(--ds-control-height) + var(--ds-space-3) * 2);padding:var(--ds-space-2) var(--ds-space-4);border-bottom:1px solid var(--ds-color-border);background:var(--ds-color-surface);color:var(--ds-color-text);display:flex}.ds-toolbar[data-variant=flat]{background:0 0;border-bottom-color:#0000}.ds-toolbar[data-variant=raised]{box-shadow:var(--ds-shadow-sm);border-bottom-color:#0000}.ds-toolbar[data-variant=sunken]{background:var(--ds-color-surface-sunken);border-bottom-color:#0000}.ds-toolbar[data-sticky=true]{z-index:var(--ds-z-dropdown);position:sticky;top:0}.ds-toolbar__start,.ds-toolbar__center,.ds-toolbar__end{align-items:center;gap:var(--ds-space-2);min-width:0;display:flex}.ds-toolbar__start,.ds-toolbar__end{flex:none}.ds-toolbar__center{flex:1}.ds-toolbar__end{margin-inline-start:auto}.ds-toolbar__start:empty,.ds-toolbar__center:empty,.ds-toolbar__end:empty{display:none}@media (width<=720px){.ds-toolbar{flex-wrap:wrap}}`})))()}var m,h,g,_;function init_toolbar$1(){return(init_toolbar$1=e((()=>{n(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vbGF5b3V0L3NyYy9saWIvdG9vbGJhci90b29sYmFyLmh0bWw(),init_toolbar(),i(),m=class DsToolbarStart{},m=s([r({selector:`[dsToolbarStart]`})],m),h=class DsToolbarCenter{},h=s([r({selector:`[dsToolbarCenter]`})],h),g=class DsToolbarEnd{},g=s([r({selector:`[dsToolbarEnd]`})],g),_=class DsToolbar{variant=a(`default`);size=a(void 0);ariaLabel=a(`Toolbar`);sticky=a(!1);static propDecorators={variant:[{type:o,args:[{isSignal:!0,alias:`variant`,required:!1}]}],size:[{type:o,args:[{isSignal:!0,alias:`size`,required:!1}]}],ariaLabel:[{type:o,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}],sticky:[{type:o,args:[{isSignal:!0,alias:`sticky`,required:!1}]}]}},_=s([t({selector:`ds-toolbar`,template:f,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[p]})],_)})))()}var v,y,b,x;function init_toolbar_stories(){return(init_toolbar_stories=e((()=>{c(),u(),init_toolbar$1(),v={title:`Layout/Toolbar`,parameters:{docs:{description:{component:"`ds-toolbar` from `@design-system/layout` is a horizontal action bar with start, center, and end projection areas.\n\n### When to use\n\n- Use for page or panel action bars that group primary controls, filters, and overflow actions.\n\n### When not to use\n\n- Use `ds-tab-bar` or `ds-tabs` for navigation destinations, `ds-inline` for simple horizontal groups, and `ds-stack` for vertical layout.\n\n### How to use\n\n- Set `variant`, `sticky`, and `ariaLabel`; project content with `[dsToolbarStart]`, `[dsToolbarCenter]`, and `[dsToolbarEnd]`, or default content in the center area.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/layout/docs/design-system-components-layout.md\n- libs/design-system/navigation/docs/design-system-components-navigation.md"}}},component:_,args:{variant:`default`,ariaLabel:`Project toolbar`,sticky:!1},argTypes:{variant:{control:`select`,options:[`default`,`flat`,`raised`,`sunken`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}}},render:e=>({props:e,moduleMetadata:{imports:[_,m,h,g,l,d]},template:`
            <ds-toolbar [variant]="variant" [size]="size" [sticky]="sticky">
                <div dsToolbarStart style="display: flex; align-items: center; gap: var(--ds-space-2);">
                    <ds-icon-button icon="menu" label="Open navigation" />
                    <strong>Workspace</strong>
                </div>
                <span dsToolbarCenter style="color: var(--ds-color-text-muted); font-size: var(--ds-font-size-sm);">
                    Last saved a moment ago
                </span>
                <div dsToolbarEnd style="display: flex; align-items: center; gap: var(--ds-space-2);">
                    <ds-button variant="secondary">Share</ds-button>
                    <ds-button>Publish</ds-button>
                </div>
            </ds-toolbar>
        `})},y={},b={args:{variant:`raised`}},x=[`Default`,`Raised`],y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{}`,...y.parameters?.docs?.source}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "raised"
  }
}`,...b.parameters?.docs?.source}}}})))()}init_toolbar_stories();export{y as Default,b as Raised,x as __namedExportsOrder,v as default};