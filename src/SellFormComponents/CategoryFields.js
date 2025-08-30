import React, { useState, useEffect } from "react";
import {
  FormControl,
  FormLabel,
  Input,
  Select,
  SimpleGrid,
  Heading,
  Divider,
  Box,
  Checkbox,
  Stack,
  RadioGroup,
  Radio,
  ButtonGroup,
  Button,
  Text,
} from '@chakra-ui/react';
import {
  MDBCard,
  MDBCardBody,
} from 'mdb-react-ui-kit';

export default function CategoryFields({ category, onCategoryDataChange }) {
  // Car and Bike category fields
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [condition, setCondition] = useState("");
  const [fuel, setFuel] = useState("");
  const [kmDriven, setKmDriven] = useState("");
  
  // Mobile category fields
  const [mobileBrand, setMobileBrand] = useState("");

  // Current year for dropdowns
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 100 }, (_, i) => currentYear - i);
  
  // Popular mobile brands
  const popularMobileBrands = [
    "Apple", "Samsung", "Xiaomi", "Realme", "OnePlus", 
    "Vivo", "Oppo", "Motorola", "Google", "Nothing",
    "Infinix", "Tecno", "Poco", "Honor", "iQOO", "Other"
  ];

  useEffect(() => {
    // Create an object with the relevant data based on the category
    let categoryData = {};
    
    if (category.toLowerCase() === "cars" || category.toLowerCase() === "bikes" || 
        category.toLowerCase() === "motorcycles") {
      categoryData = {
        type: category.toLowerCase(),
        brand,
        model,
        year,
        condition,
        fuel,
        kmDriven
      };
    } else if (category.toLowerCase() === "mobiles" || category.toLowerCase() === "mobile phones") {
      // For mobile phones category
      categoryData = {
        type: "mobile",
        brand: mobileBrand,
        condition
      };
    } else {
      // For other categories, provide a generic structure
      categoryData = {
        type: category.toLowerCase(),
        condition
      };
    }
    
    // Pass the data to the parent component
    onCategoryDataChange(categoryData);
  }, [category, brand, model, year, condition, mobileBrand, fuel, kmDriven]);

  // Update the renderFields function to handle all categories
  const renderFields = () => {
    // For vehicle categories, show all fields
    if (category.toLowerCase() === "cars" || 
        category.toLowerCase() === "bikes" || 
        category.toLowerCase() === "motorcycles") {
      return (
        <>
          <FormControl id="brand" mb={4}>
            <FormLabel fontWeight="bold">Brand *</FormLabel>
            <Select 
              value={brand} 
              onChange={(e) => setBrand(e.target.value)}
              placeholder="Select Brand"
            >
              <option value="Honda">Honda</option>
              <option value="Hero">Hero</option>
              <option value="Bajaj">Bajaj</option>
              <option value="TVS">TVS</option>
              <option value="Yamaha">Yamaha</option>
              <option value="Royal Enfield">Royal Enfield</option>
              <option value="Suzuki">Suzuki</option>
              <option value="KTM">KTM</option>
              <option value="Harley Davidson">Harley Davidson</option>
              <option value="Ducati">Ducati</option>
              <option value="BMW">BMW</option>
              <option value="Other">Other</option>
            </Select>
          </FormControl>
          
          <FormControl id="model" mb={4}>
            <FormLabel fontWeight="bold">Model</FormLabel>
            <Input 
              value={model} 
              onChange={(e) => setModel(e.target.value)}
              placeholder="Enter model name"
            />
          </FormControl>
          
          <FormControl id="year" mb={4}>
            <FormLabel fontWeight="bold">Year *</FormLabel>
            <Select value={year} onChange={(e) => setYear(e.target.value)}>
              <option value="">Select Year</option>
              {years.map((y) => (
                <option key={y} value={y}>{y}</option>
              ))}
            </Select>
          </FormControl>
          
          <FormControl id="fuel" mb={4}>
            <FormLabel fontWeight="bold">Fuel *</FormLabel>
            <ButtonGroup isAttached>
              <Button 
                colorScheme={fuel === "Petrol" ? "blue" : "gray"}
                variant={fuel === "Petrol" ? "solid" : "outline"}
                onClick={() => setFuel("Petrol")}
              >
                Petrol
              </Button>
              <Button 
                colorScheme={fuel === "Electric" ? "blue" : "gray"}
                variant={fuel === "Electric" ? "solid" : "outline"}
                onClick={() => setFuel("Electric")}
              >
                Electric
              </Button>
              <Button 
                colorScheme={fuel === "Hybrid" ? "blue" : "gray"}
                variant={fuel === "Hybrid" ? "solid" : "outline"}
                onClick={() => setFuel("Hybrid")}
              >
                Hybrid
              </Button>
              <Button 
                colorScheme={fuel === "CNG" ? "blue" : "gray"}
                variant={fuel === "CNG" ? "solid" : "outline"}
                onClick={() => setFuel("CNG")}
              >
                CNG
              </Button>
              <Button 
                colorScheme={fuel === "Others" ? "blue" : "gray"}
                variant={fuel === "Others" ? "solid" : "outline"}
                onClick={() => setFuel("Others")}
              >
                Others
              </Button>
            </ButtonGroup>
          </FormControl>
          
          <FormControl id="kmDriven" mb={4}>
            <FormLabel fontWeight="bold">KM driven *</FormLabel>
            <Input 
              value={kmDriven} 
              onChange={(e) => setKmDriven(e.target.value)}
              placeholder="Enter kilometers driven"
              maxLength={6}
            />
            <Text fontSize="xs" color="gray.500" mt={1}>
              {kmDriven.length}/6 characters
            </Text>
          </FormControl>
          
          <FormControl id="condition" mb={4}>
            <FormLabel fontWeight="bold">Condition *</FormLabel>
            <RadioGroup value={condition} onChange={setCondition}>
              <Stack direction="row">
                <Radio value="New">New</Radio>
                <Radio value="Used">Used</Radio>
              </Stack>
            </RadioGroup>
          </FormControl>
        </>
      );
    }
    
    // For mobile phones category
    if (category.toLowerCase() === "mobiles" || 
        category.toLowerCase() === "mobile phones") {
      return (
        <>
          <FormControl id="mobileBrand" mb={4}>
            <FormLabel>Brand</FormLabel>
            <Select 
              value={mobileBrand} 
              onChange={(e) => setMobileBrand(e.target.value)}
              placeholder="Select Brand"
            >
              {popularMobileBrands.map((brand) => (
                <option key={brand} value={brand}>{brand}</option>
              ))}
            </Select>
          </FormControl>
          <FormControl id="condition">
            <FormLabel>Condition</FormLabel>
            <RadioGroup value={condition} onChange={setCondition}>
              <Stack direction="row">
                <Radio value="New">New</Radio>
                <Radio value="Used">Used</Radio>
              </Stack>
            </RadioGroup>
          </FormControl>
        </>
      );
    }
    
    // For all other categories, just show condition
    return (
      <FormControl id="condition">
        <FormLabel>Condition</FormLabel>
        <RadioGroup value={condition} onChange={setCondition}>
          <Stack direction="row">
            <Radio value="New">New</Radio>
            <Radio value="Used">Used</Radio>
          </Stack>
        </RadioGroup>
      </FormControl>
    );
  };

  return (
    <div className="mt-3 mb-3">
      <MDBCard>
        <MDBCardBody>
          {renderFields()}
        </MDBCardBody>
      </MDBCard>
    </div>
  );
}