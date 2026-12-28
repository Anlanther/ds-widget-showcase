import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,Dn as n,E as r,J as i,Mn as a,Nt as o,U as s,W as c,b as l,d as u,j as d,m as f,tt as p}from"./angular-platform-B6_R1CBT.js";import{n as m,t as h}from"./badge-C1lfJ4ru.js";var g;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2RlZmluaXRpb24tbGlzdC9kZWZpbml0aW9uLWxpc3QuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2RlZmluaXRpb24tbGlzdC9kZWZpbml0aW9uLWxpc3QuaHRtbA=e((()=>{g=`<dl class="ds-definition-list">
    @for (item of items(); track item) {
    <div class="ds-definition-list__item">
        <dt class="ds-definition-list__label">{{ item.label() }}</dt>
        <dd class="ds-definition-list__value">
            <ng-container [ngTemplateOutlet]="item.template" />
        </dd>
    </div>
    }
</dl>
`})))()}var _;function init_definition_list(){return(init_definition_list=e((()=>{_=`:host{min-width:0;font-family:var(--ds-font-family);display:block}.ds-definition-list{align-items:stretch;gap:var(--ds-space-2);flex-direction:column;min-width:0;margin:0;padding:0;display:flex}.ds-definition-list__item{gap:var(--ds-space-2);grid-template-columns:minmax(110px,.7fr) minmax(0,1fr);min-width:0;display:grid}.ds-definition-list__label{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0}.ds-definition-list__value{min-width:0;color:var(--ds-color-text);font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-normal);overflow-wrap:anywhere;margin:0}@media (width<=720px){.ds-definition-list__item{gap:var(--ds-space-1);grid-template-columns:minmax(0,1fr)}}`})))()}var v,y;function init_definition_list$1(){return(init_definition_list$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2RlZmluaXRpb24tbGlzdC9kZWZpbml0aW9uLWxpc3QuaHRtbA(),init_definition_list(),u(),t(),v=class DsDefinitionItem{label=d.required();template=o(p);static propDecorators={label:[{type:i,args:[{isSignal:!0,alias:`label`,required:!0}]}]}},v=n([c({selector:`[dsDefinitionItem]`})],v),y=class DsDefinitionList{items=r(v);size=d(void 0);static propDecorators={items:[{type:l,args:[v,{isSignal:!0}]}],size:[{type:i,args:[{isSignal:!0,alias:`size`,required:!1}]}]}},y=n([s({selector:`ds-definition-list`,imports:[f],template:g,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[_]})],y)})))()}var b,x,S,C,w,T;function init_definition_list_stories(){return(init_definition_list_stories=e((()=>{m(),init_definition_list$1(),b={title:`Components/Definition List`,component:y,args:{size:`md`},argTypes:{size:{control:`select`,options:[`sm`,`md`,`lg`]}},render:e=>({props:e,moduleMetadata:{imports:[y,v,h]},template:`
            <ds-definition-list [size]="size">
                <ng-template dsDefinitionItem label="Status">Active</ng-template>
                <ng-template dsDefinitionItem label="Owner">
                    Platform Engineering
                </ng-template>
                <ng-template dsDefinitionItem label="Maintainers">
                    Platform Engineering, Design Systems
                </ng-template>
                <ng-template dsDefinitionItem label="Release">
                    <ds-badge variant="success">Available v1.2.0</ds-badge>
                </ng-template>
                <ng-template dsDefinitionItem label="Notes">
                    Definition values accept projected content, including badges,
                    conditional sections, pipes, and test attributes.
                </ng-template>
            </ds-definition-list>
        `})},x={},S={parameters:{viewport:{defaultViewport:`mobileSmall`}}},C={args:{size:`sm`}},w={args:{size:`lg`}},T=[`Default`,`Narrow`,`Small`,`Large`],x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  parameters: {
    viewport: {
      defaultViewport: "mobileSmall"
    }
  }
}`,...S.parameters?.docs?.source}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  args: {
    size: "sm"
  }
}`,...C.parameters?.docs?.source}}},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  args: {
    size: "lg"
  }
}`,...w.parameters?.docs?.source}}}})))()}init_definition_list_stories();export{x as Default,w as Large,S as Narrow,C as Small,T as __namedExportsOrder,b as default};