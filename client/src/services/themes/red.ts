import { Theme } from "../../types/themes";

const red: Theme = {
  id: 2,
  name: "Rouge",
  colors: {
    layout: {
      darkest: "rgba(0, 0, 0, 0.22)",
      darker: "rgb(196, 42, 43)",
      dark: "rgba(0, 0, 0, 0.3)",
      light: "rgb(30, 30, 30)",
      lighter: "rgb(36, 36, 36)",
      lightest: "rgb(45, 45, 45)",
    },
    text: {
      lightest: "rgb(255, 255, 255)",
      lighter: "rgb(255, 228, 228)",
      light: "rgb(255, 200, 200)",
      dark: "rgb(255, 190, 190)",
      darker: "rgb(255, 190, 190)",
      darkest: "rgb(196, 42, 43)",
    },
    accent: {
      light: "rgb(255, 255, 255)",
      red: "rgb(255, 225, 120)",
      green: "rgb(38, 222, 129)",
      orange: "rgb(255, 165, 2)",
    },
    border: "rgba(255, 255, 255, 0.18)",
    smoke: "rgb(255, 255, 255)",
    step: "rgb(255, 214, 102)",
    onCard: "rgb(120, 20, 20)",
  },
};

export default red;
