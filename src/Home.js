import React, { useEffect, useState } from "react";
import {Box, Button, Container, Grid, GridItem, Text, Flex} from "@chakra-ui/react";
import CatNavbar from "./CatNavbar";
import ProductCard from "./ProductCards/ProductCard";
import axios from "axios";
import { Link } from "react-router-dom";
import Loading from "./resources/Loading";
import { API_BASE_URL } from "./utils/config"; // Import the API base URL
import "./ProductCards/ResponsiveCardStyles.css"; // Import responsive card styles

function Home() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [visibleproducts, setVisibleProducts] = useState(10);
  const [currentLocation, setCurrentLocation] = useState(null);
  
  // Calculate if there are more products to load
  // Show Load More button when there are more than 10 products available
  const hasMoreProductsToLoad = products.length > 10;

  const getProducts = async () => {
    try {
      const savedLocation = localStorage.getItem('userLocation');
      const locationData = savedLocation ? JSON.parse(savedLocation) : null;
      setCurrentLocation(locationData?.name);

      const response = await axios.get(`${API_BASE_URL}/getProducts`);
      
      // Filter and sort products based on location hierarchy
      let filteredProducts = response.data;
      if (locationData?.address) {
        // Sort products by location relevance
        filteredProducts.sort((a, b) => {
          const aAddress = a.address?.[0] || {};
          const bAddress = b.address?.[0] || {};
          const userAddress = locationData.address;

          // Calculate relevance score (higher = more relevant)
          const getRelevanceScore = (address) => {
            let score = 0;
            // Exact area match (highest priority)
            if (address.area?.toLowerCase() === userAddress.area?.toLowerCase()) score += 4;
            // City match (high priority)
            if (address.city?.toLowerCase() === userAddress.city?.toLowerCase()) score += 2;
            // State match (lower priority)
            if (address.state?.toLowerCase() === userAddress.state?.toLowerCase()) score += 1;
            return score;
          };

          const scoreA = getRelevanceScore(aAddress);
          const scoreB = getRelevanceScore(bAddress);

          // Sort by relevance score (higher first)
          if (scoreB !== scoreA) return scoreB - scoreA;
          
          // If same relevance, sort by date
          return new Date(b.createdAt) - new Date(a.createdAt);
        });

        // Filter out products from other states
        filteredProducts = filteredProducts.filter(product => {
          const productAddress = product.address?.[0];
          return productAddress?.state?.toLowerCase() === locationData.address.state?.toLowerCase();
        });
      }

      // Apply promotion sorting within the location-based results
      const sortedProducts = filteredProducts.sort((a, b) => {
        if (a.isPromoted && !b.isPromoted) return -1;
        if (!a.isPromoted && b.isPromoted) return 1;
        return 0;
      });
      
      setProducts(sortedProducts);
      setLoading(false);
    } catch (err) {
      console.error(err);
      setLoading(false);
    }
  };

  // Listen for location changes
  useEffect(() => {
    const handleLocationChange = () => {
      getProducts();
    };

    window.addEventListener('locationChanged', handleLocationChange);
    return () => window.removeEventListener('locationChanged', handleLocationChange);
  }, []);

  useEffect(() => {
    getProducts();
  }, []);

  if (loading) {
    return <Loading />;
  }

  // Count promoted products for display
  const promotedCount = products.filter(product => product.isPromoted).length;

  // Function to load more products
  const loadMoreProducts = () => {
    setVisibleProducts(prevCount => {
      const newCount = prevCount + 10;
      // Ensure we don't exceed the total number of products
      return Math.min(newCount, products.length);
    });
    
    // Scroll to show new content with a slight delay to allow rendering
    setTimeout(() => {
      window.scrollTo({
        top: document.documentElement.scrollHeight - 800,
        behavior: 'smooth',
      });
    }, 100);
  };

  return (
    <Box style={{ marginBottom: "80px" }}>
      <CatNavbar />
      <Container maxW="container.xl" pb={16} mb={10} px={{ base: 2, sm: 3, md: 4, lg: 6 }} className="home-container">
        {promotedCount > 0 && (
          <Text 
            fontSize="lg" 
            fontWeight="bold" 
            mb={4} 
            mt={4} 
            color="green.600"
          >
            
          </Text>
        )}
        
        <Box position="relative" minH="500px">
          <Grid 
            templateColumns={{ 
              base: "repeat(2, 1fr)", // 2 cards per row on very small screens
              sm: "repeat(2, 1fr)", // 2 cards per row on small screens (up to 768px)
              md: "repeat(3, 1fr)", // 3 cards per row on medium screens (768px+)
              lg: "repeat(4, 1fr)", // 4 cards per row on large screens (992px+)
              xl: "repeat(5, 1fr)" // 5 cards per row on extra large screens (1200px+)
            }} 
            gap={{ base: 3, sm: 3, md: 4, lg: 5, xl: 6 }} /* Increased gap for better spacing */
            autoFlow="row dense"
            justifyItems="stretch"
            maxW="container.xl"
            mb={12}
            className="product-grid"
          >
            {products.slice(0, visibleproducts).map((product) => (
              <GridItem 
                key={product._id} 
                w="100%"
                className="product-grid-item" mb={4}
              >
                <Link to={`/preview_ad/${product._id}`} style={{ display: 'block', height: '100%', marginBottom: '15px' }} className="product-card-container">
                  <ProductCard product={product} />
                </Link>
              </GridItem>
            ))}
          </Grid>
          
          {/* Only show Load More button when exactly 10 products are displayed and there are more products available */}
          {hasMoreProductsToLoad && (
            <Flex justifyContent="center" w="100%" mt={8} mb={12} position="relative">
              <Button
                bgGradient="linear(to-r, teal.400, cyan.600)"
                color="white"
                px={8}
                py={6}
                fontSize="md"
                _hover={{
                  bgGradient: "linear(to-r, teal.600, cyan.800)",
                }}
                _active={{
                  bgGradient: "linear(to-r, teal.800, cyan.900)",
                }}
                onClick={loadMoreProducts}
              >
                Load More
              </Button>
            </Flex>
          )}
        </Box>
      </Container>
    </Box>
  );
}

export default Home;
