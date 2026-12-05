# Локальное распознавание текста

Пять файлов содержат браузерный движок Tesseract.js 6.0.1, переносимое ядро Tesseract.js Core 6.0.0 и русскую и английскую модели LSTM. WebAssembly встроен в `tesseract-core-lstm.wasm.js`. Браузеру достаточно обычного WebAssembly без SIMD.

| Файл | Байт | SHA-256 |
|---|---:|---|
| tesseract.min.js | 62 961 | 10fff78484067759c43028a02a72d76d0b90eb17302bb23b58a9ec5410bc928b |
| worker.min.js | 111 162 | 38645599043239c0eb6db08a6504a92dcdc292200535f3e9339cd77c4443b842 |
| tesseract-core-lstm.wasm.js | 3 954 181 | 775a35df6f2ae100e02609443e6bd5cafcd07983dd6175454ca4a432a7730687 |
| rus.traineddata.gz | 2 679 598 | f51f5edc992249ff9b70a227b22f242dfa47b2b1bbc7ae0ea74908640c101f6a |
| eng.traineddata.gz | 2 952 873 | 45b4cb346724ac1774f1c36f42f182b887bcdb28ebe63e6fff90ac41f3fcff91 |

Архивы npm проверены по `dist.integrity`. Обе модели из пакетов `@tesseract.js-data` версии 1.0.0 побайтово совпадают с файлами `4.0.0_best_int` репозитория моделей в зафиксированной ревизии. [Tesseract.js 6.0.1](https://registry.npmjs.org/tesseract.js/-/tesseract.js-6.0.1.tgz) · [Core 6.0.0](https://registry.npmjs.org/tesseract.js-core/-/tesseract.js-core-6.0.0.tgz) · [Русская модель](https://registry.npmjs.org/@tesseract.js-data/rus/-/rus-1.0.0.tgz) · [Английская модель](https://registry.npmjs.org/@tesseract.js-data/eng/-/eng-1.0.0.tgz) · [Ревизия моделей](https://github.com/naptha/tessdata/tree/806cd9adc8c6e8abc11c782db1818c990576bebc/4.0.0_best_int)

Движок, ядро и репозиторий моделей распространяются под Apache 2.0. Манифесты npm для упаковки моделей указывают MIT. Лицензии движка, ядра, исходного репозитория моделей и уведомления зависимостей лежат рядом с файлами.

## Загрузка на сайте

Сначала подключите `stat-ocr/tesseract.min.js`. Вызов ниже подходит для установки приложения в подпапку GitHub Pages.

```js
const base = new URL('./stat-ocr/', document.baseURI)
const worker = await Tesseract.createWorker('rus+eng', Tesseract.OEM.LSTM_ONLY, {
  workerPath: new URL('worker.min.js', base).href,
  corePath: new URL('tesseract-core-lstm.wasm.js', base).href,
  langPath: base.href,
  workerBlobURL: false,
  cacheMethod: 'none'
})
try {
  const { data } = await worker.recognize(canvas, {}, { text: true, blocks: true, tsv: true })
  // data.blocks содержит абзацы, строки, слова и их bounding boxes.
} finally {
  await worker.terminate()
}
```

## Автономный HTML

Храните содержимое пяти файлов внутри HTML в base64. Главный скрипт можно подключить из Blob с MIME `application/javascript`. Для worker создайте один Blob из трёх частей в следующем порядке.

1. Код, сопоставляющий два пути `rus.traineddata.gz` и `eng.traineddata.gz` с упакованными моделями. Обработчик `self.fetch` в этом worker возвращает `new Response(Uint8Array.from(atob(base64), c => c.charCodeAt(0)))` для каждой модели. Запрос встроенного WASM с локальной схемой `data:` передаётся исходной функции `fetch`.
2. Оригинальные байты `tesseract-core-lstm.wasm.js` и перевод строки. Скрипт объявляет глобальный `TesseractCore`.
3. Оригинальные байты `worker.min.js`.

Передайте `workerPath` с URL полученного Blob, `workerBlobURL: false`, `cacheMethod: 'none'` и строку `'rus+eng'`. Задайте `langPath` таким же, как основание двух путей в обработчике. Ядро уже находится в worker. После `terminate()` освободите Blob URL. 

В Edge оба варианта распознали три строки «Оборона 8132», «Здоровье 142739» и «Attack 12543» с координатами строк и TSV. Автономный HTML проверен в новом браузерном контексте с отключённой сетью.
