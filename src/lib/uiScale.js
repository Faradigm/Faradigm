// How much the layout is scaled on this screen: 1 up to 1240px and on the 1536px laptop, less on a smaller desktop
// screen, more on a larger one (see scripts/postcss-fluid-px.js). Multiply any px length used from a script by it.
export const uiScale = () => parseFloat(getComputedStyle(document.documentElement).fontSize) / 15 || 1;
