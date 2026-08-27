import os
import re
base_dir = r'C:\Users\teeta\PGX_Project'
for d in [os.path.join(base_dir, 'view', 'pages'), os.path.join(base_dir, 'view', 'components')]:
    if not os.path.exists(d): continue
    for f in os.listdir(d):
        if not f.endswith('.html'): continue
        path = os.path.join(d, f)
        with open(path, 'r', encoding='utf-8') as file:
            content = file.read()
        
        new_content = re.sub(r'href=[\"\']css/sidebar', 'href="../assets/css/sidebar', content)
        new_content = re.sub(r'src=[\"\']js/sidebar', 'src="../assets/js/sidebar', new_content)
        
        if new_content != content:
            with open(path, 'w', encoding='utf-8') as file:
                file.write(new_content)
            print(f'Fixed paths in {f}')
