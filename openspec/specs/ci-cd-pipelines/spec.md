# ci-cd-pipelines Specification

## Purpose

Provides automated continuous integration quality gates, static analysis, unit testing, site deployment, and automated keepalive maintenance across repository hosting platforms.

## Requirements

### Requirement: GitLab CI Quality Gates
The GitLab CI pipeline SHALL execute linting and test suites on pushes and merge request events to validate code quality before deployment.

#### Scenario: Branch push triggers quality verification
- **WHEN** a commit is pushed to any branch or a merge request is opened
- **THEN** the pipeline runs `lint` and `test` jobs using Node 20 and cached npm dependencies

#### Scenario: Lint or test failure blocks pipeline
- **WHEN** `npm run lint` or `npm test` exits with a non-zero code
- **THEN** the pipeline fails and does not proceed to deployment

### Requirement: GitLab Pages Deployment
The GitLab CI pipeline SHALL build the production portfolio and publish it to GitLab Pages when changes are integrated into the default branch.

#### Scenario: Successful build and publish on default branch
- **WHEN** a pipeline completes on the default branch and quality gates pass
- **THEN** the `pages` job builds the application into `dist` and exposes it as a GitLab Pages artifact

#### Scenario: No deployment on non-default branches
- **WHEN** commits are pushed to feature branches or open merge requests
- **THEN** the `pages` deployment job does not execute

### Requirement: Supabase Keepalive Maintenance
The CI system SHALL support automated scheduled probes and manual triggers to keep Supabase instances active without running regular test or deploy stages.

#### Scenario: Scheduled pipeline trigger executes keepalive
- **WHEN** the pipeline is triggered via a scheduled cron execution or manual web dispatch
- **THEN** the `wake-up-supabase` job executes the keepalive script against configured Supabase project endpoints

#### Scenario: Scheduled pipeline bypasses standard CI jobs
- **WHEN** the pipeline source is a scheduled execution
- **THEN** the standard `lint`, `test`, and `pages` jobs are skipped
