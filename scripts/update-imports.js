const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

// Files to process (relative to project root)
const filesToUpdate = [
  'src/pages/Register.tsx',
  'src/pages/RealtorPage.tsx',
  'src/pages/PropertyUpload.tsx',
  'src/pages/PropertyDetails.tsx',
  'src/pages/Properties.tsx',
  'src/pages/ProfileView.tsx',
  'src/pages/PersonalProfile.tsx',
  'src/pages/NotFound.tsx',
  'src/pages/Login.tsx',
  'src/pages/Home.tsx',
  'src/pages/DashboardProperties.tsx',
  'src/pages/Dashboard.tsx',
  'src/pages/CompanyProfile.tsx',
  'src/pages/AdminUsers.tsx',
  'src/pages/AdminProperties.tsx',
  'src/pages/AdminDashboard.tsx',
  'src/components/Navbar.tsx',
  'src/components/PropertyCard.tsx',
  'src/components/DashboardSidebar.tsx',
  'src/App.tsx'
];

// Mapping of React Router imports to Next.js imports
const importMappings = {
  'from "react-router-dom"': 'from "next/navigation"',
  'from \'react-router-dom\'': 'from \'next/navigation\'',
  'import { Link }': 'import Link from \'next/link\'',
  'import { useNavigate }': 'import { useRouter }',
  'useNavigate()': 'useRouter()',
  'navigate(': 'router.push(',
  'useLocation()': 'usePathname()',
  'useSearchParams()': 'useSearchParams()', // This one is similar in both
  'useParams()': 'useParams()', // This one is similar but from next/navigation
};

// Process each file
filesToUpdate.forEach(filePath => {
  const fullPath = path.join(__dirname, '..', filePath);
  
  if (fs.existsSync(fullPath)) {
    console.log(`Updating ${filePath}...`);
    
    try {
      // Read the file content
      let content = fs.readFileSync(fullPath, 'utf8');
      let updated = false;
      
      // Apply replacements
      Object.entries(importMappings).forEach(([from, to]) => {
        if (content.includes(from)) {
          content = content.replace(new RegExp(from, 'g'), to);
          updated = true;
        }
      });
      
      // If we made changes, update the file
      if (updated) {
        fs.writeFileSync(fullPath, content, 'utf8');
        console.log(`✅ Updated ${filePath}`);
      } else {
        console.log(`ℹ️ No changes needed for ${filePath}`);
      }
    } catch (error) {
      console.error(`❌ Error processing ${filePath}:`, error.message);
    }
  } else {
    console.warn(`⚠️ File not found: ${filePath}`);
  }
});

console.log('Import update complete!');
