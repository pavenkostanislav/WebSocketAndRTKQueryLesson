# WebSocket и RTK Query: живое общение в React-приложении

1. [👋 Обо мне. Привет!!](./s01/s01e00.md)
2. [📡 Введение: зачем нам «живые» данные?](./s02/s02e00.md)
3. [🔌 Что такое WebSocket?](./s03/s03e00.md)
4. [🔌 Что такое RTK Query](./s04/s04e00.md)
5. [🧩 RTK Query и WebSocket: как они работают вместе?](./s05/s05e00.md)
6. [❓ Проверь себя! Квиз по WebSocket](./s06/s06e00.md)
7. [❓ Проверь себя! Квиз по Redux Toolkit Query](./s07/s07e00.md)
8. [🛠 Практика: WebSocket + RTK Query в действии](./s08/s08e00.md)
9. [🧪 Сценарии проверки изменения состояний](./s09/s09e00.md)
10. [📌 Домашнее задание](./s10/s10e00.md)
11. [🎓 Заключение](./s011/s11e00.md)

---

## Что такое RTK Query

**RTK Query** — это часть Redux Toolkit для **управления серверным состоянием** (данными из API). RTK Query позволяет получать и синхронизировать данные из внешних источников без лишнего кода и ошибок.

### Зачем он нужен?

- **Упрощает работу с API**: автоматическая загрузка, кэширование, обновление.
- **Убирает ручное управление состоянием**: не нужно писать `useState`, `useEffect`, `isLoading`, `error` и т.д.
- **Предотвращает дубли запросов**: один и тот же запрос не выполняется дважды, если данные ещё актуальны.
- **Поддерживает мутации и инвалидацию**: после изменения данных автоматически обновляет связанные запросы.
- **Работает не только с REST**: через `queryFn` и `onCacheEntryAdded` можно интегрировать WebSocket, SSE и другие источники.

### 📋 Интерфейс `RTK Query` (браузерный API)

| Метод / Свойство          | Назначение                                                                 | Когда использовать |
|--------------------------|-----------------------------------------------------------------------------|--------------------|
| `createApi()`            | Создаёт API-слайс — центральное описание всех эндпоинтов                     | В начале проекта   |
| `builder.query()`        | Определяет эндпоинт для **чтения данных**                                   | GET-запросы, подписки |
| `builder.mutation()`     | Определяет эндпоинт для **изменения данных**                                | POST/PUT/DELETE    |
| `queryFn`                | Полностью кастомная логика запроса (вместо fetch)                           | WebSocket, SSE, кэш из localStorage |
| `onCacheEntryAdded`      | Выполняется при активации эндпоинта; завершается при отписке                | Долгоживущие соединения (WebSocket и др.) |
| `updateCachedData()`     | Обновляет данные в кэше вручную                                             | При получении данных вне HTTP (например, по сокету) |
| `providesTags`           | Помечает данные «тегами» для управления кэшем                               | Чтобы связать query и mutation |
| `invalidatesTags`        | Инвалидирует кэш по тегам → автоматический refetch                          | После мутаций (например, после создания записи) |
| `useXxxQuery()`          | Хук для чтения (автогенерируется)                                           | В компонентах      |
| `useXxxMutation()`       | Хук для записи (автогенерируется)                                           | В компонентах      |

> ✅ **Памятка**:  
>
> - **Query** = данные «читаются» → автоматическая подписка + кэш  
> - **Mutation** = данные «меняются» → ручной вызов + инвалидация  
> - **`onCacheEntryAdded`** = ваш «контроллер» для всего, что живёт дольше одного запроса

---

## 🧩 RTK Query и WebSocket: как они работают вместе?

**RTK Query** — часть Redux Toolkit, которая упрощает работу с API. По умолчанию она ориентирована на **REST/HTTP**, но её можно адаптировать и для WebSocket.

### Почему не просто `new WebSocket()`?

Потому что:

- Мы хотим **интегрировать состояние соединения в Redux** (для UI: «подключено», «ошибка» и т.д.);
- Нужно **автоматически обновлять данные** в хранилище при получении сообщений;
- Хотим **повторно использовать логику** в разных компонентах.

> ⚠️ **Важно**: RTK Query позволяет создавать **кастомные endpoint’ы** с помощью `queryFn` или `providesTags`, но для WebSocket чаще используется **кастомный `baseQuery`** или **инициализация соединения вне запроса**, с последующим обновлением данных через `dispatch`.  

### Альтернативные подходы (для сравнения)

- **Чистый `useEffect` + `useState`**: легко допустить утечку соединения, сложно делиться состоянием.
- **Библиотеки (`socket.io`, `stompjs`)**: удобны, но добавляют зависимость и абстракцию.
- **Server-Sent Events (SSE)**: односторонняя связь (сервер → клиент), проще, но менее гибко.

> RTK Query + `onCacheEntryAdded` — **оптимальный баланс** между контролем, переиспользованием и интеграцией с экосистемой Redux.

---

## ❓ Квиз: проверьте понимание

**Вопрос 1.** Какой метод WebSocket используется для отправки данных на сервер?  
A) `socket.emit()`  
B) `socket.post()`  
C) `socket.send()`  
D) `socket.write()`  

**Вопрос 2.** В каком случае сработает `onCacheEntryRemoved` в RTK Query?  
A) При ошибке сети  
B) Когда все компоненты отписались от `useEchoQuery`  
C) Через 5 секунд после подключения  
D) При вызове `socket.close()`  

**Вопрос 3.** Зачем использовать `onCacheEntryAdded` вместо простого `useEffect`?  
A) Чтобы автоматически управлять жизненным циклом соединения в зависимости от использования hook’а  
B) Потому что `useEffect` не работает с WebSocket  
C) Чтобы ускорить загрузку страницы  
D) Это требование TypeScript  

**Вопрос 4.** Какой протокол следует использовать для безопасного WebSocket-соединения в браузере?  
A) `ws://`  
B) `wss://`  
C) `http://`  
D) `https://`  

**Вопрос 5.** Что произойдёт, если создать `new WebSocket()` внутри компонента без корректной очистки при размонтировании?  
A) Ничего — React сам закроет соединение  
B) Возникнет утечка памяти и дублирующиеся сообщения  
C) Соединение автоматически перейдёт в режим SSE  
D) Браузер заблокирует соединение из соображений безопасности  

**Вопрос 6.** Какой хук RTK Query вы будете использовать в компоненте для получения данных из WebSocket-эндпоинта?  
A) `useQuery()`  
B) `useWebSocket()`  
C) `useEchoQuery()`  
D) `useApi()`  

**Вопрос 7.** Какой из перечисленных сценариев **наиболее уместен** для использования WebSocket?  
A) Загрузка аватара пользователя при входе  
B) Получение списка товаров при открытии каталога  
C) Отображение онлайн-статуса коллег в реальном времени  
D) Отправка формы обратной связи  

**Вопрос 8.** Какова основная цель RTK Query?  
A) Заменить Redux  
B) Упростить работу с локальным состоянием компонентов  
C) Управлять данными, получаемыми из внешних источников (API)  
D) Оптимизировать производительность React-рендера  

**Вопрос 9.** Какой хук генерируется автоматически для эндпоинта `getPosts`?  
A) `useGetPosts()`  
B) `useGetPostsQuery()`  
C) `usePostsQuery()`  
D) `useApi('getPosts')`  

**Вопрос 10.** Что происходит при повторном вызове `useGetPostsQuery()` в разных компонентах?  
A) Отправляется новый HTTP-запрос каждый раз  
B) Данные берутся из кэша, запрос не отправляется (если данные свежие)  
C) Приложение падает с ошибкой дублирования  
D) Redux очищает всё состояние  

**Вопрос 11.** Какой метод используется для обновления данных после мутации (например, создания новой записи)?  
A) `refetch()`  
B) `invalidateTags()`  
C) `updateCache()`  
D) `reload()`  

**Вопрос 12.** Где нужно описать логику WebSocket-соединения, чтобы она запускалась при первом использовании хука и останавливалась при отписке?  
A) В `useEffect` внутри компонента  
B) В `queryFn`  
C) В `onCacheEntryAdded`  
D) В `createAsyncThunk`  

**Вопрос 13.** Что делает `updateCachedData()`?  
A) Отправляет PATCH-запрос на сервер  
B) Обновляет данные в кэше RTK Query без сетевого запроса  
C) Очищает весь кэш  
D) Принудительно перезагружает страницу  

**Вопрос 14.** Какой из этих подходов **НЕ поддерживается «из коробки»** в RTK Query?  
A) Автоматическое кэширование  
B) Повторные запросы при потере фокуса вкладки  
C) Инвалидация данных по тегам  
D) Работа с GraphQL через Apollo Client  

---

### ✅ Ответы

| № вопроса | Правильный ответ | Примечание                                                                |
|-----------|------------------|---------------------------------------------------------------------------|
| 1         | C                |                                                                           |
| 2         | B                |                                                                           |
| 3         | A                |                                                                           |
| 4         | B                | `wss://` — это WebSocket Secure (аналог HTTPS)                            |
| 5         | B                | Без очистки соединение остаётся открытым → утечка ресурсов                |
| 6         | C                | Хук генерируется автоматически по имени эндпоинта (`echo` → `useEchoQuery`)|
| 7         | C                | Только онлайн-статус требует **двусторонней связи в реальном времени**     |
| 8         | C                |                                                                           |
| 9         | B                |                                                                           |
| 10        | B                |                                                                           |
| 11        | B                |                                                                           |
| 12        | C                |                                                                           |
| 13        | B                |                                                                           |
| 14        | D                | RTK Query не зависит от типа API (REST, GraphQL, RPC), но **не интегрируется напрямую с Apollo Client** — это отдельная библиотека. С GraphQL можно работать через `fetch`, но Apollo — нет |

---

## 🛠 Практика: WebSocket + RTK Query в действии

### 🛠 Шаг 1. Установите Node.js

1. Перейдите на [https://nodejs.org](https://nodejs.org)  
2. Скачайте и установите **LTS-версию**  
3. Проверьте в терминале версии для подтверждения успешной установки:

```bash
node -v
npm -v
```

Должны отобразиться версии (например, `v20.11.0` и `10.2.4`).

### 📁 Шаг 2. Создайте базовый проект React и установите Redux Toolkit

```bash
npx create-react-app websocket-demo --template react
cd websocket-demo
npm install @reduxjs/toolkit react-redux
```

### 📁 Шаг 3. Создайте папки

Грамотно проработанная структура приложения позволит комфортно развивать и масштабировать проект, а также упростит время погружения новым специалистам.

```bash
mkdir src/api src/components src/store
```

### 📄 Шаг 4. Добавьте основные файлы проекта

#### 📄 `src/store/index.js`

```js
import { configureStore } from '@reduxjs/toolkit';
import { websocketApi } from '../api/websocketApi';

export const store = configureStore({
  reducer: {
    [websocketApi.reducerPath]: websocketApi.reducer,
  },
  middleware: (getDefaultMiddleware) =>
    getDefaultMiddleware().concat(websocketApi.middleware),
});
```

#### 📄 `src/api/websocketApi.js`

```js
import { createApi } from '@reduxjs/toolkit/query/react';

export const websocketApi = createApi({
  reducerPath: 'websocketApi',
  baseQuery: () => ({ data: null }),
  endpoints: (builder) => ({
    echo: builder.query({
      queryFn: () => ({
        data: { messages: [], connectionState: 'connecting' },
      }),
      async onCacheEntryAdded(
        _,
        { updateCachedData, cacheDataLoaded, cacheEntryRemoved }
      ) {
        // Начинаем с состояния "подключаемся"
        updateCachedData((draft) => {
          draft.connectionState = 'connecting';
        });

        // Имитация задержки для демонстрации изменения состояния
        await new Promise((resolve) => setTimeout(resolve, 1000));

        const socket = new WebSocket('wss://echo.websocket.org');

        socket.onopen = () => {
          updateCachedData((draft) => {
            draft.connectionState = 'online';
          });
          socket.send('Hello from RTK Query!');
        };

        socket.onmessage = (event) => {
          updateCachedData((draft) => {
            draft.messages.push(event.data);
          });
        };

        socket.onerror = () => {
          updateCachedData((draft) => {
            draft.connectionState = 'error';
          });
        };

        socket.onclose = () => {
          updateCachedData((draft) => {
            draft.connectionState = 'closed';
          });
        };

        try {
          await cacheDataLoaded;
          await cacheEntryRemoved;
        } finally {
          socket.close();
        }
      },
    }),
  }),
});

export const { useEchoQuery } = websocketApi;
```

#### 📄 `src/components/EchoClient.jsx`

1. Подключаемся к WebSocket через хук useEchoQuery()
1. Отображаем текущий статус соединения («Подключаемся…», «Онлайн», «Ошибка» и т.д.)
1. Показываем историю сообщений, полученных от эхо-сервера
1. Даёт кнопку для ручного переподключения (через перезагрузку)

Всё состояние управляется RTK Query — компонент только отображает данные, не содержит логики подключения.

```jsx
import React from 'react';
import { useEchoQuery } from '../api/websocketApi';

export default function EchoClient() {
  const { data } = useEchoQuery();

  const handleReconnect = () => window.location.reload();

  if (!data) return <p>Загрузка...</p>;

  const { messages, connectionState } = data;

  const statusConfig = {
    connecting: { text: 'Подключаемся…', color: 'orange' },
    online: { text: '✅ Онлайн', color: 'green' },
    closed: { text: '⚠️ Соединение разорвано', color: 'gray' },
    error: { text: '❌ Ошибка подключения', color: 'red' },
  }[connectionState];

  return (
    <div>
      <div>
        <strong>Статус:</strong>{' '}
        <span style={{ color: statusConfig.color }}>{statusConfig.text}</span>
      </div>

      {(connectionState === 'error' || connectionState === 'closed') && (
        <button onClick={handleReconnect} style={{ margin: '8px 0' }}>
          Переподключиться
        </button>
      )}

      <h3>Сообщения:</h3>
      <ul style={{ listStyle: 'none', padding: 0 }}>
        {messages.length > 0
          ? messages.map((msg, i) => <li key={i}>«{msg}»</li>)
          : <li>Нет данных</li>}
      </ul>
    </div>
  );
}
```

#### 📄 `src/App.jsx`

Корневой компонент, который подключает и отображает EchoClient

```jsx
import React from 'react';
import EchoClient from './components/EchoClient';

export default function App() {
  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>
      <h1>WebSocket + RTK Query</h1>
      <EchoClient />
    </div>
  );
}
```

#### 📄 `src/main.jsx`

Точка входа приложения. Рендерит `<App />` внутри `<Provider store={store}>`, подключая Redux

```jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import { Provider } from 'react-redux';
import { store } from './store';
import App from './App';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    <Provider store={store}>
      <App />
    </Provider>
  </React.StrictMode>
);
```

---

## 🧪 Сценарии проверки изменения состояний

Выполните вручную:

1. **«Подключаемся…»** → откройте в инкогнито, убедитесь, что статус отображается.
2. **Успешное подключение** → появляется «Онлайн» и сообщение.
3. **Ошибка** → замените URL на неверный → статус «Ошибка».
4. **Разрыв** → подождите 10 минут → статус «Соединение разорвано».
5. **Переподключение** → нажмите кнопку → всё восстанавливается.

> 💡 Используйте DevTools → Network → WS для наблюдения.

---

## 📌 Домашнее задание

Модифицируйте код так, чтобы получился простенький тестовый чат:

1. Добавьте при разрыве соединения **автоматический реконнект** (макс. 3 попытки с экспоненциальной задержкой).
2. Добавьте история сообщений **сохранялась между автоматическими переподключениями**.
3. Добавьте возможность вводить новые сообщения и отправлять их на сервер.

Это закрепит понимание продемонстровав на примере коммерческую применимость WebSocket:

- управления состоянием,
- обработки ошибок,
- жизненного цикла долгоживущих соединений.

>![Пример](./DemoChat.png)
> 💡 Готовый проект: [GitHub — WebSocket-Demo](https://github.com/pavenkostanislav/WebSocketAndRTKQueryLesson/tree/main/websocket-demo "Ссылка на каталог с приложением")

---

## 🎓 Заключение

Вы освоили:

- принципы работы WebSocket,
- интеграцию с современным state-менеджером,
- архитектурные паттерны для долгоживущих соединений.

Теперь вы готовы строить **реальные realtime-приложения** — от чатов до финансовых дашбордов.

Удачи в разработке! 🚀
