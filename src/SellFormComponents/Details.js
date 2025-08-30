import React, { useState, useEffect, useRef } from "react";
import { MDBInput, MDBTextArea, MDBRadio } from "mdb-react-ui-kit";
import { useParams } from "react-router-dom";

export default function Details({ onTitleSelect, onDescriptionSelect, onBikeDataChange }) {
  const { category, item } = useParams();
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  
  // Vehicle-specific fields (for bikes and cars)
  const [brand, setBrand] = useState("");
  const [model, setModel] = useState("");
  const [year, setYear] = useState("");
  const [fuelType, setFuelType] = useState("");
  const [kmDriven, setKmDriven] = useState("");
  const prevBikeDataRef = useRef({});

  // Bike brands and their models
  const bikeBrandsAndModels = {
    "Honda": [
      "Activa 6G", "Activa 125", "Shine", "Unicorn", "CB Shine", "CB Unicorn", "CB Hornet", 
      "CB Trigger", "CBR 150R", "CBR 250R", "CBR 650R", "CBR 1000RR", "Africa Twin", 
      "Gold Wing", "Dio", "Aviator", "Grazia", "CB200X", "CB350", "CB350RS", "CB300F", 
      "CB300R", "CB500F", "CB500X", "CB650R", "CB1000R", "Vario 125", "Vario 160", 
      "PCX 150", "Forza 300", "X-Blade", "Livo", "Dream Yuga", "Dream Neo", "Twister"
    ],
    "Hero": [
      "Splendor", "Passion", "HF Deluxe", "HF 100", "HF Dawn", "HF Eco", "HF 125", 
      "Glamour", "Glamour 125", "Glamour 150", "Achiever", "Hunk", "Xtreme", 
      "Xtreme 160R", "Xtreme 200S", "Xtreme 200R", "Karizma", "Karizma ZMR", 
      "Karizma R", "Impulse", "Maestro", "Duet", "Pleasure", "Destini 125", 
      "Destini 110", "Duet 110", "Maestro Edge", "Maestro Edge 110", "Pleasure Plus"
    ],
    "Bajaj": [
      "Pulsar 125", "Pulsar 150", "Pulsar 180", "Pulsar 200", "Pulsar 220", 
      "Pulsar NS 160", "Pulsar NS 200", "Pulsar RS 200", "Pulsar NS 125", 
      "Pulsar NS 160", "Pulsar NS 200", "Pulsar RS 200", "Pulsar 250", "Pulsar N250", 
      "Pulsar F250", "Dominar 250", "Dominar 400", "Dominar 400 UG", "Dominar 250", 
      "Platina 100", "Platina 110", "Platina 125", "CT 100", "CT 110", "CT 125", 
      "Avenger 150", "Avenger 160", "Avenger 220", "Avenger 250", "Avenger 400", 
      "V15", "V12", "V", "Discover 100", "Discover 110", "Discover 125", "Discover 150"
    ],
    "Yamaha": [
      "FZ", "FZ-S", "FZ-X", "FZ 25", "FZ-S 25", "FZ-X 25", "FZ 150", "FZ-S 150", 
      "FZ 16", "FZ-S 16", "R15", "R15 V3", "R15 V4", "R15M", "R15S", "MT-15", 
      "MT-03", "MT-07", "MT-09", "MT-10", "YZF-R1", "YZF-R1M", "YZF-R3", "YZF-R6", 
      "YZF-R7", "Fazer 25", "Fazer 150", "Fazer 250", "Saluto", "Saluto RX", 
      "Ray ZR", "Ray ZR 125", "Ray ZR 110", "Alpha", "Alpha 110", "Alpha 125", 
      "Crux", "Crux R", "Scooty", "Scooty Zest", "Scooty Zest 110", "Scooty Zest 125"
    ],
    "Suzuki": [
      "Gixxer", "Gixxer SF", "Gixxer 250", "Gixxer SF 250", "Gixxer 155", 
      "Gixxer SF 155", "Intruder", "Intruder 150", "Intruder 250", "V-Strom 250", 
      "V-Strom 650", "V-Strom 1000", "GSX-R1000", "GSX-R750", "GSX-R600", 
      "GSX-S750", "GSX-S1000", "GSX-S1000F", "GSX-S1000GT", "Hayabusa", 
      "Burgman 125", "Burgman 200", "Access 125", "Swish", "Zeus", "Zeus 125", 
      "Heat", "Heat 125", "Slingshot", "Slingshot Plus", "Slingshot 125"
    ],
    "TVS": [
      "Apache RTR 160", "Apache RTR 180", "Apache RTR 200", "Apache RTR 200 4V", 
      "Apache RTR 310", "Apache RR 310", "Apache RTR 160 4V", "Apache RTR 180", 
      "Apache RTR 200", "Apache RTR 200 4V", "Apache RTR 310", "Apache RR 310", 
      "Jupiter", "Jupiter 110", "Jupiter 125", "Wego", "Wego 110", "Wego 125", 
      "Sport", "Sport 110", "Sport 125", "Star City", "Star City Plus", 
      "Star City 110", "Star City 125", "Phoenix", "Phoenix 110", "Phoenix 125", 
      "Victor", "Victor 110", "Victor 125", "Victor GLX", "Victor GLX 110", 
      "Victor GLX 125", "XL 100", "XL 100 Super", "XL 100 Heavy Duty", "XL 100 Comfort"
    ],
    "Royal Enfield": [
      "Classic 350", "Classic 500", "Classic 350 Signals", "Classic 500 Signals", 
      "Bullet 350", "Bullet 500", "Bullet 350 ES", "Bullet 500 ES", "Thunderbird 350", 
      "Thunderbird 500", "Thunderbird 350X", "Thunderbird 500X", "Continental GT 535", 
      "Continental GT 650", "Interceptor 650", "Himalayan", "Meteor 350", 
      "Classic 350 Reborn", "Bullet 350 Reborn", "Hunter 350", "Scram 411", 
      "Super Meteor 650", "Shotgun 650", "Bullet 350 J1", "Bullet 350 J2", 
      "Bullet 350 J3", "Bullet 350 J4", "Bullet 350 J5", "Bullet 350 J6", 
      "Bullet 350 J7", "Bullet 350 J8", "Bullet 350 J9", "Bullet 350 J10"
    ],
    "KTM": [
      "Duke 125", "Duke 200", "Duke 250", "Duke 390", "Duke 690", "Duke 890", 
      "Duke 1290", "RC 125", "RC 200", "RC 250", "RC 390", "RC 690", "RC 890", 
      "RC 1290", "Adventure 250", "Adventure 390", "Adventure 690", "Adventure 890", 
      "Adventure 1290", "Super Duke 1290", "Super Duke 1290 R", "Super Duke 1290 S", 
      "Super Duke 1290 GT", "Super Duke 1290 EVO", "Super Duke 1290 EVO R", 
      "Super Duke 1290 EVO S", "Super Duke 1290 EVO GT", "Super Duke 1290 EVO RR", 
      "Super Duke 1290 EVO RR R", "Super Duke 1290 EVO RR S", "Super Duke 1290 EVO RR GT"
    ],
    "Jawa": [
      "Jawa", "Jawa 42", "Jawa Perak", "Jawa 42 Bobber", "Jawa 42 Classic", 
      "Jawa 42 Dual Tone", "Jawa 42 Single Tone", "Jawa 42 Red", "Jawa 42 Black", 
      "Jawa 42 Grey", "Jawa 42 Blue", "Jawa 42 Green", "Jawa 42 Yellow", 
      "Jawa 42 Orange", "Jawa 42 Purple", "Jawa 42 Pink", "Jawa 42 Brown", 
      "Jawa 42 White", "Jawa 42 Silver", "Jawa 42 Gold", "Jawa 42 Platinum", 
      "Jawa 42 Diamond", "Jawa 42 Ruby", "Jawa 42 Emerald", "Jawa 42 Sapphire"
    ],
    "BMW": [
      "G 310 R", "G 310 GS", "F 750 GS", "F 850 GS", "F 850 GS Adventure", 
      "F 900 R", "F 900 XR", "S 1000 R", "S 1000 RR", "S 1000 XR", "R 1250 GS", 
      "R 1250 GS Adventure", "R 1250 RT", "R 1250 R", "R 1250 RS", "R 18", 
      "R 18 Classic", "R 18 Transcontinental", "R 18 B", "R 18 Transcontinental", 
      "R 18 B", "R 18 Transcontinental", "R 18 B", "R 18 Transcontinental", 
      "R 18 B", "R 18 Transcontinental", "R 18 B", "R 18 Transcontinental", 
      "R 18 B", "R 18 Transcontinental", "R 18 B", "R 18 Transcontinental"
    ],
    "Harley Davidson": [
      "Street 750", "Street Rod", "Iron 883", "Forty-Eight", "Sportster 1200", 
      "Fat Boy", "Fat Bob", "Softail Standard", "Heritage Classic", "Road King", 
      "Road Glide", "Street Glide", "Ultra Limited", "Tri Glide Ultra", 
      "Freewheeler", "Roadster", "SuperLow", "Nightster", "Iron 1200", 
      "Forty-Eight Special", "Fat Boy 114", "Fat Bob 114", "Softail Standard 114", 
      "Heritage Classic 114", "Road King Special", "Road Glide Special", 
      "Street Glide Special", "Ultra Limited Low Rider S", "Fat Boy 114", 
      "Fat Bob 114", "Softail Standard 114", "Heritage Classic 114"
    ],
    "Ducati": [
      "Monster", "Monster 797", "Monster 821", "Monster 1200", "Monster 1200 S", 
      "Monster 1200 R", "Monster 1200 S", "Monster 1200 R", "Monster 1200 S", 
      "Monster 1200 R", "Monster 1200 S", "Monster 1200 R", "Monster 1200 S", 
      "Monster 1200 R", "Monster 1200 S", "Monster 1200 R", "Monster 1200 S", 
      "Monster 1200 R", "Monster 1200 S", "Monster 1200 R", "Monster 1200 S", 
      "Monster 1200 R", "Monster 1200 S", "Monster 1200 R", "Monster 1200 S", 
      "Monster 1200 R", "Monster 1200 S", "Monster 1200 R", "Monster 1200 S", 
      "Monster 1200 R", "Monster 1200 S", "Monster 1200 R", "Monster 1200 S"
    ],
         "Others": ["Custom", "Modified", "Imported", "Vintage", "Classic", "Other"]
   };

  // Car brands and their models
  const carBrandsAndModels = {
    "Maruti Suzuki": [
      "Alto", "Alto K10", "S-Presso", "Celerio", "WagonR", "Swift", "Swift Dzire", 
      "Baleno", "Ignis", "Brezza", "Ertiga", "XL6", "Ciaz", "S-Cross", "Vitara Brezza",
      "Grand Vitara", "Jimny", "Fronx", "Invicto", "Eeco", "Omni", "Gypsy"
    ],
    "Hyundai": [
      "i10", "i20", "i20 N Line", "Grand i10 Nios", "Aura", "Verna", "Venue", 
      "Creta", "Venue N Line", "Creta N Line", "Tucson", "Elantra", "Sonata", 
      "Kona Electric", "Ioniq 5", "Staria", "Santa Fe", "Xcent", "Grand i10", 
      "Eon", "Santro", "Accent", "Getz", "i30", "Veloster"
    ],
    "Tata": [
      "Punch", "Nexon", "Nexon EV", "Tiago", "Tigor", "Altroz", "Harrier", 
      "Safari", "Punch EV", "Tiago EV", "Tigor EV", "Nexon EV Max", "Nexon EV Prime",
      "Harrier Dark", "Safari Dark", "Punch iCNG", "Tiago iCNG", "Tigor iCNG",
      "Indica", "Indigo", "Manza", "Vista", "Bolt", "Zest", "Hexa", "Nano"
    ],
    "Mahindra": [
      "Thar", "XUV300", "XUV400", "XUV500", "XUV700", "Scorpio", "Scorpio N", 
      "Bolero", "Bolero Neo", "Marazzo", "XUV300 W8", "XUV400 EV", "XUV700 AX7",
      "Scorpio Classic", "Scorpio N Z8", "Thar 4x4", "Thar 4x2", "Bolero Maxi Truck",
      "Verito", "Logan", "Xylo", "Quanto", "TUV300", "KUV100", "XUV500 W8"
    ],
    "Honda": [
      "City", "Amaze", "Jazz", "WR-V", "Elevate", "City e:HEV", "City ZX", 
      "Amaze VX", "Jazz VX", "WR-V VX", "Elevate ZX", "City 5th Gen", "City 4th Gen",
      "Brio", "Mobilio", "BR-V", "CR-V", "Accord", "Civic", "Insight", "Fit"
    ],
    "Toyota": [
      "Innova", "Innova Crysta", "Innova HyCross", "Fortuner", "Fortuner Legender", 
      "Glanza", "Urban Cruiser", "Urban Cruiser Hyryder", "Camry", "Camry Hybrid",
      "Vellfire", "Vellfire Luxury", "Hilux", "Land Cruiser", "Land Cruiser 300",
      "Corolla", "Corolla Altis", "Etios", "Etios Liva", "Etios Cross", "Yaris"
    ],
    "Kia": [
      "Seltos", "Sonet", "Carens", "EV6", "Carnival", "Seltos X-Line", "Sonet X-Line",
      "Seltos HTK", "Seltos HTK Plus", "Seltos HTX", "Seltos HTX Plus", "Seltos GTX",
      "Seltos GTX Plus", "Sonet HTK", "Sonet HTK Plus", "Sonet HTX", "Sonet HTX Plus",
      "Sonet GTX", "Sonet GTX Plus", "Carens Premium", "Carens Prestige"
    ],
    "MG": [
      "Hector", "Hector Plus", "ZS EV", "Astor", "Comet EV", "Gloster", "Hector 6 Seater",
      "Hector 7 Seater", "ZS", "Astor Sharp", "Astor Sharp Pro", "Astor Style",
      "Astor Style Pro", "Comet EV", "Gloster 6 Seater", "Gloster 7 Seater"
    ],
    "Nissan": [
      "Magnite", "Kicks", "Datsun GO", "Datsun GO Plus", "Datsun GO Cross", 
      "Micra", "Sunny", "Terrano", "X-Trail", "GT-R", "370Z", "Leaf", "Ariya"
    ],
    "Renault": [
      "Kwid", "Triber", "Kiger", "Duster", "Captur", "Lodgy", "Pulse", "Scala",
      "Kwid Climber", "Kwid RXT", "Triber RXT", "Kiger RXT", "Duster RXS"
    ],
    "Volkswagen": [
      "Polo", "Vento", "Virtus", "Taigun", "Tiguan", "Passat", "Jetta", "Golf",
      "Polo GT", "Vento GT", "Virtus GT", "Taigun GT", "Tiguan Allspace"
    ],
    "Skoda": [
      "Rapid", "Slavia", "Kushaq", "Kodiaq", "Superb", "Octavia", "Fabia", "Yeti",
      "Rapid Rider", "Slavia Style", "Kushaq Style", "Kodiaq Style", "Superb Style"
    ],
    "Ford": [
      "EcoSport", "Endeavour", "Figo", "Aspire", "Freestyle", "Mustang", "Ranger",
      "EcoSport Titanium", "Endeavour Titanium", "Figo Titanium", "Aspire Titanium"
    ],
    "Mercedes-Benz": [
      "A-Class", "B-Class", "C-Class", "E-Class", "S-Class", "CLA", "CLS", "GLA",
      "GLB", "GLC", "GLE", "GLS", "G-Class", "AMG GT", "EQC", "EQS", "EQE"
    ],
    "BMW": [
      "1 Series", "2 Series", "3 Series", "4 Series", "5 Series", "6 Series", "7 Series",
      "X1", "X2", "X3", "X4", "X5", "X6", "X7", "Z4", "i3", "i4", "i7", "iX"
    ],
    "Audi": [
      "A3", "A4", "A6", "A8", "Q2", "Q3", "Q5", "Q7", "Q8", "RS3", "RS4", "RS5",
      "RS6", "RS7", "S3", "S4", "S5", "S6", "S7", "S8", "TT", "R8", "e-tron"
    ],
    "Others": ["Custom", "Modified", "Imported", "Vintage", "Classic", "Other"]
  };

  // Check if this is specifically a motorcycle category (not bicycles or spare parts)
  const isMotorcycleCategory = (category?.toLowerCase() === "bikes" && item?.toLowerCase() === "motorcycles") ||
                              category?.toLowerCase() === "motorcycles" ||
                              (category?.toLowerCase() === "bikes" && 
                               !item?.toLowerCase().includes("bicycle") && 
                               !item?.toLowerCase().includes("spare") &&
                               !item?.toLowerCase().includes("parts"));

  // Check if this is a car category
  const isCarCategory = category?.toLowerCase().includes("cars") || 
                       category?.toLowerCase() === "cars" ||
                       item?.toLowerCase().includes("car");

  const handleInputChange = (event) => {
    if (event.target.id === "title") {
      setTitle(event.target.value);
      onTitleSelect(event.target.value);
    }
    if (event.target.id === "description") {
      setDescription(event.target.value);
      onDescriptionSelect(event.target.value);
    }
  };

  const handleBrandChange = (selectedBrand) => {
    setBrand(selectedBrand);
    setModel(""); // Reset model when brand changes
  };

  const handleCarBrandChange = (selectedBrand) => {
    setBrand(selectedBrand);
    setModel(""); // Reset model when brand changes
  };

  // Pass vehicle data to parent component when vehicle fields change
  useEffect(() => {
    if ((isMotorcycleCategory || isCarCategory) && onBikeDataChange) {
      const currentVehicleData = {
        brand: brand || '',
        model: model || '',
        year: year || '',
        fuelType: fuelType || '',
        kmDriven: kmDriven || '',
        vehicleType: isMotorcycleCategory ? 'Motorcycle' : 'Car' // Set vehicle type based on category
      };
      
      // Only call callback if data has actually changed
      const prevData = prevBikeDataRef.current;
      if (JSON.stringify(currentVehicleData) !== JSON.stringify(prevData)) {
        prevBikeDataRef.current = currentVehicleData;
        onBikeDataChange(currentVehicleData);
      }
    }
  }, [brand, model, year, fuelType, kmDriven, isMotorcycleCategory, isCarCategory, onBikeDataChange]);

  // Generate year options (1980 to current year)
  const currentYear = new Date().getFullYear();
  const yearOptions = [];
  for (let year = currentYear; year >= 1980; year--) {
    yearOptions.push(year);
  }

  return (
    <div className="mt-3 mb-1">
      <div className="mt-3 custom-file-input" style={{ alignItems: "center" }}>
        {/* Vehicle-specific fields (Motorcycles and Cars) */}
        {(isMotorcycleCategory || isCarCategory) && (
          <>
            <div className="mb-4">
              <label className="form-label" style={{ opacity: 1, fontWeight: "bold" }}>
                Brand*
              </label>
              <select 
                className="form-select"
                value={brand}
                onChange={(e) => isCarCategory ? handleCarBrandChange(e.target.value) : handleBrandChange(e.target.value)}
                style={{ border: "1px solid #ced4da", borderRadius: "4px", padding: "8px 12px" }}
              >
                <option value="">Select Brand</option>
                {Object.keys(isCarCategory ? carBrandsAndModels : bikeBrandsAndModels).map((brandName) => (
                  <option key={brandName} value={brandName}>
                    {brandName}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="mb-4">
              <label className="form-label" style={{ opacity: 1, fontWeight: "bold" }}>
                Model*
              </label>
              <select 
                className="form-select"
                value={model}
                onChange={(e) => setModel(e.target.value)}
                style={{ border: "1px solid #ced4da", borderRadius: "4px", padding: "8px 12px" }}
                disabled={!brand}
              >
                <option value="">
                  {brand ? "Select Model" : "Select Brand First"}
                </option>
                {brand && (isCarCategory ? carBrandsAndModels[brand] : bikeBrandsAndModels[brand]) && 
                 (isCarCategory ? carBrandsAndModels[brand] : bikeBrandsAndModels[brand]).map((modelName) => (
                  <option key={modelName} value={modelName}>
                    {modelName}
                  </option>
                ))}
              </select>
            </div>
            
            <div className="mb-4">
              <MDBInput 
                label="Year*" 
                id="year" 
                type="number" 
                value={year}
                onChange={(e) => setYear(e.target.value)}
                labelStyle={{ opacity: 1 }}
                labelClass="active"
                min="1980"
                max={currentYear}
                placeholder={`1980 - ${currentYear}`}
              />
            </div>
            
            <div className="mb-4">
              <label className="form-label" style={{ opacity: 1, fontWeight: "bold" }}>
                Fuel Type*
              </label>
              <div className="d-flex flex-wrap gap-2">
                {["Petrol", "Diesel", "Electric", "Hybrid", "CNG", "Others"].map((fuel) => (
                  <MDBRadio
                    key={fuel}
                    name="fuelType"
                    id={`fuel-${fuel.toLowerCase()}`}
                    label={fuel}
                    checked={fuelType === fuel}
                    onChange={() => setFuelType(fuel)}
                    style={{ marginRight: "8px", marginBottom: "8px" }}
                  />
                ))}
              </div>
            </div>
            
            <div className="mb-4">
              <MDBInput 
                label="KM Driven*" 
                id="kmDriven" 
                type="number" 
                value={kmDriven}
                onChange={(e) => {
                  const value = e.target.value;
                  if (value.length <= 6 && parseInt(value) >= 0) {
                    setKmDriven(value);
                  }
                }}
                labelStyle={{ opacity: 1 }}
                labelClass="active"
                min="0"
                max="999999"
                placeholder="Enter kilometers driven"
              />
            </div>
          </>
        )}
        
        <div className="mb-4">
          <MDBInput 
            label="Ad title*" 
            id="title" 
            type="text" 
            onChange={handleInputChange}
            labelStyle={{ opacity: 1 }}
            labelClass="active"
            maxLength={70}
            value={title}
          />
          <small className="text-muted">
            {isCarCategory && "Mention the key features of your car (brand, model, year, type)"}
            {isMotorcycleCategory && "Mention key features of the motorcycle (brand, model, year, type)"}
            {!isCarCategory && !isMotorcycleCategory && "Mention the key features of your item (brand, model, age, type)"}
            <span className="float-end">{title?.length || 0}/70</span>
          </small>
        </div>
        
        <div className="mb-4">
          <MDBTextArea 
            label="Description*" 
            id="description" 
            rows={4} 
            onChange={handleInputChange}
            labelStyle={{ opacity: 1 }}
            labelClass="active"
            maxLength={4096}
            value={description}
          />
          <small className="text-muted">
            {isCarCategory && "Include condition, features, modifications, and reason for selling"}
            {isMotorcycleCategory && "Include condition, features, modifications, and reason for selling"}
            {!isCarCategory && !isMotorcycleCategory && "Include condition, features, and reason for selling"}
            <span className="float-end">{description?.length || 0}/4096</span>
          </small>
        </div>
      </div>
    </div>
  );
}