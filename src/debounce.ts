export function debounce<Args extends unknown[]>(
  callback: (...args: Args) => void,
  delayMs = 250
): (...args: Args) => void {
  let timerId: ReturnType<typeof setTimeout> | undefined;

  return (...args: Args) => {
    if (timerId !== undefined) {
      clearTimeout(timerId);
    }
    timerId = setTimeout(() => {
      timerId = undefined;
      callback(...args);
    }, delayMs);
  };
}