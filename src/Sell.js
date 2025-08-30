import React, { useState, useEffect } from "react";
import { MDBContainer, MDBCard, MDBCardBody, MDBCardHeader, MDBBtn, MDBIcon } from "mdb-react-ui-kit";
import { useNavigate, useLocation } from 'react-router-dom';
import { categories } from "./resources/Catagories";
// Import Material-UI icons
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import ApartmentIcon from '@mui/icons-material/Apartment';
import SmartphoneIcon from '@mui/icons-material/Smartphone';
import WorkIcon from '@mui/icons-material/Work';
import TwoWheelerIcon from '@mui/icons-material/TwoWheeler';
import TvIcon from '@mui/icons-material/Tv';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import ChairIcon from '@mui/icons-material/Chair';
import CheckroomIcon from '@mui/icons-material/Checkroom';
import SportsSoccerIcon from '@mui/icons-material/SportsSoccer';
import PetsIcon from '@mui/icons-material/Pets';
import BusinessIcon from '@mui/icons-material/Business';
import ChildCareIcon from '@mui/icons-material/ChildCare';
import AgricultureIcon from '@mui/icons-material/Agriculture';
import SportsEsportsIcon from '@mui/icons-material/SportsEsports';
import MusicNoteIcon from '@mui/icons-material/MusicNote';
import ConstructionIcon from '@mui/icons-material/Construction';

// Map categories to icons
const categoryIcons = {
  'Cars': DirectionsCarIcon,
  'Properties': ApartmentIcon,
  'Mobiles': SmartphoneIcon,
  'Jobs': WorkIcon,
  'Bikes': TwoWheelerIcon,
  'Electronics & Appliances': TvIcon,
  'Commercial Vehicles & Spares': LocalShippingIcon,
  'Furniture': ChairIcon,
  'Fashion': CheckroomIcon,
  'Books, Sports & Hobbies': SportsSoccerIcon,
  'Pets': PetsIcon,
  'Services': BusinessIcon,
  'Kids': ChildCareIcon,
  'Agriculture': AgricultureIcon,
  'Gaming': SportsEsportsIcon,
  'Music': MusicNoteIcon,
  'Tools & Machinery': ConstructionIcon,
};

function Sell() {
  
  const navigate = useNavigate();
  const location = useLocation();
  
  // State to track which accordion item should be expanded
  const [expandedItem, setExpandedItem] = useState(() => {
    // Try to get the expanded item from localStorage first
    const savedExpandedItem = localStorage.getItem('sellCategoryExpandedItem');
    return savedExpandedItem ? parseInt(savedExpandedItem) : null;
  });
  
  // Get the category from URL parameters
  const urlParams = new URLSearchParams(location.search);
  const selectedCategory = urlParams.get('category');
  
  // Set the expanded item based on URL parameter or localStorage
  useEffect(() => {
    console.log("URL selectedCategory:", selectedCategory);
    if (selectedCategory) {
      const categoryIndex = categories.findIndex(cat => 
        cat.title.toLowerCase() === selectedCategory.toLowerCase()
      );
      console.log("Found category index:", categoryIndex);
      if (categoryIndex >= 0) {
        const newExpandedItem = categoryIndex + 1;
        setExpandedItem(newExpandedItem);
        // Save to localStorage
        localStorage.setItem('sellCategoryExpandedItem', newExpandedItem.toString());
      }
    } else {
      // If no URL parameter, try to restore from localStorage
      const savedExpandedItem = localStorage.getItem('sellCategoryExpandedItem');
      if (savedExpandedItem) {
        setExpandedItem(parseInt(savedExpandedItem));
      }
    }
  }, [selectedCategory]);
  
  const handleClick = (category, item) => {
    // Scroll to top before navigating
    window.scrollTo(0, 0);
    navigate(`/attributes/${category}/${item}`);
  };

  // Clear saved state when component unmounts (optional - uncomment if you want to clear on page leave)
  // useEffect(() => {
  //   return () => {
  //     localStorage.removeItem('sellCategoryExpandedItem');
  //   };
  // }, []);

  return (
    <MDBContainer>
      <style>
        {`
          .accordion-button:not(.collapsed) {
            background-color: #e7f1ff;
            color: #0c63e4;
          }
          .accordion-button:focus {
            box-shadow: 0 0 0 0.25rem rgba(13, 110, 253, 0.25);
          }
          .accordion-button::after {
            background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='%230c63e4'%3e%3cpath fill-rule='evenodd' d='M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z'/%3e%3c/svg%3e");
          }
          .accordion-button:not(.collapsed)::after {
            background-image: url("data:image/svg+xml,%3csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 16 16' fill='%230c63e4'%3e%3cpath fill-rule='evenodd' d='M1.646 4.646a.5.5 0 0 1 .708 0L8 10.293l5.646-5.647a.5.5 0 0 1 .708.708l-6 6a.5.5 0 0 1-.708 0l-6-6a.5.5 0 0 1 0-.708z'/%3e%3c/svg%3e");
            transform: rotate(-180deg);
          }
        `}
      </style>
      <MDBCard alignment='center' background='light' border='primary' shadow='0' className="mt-3 mb-3 container text-center" style={{ maxWidth: "800px" }}>
        <MDBCardHeader>
          <h3 className="d-flex align-items-center justify-content-center">
            <MDBIcon fas icon="tags" className="me-2" /> CHOOSE A CATEGORY
          </h3>
        </MDBCardHeader>
        <MDBCardBody>
          <div className="accordion" id="categoryAccordion">
            {categories.map(({ title, items }, index) => (
              <div key={index} className="accordion-item">
                <h2 className="accordion-header" id={`heading${index + 1}`}>
                  <button 
                    className={`accordion-button ${expandedItem === index + 1 ? '' : 'collapsed'}`}
                    type="button"
                    data-bs-toggle="collapse"
                    data-bs-target={`#collapse${index + 1}`}
                    aria-expanded={expandedItem === index + 1}
                    aria-controls={`collapse${index + 1}`}
                    onClick={() => {
                      const newExpandedItem = expandedItem === index + 1 ? null : index + 1;
                      setExpandedItem(newExpandedItem);
                      // Save to localStorage
                      if (newExpandedItem) {
                        localStorage.setItem('sellCategoryExpandedItem', newExpandedItem.toString());
                      } else {
                        localStorage.removeItem('sellCategoryExpandedItem');
                      }
                    }}
                  >
                    <div className="d-flex align-items-center">
                      {categoryIcons[title] && React.createElement(categoryIcons[title], { 
                        style: { marginRight: '10px', color: '#3498db' },
                        fontSize: "small"
                      })}
                      <span>{title}</span>
                    </div>
                  </button>
                </h2>
                <div 
                  id={`collapse${index + 1}`}
                  className={`accordion-collapse collapse ${expandedItem === index + 1 ? 'show' : ''}`}
                  aria-labelledby={`heading${index + 1}`}
                  data-bs-parent="#categoryAccordion"
                >
                  <div className="accordion-body">
                    <div className="row g-2">
                      {items.map((item, i) => (
                        <div key={i} className="col-md-6 col-lg-4">
                          <MDBBtn 
                            className="btn btn-outline-primary mb-2 w-100 d-flex align-items-center justify-content-center" 
                            onClick={() => handleClick(title, item)}
                            style={{ 
                              borderRadius: '8px', 
                              transition: 'all 0.3s ease',
                              height: '48px',
                              boxShadow: '0 2px 5px rgba(0,0,0,0.1)'
                            }}
                            color="light"
                          >
                            <MDBIcon fas icon="arrow-right" className="me-2" size="sm" />
                            {item}
                          </MDBBtn>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </MDBCardBody>
      </MDBCard>
    </MDBContainer>
  );
}

export default Sell;
