import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{Ft as t,G as n,In as r,M as i,N as a,X as o,jn as s,z as c}from"./angular-platform-DAXuvqrY.js";import{n as l,r as u}from"./iframe-Kq0ejUHf.js";var d;function init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2ljb24vaWNvbi5odG1s(){return(init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2ljb24vaWNvbi5odG1s=e((()=>{d=`@if (icon(); as definition) {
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
`})))()}var f;function init_icon(){return(init_icon=e((()=>{f=`:host{width:var(--ds-icon-size,var(--ds-icon-size-md));height:var(--ds-icon-size,var(--ds-icon-size-md));vertical-align:middle;color:inherit;flex:none;justify-content:center;align-items:center;line-height:0;display:inline-flex}svg{width:100%;height:100%;display:block;overflow:visible}`})))()}var p,m;function init_icon$1(){return(init_icon$1=e((()=>{r(),init_vite_plugin_angular_raw_L2hvbWUvcnVubmVyL3dvcmsvZHMtd2lkZ2V0LXNob3djYXNlL2RzLXdpZGdldC1zaG93Y2FzZS9saWJzL2Rlc2lnbi1zeXN0ZW0vdWkvc3JjL2xpYi9jb21wb25lbnRzL2ljb24vaWNvbi5odG1s(),init_icon(),i(),u(),p=[`xs`,`sm`,`md`,`lg`,`xl`],m=class DsIcon{designSystem=t(l);name=a.required();size=a(void 0);label=a(void 0);color=a(void 0);strokeWidth=a(1.75);icon=c(()=>this.designSystem.getIcon(this.name()));sizeCss=c(()=>{let e=this.size();return e==null?null:typeof e==`number`?`${e}px`:p.includes(e)?`var(--ds-icon-size-${e})`:/^\d+(\.\d+)?$/.test(e)?`${e}px`:e});static propDecorators={name:[{type:o,args:[{isSignal:!0,alias:`name`,required:!0}]}],size:[{type:o,args:[{isSignal:!0,alias:`size`,required:!1}]}],label:[{type:o,args:[{isSignal:!0,alias:`label`,required:!1}]}],color:[{type:o,args:[{isSignal:!0,alias:`color`,required:!1}]}],strokeWidth:[{type:o,args:[{isSignal:!0,alias:`strokeWidth`,required:!1}]}]}},m=s([n({selector:`ds-icon`,template:d,host:{"[style.--ds-icon-size]":`sizeCss()`,"[style.color]":`color() ?? null`,"[attr.role]":`label() ? "img" : null`,"[attr.aria-label]":`label() ?? null`,"[attr.aria-hidden]":`label() ? null : "true"`},styles:[f]})],m)})))()}export{init_icon$1 as n,m as t};