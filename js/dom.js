export function requireElement(selector, ElementClass, root = document) {
    const found = root.querySelector(selector);
    if (!(found instanceof ElementClass)) {
        throw new Error(`Не знайдено елемент ${selector} потрібного типу`);
    }
    return found;
}
//# sourceMappingURL=dom.js.map