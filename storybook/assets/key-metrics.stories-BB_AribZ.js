import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{G as t,In as n,M as r,N as i,X as a,jn as o,z as s}from"./angular-platform-DAXuvqrY.js";import{n as c,t as l}from"./badge-CG0G2UW7.js";import{i as u,t as d}from"./card-rYgx1ukL.js";import{c as f,l as p,p as m,s as h}from"./iframe-Kq0ejUHf.js";var g;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2tleS1tZXRyaWNzL2tleS1tZXRyaWNzLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2tleS1tZXRyaWNzL2tleS1tZXRyaWNzLmh0bWw=e((()=>{g=`<div
    class="ds-key-metrics"
    role="list"
    [attr.aria-label]="ariaLabel() ?? null"
    [style.grid-template-columns]="columnsCss()"
>
    <ng-content />
</div>
`})))()}var _;function init_key_metrics(){return(init_key_metrics=e((()=>{_=`:host{font-family:var(--ds-font-family);display:block}.ds-key-metrics{gap:var(--ds-key-metrics-gutter,var(--ds-space-3));min-width:0;display:grid}`})))()}var v;function init_key_metrics$1(){return(init_key_metrics$1=e((()=>{n(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2tleS1tZXRyaWNzL2tleS1tZXRyaWNzLmh0bWw(),init_key_metrics(),r(),v=class DsKeyMetrics{cols=i(`auto`);minColWidth=i(`150px`);gutter=i(`md`);size=i(void 0);ariaLabel=i(void 0);columnsCss=s(()=>{let e=this.cols();return e===`auto`?`repeat(auto-fill, minmax(min(100%, ${this.minColWidth()}), 1fr))`:`repeat(${Math.max(1,Math.floor(Number(e))||1)}, minmax(0, 1fr))`});gutterCss=s(()=>{let e=this.gutter();if(typeof e==`number`)return`var(--ds-space-${Math.min(8,Math.max(1,Math.floor(e)))})`;switch(e){case`none`:return`0px`;case`sm`:return`var(--ds-space-2)`;case`lg`:return`var(--ds-space-5)`;default:return`var(--ds-space-3)`}});static propDecorators={cols:[{type:a,args:[{isSignal:!0,alias:`cols`,required:!1}]}],minColWidth:[{type:a,args:[{isSignal:!0,alias:`minColWidth`,required:!1}]}],gutter:[{type:a,args:[{isSignal:!0,alias:`gutter`,required:!1}]}],size:[{type:a,args:[{isSignal:!0,alias:`size`,required:!1}]}],ariaLabel:[{type:a,args:[{isSignal:!0,alias:`ariaLabel`,required:!1}]}]}},v=o([t({selector:`ds-key-metrics`,template:g,host:{"[attr.data-ds-density]":`size() ?? null`,"[style.--ds-key-metrics-gutter]":`gutterCss()`},styles:[_]})],v)})))()}var y;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2tleS1tZXRyaWNzL2tleS1tZXRyaWMuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2tleS1tZXRyaWNzL2tleS1tZXRyaWMuaHRtbA=e((()=>{y=`<ds-card
    class="ds-key-metric__card"
    variant="outlined"
    padding="sm"
    [accentTone]="accentTone()"
>
    <div class="ds-key-metric__content">
        <div class="ds-key-metric__value">
            @if (value() !== undefined) { {{ value() }} } @else {
            <ng-content />
            }
        </div>
        <div class="ds-key-metric__label">{{ label() }}</div>
    </div>
</ds-card>
`})))()}var b;function init_key_metric(){return(init_key_metric=e((()=>{b=`:host{min-width:0;display:flex}.ds-key-metric__card{flex:1;min-width:0}.ds-key-metric__content{align-items:stretch;gap:var(--ds-space-1);flex-direction:column;min-width:0;display:flex}.ds-key-metric__value{color:var(--ds-color-text);font-size:var(--ds-font-size-lg);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-tight);line-height:var(--ds-line-height-tight);margin:0;line-height:1}.ds-key-metric__label{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal)}`})))()}var x;function init_key_metric$1(){return(init_key_metric$1=e((()=>{n(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2tleS1tZXRyaWNzL2tleS1tZXRyaWMuaHRtbA(),init_key_metric(),r(),u(),x=class DsKeyMetric{label=i.required();value=i(void 0);accentTone=i(void 0);testId=i(void 0);size=i(void 0);static propDecorators={label:[{type:a,args:[{isSignal:!0,alias:`label`,required:!0}]}],value:[{type:a,args:[{isSignal:!0,alias:`value`,required:!1}]}],accentTone:[{type:a,args:[{isSignal:!0,alias:`accentTone`,required:!1}]}],testId:[{type:a,args:[{isSignal:!0,alias:`testId`,required:!1}]}],size:[{type:a,args:[{isSignal:!0,alias:`size`,required:!1}]}]}},x=o([t({selector:`ds-key-metric`,imports:[d],template:y,host:{role:`listitem`,"[attr.data-ds-density]":`size() ?? null`,"[attr.data-test]":`testId() ?? null`},styles:[b]})],x)})))()}var S,C,w,T,E,D,O,k,A,j,M;function init_key_metrics_stories(){return(init_key_metrics_stories=e((()=>{p(),f(),c(),init_key_metric$1(),init_key_metrics$1(),S=Object.keys(h.accents),C=[{label:`Widgets`,value:6},{label:`Available in release`,value:5},{label:`With recorded usage`,value:4},{label:`Saved placements`,value:12},{label:`Deprecated or retired`,value:1},{label:`Without active release`,value:2}],w={title:`Components/Key Metrics`,parameters:{docs:{description:{component:"`ds-key-metrics` from `@design-system/ui` lays out responsive metric tiles built from projected `ds-key-metric` items, each showing a label and value or projected content.\n\n### When to use\n\n- Use for small groups of headline numeric metrics or summary counts that should stay readable at narrow widths.\n\n### When not to use\n\n- Use `ds-definition-list` for compact label and value facts, and `ds-table` for sortable comparisons.\n- Use `ds-card` for a single detailed metric panel.\n\n### How to use\n\n- On `ds-key-metrics`, set `cols`, `minColWidth`, `gutter`, and `ariaLabel`; project `ds-key-metric` items, each with required `label`, optional `value`, `accentTone`, and `testId`, or project custom value content.\n- Leave `size` on the metrics container unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/ui/docs/design-system-components-containers.md"}}},component:v,decorators:[m({imports:[x,l]})],args:{cols:`auto`,minColWidth:`150px`,gutter:`md`,accentTone:void 0},argTypes:{cols:{control:`select`,options:[`auto`,2,3]},minColWidth:{control:`text`},gutter:{control:`select`,options:[`none`,`sm`,`md`,`lg`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},accentTone:{control:`select`,options:S}},render:e=>({props:{...e,metrics:C},template:`
            <ds-key-metrics
                [cols]="cols"
                [minColWidth]="minColWidth"
                [gutter]="gutter"
                [size]="size"
                ariaLabel="Key metrics"
            >
                @for (metric of metrics; track metric.label) {
                    <ds-key-metric
                        [label]="metric.label"
                        [value]="metric.value"
                        [accentTone]="accentTone"
                    />
                }
            </ds-key-metrics>
        `})},T={},E={args:{cols:2}},D={args:{size:`sm`}},O={args:{size:`lg`}},k={args:{accentTone:`primary`}},A={parameters:{viewport:{defaultViewport:`mobileSmall`}}},j={render:()=>({props:{},template:`
            <ds-key-metrics ariaLabel="Status summary">
                <ds-key-metric label="Release status">
                    <ds-badge variant="success">Available</ds-badge>
                </ds-key-metric>
                <ds-key-metric label="Lifecycle status">
                    <ds-badge variant="warning">Deprecated</ds-badge>
                </ds-key-metric>
                <ds-key-metric label="Widgets" [value]="12" />
            </ds-key-metrics>
        `})},M=[`Default`,`FixedColumns`,`Small`,`Large`,`Accented`,`Narrow`,`ProjectedValues`],T.parameters={...T.parameters,docs:{...T.parameters?.docs,source:{originalSource:`{}`,...T.parameters?.docs?.source}}},E.parameters={...E.parameters,docs:{...E.parameters?.docs,source:{originalSource:`{
  args: {
    cols: 2
  }
}`,...E.parameters?.docs?.source}}},D.parameters={...D.parameters,docs:{...D.parameters?.docs,source:{originalSource:`{
  args: {
    size: "sm"
  }
}`,...D.parameters?.docs?.source}}},O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{
  args: {
    size: "lg"
  }
}`,...O.parameters?.docs?.source}}},k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
  args: {
    accentTone: "primary"
  }
}`,...k.parameters?.docs?.source}}},A.parameters={...A.parameters,docs:{...A.parameters?.docs,source:{originalSource:`{
  parameters: {
    viewport: {
      defaultViewport: "mobileSmall"
    }
  }
}`,...A.parameters?.docs?.source}}},j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  render: () => ({
    props: {},
    template: \`
            <ds-key-metrics ariaLabel="Status summary">
                <ds-key-metric label="Release status">
                    <ds-badge variant="success">Available</ds-badge>
                </ds-key-metric>
                <ds-key-metric label="Lifecycle status">
                    <ds-badge variant="warning">Deprecated</ds-badge>
                </ds-key-metric>
                <ds-key-metric label="Widgets" [value]="12" />
            </ds-key-metrics>
        \`
  })
}`,...j.parameters?.docs?.source}}}})))()}init_key_metrics_stories();export{k as Accented,T as Default,E as FixedColumns,O as Large,A as Narrow,j as ProjectedValues,D as Small,M as __namedExportsOrder,w as default};