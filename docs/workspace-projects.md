# Workspace Projects

This reference describes each Nx project in the workspace, its package or application name, key paths, and build outputs.
Each project group has a dedicated reference document.
[workspace.md](./workspace.md) covers the workspace configuration, the root `nx-angular-repo` project, and common commands, and [docs/index.md](./index.md) links each package's own documentation index.

## Project groups

| Document                                                                        | Projects covered                                                                                                                                                    | Read when                                                                                                   |
| ------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------- |
| [design-system-packages.md](./workspace-projects/design-system-packages.md)     | Design system component libraries, `design-system-tokens`, `design-system-styles`, and `design-system-icons`.                                                       | Changing design system packages or locating their key paths and build outputs.                              |
| [applications-and-widgets.md](./workspace-projects/applications-and-widgets.md) | Showcase widget Module Federation remotes and the showcase host application.                                                                                        | Changing widget remotes or the showcase host, widget sharing config, or seeded showcase apps.               |
| [shared-libraries.md](./workspace-projects/shared-libraries.md)                 | `interop`, `shared-state`, `widget-frame`, `widget-kit-grid`, `widget-kit-chart`, `widget-kit-chat`, and `testing-utils`.                                           | Changing shared widget libraries or locating shared library key paths and build outputs.                    |
| [services.md](./workspace-projects/services.md)                                 | `date-service` and the mock `order-service`, `chat-service`, `instrument-service`, `research-service`, `portfolio-service`, and `user-directory-service` libraries. | Changing date handling, mock domain services, or locating service key paths and latency behavior.           |
| [workspace-tooling.md](./workspace-projects/workspace-tooling.md)               | `local-backend`, `local-widget-host`, `ports`, `projects`, and `widget-plugin`.                                                                                     | Running or changing local backend, widget gateway, port registry, project validation, or widget generation. |
