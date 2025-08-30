import React, { useEffect, useState, useRef } from "react";
import "../mychat.css";
import {
  MDBTypography,
} from "mdb-react-ui-kit";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import {
  Avatar,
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
} from "@chakra-ui/react";
import {
  ArrowBackIcon,
  DeleteIcon,
  HamburgerIcon,
  ViewIcon,
} from "@chakra-ui/icons";
import CurrencyRupeeIcon from "@mui/icons-material/CurrencyRupee";
import FetchChat from "./FetchChat";
import SendChat from "./SendChat";
import Loading from "../resources/Loading";

export default function MobileChatPage() {
  const { id, useremail } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const authToken = localStorage.getItem("authToken");
  const authemail = localStorage.getItem("authemail");
  const fetchChatRef = useRef(null);

  const [product, setProduct] = useState({});
  const [profileData, setProfileData] = useState({});
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (id && useremail) {
      const fetchData = async () => {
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
          setIsLoading(false);
        } catch (error) {
          navigate("/chat");
          toast({
            title: "Error loading chat",
            status: "error",
            duration: 3000,
            isClosable: true,
          });
        }
      };
      fetchData();
      
      if (useremail === authemail) {
        navigate("/chat");
      } else {
        try {
          axios
            .get(`https://retrend143-retrend30-08-be.onrender.com/profilesearch?useremail=${useremail}`)
            .then((response) => {
              setProfileData(response.data);
              setIsLoading(false);
            })
            .catch((error) => {
              setIsLoading(false);
              navigate("/chat");
            });
        } catch {
          navigate("/chat");
        }
      }
    } else {
      setIsLoading(false);
      navigate("/chat");
    }
  }, [id, useremail, authToken, navigate, toast]);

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
        navigate("/chat");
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

  if (isLoading) {
    return <Loading />;
  }

  return (
    <Box className="mobile-chat-page" style={{ height: "100vh", display: "flex", flexDirection: "column" }}>
      <Card className="mobile-chat-header">
        <CardBody style={{ display: "flex", alignItems: "center", padding: "10px" }}>
          <Button 
            variant="ghost" 
            onClick={() => navigate("/chat")}
            className="back-button"
          >
            <ArrowBackIcon />
          </Button>
          
          <Box 
            className="user-info"
            onClick={() => navigate(`/profile/${useremail}`)}
            style={{ display: "flex", alignItems: "center", cursor: "pointer", marginLeft: "5px" }}
          >
            <Avatar
              src={profileData.picture}
              alt={profileData.name}
              size="sm"
              className="mx-2"
            />
            <Heading size="md" className="user-name">{profileData.name}</Heading>
          </Box>
          
          <Box style={{ marginLeft: "auto" }}>
            <Menu>
              <MenuButton
                as={IconButton}
                aria-label="Options"
                icon={<HamburgerIcon color="black" />}
                variant="ghost"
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
                  onClick={() => navigate(`/preview_ad/${id}`)}
                  icon={<ViewIcon color="green.500" />}
                  color="gray.800"
                  fontWeight="medium"
                  _hover={{ bg: "gray.100" }}
                >
                  See Product
                </MenuItem>
              </MenuList>
            </Menu>
          </Box>
        </CardBody>
      </Card>
      
      <Card className="product-info-card" style={{ margin: "10px", borderRadius: "8px", boxShadow: "0 2px 4px rgba(0,0,0,0.1)" }}>
        <CardBody style={{ padding: "12px" }}>
          <Flex alignItems="center" gap="12px">
            <Image
              boxSize="60px"
              objectFit="cover"
              src={product.productpic1}
              alt="Product Image"
              borderRadius="md"
              flexShrink="0"
            />
            <Box flex="1" minW="0">
              <Text fontWeight="600" fontSize="14px" color="#262626" noOfLines={1} mb="4px">
                {product.title}
              </Text>
              <Text fontWeight="700" fontSize="16px" color="#0095f6">
                ₹ {product.price}
              </Text>
            </Box>
            <Button
              size="sm"
              colorScheme="blue"
              variant="solid"
              onClick={() => navigate(`/preview_ad/${id}`)}
              style={{ flexShrink: "0" }}
            >
              View
            </Button>
          </Flex>
        </CardBody>
      </Card>
      
      <Divider />
      
      <Box 
        className="messages-container" 
        style={{ 
          flex: 1,
          overflowY: "auto",
          padding: "10px",
          display: "flex",
          flexDirection: "column"
        }}
      >
        <MDBTypography listUnStyled>
          <FetchChat 
            id={id} 
            toData={profileData} 
            to={useremail}
            ref={fetchChatRef}
          />
        </MDBTypography>
      </Box>
      
      <Box 
        className="send-message-container"
        style={{
          position: "relative",
          width: "100%",
          backgroundColor: "transparent",
          zIndex: 1000
        }}
      >
        <SendChat 
          id={id} 
          to={useremail} 
          onMessageSent={fetchChatRef?.current?.handleMessageSent}
        />
      </Box>
    </Box>
  );
}

function Text(props) {
  return <Box {...props} />;
} 