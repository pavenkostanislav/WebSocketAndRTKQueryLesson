import React, { useState } from 'react';
import { useChatConnection } from './hooks/useChatConnection';
import { DEFAULT_WS_URL } from './constants/connection';
import UrlControl from './components/UrlControl/UrlControl';
import StatusDot from './components/StatusDot/StatusDot';
import ConnectionLog from './components/ConnectionLog/ConnectionLog';
import MessagesHistory from './components/MessagesHistory/MessagesHistory';
import MessageSent from './components/MessageSent/MessageSent';
import './Chat.css';

const Chat = () => {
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

export default Chat;
