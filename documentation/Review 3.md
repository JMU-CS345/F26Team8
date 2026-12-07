# Sprint Review Report: Sprint 3

*Copy this file into `scrum/review/` using your team's naming format. Fill in every field. Replace the italic guidance with your team's information. Due by 11:59 p.m. on the day of the review.*

---

## 1. Meeting Details

**Date:** 12-4-26

**Scrum Master:** Caden

**Attendees:** Caden, Kelsan, Thomas, Ta'zyah

**Absent:** N/A

**Presenter:** *Thomas*

**Deployed build reviewed:** *(GitHub Pages URL)* (main, commit a6ce9d7, https://github.com/JMU-CS345/F26Team8 ?)

**Release PR into `production`:** *(link; merge it before the review begins)*

---

## 2. Sprint Goal

*Tell the stakeholder whether the sprint delivered what it set out to.*

**The goal we set:** Allowing our player to interact with the environment and enemies, as well as being able to visually see them as well.

**Did we meet it?** *Mostly, the hitboxes are still an active work in progress as well as connecting animations, and the puzzles weren't created within time, but despite that, the player can kill enemies and the enemies can kill the player*

_

---

## 3. Committed Items: Done or Not Done

*Done means the item meets every point of your Definition of Done, including "works in the deployed build." There is no "mostly done."*

*The presenter credits the members who built each story during the demo.*

| Issue # | User story | Estimate | Owner | Done? | Built by |
|---------|------------|----------|-------|-------|----------|
|1         |As a player I want death to be an engaging part of the gameplay            |1          |Caden       |Mostly       |Caden/Thomas           |
|2         |As a player, I should be able to tell what my current character looks like.            |2          |Ta'zyah       |Yes       |Ta'zyah           |
|3         |As a tester I want to have unit tests for each issue            |3          |Kelsan       |Partly       |Kelsan           |
|4         |As a composer I want specific songs or sound effects incorporated for the first areas            |3          |Kelsan       |Yes       |Kelsan           |
|5         |As a player I want simple puzzles to deal with            |2          |Everyone       |No       |N/A           |
|6         |As a player I want to see what enemies are doing.            |2          |Ta'zyah       |Yes       |Ta'zyah           |
|7         |As a player I want enemies that can react to the environment and the player            |3          |Thomas       |Yes       |Thomas           |
|8         |As a player I want to earn money as I explore the dungeon            |1          |Caden       |Yes       |Caden           |
|9         |As a player I want to save my progress between play sessions            |2          |Ta'zyah/Thomas       |No       |N/A           |
|10         |As a player, I want to be able to heal.            |1          |Caden       |Yes       |Thomas           |
|11         |As a player, I should be able to use spells to attack enemies            |2          |Ta'zyah/Caden       |Partly       |Ta'zyah/Caden           |
|12         |As a player I want to level up            |1          |Caden       |Partly       |Thomas/Caden           |

---

## 4. Metrics

| | Points |
|---|---|
| Committed |12 |
| Completed |8.25|
| Completion rate |69 % |

**Velocity history:**

| Sprint | Committed | Completed |
|--------|-----------|-----------|
| 1      |4           |1.5           |
| 2      |8           |5           |
| 3      |12           |8.25           |
| 4      |           |           |

**Burndown or board snapshot:** *(Attach a screenshot or link)*

<img width="1480" height="812" alt="image" src="https://github.com/user-attachments/assets/b3fee900-aa0d-46bf-8d4c-70c9abaabe76" />

**What explains the difference between committed and completed?** 
Some of the issues are only partly completed as seen above, again with 2 not being picked up at all and the other two still being in development

---

## 5. Demo

*For each completed story, list the acceptance criteria and show that each one passed in the deployed build.*

*Presenter: be ready to explain and answer questions about every completed story, including work you didn't build.*

### Issue #1: *Character Visibility*

- [X] *Player visible during most aspects of the game*

### Issue #2: *Beginning Music and Sounds*

- [X] *Upon game start, music is audible until dungeon start*

### Issue #3: *Enemy Visibility*

- [X] *Enemies are visible when entering a room containing them*
- [X] *Enemy animations reflect what current state they're in*

### Issue #4: *Enemy AI*

- [X] *Based on state, enemies behavior accordingly*

### Issue #5: *Money*

- [X] *Upon enemy death, interact-able money is dropped*
- [X] *Upon entering a treasure room, money can be chosen*

### Issue #6: *Healing*

- [X] *Upon entering a treasure room, healing can be chosen for player to recover health*


*(Repeat for each completed story.)*

---

## 6. Incomplete Work

*What happens to each item that is not done? Return it to the backlog and re-estimate it, even if the estimate stays the same. (Sprint 4: write "n/a")*

| Issue # | What remains | New estimate | Back in backlog? |
|---------|--------------|--------------|------------------|
|1        |Attaching death animation screen             |1              | [X]              |
|3         |Constant Test Additions for each new Issue              |3              | [X]              |
|5         |Creating and implementing puzzles              |3              | [X]              |
|9        |Creating a Saving System              |2              | [X]              |
|11         |Attaching hitboxes to each spell              |1              | [X]              |
|12         |Adding Stat progression to the level-up System              |1              | [X]              |

---

## 7. Stakeholder Feedback

*Record what the instructor said: what they liked, what should change, and any new priorities. (Sprint 4: write "n/a")*

They liked the visual aspects that were added as well as the enemy logic, and they provided no new priority shifting or changes.

---

## 8. Backlog Changes

*How did the backlog change in response to the feedback? (Sprint 4: write "n/a")*

**New stories added:** 0

**Priorities changed:** 0

**Stories removed:** 0

**If no change was needed, why not?** Our goals are the same as what should be planned for the last sprint.

---

## 9. Quality

*Give the stakeholder an honest picture of the build's quality.*

**CI status on `production`:** Passing outside of indexing issue

**Number of specs:** 12

**Known bugs in the deployed build:** 0

---

## 10. Checklist

- [X] Demo given from the deployed GitHub Pages build
- [X] Demo given by one presenter, crediting the members who built each story
- [X] Release PR merged before the review begins
- [X] Every committed item marked Done or Not Done
- [X] Every item marked Done has all its acceptance criteria checked in section 5
- [X] Metrics filled in, with the committed/completed difference explained
- [X] Stakeholder feedback recorded (Sprint 4: n/a)
- [X] Backlog updated, or the reason no change was needed explained (Sprint 4: n/a)
- [X] Report committed to `scrum/review/` via pull request by 11:59 p.m. on the day of the review
