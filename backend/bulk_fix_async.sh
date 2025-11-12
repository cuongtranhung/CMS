#!/bin/bash
# Bulk fix async warnings by adding await Task.CompletedTask;

cd "$(dirname "$0")/CMS.API/Controllers"

# Counter
TOTAL=0

# Process all .cs files
for file in *.cs; do
    # Skip .disabled files
    if [[ "$file" == *.disabled ]]; then
        continue
    fi

    # Check if file has async methods
    if grep -q "public async Task" "$file"; then
        # Use sed to add await Task.CompletedTask; after try {
        # Pattern: find "try" followed by "{" and add await on next line

        sed -i 's/\(try\s*\)$/\1\n            await Task.CompletedTask;/g' "$file" 2>/dev/null

        if [ $? -eq 0 ]; then
            echo "✓ $file"
            ((TOTAL++))
        fi
    fi
done

echo ""
echo "================================"
echo "Processed $TOTAL files"
echo "================================"
