#!/bin/zsh
# commit own files and push the reels branch as adam-team
cd "$(dirname "$0")"; export GH_TOKEN=$(gh auth token --user adam-team)
git add -A reels .github push.sh; git diff --cached --quiet || git -c user.name=adam-team -c user.email=294930824+adam-team@users.noreply.github.com commit -q -m "$1

Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>"
git -c credential.helper= -c credential.helper='!gh auth git-credential' push -q origin HEAD:refs/heads/reels; git log --oneline -1
