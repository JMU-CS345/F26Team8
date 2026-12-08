# Sprint Planning Report: Sprint 4

*Copy this file into `scrum/planning/` using your team's naming format. Fill in every field. Replace the italic guidance with your team's information.*

---

## 1. Meeting Details

**Date:** 12-7-26

**Scrum Master:** Kelsan

**Attendees:** Ta'zyah, Thomas, Caden, Kelsan (for the beginning)

**Absent:** N/A

---

## 2. Sprint Goal

*One or two sentences describing a playable outcome, not a list of tickets. e.g., "A player can create a character and enter the first dungeon."*

Turning the game into a more finished state with touchups and last editions towards existing code.

---

## 3. Capacity and Velocity

**Sprint dates:** 12-7-26 to 12-16-26

**Velocity last sprint (points completed):** 8.25 *(Sprint 1: write "n/a")*

**Average velocity so far:** 6

**Known absences or reduced availability this sprint:** N/A

**Stars committed this sprint:** 16

**Why this commitment is realistic:** *(Compare it to your velocity and capacity. If you are committing more than last sprint's velocity, explain why.)*

Compared to the last sprint, it looks like around the same star count as last sprint, but this is mainly due to the fact that most of the issues had already been worked on in some aspect, so it comes down to focusing on making them completely ready to be shipped.

---

## 4. Committed Backlog Items

*Every item listed here must meet the Definition of Ready in your constitution. Items should be taken from the top of the product backlog in priority order. If you skipped a higher-priority item, explain why under "Notes".*

| Issue # | User story | Estimate | Owner | Ready? |
|---------|------------|----------|-------|--------|
|1         |As a reader I want a simple story that makes sense            |1          |Ta'zyah       | [X]    |
|2         |As a player, I want to be able to use different types of items as I play the game            |1          |Ta'zyah,Thomas,Caden       | [X]    |
|3         |As a player, I want to be able to get stronger the longer I play the game            |2          |Thomas       | [X]    |
|4         |As a player, I should be able to hear discernible things within the dungeon from everything alive.            |3          |Kelsan       | [X]    |
|5         |As a player I want to have a lobby or town to purchase items in.            |2          |Ta'zyah/Kelsan       | [X]    |
|6         |As a player I want to save my progress between play sessions            |3          |Thomas       | [X]    |
|7         |As a player I want simple puzzles to deal with            |1          |Ta'zyah       | [X]    |
|8         |As a tester I want to have unit tests for each issue            |3          |Kelsan       | [X]    |
|9         |As a player I want to fight a boss            |3          |Thomas/Caden       | [X]    |

**Total points:** 16

**Notes:** N/A

---

## 5. Task Breakdown

*Break each story into tasks. Include tasks for writing tests and reviewing PRs, not only coding.*

### Issue #1: *Story*

- [ ] Within Aseprite, create an intro cutscene or ending cutscene and transition screens
- [ ] Within p5, attach scenes to play at proper times

### Issue #2: *Options*

- [ ] Within p5, implement the addition of 5 items for the player to use

### Issue #3: *Getting Stronger*

- [ ] Within p5, update level system to account for player attributes

### Issue #4: *SFX*

- [ ] Using desired music programs, create sound effects for each action an enemy or player can make
- [ ] Within p5, attach sound effects to play alongside animations

### Issue #5: *Overworld*

- [ ] Within Aseprite, create assets for Overworld sections
- [ ] Using p5, attach Overworld assets to run during the assigned game state

### Issue #6: *Saving*

- [ ] Within p5, implement a system to save current room visited
- [ ] Within p5, implement a system to save a generated map

### Issue #7: *Puzzles*

- [ ] For each generated room, implement a chance for a room to be a puzzle room
- [ ] Implement a system for a specific requirement to be met before room can be left

### Issue #8: *Unit Testing*

- [ ] Check each piece of code that reflects an issue for whether or not it has a test for it.
- [ ] If no test exists, write tests for the code and test it.
- [ ] Refactor when necessary

### Issue #9: *Bosses*

- [ ] Within p5, attach visual assets to bosses
- [ ] Implement attack patterns and death animations onto bosses


*(Repeat for each committed story.)*

---

## 6. Work Distribution

| Member | Stories owned | Points |
|--------|---------------|--------|
|Ta'zyah        |4               |5        |
|Thomas        |4               |9        |
|Caden        |2               |4        |
|Kelsan        |2               |6        |

*If the work is not balanced, explain why:*

The work isn't balanced because we're wrapping things up for the game, and the majority of the work is now either shared, or specific towards the people who have the ability to create the necessary assets to fulfill those issues.

---

## 7. Stories Split or Deferred

*Did you split any stories that were too large for one sprint, or move stories back to the backlog? List them and say why.*

No story was too large, split, or moved back to the backlog for this sprint.

---

## 8. Retrospective Follow-Through

*Which action items from last sprint's retrospective are part of this sprint's plan, and how? (Sprint 1: write "n/a")*

| Action item | How it shows up in this sprint |
|-------------|--------------------------------|
|Unit Testing             |Continuous Process, so it never really stays in 1 specific sprint                                |

---

## 9. Risks and Dependencies

*What might stop the team from meeting the sprint goal? Which stories depend on others being finished first?*

While most of the issues are independent of each other, the story that is dependent of another being finished is the puzzles, as currently, there's no way to implement it without a way of saving the rooms currently, which requires the saving issue to be finished first. There's also the 

---

## 10. Checklist

- [X] Sprint goal written
- [X] Every committed story meets the Definition of Ready
- [X] Every story has an owner
- [X] Board updated: committed stories in the sprint, tasks created
- [X] Commitment compared to velocity
- [X] Report committed to `scrum/planning/` via pull request
