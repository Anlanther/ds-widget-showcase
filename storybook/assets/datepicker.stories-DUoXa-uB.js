import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./datepicker-ptasHlVG.js";var r,i,a,o,s,c,l;function init_datepicker_stories(){return(init_datepicker_stories=e((()=>{t(),r={title:`Pickers/Datepicker`,parameters:{docs:{description:{component:"`ds-datepicker` from `@design-system/pickers` is a form field date picker for single dates or date ranges with a dialog calendar overlay, clear action, min and max constraints, and Angular forms support.\n\n### When to use\n\n- Use for form fields where users pick one date or a date range from a dialog calendar.\n\n### When not to use\n\n- Use `ds-calendar` when the calendar should stay visible inline, `ds-timepicker` for time selection, and `ds-input` for free-form non-date text.\n\n### How to use\n\n- Set two-way `value` and `open`, `mode`, `min`, `max`, `firstDayOfWeek`, `locale`, `closeOnSelect`, `label`, `hint`, `error`, `placeholder`, `clearable`, `placement`, and form state inputs; configure dialog and navigation labels as needed.\n- Listen to `changed`, `cleared`, `opened`, `closed`, `focused`, and `blurred`.\n- It has no projection slots and implements `ControlValueAccessor`.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/pickers/docs/design-system-components-pickers.md"}}},args:{mode:`single`,value:`2025-03-15`,open:!1,label:`Due date`,min:``,max:``,clearable:!0,disabled:!1,readonly:!1,required:!1,invalid:!1,closeOnSelect:!0},argTypes:{mode:{control:`inline-radio`,options:[`single`,`range`]},size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}},value:{control:`object`}},render:e=>({props:{...e},moduleMetadata:{imports:[n]},template:`
            <ds-datepicker
                [mode]="mode"
                [(value)]="value"
                [(open)]="open"
                [label]="label"
                [min]="min || undefined"
                [max]="max || undefined"
                [clearable]="clearable"
                [disabled]="disabled"
                [readonly]="readonly"
                [required]="required"
                [invalid]="invalid"
                [error]="error"
                [closeOnSelect]="closeOnSelect"
                [size]="size"
            />
        `})},i={},a={args:{open:!0}},o={args:{mode:`range`,label:`Reporting period`,value:{start:`2025-03-10`,end:`2025-03-18`}}},s={args:{mode:`range`,label:`Reporting period`,value:{start:`2025-03-10`,end:null},open:!0}},c={args:{value:null,required:!0,error:`Choose a due date.`}},l=[`Default`,`Open`,`Range`,`RangeOpen`,`WithError`],i.parameters={...i.parameters,docs:{...i.parameters?.docs,source:{originalSource:`{}`,...i.parameters?.docs?.source}}},a.parameters={...a.parameters,docs:{...a.parameters?.docs,source:{originalSource:`{
  args: {
    open: true
  }
}`,...a.parameters?.docs?.source}}},o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{
  args: {
    mode: "range",
    label: "Reporting period",
    value: {
      start: "2025-03-10",
      end: "2025-03-18"
    }
  }
}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    mode: "range",
    label: "Reporting period",
    value: {
      start: "2025-03-10",
      end: null
    },
    open: true
  }
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    value: null,
    required: true,
    error: "Choose a due date."
  }
}`,...c.parameters?.docs?.source}}}})))()}init_datepicker_stories();export{i as Default,a as Open,o as Range,s as RangeOpen,c as WithError,l as __namedExportsOrder,r as default};