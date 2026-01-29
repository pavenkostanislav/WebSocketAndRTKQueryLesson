# 📡 WebSocket Echo Chat

Демонстрационное приложение чата с использованием **RTK Query** и **WebSocket**.  
Показывает, как интегрировать реалтайм-соединения в Redux-архитектуру с автоматическим управлением жизненным циклом.

![Chat Screenshot](../doc/s09/assets/DemoChat.png)

---

## 🛠️ Технологии

- **React 19+**
- **Redux Toolkit (RTK Query)**
- **WebSocket API**
- **ESLint**

---

## ▶️ Запуск

```bash
npm run dev
```

Приложение будет доступно по адресу: [http://localhost:5173](http://localhost:5173) (порт может отличаться — смотрите в консоли).

> 💡 По умолчанию используется публичный эхо-сервер: `wss://echo.websocket.org`

---

## 📁 Структура проекта

```bash
src/
├── app/                        # Redux store
├── features/chat/              # Фича "чат"
│   ├── api/                    # RTK Query API
│   └── components/EchoClient   # React-компоненты
│       ├── ConnectionLog/      # React-компоненты
│       ├── MessageSent/        # React-компоненты
│       ├── MessagesHistory/    # React-компоненты
│       ├── StatusDot/          # React-компоненты
│       └── UrlControl/         # React-компоненты
│   ├── hooks/                  # Кастомные хуки
│   └── constants/              # Константы (статусы, URL)
├── shared/                     # Общие константы
└── main.js                     # Точка входа
```

---

## 🧩 Возможности

- Автоматическое переподключение (до 3 попыток)
- Отправка и получение сообщений
- Визуализация состояния соединения
- Лог переподключений
- Прокрутка чата вниз при новых сообщениях

---

## 🚀 Сборка для продакшена

```bash
npm run build
```

Сборка в папку `dist/`.
