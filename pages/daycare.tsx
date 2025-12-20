import React from 'react';
import StaffLayout from '../components/StaffLayout';
import FrontDeskPage from '../src/pages/FrontDesk';

const DaycarePage: React.FC = () => {
  return (
    <StaffLayout>
      <FrontDeskPage workspace="daycare" />
    </StaffLayout>
  );
};

export default DaycarePage;
