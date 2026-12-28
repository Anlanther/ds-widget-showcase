import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{A as t,Dn as n,J as r,L as i,Mn as a,Nt as o,U as s,j as c}from"./angular-platform-B6_R1CBT.js";import{n as l,r as u}from"./iframe-BGPT0t2b.js";var d;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2ljb24vaWNvbi5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2ljb24vaWNvbi5odG1s=e((()=>{d=`@if (icon(); as definition) {
    <svg
        [attr.viewBox]="definition.viewBox ?? '0 0 24 24'"
        [attr.fill]="definition.filled ? 'currentColor' : 'none'"
        [attr.stroke]="definition.filled ? 'none' : 'currentColor'"
        [attr.stroke-width]="definition.filled ? null : strokeWidth()"
        stroke-linecap="round"
        stroke-linejoin="round"
        aria-hidden="true"
        focusable="false"
    >
        @for (path of definition.paths; track $index) {
            <path [attr.d]="path" />
        }
    </svg>
}
`})))()}var f;function init_icon(){return(init_icon=e((()=>{f=`:host{width:var(--ds-icon-size,var(--ds-icon-size-md));height:var(--ds-icon-size,var(--ds-icon-size-md));vertical-align:middle;color:inherit;flex:none;justify-content:center;align-items:center;line-height:0;display:inline-flex}svg{width:100%;height:100%;display:block;overflow:visible}`})))()}var p,m;function init_icon$1(){return(init_icon$1=e((()=>{a(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2ljb24vaWNvbi5odG1s(),init_icon(),t(),u(),p=[`xs`,`sm`,`md`,`lg`,`xl`],m=class DsIcon{designSystem=o(l);name=c.required();size=c(void 0);label=c(void 0);color=c(void 0);strokeWidth=c(1.75);icon=i(()=>this.designSystem.getIcon(this.name()));sizeCss=i(()=>{let e=this.size();return e==null?null:typeof e==`number`?`${e}px`:p.includes(e)?`var(--ds-icon-size-${e})`:/^\d+(\.\d+)?$/.test(e)?`${e}px`:e});static propDecorators={name:[{type:r,args:[{isSignal:!0,alias:`name`,required:!0}]}],size:[{type:r,args:[{isSignal:!0,alias:`size`,required:!1}]}],label:[{type:r,args:[{isSignal:!0,alias:`label`,required:!1}]}],color:[{type:r,args:[{isSignal:!0,alias:`color`,required:!1}]}],strokeWidth:[{type:r,args:[{isSignal:!0,alias:`strokeWidth`,required:!1}]}]}},m=n([s({selector:`ds-icon`,template:d,host:{"[style.--ds-icon-size]":`sizeCss()`,"[style.color]":`color() ?? null`,"[attr.role]":`label() ? "img" : null`,"[attr.aria-label]":`label() ?? null`,"[attr.aria-hidden]":`label() ? null : "true"`},styles:[f]})],m)})))()}export{init_icon$1 as n,m as t};