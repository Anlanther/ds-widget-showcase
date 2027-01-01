import{n as e}from"./rolldown-runtime-vtgMY1y5.js";import{n as t,t as n}from"./dialog-Cbg1wnC5.js";import{n as r,t as i}from"./button-lU-jj0SM.js";var a,o,s,c,l,u,d;function init_dialog_stories(){return(init_dialog_stories=e((()=>{r(),t(),a={title:`Overlays/Dialog`,parameters:{docs:{description:{component:"`ds-dialog` from `@design-system/overlays` opens a modal dialog through `DsOverlayService` with optional heading, description, resizable, maximizable, movable, frameless, and fill modes, header actions, and a footer slot.\n\n### When to use\n\n- Use for focused modal tasks, confirmations, forms, and detail views that block background interaction.\n\n### When not to use\n\n- Use `ds-bottom-sheet` when the content should be a sheet at all sizes, and `ds-popover` or `ds-menu` for non-modal anchored content.\n- Use `ds-snackbar` for transient notifications.\n\n### How to use\n\n- Set two-way `open` and `maximized`, plus `heading`, `description`, `size`, `maxWidth`, `role`, `showClose`, `closeLabel`, `closeOnBackdrop`, `closeOnEscape`, `resizable`, `maximizable`, `movable`, `initialWidth`, `initialHeight`, `minWidth`, `minHeight`, `fill`, `frameless`, `beforeClose`, and resize labels; project body content by default, `[dsDialogHeaderAction]` into the header, and `[dsDialogFooter]` into the footer.\n- Listen to `closed`, `dismissed`, and `resized`, or call `close(reason)`.\n- Leave `size` unset to inherit the surrounding density, or set `sm`, `md`, or `lg` for a local override.\n\n### Related\n\n- libs/design-system/overlays/docs/design-system-components-overlays-dialogs.md"}}},args:{open:!0,heading:`Delete workspace`,description:`This action cannot be undone.`,showClose:!0,closeOnBackdrop:!0,closeOnEscape:!0,resizable:!1,maximizable:!1,maximized:!1,initialWidth:void 0,initialHeight:void 0,fill:!1},argTypes:{size:{control:`select`,options:[`inherit`,`sm`,`md`,`lg`],mapping:{inherit:void 0}}},render:e=>({props:{...e},moduleMetadata:{imports:[n,i]},template:`
            <ds-dialog
                [(open)]="open"
                [(maximized)]="maximized"
                [heading]="heading"
                [description]="description"
                [size]="size"
                [showClose]="showClose"
                [closeOnBackdrop]="closeOnBackdrop"
                [closeOnEscape]="closeOnEscape"
                [resizable]="resizable"
                [maximizable]="maximizable"
                [initialWidth]="initialWidth"
                [initialHeight]="initialHeight"
                [fill]="fill"
            >
                <p style="margin: 0;">
                    All data, settings, and member access for this workspace will be permanently removed.
                </p>
                <div dsDialogFooter style="display: flex; gap: var(--ds-space-2);">
                    <ds-button variant="secondary" (clicked)="open = false">Cancel</ds-button>
                    <ds-button variant="danger" (clicked)="open = false">Delete workspace</ds-button>
                </div>
            </ds-dialog>
        `})},o={},s={args:{heading:`Discard changes?`,description:`Unsaved edits will be lost.`},render:e=>({props:{...e},moduleMetadata:{imports:[n,i]},template:`
            <ds-dialog
                [(open)]="open"
                role="alertdialog"
                [heading]="heading"
                [description]="description"
                [size]="size"
            >
                <div dsDialogFooter style="display: flex; gap: var(--ds-space-2);">
                    <ds-button variant="secondary" (clicked)="open = false">Keep editing</ds-button>
                    <ds-button variant="danger" (clicked)="open = false">Discard</ds-button>
                </div>
            </ds-dialog>
        `})},c={args:{heading:`Resizable dialog`,description:`Resize from the edges, the corner, or the keyboard.`,resizable:!0,maximizable:!0,initialWidth:760,initialHeight:520}},l={args:{heading:`Maximized dialog`,description:`Expanded to the safe viewport area.`,resizable:!0,maximizable:!0,maximized:!0,initialWidth:760,initialHeight:520}},u={args:{heading:`Widget dialog`,description:`The dialog body fills the available height.`,resizable:!0,maximizable:!0,fill:!0,initialWidth:760,initialHeight:560},render:e=>({props:{...e},moduleMetadata:{imports:[n,i]},template:`
            <ds-dialog
                [(open)]="open"
                [(maximized)]="maximized"
                [heading]="heading"
                [description]="description"
                [resizable]="resizable"
                [maximizable]="maximizable"
                [fill]="fill"
                [initialWidth]="initialWidth"
                [initialHeight]="initialHeight"
            >
                <div
                    style="
                        display: flex;
                        flex: 1 1 auto;
                        min-height: 0;
                        align-items: stretch;
                        justify-content: stretch;
                        border: 1px solid var(--ds-color-border);
                        border-radius: var(--ds-radius-md);
                        background: var(--ds-color-surface);
                    "
                >
                    <div
                        style="
                            display: flex;
                            flex: 1 1 auto;
                            align-items: center;
                            justify-content: center;
                            padding: var(--ds-card-padding);
                            overflow: auto;
                        "
                    >
                        Embedded widget content fills the dialog body.
                    </div>
                </div>
            </ds-dialog>
        `})},d=[`Default`,`AlertDialog`,`Resizable`,`Maximized`,`FillLayout`],o.parameters={...o.parameters,docs:{...o.parameters?.docs,source:{originalSource:`{}`,...o.parameters?.docs?.source}}},s.parameters={...s.parameters,docs:{...s.parameters?.docs,source:{originalSource:`{
  args: {
    heading: "Discard changes?",
    description: "Unsaved edits will be lost."
  },
  render: args => ({
    props: {
      ...args
    },
    moduleMetadata: {
      imports: [DsDialog, DsButton]
    },
    template: \`
            <ds-dialog
                [(open)]="open"
                role="alertdialog"
                [heading]="heading"
                [description]="description"
                [size]="size"
            >
                <div dsDialogFooter style="display: flex; gap: var(--ds-space-2);">
                    <ds-button variant="secondary" (clicked)="open = false">Keep editing</ds-button>
                    <ds-button variant="danger" (clicked)="open = false">Discard</ds-button>
                </div>
            </ds-dialog>
        \`
  })
}`,...s.parameters?.docs?.source}}},c.parameters={...c.parameters,docs:{...c.parameters?.docs,source:{originalSource:`{
  args: {
    heading: "Resizable dialog",
    description: "Resize from the edges, the corner, or the keyboard.",
    resizable: true,
    maximizable: true,
    initialWidth: 760,
    initialHeight: 520
  }
}`,...c.parameters?.docs?.source}}},l.parameters={...l.parameters,docs:{...l.parameters?.docs,source:{originalSource:`{
  args: {
    heading: "Maximized dialog",
    description: "Expanded to the safe viewport area.",
    resizable: true,
    maximizable: true,
    maximized: true,
    initialWidth: 760,
    initialHeight: 520
  }
}`,...l.parameters?.docs?.source}}},u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    heading: "Widget dialog",
    description: "The dialog body fills the available height.",
    resizable: true,
    maximizable: true,
    fill: true,
    initialWidth: 760,
    initialHeight: 560
  },
  render: args => ({
    props: {
      ...args
    },
    moduleMetadata: {
      imports: [DsDialog, DsButton]
    },
    template: \`
            <ds-dialog
                [(open)]="open"
                [(maximized)]="maximized"
                [heading]="heading"
                [description]="description"
                [resizable]="resizable"
                [maximizable]="maximizable"
                [fill]="fill"
                [initialWidth]="initialWidth"
                [initialHeight]="initialHeight"
            >
                <div
                    style="
                        display: flex;
                        flex: 1 1 auto;
                        min-height: 0;
                        align-items: stretch;
                        justify-content: stretch;
                        border: 1px solid var(--ds-color-border);
                        border-radius: var(--ds-radius-md);
                        background: var(--ds-color-surface);
                    "
                >
                    <div
                        style="
                            display: flex;
                            flex: 1 1 auto;
                            align-items: center;
                            justify-content: center;
                            padding: var(--ds-card-padding);
                            overflow: auto;
                        "
                    >
                        Embedded widget content fills the dialog body.
                    </div>
                </div>
            </ds-dialog>
        \`
  })
}`,...u.parameters?.docs?.source}}}})))()}init_dialog_stories();export{s as AlertDialog,o as Default,u as FillLayout,l as Maximized,c as Resizable,d as __namedExportsOrder,a as default};