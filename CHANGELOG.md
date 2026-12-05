# Changelog

All notable changes to this project are documented here.
Format: [Keep a Changelog](https://keepachangelog.com). See `.claude/rules/docs.md`.

## [Unreleased]

### Added
- User register and login APIs (`POST /api/auth/register`, `POST /api/auth/login`)
- Authenticated profile endpoint (`GET /api/users/me`)
- Health check endpoint (`GET /health`)
- JWT auth, bcrypt password hashing, rate limiting, helmet, and CORS configuration
- Prisma `User` model with `Role` enum and initial migration
