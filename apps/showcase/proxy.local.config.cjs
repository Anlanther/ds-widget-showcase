const target = process.env["SHOWCASE_LOCAL_WIDGET_SERVER"];

if (!target) {
    throw new Error(
        "SHOWCASE_LOCAL_WIDGET_SERVER is required when using the local showcase proxy.",
    );
}

module.exports = [
    {
        context: ["/module-federation.manifest.json"],
        target,
        changeOrigin: true,
    },
];
