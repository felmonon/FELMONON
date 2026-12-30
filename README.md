I build tools for testing AI agents and study how reasoning models respond to misleading hints.

In [this demo](https://github.com/felmonon/arh-demo-refund-agent/pull/1#issuecomment-4972206077), a prompt edit made an agent refund the same order twice. Its reply to the customer stayed the same. I built [Agent Reliability Harness](https://github.com/felmonon/agent-reliability-harness) to catch failures like this by checking the tool calls behind each reply.

### Projects

- [hint-faithfulness](https://github.com/felmonon/hint-faithfulness) · I tested two models on 150 MMLU questions. When a wrong hint changed the answer, did the model’s written reasoning acknowledge it?
- [trace2test](https://github.com/felmonon/trace2test) · Turn recorded agent runs into offline tests. [Replay a cancellation](https://github.com/felmonon/trace2test/tree/main/examples/live-support-agent#fully-offline-replay) that happened before the policy check.
- [msw-inspector](https://github.com/felmonon/msw-inspector) · Find API requests missing from your test mocks and handlers your app no longer uses.

### Merged contributions

- [OpenAI Agents SDK #2725](https://github.com/openai/openai-agents-python/pull/2725) · Fixed two races in `SQLAlchemySession`. The regression tests verify that all 25 concurrent first writes persist.
- [OpenAI Node SDK #1795](https://github.com/openai/openai-node/pull/1795) · Added support for connecting a WebSocket to an ongoing Realtime call by ID.
- [Mock Service Worker #2669](https://github.com/mswjs/msw/pull/2669) · Fixed an infinite delay timer that kept Node.js running after tests finished.
