import { Theme } from "../../types/themes";

const light: Theme = {
  id: 1,
  name: "Clair",
  colors: {
    layout: {
      darkest: "rgb(255, 255, 255)",
      darker: "rgb(243, 244, 241)",
      dark: "rgb(226, 229, 224)",
      light: "rgb(30, 30, 30)",
      lighter: "rgb(36, 36, 36)",
      lightest: "rgb(45, 45, 45)",
    },
    text: {
      lightest: "rgb(20, 32, 27)",
      lighter: "rgb(55, 66, 61)",
      light: "rgb(104, 115, 110)",
      dark: "rgb(135, 145, 140)",
      darker: "rgb(120, 130, 125)",
      darkest: "rgb(255, 255, 255)",
    },
    accent: {
      light: "rgb(20, 32, 27)",
      red: "rgb(214, 48, 49)",
      green: "rgb(24, 160, 96)",
      orange: "rgb(230, 140, 0)",
    },
    border: "rgba(20, 32, 27, 0.1)",
    smoke: "rgb(46, 213, 115)",
    step: "rgb(255, 165, 2)",
    onCard: "rgb(16, 32, 24)",
  },
};

export default light;
