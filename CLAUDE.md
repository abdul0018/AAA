# Global preferences (user)

## Finding and installing skills: use skills.sh
When I ask to find a skill for something, to "use the needed skill", or to install skills
("kerakli skillni top / ishlat / install qil"), search **skills.sh** (https://www.skills.sh, the open
Agent Skills directory by Vercel) first, then install what fits:

1. Search: `DISABLE_TELEMETRY=1 npx -y skills find "<topic>" </dev/null` (non-interactive; prints
   `owner/repo@skill`, install counts and the `https://skills.sh/<owner>/<repo>/<skill>` page).
   Try 2-3 keyword variants (e.g. "three.js", "3d", "car render"). Prefer high install counts,
   official/verified owners, and read the skill page or its SKILL.md before installing.
2. Install globally for Claude Code, copying files:
   `DISABLE_TELEMETRY=1 npx -y skills add <owner/repo> -s <skill> -g -a claude-code --copy -y`
   (`-l` lists the skills in a repo without installing). Keep the skills.sh security audit on
   (never `--bypass-audit`).
3. Then load it with the Skill tool and use it. Tell me which skills were installed and why.
Local skills in `~/.claude/skills` still count: use an existing one if it already covers the task.
