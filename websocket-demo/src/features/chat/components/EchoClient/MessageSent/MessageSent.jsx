import React, { useState } from 'react';
import './MessageSent.css';

const MessageSent = ({ data, sendMessage }) => {
    const [inputValue, setInputValue] = useState('');

    // Обработка отправки по Enter (без Shift)
    const handleKeyDown = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    // Отправка сообщения
    const handleSend = () => {
        const trimmed = inputValue.trim();
        if (!trimmed || !data || data.connectionState !== 'online') return;

        sendMessage(trimmed);
        setInputValue('');
    };

    const {
        connectionState = 'idle',
    } = data || {};

    return (
        <div className="input-area">
            <textarea
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="Введите сообщение..."
                className="textarea"
                rows="1"
            />
            <button
                onClick={handleSend}
                disabled={!inputValue.trim() || connectionState !== 'online'}
                className="send-button"
            >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="white">
                    <line x1="22" y1="2" x2="11" y2="13" />
                    <polygon points="22,2 15,22 11,13 2,9 22,2" />
                </svg>
            </button>
        </div>
    );
}

export default MessageSent;