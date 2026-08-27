const fs = require('fs');
const path = require('path');

const genes = ['2C19', '2D6', '3A5', 'CYP2D6', 'HLAgene', 'TPMT', 'VKORC1'];
const pagesDir = path.join(process.cwd(), 'view', 'pages');

genes.forEach(gene => {
    const pharmacyFile = path.join(pagesDir, `pharmacyReport${gene}.html`);
    const newFile = path.join(pagesDir, `report${gene}.html`);
    
    if (fs.existsSync(pharmacyFile)) {
        let content = fs.readFileSync(pharmacyFile, 'utf8');
        
        // Change title and class
        content = content.replace(/<title>.*<\/title>/, '<title>รายละเอียดผลตรวจ</title>');
        content = content.replace(/class="pharmacyReport.*?Page"/, 'class="reportDetailPage"');
        
        // Update sidebar
        content = content.replace(/<div class="sidebarPharmacy" id="sidebarPharmacy"><\/div>/, '<div id="sidebar-container"></div>');
        content = content.replace(/<script src="\.\.\/assets\/js\/sidebarPharmacy\.js"><\/script>/, '<script src="../assets/js/sidebar.js"></script>\n    <script src="../assets/js/reportDetail.js"></script>');
        
        // Fix css links
        content = content.replace(/<link rel="stylesheet" href="\.\.\/assets\/css\/pharmacyReport.*?\.css">/, '<link rel="stylesheet" href="../assets/css/reportDetail.css">');
        
        // Ensure global and sidebar CSS are there
        if (!content.includes('sidebar.css')) {
            content = content.replace(/<link rel="stylesheet" href="\.\.\/assets\/css\/global\.css">/, '<link rel="stylesheet" href="../assets/css/global.css">\n    <link rel="stylesheet" href="../assets/css/sidebar.css">');
        }
        
        fs.writeFileSync(newFile, content);
        console.log(`Created report${gene}.html`);
        
        // Delete old files
        const oldFiles = [
            `doctorReport${gene}.html`,
            `pharmacyReport${gene}.html`,
            `employeeReport${gene}.html`
        ];
        
        oldFiles.forEach(f => {
            const fp = path.join(pagesDir, f);
            if (fs.existsSync(fp)) {
                fs.unlinkSync(fp);
                console.log(`Deleted ${f}`);
            }
        });
    }
});
