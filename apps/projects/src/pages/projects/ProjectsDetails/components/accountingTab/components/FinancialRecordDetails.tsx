// import Container from "@rofodio/ui/container";
// import HeaderSelect from "@rofodio/ui/header-select";
// import { CircleDollarSign } from "lucide-react";
// import { useNavigate } from "react-router-dom";
// import WarrentyForm from "./components/FinancialForm";

// function FinancialRecordDetails() {
//   const navigate = useNavigate();
//   const handleButtonClick = () => {
//     navigate("new");
//   };
//   const onSave = (data: any) => {
//     // console.log("financial record data", data);
//   };
//   return (
//     <Container>
//       <HeaderSelect
//         title="Financial Record Details"
//         icon={CircleDollarSign}
//         countSuffix=""
//         buttonText=""
//         onButtonClick={handleButtonClick}
//       />

//       <div className="w-full  ">
//         <WarrentyForm onSave={onSave} />
//       </div>
//     </Container>
//   );
// }

// export default FinancialRecordDetails;
import UniComingSoon from "@rofodio/ui/uni-coming-soon";
import React from "react";

const FinancialRecordDetails = () => {
  return <UniComingSoon />;
};

export default FinancialRecordDetails;
