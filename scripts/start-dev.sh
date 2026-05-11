#!/bin/bash
export PATH="/Users/faheemuddin.naseem/.nvm/versions/node/v20.19.6/bin:$PATH"
cd "$(dirname "$0")/.."
exec node ./node_modules/next/dist/bin/next dev
