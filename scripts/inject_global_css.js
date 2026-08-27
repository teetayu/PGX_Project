const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, '../view/pages');
const componentsDir = path.join(__dirname, '../view/components');

function injectGlobalCss(dir) {
    const files = fs.readdirSync(dir).filter(f => f.endsWith('.html'));
    for (const file of files) {
        const filePath = path.join(dir, file);
        let content = fs.readFileSync(filePath, 'utf8');

        // Check if already injected
        if (!content.includes('global.css')) {
            // Find </head> and insert before it
            // Depending on if it's in pages or components, the path is slightly different.
            // Wait, for components it's better to let the main page include it, since they are fetched.
            // Let's only do this for pages.
            if (dir === pagesDir) {
                content = content.replace(
                    /<\/head>/i,
                    '    <link rel="stylesheet" href="../assets/css/global.css">\n</head>'
                );
                fs.writeFileSync(filePath, content, 'utf8');
                console.log(`Injected global.css into ${file}`);
            }
        }
    }
}

injectGlobalCss(pagesDir);
console.log("Done injecting global.css!");
