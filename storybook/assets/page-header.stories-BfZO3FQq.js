import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{G as t,In as n,M as r,N as i,X as a,jn as o}from"./angular-platform-DAXuvqrY.js";import{n as s,t as c}from"./button-lU-jj0SM.js";import{n as l,t as u}from"./badge-CG0G2UW7.js";var d;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL3BhZ2UtaGVhZGVyL3BhZ2UtaGVhZGVyLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL3BhZ2UtaGVhZGVyL3BhZ2UtaGVhZGVyLmh0bWw=e((()=>{d=`<header class="ds-page-header">
    <div class="ds-page-header__heading-group">
        @switch (level()) { @case (2) {
        <h2 class="ds-page-header__heading" [attr.id]="headingId() ?? null">
            {{ heading() }}
        </h2>
        } @case (3) {
        <h3 class="ds-page-header__heading" [attr.id]="headingId() ?? null">
            {{ heading() }}
        </h3>
        } @default {
        <h1 class="ds-page-header__heading" [attr.id]="headingId() ?? null">
            {{ heading() }}
        </h1>
        } } @if (description()) {
        <p class="ds-page-header__description">{{ description() }}</p>
        }
    </div>
    <div class="ds-page-header__content"><ng-content /></div>
</header>
`})))()}var f;function init_page_header(){return(init_page_header=e((()=>{f=`:host{font-family:var(--ds-font-family);display:block}.ds-page-header{justify-content:space-between;align-items:flex-start;gap:var(--ds-space-4);flex-wrap:wrap;display:flex}.ds-page-header__heading-group{align-items:stretch;gap:var(--ds-space-2);flex-direction:column;min-width:0;display:flex}.ds-page-header__heading{color:var(--ds-color-text);font-size:var(--ds-font-size-2xl);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-tight);line-height:var(--ds-line-height-tight);margin:0}:host([data-level="2"]) .ds-page-header__heading{color:var(--ds-color-text);font-size:var(--ds-font-size-xl);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-tight);line-height:var(--ds-line-height-tight);margin:0}:host([data-level="3"]) .ds-page-header__heading{color:var(--ds-color-text);font-size:var(--ds-font-size-lg);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-tight);line-height:var(--ds-line-height-tight);margin:0}.ds-page-header__description{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-normal);max-width:62ch;margin:0}.ds-page-header__content{justify-content:flex-end;align-items:center;gap:var(--ds-space-2);flex-wrap:wrap;display:inline-flex}.ds-page-header__content:empty{display:none}`})))()}var p;function init_page_header$1(){return(init_page_header$1=e((()=>{n(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL3BhZ2UtaGVhZGVyL3BhZ2UtaGVhZGVyLmh0bWw(),init_page_header(),r(),p=class DsPageHeader{heading=i.required();headingId=i(void 0);description=i(void 0);level=i(1);size=i(void 0);static propDecorators={heading:[{type:a,args:[{isSignal:!0,alias:`heading`,required:!0}]}],headingId:[{type:a,args:[{isSignal:!0,alias:`headingId`,required:!1}]}],description:[{type:a,args:[{isSignal:!0,alias:`description`,required:!1}]}],level:[{type:a,args:[{isSignal:!0,alias:`level`,required:!1}]}],size:[{type:a,args:[{isSignal:!0,alias:`size`,required:!1}]}]}},p=o([t({selector:`ds-page-header`,template:d,host:{"[attr.data-level]":`level()`,"[attr.data-ds-density]":`size() ?? null`},styles:[f]})],p)})))()}var m,h,g,_;function init_page_header_stories(){return(init_page_header_stories=e((()=>{l(),s(),init_page_header$1(),m={title:`Components/Page Header`,parameters:{docs:{description:{component:"`ds-page-header` from `@design-system/ui` renders a page or section heading group with an optional id, description, heading level, and end-aligned projected content.\n\n### When to use\n\n- Use at the top of a page or major section for the primary heading, supporting description, and summary or action content.\n\n### When not to use\n\n- Use `ds-header` for compact card, dialog, and panel headers.\n- Use plain heading elements for simple in-content headings.\n\n### How to use\n\n- Set required `heading`, plus `headingId`, `description`, and `level`; projected content renders on the end side for summaries, badges, and actions.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/ui/docs/design-system-components-display.md\n- libs/design-system/ui/docs/design-system-components-containers.md"}}},component:p,args:{heading:`App directory`,headingId:void 0,description:`Browse and discover every app available in this showcase.`,level:1},argTypes:{heading:{control:`text`},description:{control:`text`},level:{control:`select`,options:[1,2,3]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}}},render:e=>({props:e,moduleMetadata:{imports:[p,u,c]},template:`
            <ds-page-header
                [heading]="heading"
                [description]="description"
                [level]="level"
                [size]="size"
            >
                <ds-badge variant="outline" [pill]="true">12 apps</ds-badge>
                <ds-button variant="primary" iconStart="plus">Create app</ds-button>
            </ds-page-header>
        `})},h={},g={args:{heading:`Favourites`,description:`Apps you starred for quick access.`,level:2}},_=[`Default`,`Section`],h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    heading: "Favourites",
    description: "Apps you starred for quick access.",
    level: 2
  }
}`,...g.parameters?.docs?.source}}}})))()}init_page_header_stories();export{h as Default,g as Section,_ as __namedExportsOrder,m as default};