import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { existsSync, readFileSync, writeFileSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

function fixSourceMaps() {
  try {
    const filePath = join(
      __dirname,
      'node_modules',
      'lucide-react',
      'dist',
      'esm',
      'icons',
      'presentation.js'
    );

    if (existsSync(filePath)) {
      let content = readFileSync(filePath, 'utf8');
      content = content.replace(/^\/\/# sourceMappingURL=.*$/gm, '');
      writeFileSync(filePath, content);
      console.log('Successfully fixed source map issue in presentation.js');
    } else {
      console.log('presentation.js not found, skipping source map fix');
    }
  } catch (error) {
    console.error('Error fixing source maps:', error.message);
  }
}

fixSourceMaps();
