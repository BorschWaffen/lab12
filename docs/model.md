# Словник моделі даних — Каталог фільмів та серіалів (Варіант 2)

| Поле | Тип даних | Обов'язкове | Обмеження HTML / правила валідації | Тип TypeScript |
| :--- | :--- | :--- | :--- | :--- |
| `id` | `string` | Так | Унікальний ідентифікатор (`required`), не змінюється після створення | `readonly string` |
| `title` | `string` | Так | `required`, `minlength="2"`, `maxlength="100"`; унікальна назва (окрім `currentId`) | `string` |
| `category` | `string` | Так | `required`; значення з переліку `CATEGORIES` | `Category` |
| `price` | `number` | Так | `type="number"`, `min="0"`, `max="10000"`, `step="1"`, `required` | `number` |
| `durationMinutes` | `number` | Так | `type="number"`, `min="1"`, `max="600"`, `step="1"`, `required` | `number` |
| `addedAt` | `string` | Так | `type="date"`, `required`; формат `YYYY-MM-DD`, не пізніше `context.today` | `string` |
| `summary` | `string` | Так | `required`, `minlength="10"`, `maxlength="240"`; не менше 10 символів після нормалізації | `string` |
| `description` | `string` | Так | `required`, `minlength="15"`, `maxlength="1200"`; не менше 15 символів після нормалізації | `string` |
| `inStock` | `boolean` | Ні | `type="checkbox"`; наявність позиції | `boolean` |
| `image` | `string` | Так | `required`; відносний шлях до постера | `string` |
| `imageAlt` | `string` | Так | `required`, `minlength="5"`, `maxlength="200"`; не менше 5 символів після нормалізації | `string` |
| `seasons` | `SeasonItem[]` | Так | Масив сезонів / випусків (`season`, `year`, `episodes`) | `readonly SeasonItem[]` |