import{i as e,n as t}from"./rolldown-runtime-vtgMY1y5.js";import{Ft as n,G as r,I as i,In as a,M as o,N as s,Nn as ee,Q as c,Rt as l,X as u,Y as te,jn as d,nt as ne,z as f}from"./angular-platform-DAXuvqrY.js";import{n as re,t as ie}from"./button-lU-jj0SM.js";import{n as ae,t as oe}from"./icon-button-DVknEHWm.js";import{n as se,t as ce}from"./empty-state-M1y48O36.js";import{l as le,p as ue,u as p}from"./iframe-Kq0ejUHf.js";import{a as de,i as fe,n as pe,o as me,r as he,s as ge,t as _e}from"./widget-story-host-DLmSyAcn.js";import{_ as ve,a as ye,d as be,i as xe,n as Se,o as Ce,r as we,t as Te,u as Ee,v as De}from"./interop-client-zFC7u20Y.js";import{i as Oe,n as ke,r as Ae,t as je}from"./widget-state.service-BbxtJhXO.js";import{n as Me,t as Ne}from"./persisted-widget-state-BEpzLU8p.js";import{n as Pe,r as Fe,t as Ie}from"./widget-content-lSYKgUfH.js";import{i as Le,r as Re,t as ze}from"./forms-DipA68P9.js";import{n as Be,t as Ve}from"./toggle-hMZnhjLI.js";import{n as He,t as Ue}from"./chip-CcY9oMuo.js";import{n as m,t as h}from"./select-DmXqemQ_.js";import{n as g,t as _}from"./autocomplete-B7aEqTEi.js";import{n as v,t as y}from"./inline-7OkkbXc_.js";import{n as b,t as x}from"./stack-CnJirOHt.js";import{n as We,t as Ge}from"./accordion-CIvSafHB.js";import{n as Ke,r as qe,t as Je}from"./expansion-panel-CZTZYCIX.js";import{n as Ye,t as Xe}from"./datepicker-ptasHlVG.js";function widgetStateKey({widgetId:e,workspaceId:t}){return`${t}::${e}`}var S;function init_shared_state_service(){return(init_shared_state_service=t((()=>{a(),o(),S=class SharedStateService{widgetStates=l(new Map,{debugName:`sharedState.widgetStates`});seedWidgetStates(e){this.widgetStates.update(t=>{let n=new Map(t);for(let t of e)n.set(widgetStateKey(t),t.state);return n})}setWidgetState(e,t){this.widgetStates.update(n=>{let r=new Map(n);return r.set(widgetStateKey(e),t),r})}readWidgetState(e){return this.widgetStates().get(widgetStateKey(e))}selectWidgetState(e,t){return f(()=>this.readWidgetState({widgetId:e(),workspaceId:t()}),{debugName:`sharedState.selectedWidgetState`})}clearWidgetState(e){this.widgetStates.update(t=>{let n=widgetStateKey(e);if(!t.has(n))return t;let r=new Map(t);return r.delete(n),r})}clearAllWidgetStates(){this.widgetStates.set(new Map)}},S=d([ne()],S)})))()}var C;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvcmUtZmlsdGVyLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvcmUtZmlsdGVyLmh0bWw=t((()=>{C=`<app-widget-content>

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
`})))()}var w;function init_core_filter(){return(init_core_filter=t((()=>{w=`:host{height:100%;min-height:0;display:block}.core-filter__layout{flex:auto;min-height:0}.core-filter__add-filter{flex:auto;min-width:0}.core-filter__summary{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-xs);line-height:var(--ds-line-height-normal);text-overflow:ellipsis;white-space:nowrap;margin-right:auto;overflow:hidden}`})))()}var T;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvY29tcGFueS1maWx0ZXIvY29tcGFueS1maWx0ZXIuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvY29tcGFueS1maWx0ZXIvY29tcGFueS1maWx0ZXIuaHRtbA=t((()=>{T=`<ds-stack [gap]="2" data-test="cfilter-company">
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
`})))()}var Ze;function init_company_filter(){return(init_company_filter=t((()=>{Ze=`:host{display:block}`})))()}var Qe,$e,et,tt,nt,rt,E;function init_core_filter_options_constants(){return(init_core_filter_options_constants=t((()=>{Qe=[`United States`,`Canada`,`Mexico`,`United Kingdom`,`Germany`,`France`,`Italy`,`Spain`,`Australia`,`India`,`Japan`],$e=[`Technology`,`Finance`,`Healthcare`,`Retail`,`Manufacturing`,`Energy`,`Telecommunications`,`Transportation`,`Real Estate`,`Education`,`Entertainment`],et=`Apple.Microsoft.Google.Amazon.Facebook.Tesla.Netflix.IBM.Intel.Oracle.Salesforce.Adobe.Cisco.Nvidia.Qualcomm.PayPal.Spotify.Snap.Zoom.Boeing.Dropbox.eBay.Ford.Hewlett-Packard.JPMorgan.Kellogg.LinkedIn.Motorola.OpenAI.Qualtrics.Reddit.Slack.Uber.Verizon.Walmart.Xerox.Yelp`.split(`.`),tt=Qe.map(e=>({value:e,label:e})),nt=$e.map(e=>({value:e,label:e})),rt=et.map(e=>({value:e,label:e})),E=[{key:`a`,label:`A`},{key:`b`,label:`B`},{key:`c`,label:`C`}]})))()}var D;function init_company_filter$1(){return(init_company_filter$1=t((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvY29tcGFueS1maWx0ZXIvY29tcGFueS1maWx0ZXIuaHRtbA(),init_company_filter(),o(),Le(),g(),He(),v(),b(),init_core_filter_options_constants(),D=class CoreCompanyFilter{value=s.required();valueChange=i();searchControl=new ze(``,{nonNullable:!0});options=f(()=>{let e=this.value();return rt.filter(t=>!e.includes(t.value))},{debugName:`coreFilterCompany.options`});addCompany(e){this.value().includes(e.value)||this.valueChange.emit([...this.value(),e.value]),this.searchControl.setValue(``)}removeCompany(e){this.valueChange.emit(this.value().filter(t=>t!==e))}static propDecorators={value:[{type:u,args:[{isSignal:!0,alias:`value`,required:!0}]}],valueChange:[{type:c,args:[`valueChange`]}]}},D=d([r({selector:`app-core-company-filter`,imports:[_,Ue,y,x,Re],template:T,styles:[Ze]})],D)})))()}var it;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvY291bnRyeS1maWx0ZXIvY291bnRyeS1maWx0ZXIuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvY291bnRyeS1maWx0ZXIvY291bnRyeS1maWx0ZXIuaHRtbA=t((()=>{it=`<ds-select
    data-test="cfilter-country"
    label="Countries"
    placeholder="Select countries"
    [multiple]="true"
    [clearable]="true"
    [options]="options"
    [value]="value()"
    (valueChange)="onValueChange($event)"
/>
`})))()}var at;function init_country_filter(){return(init_country_filter=t((()=>{at=`:host{display:block}`})))()}var O;function init_country_filter$1(){return(init_country_filter$1=t((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvY291bnRyeS1maWx0ZXIvY291bnRyeS1maWx0ZXIuaHRtbA(),init_country_filter(),o(),m(),init_core_filter_options_constants(),O=class CoreCountryFilter{value=s.required();valueChange=i();options=tt;onValueChange(e){Array.isArray(e)?this.valueChange.emit(e.filter(e=>typeof e==`string`)):this.valueChange.emit(typeof e==`string`?[e]:[])}static propDecorators={value:[{type:u,args:[{isSignal:!0,alias:`value`,required:!0}]}],valueChange:[{type:c,args:[`valueChange`]}]}},O=d([r({selector:`app-core-country-filter`,imports:[h],template:it,styles:[at]})],O)})))()}var ot;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvZGF0ZS1maWx0ZXIvZGF0ZS1maWx0ZXIuaHRtbA(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvZGF0ZS1maWx0ZXIvZGF0ZS1maWx0ZXIuaHRtbA=t((()=>{ot=`<ds-datepicker
    data-test="cfilter-date"
    label="Date"
    placeholder="Select date"
    [clearable]="true"
    [value]="value()"
    (valueChange)="onValueChange($event)"
/>
`})))()}var st;function init_date_filter(){return(init_date_filter=t((()=>{st=`:host{display:block}`})))()}var k;function init_date_filter$1(){return(init_date_filter$1=t((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvZGF0ZS1maWx0ZXIvZGF0ZS1maWx0ZXIuaHRtbA(),init_date_filter(),o(),Ye(),k=class CoreDateFilter{value=s.required();valueChange=i();onValueChange(e){this.valueChange.emit(typeof e==`string`?e:null)}static propDecorators={value:[{type:u,args:[{isSignal:!0,alias:`value`,required:!0}]}],valueChange:[{type:c,args:[`valueChange`]}]}},k=d([r({selector:`app-core-date-filter`,imports:[Xe],template:ot,styles:[st]})],k)})))()}var ct;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvaW5kdXN0cnktZmlsdGVyL2luZHVzdHJ5LWZpbHRlci5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvaW5kdXN0cnktZmlsdGVyL2luZHVzdHJ5LWZpbHRlci5odG1s=t((()=>{ct=`<ds-autocomplete
    data-test="cfilter-industry"
    label="Industry"
    placeholder="Search industries"
    [minLength]="1"
    [clearable]="true"
    [options]="options"
    [value]="value()"
    (valueChange)="onValueChange($event)"
/>
`})))()}var lt;function init_industry_filter(){return(init_industry_filter=t((()=>{lt=`:host{display:block}`})))()}var A;function init_industry_filter$1(){return(init_industry_filter$1=t((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvaW5kdXN0cnktZmlsdGVyL2luZHVzdHJ5LWZpbHRlci5odG1s(),init_industry_filter(),o(),g(),init_core_filter_options_constants(),A=class CoreIndustryFilter{value=s.required();valueChange=i();options=nt;onValueChange(e){this.valueChange.emit(e)}static propDecorators={value:[{type:u,args:[{isSignal:!0,alias:`value`,required:!0}]}],valueChange:[{type:c,args:[`valueChange`]}]}},A=d([r({selector:`app-core-industry-filter`,imports:[_],template:ct,styles:[lt]})],A)})))()}var ut;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvcmF0aW5nLWZpbHRlci9yYXRpbmctZmlsdGVyLmh0bWw(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvcmF0aW5nLWZpbHRlci9yYXRpbmctZmlsdGVyLmh0bWw=t((()=>{ut=`<ds-inline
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
`})))()}var dt;function init_rating_filter(){return(init_rating_filter=t((()=>{dt=`:host{display:block}`})))()}var j;function init_rating_filter$1(){return(init_rating_filter$1=t((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvbXBvbmVudHMvcmF0aW5nLWZpbHRlci9yYXRpbmctZmlsdGVyLmh0bWw(),init_rating_filter(),o(),Be(),v(),init_core_filter_options_constants(),j=class CoreRatingFilter{value=s.required();valueChange=i();options=E;setRating(e,t){this.valueChange.emit({...this.value(),[e]:t})}static propDecorators={value:[{type:u,args:[{isSignal:!0,alias:`value`,required:!0}]}],valueChange:[{type:c,args:[`valueChange`]}]}},j=d([r({selector:`app-core-rating-filter`,imports:[y,Ve],template:ut,styles:[dt]})],j)})))()}var ft,pt,mt;function init_core_filter_constants(){return(init_core_filter_constants=t((()=>{ft={activeFilters:{}},pt=`filters`,mt={addFilterLabel:`Add filter`,addFilterPlaceholder:`Choose a filter`,allFiltersAddedPlaceholder:`All filters added`,clearAllLabel:`Clear all`,noFiltersHeading:`No active filters`,noFiltersDescription:`Add a filter to start refining results, then expand a filter to set its values.`,broadcastLabel:`Broadcast filters`}})))()}function isCoreFilterKey(e){return typeof e==`string`&&ht.has(e)}var M,ht;function init_core_filter_keys_constants(){return(init_core_filter_keys_constants=t((()=>{M=[`country`,`date`,`industry`,`company`,`rating`],ht=new Set(M)})))()}var N,gt,_t;function init_core_filter_defaults_constants(){return(init_core_filter_defaults_constants=t((()=>{N={country:{displayName:`Country`,expanded:!0},date:{displayName:`Date`},industry:{displayName:`Industry`},company:{displayName:`Company`},rating:{displayName:`Rating`}},gt={a:!1,b:!1,c:!1},_t={country:()=>[],date:()=>null,industry:()=>``,company:()=>[],rating:()=>({...gt})}})))()}function isCoreFilterValue(e,t){switch(e){case`country`:case`company`:return isStringArray(t);case`date`:return t===null||typeof t==`string`;case`industry`:return typeof t==`string`;case`rating`:return isCoreRatingValue(t)}}function isCoreRatingValue(e){return isRecord$1(e)?typeof e.a==`boolean`&&typeof e.b==`boolean`&&typeof e.c==`boolean`:!1}function isStringArray(e){return Array.isArray(e)&&e.every(e=>typeof e==`string`)}function isRecord$1(e){return typeof e==`object`&&!!e}function init_core_filter_option_model(){return(init_core_filter_option_model=t((()=>{e(isRecord$1,`isRecord`)})))()}function parseCoreFilterWidgetState(e,t){if(t===1)return isCoreFilterWidgetState(e)?e:void 0}function isCoreFilterWidgetState(e){return isRecord(e)?isCoreSavedFilters(e.activeFilters):!1}function isCoreSavedFilters(e){return isRecord(e)?M.every(t=>{let n=e[t];return n===void 0||isCoreFilterValue(t,n)}):!1}function isRecord(e){return typeof e==`object`&&!!e}function init_core_filter_widget_model(){return(init_core_filter_widget_model=t((()=>{init_core_filter_constants(),init_core_filter_keys_constants(),init_core_filter_option_model()})))()}function buildCoreFilterBroadcast(e){let t=[];e.country&&e.country.length>0&&t.push({key:`country`,displayName:N.country.displayName,summary:e.country.join(`, `)}),e.date&&t.push({key:`date`,displayName:N.date.displayName,summary:e.date}),e.industry&&e.industry.trim().length>0&&t.push({key:`industry`,displayName:N.industry.displayName,summary:e.industry}),e.company&&e.company.length>0&&t.push({key:`company`,displayName:N.company.displayName,summary:e.company.join(`, `)});let n=selectedRatingLabels(e.rating);return n.length>0&&t.push({key:`rating`,displayName:N.rating.displayName,summary:n.join(`, `)}),t}function formatCoreFilterBroadcast(e){return e.map(e=>`${e.displayName}: ${e.summary}`).join(`; `)}function selectedRatingLabels(e){return e?E.filter(t=>e[t.key]).map(e=>e.label):[]}function init_core_filter_broadcast(){return(init_core_filter_broadcast=t((()=>{init_core_filter_defaults_constants(),init_core_filter_options_constants()})))()}function normalizeCoreSavedFilters(e){if(!e||!isCoreFilterWidgetState(e))return{};let t=e.activeFilters;return{...t.country===void 0?{}:{country:[...t.country]},...t.date===void 0?{}:{date:t.date},...t.industry===void 0?{}:{industry:t.industry},...t.company===void 0?{}:{company:[...t.company]},...t.rating===void 0?{}:{rating:{...t.rating}}}}function withCoreFilterValue(e,t,n){let r={...e};return r[t]=n,r}function withoutCoreFilter(e,t){let n={...e};return delete n[t],n}function init_core_filter_state(){return(init_core_filter_state=t((()=>{init_core_filter_widget_model()})))()}var P;function init_core_filter_store(){return(init_core_filter_store=t((()=>{a(),o(),Me(),ke(),init_core_filter_constants(),init_core_filter_defaults_constants(),init_core_filter_keys_constants(),init_core_filter_widget_model(),init_core_filter_broadcast(),init_core_filter_state(),P=class CoreFilterStore{widgetState=n(je);connectedHostState;persistedStateKey;persisted=new Ne({service:this.widgetState,key:()=>this.currentKey(),schemaVersion:1,parse:parseCoreFilterWidgetState,fallback:()=>{let e=this.connectedHostState?.();return{activeFilters:normalizeCoreSavedFilters(isCoreFilterWidgetState(e)?e:ft)}},debugName:`coreFilterStore.persisted`});activeFilters=f(()=>this.persisted.state().activeFilters,{debugName:`coreFilterStore.filters`});activeFilterEntries=f(()=>{let e=this.activeFilters(),t=[];return e.country!==void 0&&t.push({key:`country`,value:e.country,config:N.country}),e.date!==void 0&&t.push({key:`date`,value:e.date,config:N.date}),e.industry!==void 0&&t.push({key:`industry`,value:e.industry,config:N.industry}),e.company!==void 0&&t.push({key:`company`,value:e.company,config:N.company}),e.rating!==void 0&&t.push({key:`rating`,value:e.rating,config:N.rating}),t},{debugName:`coreFilterStore.activeFilterEntries`});activeFilterCount=f(()=>this.activeFilterEntries().length,{debugName:`coreFilterStore.activeFilterCount`});inactiveFilterOptions=f(()=>{let e=this.activeFilters();return M.filter(t=>e[t]===void 0).map(e=>({value:e,label:N[e].displayName}))},{debugName:`coreFilterStore.inactiveFilterOptions`});filterCountLabel=f(()=>{let e=this.activeFilterCount();return e===0?`No active filters`:`${e} active ${e===1?`filter`:`filters`}`},{debugName:`coreFilterStore.filterCountLabel`});broadcastPayload=f(()=>buildCoreFilterBroadcast(this.activeFilters()),{debugName:`coreFilterStore.broadcastPayload`});broadcastText=f(()=>formatCoreFilterBroadcast(this.broadcastPayload()),{debugName:`coreFilterStore.broadcastText`});canBroadcast=f(()=>this.broadcastPayload().length>0,{debugName:`coreFilterStore.canBroadcast`});bindHostState(e,t){this.connectedHostState=e,this.persistedStateKey=t}addFilter(e){let t=this.activeFilters();if(t[e]!==void 0)return;let n=_t[e]();this.setFilters(withCoreFilterValue(t,e,n))}removeFilter(e){let t=this.activeFilters();t[e]!==void 0&&this.setFilters(withoutCoreFilter(t,e))}clearFilters(){Object.keys(this.activeFilters()).length!==0&&this.setFilters({})}updateCountry(e){this.updateFilter(`country`,[...e])}updateDate(e){this.updateFilter(`date`,e)}updateIndustry(e){this.updateFilter(`industry`,e)}updateCompany(e){this.updateFilter(`company`,[...e])}updateRating(e){this.updateFilter(`rating`,{...e})}updateFilter(e,t){let n=this.activeFilters();n[e]!==void 0&&this.setFilters(withCoreFilterValue(n,e,t))}setFilters(e){this.persisted.update(()=>({activeFilters:e}))}currentKey(){if(!this.persistedStateKey)throw Error(`CoreFilterStore.bindHostState() must be called before reading persisted state.`);return this.persistedStateKey()}},P=d([te()],P)})))()}var F;function init_core_filter$1(){return(init_core_filter$1=t((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9hcHBzL3dpZGdldHMvY29yZS9kYXRhLWRpc2NvdmVyeS9jb3JlLWZpbHRlci9zcmMvYXBwL2NvcmUtZmlsdGVyLmh0bWw(),init_core_filter(),o(),re(),se(),ae(),m(),We(),qe(),v(),b(),be(),Ce(),Te(),init_shared_state_service(),ve(),Ae(),Fe(),init_company_filter$1(),init_country_filter$1(),init_date_filter$1(),init_industry_filter$1(),init_rating_filter$1(),init_core_filter_constants(),init_core_filter_keys_constants(),init_core_filter_store(),F=class CoreFilter{host=s.required();identity=De(this.host);sharedState=n(S);interop=Se(this.identity);store=n(P);copy=mt;selectedFilterKey=l(null,{debugName:`coreFilter.selectedFilterKey`});addFilterPlaceholder=f(()=>this.store.inactiveFilterOptions().length===0?this.copy.allFiltersAddedPlaceholder:this.copy.addFilterPlaceholder,{debugName:`coreFilter.addFilterPlaceholder`});constructor(){this.store.bindHostState(this.sharedState.selectWidgetState(this.identity.widgetId,this.identity.workspaceId),()=>Oe({appId:this.identity.appId(),workspaceId:this.identity.workspaceId(),widgetId:this.identity.widgetId(),key:pt}))}onAddFilter(e){typeof e==`string`&&isCoreFilterKey(e)&&this.store.addFilter(e),this.selectedFilterKey.set(null)}removeFilterLabel(e){return`Remove ${e} filter`}broadcastFilters(){let e=this.store.broadcastText();e&&(this.interop.publish(ye(Ee.Info,{text:e})),this.host().onAction({type:`notify`,message:e}))}static ctorParameters=()=>[];static propDecorators={host:[{type:u,args:[{isSignal:!0,alias:`host`,required:!0}]}]}},F=d([r({selector:`app-core-filter`,imports:[Ie,Pe,Ge,ie,ce,Je,Ke,oe,y,h,x,D,O,k,A,j],providers:[P],template:C,host:{"data-test":`cfilter-root`},styles:[w]}),ee(`design:paramtypes`,[])],F)})))()}var I;function init_core_filter_metadata(){return(init_core_filter_metadata=t((()=>{I={type:`core-filter`,name:`Core Filter`,description:`Composes country, date, industry, company, and rating filters in a collapsible form.`,category:`Forms`,tags:[`filters`,`form`,`query`],icon:`sliders`,iconTone:`primary`,defaultCols:4,defaultRows:5,publishes:[`message.info`],subscribes:[],hostContractRange:`^2.0.0`,requiredSingletons:{"@angular/core":`~22.3.0`,rxjs:`~7.8.0`,tslib:`^2.3.0`,"@interop/interop":`^0.0.0`,"@shared-state/shared-state":`^0.0.0`},stateSchemaVersion:1,frame:{hideHeader:!1,transparentBackground:!1}}})))()}var vt,yt;function init_core_filter_docs(){return(init_core_filter_docs=t((()=>{vt=[{packageName:`@design-system/ui`,className:`DsButton`,selector:`ds-button`},{packageName:`@design-system/ui`,className:`DsEmptyState`,selector:`ds-empty-state`},{packageName:`@design-system/ui`,className:`DsIconButton`,selector:`ds-icon-button`},{packageName:`@design-system/forms`,className:`DsSelect`,selector:`ds-select`},{packageName:`@design-system/forms`,className:`DsAutocomplete`,selector:`ds-autocomplete`},{packageName:`@design-system/forms`,className:`DsChip`,selector:`ds-chip`},{packageName:`@design-system/forms`,className:`DsToggle`,selector:`ds-toggle`},{packageName:`@design-system/disclosure`,className:`DsAccordion`,selector:`ds-accordion`},{packageName:`@design-system/disclosure`,className:`DsExpansionPanel`,selector:`ds-expansion-panel`},{packageName:`@design-system/disclosure`,className:`DsExpansionPanelAction`,selector:`[dsExpansionPanelAction]`},{packageName:`@design-system/layout`,className:`DsInline`,selector:`ds-inline`},{packageName:`@design-system/layout`,className:`DsStack`,selector:`ds-stack`},{packageName:`@design-system/pickers`,className:`DsDatepicker`,selector:`ds-datepicker`}],yt=[{name:`CoreFilter`,path:`apps/widgets/core/data-discovery/core-filter/src/app/core-filter.ts`,purpose:`Widget shell with add-filter select, clear all, accordion composition, footer summary, broadcast action, and host state binding.`},{name:`CoreFilterStore`,path:`apps/widgets/core/data-discovery/core-filter/src/app/state/core-filter.store.ts`,purpose:`Component-provided store exposing computed filter entries, options, labels, broadcast payloads, and mutating intents.`},{name:`CoreCountryFilter`,path:`apps/widgets/core/data-discovery/core-filter/src/app/components/country-filter/country-filter.ts`,purpose:`Multiple country select filter child component.`},{name:`CoreDateFilter`,path:`apps/widgets/core/data-discovery/core-filter/src/app/components/date-filter/date-filter.ts`,purpose:`Single datepicker filter child component storing an ISO date or null.`},{name:`CoreIndustryFilter`,path:`apps/widgets/core/data-discovery/core-filter/src/app/components/industry-filter/industry-filter.ts`,purpose:`Industry autocomplete filter child component.`},{name:`CoreCompanyFilter`,path:`apps/widgets/core/data-discovery/core-filter/src/app/components/company-filter/company-filter.ts`,purpose:`Company autocomplete and removable chip list filter child component.`},{name:`CoreRatingFilter`,path:`apps/widgets/core/data-discovery/core-filter/src/app/components/rating-filter/rating-filter.ts`,purpose:`Rating toggle filter child component for A, B, and C ratings.`},{name:`core-filter-state and core-filter-broadcast helpers`,path:`apps/widgets/core/data-discovery/core-filter/src/app/state`,purpose:`Pure helpers normalizing persisted filters, cloning updates, and formatting broadcast payloads.`},{name:`WidgetContent and WidgetContentFooter`,path:`libs/widget-frame/src/lib/widget-frame/widget-content.ts`,purpose:`Host frame content container and footer projection slot used by the widget shell.`}]})))()}var bt;function init_features_docs(){return(init_features_docs=t((()=>{bt=[`Adds and removes country, date, industry, company, and rating filters in an accordion form.`,`Country uses a multiple select, date a ds-datepicker, industry and company autocompletes, and rating three ds-toggle switches.`,`Company selections appear as removable ds-chip entries and are excluded from autocomplete suggestions.`,`Active filter count, footer summary, and Broadcast filters enablement derive from the store state.`,`Broadcast filters publishes an InteropMessageType.Info summary on the app channel and emits a notify host action.`,`Persisted filter state survives reload through PersistedWidgetState with host seed and default fallback.`]})))()}var xt;function init_host_contract_docs(){return(init_host_contract_docs=t((()=>{xt=[`Host inputs: appId, workspaceId, widgetId, onAction, optional readOnly, and optional dialog context (not consumed by this widget).`,`Host actions: broadcast emits a notify action with the filter summary through onAction.`,`Interop: Broadcast filters publishes InteropMessageType.Info with a text payload on the app channel.`,`State: filter state persists under widget state key filters with schema version 1, using host seed and default fallback.`,`Dialog context: not consumed; the widget is workspace-oriented.`]})))()}var St;function init_story_guide_docs(){return(init_story_guide_docs=t((()=>{St=[{name:`ResizableWidgetFrame`,description:`Metadata defaults with pixel sizing, drag resize, and frame chrome controls.`},{name:`WindowFrame`,description:`Host-owned dialog window chrome with move, maximize, and close controls.`},{name:`CompactFrame, Collapsed, Manageable, MobileViewport`,description:`Toolbar wrapping, collapsed workspace frame, manage actions, and mobile portrait layout.`},{name:`LoadingWorkspace, LoadingWindow, LoadingPreview`,description:`Frame loading state across workspace, window, and preview variants.`},{name:`LoadingContent`,description:`Pending seed state stub keeps the filter form in its empty content state.`},{name:`MockData`,description:`Seeded filter state renders all five filter panels with Actions spies for broadcast and interop.`},{name:`ErrorWorkspace, ErrorWindow`,description:`Frame error state with a Retry spy in workspace and window variants.`},{name:`ContentError`,description:`Failing seed-state stub shows the widget fallback content without breaking the frame.`}]})))()}var Ct;function init_docs(){return(init_docs=t((()=>{ge(),init_core_filter_metadata(),init_core_filter_docs(),init_features_docs(),init_host_contract_docs(),init_story_guide_docs(),Ct=me({metadata:I,features:bt,designSystemComponents:vt,customComponents:yt,hostContract:xt,storyGuide:St})})))()}var wt;function init_fixtures_mocks(){return(init_fixtures_mocks=t((()=>{wt={activeFilters:{country:[`United States`,`Germany`],date:`2026-12-16`,industry:`Technology`,company:[`Apple`,`Microsoft`],rating:{a:!0,b:!1,c:!0}}}})))()}var L,Tt,R,Et;function init_spies_mocks(){return(init_spies_mocks=t((()=>{({fn:L}=__STORYBOOK_MODULE_TEST__),Tt=L().mockName(`core-filter.host.onAction`),R=L().mockName(`core-filter.frame.onRetry`),Et=L().mockName(`core-filter.interop.publish`)})))()}function createSeededSharedStateService(e){let t=new S;if(e){let n={widgetId:`${I.type}-story`,workspaceId:`storybook`,state:e};t.seedWidgetStates([n])}return t}function createPendingSharedStateService(){return{selectWidgetState:()=>l(void 0)}}function createFailingSharedStateService(){return{selectWidgetState:()=>l(void 0),readWidgetState:()=>{throw Error(`Core filter seed state could not be loaded.`)}}}function createSpiedInteropService(){let e=new we,t=e.publish.bind(e);return e.publish=(e,n)=>{Et(e,n),t(e,n)},e}var Dt,Ot,kt;function init_providers_mocks(){return(init_providers_mocks=t((()=>{o(),xe(),init_shared_state_service(),init_core_filter_metadata(),init_fixtures_mocks(),init_spies_mocks(),Dt=[{provide:S,useValue:createSeededSharedStateService(wt)},{provide:we,useValue:createSpiedInteropService()}],Ot=[{provide:S,useValue:createPendingSharedStateService()}],kt=[{provide:S,useValue:createFailingSharedStateService()}]})))()}function createCoreFilterStoryArgs(e={}){return pe(I,e)}var z;function init_story_args_mocks(){return(init_story_args_mocks=t((()=>{fe(),init_core_filter_metadata(),z={desktop:{frameWidth:480,frameHeight:520},mockData:{frameWidth:560,frameHeight:620},compact:{frameWidth:360,frameHeight:460},mobile:{frameWidth:358,frameHeight:520}}})))()}function init_mocks(){return(init_mocks=t((()=>{init_providers_mocks(),init_spies_mocks(),init_story_args_mocks()})))()}var At,B,V,H,U,W,G,K,q,J,Y,X,Z,Q,$,jt;function init_core_filter_stories(){return(init_core_filter_stories=t((()=>{le(),fe(),init_core_filter$1(),init_core_filter_metadata(),init_docs(),init_mocks(),At={title:`Widgets/Core/Data Discovery/Core Filter`,component:F,tags:[`autodocs`],decorators:[ue({imports:[_e]})],parameters:{layout:`centered`,docs:{description:{component:Ct}}},args:createCoreFilterStoryArgs(),argTypes:de,render:e=>({props:{component:F,host:he(I,e,{onAction:Tt}),frame:e,frameWidth:e.frameWidth,frameHeight:e.frameHeight},template:`
            <sb-widget-story-host
                [component]="component"
                [host]="host"
                [frame]="frame"
                [width]="frameWidth"
                [height]="frameHeight"
            />
        `})},B={},V={args:createCoreFilterStoryArgs({variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1})},H={args:createCoreFilterStoryArgs(z.compact)},U={args:createCoreFilterStoryArgs({collapsed:!0})},W={args:createCoreFilterStoryArgs({manageable:!0})},G={args:createCoreFilterStoryArgs(z.mobile),parameters:{viewport:{defaultViewport:`mobilePortrait`}}},K={args:createCoreFilterStoryArgs({loading:!0})},q={args:createCoreFilterStoryArgs({variant:`window`,loading:!0,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1})},J={args:createCoreFilterStoryArgs({variant:`preview`,loading:!0})},Y={args:createCoreFilterStoryArgs(),decorators:[p({providers:Ot})]},X={args:createCoreFilterStoryArgs(z.mockData),decorators:[p({providers:Dt})]},Z={args:createCoreFilterStoryArgs({error:`The filter seed service did not respond within the expected time.`,showRetry:!0,onRetry:R})},Q={args:createCoreFilterStoryArgs({variant:`window`,movable:!0,canMaximize:!0,canClose:!0,collapsible:!1,manageable:!1,error:`The filter seed service did not respond within the expected time.`,showRetry:!0,onRetry:R})},$={args:createCoreFilterStoryArgs(),decorators:[p({providers:kt})]},jt=[`ResizableWidgetFrame`,`WindowFrame`,`CompactFrame`,`Collapsed`,`Manageable`,`MobileViewport`,`LoadingWorkspace`,`LoadingWindow`,`LoadingPreview`,`LoadingContent`,`MockData`,`ErrorWorkspace`,`ErrorWindow`,`ContentError`],B.parameters={...B.parameters,docs:{...B.parameters?.docs,source:{originalSource:`{}`,...B.parameters?.docs?.source}}},V.parameters={...V.parameters,docs:{...V.parameters?.docs,source:{originalSource:`{
  args: createCoreFilterStoryArgs({
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false
  })
}`,...V.parameters?.docs?.source}}},H.parameters={...H.parameters,docs:{...H.parameters?.docs,source:{originalSource:`{
  args: createCoreFilterStoryArgs(CORE_FILTER_STORY_PRESETS.compact)
}`,...H.parameters?.docs?.source}}},U.parameters={...U.parameters,docs:{...U.parameters?.docs,source:{originalSource:`{
  args: createCoreFilterStoryArgs({
    collapsed: true
  })
}`,...U.parameters?.docs?.source}}},W.parameters={...W.parameters,docs:{...W.parameters?.docs,source:{originalSource:`{
  args: createCoreFilterStoryArgs({
    manageable: true
  })
}`,...W.parameters?.docs?.source}}},G.parameters={...G.parameters,docs:{...G.parameters?.docs,source:{originalSource:`{
  args: createCoreFilterStoryArgs(CORE_FILTER_STORY_PRESETS.mobile),
  parameters: {
    viewport: {
      defaultViewport: "mobilePortrait"
    }
  }
}`,...G.parameters?.docs?.source}}},K.parameters={...K.parameters,docs:{...K.parameters?.docs,source:{originalSource:`{
  args: createCoreFilterStoryArgs({
    loading: true
  })
}`,...K.parameters?.docs?.source}}},q.parameters={...q.parameters,docs:{...q.parameters?.docs,source:{originalSource:`{
  args: createCoreFilterStoryArgs({
    variant: "window",
    loading: true,
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false
  })
}`,...q.parameters?.docs?.source}}},J.parameters={...J.parameters,docs:{...J.parameters?.docs,source:{originalSource:`{
  args: createCoreFilterStoryArgs({
    variant: "preview",
    loading: true
  })
}`,...J.parameters?.docs?.source}}},Y.parameters={...Y.parameters,docs:{...Y.parameters?.docs,source:{originalSource:`{
  args: createCoreFilterStoryArgs(),
  decorators: [applicationConfig({
    providers: CORE_FILTER_PENDING_CONTENT_PROVIDERS
  })]
}`,...Y.parameters?.docs?.source}}},X.parameters={...X.parameters,docs:{...X.parameters?.docs,source:{originalSource:`{
  args: createCoreFilterStoryArgs(CORE_FILTER_STORY_PRESETS.mockData),
  decorators: [applicationConfig({
    providers: CORE_FILTER_FIXTURE_PROVIDERS
  })]
}`,...X.parameters?.docs?.source}}},Z.parameters={...Z.parameters,docs:{...Z.parameters?.docs,source:{originalSource:`{
  args: createCoreFilterStoryArgs({
    error: "The filter seed service did not respond within the expected time.",
    showRetry: true,
    onRetry: coreFilterFrameRetryAction
  })
}`,...Z.parameters?.docs?.source}}},Q.parameters={...Q.parameters,docs:{...Q.parameters?.docs,source:{originalSource:`{
  args: createCoreFilterStoryArgs({
    variant: "window",
    movable: true,
    canMaximize: true,
    canClose: true,
    collapsible: false,
    manageable: false,
    error: "The filter seed service did not respond within the expected time.",
    showRetry: true,
    onRetry: coreFilterFrameRetryAction
  })
}`,...Q.parameters?.docs?.source}}},$.parameters={...$.parameters,docs:{...$.parameters?.docs,source:{originalSource:`{
  args: createCoreFilterStoryArgs(),
  decorators: [applicationConfig({
    providers: CORE_FILTER_FAILING_CONTENT_PROVIDERS
  })]
}`,...$.parameters?.docs?.source}}}})))()}init_core_filter_stories();export{U as Collapsed,H as CompactFrame,$ as ContentError,Q as ErrorWindow,Z as ErrorWorkspace,Y as LoadingContent,J as LoadingPreview,q as LoadingWindow,K as LoadingWorkspace,W as Manageable,G as MobileViewport,X as MockData,B as ResizableWidgetFrame,V as WindowFrame,jt as __namedExportsOrder,At as default};