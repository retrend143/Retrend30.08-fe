import React, { useState, useEffect } from "react";
import { 
  FormControl, 
  FormLabel, 
  Input, 
  Select, 
  Button, 
  ButtonGroup,
  Card,
  CardBody
} from '@chakra-ui/react';
import './FormStyles.css';
import { useParams } from 'react-router-dom';
import PropertyDetailsDisplay from '../components/PropertyDetailsDisplay';
import PropertyView from '../components/PropertyView';

export default function PropertySelector({ onPropertySelect }) {
  const { category, item } = useParams();
  
  // Property type
  const [propertyType, setPropertyType] = useState("");
  
  // BHK options
  const [bhk, setBhk] = useState("");
  
  // Bathrooms
  const [bathrooms, setBathrooms] = useState("");
  
  // Furnishing
  const [furnishing, setFurnishing] = useState("");
  
  // Project details
  const [projectStatus, setProjectStatus] = useState("");
  const [listedBy, setListedBy] = useState("");
  
  // Area details
  const [superBuiltupArea, setSuperBuiltupArea] = useState("");
  const [carpetArea, setCarpetArea] = useState("");
  const [maintenance, setMaintenance] = useState("");
  
  // Building details
  const [totalFloors, setTotalFloors] = useState("");
  const [floorNo, setFloorNo] = useState("");
  
  // Parking
  const [carParking, setCarParking] = useState("");
  
  // Direction
  const [facing, setFacing] = useState("");
  
  // Additional details
  const [projectName, setProjectName] = useState("");
  


  // Set property data for parent
  useEffect(() => {
    onPropertySelect({
      propertyType,
      bhk,
      bathrooms,
      furnishing,
      projectStatus,
      listedBy,
      superBuiltupArea,
      carpetArea,
      maintenance,
      totalFloors,
      floorNo,
      carParking,
      facing,
      projectName
    });
  }, [
    propertyType, bhk, bathrooms, furnishing, projectStatus, listedBy,
    superBuiltupArea, carpetArea, maintenance, totalFloors, floorNo,
    carParking, facing, projectName
  ]);

  // Available facing options
  const facingOptions = [
    "East", "West", "North", "South", 
    "North-East", "North-West", "South-East", "South-West"
  ];

  const renderButtonGroup = (options, selectedValue, setSelectedValue) => {
    return (
      <div className="form-button-group">
        {options.map((option) => {
          const isSelected = selectedValue === option.value;
          return (
            <div 
              key={option.value}
              className={`form-button-wrapper ${isSelected ? 'selected-wrapper' : ''}`}
              style={{
                position: 'relative',
                display: 'inline-block',
                margin: '0 8px 8px 0'
              }}
            >
              <button
                type="button"
                className={`form-button ${isSelected ? 'selected' : ''}`}
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setSelectedValue(option.value);
                }}
                style={{
                  WebkitAppearance: 'none',
                  MozAppearance: 'none',
                  appearance: 'none',
                  WebkitTapHighlightColor: 'transparent',
                  position: 'relative',
                  zIndex: 1,
                  width: '100%',
                  height: '100%',
                  border: 'none',
                  background: 'transparent',
                  padding: '8px 16px',
                  cursor: 'pointer',
                  textAlign: 'center',
                  borderRadius: '4px',
                  transition: 'all 0.2s ease-in-out',
                  ...(isSelected ? {
                    backgroundColor: '#3182ce',
                    color: 'white',
                    border: '1px solid #3182ce'
                  } : {
                    backgroundColor: 'white',
                    color: '#4a5568',
                    border: '1px solid #e2e8f0'
                  })
                }}
              >
                {option.label}
              </button>
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="mt-3 mb-3">
      <Card>
        <CardBody>
          <FormControl mb={4}>
            <FormLabel fontWeight="bold">Type *</FormLabel>
            {renderButtonGroup(
              [
                { value: "Flats / Apartments", label: "Flats / Apartments" },
                { value: "Independent / Builder Floors", label: "Independent / Builder Floors" },
                { value: "Farm House", label: "Farm House" },
                { value: "House & Villa", label: "House & Villa" }
              ],
              propertyType,
              setPropertyType
            )}
          </FormControl>

          <FormControl mb={4}>
            <FormLabel fontWeight="bold">BHK *</FormLabel>
            {renderButtonGroup(
              [
                { value: "1", label: "1" },
                { value: "2", label: "2" },
                { value: "3", label: "3" },
                { value: "4", label: "4" },
                { value: "4+", label: "4+" }
              ],
              bhk,
              setBhk
            )}
          </FormControl>

          <FormControl mb={4}>
            <FormLabel fontWeight="bold">Bathrooms *</FormLabel>
            {renderButtonGroup(
              [
                { value: "1", label: "1" },
                { value: "2", label: "2" },
                { value: "3", label: "3" },
                { value: "4", label: "4" },
                { value: "4+", label: "4+" }
              ],
              bathrooms,
              setBathrooms
            )}
          </FormControl>

          <FormControl mb={4}>
            <FormLabel fontWeight="bold">Furnishing *</FormLabel>
            {renderButtonGroup(
              [
                { value: "Furnished", label: "Furnished" },
                { value: "Semi-Furnished", label: "Semi-Furnished" },
                { value: "Unfurnished", label: "Unfurnished" }
              ],
              furnishing,
              setFurnishing
            )}
          </FormControl>

          <FormControl mb={4}>
            <FormLabel fontWeight="bold">Project Status *</FormLabel>
            {renderButtonGroup(
              [
                { value: "New Launch", label: "New Launch" },
                { value: "Ready to Move", label: "Ready to Move" },
                { value: "Under Construction", label: "Under Construction" }
              ],
              projectStatus,
              setProjectStatus
            )}
          </FormControl>

          <FormControl mb={4}>
            <FormLabel fontWeight="bold">Listed by *</FormLabel>
            {renderButtonGroup(
              [
                { value: "Builder", label: "Builder" },
                { value: "Dealer", label: "Dealer" },
                { value: "Owner", label: "Owner" }
              ],
              listedBy,
              setListedBy
            )}
          </FormControl>

          <FormControl mb={4}>
            <FormLabel fontWeight="bold">Super Builtup area sqft *</FormLabel>
            <Input 
              type="number" 
              value={superBuiltupArea} 
              onChange={(e) => setSuperBuiltupArea(e.target.value)} 
              placeholder="Enter Super Builtup area" 
            />
          </FormControl>

          <FormControl mb={4}>
            <FormLabel fontWeight="bold">Carpet Area sqft *</FormLabel>
            <Input 
              type="number" 
              value={carpetArea} 
              onChange={(e) => setCarpetArea(e.target.value)} 
              placeholder="Enter Carpet Area" 
            />
          </FormControl>

          <FormControl mb={4}>
            <FormLabel fontWeight="bold">Maintenance (Monthly)</FormLabel>
            <Input 
              type="number" 
              value={maintenance} 
              onChange={(e) => setMaintenance(e.target.value)} 
              placeholder="Enter Monthly Maintenance" 
            />
          </FormControl>

          <FormControl mb={4}>
            <FormLabel fontWeight="bold">Total Floors</FormLabel>
            <Input 
              type="number" 
              value={totalFloors} 
              onChange={(e) => setTotalFloors(e.target.value)} 
              placeholder="Enter Total Floors" 
            />
          </FormControl>

          <FormControl mb={4}>
            <FormLabel fontWeight="bold">Floor No</FormLabel>
            <Input 
              type="number" 
              value={floorNo} 
              onChange={(e) => setFloorNo(e.target.value)} 
              placeholder="Enter Floor Number" 
            />
          </FormControl>

          <FormControl mb={4}>
            <FormLabel fontWeight="bold">Car Parking</FormLabel>
            {renderButtonGroup(
              [
                { value: "0", label: "None" },
                { value: "1", label: "1" },
                { value: "2", label: "2" },
                { value: "3", label: "3" },
                { value: "4", label: "4+" }
              ],
              carParking,
              setCarParking
            )}
          </FormControl>

          <FormControl mb={4}>
            <FormLabel fontWeight="bold">Facing</FormLabel>
            <Select value={facing} onChange={(e) => setFacing(e.target.value)}>
              {facingOptions.map(option => (
                <option key={option} value={option}>{option}</option>
              ))}
            </Select>
          </FormControl>

          <FormControl mb={4}>
            <FormLabel fontWeight="bold">Project Name</FormLabel>
            <Input 
              value={projectName} 
              onChange={(e) => setProjectName(e.target.value)} 
              placeholder="Enter Project Name" 
              maxLength={70}
            />
            <div style={{ textAlign: 'right', fontSize: '0.8rem', color: 'gray' }}>
              {projectName.length} / 70
            </div>
          </FormControl>
        </CardBody>
      </Card>
    </div>
  );
}