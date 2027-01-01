import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{G as t,In as n,M as r,N as i,X as a,h as o,jn as s,p as c,z as l}from"./angular-platform-DAXuvqrY.js";import{a as u,i as d}from"./widget-content-lSYKgUfH.js";function buildWhatItIsSection(e){return[`# ${e.name}`,``,`## What it is`,``,e.description,``,`Widget type \`${e.type}\`, category ${e.category}, tags ${e.tags.map(e=>`\`${e}\``).join(`, `)}.`].join(`
`)}function buildComponentTable(e){return`| Package | Class | Selector |
| --- | --- | --- |\n${e.map(e=>`| \`${e.packageName}\` | \`${e.className}\` | \`${e.selector}\` |`).join(`
`)}`}function buildCustomTable(e){return`| Component | Path | Purpose |
| --- | --- | --- |\n${e.map(e=>`| ${e.name} | \`${e.path}\` | ${e.purpose} |`).join(`
`)}`}function buildStoryGuideTable(e){return`| Story | Purpose |
| --- | --- |\n${e.map(e=>`| \`${e.name}\` | ${e.description} |`).join(`
`)}`}function buildWidgetStoryDocs(e){return[buildWhatItIsSection(e.metadata),[`## Features`,``,...e.features.map(e=>`- ${e}`)].join(`
`),[`## Design system components`,``,buildComponentTable(e.designSystemComponents)].join(`
`),[`## Custom components`,``,buildCustomTable(e.customComponents)].join(`
`),[`## Host contract`,``,...e.hostContract.map(e=>`- ${e}`)].join(`
`),[`## Story guide`,``,buildStoryGuideTable(e.storyGuide)].join(`
`)].join(`

`)}function init_widget_story_docs(){return(init_widget_story_docs=e((()=>{})))()}var f;function init__virtual_angular_jit_style_inline_00e6bf9aae082db9(){return(init__virtual_angular_jit_style_inline_00e6bf9aae082db9=e((()=>{f=`
            :host {
                display: block;
                max-width: 100%;
            }

            .widget-story-host__frame {
                box-sizing: border-box;
                max-width: 100%;
                min-width: 0;
                min-height: 0;
                overflow: hidden;
                resize: both;
                background: var(--ds-color-background);
            }

            .widget-story-host__frame app-widget-frame {
                display: block;
                width: 100%;
                height: 100%;
                min-width: 0;
                min-height: 0;
            }
        `})))()}var p;function init_widget_metadata(){return(init_widget_metadata=e((()=>{p={hideHeader:!1,transparentBackground:!1}})))()}function createWidgetStoryHostArgs(e,t={}){let n={...p,...e.frame};return{frameWidth:_,frameHeight:v,variant:`workspace`,title:e.name,subtitle:e.description,icon:e.icon,iconTone:e.iconTone,badge:void 0,badgeVariant:`neutral`,tags:e.tags,cols:e.defaultCols,rows:e.defaultRows,manageable:!1,collapsible:!0,collapsed:!1,hideHeader:n.hideHeader,transparentBackground:n.transparentBackground,movable:!1,maximized:!1,canMaximize:!1,canClose:!1,loading:!1,error:void 0,showRetry:!0,dialogContext:void 0,...t}}function createWidgetStoryHostInputs(e,t,n={}){let r=n.onAction??m().mockName(`${e.type}.host.onAction`);return{appId:n.appId??`storybook`,workspaceId:n.workspaceId??`storybook`,widgetId:n.widgetId??`${e.type}-story`,onAction:r,...t.dialogContext?{dialog:{context:t.dialogContext}}:{}}}var m,h,g,_,v,y,b;function init_widget_story_host(){return(init_widget_story_host=e((()=>{n(),init__virtual_angular_jit_style_inline_00e6bf9aae082db9(),c(),r(),init_widget_metadata(),u(),{fn:m}=__STORYBOOK_MODULE_TEST__,h=[`neutral`,`primary`,`success`,`warning`,`danger`,`info`,`outline`],g=[`workspace`,`window`,`preview`],_=720,v=520,y={frameWidth:{control:{type:`range`,min:320,max:1600,step:10}},frameHeight:{control:{type:`range`,min:240,max:1e3,step:10}},variant:{control:`select`,options:g},title:{control:`text`},subtitle:{control:`text`},icon:{control:`text`},iconTone:{control:`select`,options:h},badge:{control:`text`},badgeVariant:{control:`select`,options:h},tags:{control:`object`},cols:{control:{type:`number`,min:2,max:12}},rows:{control:{type:`number`,min:2,max:12}},manageable:{control:`boolean`},collapsible:{control:`boolean`},collapsed:{control:`boolean`},hideHeader:{control:`boolean`},transparentBackground:{control:`boolean`},movable:{control:`boolean`},maximized:{control:`boolean`},canMaximize:{control:`boolean`},canClose:{control:`boolean`},loading:{control:`boolean`},error:{control:`text`},showRetry:{control:`boolean`},onRetry:{control:!1,table:{disable:!0}},dialogContext:{control:`object`},host:{control:!1,table:{disable:!0}}},b=class WidgetStoryHost{component=i.required();host=i.required();frame=i.required();width=i(_);height=i(v);inputs=l(()=>({host:this.host()}));onFrameRetry(){this.frame().onRetry?.()}static propDecorators={component:[{type:a,args:[{isSignal:!0,alias:`component`,required:!0}]}],host:[{type:a,args:[{isSignal:!0,alias:`host`,required:!0}]}],frame:[{type:a,args:[{isSignal:!0,alias:`frame`,required:!0}]}],width:[{type:a,args:[{isSignal:!0,alias:`width`,required:!1}]}],height:[{type:a,args:[{isSignal:!0,alias:`height`,required:!1}]}]}},b=s([t({selector:`sb-widget-story-host`,imports:[o,d],template:`
        <div
            class="widget-story-host__frame"
            [style.width.px]="width()"
            [style.height.px]="height()"
        >
            <app-widget-frame
                data-test="wframe-root"
                [variant]="frame().variant"
                [title]="frame().title"
                [subtitle]="frame().subtitle"
                [icon]="frame().icon"
                [iconTone]="frame().iconTone"
                [badge]="frame().badge"
                [badgeVariant]="frame().badgeVariant"
                [tags]="frame().tags"
                [cols]="frame().cols"
                [rows]="frame().rows"
                [manageable]="frame().manageable"
                [collapsible]="frame().collapsible"
                [collapsed]="frame().collapsed"
                [hideHeader]="frame().hideHeader"
                [transparentBackground]="frame().transparentBackground"
                [movable]="frame().movable"
                [maximized]="frame().maximized"
                [canMaximize]="frame().canMaximize"
                [canClose]="frame().canClose"
                [loading]="frame().loading"
                [error]="frame().error || undefined"
                [showRetry]="frame().showRetry"
                (retry)="onFrameRetry()"
            >
                <ng-container
                    [ngComponentOutlet]="component()"
                    [ngComponentOutletInputs]="inputs()"
                ></ng-container>
            </app-widget-frame>
        </div>
    `,styles:[f]})],b)})))()}export{y as a,init_widget_story_host as i,createWidgetStoryHostArgs as n,buildWidgetStoryDocs as o,createWidgetStoryHostInputs as r,init_widget_story_docs as s,b as t};