'use client';

import CurvedLoop from './CurvedLoop';

const ServicesQuotation = () => {
  return (
    <div className='bg-black overflow-x-clip'>
     

      {/* With custom props */}
      <CurvedLoop 
        marqueeText="CNC ✦ CMM ✦ VMC ✦ 3D PRINTING ✦ TOOLING ✦ PROCUREMENT ✦ "
        speed={3}
        curveAmount={-100} // Significantly reduced from 300
        direction="right"
        interactive={true}
        className="custom-text-style"
      />

      
    </div>
  );
};

export default ServicesQuotation;