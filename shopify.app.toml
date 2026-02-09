# Learn more about configuring your app at https://shopify.dev/docs/apps/tools/cli/configuration

client_id = "5361c396049b23c4e42c3a447f696005"
name = "quickdropx"
application_url = "https://platform.quickdropx.com"
embedded = true

[build]
automatically_update_urls_on_dev = true

[webhooks]
api_version = "2025-10"

  [[webhooks.subscriptions]]
  topics = [ "app/uninstalled" ]
  uri = "https://dev.api.ecommerce-gateway.quickdropx.com/webhooks/app/uninstalled"

  [[webhooks.subscriptions]]
  topics = [ "app/scopes_update" ]
  uri = "https://dev.api.ecommerce-gateway.quickdropx.com/webhooks/app/scopes_update"

  [[webhooks.subscriptions]]
  compliance_topics = ["customers/data_request", "customers/redact", "shop/redact"]
  uri = "https://dev.api.ecommerce-gateway.quickdropx.com/webhooks/shopify"

[access_scopes]
# Learn more at https://shopify.dev/docs/apps/tools/cli/configuration#access_scopes
scopes = "read_customers,read_files,write_files,read_orders,write_orders,read_products,write_products,read_themes,write_themes"
optional_scopes = [ ]
use_legacy_install_flow = false

[auth]
redirect_urls = [
  "https://dev.api.ecommerce-gateway.quickdropx.com/shopify/auth/callback"
]
