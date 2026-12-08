# Generic Dockerfile to build an OCI image for a Node.js based application.
#
# This build copies the `pnpm deploy` output for an application to a Node.js base
# image. A container instance automatically starts the application based on it's
# `main` entrypoint definition in the `package.json` file.

FROM gcr.io/distroless/nodejs26-debian13:nonroot@sha256:856db4bb580bcae43603aeba041fb63ed778add6d65a48a09dcdf6005a271b2c

ARG PNPM_DEPLOY_OUTPUT_DIRECTORY=missing-required-build-argument-pnpm-deploy-base-directory
COPY --chown=0:0 ${PNPM_DEPLOY_OUTPUT_DIRECTORY}/ /application/

WORKDIR /application
ENTRYPOINT ["/nodejs/bin/node", "/application"]
