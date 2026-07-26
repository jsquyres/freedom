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

## Container

```sh
docker build -t freedom-countdown .
docker run --rm -p 8080:80 freedom-countdown
```

The container serves the site on port 80 and exposes `GET /healthz` for health
checks. Pushes to `main`, version tags, and manual workflow runs publish the image
to `ghcr.io/<owner>/<repository>`.
