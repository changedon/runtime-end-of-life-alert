# runtime-end-of-life-alert

[![runtime-end-of-life](https://github.com/changedon/runtime-end-of-life-alert/actions/workflows/runtime-end-of-life.yml/badge.svg)](https://github.com/changedon/runtime-end-of-life-alert/actions/workflows/runtime-end-of-life.yml)

A Node.js or Python version stops getting security fixes on a date fixed years ahead, and the build stays green after it. This repository reads your version files and opens an issue 180 days before that date. [See one](https://github.com/changedon/runtime-end-of-life-alert/issues?q=is%3Aissue).

[![Use this template](https://img.shields.io/badge/Use_this_template-1f883d)](https://github.com/changedon/runtime-end-of-life-alert/generate)

## Set up

1. Click **Use this template**, then **Create a new repository**.
2. Put your versions in `.nvmrc` and `.python-version`. Delete the file you do not need.
3. In the **Actions** tab, run `runtime-end-of-life` once by hand.

The schedule then runs every Monday at 08:15 UTC. The delay is `WARN_DAYS` in `.github/workflows/runtime-end-of-life.yml`. GitHub pauses scheduled workflows after 60 days without activity in a public repository.

In a project that already has these version files, copy `check.mjs` and the workflow.

## Without GitHub

```sh
node check.mjs
```

It prints the dates and opens nothing. Lists read: [Node.js](https://changedon.com/fin-support-nodejs/), [Python](https://changedon.com/fin-support-python/). To add one of the [other products](https://changedon.com/topics/software-end-of-life/), add a line to `RUNTIMES` in `check.mjs`.

## Source

The data comes from [changedon.com](https://changedon.com), which keeps every version of public registers and dates each change. Its calls need no API key and are limited to 1,000 per hour per IP address. Client, API description and other recipes: [changedon/changedon](https://github.com/changedon/changedon).

MIT licence.
