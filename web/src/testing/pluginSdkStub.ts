// Test-only stand-in for "@hermes/plugin-sdk", which the Desktop app supplies at runtime (the build keeps it external).
// vitest.config.ts aliases the import here so a test can load plugin.tsx; a test that needs the host mocks it with vi.mock.
export const TRANSCRIPT_DIRECTIVE_AREA = "transcript.directive";
export const CHAT_EMPTY_AREA = "chat.empty";
export const host: Record<string, unknown> = {};
