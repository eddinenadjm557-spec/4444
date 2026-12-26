# SOVARION — Multiplayer Architecture Blueprint

## Status
This document defines the target architecture. The current browser game remains a local single-player prototype. No multiplayer server, authentication, matchmaking, persistence service, or network synchronization is implemented yet.

## Design goals
- Authoritative server: clients send commands; server validates and applies them. Never trust client-side budgets, ownership, turn order, or outcomes.
- One canonical world state per match, identified by match_id and version.
- Deterministic turn resolution: commands are ordered, validated, and resolved by the server at a fixed turn boundary.
- Server-side AI: non-player governments act on the authoritative state.
- Reconnect safety: snapshots plus ordered event log allow a player to resume.
- Anti-cheat: server validates permissions, costs, cooldowns, diplomacy prerequisites, and idempotency keys.

## Logical services
1. Web client: map rendering, dashboards, input, local prediction only.
2. API gateway: HTTPS REST for accounts, lobby, match creation, snapshots and history.
3. Realtime gateway: WebSocket rooms for presence, turn status, notifications and committed events.
4. Match coordinator: creates rooms, assigns seats, checks ready state, controls turn deadlines.
5. Simulation engine: authoritative economy, government, diplomacy, research, logistics and regional map state.
6. AI service: independent policy agents for unclaimed countries, bounded by the same rules as players.
7. Persistence: PostgreSQL for accounts/matches/turns; Redis for room presence, locks and transient queues.
8. Asset/data service: versioned country boundaries, flags, portraits and source metadata.

## Multiplayer flow
- Host creates a match and selects scenario, map scope, turn duration and player limit.
- Invite code grants a seat; server checks capacity and duplicate accounts.
- Each player controls one or more assigned countries; spectators are read-only.
- Players submit commands with match_id, turn, country_code, command_id, type, and payload.
- Server checks ownership, funds, prerequisites and command idempotency.
- At turn close, coordinator freezes submissions; engine resolves all valid commands in deterministic order, then AI actions.
- Server persists the new snapshot and event records, broadcasts the new version to every connected client.
- Disconnected players can reconnect and request snapshot plus events after their last known version.

## Suggested API
- POST /api/v1/lobbies — create lobby
- POST /api/v1/lobbies/{id}/join — join by invite
- POST /api/v1/matches/{id}/ready — mark ready
- GET /api/v1/matches/{id}/snapshot — current authorized snapshot
- POST /api/v1/matches/{id}/commands — submit a command
- GET /api/v1/matches/{id}/events?after={version} — replay event log
- WebSocket /realtime/matches/{id} — presence, phase, committed events

## Core data model
- User: id, display_name, auth_provider, created_at
- Match: id, scenario_id, status, turn, version, ruleset_version, seed, created_at
- Seat: match_id, user_id, role, ready, joined_at
- CountryState: match_id, country_code, owner_user_id, treasury, economy, stability, approval, government, research, military_readiness
- Command: id, match_id, turn, country_code, actor_user_id, type, payload_json, idempotency_key, status
- DiplomaticRelation: match_id, country_a, country_b, score, treaty_json, updated_turn
- MarketState: match_id, commodity_id, price_index, supply, demand, updated_turn
- ResearchProject: match_id, country_code, project_id, progress, funding
- Event: match_id, version, turn, event_type, payload_json, created_at

## Security and fairness
- Authentication through OAuth or verified email; never store plaintext passwords.
- Enforce country ownership and spectator read-only permissions server-side.
- Validate numeric ranges and command schemas; rate-limit chat and command submission.
- Use TLS, secure session cookies, CSRF protections for browser mutations, and audit logs.
- Use a seeded deterministic random generator on server; never trust client-generated authoritative randomness.
- Add moderation/reporting controls for player names and chat.

## Deployment path
1. Define schemas and deterministic simulation tests.
2. Build local mock lobby and command queue.
3. Implement server API and authentication.
4. Add authoritative turn coordinator and database persistence.
5. Add WebSocket event delivery and reconnect snapshots.
6. Load test rooms, monitoring, backups and abuse controls.

## Current implementation boundary
The browser build adds regional map filtering, richer country reference cards, a local commodity market, research progression, and policy/diplomacy prototypes. These local features are not synchronized across players. Multiplayer requires the server services above.