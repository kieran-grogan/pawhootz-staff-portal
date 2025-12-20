import React from 'react';
import StaffLayout from '../components/StaffLayout';
import FrontDeskPage from '../src/pages/FrontDesk';

const TrainingPage: React.FC = () => {
  return (
    <StaffLayout>
      <FrontDeskPage workspace="training" />
    </StaffLayout>
  );
};

export default TrainingPage;
