# Documentation

Permanent documentation of the South Atlantic Cyclone Monitor, in English. Project
state (queue, decisions, fronts) is in [`live/`](live/); rules for agents in
[`../AGENTS.md`](../AGENTS.md).

| File | Contents |
|---|---|
| [architecture.md](architecture.md) | Component tree, state, data loading, performance rationale |
| [data-documentation.md](data-documentation.md) | Column reference, region and phase definitions |
| [wind-integration.md](wind-integration.md) | The wind pipeline in detail |
| [basin-filter.md](basin-filter.md) | Sedimentary-basin filter |
| [deployment-master.md](deployment-master.md) | Build, check and publish the site on MASTER/IAG-USP |
| [deployment.md](deployment.md) | Former Vercel hosting (being switched off) |
| [cleanup_inventory.md](cleanup_inventory.md) | Model inventory for deleting files (with authorisation) |
| [atlas-project.json](atlas-project.json) | Front states read by Atlas Vivo (`atlas-project/1`) |
| [live/](live/) | Queue, decisions, ideas and one folder per front (`CM-xx`) |

Pipeline scripts: [`../scripts/README.md`](../scripts/README.md). Data and provenance:
[`../data/README.md`](../data/README.md), [`../data/SOURCES.md`](../data/SOURCES.md).
