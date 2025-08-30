import React, { useEffect, useState, useRef } from "react";
import "./mychat.css";
import {
  MDBContainer,
  MDBRow,
  MDBCol,
  MDBCardImage,
  MDBTypography,
} from "mdb-react-ui-kit";
import CatNavbar from "./CatNavbar";
import { Link, useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Avatar,
  AvatarGroup,
  Box,
  Button,
  Card,
  CardBody,
  Container,
  Divider,
  Flex,
  Heading,
  IconButton,
  Image,
  Menu,
  MenuButton,
  MenuItem,
  MenuList,
  useToast,
  useMediaQuery,
} from "@chakra-ui/react";
import {
  CloseIcon,
  DeleteIcon,
  HamburgerIcon,
  ViewIcon,
} from "@chakra-ui/icons";
import ForumIcon from "@mui/icons-material/Forum";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import Inbox from "./ChatComponents/Inbox";
import FetchChat from "./ChatComponents/FetchChat";
import SendChat from "./ChatComponents/SendChat";
import Loading from "./resources/Loading";

export default function MyChat() {
  const { id, useremail } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const authToken = localStorage.getItem("authToken");
  const authemail = localStorage.getItem("authemail");
  const [isMobile] = useMediaQuery("(max-width: 768px)");

  const [product, setProduct] = useState({});
  const [profileData, setProfileData] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [ChatScreen, setChatScreen] = useState(false);

  const fetchChatRef = useRef(null);

  useEffect(() => {
    // If on mobile and has chat params, redirect to mobile chat page
    if (isMobile && id && useremail) {
      navigate(`/mobile-chat/${id}/${useremail}`);
      return;
    }

    if (id && useremail) {
      const fetchData = async () => {
        setChatScreen(true);
        try {
          const response = await axios.post(
            `https://retrend143-retrend30-08-be.onrender.com/previewad/${id}`,
            {},
            {
              headers: {
                Authorization: `Bearer ${authToken}`,
              },
            }
          );
          setProduct(response.data.product);
          setIsLoading(false); // Set loading state to false when data is fetched successfully
        } catch (error) {
          setChatScreen(false);
        }
      };
      fetchData();
      if (useremail === authemail) {
        setChatScreen(false);
      } else {
        setChatScreen(true);
        try{
          axios
            .get(`https://retrend143-retrend30-08-be.onrender.com/profilesearch?useremail=${useremail}`)
            .then((response) => {
              setProfileData(response.data);
              setIsLoading(false);
            })
            .catch((error) => {
              setIsLoading(false);
              setChatScreen(false);
            });
          }
          catch{
            setChatScreen(false);
          }
      }

    } else {
      setIsLoading(false);
    }
  }, [id, useremail, authToken, product.useremail, isMobile, navigate]);

  if (isLoading) {
    return <Loading />;
  }

  const handleDelete = () => {
    setIsLoading(true);
    axios
      .post(
        `https://retrend143-retrend30-08-be.onrender.com/deletechat/${id}`,
        {},
        {
          headers: {
            Authorization: `Bearer ${authToken}`,
          },
        }
      )
      .then((response) => {
        setIsLoading(false);
        setChatScreen(false);
        toast({
          title: "Chat Deleted",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
      })
      .catch((error) => {
        setIsLoading(false);
        toast({
          title: "No Chats Found",
          status: "error",
          duration: 3000,
          isClosable: true,
        });
      });
  };

  return (
    <>
      <CatNavbar />
      <div style={{ 
        minHeight: "calc(100vh - 140px)", 
        display: "flex", 
        alignItems: "center", 
        justifyContent: "center",
        padding: "10px 20px"
      }}>
        <div className="chat-container">
        {/* Left Sidebar - Conversation List */}
        <div className="chat-sidebar">
          <div className="chat-sidebar-header">
            <h3>Messages</h3>
          </div>
          <div className="conversation-list">
            <Inbox />
          </div>
        </div>

        {/* Right Chat Window */}
        <div className="chat-window">
          {ChatScreen ? (
            <>
              {/* Chat Header */}
              <div className="chat-header">
                <img
                  src={profileData.picture}
                  alt={profileData.name}
                  className="chat-header-avatar"
                />
                <div className="chat-header-info">
                  <h4>{profileData.name}</h4>
                </div>
                <div style={{ marginLeft: "auto", display: "flex", gap: "8px" }}>
                  <Menu>
                    <MenuButton
                      as={IconButton}
                      aria-label="Options"
                      icon={<HamburgerIcon color="black" />}
                      variant="ghost"
                      size="sm"
                      color="black"
                    />
                    <MenuList bg="white" border="1px solid" borderColor="gray.200" borderRadius="md" boxShadow="lg">
                      <MenuItem
                        icon={<DeleteIcon color="red.500" />}
                        onClick={handleDelete}
                        color="gray.800"
                        fontWeight="medium"
                        _hover={{ bg: "gray.100" }}
                      >
                        Delete Chat
                      </MenuItem>
                      <MenuItem
                        as={Link}
                        to={`/preview_ad/${id}`}
                        icon={<ViewIcon color="green.500" />}
                        color="gray.800"
                        fontWeight="medium"
                        _hover={{ bg: "gray.100" }}
                      >
                        See Product
                      </MenuItem>
                    </MenuList>
                  </Menu>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setChatScreen(false)}
                    color="black"
                  >
                    <CloseIcon color="black" />
                  </Button>
                </div>
              </div>

              {/* Product Info Section */}
              <div className="product-info-section">
                <div className="product-info-card">
                  <img
                    src={product.productpic1}
                    alt={product.title}
                    className="product-image"
                  />
                  <div className="product-details">
                    <h5 className="product-title">{product.title}</h5>
                    <p className="product-price">₹ {product.price}</p>
                  </div>
                  <div className="product-actions">
                    <Link to={`/preview_ad/${id}`} className="view-product-btn">
                      View Product
                    </Link>
                  </div>
                </div>
              </div>

              {/* Messages Container */}
              <div className="messages-container">
                <MDBTypography listUnStyled>
                  <FetchChat 
                    id={id} 
                    toData={profileData} 
                    to={useremail} 
                    ref={fetchChatRef} 
                  />
                </MDBTypography>
              </div>

              {/* Chat Input */}
              <div className="chat-input-container">
                <SendChat 
                  id={id} 
                  to={useremail} 
                  onMessageSent={fetchChatRef?.current?.handleMessageSent} 
                />
              </div>
            </>
          ) : (
            <div style={{ 
              display: "flex", 
              flexDirection: "column", 
              alignItems: "center", 
              justifyContent: "center", 
              height: "100%",
              color: "#8e8e8e"
            }}>
              <ForumIcon style={{ fontSize: "48px", marginBottom: "16px" }} />
              <h3>Your Messages</h3>
              <p>Send photos and messages to friends</p>
            </div>
          )}
        </div>
        </div>
      </div>
    </>
  );
}
