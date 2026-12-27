// OpenUI React Lang 1.4 checks this flag when its module loads, before React mounts.
if (process.env.NODE_ENV === "development" && typeof window !== "undefined") {
  Reflect.set(window, Symbol.for("openui.devtools.autoMount"), true);
}
