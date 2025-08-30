import axios from "axios";
import React, { useEffect, useState } from "react";
import Loading from "../resources/Loading";
import { Box, Heading, Text, Flex, useMediaQuery } from "@chakra-ui/react";
import { ChatIcon } from "@chakra-ui/icons";
import { useNavigate } from "react-router-dom";

export default function Inbox() {
  const [newChats, setNewChats] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const authToken = localStorage.getItem("authToken");
  const authemail = localStorage.getItem("authemail");
  const [isLoading, setIsLoading] = useState(true);
  const [isMobile] = useMediaQuery("(max-width: 768px)");
  const navigate = useNavigate();

  useEffect(() => {
    const fetchNewChats = async () => {
      try {
        const response = await axios.get("https://retrend143-retrend30-08-be.onrender.com/api/newchats", {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        });
        const data = response.data;
        setNewChats(data);
        
        // Calculate total unread messagess
        const totalUnread = data.reduce((total, chat) => 
          total + (chat.unreadCount || 0), 0);
        setUnreadCount(totalUnread);
        
        setIsLoading(false);
      } catch (error) {
        console.error(error);
      }
    };

    // Fetch new messages every second
    const intervalId = setInterval(fetchNewChats, 1000);

    return () => {
      clearInterval(intervalId);
    };
  }, [authToken]);

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffMs = now - date;
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24));
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffMinutes = Math.floor(diffMs / (1000 * 60));

    if (diffDays > 0) {
      return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    } else if (diffHours > 0) {
      return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    } else if (diffMinutes > 0) {
      return `${diffMinutes} minute${diffMinutes > 1 ? 's' : ''} ago`;
    } else {
      return 'Just now';
    }
  };

  const handleChatClick = (e, chat) => {
    // If on mobile, navigate to the dedicated mobile page
    if (isMobile) {
      e.preventDefault();
      const isUserSender = chat.from === authemail;
      const otherUser = isUserSender ? chat.to : chat.from;
      navigate(`/mobile-chat/${chat.product_id}/${otherUser}`);
    }
    // On desktop, the default link behavior works
  };

  if (isLoading) {
    return <Loading />;
  }

  if (newChats.length === 0) {
    return (
      <div style={{ 
        display: "flex", 
        flexDirection: "column", 
        alignItems: "center", 
        justifyContent: "center", 
        height: "100%",
        color: "#8e8e8e",
        padding: "20px"
      }}>
        <ChatIcon boxSize={8} />
        <Text style={{ marginTop: "12px", fontWeight: "600" }}>No conversations yet</Text>
        <Text style={{ fontSize: "14px", textAlign: "center" }}>
          When you start chatting with sellers or buyers, you'll see your conversations here
        </Text>
      </div>
    );
  }

  return (
    <div>
      {newChats.map((chat, index) => {
        const isUserSender = chat.from === authemail;
        const otherUser = isUserSender ? chat.to : chat.from;
        const chatLink = isMobile
          ? `/mobile-chat/${chat.product_id}/${otherUser}`
          : `/chat/${chat.product_id}/${otherUser}`;
        
        // Fix the profile picture issue by ensuring we have a valid URL
        const profilePicture = chat.user?.picture && chat.user.picture !== "undefined" 
          ? chat.user.picture 
          : "https://mdbcdn.b-cdn.net/img/Photos/new-templates/bootstrap-chat/ava1-bg.webp";
        
        return (
          <div key={index} className="conversation-item">
            <a 
              href={chatLink} 
              onClick={(e) => handleChatClick(e, chat)}
              style={{ 
                display: "flex", 
                alignItems: "center", 
                width: "100%",
                textDecoration: "none",
                color: "inherit"
              }}
            >
              <img
                src={profilePicture}
                alt={chat.user?.name || "User"}
                className="conversation-avatar"
                onError={(e) => {
                  e.target.onerror = null;
                  e.target.src = "https://mdbcdn.b-cdn.net/img/Photos/new-templates/bootstrap-chat/ava1-bg.webp";
                }}
              />
              <div className="conversation-info">
                <div className="conversation-name">
                  {chat.user?.name || "User"}
                </div>
                <div className="conversation-preview">
                  {isUserSender ? "You: " : ""}{chat.message}
                </div>
              </div>
              <div className="conversation-time">
                {formatTime(chat.createdAt)}
              </div>
              {!isUserSender && !chat.isRead && (
                <div style={{
                  width: "8px",
                  height: "8px",
                  borderRadius: "50%",
                  backgroundColor: "#0095f6",
                  marginLeft: "8px"
                }}></div>
              )}
            </a>
          </div>
        );
      })}
    </div>
  );
}
