import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{B as t,F as n,Nt as r,Ot as i,T as a,w as o}from"./angular-platform-T79an1Ps.js";import{n as s,t as c}from"./button-4QWwh3Gi.js";import{n as l,t as u}from"./badge-CCmjI-_t.js";var d;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL3BhZ2UtaGVhZGVyL3BhZ2UtaGVhZGVyLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL3BhZ2UtaGVhZGVyL3BhZ2UtaGVhZGVyLmh0bWw=e((()=>{d=`<header class="ds-page-header">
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
`})))()}var f;function init_page_header(){return(init_page_header=e((()=>{f=`:host{font-family:var(--ds-font-family);display:block}.ds-page-header{justify-content:space-between;align-items:flex-start;gap:var(--ds-space-4);flex-wrap:wrap;display:flex}.ds-page-header__heading-group{align-items:stretch;gap:var(--ds-space-2);flex-direction:column;min-width:0;display:flex}.ds-page-header__heading{color:var(--ds-color-text);font-size:var(--ds-font-size-2xl);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-tight);line-height:var(--ds-line-height-tight);margin:0}:host([data-level="2"]) .ds-page-header__heading{color:var(--ds-color-text);font-size:var(--ds-font-size-xl);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-tight);line-height:var(--ds-line-height-tight);margin:0}:host([data-level="3"]) .ds-page-header__heading{color:var(--ds-color-text);font-size:var(--ds-font-size-lg);font-weight:var(--ds-font-weight-semibold);letter-spacing:var(--ds-letter-spacing-tight);line-height:var(--ds-line-height-tight);margin:0}.ds-page-header__description{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-md);line-height:var(--ds-line-height-normal);max-width:62ch;margin:0}.ds-page-header__content{justify-content:flex-end;align-items:center;gap:var(--ds-space-2);flex-wrap:wrap;display:inline-flex}.ds-page-header__content:empty{display:none}`})))()}var p;function init_page_header$1(){return(init_page_header$1=e((()=>{r(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL3BhZ2UtaGVhZGVyL3BhZ2UtaGVhZGVyLmh0bWw(),init_page_header(),o(),p=class DsPageHeader{heading=a.required();headingId=a(void 0);description=a(void 0);level=a(1);size=a(void 0);static propDecorators={heading:[{type:t,args:[{isSignal:!0,alias:`heading`,required:!0}]}],headingId:[{type:t,args:[{isSignal:!0,alias:`headingId`,required:!1}]}],description:[{type:t,args:[{isSignal:!0,alias:`description`,required:!1}]}],level:[{type:t,args:[{isSignal:!0,alias:`level`,required:!1}]}],size:[{type:t,args:[{isSignal:!0,alias:`size`,required:!1}]}]}},p=i([n({selector:`ds-page-header`,template:d,host:{"[attr.data-level]":`level()`,"[attr.data-ds-density]":`size() ?? null`},styles:[f]})],p)})))()}var m,h,g,_;function init_page_header_stories(){return(init_page_header_stories=e((()=>{l(),s(),init_page_header$1(),m={title:`Components/Page Header`,component:p,args:{heading:`App directory`,headingId:void 0,description:`Browse and discover every app available in this showcase.`,level:1,size:`md`},argTypes:{heading:{control:`text`},description:{control:`text`},level:{control:`select`,options:[1,2,3]},size:{control:`select`,options:[`sm`,`md`,`lg`]}},render:e=>({props:e,moduleMetadata:{imports:[p,u,c]},template:`
            <ds-page-header
                [heading]="heading"
                [description]="description"
                [level]="level"
                [size]="size"
            >
                <ds-badge variant="outline" [pill]="true">12 apps</ds-badge>
                <ds-button variant="primary" iconStart="plus">Create app</ds-button>
            </ds-page-header>
        `})},h={},g={args:{heading:`Favourites`,description:`Apps you starred for quick access.`,level:2}},_=[`Default`,`Section`]})))()}init_page_header_stories();export{h as Default,g as Section,_ as __namedExportsOrder,m as default};