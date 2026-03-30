FROM node:20-alpine
RUN apk add --no-cache openssl

WORKDIR /app

ENV NODE_ENV=prod

# Declare every build-time arg passed by the CI pipeline.
# PORT drives both EXPOSE and the react-router-serve listener.
ARG PORT=3000
ARG SHOPIFY_API_KEY
ARG SHOPIFY_API_SECRET
ARG SHOPIFY_APP_URL
ARG SCOPES
ARG VITE_ENVIRONMENT
ARG VITE_ENDPOINT_URL
ARG VITE_PLATFORM_URL
ARG VITE_SHOPIFY_APP_HANDLE
ARG VITE_BACKEND_BASE_URL

# Persist args as runtime ENV so react-router-serve can read them.
ENV PORT=$PORT \
    SHOPIFY_API_KEY=$SHOPIFY_API_KEY \
    SHOPIFY_API_SECRET=$SHOPIFY_API_SECRET \
    SHOPIFY_APP_URL=$SHOPIFY_APP_URL \
    SCOPES=$SCOPES \
    VITE_ENVIRONMENT=$VITE_ENVIRONMENT \
    VITE_ENDPOINT_URL=$VITE_ENDPOINT_URL \
    VITE_PLATFORM_URL=$VITE_PLATFORM_URL \
    VITE_SHOPIFY_APP_HANDLE=$VITE_SHOPIFY_APP_HANDLE \
    VITE_BACKEND_BASE_URL=$VITE_BACKEND_BASE_URL

EXPOSE $PORT

COPY package.json package-lock.json* ./

RUN npm ci --omit=dev && npm cache clean --force

COPY . .

RUN npm run build

CMD ["npm", "run", "docker-start"]
