import { Theme } from "../../types/themes";

const dark: Theme = {
  id: 0,
  name: "Sombre",
  colors: {
    layout: {
      darkest: "rgb(32, 35, 36)",
      darker: "rgb(22, 24, 25)",
      dark: "rgb(52, 56, 58)",
      light: "rgb(30, 30, 30)",
      lighter: "rgb(36, 36, 36)",
      lightest: "rgb(45, 45, 45)",
    },
    text: {
      lightest: "rgb(244, 246, 245)",
      lighter: "rgb(210, 214, 212)",
      light: "rgb(150, 158, 154)",
      dark: "rgb(135, 135, 135)",
      darker: "rgb(120, 126, 123)",
      darkest: "rgb(22, 24, 25)",
    },
    accent: {
      light: "rgb(244, 246, 245)",
      red: "rgb(239, 83, 80)",
      green: "rgb(38, 222, 129)",
      orange: "rgb(255, 165, 2)",
    },
    border: "rgba(255, 255, 255, 0.08)",
    smoke: "rgb(46, 213, 115)",
    step: "rgb(255, 165, 2)",
    onCard: "rgb(16, 32, 24)",
  },
};

export default dark;
