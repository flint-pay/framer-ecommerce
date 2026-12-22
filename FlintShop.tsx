import * as React from "react"

// Enter a public Flint sandbox Shop ID here. Leave it empty for the local preview.
const shopId: string = ""

type Product = {
    id: string
    name: string
    price: string
    soldOut: boolean
    backorder?: boolean
    image?: string
}
type Shop = { name: string; items: Product[]; url?: string }

const sample: Shop = {
    name: "Kiln & Fold",
    items: [
        { id: "mug", name: "Travel mug", price: "$24.00", soldOut: false },
        { id: "card", name: "Gift card", price: "$10.00", soldOut: false },
        { id: "book", name: "Pocket notebook", price: "$16.00", soldOut: true },
    ],
}

async function readShop(signal: AbortSignal): Promise<Shop> {
    if (!/^shop_[0-9A-HJKMNP-TV-Z]{26}$/.test(shopId)) throw new Error()
    const response = await fetch("https://api.withflintpay.com/v1/shops/" + shopId + "/public", {
        cache: "no-store", credentials: "omit", redirect: "error", signal,
    })
    if (!response.ok || response.headers.get("Flint-Mode") !== "test") throw new Error()
    const { data } = await response.json()
    const { shop, listings } = data
    if (shop.status !== "active" || shop.shop_id !== shopId ||
        typeof shop.name !== "string" || !Array.isArray(listings)) throw new Error()
    // The shop's page ends in its ID or in a name such as moonrise-bakery, with nothing after it.
    const { href, hostname, pathname } = new URL(shop.url)
    const place = pathname.slice("/shop/".length)
    const named = place.length >= 3 && place.length <= 40 && /^[a-z0-9]+(-[a-z0-9]+)*$/.test(place)
    if (href !== "https://" + hostname + "/shop/" + place || (place !== shopId && !named)) throw new Error()
    if (shop.currency !== "USD" && !(shop.currency === null && listings.length === 0)) throw new Error()

    // Keep only display fields. The checkout context is private to each visitor.
    const items = listings.map(item => {
        const { shop_listing_id: id, name, is_sold_out: soldOut, price_range: range } = item
        const min = range.min_unit_price_money
        const max = range.max_unit_price_money
        if (typeof id !== "string" || !/^shl_[0-9A-HJKMNP-TV-Z]{26}$/.test(id) ||
            typeof name !== "string" || !name.trim() || typeof soldOut !== "boolean" ||
            item.sale_price_range || min.currency !== "USD" || max.currency !== "USD" ||
            !Number.isSafeInteger(min.amount) || min.amount < 0 || min.amount !== max.amount)
            throw new Error()
        return {
            id, name, soldOut, backorder: item.inventory_availability?.status === "backorder",
            image: typeof item.image?.url === "string" && item.image.url.startsWith("https://")
                ? item.image.url : undefined,
            price: (min.amount / 100).toLocaleString("en-US", { style: "currency", currency: "USD" }),
        }
    })
    return { name: shop.name, url: href, items }
}

/**
 * @framerSupportedLayoutWidth any
 * @framerSupportedLayoutHeight auto
 * @framerIntrinsicWidth 900
 */
export default function FlintShop({ style }: { style?: React.CSSProperties }) {
    const demo = shopId === ""
    const [shop, setShop] = React.useState<Shop | undefined>(demo ? sample : undefined)
    const [failed, setFailed] = React.useState(false)
    const [attempt, retry] = React.useReducer((n: number) => n + 1, 0)
    const dialog = React.useRef<HTMLDialogElement>(null)
    const [note, setNote] = React.useState("")
    function preview(text: string) {
        setNote(text)
        dialog.current?.showModal()
    }

    React.useEffect(() => {
        if (demo) return
        const controller = new AbortController()
        const timer = setTimeout(() => controller.abort(), 15000)
        let mounted = true
        readShop(controller.signal)
            .then(result => { if (mounted) setShop(result) })
            .catch(() => { if (mounted) setFailed(true) })
            .finally(() => clearTimeout(timer))
        return () => {
            mounted = false
            clearTimeout(timer)
            controller.abort()
        }
    }, [attempt, demo])

    return <section className="flint-shelf" style={style} aria-label="Shop">
        <style>{styles}</style>
        {failed ? <div role="alert">
            Couldn't load the test shop. Check the connection, shop ID and USD prices.
            {" "}<button type="button" onClick={() => { setFailed(false); retry() }}>Try again</button>
        </div> : !shop ? <span role="status">Loading shop…</span>
        : !shop.items.length ? <p>No products available. Check back later.</p>
        : <>
            <header>
                <div>
                    <small>{demo ? "Local preview" : "Test shop"}</small>
                    <h2>{shop.name}</h2>
                </div>
                {shop.url ? <a className="cart" target="_top" href={shop.url + "/cart"}>View cart</a>
                    : <button className="cart" type="button" onClick={() =>
                        preview("View cart opens the hosted Flint cart in a sandbox. This preview stays local.")
                    }>View cart</button>}
            </header>
            <div className="products">
                {shop.items.map(item => {
                    const content = <>
                        {demo ? <Artwork id={item.id} /> : item.image &&
                            <img src={item.image} alt="" loading="lazy" referrerPolicy="no-referrer" />}
                        <span className="caption"><strong>{item.name}</strong><span>{item.price}</span></span>
                        <span className="action">{item.soldOut ? "Sold out" :
                            item.backorder ? "View on backorder ↗" : "View product ↗"}</span>
                    </>
                    if (item.soldOut) return <article key={item.id}>{content}</article>
                    return shop.url ? <a key={item.id} target="_top"
                        href={shop.url + "/p/" + item.id}>{content}</a>
                        : <button key={item.id} type="button" onClick={() =>
                            preview(item.name + " opens its own Flint product page in a sandbox. This preview stays local.")
                        }>{content}</button>
                })}
            </div>
            {demo && <>
                <p>Select an item to preview its link. No orders are created.</p>
                <dialog ref={dialog} aria-label="Link preview">
                    <div role="status">{note}</div>
                    <button type="button" className="cart" onClick={() => dialog.current?.close()}>Close</button>
                </dialog>
            </>}
        </>}
    </section>
}

// Original illustrations for the offline preview only.
function Artwork({ id }: { id: string }) {
    return <svg viewBox="0 0 320 300" aria-hidden="true">
        <rect width="320" height="300" fill={id === "mug" ? "#e6b092" : id === "card" ? "#bbcbc8" : "#e4dcbc"} />
        {id === "mug" ? <g transform="rotate(-9 160 150)">
            <ellipse cx="177" cy="249" rx="55" ry="9" fill="#cf8c6e" />
            <path d="M96 72h128l-12 157q-1 14-52 14t-52-14Z" fill="#a6371b" />
            <path d="M96 77q66 15 128 0l-6 79q-63 13-116 0Z" fill="#f4dfb8" />
            <path d="M100 135q22-62 48 0t46-2q13-28 27-23" fill="none" stroke="#ae371a" strokeWidth="10" />
            <rect x="91" y="57" width="138" height="26" rx="8" fill="#3a2921" />
            <ellipse cx="160" cy="58" rx="66" ry="7" fill="#574338" />
            <rect x="116" y="47" width="65" height="10" rx="4" fill="#382720" />
        </g> : id === "card" ? <g transform="rotate(10 160 150)">
            <rect x="49" y="87" width="236" height="148" rx="13" fill="#96aea9" />
            <rect x="40" y="76" width="236" height="148" rx="13" fill="#184b40" />
            <g transform="translate(158 149)" fill="#f2d480">
                {Array.from({ length: 12 }, (_, i) =>
                    <ellipse key={i} transform={"rotate(" + (i * 30) + ")"} cy="-32" rx="10" ry="25"/>)}
                <circle r="21" fill="#d4522c" />
            </g>
            <path d="M56 94h27m150 112h27" stroke="#f2d480" strokeWidth="4"/>
        </g> : <g transform="rotate(-13 160 150)">
            <rect x="94" y="57" width="148" height="204" rx="8" fill="#c7bb93" />
            <rect x="84" y="46" width="148" height="204" rx="8" fill="#773a25" />
            <rect x="86" y="48" width="144" height="198" rx="7" fill="#fff1cd" />
            <rect x="84" y="43" width="148" height="195" rx="7" fill="#ce7028" />
            <path d="M97 43v195m111-195v201" stroke="#753e27" strokeWidth="5" />
            <rect x="116" y="67" width="76" height="44" rx="2" fill="#fff1cd"/>
            <path d="M127 83h54m-54 10h40" stroke="#82482d" strokeWidth="2"/>
        </g>}
    </svg>
}

const styles = `
.flint-shelf { font: 16px/1.45 system-ui,sans-serif; color: #25231e; overflow-wrap: anywhere; }
.flint-shelf header, .flint-shelf .caption { display: flex; justify-content: space-between; align-items: baseline; flex-wrap: wrap; gap: 8px 16px; }
.flint-shelf header { align-items: center; margin-bottom: 30px; }
.flint-shelf small { font-size: 12px; letter-spacing: 2px; text-transform: uppercase; }
.flint-shelf h2 { margin: 5px 0 0; font: 500 clamp(36px,5vw,62px)/1.1 Georgia,serif; letter-spacing: -0.04em; }
.flint-shelf dialog { width: min(24rem,75vw); border: 0; border-radius: 14px; padding: 24px; color: inherit; }
.flint-shelf dialog::backdrop { background: #25231e99; }
.flint-shelf dialog button { margin-top: 20px; }
.flint-shelf .products { display: grid; grid-template-columns: repeat(auto-fit,minmax(min(100%,230px),1fr)); gap: 28px 20px; align-items: start; }
.flint-shelf button, .flint-shelf a { cursor: pointer; text-align: left; color: inherit; background: none; border: 0; padding: 0; text-decoration: none; font: inherit; }
.flint-shelf .cart, .flint-shelf [role=alert] button { display: inline-block; background: #234a3d; color: white; border-radius: 30px; padding: 12px 24px; font-weight: 600; }
.flint-shelf img, .flint-shelf svg { display: block; width: 100%; aspect-ratio: 16/15; object-fit: cover; border-radius: 12px; }
.flint-shelf .caption { margin: 16px 0 5px; font-size: 18px; }
.flint-shelf .action, .flint-shelf p { font-size: 14px; color: #595448; }
.flint-shelf :is(button,a):hover .action, .flint-shelf .cart:hover { text-decoration: underline; }
.flint-shelf :focus-visible { outline: 3px solid #9b3a18; outline-offset: 4px; }
.flint-shelf p { border-top: 1px solid #d6d2c6; padding-top: 16px; margin: 32px 0 0; }
`
