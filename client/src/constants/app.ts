const APP = {
  NAME: "Nyumi",
  /** Demo build (VITE_DEMO=1): shows the demo account on the sign-in screen */
  DEMO: ["1", "true"].includes(import.meta.env.VITE_DEMO ?? ""),
  DEMO_EMAIL: import.meta.env.VITE_DEMO_EMAIL || "demo@example.com",
  DEMO_PASSWORD: import.meta.env.VITE_DEMO_PASSWORD || "demo-password",
};

export default APP;
