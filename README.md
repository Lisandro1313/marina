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
- Login, orders and analytics have rate limits. They live in memory, so each server instance counts on its own.
- Visits are counted with a hash that changes every day. IP addresses are not stored.
- The CSP still allows inline scripts, which Next.js needs unless every page uses a nonce.
