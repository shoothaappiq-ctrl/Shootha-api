const { withAndroidStyles, AndroidConfig } = require("expo/config-plugins");

function ensureItem(style, name, value) {
  if (!style.item) {
    style.item = [];
  }

  const itemName = AndroidConfig.Resources.buildResourceItem({
    name,
    value: "",
  }).$["name"];
  const existing = style.item.find((item) => item.$?.name === itemName);

  if (existing) {
    existing._ = value;
  } else {
    style.item.push({
      $: { name: itemName },
      _: value,
    });
  }
}

function removeItem(style, name) {
  if (!style.item) {
    return;
  }

  const itemName = AndroidConfig.Resources.buildResourceItem({
    name,
    value: "",
  }).$["name"];
  style.item = style.item.filter((item) => item.$?.name !== itemName);
}

module.exports = function withNoSplashLogo(config) {
  return withAndroidStyles(config, (modConfig) => {
    const styles = modConfig.modResults?.resources?.style ?? [];
    const splashStyle = styles.find(
      (style) => style.$?.name === "Theme.App.SplashScreen"
    );

    if (!splashStyle) {
      return modConfig;
    }

    removeItem(splashStyle, "windowSplashScreenAnimatedIcon");
    removeItem(splashStyle, "android:windowSplashScreenBehavior");
    ensureItem(splashStyle, "android:windowSplashScreenAnimatedIcon", "@null");

    return modConfig;
  });
};
