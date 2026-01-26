import React from 'react';
import { CHAT_STATUS_CONFIG } from '../../../constants/chatStatus';
import './StatusDot.css';

const StatusDot = ({ data }) => {
    const { connectionState = 'idle' } = data || {};
    const status = CHAT_STATUS_CONFIG[connectionState] || CHAT_STATUS_CONFIG.idle;

    return (
        <div className="chat-header">
            <div className="status-dot" style={{ backgroundColor: status.color }} ></div>
            <span>{status.text}</span>
        </div>
    );
}
export default StatusDot;