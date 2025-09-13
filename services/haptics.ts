/**
 * A simple haptic feedback service using the Vibration API.
 * The functions check for browser support before attempting to vibrate.
 */

/**
 * Triggers a light impact haptic feedback, suitable for minor UI interactions.
 */
export const lightImpact = () => {
  if (window.navigator?.vibrate) {
    window.navigator.vibrate(10);
  }
};

/**
 * Triggers a medium impact haptic feedback, suitable for confirming selections.
 */
export const mediumImpact = () => {
  if (window.navigator?.vibrate) {
    window.navigator.vibrate(40);
  }
};

/**
 * Triggers a heavy impact haptic feedback, suitable for major actions like captures.
 */
export const heavyImpact = () => {
  if (window.navigator?.vibrate) {
    window.navigator.vibrate(100);
  }
};

/**
 * Triggers a success notification haptic feedback pattern.
 */
export const successNotification = () => {
  if (window.navigator?.vibrate) {
    window.navigator.vibrate([100, 30, 100]);
  }
};

/**
 * Triggers an error notification haptic feedback pattern.
 */
export const errorNotification = () => {
  if (window.navigator?.vibrate) {
    window.navigator.vibrate([75, 50, 75, 50, 75]);
  }
};
