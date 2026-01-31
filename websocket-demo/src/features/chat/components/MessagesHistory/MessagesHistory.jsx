import React, { useEffect, useRef } from 'react';
import './MessagesHistory.css';

const MessagesHistory = ({ data }) => {
    const chatContainerRef = useRef(null);

    // Автопрокрутка чата вниз при новых сообщениях
    useEffect(() => {
        if (chatContainerRef.current) {
            chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        }
    }, [data?.messages]);

    const { messages = [] } = data || {};

    return (
        <div ref={chatContainerRef} className="chat-messages">
            {messages.length === 0 ? (
                <div className="empty-chat">Нет сообщений</div>
            ) : (
                messages.map((msg, idx) => (
                    <div
                        key={msg.id ?? idx}
                        className={`message message--${msg.isOwn ? 'own' : 'incoming'}`}
                    >
                        <div className={`bubble bubble--${msg.isOwn ? 'own' : 'incoming'}`}>
                            {msg.text}
                        </div>
                    </div>
                ))
            )}
        </div>
    );
}

export default MessagesHistory;