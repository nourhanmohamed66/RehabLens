# Week 6 - Final Validation, Documentation, and Submission

## Project
**RehabLens - AI-Assisted Rehabilitation Exercise Monitoring System**

## Week Goal
Prepare the final educational prototype, run the final available tests, organize the documentation, and prepare the project demonstration and submission materials.

This plan lists the expected final-week tasks. Only features that have actually been implemented and tested may be presented as completed.

---

## Member 1 - Software Engineering

### Tasks
- Review the website navigation and main user flow.
- Fix remaining high-priority website bugs where possible.
- Check the layout on the agreed screen sizes.
- Prepare the website demonstration steps.
- Verify that displayed session results come from actual system outputs.

### Required Deliverables
- Updated `software/website/` source files.
- `software/final-website-checklist.md`
- Website demonstration notes.

### Acceptance Criteria
- The available pages and features are reviewed.
- Known bugs and limitations are documented.
- The demonstration follows a clear user flow.
- Unimplemented features are not presented as functional.

---

## Member 2 - Software Engineering

### Tasks
- Review the final pose-estimation and angle-calculation implementation.
- Test the repetition-counting logic using the available test cases.
- Fix remaining high-priority AI-related bugs where possible.
- Document the final algorithm, thresholds, and limitations.
- Prepare a demonstration of the implemented AI functionality.

### Required Deliverables
- Updated `software/pose-estimation/` files.
- `software/final-ai-documentation.md`
- `software/final-ai-test-summary.md`

### Acceptance Criteria
- The implemented method is documented.
- Final test outcomes reflect actual executions.
- Known detection and measurement limitations are explained.
- No unsupported accuracy or clinical-validation claims are made.

---

## Member 3 - Biomedical Engineering

### Tasks
- Review the final Shoulder Flexion protocol.
- Check that the documented movement criteria match the implemented prototype as closely as possible.
- Finalize exercise instructions and safety considerations.
- Prepare a short explanation of the biomedical purpose and limitations of the project.

### Required Deliverables
- Final `biomedical/shoulder-flexion-protocol.md`
- `biomedical/final-protocol-review.md`

### Acceptance Criteria
- The final protocol is reviewed and clearly written.
- Differences between the protocol and the implementation are documented.
- Safety considerations and prototype limitations are included.
- The system is not described as a substitute for a physiotherapist.

---

## Member 4 - Biomedical Engineering

### Tasks
- Organize the final testing records.
- Summarize the actual angle-estimation and repetition-counting results.
- Document the reference method, testing conditions, and sources of error.
- Identify limitations and propose future validation work.

### Required Deliverables
- `testing/final-test-report.md`
- `testing/final-results-summary.md`

### Acceptance Criteria
- The report distinguishes completed, failed, and blocked tests.
- Results are supported by recorded measurements.
- The test conditions and limitations are explained.
- Conclusions are appropriate for the evidence collected.

---

## Member 5 - Computer Engineering

### Tasks
- Review the final ESP32 and MPU6050 firmware, if implemented.
- Document the final hardware connections and communication method.
- Verify the documented sensor behavior against actual tests where possible.
- Prepare a short hardware demonstration or explain the remaining limitations if hardware integration is incomplete.

### Required Deliverables
- Final `hardware/hardware-plan.md` or updated hardware documentation.
- `hardware/final-hardware-test-report.md`
- Relevant firmware files, if implemented.

### Acceptance Criteria
- The hardware configuration is documented.
- Test outcomes are based on actual observations.
- Missing components or incomplete integration are clearly identified.
- Sensor measurements are not presented as validated joint angles without supporting validation.

---

## Team Finalization

### Tasks
- Review the complete repository and remove unnecessary temporary files where safe.
- Verify that the README describes the actual project status.
- Check that relevant documentation and source files are committed and pushed.
- Prepare the final presentation and demonstration sequence.
- Assign each team member a clear presentation responsibility.

### Expected Deliverables
- Updated root `README.md`
- Final presentation slides.
- Final demonstration checklist.
- Repository containing the final available source code and documentation.

## Final Definition of Done

The project is ready for submission when:
- The available implementation is documented.
- Final tests and their actual results are recorded.
- Known limitations and incomplete features are disclosed.
- The repository is organized and pushed to GitHub.
- The team can explain the system architecture, each member's contribution, and the testing results.

## Final Review

- Review date:
- Final repository commit:
- Features demonstrated:
- Tests completed:
- Known limitations:
- Remaining work:
- Team approval:

**Important:** RehabLens is an educational prototype. It is not a medical diagnostic system and does not replace a physiotherapist.
