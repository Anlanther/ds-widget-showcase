import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{B as t,F as n,Nt as r,Ot as i,T as a,dt as o,j as s,w as c}from"./angular-platform-T79an1Ps.js";import{n as l,t as u}from"./button-4QWwh3Gi.js";var d;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jaGVja2JveC10cmVlL2NoZWNrYm94LXRyZWUtc3VtbWFyeS5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jaGVja2JveC10cmVlL2NoZWNrYm94LXRyZWUtc3VtbWFyeS5odG1s=e((()=>{d=`<div class="ds-checkbox-tree-summary">
    @if (groups().length === 0) {
        <p class="ds-checkbox-tree-summary__empty">{{ emptyText() }}</p>
    } @else {
        <ul class="ds-checkbox-tree-summary__groups">
            @for (group of groups(); track group.rootId) {
                <li class="ds-checkbox-tree-summary__group">
                    <div class="ds-checkbox-tree-summary__header">
                        <span class="ds-checkbox-tree-summary__title">{{
                            group.rootName
                        }}</span>
                        <ds-button
                            variant="ghost"
                            [size]="size()"
                            [pressed]="isExpanded(group.rootId)"
                            [ariaLabel]="toggleLabel(group)"
                            (clicked)="toggleGroup(group.rootId)"
                        >
                            {{
                                isExpanded(group.rootId)
                                    ? hideLabel()
                                    : viewLabel()
                            }}
                        </ds-button>
                    </div>
                    @if (isExpanded(group.rootId)) {
                        <p class="ds-checkbox-tree-summary__items">
                            {{ itemNames(group.items) }}
                        </p>
                    }
                </li>
            }
        </ul>
    }
</div>
`})))()}var f;function init_checkbox_tree_summary(){return(init_checkbox_tree_summary=e((()=>{f=`:host{font-family:var(--ds-font-family);display:block}.ds-checkbox-tree-summary{gap:var(--ds-space-2);flex-direction:column;min-width:0;display:flex}.ds-checkbox-tree-summary__empty{color:var(--ds-color-text-subtle);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);margin:0}.ds-checkbox-tree-summary__groups{gap:var(--ds-space-1);flex-direction:column;margin:0;padding:0;list-style:none;display:flex}.ds-checkbox-tree-summary__group{gap:var(--ds-space-1);flex-direction:column;min-width:0;display:flex}.ds-checkbox-tree-summary__header{justify-content:space-between;align-items:center;gap:var(--ds-space-2);min-width:0;display:flex}.ds-checkbox-tree-summary__title{min-width:0;color:var(--ds-color-text);font-size:var(--ds-font-size-sm);font-weight:var(--ds-font-weight-medium);line-height:var(--ds-line-height-tight);text-overflow:ellipsis;white-space:nowrap;overflow:hidden}.ds-checkbox-tree-summary__items{color:var(--ds-color-text-muted);font-size:var(--ds-font-size-sm);line-height:var(--ds-line-height-normal);overflow-wrap:anywhere;margin:0}`})))()}var p;function init_checkbox_tree_summary$1(){return(init_checkbox_tree_summary$1=e((()=>{r(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vZm9ybXMvc3JjL2xpYi9jaGVja2JveC10cmVlL2NoZWNrYm94LXRyZWUtc3VtbWFyeS5odG1s(),init_checkbox_tree_summary(),c(),l(),p=class DsCheckboxTreeSummary{expandedGroups=o(new Set);selection=a({});emptyText=a(`No filters selected`);viewLabel=a(`View`);hideLabel=a(`Hide`);size=a(void 0);groups=s(()=>{let e=[];for(let t of Object.values(this.selection())){if(!t||t.length===0)continue;let n=t[0];e.push({rootId:n.rootId,rootName:n.rootName,items:t})}return e});isExpanded(e){return this.expandedGroups().has(e)}toggleGroup(e){let t=new Set(this.expandedGroups());t.has(e)?t.delete(e):t.add(e),this.expandedGroups.set(t)}toggleLabel(e){return`${this.isExpanded(e.rootId)?this.hideLabel():this.viewLabel()} ${e.rootName}`}itemNames(e){return e.map(e=>e.name).join(`, `)}static propDecorators={selection:[{type:t,args:[{isSignal:!0,alias:`selection`,required:!1}]}],emptyText:[{type:t,args:[{isSignal:!0,alias:`emptyText`,required:!1}]}],viewLabel:[{type:t,args:[{isSignal:!0,alias:`viewLabel`,required:!1}]}],hideLabel:[{type:t,args:[{isSignal:!0,alias:`hideLabel`,required:!1}]}],size:[{type:t,args:[{isSignal:!0,alias:`size`,required:!1}]}]}},p=i([n({selector:`ds-checkbox-tree-summary`,imports:[u],template:d,host:{"[attr.data-ds-density]":`size() ?? null`},styles:[f]})],p)})))()}export{init_checkbox_tree_summary$1 as n,p as t};