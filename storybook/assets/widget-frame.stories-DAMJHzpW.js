import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{a as t,i as n,r,t as i}from"./widget-content-phKe3iBJ.js";var a,o,s,c,l,u,d,f,p,m,h,g,_,v,y,b,x,S,C,w,T;function init_widget_frame_stories(){return(init_widget_frame_stories=e((()=>{t(),r(),a={title:`Widget Frame/Widget Frame`,args:{variant:`workspace`,title:`Portfolio Exposure`,subtitle:`Net exposure by sector`,icon:`layers`,badge:`Live`,cols:4,rows:4,manageable:!1,collapsible:!0,collapsed:!1,hideHeader:!1,transparentBackground:!1,movable:!1,maximized:!1,canMaximize:!1,canClose:!1,loading:!1,error:``,showRetry:!0,bodyText:`Widget content stretches to the available frame height and scrolls inside the frame when it overflows.`},argTypes:{variant:{control:`select`,options:[`workspace`,`window`,`preview`]}},render:e=>({props:{...e,onEdit:()=>void 0,onRemove:()=>void 0,onRetry:()=>void 0,onToggleCollapse:()=>void 0,onClose:()=>void 0,onToggleMaximize:()=>void 0},moduleMetadata:{imports:[n,i]},template:`
            <div style="height: 360px; max-width: 720px;">
                <app-widget-frame
                    [variant]="variant"
                    [title]="title"
                    [subtitle]="subtitle"
                    [icon]="icon"
                    [badge]="badge"
                    [cols]="cols"
                    [rows]="rows"
                    [manageable]="manageable"
                    [collapsible]="collapsible"
                    [collapsed]="collapsed"
                    [hideHeader]="hideHeader"
                    [transparentBackground]="transparentBackground"
                    [movable]="movable"
                    [maximized]="maximized"
                    [canMaximize]="canMaximize"
                    [canClose]="canClose"
                    [loading]="loading"
                    [error]="error || undefined"
                    [showRetry]="showRetry"
                    (edit)="onEdit()"
                    (remove)="onRemove()"
                    (retry)="onRetry()"
                    (toggleCollapse)="onToggleCollapse()"
                    (close)="onClose()"
                    (toggleMaximize)="onToggleMaximize()"
                >
                    <app-widget-content>
                        <p>{{ bodyText }}</p>
                    </app-widget-content>
                </app-widget-frame>
            </div>
        `})},o={},s={args:{manageable:!0}},c={args:{collapsed:!0}},l={args:{collapsible:!1}},u={args:{variant:`window`,manageable:!1,collapsible:!1,movable:!0,canMaximize:!0,canClose:!0}},d={args:{variant:`preview`,collapsible:!1}},f={args:{loading:!0}},p={args:{error:`The exposure service did not respond within the expected time.`}},m={args:{bodyText:`Long widget content scrolls inside the frame content area while the header stays fixed.`}},h={args:{title:`Cross-currency portfolio exposure with hedged and unhedged positions by sector and region`,subtitle:`A long subtitle that truncates against the header action toggle`}},g={args:{hideHeader:!0}},_={args:{hideHeader:!0,manageable:!0}},v={args:{hideHeader:!0,collapsed:!0}},y={args:{transparentBackground:!0}},b={args:{hideHeader:!0,transparentBackground:!0}},x={args:{hideHeader:!0,loading:!0}},S={args:{hideHeader:!0,error:`The exposure service did not respond within the expected time.`}},C={args:{hideHeader:!0},parameters:{viewport:{defaultViewport:`mobilePortrait`}}},w={parameters:{viewport:{defaultViewport:`mobilePortrait`}}},T=[`Default`,`Manageable`,`Collapsed`,`NonCollapsible`,`Window`,`Preview`,`Loading`,`ErrorState`,`LongContent`,`LongTitle`,`Headerless`,`HeaderlessManageable`,`HeaderlessCollapsed`,`Transparent`,`HeaderlessTransparent`,`HeaderlessLoading`,`HeaderlessErrorState`,`HeaderlessMobile`,`Mobile`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    manageable: true
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    collapsed: true
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    collapsible: false
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "window",
    manageable: false,
    collapsible: false,
    movable: true,
    canMaximize: true,
    canClose: true
  }
}`,...u.parameters?.docs?.source}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    variant: "preview",
    collapsible: false
  }
}`,...d.parameters?.docs?.source}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    loading: true
  }
}`,...f.parameters?.docs?.source}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    error: "The exposure service did not respond within the expected time."
  }
}`,...p.parameters?.docs?.source}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    bodyText: "Long widget content scrolls inside the frame content area while the header stays fixed."
  }
}`,...m.parameters?.docs?.source}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    title: "Cross-currency portfolio exposure with hedged and unhedged positions by sector and region",
    subtitle: "A long subtitle that truncates against the header action toggle"
  }
}`,...h.parameters?.docs?.source}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    hideHeader: true
  }
}`,...g.parameters?.docs?.source}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  args: {
    hideHeader: true,
    manageable: true
  }
}`,..._.parameters?.docs?.source}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  args: {
    hideHeader: true,
    collapsed: true
  }
}`,...v.parameters?.docs?.source}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  args: {
    transparentBackground: true
  }
}`,...y.parameters?.docs?.source}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    hideHeader: true,
    transparentBackground: true
  }
}`,...b.parameters?.docs?.source}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  args: {
    hideHeader: true,
    loading: true
  }
}`,...x.parameters?.docs?.source}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  args: {
    hideHeader: true,
    error: "The exposure service did not respond within the expected time."
  }
}`,...S.parameters?.docs?.source}}},C.parameters={...C.parameters,docs:{...C.parameters?.docs,source:{originalSource:`{
  args: {
    hideHeader: true
  },
  parameters: {
    viewport: {
      defaultViewport: "mobilePortrait"
    }
  }
}`,...C.parameters?.docs?.source}}},w.parameters={...w.parameters,docs:{...w.parameters?.docs,source:{originalSource:`{
  parameters: {
    viewport: {
      defaultViewport: "mobilePortrait"
    }
  }
}`,...w.parameters?.docs?.source}}}})))()}init_widget_frame_stories();export{c as Collapsed,o as Default,p as ErrorState,g as Headerless,v as HeaderlessCollapsed,S as HeaderlessErrorState,x as HeaderlessLoading,_ as HeaderlessManageable,C as HeaderlessMobile,b as HeaderlessTransparent,f as Loading,m as LongContent,h as LongTitle,s as Manageable,w as Mobile,l as NonCollapsible,d as Preview,y as Transparent,u as Window,T as __namedExportsOrder,a as default};