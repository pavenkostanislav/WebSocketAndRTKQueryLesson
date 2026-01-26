import React, { useState } from 'react';
import { useChatConnection } from '../../hooks/useChatConnection';
import { DEFAULT_WS_URL } from '../../../../shared/constants';
import UrlControl from './UrlControl/UrlControl';
import StatusDot from './StatusDot/StatusDot';
import ConnectionLog from './ConnectionLog/ConnectionLog';
import MessagesHistory from './MessagesHistory/MessagesHistory';
import MessageSent from './MessageSent/MessageSent';
import './EchoClient.css';

const EchoClient = () => {
  const [wsUrl, setWsUrl] = useState(DEFAULT_WS_URL);
  const { data, isLoading, refetch, sendMessage } = useChatConnection(wsUrl);


  if (isLoading && !data) {
    return <p className="loading">Загрузка чата...</p>;
  }

  return (
    <div className="chat-container">
      <UrlControl refetch={refetch} wsUrl={wsUrl} setWsUrl={setWsUrl} ></UrlControl>
      <StatusDot data={data} ></StatusDot>
      <MessagesHistory data={data} ></MessagesHistory>
      <MessageSent data={data} sendMessage={sendMessage}></MessageSent>
      <ConnectionLog data={data}></ConnectionLog>
    </div>
  );
}

export default EchoClient;
