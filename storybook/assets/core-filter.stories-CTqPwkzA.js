import{i as e,n as t}from"./rolldown-runtime-vtgMY1y5.js";import{A as n,Dn as r,It as ee,J as i,L as a,Mn as o,Nt as s,P as c,U as l,X as u,et as te,j as d,kn as ne,q as re}from"./angular-platform-B6_R1CBT.js";import{n as ie,t as ae}from"./button-CrxXPe9B.js";import{n as oe,t as se}from"./icon-button-DwsNiklU.js";import{n as ce,t as le}from"./empty-state-DL4YuOya.js";import{f as ue,l as de}from"./iframe-BGPT0t2b.js";import{a as fe,i as f,n as pe,r as me,t as he}from"./widget-story-host-D90pyyFC.js";import{a as ge,d as _e,f as ve,n as ye,o as be,t as xe}from"./interop-client-B9tBaDFb.js";import{i as Se,n as Ce,r as we,t as Te}from"./widget-state.service-gKHYwm8o.js";import{n as Ee,t as De}from"./persisted-widget-state-BvqKObeX.js";import{n as Oe,r as ke,t as Ae}from"./widget-content-phKe3iBJ.js";import{i as je,r as Me,t as Ne}from"./forms-CK6riIpP.js";import{n as Pe,t as Fe}from"./toggle-BsI9eu9F.js";import{n as Ie,t as Le}from"./chip-sNNjxXxN.js";import{n as p,t as m}from"./select-sODRZF0E.js";import{n as h,t as g}from"./autocomplete-DlXUfi2M.js";import{n as _,t as v}from"./inline-CX7ClOmE.js";import{n as y,t as b}from"./stack-o8ohnnfY.js";import{n as Re,t as ze}from"./accordion-76fQIf09.js";import{n as Be,r as Ve,t as He}from"./expansion-panel-Do-4bl6A.js";import{n as Ue,t as We}from"./message.model-DHlKPv8R.js";import{n as Ge,t as Ke}from"./datepicker-BgySWvj8.js";function widgetStateKey({widgetId:e,workspaceId:t}){return`${t}::${e}`}var x;function init_shared_state_service(){return(init_shared_state_service=t((()=>{o(),n(),x=class SharedStateService{widgetStates=ee(new Map,{debugName:`sharedState.widgetStates`});seedWidgetStates(e){this.widgetStates.update(t=>{let n=new Map(t);for(let t of e)n.set(widgetStateKey(t),t.state);return n})}setWidgetState(e,t){this.widgetStates.update(n=>{let r=new Map(n);return r.set(widgetStateKey(e),t),r})}readWidgetState(e){return this.widgetStates().get(widgetStateKey(e))}selectWidgetState(e,t){return a(()=>this.readWidgetState({widgetId:e(),workspaceId:t()}),{debugName:`sharedState.selectedWidgetState`})}clearWidgetState(e){this.widgetStates.update(t=>{let n=widgetStateKey(e);if(!t.has(n))return t;let r=new Map(t);return r.delete(n),r})}clearAllWidgetStates(){this.widgetStates.set(new Map)}},x=r([te()],x)})))()}var S;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvcmUtZmlsdGVyLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvcmUtZmlsdGVyLmh0bWw=t((()=>{S=`<app-widget-content>

    <ds-stack class="core-filter__layout" data-test="cfilter-layout" [gap]="3">
        <ds-inline
            class="core-filter__toolbar"
            data-test="cfilter-toolbar"
            align="end"
            [gap]="2"
            [wrap]="true"
        >
            <ds-select
                class="core-filter__add-filter"
                data-test="cfilter-add"
                [label]="copy.addFilterLabel"
                [placeholder]="addFilterPlaceholder()"
                [options]="store.inactiveFilterOptions()"
                [value]="selectedFilterKey()"
                [disabled]="store.inactiveFilterOptions().length === 0"
                (valueChange)="onAddFilter($event)"
            />
            @if (store.activeFilterCount() > 0) {
            <ds-button
                size="sm"
                variant="ghost"
                iconStart="trash"
                data-test="cfilter-clear-all"
                (clicked)="store.clearFilters()"
            >
                {{ copy.clearAllLabel }}
            </ds-button>
            }
        </ds-inline>

        @if (store.activeFilterEntries().length === 0) {
        <ds-empty-state
            data-test="cfilter-empty"
            icon="sliders"
            [fill]="true"
            [framed]="true"
            [heading]="copy.noFiltersHeading"
            [description]="copy.noFiltersDescription"
        />
        } @else {
        <ds-accordion [multi]="true" data-test="cfilter-accordion">
            @for (filter of store.activeFilterEntries(); track filter.key) {
            <ds-expansion-panel
                [attr.data-test]="'cfilter-panel-' + filter.key"
                variant="flat"
                [title]="filter.config.displayName"
                [expanded]="filter.config.expanded ?? false"
            >
                <ds-icon-button
                    dsExpansionPanelAction
                    icon="x"
                    size="sm"
                    [attr.data-test]="'cfilter-remove-' + filter.key"
                    [label]="removeFilterLabel(filter.config.displayName)"
                    (clicked)="store.removeFilter(filter.key)"
                />
                @switch (filter.key) { @case ("country") {
                <app-core-country-filter
                    [value]="filter.value"
                    (valueChange)="store.updateCountry($event)"
                />
                } @case ("date") {
                <app-core-date-filter
                    [value]="filter.value"
                    (valueChange)="store.updateDate($event)"
                />
                } @case ("industry") {
                <app-core-industry-filter
                    [value]="filter.value"
                    (valueChange)="store.updateIndustry($event)"
                />
                } @case ("company") {
                <app-core-company-filter
                    [value]="filter.value"
                    (valueChange)="store.updateCompany($event)"
                />
                } @case ("rating") {
                <app-core-rating-filter
                    [value]="filter.value"
                    (valueChange)="store.updateRating($event)"
                />
                } }
            </ds-expansion-panel>
            }
        </ds-accordion>
        }
    </ds-stack>

    <span
        widgetContentFooter
        class="core-filter__summary"
        data-test="cfilter-summary"
    >
        {{ store.filterCountLabel() }}
    </span>
    <ds-button
        widgetContentFooter
        variant="secondary"
        data-test="cfilter-broadcast"
        [disabled]="!store.canBroadcast()"
        (clicked)="broadcastFilters()"
    >
        {{ copy.broadcastLabel }}
    </ds-button>
</app-widget-content>
`})))()}var C;function init_core_filter(){return(init_core_filter=t((()=>{C=`:host{height:100%;min-height:0;display:block}.core-filter__layout{flex:auto;min-height:0}.core-filter__add-filter{flex:auto;min-width:0}.core-filter__summary{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal);text-overflow:ellipsis;white-space:nowrap;margin-right:auto;overflow:hidden}`})))()}var w;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvY29tcGFueS1maWx0ZXIvY29tcGFueS1maWx0ZXIuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvY29tcGFueS1maWx0ZXIvY29tcGFueS1maWx0ZXIuaHRtbA=t((()=>{w=`<ds-stack [gap]="2" data-test="cfilter-company">
    <ds-autocomplete
        data-test="cfilter-company-input"
        label="Companies"
        placeholder="Search companies"
        [minLength]="1"
        [options]="options()"
        [formControl]="searchControl"
        (optionSelected)="addCompany($event)"
    />
    @if (value().length > 0) {
    <ds-inline aria-label="Selected companies" [gap]="1" [wrap]="true">
        @for (company of value(); track company) {
        <ds-chip
            [attr.data-test]="'cfilter-company-' + company.toLowerCase().replace(' ', '-')"
            [label]="company"
            [interactive]="false"
            [selectable]="false"
            [removable]="true"
            removeLabel="Remove company"
            (removed)="removeCompany(company)"
        />
        }
    </ds-inline>
    }
</ds-stack>
`})))()}var T;function init_company_filter(){return(init_company_filter=t((()=>{T=`:host{display:block}`})))()}var E,D,O,k,A,j,M;function init_core_filter_options_constants(){return(init_core_filter_options_constants=t((()=>{E=[`United States`,`Canada`,`Mexico`,`United Kingdom`,`Germany`,`France`,`Italy`,`Spain`,`Australia`,`India`,`Japan`],D=[`Technology`,`Finance`,`Healthcare`,`Retail`,`Manufacturing`,`Energy`,`Telecommunications`,`Transportation`,`Real Estate`,`Education`,`Entertainment`],O=`Apple.Microsoft.Google.Amazon.Facebook.Tesla.Netflix.IBM.Intel.Oracle.Salesforce.Adobe.Cisco.Nvidia.Qualcomm.PayPal.Spotify.Snap.Zoom.Boeing.Dropbox.eBay.Ford.Hewlett-Packard.JPMorgan.Kellogg.LinkedIn.Motorola.OpenAI.Qualtrics.Reddit.Slack.Uber.Verizon.Walmart.Xerox.Yelp`.split(`.`),k=E.map(e=>({value:e,label:e})),A=D.map(e=>({value:e,label:e})),j=O.map(e=>({value:e,label:e})),M=[{key:`a`,label:`A`},{key:`b`,label:`B`},{key:`c`,label:`C`}]})))()}var N;function init_company_filter$1(){return(init_company_filter$1=t((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvY29tcGFueS1maWx0ZXIvY29tcGFueS1maWx0ZXIuaHRtbA(),init_company_filter(),n(),je(),h(),Ie(),_(),y(),init_core_filter_options_constants(),N=class CoreCompanyFilter{value=d.required();valueChange=c();searchControl=new Ne(``,{nonNullable:!0});options=a(()=>{let e=this.value();return j.filter(t=>!e.includes(t.value))},{debugName:`coreFilterCompany.options`});addCompany(e){this.value().includes(e.value)||this.valueChange.emit([...this.value(),e.value]),this.searchControl.setValue(``)}removeCompany(e){this.valueChange.emit(this.value().filter(t=>t!==e))}static propDecorators={value:[{type:i,args:[{isSignal:!0,alias:`value`,required:!0}]}],valueChange:[{type:u,args:[`valueChange`]}]}},N=r([l({selector:`app-core-company-filter`,imports:[g,Le,v,b,Me],template:w,styles:[T]})],N)})))()}var qe;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvY291bnRyeS1maWx0ZXIvY291bnRyeS1maWx0ZXIuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvY291bnRyeS1maWx0ZXIvY291bnRyeS1maWx0ZXIuaHRtbA=t((()=>{qe=`<ds-select
    data-test="cfilter-country"
    label="Countries"
    placeholder="Select countries"
    [multiple]="true"
    [clearable]="true"
    [options]="options"
    [value]="value()"
    (valueChange)="onValueChange($event)"
/>
`})))()}var P;function init_country_filter(){return(init_country_filter=t((()=>{P=`:host{display:block}`})))()}var F;function init_country_filter$1(){return(init_country_filter$1=t((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvY291bnRyeS1maWx0ZXIvY291bnRyeS1maWx0ZXIuaHRtbA(),init_country_filter(),n(),p(),init_core_filter_options_constants(),F=class CoreCountryFilter{value=d.required();valueChange=c();options=k;onValueChange(e){Array.isArray(e)?this.valueChange.emit(e.filter(e=>typeof e==`string`)):this.valueChange.emit(typeof e==`string`?[e]:[])}static propDecorators={value:[{type:i,args:[{isSignal:!0,alias:`value`,required:!0}]}],valueChange:[{type:u,args:[`valueChange`]}]}},F=r([l({selector:`app-core-country-filter`,imports:[m],template:qe,styles:[P]})],F)})))()}var I;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvZGF0ZS1maWx0ZXIvZGF0ZS1maWx0ZXIuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvZGF0ZS1maWx0ZXIvZGF0ZS1maWx0ZXIuaHRtbA=t((()=>{I=`<ds-datepicker
    data-test="cfilter-date"
    label="Date"
    placeholder="Select date"
    [clearable]="true"
    [value]="value()"
    (valueChange)="onValueChange($event)"
/>
`})))()}var L;function init_date_filter(){return(init_date_filter=t((()=>{L=`:host{display:block}`})))()}var R;function init_date_filter$1(){return(init_date_filter$1=t((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvZGF0ZS1maWx0ZXIvZGF0ZS1maWx0ZXIuaHRtbA(),init_date_filter(),n(),Ge(),R=class CoreDateFilter{value=d.required();valueChange=c();onValueChange(e){this.valueChange.emit(typeof e==`string`?e:null)}static propDecorators={value:[{type:i,args:[{isSignal:!0,alias:`value`,required:!0}]}],valueChange:[{type:u,args:[`valueChange`]}]}},R=r([l({selector:`app-core-date-filter`,imports:[Ke],template:I,styles:[L]})],R)})))()}var Je;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvaW5kdXN0cnktZmlsdGVyL2luZHVzdHJ5LWZpbHRlci5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvaW5kdXN0cnktZmlsdGVyL2luZHVzdHJ5LWZpbHRlci5odG1s=t((()=>{Je=`<ds-autocomplete
    data-test="cfilter-industry"
    label="Industry"
    placeholder="Search industries"
    [minLength]="1"
    [clearable]="true"
    [options]="options"
    [value]="value()"
    (valueChange)="onValueChange($event)"
/>
`})))()}var Ye;function init_industry_filter(){return(init_industry_filter=t((()=>{Ye=`:host{display:block}`})))()}var z;function init_industry_filter$1(){return(init_industry_filter$1=t((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvaW5kdXN0cnktZmlsdGVyL2luZHVzdHJ5LWZpbHRlci5odG1s(),init_industry_filter(),n(),h(),init_core_filter_options_constants(),z=class CoreIndustryFilter{value=d.required();valueChange=c();options=A;onValueChange(e){this.valueChange.emit(e)}static propDecorators={value:[{type:i,args:[{isSignal:!0,alias:`value`,required:!0}]}],valueChange:[{type:u,args:[`valueChange`]}]}},z=r([l({selector:`app-core-industry-filter`,imports:[g],template:Je,styles:[Ye]})],z)})))()}var Xe;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvcmF0aW5nLWZpbHRlci9yYXRpbmctZmlsdGVyLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvcmF0aW5nLWZpbHRlci9yYXRpbmctZmlsdGVyLmh0bWw=t((()=>{Xe=`<ds-inline
    aria-label="Rating"
    data-test="cfilter-rating"
    [gap]="4"
    [wrap]="true"
>
    @for (option of options; track option.key) {
    <ds-toggle
        [attr.data-test]="'cfilter-rating-' + option.key"
        [label]="option.label"
        [checked]="value()[option.key]"
        (changed)="setRating(option.key, $event)"
    />
    }
</ds-inline>
`})))()}var Ze;function init_rating_filter(){return(init_rating_filter=t((()=>{Ze=`:host{display:block}`})))()}var B;function init_rating_filter$1(){return(init_rating_filter$1=t((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvcmF0aW5nLWZpbHRlci9yYXRpbmctZmlsdGVyLmh0bWw(),init_rating_filter(),n(),Pe(),_(),init_core_filter_options_constants(),B=class CoreRatingFilter{value=d.required();valueChange=c();options=M;setRating(e,t){this.valueChange.emit({...this.value(),[e]:t})}static propDecorators={value:[{type:i,args:[{isSignal:!0,alias:`value`,required:!0}]}],valueChange:[{type:u,args:[`valueChange`]}]}},B=r([l({selector:`app-core-rating-filter`,imports:[v,Fe],template:Xe,styles:[Ze]})],B)})))()}var Qe,$e,et;function init_core_filter_constants(){return(init_core_filter_constants=t((()=>{Qe={activeFilters:{}},$e=`filters`,et={addFilterLabel:`Add filter`,addFilterPlaceholder:`Choose a filter`,allFiltersAddedPlaceholder:`All filters added`,clearAllLabel:`Clear all`,noFiltersHeading:`No active filters`,noFiltersDescription:`Add a filter to start refining results, then expand a filter to set its values.`,broadcastLabel:`Broadcast filters`}})))()}function isCoreFilterKey(e){return typeof e==`string`&&tt.has(e)}var V,tt;function init_core_filter_keys_constants(){return(init_core_filter_keys_constants=t((()=>{V=[`country`,`date`,`industry`,`company`,`rating`],tt=new Set(V)})))()}var H,nt,rt;function init_core_filter_defaults_constants(){return(init_core_filter_defaults_constants=t((()=>{H={country:{displayName:`Country`,expanded:!0},date:{displayName:`Date`},industry:{displayName:`Industry`},company:{displayName:`Company`},rating:{displayName:`Rating`}},nt={a:!1,b:!1,c:!1},rt={country:()=>[],date:()=>null,industry:()=>``,company:()=>[],rating:()=>({...nt})}})))()}function isCoreFilterValue(e,t){switch(e){case`country`:case`company`:return isStringArray(t);case`date`:return t===null||typeof t==`string`;case`industry`:return typeof t==`string`;case`rating`:return isCoreRatingValue(t)}}function isCoreRatingValue(e){return isRecord$1(e)?typeof e.a==`boolean`&&typeof e.b==`boolean`&&typeof e.c==`boolean`:!1}function isStringArray(e){return Array.isArray(e)&&e.every(e=>typeof e==`string`)}function isRecord$1(e){return typeof e==`object`&&!!e}function init_core_filter_option_model(){return(init_core_filter_option_model=t((()=>{e(isRecord$1,`isRecord`)})))()}function parseCoreFilterWidgetState(e,t){if(t===1)return isCoreFilterWidgetState(e)?e:void 0}function isCoreFilterWidgetState(e){return isRecord(e)?isCoreSavedFilters(e.activeFilters):!1}function isCoreSavedFilters(e){return isRecord(e)?V.every(t=>{let n=e[t];return n===void 0||isCoreFilterValue(t,n)}):!1}function isRecord(e){return typeof e==`object`&&!!e}function init_core_filter_widget_model(){return(init_core_filter_widget_model=t((()=>{init_core_filter_constants(),init_core_filter_keys_constants(),init_core_filter_option_model()})))()}function buildCoreFilterBroadcast(e){let t=[];e.country&&e.country.length>0&&t.push({key:`country`,displayName:H.country.displayName,summary:e.country.join(`, `)}),e.date&&t.push({key:`date`,displayName:H.date.displayName,summary:e.date}),e.industry&&e.industry.trim().length>0&&t.push({key:`industry`,displayName:H.industry.displayName,summary:e.industry}),e.company&&e.company.length>0&&t.push({key:`company`,displayName:H.company.displayName,summary:e.company.join(`, `)});let n=selectedRatingLabels(e.rating);return n.length>0&&t.push({key:`rating`,displayName:H.rating.displayName,summary:n.join(`, `)}),t}function formatCoreFilterBroadcast(e){return e.map(e=>`${e.displayName}: ${e.summary}`).join(`; `)}function selectedRatingLabels(e){return e?M.filter(t=>e[t.key]).map(e=>e.label):[]}function init_core_filter_broadcast(){return(init_core_filter_broadcast=t((()=>{init_core_filter_defaults_constants(),init_core_filter_options_constants()})))()}function normalizeCoreSavedFilters(e){if(!e||!isCoreFilterWidgetState(e))return{};let t=e.activeFilters;return{...t.country===void 0?{}:{country:[...t.country]},...t.date===void 0?{}:{date:t.date},...t.industry===void 0?{}:{industry:t.industry},...t.company===void 0?{}:{company:[...t.company]},...t.rating===void 0?{}:{rating:{...t.rating}}}}function withCoreFilterValue(e,t,n){let r={...e};return r[t]=n,r}function withoutCoreFilter(e,t){let n={...e};return delete n[t],n}function init_core_filter_state(){return(init_core_filter_state=t((()=>{init_core_filter_widget_model()})))()}var U;function init_core_filter_store(){return(init_core_filter_store=t((()=>{o(),n(),Ee(),Ce(),init_core_filter_constants(),init_core_filter_defaults_constants(),init_core_filter_keys_constants(),init_core_filter_widget_model(),init_core_filter_broadcast(),init_core_filter_state(),U=class CoreFilterStore{widgetState=s(Te);connectedHostState;persistedStateKey;persisted=new De({service:this.widgetState,key:()=>this.currentKey(),schemaVersion:1,parse:parseCoreFilterWidgetState,fallback:()=>{let e=this.connectedHostState?.();return{activeFilters:normalizeCoreSavedFilters(isCoreFilterWidgetState(e)?e:Qe)}},debugName:`coreFilterStore.persisted`});activeFilters=a(()=>this.persisted.state().activeFilters,{debugName:`coreFilterStore.filters`});activeFilterEntries=a(()=>{let e=this.activeFilters(),t=[];return e.country!==void 0&&t.push({key:`country`,value:e.country,config:H.country}),e.date!==void 0&&t.push({key:`date`,value:e.date,config:H.date}),e.industry!==void 0&&t.push({key:`industry`,value:e.industry,config:H.industry}),e.company!==void 0&&t.push({key:`company`,value:e.company,config:H.company}),e.rating!==void 0&&t.push({key:`rating`,value:e.rating,config:H.rating}),t},{debugName:`coreFilterStore.activeFilterEntries`});activeFilterCount=a(()=>this.activeFilterEntries().length,{debugName:`coreFilterStore.activeFilterCount`});inactiveFilterOptions=a(()=>{let e=this.activeFilters();return V.filter(t=>e[t]===void 0).map(e=>({value:e,label:H[e].displayName}))},{debugName:`coreFilterStore.inactiveFilterOptions`});filterCountLabel=a(()=>{let e=this.activeFilterCount();return e===0?`No active filters`:`${e} active ${e===1?`filter`:`filters`}`},{debugName:`coreFilterStore.filterCountLabel`});broadcastPayload=a(()=>buildCoreFilterBroadcast(this.activeFilters()),{debugName:`coreFilterStore.broadcastPayload`});broadcastText=a(()=>formatCoreFilterBroadcast(this.broadcastPayload()),{debugName:`coreFilterStore.broadcastText`});canBroadcast=a(()=>this.broadcastPayload().length>0,{debugName:`coreFilterStore.canBroadcast`});bindHostState(e,t){this.connectedHostState=e,this.persistedStateKey=t}addFilter(e){let t=this.activeFilters();if(t[e]!==void 0)return;let n=rt[e]();this.setFilters(withCoreFilterValue(t,e,n))}removeFilter(e){let t=this.activeFilters();t[e]!==void 0&&this.setFilters(withoutCoreFilter(t,e))}clearFilters(){Object.keys(this.activeFilters()).length!==0&&this.setFilters({})}updateCountry(e){this.updateFilter(`country`,[...e])}updateDate(e){this.updateFilter(`date`,e)}updateIndustry(e){this.updateFilter(`industry`,e)}updateCompany(e){this.updateFilter(`company`,[...e])}updateRating(e){this.updateFilter(`rating`,{...e})}updateFilter(e,t){let n=this.activeFilters();n[e]!==void 0&&this.setFilters(withCoreFilterValue(n,e,t))}setFilters(e){this.persisted.update(()=>({activeFilters:e}))}currentKey(){if(!this.persistedStateKey)throw Error(`CoreFilterStore.bindHostState() must be called before reading persisted state.`);return this.persistedStateKey()}},U=r([re()],U)})))()}var W;function init_core_filter$1(){return(init_core_filter$1=t((()=>{o(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvcmUtZmlsdGVyLmh0bWw(),init_core_filter(),n(),ie(),ce(),oe(),p(),Re(),Ve(),_(),y(),be(),Ue(),xe(),init_shared_state_service(),_e(),we(),ke(),init_company_filter$1(),init_country_filter$1(),init_date_filter$1(),init_industry_filter$1(),init_rating_filter$1(),init_core_filter_constants(),init_core_filter_keys_constants(),init_core_filter_store(),W=class CoreFilter{host=d.required();identity=ve(this.host);sharedState=s(x);interop=ye(this.identity);store=s(U);copy=et;selectedFilterKey=ee(null,{debugName:`coreFilter.selectedFilterKey`});addFilterPlaceholder=a(()=>this.store.inactiveFilterOptions().length===0?this.copy.allFiltersAddedPlaceholder:this.copy.addFilterPlaceholder,{debugName:`coreFilter.addFilterPlaceholder`});constructor(){this.store.bindHostState(this.sharedState.selectWidgetState(this.identity.widgetId,this.identity.workspaceId),()=>Se({appId:this.identity.appId(),workspaceId:this.identity.workspaceId(),widgetId:this.identity.widgetId(),key:$e}))}onAddFilter(e){typeof e==`string`&&isCoreFilterKey(e)&&this.store.addFilter(e),this.selectedFilterKey.set(null)}removeFilterLabel(e){return`Remove ${e} filter`}broadcastFilters(){let e=this.store.broadcastText();e&&(this.interop.publish(We(ge.Info,{text:e})),this.host().onAction({type:`notify`,message:e}))}static ctorParameters=()=>[];static propDecorators={host:[{type:i,args:[{isSignal:!0,alias:`host`,required:!0}]}]}},W=r([l({selector:`app-core-filter`,imports:[Ae,Oe,ze,ae,le,He,Be,se,v,m,b,N,F,R,z,B],providers:[U],template:S,host:{"data-test":`cfilter-root`},styles:[C]}),ne(`design:paramtypes`,[])],W)})))()}var G;function init_core_filter_metadata(){return(init_core_filter_metadata=t((()=>{G={type:`core-filter`,name:`Core Filter`,description:`Composes country, date, industry, company, and rating filters in a collapsible form.`,category:`Forms`,tags:[`filters`,`form`,`query`],icon:`sliders`,iconTone:`primary`,defaultCols:4,defaultRows:5,publishes:[`message.info`],subscribes:[],hostContractRange:`^2.0.0`,requiredSingletons:{"@angular/core":`~22.3.0`,rxjs:`~7.8.0`,tslib:`^2.3.0`,"@interop/interop":`^0.0.0`,"@shared-state/shared-state":`^0.0.0`},stateSchemaVersion:1,frame:{hideHeader:!1,transparentBackground:!1}}})))()}function createCoreFilterStoryArgs(e={}){return pe(G,e)}var it,K,at;function init_core_filter_mocks(){return(init_core_filter_mocks=t((()=>{f(),init_core_filter_metadata(),{fn:it}=__STORYBOOK_MODULE_TEST__,K={desktop:{frameWidth:480,frameHeight:520},compact:{frameWidth:360,frameHeight:460},mobile:{frameWidth:358,frameHeight:520}},at=it().mockName(`core-filter.host.onAction`)})))()}var ot,q,J,Y,X,Z,Q,$;function init_core_filter_stories(){return(init_core_filter_stories=t((()=>{de(),f(),init_core_filter$1(),init_core_filter_metadata(),init_core_filter_mocks(),ot={title:`Widgets/Core/Data Discovery/Core Filter`,component:W,tags:[`autodocs`],decorators:[ue({imports:[he]})],parameters:{layout:`centered`,docs:{description:{component:G.description}}},args:createCoreFilterStoryArgs(),argTypes:fe,render:e=>({props:{component:W,host:me(G,e,{onAction:at}),frame:e,frameWidth:e.frameWidth,frameHeight:e.frameHeight},template:`
            <sb-widget-story-host
                [component]="component"
                [host]="host"
                [frame]="frame"
                [width]="frameWidth"
                [height]="frameHeight"
            />
        `})},q={},J={args:createCoreFilterStoryArgs({variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1})},Y={args:createCoreFilterStoryArgs(K.compact)},X={args:createCoreFilterStoryArgs({collapsed:!0})},Z={args:createCoreFilterStoryArgs({manageable:!0})},Q={args:createCoreFilterStoryArgs(K.mobile),parameters:{viewport:{defaultViewport:`mobilePortrait`}}},$=[`ResizableWidgetFrame`,`WindowFrame`,`CompactFrame`,`Collapsed`,`Manageable`,`MobileViewport`],q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: createCoreFilterStoryArgs({
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false
  })
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: createCoreFilterStoryArgs(CORE_FILTER_STORY_PRESETS.compact)
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: createCoreFilterStoryArgs({
    collapsed: true
  })
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  args: createCoreFilterStoryArgs({
    manageable: true
  })
}`,...Z.parameters?.docs?.source}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  args: createCoreFilterStoryArgs(CORE_FILTER_STORY_PRESETS.mobile),
  parameters: {
    viewport: {
      defaultViewport: "mobilePortrait"
    }
  }
}`,...Q.parameters?.docs?.source}}}})))()}init_core_filter_stories();export{X as Collapsed,Y as CompactFrame,Z as Manageable,Q as MobileViewport,q as ResizableWidgetFrame,J as WindowFrame,$ as __namedExportsOrder,ot as default};