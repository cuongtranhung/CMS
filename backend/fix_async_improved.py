#!/usr/bin/env python3
"""
Fix CS1998 warnings - handles multiple brace styles
"""

import re
from pathlib import Path

def add_await_to_async_methods(content):
    """Add await Task.CompletedTask; to async methods without await"""

    # Skip if already has the fix
    if content.count('await Task.CompletedTask') > 5:
        return content, 0

    methods_fixed = 0
    lines = content.split('\n')
    result = []
    i = 0

    while i < len(lines):
        line = lines[i]
        result.append(line)

        # Look for async method declaration
        if 'public async Task' in line and '(' in line:
            # Check next few lines for the opening brace and try block
            j = i + 1
            while j < len(lines) and j < i + 5:
                next_line = lines[j]

                # Pattern: {  with try on same or next line
                if '{' in next_line:
                    # Check if try block starts soon
                    k = j + 1
                    found_try = False

                    while k < len(lines) and k < j + 3:
                        if 'try' in lines[k] and '{' in lines[k]:
                            found_try = True
                            break
                        k += 1

                    if found_try:
                        # Check if await Task.CompletedTask already exists
                        check_lines = '\n'.join(lines[j:min(j+10, len(lines))])
                        if 'await Task.CompletedTask' not in check_lines:
                            # Add await after try {
                            indent = len(lines[k]) - len(lines[k].lstrip())
                            result.append(lines[j])  # the opening {
                            j += 1

                            # Add lines until we reach try {
                            while j < k:
                                result.append(lines[j])
                                j += 1

                            # Add try {
                            result.append(lines[k])
                            # Add await Task.CompletedTask
                            result.append(' ' * (indent + 4) + 'await Task.CompletedTask;')
                            methods_fixed += 1
                            i = k
                            break

                j += 1

        i += 1

    return '\n'.join(result), methods_fixed

def process_file(filepath):
    """Process single file"""

    try:
        with open(filepath, 'r', encoding='utf-8') as f:
            content = f.read()

        # Quick check
        if 'public async Task' not in content:
            return 0

        new_content, count = add_await_to_async_methods(content)

        if count > 0:
            with open(filepath, 'w', encoding='utf-8') as f:
                f.write(new_content)

        return count

    except Exception as e:
        print(f"Error processing {filepath.name}: {e}")
        return 0

def main():
    base_dir = Path("/mnt/c/Users/Admin/source/repos/CMS/backend/CMS.API/Controllers")

    if not base_dir.exists():
        print(f"ERROR: Directory not found: {base_dir}")
        return

    files = sorted([f for f in base_dir.glob("*.cs") if not str(f).endswith('.disabled')])

    total_files = 0
    total_methods = 0
    fixes = []

    for filepath in files:
        count = process_file(filepath)
        if count > 0:
            total_files += 1
            total_methods += count
            fixes.append((filepath.name, count))
            print(f"✓ {filepath.name}: {count} methods")

    print(f"\n{'='*60}")
    print(f"Files modified: {total_files}")
    print(f"Methods fixed: {total_methods}")
    print(f"{'='*60}\n")

if __name__ == "__main__":
    main()
