document.addEventListener('DOMContentLoaded', () => {
    // 1. Get user session
    const userString = sessionStorage.getItem('currentUser');
    let user = null;
    let roleId = 4; // Default to user
    let profileName = "ชื่อผู้ใช้งาน";

    if (userString) {
        user = JSON.parse(userString);
        roleId = user.role_id;
        profileName = user.firstname ? `${user.firstname} ${user.lastname || ''}` : user.email;
    }

    // Set profile name in header
    const profileBtn = document.getElementById('user-profile-btn');
    if (profileBtn) profileBtn.textContent = profileName;

    // 2. Adjust table headers based on role
    const headerRow = document.getElementById('table-header-row');
    if (headerRow) {
        if (roleId === 3) { // MedicalTech
            headerRow.innerHTML += `
                <th>จัดการผลตรวจ</th>
                <th>ดูผลตรวจ</th>
            `;
        } else if (roleId === 1 || roleId === 2) { // Doctor, Pharmacy
            headerRow.innerHTML += `
                <th>ดูผลตรวจ</th>
            `;
        } else { // Admin, Employee
            headerRow.innerHTML += `
                <th>รายละเอียด</th>
            `;
        }
    }

    // 3. Mock Data
    const reportData = [
        { no: 1, fullName: "นายเทส ทดสอบ", hn: "HN000011", status: "รอดำเนินการ", genotype: "CYP2C19" },
        { no: 2, fullName: "นายราม ไชยราบ", hn: "HN000012", status: "รอดำเนินการ", genotype: "VKORC1" },
        { no: 3, fullName: "นายอาม นานมาก", hn: "HN000013", status: "รอดำเนินการ", genotype: "CYP2D6" },
    ];

    // 4. Render Table
    const tbody = document.getElementById('report-body');
    if (tbody) {
        tbody.innerHTML = '';
        reportData.forEach(item => {
            const tr = document.createElement('tr');
            
            let actionsHtml = '';
            
            // Generate link to specific report detail page
            // We use the same specific pages for now, just mapping them dynamically
            // (e.g. role 1 -> doctorReportCYP2C19.html, role 2 -> pharmacyReportCYP2C19.html, role 3 -> medicaltechReportCYP2C19.html)
            
            let rolePrefix = "user";
            if (roleId === 1) rolePrefix = "doctor";
            else if (roleId === 2) rolePrefix = "pharmacy";
            else if (roleId === 3) rolePrefix = "medicaltech";
            else if (user && user.access_id === 1) rolePrefix = "admin";
            else rolePrefix = "employee";

            let targetUrl = `${rolePrefix}Report${item.genotype}.html`;

            if (roleId === 3) { // MedicalTech
                actionsHtml = `
                    <td><button class="edit-btn" onclick="location.href='${targetUrl}'">แก้ไข</button></td>
                    <td><button class="select-btn" onclick="location.href='${targetUrl}'">เลือก</button></td>
                `;
            } else if (roleId === 1 || roleId === 2) { // Doctor, Pharmacy
                actionsHtml = `
                    <td><button class="select-btn" onclick="location.href='${targetUrl}'">เลือก</button></td>
                `;
            } else {
                actionsHtml = `
                    <td><button class="select-btn" onclick="location.href='${targetUrl}'">ดูรายละเอียด</button></td>
                `;
            }

            tr.innerHTML = `
                <td>${item.no}</td>
                <td>${item.fullName}</td>
                <td>${item.hn}</td>
                <td><span class="badge">${item.status}</span></td>
                <td>${item.genotype}</td>
                ${actionsHtml}
            `;
            tbody.appendChild(tr);
        });
    }
});
