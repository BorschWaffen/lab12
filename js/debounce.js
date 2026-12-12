export function debounce(callback, delayMs = 250) {
    let timerId;
    return (...args) => {
        if (timerId !== undefined) {
            clearTimeout(timerId);
        }
        timerId = setTimeout(() => {
            timerId = undefined;
            callback(...args);
        }, delayMs);
    };
}
//# sourceMappingURL=debounce.js.map