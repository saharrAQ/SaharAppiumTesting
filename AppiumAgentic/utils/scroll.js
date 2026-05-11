import { getSession } from './driver.js';

/**
 * Swipe gesture (UiAutomator2 mobile: swipeGesture).
 * @param {'up' | 'down' | 'left' | 'right'} direction
 */
export async function swipeScreen(direction = 'down', percent = 0.75) {
  const driver = getSession();
  const { width, height } = await driver.getWindowSize();
  await driver.execute('mobile: swipeGesture', {
    left: 0,
    top: 0,
    width,
    height,
    direction,
    percent,
  });
}
