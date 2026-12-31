# Framer ecommerce component for sellers using Stripe

Add product cards to your Framer site with one [React code component](FlintShop.tsx). Buyers see prices and sold-out items on your page. Flint Pay hosts the product pages, cart and checkout.

Already taking payments with Stripe? Keep your current payment links in place while you try a separate Flint shop. The component reads products from Flint. It doesn't call Stripe or import your Stripe catalog.

[Sign up for Flint Pay](https://app.withflintpay.com/sign-up?ref=github-framer-ecommerce) · [Shop setup](https://developers.withflintpay.com/docs/guides/shops?ref=github-framer-ecommerce#create-a-shop-in-the-dashboard) · [All examples](https://github.com/flint-pay/examples)

![Local preview of a Framer shop with a travel mug, a gift card and a sold-out notebook](docs/preview.png)

## Try the component in Framer

1. In **Assets > Code**, select **Create Code File**. Create a [code component](https://www.framer.com/developers/components-introduction) named `FlintShop.tsx`.
2. Paste the entire [component](FlintShop.tsx) into that file and save. Leave `shopId` empty to see the fictional Kiln & Fold shop. Framer supplies React. No packages or API keys are needed in Framer.
3. Drag **FlintShop** from Assets onto the page. Set the width to fill its container and let the height fit the content. Open Preview and try **Travel mug** or **View cart**. Each button explains where a buyer would go. The sold-out notebook has no button.

## Run the same preview locally

From the repository root with Node.js 24 or later and npm, run

```sh
npm ci
npm run dev
```

Open the local URL Vite prints. The sample uses original illustrations and makes no shop requests. Edit the styles at the end of `FlintShop.tsx` to match your site.

## Show your sandbox products

1. In a [Flint sandbox](https://developers.withflintpay.com/docs/guides/sandboxes?ref=github-framer-ecommerce), create an active USD shop with fixed prices. Try a $24 travel mug and a $10 gift card. For the mug, set up a shipping location, stock and delivery. Add product photos in Flint if you want them on the cards.
2. Copy the public **Shop ID** from **Shops** into the empty quotes in `const shopId: string = ""` in `FlintShop.tsx`. Never paste an API key.
3. Reload Preview. Look for **Test shop**, your product names and prices. Available cards now open their Flint product pages. **View cart** opens the hosted cart. If the preview frame blocks navigation, open the link in a new tab.

The component [reads the public shop](https://developers.withflintpay.com/docs/guides/shops?ref=github-framer-ecommerce#read-the-shop) on load. This reserves no stock. Flint checks availability again at checkout and handles product choices, delivery and gift card redemption. A missing or live `Flint-Mode` header, inactive shop, unexpected checkout address, variable price or sale price hides all shop links. Check the shop settings and select **Try again**.

This example accepts only test shops. Before your first live Flint payment, you can [connect an eligible US Stripe account](https://developers.withflintpay.com/docs/guides/migrating-from-stripe?ref=github-framer-ecommerce#keep-your-stripe-account). [Flint fees](https://withflintpay.com/pricing?ref=github-framer-ecommerce#own-stripe) apply in addition to Stripe fees. Review [going live](https://developers.withflintpay.com/docs/guides/going-live?ref=github-framer-ecommerce) separately.

## Check your changes

After `npm ci`, install the test browser once and run the checks.

```sh
npx playwright install chromium
npm run check
```

The checks run TypeScript, isolated Chromium tests and a Vite build. Tests intercept requests and cover product links, stock changes, mobile layout, rejected responses and retry. They run outside the Framer editor.

## More examples

Try the [Webflow embed](https://github.com/flint-pay/webflow-ecommerce), [Lovable shop](https://github.com/flint-pay/lovable-ecommerce-starter) or [Next.js starter with a cart on your site](https://github.com/flint-pay/nextjs-ecommerce-starter).

[MIT license](LICENSE)
