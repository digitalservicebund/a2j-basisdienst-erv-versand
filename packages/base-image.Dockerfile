# Mock Dockerfile, purely to get Dependabot updates for the base image
# reference. The reference is read in the Taskfile actually building the
# container images.
FROM gcr.io/distroless/nodejs26-debian13:nonroot@sha256:1999add58ac3e8267655ac284abb7a518edd4bc39c2d41fa77beb50844421661
