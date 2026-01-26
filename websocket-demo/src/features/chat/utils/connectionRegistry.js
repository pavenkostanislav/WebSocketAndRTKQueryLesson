// Простой in-memory реестр
const registry = new Map();

export const getConnection = (url) => registry.get(url);
export const setConnection = (url, sendFn) => registry.set(url, sendFn);
export const removeConnection = (url) => registry.delete(url);