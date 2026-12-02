/** Read the resolved root font once during existing geometry measurements.
 *  The reference token is present only in the CSS large-screen range. */
export function readDesktopScale() {
  const style = getComputedStyle(document.documentElement);
  const reference = parseFloat(style.getPropertyValue("--desktop-reference-font-size"));
  const actual = parseFloat(style.fontSize);
  return reference > 0 && actual > 0 ? actual / reference : 1;
}
