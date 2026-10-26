# Week 1 - Planning and Repository Setup

## Week Goal
Prepare the project plan, define the initial scope, organize the repository, and agree on team responsibilities.

## Planned Tasks

| ID | Task | Owner | Status |
|---|---|---|---|
| W1-01 | Confirm the project scope and focus on Shoulder Flexion | All members | Completed |
| W1-02 | Define responsibilities for all five team members | All members | Drafted |
| W1-03 | Document project requirements and acceptance checks | Member 1 + Member 2 | Completed |
| W1-04 | Document the system architecture | Member 1 + Member 5 | Drafted |
| W1-05 | Prepare the six-week work plan | All members | Completed |
| W1-06 | Document planned hardware connections and safety notes | Member 5 + Member 4 | Drafted |
| W1-07 | Prepare the testing and evaluation plan | Member 3 + Member 4 | Drafted |
| W1-08 | Organize and push project documentation to GitHub | Member 1 + All members | Completed |

**Status note:** "Completed" means the documentation or repository task was completed. It does not mean the physical hardware, website, or AI system has been implemented.

## Work Completed
- Created the RehabLens GitHub repository structure.
- Updated the main project README.
- Drafted the project requirements.
- Drafted the team responsibilities.
- Prepared the six-week work plan.
- Documented the planned system architecture.
- Documented planned hardware connections.
- Prepared the testing and evaluation plan.
- Pushed the planning documentation to GitHub.

## Evidence
- Repository: https://github.com/nourhanmohamed66/RehabLens
- Planning commit: `bd42a0e`
- Documentation files are located in `docs/`.

## Problems and Decisions
- The exact ESP32 board model and pin numbers still need confirmation.
- The method for reading USB Serial data in the browser must be tested.
- The MPU6050 does not directly measure the shoulder joint angle.
- The first prototype will focus on Shoulder Flexion; a second exercise is optional.

## Pending Tasks
- Confirm the actual names of the five team members.
- Review and approve responsibilities with the whole team.
- Confirm the exact hardware models and component availability.
- Begin implementation only after agreeing on the interfaces between modules.

## Next Week
- Set up webcam access and MediaPipe Pose Landmarker.
- Begin displaying body landmarks.
- Test initial ESP32 and MPU6050 communication when hardware is available.
- Define the exercise protocol and reference method for evaluation.

## Weekly Review
- Actual work performed: Update after the week is reviewed.
- Tests performed and results: Not recorded yet.
- Issues requiring follow-up: Hardware details, serial integration, and team confirmation.
