# Changelog

All notable changes to this project will be documented in this file.

## [Unreleased]

### Refactoring & Architecture
- **Domain-Driven Design (DDD) Modularization** - Migrated three monolithic database schema and storage contexts (`Compliance Engine`, `Jurisdiction Mesh`, and `Privacy Data`) into fully isolated, type-safe modules under `src/modules/`.
- **Legacy Storage & Schema Facades** - Implemented complete backward compatibility by replacing old storage and schema layers with clean facade exports.
- **Star-Export Ambiguity Resolution** - Eliminated all duplicate enum and function compiler conflicts (`TS2308`) across central schema aggregates.


### Security Enhancements
- **Tenant Isolation** - Improved security by ensuring that tenants have isolated access and cannot interfere with each other's data.
- **FILE_ENCRYPTION_KEY Validation** - Added validation for the FILE_ENCRYPTION_KEY to enhance the security of data encryption.
- **AI Chat Improvements** - Enhanced the AI chat functionality to provide better responses and maintain user privacy.

## [1.0.0] - 2026-04-23
- Initial release with security enhancements documented above.