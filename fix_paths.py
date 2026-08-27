import os
import re
from urllib.parse import unquote

base_dir = r'C:\Users\teeta\PGX_Project'
pages_dir = os.path.join(base_dir, 'view', 'pages')
components_dir = os.path.join(base_dir, 'view', 'components')

html_files = []
for d in [pages_dir, components_dir]:
    if os.path.exists(d):
        for f in os.listdir(d):
            if f.endswith('.html'):
                html_files.append(os.path.join(d, f))

fixes = []
missing_files = []

for file_path in html_files:
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            content = f.read()
    except Exception as e:
        print(f'Error reading {file_path}: {e}')
        continue

    # 1. Fix absolute image paths: /view/img/ or /view/assets/img/
    # Replace /view/img/ with ../assets/img/
    new_content, count = re.subn(r'([\"' + r"'])/view/img/(.*?)([\"'])", r'\g<1>../assets/img/\g<2>\g<3>', content)
    
    if count > 0:
        fixes.append(f'Fixed {count} absolute /view/img/ paths in {os.path.basename(file_path)}')
    
    # 2. Check for duplicates and non-existing paths
    lines = new_content.split('\n')
    seen_links = set()
    seen_scripts = set()
    final_lines = []
    
    for i, line in enumerate(lines):
        skip = False
        
        # Link
        link_match = re.search(r'<link[^>]+href=[\"\']([^\"\']+)[\"\']', line)
        if link_match:
            href = link_match.group(1)
            if href in seen_links:
                skip = True
                fixes.append(f'Removed duplicate CSS link {href} in {os.path.basename(file_path)}')
            else:
                seen_links.add(href)
                # check existence
                if not href.startswith('http') and not href.startswith('//'):
                    dir_name = os.path.dirname(file_path)
                    target = os.path.normpath(os.path.join(dir_name, href))
                    if not os.path.exists(target):
                        missing_files.append(f'Missing CSS: {href} in {os.path.basename(file_path)}')
        
        # Script
        script_match = re.search(r'<script[^>]+src=[\"\']([^\"\']+)[\"\']', line)
        if script_match:
            src = script_match.group(1)
            if src in seen_scripts:
                skip = True
                fixes.append(f'Removed duplicate JS script {src} in {os.path.basename(file_path)}')
            else:
                seen_scripts.add(src)
                # check existence
                if not src.startswith('http') and not src.startswith('//'):
                    dir_name = os.path.dirname(file_path)
                    target = os.path.normpath(os.path.join(dir_name, src))
                    if not os.path.exists(target):
                        missing_files.append(f'Missing JS: {src} in {os.path.basename(file_path)}')
                        
        # Img
        img_match = re.search(r'<img[^>]+src=[\"\']([^\"\']+)[\"\']', line)
        if img_match:
            src = img_match.group(1)
            if not src.startswith('http') and not src.startswith('data:') and not src.startswith('#') and not src == '':
                dir_name = os.path.dirname(file_path)
                target = os.path.normpath(os.path.join(dir_name, unquote(src)))
                if not os.path.exists(target):
                    missing_files.append(f'Missing Img: {src} in {os.path.basename(file_path)}')

        if not skip:
            final_lines.append(line)
            
    # Write back if changed
    final_content = '\n'.join(final_lines)
    if final_content != content:
        with open(file_path, 'w', encoding='utf-8') as f:
            f.write(final_content)

print('--- FIXES ---')
for f in fixes:
    print(f)
print('--- MISSING FILES ---')
for m in missing_files:
    print(m)
