#!/bin/bash
# ralph.sh
# Usage: ./ralph.sh <iterations>

set -e

if [ -z "$1" ]; then
  echo "Usage: $0 <iterations>"
  exit 1
fi

# Colors for better visibility
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}========================================${NC}"
echo -e "${GREEN}  RALPH WIGGUM LOOP - KINTRA${NC}"
echo -e "${GREEN}  Starting $1 iterations${NC}"
echo -e "${GREEN}========================================${NC}"
echo ""

for ((i=1; i<=$1; i++)); do
  echo -e "${BLUE}----------------------------------------${NC}"
  echo -e "${BLUE}  ITERATION $i of $1${NC}"
  echo -e "${BLUE}  Started: $(date '+%Y-%m-%d %H:%M:%S')${NC}"
  echo -e "${BLUE}----------------------------------------${NC}"
  echo ""

  # Create temp file for output
  temp_file=$(mktemp)

  # Run claude with streaming output (tee captures while displaying)
  claude --dangerously-skip-permissions --verbose -p \
"@PRD.md @progress.txt
1. Decide which task to work on next.
   This should be the one YOU decide has the highest priority,
   - not necessarily the first in the list.
2. Check any feedback loops, such as types and tests.
3. Append your progress to the progress.txt file.
4. Make a git commit of that feature.

ONLY WORK ON A SINGLE FEATURE.

If, while implementing the feature, you notice that all work
is complete, output <promise>COMPLETE</promise>.
" 2>&1 | tee "$temp_file"

  result=$(cat "$temp_file")
  rm "$temp_file"

  echo ""
  echo -e "${YELLOW}  Iteration $i completed: $(date '+%H:%M:%S')${NC}"

  if [[ "$result" == *"<promise>COMPLETE</promise>"* ]]; then
    echo ""
    echo -e "${GREEN}========================================${NC}"
    echo -e "${GREEN}  ALL TASKS COMPLETE!${NC}"
    echo -e "${GREEN}  Finished after $i iterations${NC}"
    echo -e "${GREEN}========================================${NC}"
    exit 0
  fi

  echo ""
done

echo ""
echo -e "${YELLOW}========================================${NC}"
echo -e "${YELLOW}  Completed $1 iterations${NC}"
echo -e "${YELLOW}  Some tasks may still be pending${NC}"
echo -e "${YELLOW}========================================${NC}"
