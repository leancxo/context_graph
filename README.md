# Context Graph

**An AI-native customer success platform.**

The **Context Graph** project represents a shift from traditional, rigid customer success tools to an adaptive, intelligence-first system. It models the complex web of relationships between customers, products, and support interactions as a graph, enabling autonomous agents to reason about customer health and intent.

## Key Features

### 1. Context Graph Service
A central source of truth that captures:
- **Entities**: Customers, Accounts, Products, Tickets, Engineers.
- **Relationships**: Who bought what, who solved which ticket, reporting structures, and usage patterns.
- **Time**: A temporal dimension to track how relationships and state evolve over time (e.g., "Customer A was healthy last month but is at risk today").

### 2. Renewal Agent
An autonomous agent designed to handle standard renewal processes.
- **Orchestration**: Operates independently to check renewal dates, assess health scores, and draft communications.
- **Goal-Directed**: Works towards specific outcomes (e.g., "Secure renewal," "Upsell Premium Support").
- **Human-in-the-Loop**: Escalates to human CS leaders when risk is detected or confidence is low.

### 3. Dynamic Policy Engine
A governance layer that ensures agent autonomy remains safe and aligned with business goals.
- **Rule-Based**: "If health_score < 50, DO NOT auto-renew."
- **Versioning**: Policies are versioned to track how agent behavior changes as rules evolve.

### 4. Dashboards
- **Leader Dashboard**: High-level metrics (ARR at risk, Agent Success Rate) and a visual graph explorer.
- **Agent Trace View**: A detailed log of the agent's decision-making process, citing precedents and policy rules.

## Architecture

This project is built as a modern web application:

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: CSS Modules
- **State/Data**: In-memory mock data layer (simulating CRM, Support, and PagerDuty APIs) for rapid prototyping.

## Getting Started

First, install the dependencies:

```bash
npm install
# or
yarn
```

Then, run the development server:

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the application.

## Project Structure

- `src/app`: Next.js App Router pages and layouts.
- `src/components`: React components (Dashboards, Visualizers).
- `src/lib`: Core logic.
    - `context-graph.ts`: The graph data structure.
    - `agents/`: Agent implementations (Renewal, Dynamic).
    - `mocks/`: Simulated external services.
    - `policy-service.ts`: Rule engine logic.

## Learn More

- [Next.js Documentation](https://nextjs.org/docs)
- [React Documentation](https://react.dev/)
