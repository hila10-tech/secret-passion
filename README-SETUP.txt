SECRET PASSION SHOP - SETUP AND GOING ONLINE

A. ON YOUR LAPTOP (first run)
  1. Copy .env.example to a new file named .env  (copy it, do not rename the original)
  2. Open .env and replace AUTH_SECRET with your own long random text.
     To make one, run:  node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
  3. npm install
  4. npx prisma generate
  5. npx prisma migrate dev --name init
  6. npx tsx prisma/seed.ts
  7. npm run dev
  8. Open http://localhost:3000/admin  -> you will be sent to "Create your admin account".

B. FOLDER MAP (every file is already in its place)
  app/            pages (shop, cart, product, admin)
  app/admin/      admin login, setup, actions, upload, export
  app/admin/(protected)/   pages that need a login (the round brackets are part of the name)
  components/     buttons, forms, gallery, install button
  lib/            database, login, cart, settings helpers
  prisma/         schema.prisma, seed.ts, reset-admin.ts
  public/         app icons, sw.js, offline.html, admin.webmanifest
  uploads/        product photos (created automatically, NOT in the zip)

C. FORGOT THE ADMIN PASSWORD
  npx tsx prisma/reset-admin.ts her-email@example.com NewPassword123

D. BEFORE GOING ONLINE
  - Make a real .env on the server with your own AUTH_SECRET (never reuse the example).
  - Optional: set SETUP_CODE in .env so only someone who knows the code can create the first account.
  - Create the first admin account straight after the server is up, before you share the link.
  - Run  npm run build  once on your laptop. If it prints errors, send them to Claude.
