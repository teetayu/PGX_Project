document.addEventListener("DOMContentLoaded", () => {
    // Determine current page to highlight active menu
    const currentPage = window.location.pathname.split('/').pop();

    // The single sidebar fetch logic (replaces all old fetch scripts)
    // Find a container to inject sidebar into (most pages have something like #sidebarAdmin or similar, we'll try to find any element with id starting with sidebar)
    let sidebarContainer = document.querySelector('[id^="sidebar"]');
    if (!sidebarContainer) {
        // If not found by ID, maybe there's a div with class starting with sidebar
        sidebarContainer = document.querySelector('[class^="sidebar"]');
    }

    if (sidebarContainer) {
        fetch("../components/sidebar.html")
            .then(res => res.text())
            .then(html => {
                sidebarContainer.outerHTML = html;
                renderMenu(currentPage);
            })
            .catch(err => console.error("Error loading sidebar:", err));
    }
});

function renderMenu(currentPage) {
    const menuContainer = document.getElementById("sidebar-menu");
    if (!menuContainer) return;

    // Default to user role 4 if not logged in just for safety, or redirect to login
    let userString = sessionStorage.getItem('currentUser');
    let user = null;
    let isAdmin = false;

    if (userString) {
        user = JSON.parse(userString);
        // Determine if admin
        // Note: access_id 1 is admin in Supabase usually, or we can check role
        if (user.access_id === 1 || user.email === 'admin@gmail.com') {
            isAdmin = true;
        }
    } else {
        // Fallback for development if no session
        user = { role_id: 1, access_id: 2 }; 
    }

    let menuItems = [];

    if (isAdmin) {
        menuItems = [
            { name: "การจัดการผู้ใช้งาน", url: "adminManageUser.html" },
            { name: "การจัดการ PDPA", url: "adminManagePDPA1.html" },
            { name: "ตั้งค่าทั่วไป", url: "adminGeneralSetting.html" },
            { name: "Log การเข้าใช้งาน", url: "adminLogUsage.html" },
            { name: "การจัดการสิทธิ", url: "adminManageRole.html" }
        ];
    } else {
        switch (user.role_id) {
            case 1: // แพทย์ (Doctor)
                menuItems = [
                    { name: "Dashboard", url: "doctorDashboard.html" },
                    { name: "หน้ารวมผู้ป่วย", url: "doctorPatients.html" },
                    { name: "สั่งตรวจ", url: "doctorOrder.html" },
                    { name: "รายงานผล", url: "reportList.html" }
                ];
                break;
            case 2: // เภสัช (Pharmacy)
                menuItems = [
                    { name: "Dashboard", url: "pharmacyDashboard.html" },
                    { name: "หน้ารวมผู้ป่วย", url: "pharmacyPatients.html" },
                    { name: "สั่งตรวจ", url: "pharmacyOrder.html" },
                    { name: "รายงานผล", url: "reportList.html" }
                ];
                break;
            case 3: // นักเทคนิคการแพทย์ (MedicalTech)
                menuItems = [
                    { name: "Dashboard", url: "medicaltechDashboard.html" },
                    { name: "หน้ารวมผู้ป่วย", url: "medicaltechPatients.html" },
                    { name: "รับสิ่งส่งตรวจ", url: "medicaltechSend.html" },
                    { name: "รายงานผล", url: "reportList.html" }
                ];
                break;
            case 4: // พนักงาน (Employee/User)
                menuItems = [
                    { name: "Dashboard", url: "userDashboard.html" },
                    { name: "หน้ารวมผู้ป่วย", url: "userPatientNew.html" },
                    { name: "สั่งตรวจ", url: "userPatientOrder.html" },
                    { name: "รายงานผล", url: "reportList.html" }
                ];
                break;
            default:
                menuItems = [];
        }
    }

    // Generate HTML
    let html = "";
    menuItems.forEach(item => {
        // Simple active check
        let isActive = currentPage === item.url || (currentPage === "" && item.url === "adminManageUser.html") ? "class='active'" : "";
        html += `<li ${isActive}><a href="${item.url}">${item.name}</a></li>`;
    });

    menuContainer.innerHTML = html;
}
