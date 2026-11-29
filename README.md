# Freedom countdown

A dependency-free, responsive countdown to June 1, 2027. The target is midnight
in the timezone of the browser displaying the page.

## Run locally

Open `public/index.html` through any static web server, for example:

```sh
python3 -m http.server 8080 --directory public
```

Then visit `http://localhost:8080/`.

For visual testing, add `?date=YYYYMMDD` to freeze the browser-local date at
midnight. For example, `?date=20270101` previews January 1, 2027, and
`?date=20270601` previews the completed state. Invalid dates are ignored.

Once the countdown completes, the page loads `celebration.js`, which adds party
effects (dancing unicorns, confetti, fireworks, balloons, and more). Visitors
who prefer reduced motion see a still version.

## Container

Pull the latest published image from GitHub Container Registry:

```sh
docker pull ghcr.io/jsquyres/freedom:latest
```

Alternatively, build the image locally:

```sh
docker build -t ghcr.io/jsquyres/freedom:latest .
```

Run the image on host port 5002 and configure it to start again after a reboot:

```sh
docker run -d \
  --name freedom-countdown \
  --restart unless-stopped \
  -p 5002:80 \
  ghcr.io/jsquyres/freedom:latest
```

Then visit `http://localhost:5002/`. The container serves the site on port 80,
exposes `GET /healthz` for health checks, and automatically starts again when the
Docker daemon restarts unless it was explicitly stopped. Pushes to `main`, version
tags, and manual workflow runs publish the image to
`ghcr.io/jsquyres/freedom`.

The `nginx:alpine` base image is pinned by digest. A weekly (and manually
runnable) workflow checks for a newer digest; when one exists, it commits the
updated pin to `main` and publishes a fresh image.
