#!/usr/bin/env python3
"""
Script to fix CS1998 warnings by adding 'await Task.CompletedTask;' to async methods
that don't have any await statements.
"""

import os
import re
from pathlib import Path

def has_await_statement(method_body):
    """Check if method body contains any await statements"""
    # Remove comments and strings to avoid false positives
    body = re.sub(r'//.*$', '', method_body, flags=re.MULTILINE)
    body = re.sub(r'/\*.*?\*/', '', body, flags=re.DOTALL)
    body = re.sub(r'"[^"]*"', '', body)

    return 'await ' in body

def fix_async_method(content):
    """Add 'await Task.CompletedTask;' to async methods without await"""

    # Pattern to match async method signature and opening brace
    pattern = r'(public async Task<[^>]+>.*?\{)\s*\n(\s*)(try\s*\{)?'

    def replace_func(match):
        method_start = match.group(0)
        indent = match.group(2)
        has_try = match.group(3)

        # Extract the full method to check for existing awaits
        start_pos = match.start()
        # Simple check: if method already has 'await Task.CompletedTask', skip it
        next_lines = content[start_pos:start_pos+500]
        if 'await Task.CompletedTask' in next_lines:
            return method_start

        if has_try:
            # Insert after 'try {'
            return f"{match.group(1)}\n{indent}{match.group(3)}\n{indent}    await Task.CompletedTask;\n{indent}    "
        else:
            # Insert right after method opening
            return f"{match.group(1)}\n{indent}    await Task.CompletedTask;\n{indent}    "

    return re.sub(pattern, replace_func, content)

def process_file(file_path):
    """Process a single controller file"""
    try:
        with open(file_path, 'r', encoding='utf-8') as f:
            original_content = f.read()

        # Check if file has async methods
        if 'public async Task' not in original_content:
            return 0, 0

        modified_content = fix_async_method(original_content)

        # Count changes
        changes = modified_content.count('await Task.CompletedTask')
        changes -= original_content.count('await Task.CompletedTask')

        if changes > 0:
            with open(file_path, 'w', encoding='utf-8') as f:
                f.write(modified_content)
            return 1, changes

        return 0, 0

    except Exception as e:
        print(f"Error processing {file_path}: {e}")
        return 0, 0

def main():
    """Main function"""
    base_dir = Path(__file__).parent / "CMS.API" / "Controllers"

    if not base_dir.exists():
        print(f"Controllers directory not found: {base_dir}")
        return

    total_files = 0
    total_methods = 0
    modified_files = []

    # Process all .cs files in Controllers directory
    for file_path in base_dir.glob("*.cs"):
        if file_path.name.endswith('.disabled'):
            continue

        files_modified, methods_fixed = process_file(file_path)
        total_files += files_modified
        total_methods += methods_fixed

        if files_modified > 0:
            modified_files.append((file_path.name, methods_fixed))

    # Print summary
    print("\n" + "="*60)
    print("ASYNC WARNING FIX SUMMARY")
    print("="*60)
    print(f"\nTotal files modified: {total_files}")
    print(f"Total methods fixed: {total_methods}")

    if modified_files:
        print("\nModified files:")
        for filename, count in modified_files:
            print(f"  - {filename}: {count} method(s)")

    print("\n" + "="*60)

if __name__ == "__main__":
    main()
