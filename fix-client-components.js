const fs = require('fs');
const path = require('path');

function findFiles(dir) {
  let files = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      files = files.concat(findFiles(fullPath));
    } else if (fullPath.endsWith('.js') && !fullPath.includes('node_modules') && !fullPath.includes('.next')) {
      files.push(fullPath);
    }
  }
  return files;
}

const allJs = findFiles(path.join(__dirname, 'app'));
let fixed = 0;

for (const file of allJs) {
  const content = fs.readFileSync(file, 'utf-8');
  const needsClient = content.includes('useAuth') || 
                      content.includes('useState') || 
                      content.includes('useEffect') ||
                      content.includes('useContext') ||
                      content.includes('useSocket') ||
                      content.includes('usePosts') ||
                      content.includes('useBookings');
  
  if (needsClient && !content.includes('use client')) {
    fs.writeFileSync(file, "'use client';\n" + content);
    console.log('Fixed:', file);
    fixed++;
  }
}

console.log('Total fixed:', fixed);
