# Mock Dockerfile, purely to get Dependabot updates for the base image
# reference. The reference is read in the Taskfile actually building the
# container images.
FROM gcr.io/distroless/nodejs26-debian13:nonroot@sha256:98f3e55809fbef854a14bbcfc7a83e70906ff818643b60ff1c997a1c9ff49ac9
