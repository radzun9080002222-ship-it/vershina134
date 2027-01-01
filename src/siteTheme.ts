import config from "../site-theme.json";

const theme = config.theme;
if (!["standard-v1", "newyear-v2", "winter-v3"].includes(theme)) {
  throw new Error('В site-theme.json укажите тему "standard-v1", "newyear-v2" или "winter-v3".');
}

export const isNewYearTheme = theme === "newyear-v2";
export const isWinterTheme = theme === "winter-v3";
