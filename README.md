# munilink-slfrf-demo

MuniLink SLFRF Closeout Check: sample run on a fictional town. Sample data only.

Canonical URL: https://munilink.co.za/slfrf-demo

## How the live URL is served

`index.html` is published by GitHub Pages at
https://slyvester-cyber.github.io/munilink-slfrf-demo/.

The Cloudflare Worker `munilink-slfrf-demo` sits on:

- `munilink.co.za/slfrf-demo*`
- `demo.munilink.co.za/*`

It proxies the GitHub Pages HTML for `/slfrf-demo`. `worker.js` is the source
for that Worker. Duplicate paths `/slfrf-demo.html`, `/slfrf-demo/`, and
`/slfrf-demo/index.html` 301 to the canonical URL once this Worker is deployed.

This repository does not deploy the Worker. After merge, GitHub Pages can pick
up the HTML metadata on its own; the 301s need a separate Worker deploy.

## Tests

```bash
npm test
```
