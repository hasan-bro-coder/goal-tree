/** Tweak these to customise the app. */
export const config = {
  indent: 28,          // px each nested level is shifted to the right
  titleMinChars: 25,   // a goal title always gets at least this many characters of width
  titleMaxChars: 45,   // a title wraps onto a new line after this many characters
  dragHoldMs: 350,     // press-and-hold time before a sub-goal lifts
  expandHoverMs: 700,  // hover time over a collapsed goal (while dragging) before it expands
  panSmoothing: 0.25,  // 0..1, lower = floatier canvas
  panFriction: 0.93,   // 0..1, closer to 1 = longer glide after you let go
};
