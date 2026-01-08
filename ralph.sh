#!/bin/bash
# ralph.sh - Ralph Wiggum Loop for KINTRA
# Usage: ./ralph.sh <iterations>
#
# Best practices from: https://www.aihero.dev/tips-for-ai-coding-with-ralph-wiggum
# - Start conservative (10-20 iterations)
# - Each commit MUST pass lint/types
# - Stop after consecutive failures

set -e

if [ -z "$1" ]; then
  echo "Usage: $0 <iterations>"
  echo "  Recommended: Start with 10-20 iterations"
  exit 1
fi

# Configuration
MAX_CONSECUTIVE_FAILURES=3
consecutive_failures=0
successful_iterations=0
start_time=$(date +%s)

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m'

# Log file for this run
LOG_FILE="ralph-$(date '+%Y%m%d-%H%M%S').log"

log() {
  echo -e "$1" | tee -a "$LOG_FILE"
}

log "${GREEN}========================================"
log "  RALPH WIGGUM LOOP - KINTRA"
log "  Starting $1 iterations"
log "  Max consecutive failures: $MAX_CONSECUTIVE_FAILURES"
log "  Log file: $LOG_FILE"
log "========================================${NC}"
log ""

for ((i=1; i<=$1; i++)); do
  iteration_start=$(date +%s)

  log "${BLUE}----------------------------------------"
  log "  ITERATION $i of $1"
  log "  Started: $(date '+%Y-%m-%d %H:%M:%S')"
  log "  Successful so far: $successful_iterations"
  log "  Consecutive failures: $consecutive_failures"
  log "----------------------------------------${NC}"
  log ""

  # Create temp file for output
  temp_file=$(mktemp)

  # Run claude with streaming output
  # Key improvements from articles:
  # - Emphasize ONE task only
  # - MUST pass verification before commit
  # - Clear completion signal
  set +e  # Don't exit on error for this command
  claude --dangerously-skip-permissions --verbose -p \
"@PRD.md @progress.txt @CLAUDE.md

## Your Task This Iteration

1. READ PRD.md - find the FIRST unchecked task (marked with '- [ ]')
2. IMPLEMENT that ONE task completely
3. VERIFY by running: yarn lint && yarn tsc --noEmit
4. If verification FAILS: FIX the errors, do NOT proceed with broken code
5. UPDATE progress.txt - append what you did (task ID, files changed)
6. GIT COMMIT with message: 'feat: <task-id> <description>'

## Critical Rules
- ONE task per iteration only
- Each commit MUST pass lint and tsc
- If you break the build, fix it before committing
- Check the box in PRD.md after completing: change '- [ ]' to '- [x]'

## Completion
If ALL tasks in PRD.md show '[x]', output exactly:
<promise>COMPLETE</promise>

Now begin. Pick the first unchecked task and implement it.
" 2>&1 | tee "$temp_file"
  exit_code=$?
  set -e

  result=$(cat "$temp_file")
  rm "$temp_file"

  iteration_end=$(date +%s)
  iteration_duration=$((iteration_end - iteration_start))

  log ""
  log "${YELLOW}  Iteration $i completed in ${iteration_duration}s${NC}"

  # Check for completion
  if [[ "$result" == *"<promise>COMPLETE</promise>"* ]]; then
    total_time=$(($(date +%s) - start_time))
    log ""
    log "${GREEN}========================================"
    log "  ALL TASKS COMPLETE!"
    log "  Finished after $i iterations"
    log "  Successful iterations: $successful_iterations"
    log "  Total time: $((total_time / 60))m $((total_time % 60))s"
    log "========================================${NC}"
    exit 0
  fi

  # Check for failure indicators
  if [[ $exit_code -ne 0 ]] || [[ "$result" == *"error"* && "$result" == *"failed"* ]]; then
    ((consecutive_failures++))
    log "${RED}  Warning: Possible failure detected (consecutive: $consecutive_failures)${NC}"

    if [[ $consecutive_failures -ge $MAX_CONSECUTIVE_FAILURES ]]; then
      log ""
      log "${RED}========================================"
      log "  STOPPING: $MAX_CONSECUTIVE_FAILURES consecutive failures"
      log "  Check progress.txt and git log for status"
      log "  Review $LOG_FILE for details"
      log "========================================${NC}"
      exit 1
    fi
  else
    consecutive_failures=0
    ((successful_iterations++))
  fi

  log ""
done

total_time=$(($(date +%s) - start_time))
log ""
log "${YELLOW}========================================"
log "  Completed $1 iterations"
log "  Successful: $successful_iterations"
log "  Total time: $((total_time / 60))m $((total_time % 60))s"
log "  Some tasks may still be pending"
log "  Check PRD.md for remaining tasks"
log "========================================${NC}"
