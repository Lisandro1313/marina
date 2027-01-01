# Marina Bikinis

Online store for a handmade swimwear brand: catalog, orders that end in a WhatsApp chat, and an admin panel. The interface is in Spanish.

**Live:** https://marina-azure-phi.vercel.app

![Home page](docs/home.jpg)

## What it does

**Store**
- Catalog with search, filters, sorting and favorites
- Product page with gallery, sizes and size guide
- Cart and checkout: the order is saved, then the customer sends it by WhatsApp with the message already written

**Admin panel** (`/admin`)
- Create, edit, hide, delete and drag to reorder products
- Stock that goes down with each order and comes back when it is canceled
- Orders with status and a link to reply to the customer
- Visits, most viewed products and WhatsApp inquiries
- Contact details, home page texts and photos

| Product | Orders |
| --- | --- |
| ![Product page](docs/product.jpg) | ![Orders panel](docs/orders.jpg) |

![Mobile views](docs/mobile.jpg)

The products and prices in the screenshots are sample data.

## Stack

Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS 4, MongoDB with Mongoose, NextAuth, Zod, Cloudinary, Vitest.

## Run it locally

You need Node 22 and a MongoDB server. With Docker:

```bash
docker run -d -p 27017:27017 mongo:8
```

Then:

```bash
npm install
cp .env.example .env.local        # fill in NEXTAUTH_SECRET
export MONGODB_URI=mongodb://127.0.0.1:27017/marina
node scripts/create-sample-products.mjs
ADMIN_PASSWORD='at-least-12-characters' node scripts/create-admin.mjs
npm run dev
```

The admin account is `admin@bikimar.com`; set `ADMIN_LOGIN` to use another email. Running the script again changes the password.

The script lists any other admin accounts it finds. Delete the ones you don't use, including accounts left from earlier versions:

```bash
node scripts/create-admin.mjs --delete old-account@example.com
```

The build needs no environment variables. They are read when used, and a missing one shows up in the server log by name.

## Tests

```bash
npm test
```

The tests run the API routes against a local database called `marina_test` and empty it before each test. Use `TEST_MONGODB_URI` for another port; only local databases are accepted.

## How it is organized

```
app/(tienda)     store pages
app/admin        admin panel
app/api          writes only; pages read through lib/store.ts
components       tienda/ and admin/
lib              business logic, validation, auth
models           Mongoose schemas
tests
```

## Security

- Every admin route checks the session and the role on the server. Each admin page does too, because a layout does not run again when you move between pages.
- Order prices and names come from the database. The browser only sends product, size and quantity.
- All input is validated with Zod, which also drops unknown fields.
- Uploads go through the server, signed, after checking size and file signature. Cloudinary does not need an open upload preset.
- Every admin request looks up the account in the database. Deleting it, changing its password or removing its role ends open sessions. A session lasts 8 hours at most, even if it is in use.
- Login allows 10 attempts per account every 15 minutes, counted in MongoDB. A browser where the owner already signed in has its own count, so a stranger cannot lock the owner out of it. Running `create-admin.mjs` also clears the block.
- Login, orders and analytics also have limits per IP. They live in memory, so each server instance counts on its own, and they rely on Vercel setting `x-real-ip`.
- Stock goes down in one conditional update, so two customers cannot order the last unit. Canceling an order gives the stock back.
- Visits are counted with a hash that changes every day. IP addresses are not stored.
- The CSP still allows inline scripts, which Next.js needs unless every page uses a nonce.
