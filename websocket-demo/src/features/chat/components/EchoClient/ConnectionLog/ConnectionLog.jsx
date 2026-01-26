import React from 'react';
import './ConnectionLog.css';

const ConnectionLog = ({ data }) => {
    const { reconnectLogs = [] } = data || {};
    return (
        <>
            {reconnectLogs.length > 0 && (
                <div className="logs">
                    <ul>
                        {reconnectLogs.map((log, i) => (<li key={i}>{log}</li>))}
                    </ul>
                </div>
            )}
        </>
    );
}

export default ConnectionLog
