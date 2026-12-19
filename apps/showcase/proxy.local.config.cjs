const widgetServer = process.env["SHOWCASE_LOCAL_WIDGET_SERVER"];
const backendServer =
    process.env["SHOWCASE_LOCAL_BACKEND"] ?? "http://localhost:4400";

module.exports = [
    ...(widgetServer
        ? [
              {
                  context: ["/module-federation.manifest.json"],
                  target: widgetServer,
                  changeOrigin: true,
              },
          ]
        : []),
    {
        context: ["/api"],
        target: backendServer,
        changeOrigin: true,
    },
];
