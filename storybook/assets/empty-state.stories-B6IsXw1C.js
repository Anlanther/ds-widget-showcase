import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{B as t,F as n,Nt as r,Ot as i,T as a,w as o}from"./angular-platform-T79an1Ps.js";import{n as s,t as c}from"./spinner-BtS_-xxz.js";import{n as l,t as u}from"./button-4QWwh3Gi.js";import{n as d,t as f}from"./icon-tile-DkLd08L6.js";var p;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2VtcHR5LXN0YXRlL2VtcHR5LXN0YXRlLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2VtcHR5LXN0YXRlL2VtcHR5LXN0YXRlLmh0bWw=e((()=>{p=`<div class="ds-empty-state">
    @if (loading()) {
    <ds-spinner size="md" [label]="loadingLabel()" />
    } @else if (icon()) {
    <ds-icon-tile [icon]="icon()!" [tone]="tone()" scale="lg" />
    } @if (heading()) {
    <h2 class="ds-empty-state__heading">{{ heading() }}</h2>
    } @if (description()) {
    <p class="ds-empty-state__description">{{ description() }}</p>
    }
    <div class="ds-empty-state__actions"><ng-content /></div>
</div>
`})))()}var m;function init_empty_state(){return(init_empty_state=e((()=>{m=`:host{color:var(--ds-color-text-muted);font-family:var(--ds-font-family);display:block}:host([data-fill=true]){flex:1;min-width:0;min-height:0;display:flex}.ds-empty-state{box-sizing:border-box;justify-content:center;align-items:center;gap:var(--ds-space-3);min-width:0;padding:var(--ds-space-6) var(--ds-space-5);text-align:center;flex-direction:column;display:flex}:host([data-framed=true]) .ds-empty-state{border:1px dashed var(--ds-color-border);border-radius:var(--ds-radius-lg);background:var(--ds-color-surface)}:host([data-fill=true]) .ds-empty-state{flex:1;width:100%;min-height:0;overflow:auto}.ds-empty-state ds-spinner{color:var(--ds-color-primary)}.ds-empty-state__heading{color:var(--ds-color-text);font-size:var(--ds-font-size-lg);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-tight);line-height:var(--ds-line-height-tight);margin:0}.ds-empty-state__description{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);max-width:52ch;margin:0}.ds-empty-state__actions{justify-content:center;align-items:center;gap:var(--ds-space-2);flex-wrap:wrap;display:inline-flex}.ds-empty-state__actions:empty{display:none}`})))()}var h;function init_empty_state$1(){return(init_empty_state$1=e((()=>{r(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2VtcHR5LXN0YXRlL2VtcHR5LXN0YXRlLmh0bWw(),init_empty_state(),o(),s(),d(),h=class DsEmptyState{loading=a(!1);loadingLabel=a(`Loading`);icon=a(void 0);tone=a(`neutral`);heading=a(void 0);description=a(void 0);framed=a(!1);fill=a(!1);size=a(void 0);static propDecorators={loading:[{type:t,args:[{isSignal:!0,alias:`loading`,required:!1}]}],loadingLabel:[{type:t,args:[{isSignal:!0,alias:`loadingLabel`,required:!1}]}],icon:[{type:t,args:[{isSignal:!0,alias:`icon`,required:!1}]}],tone:[{type:t,args:[{isSignal:!0,alias:`tone`,required:!1}]}],heading:[{type:t,args:[{isSignal:!0,alias:`heading`,required:!1}]}],description:[{type:t,args:[{isSignal:!0,alias:`description`,required:!1}]}],framed:[{type:t,args:[{isSignal:!0,alias:`framed`,required:!1}]}],fill:[{type:t,args:[{isSignal:!0,alias:`fill`,required:!1}]}],size:[{type:t,args:[{isSignal:!0,alias:`size`,required:!1}]}]}},h=i([n({selector:`ds-empty-state`,imports:[f,c],template:p,host:{"[attr.data-ds-density]":`size() ?? null`,"[attr.data-framed]":`framed() ? 'true' : null`,"[attr.data-fill]":`fill() ? 'true' : null`},styles:[m]})],h)})))()}var g,_,v,y,b;function init_empty_state_stories(){return(init_empty_state_stories=e((()=>{l(),init_empty_state$1(),g={title:`Components/Empty State`,component:h,args:{loading:!1,icon:`grid`,tone:`neutral`,heading:`Nothing here yet`,description:`Items you add will appear in this area.`,framed:!0,fill:!1,size:`md`},argTypes:{loading:{control:`boolean`},icon:{control:`text`},tone:{control:`select`,options:[`neutral`,`primary`,`success`,`warning`,`danger`,`info`,`outline`]},heading:{control:`text`},description:{control:`text`},framed:{control:`boolean`},fill:{control:`boolean`},size:{control:`select`,options:[`sm`,`md`,`lg`]}},render:e=>({props:e,moduleMetadata:{imports:[h,u]},template:`
            <ds-empty-state
                [loading]="loading"
                [loadingLabel]="'Loading'"
                [icon]="icon"
                [tone]="tone"
                [heading]="heading"
                [description]="description"
                [framed]="framed"
                [fill]="fill"
                [size]="size"
            >
                <ds-button variant="outline" iconStart="plus">
                    Add item
                </ds-button>
            </ds-empty-state>
        `})},_={},v={args:{loading:!0,heading:void 0,description:`Loading items`}},y={args:{icon:`alert-triangle`,tone:`danger`,heading:`Something went wrong`,description:`The items could not be loaded.`}},b=[`Default`,`Loading`,`ErrorState`]})))()}init_empty_state_stories();export{_ as Default,y as ErrorState,v as Loading,b as __namedExportsOrder,g as default};