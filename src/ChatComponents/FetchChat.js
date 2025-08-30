import { Box } from "@chakra-ui/react";
import axios from "axios";
import { MDBCard, MDBCardBody, MDBCardHeader, MDBIcon } from "mdb-react-ui-kit";
import React, { useEffect, useRef, useState, forwardRef, useImperativeHandle } from "react";
import Loading from "../resources/Loading";
import { CheckIcon } from "@chakra-ui/icons";
import { Text } from "@chakra-ui/react";

const FetchChat = forwardRef(({ id, toData, to }, ref) => {
  const authPicture = localStorage.getItem("authpicture");
  const authName = localStorage.getItem("authname");
  const authemail = localStorage.getItem("authemail");
  const authToken = localStorage.getItem("authToken");
  const [messages, setMessages] = useState([]);
  const [pendingMessages, setPendingMessages] = useState([]);
  const [hasNewMessages, setHasNewMessages] = useState(false);
  const messageContainerRef = useRef(null);
  const bottomRef = useRef(null); // Dummy ref at the bottom for reliable scrolling
  const [isLoading, setIsLoading] = useState(true);
  const [userScrolled, setUserScrolled] = useState(false);
  const [isPolling, setIsPolling] = useState(true);
  const lastFetchTimeRef = useRef(Date.now());
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const [lastMessageCount, setLastMessageCount] = useState(0);

  // Scroll to bottom when ref becomes available
  useEffect(() => {
    if (messageContainerRef.current && bottomRef.current) {
      console.log('Refs became available - scrolling to bottom');
      bottomRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messageContainerRef.current, bottomRef.current]);

  const formatTime = (timestamp) => {
    const date = new Date(timestamp);
    const options = {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
      hour12: false,
    };
    return date.toLocaleDateString("en-US", options);
  };

  // Handle adding a pending message
  const handleMessageSent = (pendingMessage, messageIdToRemove) => {
    if (messageIdToRemove) {
      // Remove a specific pending message (in case of error)
      setPendingMessages(prev => prev.filter(msg => msg._id !== messageIdToRemove));
      return;
    }
    
    if (pendingMessage) {
      // Immediately add the new pending message for instant feedback
      setPendingMessages(prev => [...prev, pendingMessage]);
      
      // Reset scroll state to allow auto-scroll
      setUserScrolled(false);
      
      console.log('Message sent, will scroll to bottom after render');
      
      // Trigger an immediate fetch to try to get the real message
      fetchNewMessages();
    }
  };

  // Auto-scroll when new messages arrive (only if user didn't scroll up)
  useEffect(() => {
    const currentMessageCount = messages.length + pendingMessages.length;
    
    // Check if new messages were added
    const hasNewMessages = currentMessageCount > lastMessageCount;
    
    if (hasNewMessages && !userScrolled) {
      console.log('New messages detected, scrolling to bottom');
      // Use scrollIntoView on the dummy bottom div for reliable scrolling
      setTimeout(() => {
        if (bottomRef.current) {
          bottomRef.current.scrollIntoView({ behavior: 'smooth' });
          console.log('Scrolled to bottom using scrollIntoView');
        }
      }, 100);
    }
    
    setLastMessageCount(currentMessageCount);
  }, [messages, pendingMessages, userScrolled, lastMessageCount]);

  // Special effect for pending messages - always ensure they're visible
  useEffect(() => {
    if (pendingMessages.length > 0) {
      // When pending messages are added (user sent a message), force scroll to bottom
      console.log('Pending messages detected, forcing scroll to bottom');
      setTimeout(() => {
        if (bottomRef.current) {
          bottomRef.current.scrollIntoView({ behavior: 'smooth' });
          console.log('Pending message scroll applied using scrollIntoView');
        }
      }, 100);
    }
  }, [pendingMessages]);

  // Always scroll on initial load
  useEffect(() => {
    if (isInitialLoad && bottomRef.current) {
      console.log('Initial load - scrolling to bottom');
      setTimeout(() => {
        bottomRef.current.scrollIntoView({ behavior: 'smooth' });
      }, 100);
      setIsInitialLoad(false);
    }
  }, [isInitialLoad]);

  // Track whether user scrolled up manually
  useEffect(() => {
    const container = messageContainerRef.current;
    if (!container) return;

    const handleScroll = () => {
      const isAtBottom = 
        container.scrollHeight - container.scrollTop <= 
        container.clientHeight + 20; // small tolerance
      setUserScrolled(!isAtBottom);
    };

    container.addEventListener("scroll", handleScroll);
    return () => container.removeEventListener("scroll", handleScroll);
  }, []);

  // Expose methods to parent component
  useImperativeHandle(ref, () => ({
    handleMessageSent
  }));

  // Define fetchNewMessages outside useEffect to make it reusable
  const fetchNewMessages = async () => {
    // Throttle fetches to prevent excessive API calls
    const now = Date.now();
    if (now - lastFetchTimeRef.current < 500) {
      return; // Skip if less than 500ms since last fetch
    }
    lastFetchTimeRef.current = now;
    
    try {
      const response = await axios.get("https://retrend143-retrend30-08-be.onrender.com/api/new-messages", {
        params: { id, to },
        headers: {
          Authorization: `Bearer ${authToken}`,
        },
      });
      const serverMessages = response.data;
      
      // If we have any server messages, remove pending messages that have been confirmed
      if (serverMessages.length > 0) {
        // Remove pending messages that now exist in server data
        setPendingMessages(prev => {
          // Keep only pending messages whose content isn't in the server response
          const filteredPending = prev.filter(pendingMsg => {
            // Check if this pending message content now exists in the server data
            const matchingServerMsg = serverMessages.find(
              serverMsg => 
                serverMsg.from === pendingMsg.from && 
                serverMsg.message === pendingMsg.message &&
                Math.abs(new Date(serverMsg.createdAt) - new Date(pendingMsg.createdAt)) < 10000 // Within 10 seconds
            );
            // If we found a match, this pending message should be removed
            return !matchingServerMsg;
          });
          
          return filteredPending;
        });
      }
      
      // Update the confirmed messages from the server
      setMessages(serverMessages);
      setHasNewMessages(true);
      setIsLoading(false);
      
      // Mark messages as read if they're sent to the current user
      if (serverMessages.length > 0) {
        const unreadMessages = serverMessages.filter(
          msg => msg.to === authemail && !msg.isRead
        );
        
        if (unreadMessages.length > 0) {
          try {
            await axios.post("https://retrend143-retrend30-08-be.onrender.com/mark-messages-read", 
              { messageIds: unreadMessages.map(msg => msg._id) },
              {
                headers: {
                  Authorization: `Bearer ${authToken}`,
                },
              }
            );
          } catch (error) {
            console.error("Error marking messages as read:", error);
          }
        }
      }
    } catch (error) {
      console.error("Error fetching messages:", error);
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      // Initial fetch
      fetchNewMessages();

      // Set up polling with a shorter interval (1.5 seconds instead of 3)
      const intervalId = setInterval(() => {
        if (isPolling) {
          fetchNewMessages();
        }
      }, 1500);

      return () => {
        clearInterval(intervalId);
      };
    }
  }, [id, authToken, to, authemail, isPolling]);

  // Component visibility handling - pause polling when tab is not visible
  useEffect(() => {
    const handleVisibilityChange = () => {
      setIsPolling(!document.hidden);
      // If becoming visible, do an immediate fetch
      if (!document.hidden) {
        fetchNewMessages();
      }
    };

    document.addEventListener('visibilitychange', handleVisibilityChange);
    
    return () => {
      document.removeEventListener('visibilitychange', handleVisibilityChange);
    };
  }, []);

  if (isLoading) {
    return <Loading />;
  }

  // Combine confirmed messages with pending messages for display
  const allMessages = [...messages, ...pendingMessages].sort((a, b) => 
    new Date(a.createdAt) - new Date(b.createdAt)
  );

  return (
    <div
      className="fetch-chat-messages-container"
      ref={messageContainerRef}
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "8px",
        padding: "20px",
        overflowY: "auto",
        flex: 1,
        position: "relative",
        height: "100%"
      }}
    >
      {/* Scroll to bottom button */}
      {userScrolled && (
        <button
          onClick={() => {
            if (bottomRef.current) {
              bottomRef.current.scrollIntoView({ behavior: 'smooth' });
            }
          }}
          style={{
            position: "absolute",
            bottom: "20px",
            right: "20px",
            width: "40px",
            height: "40px",
            borderRadius: "50%",
            backgroundColor: "#0095f6",
            color: "white",
            border: "none",
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            boxShadow: "0 2px 8px rgba(0,0,0,0.2)",
            zIndex: 1000,
            fontSize: "14px"
          }}
          title="Scroll to latest messages"
        >
          <i className="fas fa-chevron-down"></i>
        </button>
      )}
      {allMessages.length === 0 ? (
        <div style={{ 
          display: "flex", 
          flexDirection: "column", 
          alignItems: "center", 
          justifyContent: "center", 
          height: "100%",
          color: "#8e8e8e"
        }}>
          <p>No messages yet. Start a conversation!</p>
        </div>
      ) : (
        allMessages.map((message, index) => (
          <div 
            key={message._id || index} 
            className={`message-bubble ${message.from === authemail ? 'message-sent' : 'message-received'}`}
            style={{
              alignSelf: message.from === authemail ? 'flex-end' : 'flex-start',
              maxWidth: '60%'
            }}
          >
            <div style={{ marginBottom: '4px' }}>
              {message.message}
            </div>
            <div className="message-time">
              {formatTime(message.createdAt)}
              {message.from === authemail && (
                <span style={{ marginLeft: '4px' }}>
                  {message.isPending ? (
                    <span style={{ color: '#8e8e8e' }}>
                      <i className="fas fa-clock" style={{ fontSize: '12px' }}></i>
                    </span>
                  ) : message.isRead ? (
                    <span style={{ color: '#0095f6' }}>
                      <i className="fas fa-check-double" style={{ fontSize: '12px' }}></i>
                    </span>
                  ) : (
                    <span style={{ color: '#8e8e8e' }}>
                      <i className="fas fa-check" style={{ fontSize: '12px' }}></i>
                    </span>
                  )}
                </span>
              )}
            </div>
          </div>
        ))
      )}
      {/* Dummy div at the bottom for reliable scrolling */}
      <div ref={bottomRef} style={{ height: '1px' }} />
    </div>
  );
});

export default FetchChat;
