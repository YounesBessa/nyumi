export type Theme = {
  id: number;
  name: string;
  colors: {
    layout: {
      /** cards and inputs */
      darkest: string;
      /** page background */
      darker: string;
      dark: string;
      light: string;
      lighter: string;
      lightest: string;
    };
    text: {
      /** main text */
      lightest: string;
      lighter: string;
      /** secondary text */
      light: string;
      dark: string;
      darker: string;
      /** text on primary buttons */
      darkest: string;
    };
    accent: {
      /** primary buttons */
      light: string;
      red: string;
      green: string;
      orange: string;
    };
    border: string;
    /** home cards: cigarettes and steps */
    smoke: string;
    step: string;
    onCard: string;
  };
};

export type MainTheme = {
  family: {
    primary: string;
  };
  weight: {
    thin: number;
    extraLight: number;
    light: number;
    regular: number;
    medium: number;
    semiBold: number;
    bold: number;
    extraBold: number;
    black: number;
  };
  size: {
    title: string;
    large: string;
    medium: string;
    normal: string;
    small: string;
    tiny: string;
  };
  radius: string;
  breakpoint: {
    /* Desktops and laptops */
    desktop: string;
    /* iPads (landscape) */
    laptop: string;
    /* iPads (portrait) */
    tablet: string;
    /* Smartphones (landscape) */
    mobile: string;
  };
};
