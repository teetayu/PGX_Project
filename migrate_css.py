import os
import re
import math

base_dir = r'C:\Users\teeta\PGX_Project'
css_dir = os.path.join(base_dir, 'view', 'assets', 'css')

exclude_files = [
    'global.css',
    'reportDetail.css',
    'adminManageUser.css',
    'reportList.css',
    'sidebar.css',
    'loginMain.css'
]

css_files = [f for f in os.listdir(css_dir) if f.endswith('.css') and f not in exclude_files]

tokens = {
    '#278133': 'var(--accent-primary)',
    '#1f6b28': 'var(--accent-primary-hover)',
    '#60db83': 'var(--accent-secondary)',
    '#f9f9fb': 'var(--bg-main)',
    '#ffffff': 'var(--bg-card)',
    '#fff': 'var(--bg-card)',
    '#f3f3f6': 'var(--bg-secondary)',
    '#1d1d1f': 'var(--text-primary)',
    '#000000': 'var(--text-primary)',
    '#000': 'var(--text-primary)',
    '#515154': 'var(--text-secondary)',
    '#86868b': 'var(--text-muted)',
    '#d2d2d7': 'var(--border-color)',
    '#e5e5ea': 'var(--border-light)',
    '#ff3b30': 'var(--accent-red)',
    '#007aff': 'var(--accent-blue)',
    '#ffcc00': 'var(--accent-yellow)',
    '#ff9500': 'var(--accent-orange)'
}

def hex_to_rgb(h):
    h = h.lstrip('#')
    if len(h) == 3: h = ''.join(c+c for c in h)
    return tuple(int(h[i:i+2], 16) for i in (0, 2, 4))

def color_distance(c1, c2):
    return math.sqrt(sum((a - b)**2 for a, b in zip(c1, c2)))

parsed_tokens = {hex_to_rgb(k): v for k, v in tokens.items()}

def closest_color_token(h):
    try:
        rgb = hex_to_rgb(h)
    except:
        return h
    
    # Check green shades -> map to primary/secondary if they are close
    # But generally map to closest
    closest = min(parsed_tokens.keys(), key=lambda k: color_distance(k, rgb))
    dist = color_distance(closest, rgb)
    
    if dist < 60: # Threshold
        return parsed_tokens[closest]
    return h # leave as is if too far

def process_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    orig_hex_count = len(re.findall(r'#[0-9a-fA-F]{3,6}\b', content))
    
    # 1. Replace Hex colors
    def hex_repl(m):
        orig = m.group(0)
        rep = closest_color_token(orig)
        return rep if rep != orig else orig

    content = re.sub(r'#[0-9a-fA-F]{3,6}\b', hex_repl, content)

    # 2. Replace Border Radius
    # We want Apple-like radii (more rounded).
    content = re.sub(r'border-radius:\s*[0-7]px\b', r'border-radius: var(--border-radius-sm)', content)
    content = re.sub(r'border-radius:\s*(8|9|10|11)px\b', r'border-radius: var(--border-radius-md)', content)
    content = re.sub(r'border-radius:\s*(12|13|14|15)px\b', r'border-radius: var(--border-radius-lg)', content)
    content = re.sub(r'border-radius:\s*1[6-9]px\b', r'border-radius: var(--border-radius-xl)', content)
    content = re.sub(r'border-radius:\s*[2-9][0-9]px\b', r'border-radius: var(--border-radius-pill)', content)

    # 3. Shadows (make them softer)
    content = re.sub(r'box-shadow:[^;]+;', r'box-shadow: var(--shadow-md);', content)

    # 4. Increase spacing (Apple style: lots of whitespace)
    # Simple replace for common paddings to tokens
    content = re.sub(r'padding:\s*10px\b', r'padding: var(--spacing-md)', content)
    content = re.sub(r'padding:\s*15px\b', r'padding: var(--spacing-md)', content)
    content = re.sub(r'padding:\s*20px\b', r'padding: var(--spacing-lg)', content)
    
    # 5. Font sizes
    content = re.sub(r'font-size:\s*12px\b', r'font-size: var(--font-size-xs)', content)
    content = re.sub(r'font-size:\s*14px\b', r'font-size: var(--font-size-sm)', content)
    content = re.sub(r'font-size:\s*16px\b', r'font-size: var(--font-size-base)', content)
    content = re.sub(r'font-size:\s*18px\b', r'font-size: var(--font-size-lg)', content)

    with open(filepath, 'w', encoding='utf-8') as f:
        f.write(content)

    new_hex_count = len(re.findall(r'#[0-9a-fA-F]{3,6}\b', content))
    return orig_hex_count, new_hex_count

summary = []
for f in css_files:
    fp = os.path.join(css_dir, f)
    o, n = process_file(fp)
    if o > 0 or True:
        summary.append((f, o, n))

summary.sort(key=lambda x: x[1], reverse=True)

with open(os.path.join(base_dir, 'migrate_summary.txt'), 'w', encoding='utf-8') as f:
    for s in summary:
        f.write(f'{s[0]}: {s[1]} -> {s[2]} hex colors\n')
print(f'Processed {len(summary)} files.')
