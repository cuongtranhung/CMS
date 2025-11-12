#!/usr/bin/env python3
"""
Fix CS1998 warnings by adding 'await Task.CompletedTask;' to async methods.
Handles try-catch blocks and direct implementations.
"""

import os
import re
from pathlib import Path

def process_controller(filepath):
    """Process a single controller file and add await Task.CompletedTask where needed"""

    with open(filepath, 'r', encoding='utf-8') as f:
        content = f.read()

    # Skip if no async methods
    if 'public async Task' not in content:
        return 0, []

    original_content = content
    methods_fixed = []

    # Pattern 1: async method with try-catch block
    # public async Task<...> MethodName(...)
    # {
    #     try
    #     {
    #         // code here

    pattern1 = r'(public async Task<[^>]+>\s+\w+[^{]*\{)\s*\n(\s+)(try\s*\n\s+\{)'

    def replace_try(match):
        # Check if await Task.CompletedTask already exists nearby
        context = content[match.start():match.start()+400]
        if 'await Task.CompletedTask' in context:
            return match.group(0)

        method_name = re.search(r'\s(\w+)\s*\(', match.group(1))
        method_name = method_name.group(1) if method_name else "unknown"
        methods_fixed.append(method_name)

        indent = match.group(2)
        return f"{match.group(1)}\n{indent}{match.group(3)}\n{indent}    await Task.CompletedTask;\n{indent}    "

    content = re.sub(pattern1, replace_try, content)

    # Pattern 2: async method without try-catch
    # public async Task<...> MethodName(...)
    # {
    #     // TODO or var directly

    pattern2 = r'(public async Task<[^>]+>\s+\w+[^{]*\{)\s*\n(\s+)((?:// TODO|var|return|if))'

    def replace_direct(match):
        # Check if this has try block (would be handled by pattern1)
        if 'try' in content[match.start():match.start()+200]:
            return match.group(0)

        # Check if await Task.CompletedTask already exists
        context = content[match.start():match.start()+300]
        if 'await Task.CompletedTask' in context:
            return match.group(0)

        method_name = re.search(r'\s(\w+)\s*\(', match.group(1))
        method_name = method_name.group(1) if method_name else "unknown"

        # Avoid duplicates
        if method_name not in methods_fixed:
            methods_fixed.append(method_name)
        else:
            return match.group(0)

        indent = match.group(2)
        return f"{match.group(1)}\n{indent}await Task.CompletedTask;\n{indent}{match.group(3)}"

    content = re.sub(pattern2, replace_direct, content)

    # Write back if changed
    if content != original_content:
        with open(filepath, 'w', encoding='utf-8') as f:
            f.write(content)
        return len(methods_fixed), methods_fixed

    return 0, []

def main():
    base_dir = Path("/mnt/c/Users/Admin/source/repos/CMS/backend/CMS.API/Controllers")

    if not base_dir.exists():
        print(f"ERROR: Controllers directory not found: {base_dir}")
        return

    total_files = 0
    total_methods = 0
    all_fixes = []

    # Get all .cs files except .disabled
    cs_files = [f for f in base_dir.glob("*.cs") if not str(f).endswith('.disabled')]

    print(f"Processing {len(cs_files)} controller files...\n")

    for filepath in sorted(cs_files):
        count, methods = process_controller(filepath)

        if count > 0:
            total_files += 1
            total_methods += count
            all_fixes.append((filepath.name, count, methods))
            print(f"✓ {filepath.name}: {count} method(s)")

    # Summary
    print("\n" + "="*70)
    print("ASYNC WARNING FIX SUMMARY")
    print("="*70)
    print(f"\nTotal files modified: {total_files}")
    print(f"Total methods fixed: {total_methods}")

    if all_fixes:
        print("\nDetailed fixes:")
        for filename, count, methods in all_fixes:
            print(f"\n  {filename} ({count} methods):")
            for method in methods[:5]:  # Show first 5
                print(f"    - {method}")
            if len(methods) > 5:
                print(f"    ... and {len(methods)-5} more")

    print("\n" + "="*70)
    print("\nNext step: Run 'dotnet build' to verify fixes")
    print("="*70)

if __name__ == "__main__":
    main()
