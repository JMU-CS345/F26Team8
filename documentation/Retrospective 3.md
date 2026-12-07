# Sprint Retrospective Report: Sprint 3

*Copy this file into `scrum/retrospective/` using your team's naming format. Fill in every field. Replace the italic guidance with your team's information. Due by 11:59 p.m. on the day of the retrospective.*

---

## 1. Meeting Details

**Date:** 12-4-26

**Facilitator:** Caden

**Attendees:** Ta'zyah, Caden, Thomas, Kelsan

**Absent:** N/A

---

## 2. Last Sprint's Action Items

*Did we do what we said we would? Did it help? (Sprint 1: write "n/a")*

| Action item | Owner | Done? | Did it help? |
|-------------|-------|-------|--------------|
|Character Visibility             |Ta'zyah       |Yes       |Yes              |
|Enemy Visuals             |Ta'zyah       |Yes       |Yes              |
|Spells             |Caden/Ta'zyah       |Partly       |Yes              |
|Money             |Caden       |Yes       |Yes              |
|Healing             |Caden       |Yes      |Yes              |
|Level Up             |Caden       |Partly       |Yes              |
|Death             |Caden       |Mostly       |Yes              |
|Enemy AI             |Thomas       |Yes       |Yes              |
|Unit Testing             |Kelsan       |Continuous (Partly)        |Yes              |
|Saving             |Thomas/Ta'zyah       |No       |No              |
|Puzzles             |Everyone       |No       |No              |
|Beginning Music and Sounds             |Kelsan       |Yes       |Yes              |


---

## 3. The Sprint in Numbers

*Use these to ground the discussion in evidence.*

**Points committed / completed:** 12 / 8.25

**PRs merged:** 7

**CI runs failed / total:** 0 / 7 *(In your repo's **Actions** tab, count the runs from this sprint's dates. Use the **Status** filter to find the failed ones.)*

**Stories carried over:** 6

---

## 4. Observations

*Every member contributes at least one item. Be specific: "three PRs waited more than two days for review" is more useful than "communication could be better."*

*A concrete observation says what happened and backs it up with a specific PR, story, date, or number. Filling in section 3 isn't enough on its own: use its numbers in your observations where they help explain what happened.*

### What went well

- Creation of good visual assets for every enemy and character portion, as well as their implementations.
- Attachment of hitboxes and their events towards making gameplay feel smooth
-

### What did not go well

- Merging multiple PRs that were working on different versions of main at the same time, as this lead to many changes being deleted and having to be restored manually
- Lack of idea consultation for how saving and puzzle systems should be implemented, resulting it their work progress being blank
-

### What puzzled us or what we want to try

- Implementations of the Overworld and bosses are things we want to try towards the next Sprint
- Code Refactoring to make things look neater and work smoother

---

## 5. Root Cause

*Pick the most important problem from above and ask "why?" until you reach something the team can change.*

**Problem:** Merging PRs from different verisons

**Why?** Different issues were being worked on at the same time

**Why?** Different mains were chosen to work from, causing the overwrite

**Root cause:** Lack of update communication caused a different state of production to work from, resulting in PR merging overwriting changes newly made

---

## 6. Action Items for Next Sprint

*Two or three items. Each one has an owner and a way to tell whether it worked. (Sprint 4: write "n/a")*

| Action item | Owner | How we will know it worked |
|-------------|-------|----------------------------|
|Bosses             |Thomas/Caden       |Final Room contains a miniboss or mainboss for the player to fight                            |
|Overworld             |Ta'zyah/Kelsan       |Leaving a dungeon should display the overworld                            |
|Death             |Ta'zyah       |Dying should play a proper animation and reset the dungeon                            |

---

## 7. Constitution Changes

*Did this retrospective show that a rule in CONSTITUTION.md isn't working? If so, propose the change here and make it through a pull request. If not, explain why no change is needed. (Sprint 4: write "n/a")*

**Proposed change:** *None*

**Pull request:** *None*

**If no change is needed, why not?** *Similar to previous sprints, the only real issues are time availability to work on given issues, and this time an added lack of communication towards some issues rather than general conversations on every issue of the current Sprint*

---

## 8. Checklist

- [X] Every member contributed observations
- [X] Last sprint's action items reviewed
- [X] A root cause identified
- [X] Action items have owners and success measures (Sprint 4: n/a)
- [X] Action items added to the board or next planning report (Sprint 4: n/a)
- [X] Constitution change proposed through a pull request, or the reason none is needed explained (Sprint 4: n/a)
- [X] Report committed to `scrum/retrospective/` via pull request by 11:59 p.m. on the day of the retrospective
