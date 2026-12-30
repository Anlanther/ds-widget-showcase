import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./badge-guKIGorL.js";import{n as r,r as i,t as a}from"./definition-list-C_6X5JJV.js";var o,s,c,l,u,d;function init_definition_list_stories(){return(init_definition_list_stories=e((()=>{t(),i(),o={title:`Components/Definition List`,component:r,args:{size:`md`},argTypes:{size:{control:`select`,options:[`sm`,`md`,`lg`]}},render:e=>({props:e,moduleMetadata:{imports:[r,a,n]},template:`
            <ds-definition-list [size]="size">
                <ng-template dsDefinitionItem label="Status">Active</ng-template>
                <ng-template dsDefinitionItem label="Owner">
                    Platform Engineering
                </ng-template>
                <ng-template dsDefinitionItem label="Maintainers">
                    Platform Engineering, Design Systems
                </ng-template>
                <ng-template dsDefinitionItem label="Release">
                    <ds-badge variant="success">Available v1.2.0</ds-badge>
                </ng-template>
                <ng-template dsDefinitionItem label="Notes">
                    Definition values accept projected content, including badges,
                    conditional sections, pipes, and test attributes.
                </ng-template>
            </ds-definition-list>
        `})},s={},c={parameters:{viewport:{defaultViewport:`mobileSmall`}}},l={args:{size:`sm`}},u={args:{size:`lg`}},d=[`Default`,`Narrow`,`Small`,`Large`],s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  parameters: {
    viewport: {
      defaultViewport: "mobileSmall"
    }
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    size: "sm"
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    size: "lg"
  }
}`,...u.parameters?.docs?.source}}}})))()}init_definition_list_stories();export{s as Default,u as Large,c as Narrow,l as Small,d as __namedExportsOrder,o as default};