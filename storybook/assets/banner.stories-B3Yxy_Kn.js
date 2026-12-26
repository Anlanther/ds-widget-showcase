import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./icon-button-CsEZ6Tej.js";import{n as r,r as i,t as a}from"./banner-DmMkXdy2.js";var o,s,c,l,u,d;function init_banner_stories(){return(init_banner_stories=e((()=>{t(),i(),o={title:`Components/Banner`,component:a,args:{tone:`info`,icon:`alert-triangle`,role:`status`,size:`md`},argTypes:{tone:{control:`select`,options:[`info`,`success`,`warning`,`danger`]},icon:{control:`text`},role:{control:`select`,options:[`status`,`alert`,`note`]},size:{control:`select`,options:[`sm`,`md`,`lg`]}},render:e=>({props:e,moduleMetadata:{imports:[a,r,n]},template:`
            <ds-banner [tone]="tone" [icon]="icon" [role]="role" [size]="size">
                This is a {{ tone }} banner message.
                <ds-icon-button
                    dsBannerAction
                    icon="x"
                    label="Dismiss"
                    size="sm"
                />
            </ds-banner>
        `})},s={},c={args:{tone:`success`,icon:`check`}},l={args:{tone:`warning`}},u={args:{tone:`danger`,role:`alert`}},d=[`Info`,`Success`,`Warning`,`Danger`]})))()}init_banner_stories();export{u as Danger,s as Info,c as Success,l as Warning,d as __namedExportsOrder,o as default};