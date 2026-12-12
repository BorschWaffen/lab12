import { normalize } from './collection.js';
export function createHighlightedText(text, query) {
    const fragment = document.createDocumentFragment();
    const trimmedQuery = query.trim();
    if (trimmedQuery === '') {
        fragment.append(document.createTextNode(text));
        return fragment;
    }
    const normalizedQuery = normalize(trimmedQuery);
    const normalizedText = text.toLocaleLowerCase('uk-UA');
    let cursor = 0;
    while (cursor < text.length) {
        const matchIndex = normalizedText.indexOf(normalizedQuery, cursor);
        if (matchIndex === -1) {
            fragment.append(document.createTextNode(text.slice(cursor)));
            break;
        }
        if (matchIndex > cursor) {
            fragment.append(document.createTextNode(text.slice(cursor, matchIndex)));
        }
        const mark = document.createElement('mark');
        mark.className = 'highlight';
        mark.textContent = text.slice(matchIndex, matchIndex + normalizedQuery.length);
        fragment.append(mark);
        cursor = matchIndex + normalizedQuery.length;
    }
    return fragment;
}
//# sourceMappingURL=highlight.js.map