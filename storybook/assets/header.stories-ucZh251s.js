import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./button-4QWwh3Gi.js";import{n as r,t as i}from"./badge-CCmjI-_t.js";import{n as a,r as o,t as s}from"./header-KaRKY7tc.js";import{i as c,s as l}from"./iframe-DdXhOZNv.js";var u,d,f,p,m,h,g,_;function init_header_stories(){return(init_header_stories=e((()=>{c(),r(),t(),o(),u={title:`Components/Header`,decorators:[l({imports:[s,a,i,n]})],args:{heading:`Collaborators`,subtitle:`People with access to this workspace`,level:2,headingSize:`lg`,subtitleSize:`sm`,icon:`users`,iconTone:`primary`,iconScale:`md`,gap:3,align:`start`,truncate:!1,size:`md`,showBadge:!0,showButton:!1},argTypes:{level:{control:`select`,options:[1,2,3,4,5,6]},headingSize:{control:`select`,options:[`sm`,`md`,`lg`,`xl`,`2xl`]},subtitleSize:{control:`select`,options:[`xs`,`sm`,`md`,`lg`]},iconTone:{control:`select`,options:[`neutral`,`primary`,`success`,`warning`,`danger`,`info`,`outline`]},iconScale:{control:`select`,options:[`sm`,`md`,`lg`]},gap:{control:`select`,options:[1,2,3,4,5,6,7,8]},align:{control:`select`,options:[`start`,`center`]},size:{control:`select`,options:[`sm`,`md`,`lg`]}},render:({showBadge:e,showButton:t,heading:n,headingId:r,subtitle:i,subtitleId:a,level:o,headingSize:s,subtitleSize:c,icon:l,iconTone:u,iconScale:d,gap:f,align:p,truncate:m,size:h})=>({props:{heading:n,headingId:r,subtitle:i,subtitleId:a,level:o,headingSize:s,subtitleSize:c,icon:l,iconTone:u,iconScale:d,gap:f,align:p,truncate:m,size:h,showBadge:e,showButton:t},template:`
            <ds-header
                [heading]="heading"
                [headingId]="headingId"
                [subtitle]="subtitle"
                [subtitleId]="subtitleId"
                [level]="level"
                [headingSize]="headingSize"
                [subtitleSize]="subtitleSize"
                [icon]="icon"
                [iconTone]="iconTone"
                [iconScale]="iconScale"
                [gap]="gap"
                [align]="align"
                [truncate]="truncate"
                [size]="size"
            >
                @if (showBadge) {
                    <ds-badge dsHeaderAction variant="info">4</ds-badge>
                }
                @if (showButton) {
                    <ds-button dsHeaderAction variant="outline" size="sm">
                        Edit
                    </ds-button>
                }
            </ds-header>
        `})},d={},f={args:{heading:`Navigation lock`,subtitle:`Stops tabs, apps, workspaces, and URL changes while enabled.`,headingSize:`xl`,subtitleSize:`md`,icon:`lock`,iconTone:`warning`,showBadge:!1,showButton:!0}},p={args:{heading:`Send Message`,subtitle:`Broadcast a message to the current app channel`,icon:`mail`,align:`center`,showBadge:!1}},m={args:{heading:`Interoperability workspace with a long heading that truncates`,subtitle:`This subtitle also truncates when the header is constrained by its container`,truncate:!0,showBadge:!1},render:e=>({props:{...e},template:`
            <div style="width: 280px; border: 1px solid var(--ds-color-border); padding: var(--ds-space-3);">
                <ds-header
                    [heading]="heading"
                    [headingId]="headingId"
                    [subtitle]="subtitle"
                    [subtitleId]="subtitleId"
                    [level]="level"
                    [headingSize]="headingSize"
                    [subtitleSize]="subtitleSize"
                    [icon]="icon"
                    [iconTone]="iconTone"
                    [iconScale]="iconScale"
                    [gap]="gap"
                    [align]="align"
                    [truncate]="truncate"
                    [size]="size"
                >
                    @if (showBadge) {
                        <ds-badge dsHeaderAction variant="info">4</ds-badge>
                    }
                </ds-header>
            </div>
        `})},h={args:{size:`sm`,showBadge:!1}},g={args:{size:`lg`,showBadge:!1}},_=[`Default`,`HeadingStyles`,`Centered`,`Truncated`,`DensitySmall`,`DensityLarge`]})))()}init_header_stories();export{p as Centered,d as Default,g as DensityLarge,h as DensitySmall,f as HeadingStyles,m as Truncated,_ as __namedExportsOrder,u as default};