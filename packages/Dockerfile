# Generic Dockerfile to build an OCI image for a Node.js based application.
#
# This build copies the `pnpm deploy` output for an application to a Node.js base
# image. A container instance automatically starts the application based on it's
# `main` entrypoint definition in the `package.json` file.

FROM gcr.io/distroless/nodejs26-debian13:nonroot@sha256:98f3e55809fbef854a14bbcfc7a83e70906ff818643b60ff1c997a1c9ff49ac9

ARG PNPM_DEPLOY_OUTPUT_DIRECTORY=missing-required-build-argument-pnpm-deploy-base-directory
COPY --chown=0:0 ${PNPM_DEPLOY_OUTPUT_DIRECTORY}/ /application/

WORKDIR /application
ENTRYPOINT ["/nodejs/bin/node", "/application"]
