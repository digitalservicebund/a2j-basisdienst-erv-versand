---
status: accepted
date: 2026-10-12
decision-makers: Kai Bernhard, Thore Straßburg, Pram Gurusinga
consulted: Niko Felger
---

# Implement Workloads in TypeScript for the Node.js Runtime

## Context and Problem Statement

To implement the Basisdienst, this repository will contain multiple runnable
units — including long running services and verification jobs — bundled as OCI
images and deployed to a Kubernetes cluster, along with shared internal
libraries bundled into those images.

Which primary programming language and runtime should we use?

## Decision Drivers

- Alignment with the company's internal tech radar.
- Suitable and adequate for the workloads requirements.
- Familiarity and existing proficiency in the team and project.

## Decision Outcome

Chosen option: "TypeScript on Node.js", because it is the default choice based
on the company internals tech radar, without strong arguments for an accepted
alternative. The whole team is highly experienced with this option and there is
plenty of proven setup and tooling that can be reused.

We could not identity a requirement for the workloads that this option does not
satisfy well enough. The integration with RabbitMQ as message broker with
communication via the AMQP protocol is well enough supported and widely used in
production. The runtime is suited to develop workloads that scale sufficiently
for the given requirements. Alternative accepted options by the tech radar like
Java don't provide enough of an edge to make the call. Other options like Golang
might be highly effective and well suited for workloads of this kind, but they
are not accepted by the tech radar and the team lacks enough overall experience.
