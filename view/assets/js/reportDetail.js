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
    const profileChips = document.querySelectorAll('.patient2-header-chip, .newPatients');
    profileChips.forEach(chip => chip.textContent = profileName);

    // 2. Button Visibility based on Role
    const confirmBtn = document.querySelector('.btn-confirm');
    const reviseBtn = document.querySelector('.btn-revise');
    const footerLeft = document.querySelector('.result-footer-left');

    if (roleId === 2) { 
        // Pharmacy: Shows all buttons
        if (footerLeft) footerLeft.style.display = 'flex';
    } else {
        // Others (Doctor, Admin, Employee): Hide confirm and revise
        if (footerLeft) footerLeft.style.display = 'none';
    }

    // 3. Modal Logic (for Revise)
    const modal = document.getElementById('revise-modal');
    if (modal && reviseBtn) {
        const textarea = modal.querySelector('.modal-textarea');
        const closeBtns = modal.querySelectorAll('.modal-close, .modal-btn.cancel');

        reviseBtn.addEventListener('click', () => {
            modal.classList.add('show');
            textarea.value = "";
            textarea.focus();
        });

        closeBtns.forEach(btn => {
            btn.addEventListener('click', () => modal.classList.remove('show'));
        });

        modal.addEventListener('click', (e) => {
            if (e.target === modal) modal.classList.remove('show');
        });

        const submitBtn = modal.querySelector('.modal-btn.submit');
        if (submitBtn) {
            submitBtn.addEventListener('click', () => {
                const message = textarea.value.trim();
                if (!message) {
                    alert('กรุณากรอกรายละเอียดที่ต้องการให้แก้ไข');
                    return;
                }
                console.log('ส่งคำขอแก้ไขผลตรวจ:', message);
                modal.classList.remove('show');
            });
        }
    }
    
    // Print button
    const printBtn = document.querySelector('.print-button');
    if (printBtn) {
        printBtn.addEventListener('click', () => {
            window.print();
        });
    }
});
