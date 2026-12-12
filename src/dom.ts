export function requireElement<T extends Element>(
  selector: string,
  ElementClass: new () => T,
  root: ParentNode = document
): T {
  const found = root.querySelector(selector);
  if (!(found instanceof ElementClass)) {
    throw new Error(`Не знайдено елемент ${selector} потрібного типу`);
  }
  return found;
}