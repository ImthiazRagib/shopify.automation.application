/* eslint-disable @typescript-eslint/no-explicit-any */
export const products = async (shop: any, session: Record<string, any>) => {
  try {
    // Call localhost POST API
    const response = await fetch(
      `${process.env.ENDPOINT_URL}/shopify-o-auth/create`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...shop,
          shopId: shop.id,
          accessToken: session.accessToken,
          session,
        }),
      },
    );

    if (!response.ok) {
      throw new Error(`Local API error: ${response.status}`);
    }

    const data = await response.json();

    return new Response(JSON.stringify(data), {
      headers: { "Content-Type": "application/json" },
    });
  } catch (err) {
    console.error("Error in shop-info POST handler:", err);
    return new Response("Bad Request", { status: 400 });
  }
};
