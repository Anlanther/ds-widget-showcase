import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{B as t,F as n,Nt as r,Ot as i,T as a,at as o,b as s,h as c,w as l}from"./angular-platform-T79an1Ps.js";import{i as u,n as d,r as f,t as p}from"./expansion-panel-C-URg6xe.js";var m;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZGlzY2xvc3VyZS9zcmMvbGliL2FjY29yZGlvbi9hY2NvcmRpb24uaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZGlzY2xvc3VyZS9zcmMvbGliL2FjY29yZGlvbi9hY2NvcmRpb24uaHRtbA=e((()=>{m=`<div class="ds-accordion">
    <ng-content />
</div>
`})))()}var h;function init_accordion(){return(init_accordion=e((()=>{h=`:host{font-family:var(--ds-font-family);display:block}.ds-accordion{gap:var(--ds-space-2);flex-direction:column;min-width:0;display:flex}`})))()}var g;function init_accordion$1(){return(init_accordion$1=e((()=>{r(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZGlzY2xvc3VyZS9zcmMvbGliL2FjY29yZGlvbi9hY2NvcmRpb24uaHRtbA(),init_accordion(),l(),d(),u(),g=class DsAccordion{panels=s(p);multi=a(!1);size=a(void 0);isMulti(){return this.multi()}onPanelExpanded(e){if(!this.isMulti())for(let t of this.panels())t!==e&&t.expanded()&&t.expanded.set(!1)}static propDecorators={panels:[{type:c,args:[p,{isSignal:!0}]}],multi:[{type:t,args:[{isSignal:!0,alias:`multi`,required:!1}]}],size:[{type:t,args:[{isSignal:!0,alias:`size`,required:!1}]}]}},g=i([n({selector:`ds-accordion`,providers:[{provide:f,useExisting:o(()=>g)}],template:m,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[h]})],g)})))()}var _,v,y,b,x,S;function init_expansion_panel_stories(){return(init_expansion_panel_stories=e((()=>{init_accordion$1(),d(),_={title:`Disclosure/Expansion Panel`,component:p,args:{title:`Delivery options`,subtitle:`Choose when and how your order arrives.`,icon:`inbox`,expanded:!0,disabled:!1,hideToggle:!1,variant:`default`,size:`md`},argTypes:{variant:{control:`select`,options:[`default`,`flat`,`outlined`]},size:{control:`select`,options:[`sm`,`md`,`lg`]},expanded:{control:`boolean`}},render:e=>({props:{...e},moduleMetadata:{imports:[p]},template:`
            <ds-expansion-panel
                [(expanded)]="expanded"
                [title]="title"
                [subtitle]="subtitle"
                [icon]="icon"
                [disabled]="disabled"
                [hideToggle]="hideToggle"
                [variant]="variant"
                [size]="size"
            >
                <p style="margin: 0;">
                    Standard delivery takes 3 to 5 business days. Express delivery arrives next business day.
                </p>
            </ds-expansion-panel>
        `})},v={},y={args:{expanded:!1}},b={args:{disabled:!0}},x={render:()=>({props:{accountOpen:!0,billingOpen:!1,multi:!1},moduleMetadata:{imports:[g,p]},template:`
            <ds-accordion [multi]="multi">
                <ds-expansion-panel
                    title="Account"
                    subtitle="Profile and login details"
                    [(expanded)]="accountOpen"
                >
                    <p style="margin: 0;">Manage your profile, email address, and password.</p>
                </ds-expansion-panel>
                <ds-expansion-panel
                    title="Billing"
                    subtitle="Plans and invoices"
                    [(expanded)]="billingOpen"
                >
                    <p style="margin: 0;">Update payment methods and download invoices.</p>
                </ds-expansion-panel>
                <ds-expansion-panel title="Notifications" subtitle="Email preferences">
                    <p style="margin: 0;">Choose which updates you want to receive.</p>
                </ds-expansion-panel>
            </ds-accordion>
        `})},S=[`Default`,`Collapsed`,`Disabled`,`Accordion`]})))()}init_expansion_panel_stories();export{x as Accordion,y as Collapsed,v as Default,b as Disabled,S as __namedExportsOrder,_ as default};