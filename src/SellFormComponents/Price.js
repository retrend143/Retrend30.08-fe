import React from 'react';
import { MDBIcon } from 'mdb-react-ui-kit';

export default function Price({ onPriceSelect}) {

  const handleInputChange = (event) => {
    console.log("Price input value:", event.target.value);
    console.log("Price input type:", typeof event.target.value);
    onPriceSelect(event.target.value)
  };

  return (
    <div className='mt-3 mb-2' style={{ display: 'flex', alignItems: 'center' }}>
      <div style={{
        border: '1px solid gray',
        borderRight: 'none',
        borderRadius: '5px 0 0 5px',
        padding: '5px'
      }}>
        <MDBIcon fas icon="rupee-sign" />
      </div>
      <input 
        type="number" 
        placeholder="Enter Price*" 
        onChange={handleInputChange}
        style={{
          border: '1px solid gray',
          borderLeft: 'none',
          borderRadius: '0 5px 5px 0',
          padding: '8px 12px',
          fontSize: '14px',
          width: '200px',
          outline: 'none'
        }}
      />
    </div> 
  );
}