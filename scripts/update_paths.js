const fs = require('fs');
const path = require('path');

const pagesDir = path.join(__dirname, '../view/pages');
const jsDir = path.join(__dirname, '../view/assets/js');
const mainJsPath = path.join(__dirname, '../main.js');

function updateHtmlFiles() {
    const files = fs.readdirSync(pagesDir).filter(f => f.endsWith('.html'));
    for (const file of files) {
        const filePath = path.join(pagesDir, file);
        let content = fs.readFileSync(filePath, 'utf8');

        // Replace asset paths
        content = content.replace(/(href|src)="(\.\/)?css\//g, '$1="../assets/css/');
        content = content.replace(/(href|src)="(\.\/)?js\//g, '$1="../assets/js/');
        content = content.replace(/(href|src)="(\.\/)?img\//g, '$1="../assets/img/');
        
        // Replace renderer.js path
        content = content.replace(/src="\.\.\/renderer\.js"/g, 'src="../../renderer.js"');

        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated ${file}`);
    }
}

function updateJsFiles() {
    const files = fs.readdirSync(jsDir).filter(f => f.endsWith('.js'));
    for (const file of files) {
        const filePath = path.join(jsDir, file);
        let content = fs.readFileSync(filePath, 'utf8');

        // Update fetch paths for sidebars (relative to pages/ directory)
        content = content.replace(/fetch\("sidebar(.*?)\.html"\)/g, 'fetch("../components/sidebar$1.html")');

        fs.writeFileSync(filePath, content, 'utf8');
        console.log(`Updated JS ${file}`);
    }
}

function updateMainJs() {
    let content = fs.readFileSync(mainJsPath, 'utf8');
    // win.loadFile(path.join(__dirname, 'view', 'loginMain.html')) -> path.join(__dirname, 'view', 'pages', 'loginMain.html')
    content = content.replace(
        /path\.join\(__dirname, 'view', 'loginMain\.html'\)/g, 
        "path.join(__dirname, 'view', 'pages', 'loginMain.html')"
    );
    fs.writeFileSync(mainJsPath, content, 'utf8');
    console.log(`Updated main.js`);
}

updateHtmlFiles();
updateJsFiles();
updateMainJs();
console.log("Done updating paths!");
