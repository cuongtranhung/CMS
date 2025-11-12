#!/usr/bin/env python3
import re
from pathlib import Path

def fix_file(filepath):
    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    if 'public async Task' not in content:
        return 0

    original = content

    # Pattern: try block followed by opening brace
    # Add await Task.CompletedTask; right after the opening brace
    pattern = r'(\s+try\s*\n\s+\{)\s*\n(\s+)(//|var|return|if|var|decimal|bool|string)'

    def replacer(match):
        indent = match.group(2)
        return f"{match.group(1)}\n{indent}await Task.CompletedTask;\n{indent}{match.group(3)}"

    content = re.sub(pattern, replacer, content)

    if content != original:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        return 1
    return 0

base = Path("/mnt/c/Users/Admin/source/repos/CMS/backend/CMS.API/Controllers")
files = sorted([f for f in base.glob("*.cs") if not str(f).endswith('.disabled')])

total = 0
for f in files:
    if fix_file(f):
        total += 1
        print(f"✓ {f.name}")

print(f"\nFixed {total} files")
